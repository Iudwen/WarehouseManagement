import { isDeepStrictEqual } from 'util';

const REGIONAL_NODES = new Set(['HN01', 'DN01', 'HCM01']);
const EVENT_TYPES = new Set([
  'IMPORT',
  'EXPORT',
  'INVENTORY_IMPORT',
  'INVENTORY_EXPORT',
  'TRANSFER_SHIPPED',
  'TRANSFER_RECEIVED',
  'TRANSFER_ACCEPTED',
  'TRANSFER_REJECTED',
]);

export interface WarehouseEvent {
  event_id: string;
  saga_id: string | null;
  ma_giao_dich_global: string | null;
  event_type: string;
  aggregate_id: string;
  source_node: string;
  payload: Record<string, unknown>;
  version: number;
  created_at: string;
  published_at: string;
}

export interface EventProcessorDependencies {
  query: (sql: string, values: unknown[]) => Promise<unknown>;
  save: (event: WarehouseEvent) => Promise<void>;
}

function parsePayload(value: unknown): Record<string, unknown> {
  const parsed = typeof value === 'string' ? JSON.parse(value) : value;
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('Kafka event payload must be a JSON object.');
  }
  return parsed as Record<string, unknown>;
}

export function parseWarehouseEvent(value: string): WarehouseEvent {
  const event = JSON.parse(value) as Partial<WarehouseEvent>;
  if (
    !event.event_id ||
    !event.event_type ||
    !event.aggregate_id ||
    !event.source_node ||
    !REGIONAL_NODES.has(event.source_node) ||
    !EVENT_TYPES.has(event.event_type)
  ) {
    throw new Error('Kafka event envelope is missing a valid event or source node.');
  }

  const payload = parsePayload(event.payload);
  const sagaId = event.saga_id || (payload.saga_id as string | undefined) || null;
  const globalId = event.ma_giao_dich_global ||
    (payload.ma_giao_dich_global as string | undefined) || null;

  if (event.event_type === 'TRANSFER_SHIPPED' || event.event_type === 'TRANSFER_RECEIVED') {
    if (!sagaId || !globalId) {
      throw new Error(`Transfer event ${event.event_id} is missing Saga identifiers.`);
    }
    payload.saga_id = sagaId;
    payload.ma_giao_dich_global = globalId;
    payload.ma_phieu_dc = payload.ma_phieu_dc || event.aggregate_id;

    if (event.event_type === 'TRANSFER_SHIPPED') {
      payload.kho_xuat = payload.kho_xuat || payload.ma_kho;
    } else {
      payload.kho_nhap = payload.kho_nhap || payload.ma_kho;
    }
  }

  return {
    event_id: event.event_id,
    saga_id: sagaId,
    ma_giao_dich_global: globalId,
    event_type: event.event_type,
    aggregate_id: event.aggregate_id,
    source_node: event.source_node,
    payload,
    version: Number(event.version || 1),
    created_at: event.created_at || new Date().toISOString(),
    published_at: event.published_at || new Date().toISOString(),
  };
}

export async function processWarehouseEvent(
  value: string,
  dependencies: EventProcessorDependencies
): Promise<void> {
  const event = parseWarehouseEvent(value);
  const payload = event.payload;

  if (event.event_type === 'TRANSFER_SHIPPED') {
    const quantity = Number(payload.so_luong);
    if (!Number.isInteger(quantity) || quantity <= 0) {
      throw new Error(`Transfer event ${event.event_id} has an invalid shipped quantity.`);
    }
    await dependencies.query(
      'SELECT sp_create_vwh_transfer($1::uuid, $2::jsonb, $3::uuid, $4::uuid, $5::varchar, $6::int)',
      [
        event.event_id,
        JSON.stringify(payload),
        event.saga_id,
        event.ma_giao_dich_global,
        event.aggregate_id,
        quantity,
      ]
    );
  } else if (event.event_type === 'TRANSFER_RECEIVED') {
    const quantity = Number(payload.so_luong_thuc_nhan);
    if (!Number.isInteger(quantity) || quantity <= 0) {
      throw new Error(`Transfer event ${event.event_id} has an invalid received quantity.`);
    }
    await dependencies.query(
      'SELECT sp_process_transfer_received($1::uuid, $2::jsonb, $3::uuid, $4::uuid, $5::varchar, $6::int)',
      [
        event.event_id,
        JSON.stringify(payload),
        event.saga_id,
        event.ma_giao_dich_global,
        event.aggregate_id,
        quantity,
      ]
    );
  }

  await dependencies.save(event);
}

export function eventMatches(
  existing: { event_type: unknown; source_node: unknown; payload: unknown },
  incoming: WarehouseEvent
): boolean {
  return existing.event_type === incoming.event_type &&
    existing.source_node === incoming.source_node &&
    isDeepStrictEqual(existing.payload, incoming.payload);
}
