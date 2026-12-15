import { Pool } from 'pg';

const TRANSIENT_NETWORK_ERROR_CODES = new Set([
  'ECONNREFUSED',
  'ECONNRESET',
  'ETIMEDOUT',
  'EHOSTUNREACH',
  'ENETUNREACH',
  'EAI_AGAIN',
  'ENOTFOUND',
]);

export function isTransientOutboxError(error: unknown): boolean {
  let current = error;
  for (let depth = 0; depth < 5 && typeof current === 'object' && current !== null; depth += 1) {
    if ('retriable' in current && typeof current.retriable === 'boolean') {
      if (current.retriable) return true;
      if (!('name' in current && current.name === 'KafkaJSNumberOfRetriesExceeded')) {
        return false;
      }
    }
    if ('code' in current && TRANSIENT_NETWORK_ERROR_CODES.has(String(current.code))) {
      return true;
    }
    current = 'cause' in current ? current.cause : null;
  }
  return false;
}

export async function markOutboxProcessed(
  pool: Pool,
  eventId: string,
  claimedVersion: number
): Promise<boolean> {
  const result = await pool.query(
    `UPDATE outbox_event
     SET status = 'PROCESSED',
         version = version + 1,
         processed_at = CURRENT_TIMESTAMP,
         error_message = NULL
     WHERE event_id = $1 AND version = $2 AND status = 'PROCESSING'`,
    [eventId, claimedVersion]
  );
  return result.rowCount === 1;
}

export async function markOutboxRetry(
  pool: Pool,
  event: { event_id: string; version: number; retry_count: number; max_retry_count: number },
  errorMessage: string,
  retryable = false
): Promise<boolean> {
  const retryCount = event.retry_count + 1;
  const nextStatus = retryable || retryCount < event.max_retry_count ? 'PENDING' : 'FAILED';
  const result = await pool.query(
    `UPDATE outbox_event
     SET status = $3,
         version = version + 1,
         retry_count = $4,
         last_retry_at = CURRENT_TIMESTAMP,
         next_retry_at = CURRENT_TIMESTAMP + (INTERVAL '1 second' * POWER(2, LEAST($4::int, 5))),
         error_message = $5
     WHERE event_id = $1 AND version = $2 AND status = 'PROCESSING'`,
    [event.event_id, event.version, nextStatus, retryCount, errorMessage]
  );
  return result.rowCount === 1;
}
