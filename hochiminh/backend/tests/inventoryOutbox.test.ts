import { describe, expect, it, vi } from 'vitest';
import type { PoolClient } from 'pg';
import { logInventoryEvent } from '../src/services/eventLogger';

describe('HCM inventory Outbox events', () => {
  it('writes inventory events through the active local transaction', async () => {
    const query = vi.fn().mockResolvedValue({ rowCount: 1 });
    const client = { query } as unknown as PoolClient;

    await logInventoryEvent(client, {
      type: 'IMPORT',
      ma_kho: 'HCM01',
      ma_phieu: 'PN_HCM01_261210_0001',
      items: [{ ma_sp: 'SP001', so_luong: 2, don_gia: 50 }],
    });

    expect(query).toHaveBeenCalledOnce();
    expect(query.mock.calls[0][0]).toContain('INSERT INTO outbox_event');
    expect(query.mock.calls[0][1]).toEqual([
      'IMPORT',
      'PN_HCM01_261210_0001',
      JSON.stringify({
        ma_kho: 'HCM01',
        ma_phieu: 'PN_HCM01_261210_0001',
        items: [{ ma_sp: 'SP001', so_luong: 2, don_gia: 50 }],
      }),
    ]);
  });

  it('rejects events for another warehouse before writing them', async () => {
    const query = vi.fn();
    const client = { query } as unknown as PoolClient;

    await expect(
      logInventoryEvent(client, {
        type: 'EXPORT',
        ma_kho: 'DN01',
        ma_phieu: 'PX_DN01_261210_0001',
        items: [],
      })
    ).rejects.toThrow('only accepts events for HCM01');
    expect(query).not.toHaveBeenCalled();
  });
});
