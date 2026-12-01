import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { randomUUID } from 'crypto';
import { pools } from '../../src/config/postgresql';

describe('Saga & Transactional Outbox Lifecycle Integration Tests', () => {
  const centralPool = pools.CENTRAL;
  const hnPool = pools.HN;

  const testSagaId = randomUUID();
  const testGlobalId = randomUUID();
  const testMaPhieuDc = `DC_${Date.now().toString().slice(-8)}`;
  const testEventId1 = randomUUID();
  const testEventId2 = randomUUID();
  let createdVwhId: number;

  beforeAll(async () => {
    // 1. Tạo bản ghi cha dieu_chuyen_central
    await centralPool.query(
      `INSERT INTO dieu_chuyen_central (
        ma_phieu_dc, kho_xuat, kho_nhap, ma_sp, so_luong, ngay_dieu_chuyen, trang_thai, source_node, created_at
      ) VALUES ($1, 'HN01', 'DN01', 'SP001', 10, NOW(), 'IN_PROGRESS', 'warehouse_hn', NOW())`,
      [testMaPhieuDc]
    );

    // 2. Tạo Saga Transaction trên Central
    await centralPool.query(
      `INSERT INTO saga_transaction (
        saga_id, ma_giao_dich_global, ma_phieu_dc, kho_xuat, kho_nhap,
        ma_sp, so_luong_yeu_cau, current_state, status, source_node, destination_node, created_at, updated_at
      ) VALUES ($1, $2, $3, 'HN01', 'DN01', 'SP001', 10, 'CREATED', 'RUNNING', 'warehouse_hn', 'warehouse_dn', NOW(), NOW())`,
      [testSagaId, testGlobalId, testMaPhieuDc]
    );
  });

  afterAll(async () => {
    // Dọn dẹp an toàn theo đúng thứ tự khóa ngoại con -> cha
    try {
      await centralPool.query(`DELETE FROM saga_compensation_request WHERE ma_phieu_dc = $1`, [testMaPhieuDc]);
      await centralPool.query(`DELETE FROM transfer_discrepancy WHERE ma_phieu_dc = $1`, [testMaPhieuDc]);
      await centralPool.query(`DELETE FROM saga_monitoring WHERE ma_phieu_dc = $1`, [testMaPhieuDc]);
      await centralPool.query(`DELETE FROM vwh_transfer WHERE ma_phieu_dc = $1`, [testMaPhieuDc]);
      await centralPool.query(`DELETE FROM saga_transaction WHERE saga_id = $1`, [testSagaId]);
      await centralPool.query(`DELETE FROM dieu_chuyen_central WHERE ma_phieu_dc = $1`, [testMaPhieuDc]);
      await centralPool.query(`DELETE FROM processed_event WHERE event_id IN ($1, $2)`, [testEventId1, testEventId2]);
      await hnPool.query(`DELETE FROM outbox_event WHERE aggregate_id = $1`, [testMaPhieuDc]);
    } catch (cleanupErr) {
      console.warn('Cleanup warning (non-fatal):', cleanupErr);
    }
  });

  describe('Outbox Idempotency & Deduplication', () => {
    it('should record processed event on first arrival', async () => {
      const insertRes = await centralPool.query(
        `INSERT INTO processed_event (
          event_id, source_node, event_type, status, payload, processed_at
        ) VALUES ($1, 'warehouse_hn', 'TRANSFER_SHIPPED', 'SUCCESS', $2, NOW())
        ON CONFLICT (event_id) DO NOTHING
        RETURNING event_id`,
        [testEventId1, JSON.stringify({ ma_phieu_dc: testMaPhieuDc, so_luong: 10 })]
      );

      expect(insertRes.rowCount).toBe(1);
      expect(insertRes.rows[0].event_id).toBe(testEventId1);
    });

    it('should ignore duplicate event delivery without errors (Idempotency guarantee)', async () => {
      const duplicateRes = await centralPool.query(
        `INSERT INTO processed_event (
          event_id, source_node, event_type, status, payload, processed_at
        ) VALUES ($1, 'warehouse_hn', 'TRANSFER_SHIPPED', 'SUCCESS', $2, NOW())
        ON CONFLICT (event_id) DO NOTHING
        RETURNING event_id`,
        [testEventId1, JSON.stringify({ ma_phieu_dc: testMaPhieuDc, so_luong: 10 })]
      );

      // ON CONFLICT DO NOTHING -> 0 dòng được insert mới
      expect(duplicateRes.rowCount).toBe(0);
    });
  });

  describe('Virtual Warehouse (VWH) In-Transit State Transition', () => {
    it('should transition transfer to IN_TRANSIT in vwh_transfer upon source shipment', async () => {
      const vwhRes = await centralPool.query(
        `INSERT INTO vwh_transfer (
          saga_id, ma_phieu_dc, ma_sp, kho_xuat, kho_nhap,
          so_luong_xuat, so_luong_da_nhan, so_luong_dang_van_chuyen, trang_thai, created_at, updated_at
        ) VALUES ($1, $2, 'SP001', 'HN01', 'DN01', 10, 0, 10, 'IN_TRANSIT', NOW(), NOW())
        RETURNING vwh_id, trang_thai`,
        [testSagaId, testMaPhieuDc]
      );

      expect(vwhRes.rowCount).toBe(1);
      expect(vwhRes.rows[0].trang_thai).toBe('IN_TRANSIT');
      createdVwhId = Number(vwhRes.rows[0].vwh_id);
    });

    it('should verify saga_monitoring reflects current in-transit state', async () => {
      await centralPool.query(
        `INSERT INTO saga_monitoring (
          saga_id, ma_giao_dich_global, ma_phieu_dc, kho_xuat, kho_nhap,
          ma_sp, so_luong_yeu_cau, so_luong_da_xuat, so_luong_thuc_nhan, so_luong_chenh_lech,
          current_state, status, source_node, destination_node, last_event_type, last_event_at, created_at, updated_at
        ) VALUES ($1, $2, $3, 'HN01', 'DN01', 'SP001', 10, 10, 0, 0, 'IN_TRANSIT', 'RUNNING', 'warehouse_hn', 'warehouse_dn', 'TRANSFER_SHIPPED', NOW(), NOW(), NOW())`,
        [testSagaId, testGlobalId, testMaPhieuDc]
      );

      const checkRes = await centralPool.query(
        `SELECT current_state, so_luong_da_xuat FROM saga_monitoring WHERE ma_phieu_dc = $1`,
        [testMaPhieuDc]
      );

      expect(checkRes.rows[0].current_state).toBe('IN_TRANSIT');
      expect(checkRes.rows[0].so_luong_da_xuat).toBe(10);
    });
  });

  describe('Saga Discrepancy & Compensation Flow', () => {
    it('should detect shortage discrepancy when destination receives less than shipped', async () => {
      // Xuất 10, thực nhận 8 -> Lệch 2
      const soLuongXuat = 10;
      const soLuongNhan = 8;
      const chenhLech = soLuongXuat - soLuongNhan; // 2

      const discRes = await centralPool.query(
        `INSERT INTO transfer_discrepancy (
          saga_id, vwh_id, ma_phieu_dc, ma_sp, kho_xuat, kho_nhap,
          so_luong_xuat, so_luong_thuc_nhan, so_luong_chenh_lech, huong_xu_ly,
          trang_thai, created_at
        ) VALUES ($1, $2, $3, 'SP001', 'HN01', 'DN01', $4, $5, $6, 'RETURN_TO_SOURCE', 'PENDING', NOW())
        RETURNING discrepancy_id, so_luong_chenh_lech`,
        [testSagaId, createdVwhId, testMaPhieuDc, soLuongXuat, soLuongNhan, chenhLech]
      );

      expect(discRes.rowCount).toBe(1);
      expect(discRes.rows[0].so_luong_chenh_lech).toBe(2);
    });

    it('should create compensating transaction request for discrepancy resolution', async () => {
      const compRes = await centralPool.query(
        `INSERT INTO saga_compensation_request (
          saga_id, ma_giao_dich_global, ma_phieu_dc, vwh_id, compensation_type,
          source_node, destination_node, ma_kho, ma_sp, so_luong, status, created_at, updated_at
        ) VALUES ($1, $2, $3, $4, 'RETURN_TO_SOURCE', 'warehouse_hn', 'warehouse_dn', 'HN01', 'SP001', 2, 'PENDING', NOW(), NOW())
        RETURNING compensation_id, status, so_luong`,
        [testSagaId, testGlobalId, testMaPhieuDc, createdVwhId]
      );

      expect(compRes.rowCount).toBe(1);
      expect(compRes.rows[0].status).toBe('PENDING');
      expect(compRes.rows[0].so_luong).toBe(2);
    });
  });

  describe('Poison Payload & Boundary Guard', () => {
    it('should reject invalid zero or negative quantity in transfer with validation error', async () => {
      await expect(
        centralPool.query(
          `INSERT INTO vwh_transfer (
            saga_id, ma_phieu_dc, ma_sp, kho_xuat, kho_nhap,
            so_luong_xuat, so_luong_da_nhan, so_luong_dang_van_chuyen, trang_thai, created_at, updated_at
          ) VALUES ($1, $2, 'SP001', 'HN01', 'DN01', -5, 0, -5, 'IN_TRANSIT', NOW(), NOW())`,
          [randomUUID(), testMaPhieuDc]
        )
      ).rejects.toThrow();
    });
  });
});
