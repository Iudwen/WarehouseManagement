import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { randomUUID } from 'crypto';
import { pools } from '../../src/config/postgresql';

describe('Concurrency & Race Condition Prevention Tests', () => {
  const hnPool = pools.HN;
  const testEventId1 = randomUUID();
  const testEventId2 = randomUUID();
  const testAggregate = `DC_CONCUR_${Date.now().toString().slice(-8)}`;

  beforeAll(async () => {
    // Tạo 2 sự kiện outbox thử nghiệm trên Node HN
    await hnPool.query(
      `INSERT INTO outbox_event (
        event_id, event_type, aggregate_id, payload, status, version, retry_count, max_retry_count, created_at
      ) VALUES 
      ($1, 'TRANSFER_SHIPPED', $3, '{"test":1}', 'PENDING', 1, 0, 3, NOW()),
      ($2, 'TRANSFER_SHIPPED', $3, '{"test":2}', 'PENDING', 1, 0, 3, NOW())`,
      [testEventId1, testEventId2, testAggregate]
    );
  });

  afterAll(async () => {
    try {
      await hnPool.query(`DELETE FROM outbox_event WHERE aggregate_id = $1`, [testAggregate]);
    } catch (cleanupErr) {
      console.warn('Cleanup warning (non-fatal):', cleanupErr);
    }
  });

  describe('Outbox Poller: FOR UPDATE SKIP LOCKED Non-blocking Concurrency', () => {
    it('should allow concurrent worker instances to select distinct rows without deadlocks or duplicates', async () => {
      const client1 = await hnPool.connect();
      const client2 = await hnPool.connect();

      try {
        await client1.query('BEGIN');
        await client2.query('BEGIN');

        // Worker 1 chiếm lock 1 sự kiện PENDING đầu tiên
        const res1 = await client1.query(
          `SELECT event_id FROM outbox_event
           WHERE aggregate_id = $1 AND status = 'PENDING'
           ORDER BY created_at ASC
           LIMIT 1
           FOR UPDATE SKIP LOCKED`,
          [testAggregate]
        );

        expect(res1.rows.length).toBe(1);
        const lockedIdByWorker1 = res1.rows[0].event_id;

        // Worker 2 đồng thời truy vấn với SKIP LOCKED
        // Worker 2 PHẢI bỏ qua row đã bị Worker 1 lock và lấy row tiếp theo ngay lập tức (không bị nghẽn/chờ)
        const res2 = await client2.query(
          `SELECT event_id FROM outbox_event
           WHERE aggregate_id = $1 AND status = 'PENDING'
           ORDER BY created_at ASC
           LIMIT 1
           FOR UPDATE SKIP LOCKED`,
          [testAggregate]
        );

        expect(res2.rows.length).toBe(1);
        const lockedIdByWorker2 = res2.rows[0].event_id;

        // Xác nhận hai worker nhận được 2 sự kiện hoàn toàn khác nhau (đảm bảo không bị duplicate delivery)
        expect(lockedIdByWorker1).not.toBe(lockedIdByWorker2);

        await client1.query('COMMIT');
        await client2.query('COMMIT');
      } finally {
        client1.release();
        client2.release();
      }
    });
  });

  describe('Inventory Row Locking: Pessimistic FOR UPDATE Concurrency', () => {
    it('should serialize concurrent transactions attempting to read and lock the same product inventory', async () => {
      const concurrencyFactor = 5;
      const clients = await Promise.all(
        Array.from({ length: concurrencyFactor }, () => hnPool.connect())
      );

      const timestamps: { start: number; acquired: number }[] = [];

      try {
        const tasks = clients.map(async (client, index) => {
          const start = Date.now();
          await client.query('BEGIN');

          // Cố tình lock dòng sản phẩm SP001 tại kho HN01
          const res = await client.query(
            `SELECT ma_sp, so_luong FROM ton_kho WHERE ma_kho = 'HN01' AND ma_sp = 'SP001' FOR UPDATE`
          );
          expect(res.rows.length).toBeGreaterThan(0);

          const acquired = Date.now();
          timestamps.push({ start, acquired });

          // Giữ lock trong một khoảng ngắn (20ms) để ép các client khác phải chờ theo hàng đợi
          await new Promise((resolve) => setTimeout(resolve, 20));

          await client.query('COMMIT');
        });

        await Promise.all(tasks);

        // Đảm bảo tất cả 5 yêu cầu đều hoàn tất thành công không bị văng lỗi Deadlock
        expect(timestamps.length).toBe(concurrencyFactor);
      } finally {
        clients.forEach((c) => c.release());
      }
    });
  });
});
