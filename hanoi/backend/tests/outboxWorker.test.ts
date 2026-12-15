import { afterEach, describe, expect, it, vi } from 'vitest';
import { Pool, QueryResult } from 'pg';
import { publishClaimedEvents } from '../src/workers/localOutboxWorker';
import { OutboxEvent } from '../src/workers/types';

describe('HN local Outbox Worker', () => {
  let pool: Pool;
  let query: ReturnType<typeof vi.spyOn>;

  afterEach(async () => {
    if (pool) await pool.end();
    vi.restoreAllMocks();
  });

  it('publishes events with the HN01 source and marks only the local Outbox row processed', async () => {
    pool = new Pool({ host: '127.0.0.1', port: 5433, database: 'test', user: 'test' });
    query = vi.spyOn(pool, 'query').mockResolvedValue({
      rowCount: 1,
      rows: [],
    } as QueryResult);
    const publish = vi.fn().mockResolvedValue({ topic: 'warehouse.inventory.events' });
    const event = {
      event_id: 'event-1',
      saga_id: null,
      ma_giao_dich_global: null,
      event_type: 'IMPORT',
      aggregate_id: 'PN_HN01_260101_0001',
      payload: {},
      status: 'PROCESSING',
      version: 2,
      retry_count: 0,
      max_retry_count: 3,
      created_at: new Date(),
      last_retry_at: new Date(),
      next_retry_at: new Date(),
      processed_at: null,
      error_message: null,
    } as OutboxEvent;

    const result = await publishClaimedEvents(pool, [event], publish);

    expect(publish).toHaveBeenCalledWith(event, 'HN01');
    expect(query).toHaveBeenCalledOnce();
    expect(query.mock.calls[0][0]).toContain("SET status = 'PROCESSED'");
    expect(result).toEqual({ processed: 1, retried: 0 });
  });

  it('schedules a local retry when publishing fails', async () => {
    pool = new Pool({ host: '127.0.0.1', port: 5433, database: 'test', user: 'test' });
    query = vi.spyOn(pool, 'query').mockResolvedValue({
      rowCount: 1,
      rows: [],
    } as QueryResult);
    const publish = vi.fn().mockRejectedValue(new Error('broker unavailable'));
    const event = {
      event_id: 'event-2',
      saga_id: null,
      ma_giao_dich_global: null,
      event_type: 'EXPORT',
      aggregate_id: 'PX_HN01_260101_0001',
      payload: {},
      status: 'PROCESSING',
      version: 2,
      retry_count: 0,
      max_retry_count: 3,
      created_at: new Date(),
      last_retry_at: new Date(),
      next_retry_at: new Date(),
      processed_at: null,
      error_message: null,
    } as OutboxEvent;

    const result = await publishClaimedEvents(pool, [event], publish);

    expect(query).toHaveBeenCalledOnce();
    expect(query.mock.calls[0][0]).toContain('next_retry_at = CURRENT_TIMESTAMP');
    expect(query.mock.calls[0][1]).toContain('PENDING');
    expect(result).toEqual({ processed: 0, retried: 1 });
  });

  it('retries a transient Kafka outage beyond the attempt limit and processes after recovery', async () => {
    pool = new Pool({ host: '127.0.0.1', port: 5433, database: 'test', user: 'test' });
    query = vi.spyOn(pool, 'query').mockResolvedValue({
      rowCount: 1,
      rows: [],
    } as QueryResult);
    const publish = vi.fn()
      .mockRejectedValueOnce({
        name: 'KafkaJSNumberOfRetriesExceeded',
        retriable: false,
        cause: { code: 'ECONNREFUSED' },
      })
      .mockResolvedValueOnce({ topic: 'warehouse.inventory.events' });
    const event = {
      event_id: 'event-recovery',
      saga_id: null,
      ma_giao_dich_global: null,
      event_type: 'EXPORT',
      aggregate_id: 'PX_HN01_RECOVERY',
      payload: {},
      status: 'PROCESSING',
      version: 2,
      retry_count: 0,
      max_retry_count: 1,
      created_at: new Date(),
      last_retry_at: new Date(),
      next_retry_at: new Date(),
      processed_at: null,
      error_message: null,
    } as OutboxEvent;

    const failedAttempt = await publishClaimedEvents(pool, [event], publish);
    const retryAttempt = await publishClaimedEvents(
      pool,
      [{ ...event, version: 4, retry_count: 1 }],
      publish
    );

    expect(query.mock.calls[0][1]).toContain('PENDING');
    expect(query.mock.calls[1][0]).toContain("SET status = 'PROCESSED'");
    expect(failedAttempt).toEqual({ processed: 0, retried: 1 });
    expect(retryAttempt).toEqual({ processed: 1, retried: 0 });
  });
});
