import { PoolClient } from 'pg';

export interface InventoryEventData {
  type: 'IMPORT' | 'EXPORT';
  ma_kho: string;
  ma_phieu: string;
  items: Array<{ ma_sp: string; so_luong: number; don_gia: number }>;
}

export async function logInventoryEvent(
  client: PoolClient,
  data: InventoryEventData
): Promise<void> {
  if (data.ma_kho.trim().toUpperCase() !== 'DN01') {
    throw new Error('Da Nang Outbox only accepts events for DN01.');
  }

  await client.query(
    `INSERT INTO outbox_event (event_type, aggregate_id, payload)
     VALUES ($1, $2, $3::jsonb)`,
    [
      data.type,
      data.ma_phieu,
      JSON.stringify({
        ma_kho: 'DN01',
        ma_phieu: data.ma_phieu,
        items: data.items,
      }),
    ]
  );
}
