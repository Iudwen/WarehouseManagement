/**
 * kafkaClient.ts
 * Quản lý kết nối Apache Kafka Client (KRaft Broker).
 */

import { Kafka, Producer, Consumer, logLevel } from 'kafkajs';

const brokers = (process.env.KAFKA_BROKERS || 'localhost:9094')
  .split(',')
  .map((b) => b.trim());

const clientId = process.env.KAFKA_CLIENT_ID || 'warehouse-backend';

export const kafka = new Kafka({
  clientId,
  brokers,
  logLevel: logLevel.WARN,
  connectionTimeout: 5000,
  requestTimeout: 10000,
  retry: {
    initialRetryTime: 300,
    retries: 5,
  },
});

let producerInstance: Producer | null = null;
let producerConnected = false;

export async function getKafkaProducer(): Promise<Producer> {
  if (!producerInstance) {
    producerInstance = kafka.producer({
      allowAutoTopicCreation: true,
      idempotent: false, // Thích hợp cho single-partition broker sinh viên
      retry: {
        initialRetryTime: 300,
        retries: 2,
      },
    });
  }

  const producer = producerInstance;
  if (!producerConnected) {
    try {
      await producer.connect();
      producerConnected = true;
      console.log(`[KAFKA PRODUCER] Connected to Kafka brokers: ${brokers.join(', ')}`);
    } catch (error) {
      if (producerInstance === producer) producerInstance = null;
      throw error;
    }
  }
  return producer;
}

export function createKafkaConsumer(groupId: string): Consumer {
  return kafka.consumer({
    groupId,
    allowAutoTopicCreation: true,
    sessionTimeout: 30000,
    heartbeatInterval: 3000,
  });
}

export async function disconnectKafka(): Promise<void> {
  const producer = producerInstance;
  producerInstance = null;
  producerConnected = false;
  if (producer) {
    try {
      await producer.disconnect();
      console.log('[KAFKA PRODUCER] Disconnected successfully');
    } catch (err) {
      console.error('[KAFKA PRODUCER] Error disconnecting:', err);
    }
  }
}

