import { Pool } from 'pg';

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
  errorMessage: string
): Promise<boolean> {
  const retryCount = event.retry_count + 1;
  const nextStatus = retryCount >= event.max_retry_count ? 'FAILED' : 'PENDING';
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
