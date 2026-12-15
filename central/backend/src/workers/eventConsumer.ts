import { Kafka, logLevel } from 'kafkajs';
import mongoose from 'mongoose';
import { centralPool } from '../config/postgresql';
import { eventMatches, processWarehouseEvent, WarehouseEvent } from './eventProcessor';

const brokers = (process.env.KAFKA_BROKERS || 'localhost:9094')
  .split(',')
  .map((broker) => broker.trim())
  .filter(Boolean);

if (brokers.length === 0) {
  throw new Error('KAFKA_BROKERS must contain at least one broker.');
}

const kafka = new Kafka({
  clientId: process.env.KAFKA_CLIENT_ID || 'warehouse-central-consumer',
  brokers,
  logLevel: logLevel.WARN,
});
const consumer = kafka.consumer({
  groupId: process.env.KAFKA_CONSUMER_GROUP || 'warehouse-central-event-store',
});

async function saveUniqueEvent(event: WarehouseEvent): Promise<void> {
  const database = mongoose.connection.useDb(
    process.env.MONGO_DATABASE || 'warehouse_events'
  );
  const collectionNames = ['warehouse_events'];
  if (event.event_type.startsWith('TRANSFER_')) {
    collectionNames.push('transfer_events');
  }

  for (const name of collectionNames) {
    const collection = database.collection(name);
    try {
      await collection.insertOne({
        ...event.payload,
        event_id: event.event_id,
        event_type: event.event_type,
        source_node: event.source_node,
        aggregate_id: event.aggregate_id,
        saga_id: event.saga_id,
        ma_giao_dich_global: event.ma_giao_dich_global,
        version: event.version,
        created_at: event.created_at,
        published_at: event.published_at,
        payload: event.payload,
      });
    } catch (error) {
      if (
        typeof error !== 'object' ||
        error === null ||
        !('code' in error) ||
        error.code !== 11000
      ) {
        throw error;
      }

      const existing = await collection.findOne({ event_id: event.event_id });
      if (!existing || !eventMatches({
        event_type: existing['event_type'],
        source_node: existing['source_node'],
        payload: existing['payload'],
      }, event)) {
        throw new Error(`Conflicting duplicate Kafka event ${event.event_id}.`);
      }
    }
  }
}

async function start(): Promise<void> {
  const mongoUri = process.env.MONGO_URI;
  if (!mongoUri) {
    throw new Error('MONGO_URI must be configured for the Central event consumer.');
  }
  await mongoose.connect(mongoUri);
  const database = mongoose.connection.useDb(
    process.env.MONGO_DATABASE || 'warehouse_events'
  );
  await database.collection('warehouse_events').createIndex({ event_id: 1 }, { unique: true });
  await database.collection('transfer_events').createIndex({ event_id: 1 }, { unique: true });
  await centralPool.query('SELECT 1');
  await consumer.connect();
  await consumer.subscribe({
    topics: ['warehouse.transfer.events', 'warehouse.inventory.events'],
    fromBeginning: false,
  });
  await consumer.run({
    eachMessage: async ({ message }) => {
      if (!message.value) {
        throw new Error('Kafka message has no value.');
      }
      await processWarehouseEvent(message.value.toString(), {
        query: (sql, values) => centralPool.query(sql, values).then(() => undefined),
        save: saveUniqueEvent,
      });
    },
  });
  console.log('Central Kafka event consumer is running.');
}

async function stop(): Promise<void> {
  await consumer.disconnect();
  await mongoose.disconnect();
  await centralPool.end();
}

process.once('SIGINT', () => {
  void stop().catch((error) => {
    console.error('Central event consumer shutdown failed:', error);
    process.exitCode = 1;
  });
});
process.once('SIGTERM', () => {
  void stop().catch((error) => {
    console.error('Central event consumer shutdown failed:', error);
    process.exitCode = 1;
  });
});

if (require.main === module) {
  void start().catch((error) => {
    console.error('Central event consumer failed to start:', error);
    void Promise.allSettled([
      consumer.disconnect(),
      mongoose.disconnect(),
      centralPool.end(),
    ]).then(() => {
      process.exitCode = 1;
    });
  });
}
