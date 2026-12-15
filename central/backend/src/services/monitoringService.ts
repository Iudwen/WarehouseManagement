import mongoose from 'mongoose';
import { Kafka, logLevel } from 'kafkajs';
import { centralPool } from '../config/postgresql';
import { requestNode, WarehouseNode } from './nodeApiClient';

const remoteNodes: Array<{ node: WarehouseNode; nodeId: string; name: string }> = [
  { node: 'HN', nodeId: 'HN', name: 'Kho Hà Nội (HN01)' },
  { node: 'DN', nodeId: 'DN', name: 'Kho Đà Nẵng (DN01)' },
  { node: 'HCM', nodeId: 'HCM', name: 'Kho TP. Hồ Chí Minh (HCM01)' },
];

const kafka = new Kafka({
  clientId: process.env.KAFKA_CLIENT_ID || 'warehouse-central-monitoring',
  brokers: (process.env.KAFKA_BROKERS || 'localhost:9094').split(',').map((item) => item.trim()),
  logLevel: logLevel.NOTHING,
  retry: { retries: 0 },
});

async function checkCentralPostgres() {
  const started = Date.now();
  try {
    await centralPool.query('SELECT 1');
    return { status: 'ONLINE' as const, latencyMs: Date.now() - started };
  } catch (error) {
    return {
      status: 'OFFLINE' as const,
      latencyMs: Date.now() - started,
      error: error instanceof Error ? error.message : String(error),
    };
  }
}

async function checkMongo() {
  const started = Date.now();
  if (mongoose.connection.readyState !== 1 || !mongoose.connection.db) {
    return { status: 'OFFLINE' as const, latencyMs: 0, readyState: mongoose.connection.readyState };
  }
  try {
    await mongoose.connection.db.admin().ping();
    return { status: 'ONLINE' as const, latencyMs: Date.now() - started, readyState: 1 };
  } catch (error) {
    return {
      status: 'OFFLINE' as const,
      latencyMs: Date.now() - started,
      readyState: mongoose.connection.readyState,
      error: error instanceof Error ? error.message : String(error),
    };
  }
}

async function checkKafka() {
  const started = Date.now();
  const admin = kafka.admin();
  try {
    await admin.connect();
    const [cluster, topics] = await Promise.all([admin.describeCluster(), admin.listTopics()]);
    return {
      status: 'ONLINE' as const,
      latencyMs: Date.now() - started,
      clusterId: cluster.clusterId,
      brokerCount: cluster.brokers.length,
      topics: topics.filter((topic) => topic.startsWith('warehouse.')),
      hasBusinessTopics: [
        'warehouse.transfer.events',
        'warehouse.inventory.events',
        'warehouse.system.events',
      ].every((topic) => topics.includes(topic)),
    };
  } catch (error) {
    return {
      status: 'OFFLINE' as const,
      latencyMs: Date.now() - started,
      error: error instanceof Error ? error.message : String(error),
    };
  } finally {
    await admin.disconnect().catch(() => undefined);
  }
}

async function getRemoteStatuses() {
  return Promise.all(remoteNodes.map(async (node) => {
    const started = Date.now();
    try {
      const health = await requestNode<{ status?: string; node?: string; database?: string }>(
        node.node,
        '/health'
      );
      return {
        nodeId: node.nodeId,
        name: node.name,
        type: 'WAREHOUSE_NODE',
        status: health.status === 'OK' ? 'ONLINE' : 'DEGRADED',
        statusSource: 'http_health',
        statusText: health.status === 'OK' ? 'Hoạt động bình thường' : 'Node báo trạng thái bất thường',
        latencyMs: Date.now() - started,
        lastChecked: new Date().toISOString(),
        postgres: {
          status: health.status === 'OK' ? 'CONNECTED' : 'ERROR',
          latencyMs: Date.now() - started,
          database: health.database || 'unknown',
        },
      };
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      return {
        nodeId: node.nodeId,
        name: node.name,
        type: 'WAREHOUSE_NODE',
        status: 'OFFLINE',
        statusSource: 'http_health',
        statusText: message,
        latencyMs: Date.now() - started,
        lastChecked: new Date().toISOString(),
        postgres: { status: 'UNREACHABLE', latencyMs: Date.now() - started, database: 'unknown', error: message },
      };
    }
  }));
}

export class MonitoringService {
  async getNodeStatuses() {
    const [remotes, central, mongo] = await Promise.all([
      getRemoteStatuses(),
      checkCentralPostgres(),
      checkMongo(),
    ]);
    const centralStatus = central.status === 'ONLINE' && mongo.status === 'ONLINE'
      ? 'ONLINE'
      : central.status === 'OFFLINE' && mongo.status === 'OFFLINE' ? 'OFFLINE' : 'DEGRADED';
    return [
      ...remotes,
      {
        nodeId: 'CENTRAL',
        name: 'Trung Tâm Dữ Liệu',
        type: 'CENTRAL_DATA_CENTER',
        status: centralStatus,
        statusSource: 'local_services',
        statusText: centralStatus === 'ONLINE' ? 'Hoạt động bình thường' : 'Một hoặc nhiều dịch vụ Central không khả dụng',
        latencyMs: central.latencyMs,
        lastChecked: new Date().toISOString(),
        postgres: {
          status: central.status === 'ONLINE' ? 'CONNECTED' : 'UNREACHABLE',
          latencyMs: central.latencyMs,
          database: process.env.POSTGRES_DB_CENTRAL || 'warehouse_central',
          error: central.error,
        },
        details: { mongodb: mongo },
      },
    ];
  }

  async getSystemHealth() {
    const [nodes, mongo, kafkaStatus] = await Promise.all([
      this.getNodeStatuses(),
      checkMongo(),
      checkKafka(),
    ]);
    const online = nodes.filter((node) => node.status === 'ONLINE').length;
    const offline = nodes.filter((node) => node.status === 'OFFLINE').length;
    const degraded = nodes.filter((node) => node.status === 'DEGRADED').length;
    const centralPostgres = nodes.find((node) => node.nodeId === 'CENTRAL')?.postgres.status === 'CONNECTED';
    const status = offline > 0 || kafkaStatus.status === 'OFFLINE'
      ? 'UNHEALTHY'
      : degraded > 0 || mongo.status === 'OFFLINE' ? 'DEGRADED' : 'HEALTHY';
    return {
      status,
      statusText: status === 'HEALTHY' ? 'Tất cả dịch vụ đang hoạt động' : 'Một số dịch vụ đang suy giảm hoặc offline',
      timestamp: new Date().toISOString(),
      uptimeSeconds: Math.floor(process.uptime()),
      nodesSummary: { total: nodes.length, online, degraded, offline },
      infrastructure: {
        postgresHN: nodes.find((node) => node.nodeId === 'HN')?.postgres.status === 'CONNECTED' ? 'ONLINE' : 'OFFLINE',
        postgresDN: nodes.find((node) => node.nodeId === 'DN')?.postgres.status === 'CONNECTED' ? 'ONLINE' : 'OFFLINE',
        postgresHCM: nodes.find((node) => node.nodeId === 'HCM')?.postgres.status === 'CONNECTED' ? 'ONLINE' : 'OFFLINE',
        postgresCentral: centralPostgres ? 'ONLINE' : 'OFFLINE',
        mongoDb: mongo.status,
        kafkaBroker: kafkaStatus.status,
        outboxWorker: 'IDLE',
      },
    };
  }

  async getSystemMetrics() {
    const [nodes, mongoMetrics, kafkaMetrics] = await Promise.all([
      this.getNodeStatuses(),
      checkMongo(),
      checkKafka(),
    ]);
    const databaseMetrics: Record<string, unknown> = {};
    for (const node of nodes) {
      databaseMetrics[node.nodeId] = {
        status: node.postgres.status === 'CONNECTED' ? 'ONLINE' : 'OFFLINE',
        latencyMs: node.postgres.latencyMs,
        error: node.postgres.error,
      };
    }
    return {
      timestamp: new Date().toISOString(),
      databaseMetrics,
      mongoMetrics,
      kafkaMetrics,
      outboxWorkerMetrics: { workerStatus: 'IDLE', lastHeartbeat: null, heartbeatNodes: [] },
      outboxBacklogMetrics: {
        totalPending: 0,
        totalProcessing: 0,
        totalFailed: 0,
        totalProcessed: 0,
        nodes: {},
      },
    };
  }
}

export const monitoringService = new MonitoringService();
