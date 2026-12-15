import { afterEach, describe, expect, it, vi } from 'vitest';
import { OutboxEvent } from '../src/workers/types';

const { disconnectKafka, getKafkaProducer } = vi.hoisted(() => ({
  disconnectKafka: vi.fn(),
  getKafkaProducer: vi.fn(),
}));

vi.mock('../src/kafka/kafkaClient', () => ({
  disconnectKafka,
  getKafkaProducer,
}));

import { sendOutboxEventToKafka } from '../src/kafka/producer';

afterEach(() => {
  vi.clearAllMocks();
});

describe('Kafka Outbox producer recovery', () => {
  it('propagates a send error without waiting for a stalled producer disconnect', async () => {
    const sendError = Object.assign(new Error('broker unavailable'), { retriable: true });
    getKafkaProducer.mockResolvedValue({
      send: vi.fn().mockRejectedValue(sendError),
    });
    disconnectKafka.mockReturnValue(new Promise(() => {}));

    const event = {
      event_id: 'event-outage',
      saga_id: null,
      ma_giao_dich_global: null,
      event_type: 'EXPORT',
      aggregate_id: 'PX_HN01_OUTAGE',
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

    let timer: ReturnType<typeof setTimeout> | undefined;
    const outcome = await Promise.race([
      sendOutboxEventToKafka(event, 'HN01').then(
        () => 'published',
        (error: unknown) => error
      ),
      new Promise<string>((resolve) => {
        timer = setTimeout(() => resolve('disconnect timeout'), 100);
      }),
    ]);
    if (timer) clearTimeout(timer);

    expect(outcome).toBe(sendError);
    expect(disconnectKafka).toHaveBeenCalledOnce();
  });
});
