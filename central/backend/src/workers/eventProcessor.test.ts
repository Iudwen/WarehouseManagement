import { describe, expect, it, vi } from 'vitest';
import { processWarehouseEvent } from './eventProcessor';

const eventBase = {
  event_id: 'fa568a62-0d86-4f42-9ba9-783f64b2b543',
  saga_id: 'e2656f09-676a-42f3-934e-b9e71b93df40',
  ma_giao_dich_global: 'af0ff0fc-1b9b-4be6-b93d-0c8b3de445d5',
  aggregate_id: 'DC-123',
  source_node: 'HN01',
  version: 1,
  created_at: '2025-01-01T00:00:00.000Z',
  published_at: '2025-01-01T00:00:01.000Z',
};

describe('Central Kafka event processing', () => {
  it('applies shipped events centrally before storing them', async () => {
    const order: string[] = [];
    const query = vi.fn(async (_sql: string, _values: unknown[]) => {
      order.push('sql');
    });
    const save = vi.fn(async () => {
      order.push('store');
    });

    await processWarehouseEvent(JSON.stringify({
      ...eventBase,
      event_type: 'TRANSFER_SHIPPED',
      payload: { ma_kho: 'HN01', ma_sp: 'SP-01', so_luong: 4 },
    }), { query, save });

    expect(query).toHaveBeenCalledWith(
      expect.stringContaining('sp_create_vwh_transfer'),
      expect.arrayContaining(['DC-123', 4])
    );
    expect(order).toEqual(['sql', 'store']);
    expect(save).toHaveBeenCalledWith(expect.objectContaining({
      event_type: 'TRANSFER_SHIPPED',
      payload: expect.objectContaining({ kho_xuat: 'HN01' }),
    }));
  });

  it('rejects invalid quantities without storing the event', async () => {
    const query = vi.fn();
    const save = vi.fn();

    await expect(processWarehouseEvent(JSON.stringify({
      ...eventBase,
      event_type: 'TRANSFER_RECEIVED',
      payload: { ma_kho: 'HN01', so_luong_thuc_nhan: 0 },
    }), { query, save })).rejects.toThrow('invalid received quantity');

    expect(query).not.toHaveBeenCalled();
    expect(save).not.toHaveBeenCalled();
  });
});
