import { Pool } from 'pg';
import { disconnectKafka } from '../kafka/kafkaClient';
import { sendOutboxEventToKafka } from '../kafka/producer';
import { pools } from '../config/postgresql';
import { claimEvents, reapExpiredLeases } from './outboxPoller';
import { isTransientOutboxError, markOutboxProcessed, markOutboxRetry } from './outboxStatus';
import { OutboxEvent } from './types';

const LOCAL_EVENT_TYPES = [
  'IMPORT',
  'EXPORT',
  'INVENTORY_IMPORT',
  'INVENTORY_EXPORT',
  'TRANSFER_SHIPPED',
  'TRANSFER_RECEIVED',
  'TRANSFER_ACCEPTED',
  'TRANSFER_REJECTED',
];

type PublishEvent = (event: OutboxEvent, sourceNode: string) => Promise<unknown>;

const PUBLISH_TIMEOUT_MS = Number(process.env.OUTBOX_PUBLISH_TIMEOUT_MS || 10000);
const LEASE_TIMEOUT_SECONDS = Number(process.env.OUTBOX_LEASE_TIMEOUT_SECONDS || 30);

async function publishWithTimeout(
  publish: PublishEvent,
  event: OutboxEvent,
  sourceNode: string
): Promise<unknown> {
  let timer: NodeJS.Timeout | undefined;
  try {
    return await Promise.race([
      publish(event, sourceNode),
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => {
          const timeoutError = new Error(`Kafka publish timed out after ${PUBLISH_TIMEOUT_MS}ms`);
          (timeoutError as Error & { code?: string }).code = 'ETIMEDOUT';
          reject(timeoutError);
        }, PUBLISH_TIMEOUT_MS);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export async function publishClaimedEvents(
  pool: Pool,
  events: OutboxEvent[],
  publish: PublishEvent = sendOutboxEventToKafka
): Promise<{ processed: number; retried: number }> {
  let processed = 0;
  let retried = 0;

  for (const event of events) {
    try {
      await publishWithTimeout(publish, event, 'HCM01');
      const updated = await markOutboxProcessed(pool, event.event_id, event.version);
      if (!updated) {
        console.warn(`HCM Outbox event ${event.event_id} was published but its lease was lost.`);
        continue;
      }
      processed += 1;
    } catch (error) {
      await disconnectKafka();
      const message = error instanceof Error ? error.message : String(error);
      const retryable = isTransientOutboxError(error);
      const willRetry = retryable || event.retry_count + 1 < event.max_retry_count;
      const updated = await markOutboxRetry(pool, event, message, retryable);
      if (!updated) {
        console.warn(`HCM Outbox event ${event.event_id} failed and its lease was lost.`);
        continue;
      }
      retried += 1;
      console.error(
        `HCM Outbox event ${event.event_id} ${willRetry ? 'will be retried' : 'reached FAILED'}: ${message}`
      );
    }
  }

  return { processed, retried };
}

export async function runOutboxOnce(
  pool: Pool,
  publish: PublishEvent = sendOutboxEventToKafka
): Promise<{ claimed: number; processed: number; retried: number }> {
  await reapExpiredLeases(pool, { leaseTimeoutSeconds: LEASE_TIMEOUT_SECONDS, limit: 50 });
  const events = await claimEvents(pool, {
    limit: Number(process.env.OUTBOX_BATCH_SIZE || 10),
    allowedEventTypes: LOCAL_EVENT_TYPES,
  });
  const result = await publishClaimedEvents(pool, events, publish);
  return { claimed: events.length, ...result };
}

async function runWorker(): Promise<void> {
  const once = process.argv.includes('--once');
  const intervalMs = Number(process.env.OUTBOX_POLL_INTERVAL || 3000);
  if (!Number.isFinite(intervalMs) || intervalMs < 100) {
    throw new Error('OUTBOX_POLL_INTERVAL must be at least 100 milliseconds.');
  }

  let stopping = false;
  process.once('SIGINT', () => {
    stopping = true;
  });
  process.once('SIGTERM', () => {
    stopping = true;
  });

  try {
    do {
      try {
        const result = await runOutboxOnce(pools.HCM);
        console.log('HCM Outbox cycle completed:', result);
      } catch (error) {
        console.error('HCM Outbox cycle failed:', error);
        if (once) throw error;
      }

      if (once || stopping) break;
      await new Promise((resolve) => setTimeout(resolve, intervalMs));
    } while (!stopping);
  } finally {
    await disconnectKafka();
    await pools.HCM.end();
  }
}

if (require.main === module) {
  void runWorker().catch((error) => {
    console.error('HCM Outbox Worker stopped:', error);
    process.exitCode = 1;
  });
}
