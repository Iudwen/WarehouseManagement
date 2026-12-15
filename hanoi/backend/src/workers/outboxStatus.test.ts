import { describe, expect, it, vi } from 'vitest';
import { isTransientOutboxError, markOutboxRetry } from './outboxStatus';

const event = {
  event_id: 'fa568a62-0d86-4f42-9ba9-783f64b2b543',
  version: 4,
  retry_count: 2,
  max_retry_count: 3,
};

describe('outbox retry handling', () => {
  it('keeps retryable broker outages pending after the configured attempt limit', async () => {
    const query = vi.fn().mockResolvedValue({ rowCount: 1 });
    const pool = { query } as never;

    await markOutboxRetry(pool, event, 'broker unavailable', true);

    expect(query.mock.calls[0][1][2]).toBe('PENDING');
  });

  it('marks a non-retryable error failed after the configured attempt limit', async () => {
    const query = vi.fn().mockResolvedValue({ rowCount: 1 });
    const pool = { query } as never;

    await markOutboxRetry(pool, event, 'invalid event');

    expect(query.mock.calls[0][1][2]).toBe('FAILED');
  });

  it('recognizes Kafka retryable errors and nested network connection errors', () => {
    expect(isTransientOutboxError({ retriable: true })).toBe(true);
    expect(isTransientOutboxError({ cause: { code: 'ECONNREFUSED' } })).toBe(true);
    expect(isTransientOutboxError({
      name: 'KafkaJSNumberOfRetriesExceeded',
      retriable: false,
      cause: { retriable: true },
    })).toBe(true);
    expect(isTransientOutboxError({ retriable: false })).toBe(false);
  });
});
