import { afterEach, describe, expect, it, vi } from 'vitest';
import { getAggregatedIOStatistics, getLowStockAlerts } from './dashboardService';

describe('Central dashboard aggregation', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    delete process.env.HANOI_API_URL;
    delete process.env.DANANG_API_URL;
    delete process.env.HOCHIMINH_API_URL;
  });

  it('returns numeric KPI defaults when every regional API is offline', async () => {
    process.env.HANOI_API_URL = 'http://hanoi.test';
    process.env.DANANG_API_URL = 'http://danang.test';
    process.env.HOCHIMINH_API_URL = 'http://hochiminh.test';
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));

    const result = await getAggregatedIOStatistics('ALL');

    expect(result.kpi).toEqual({
      tong_nhap_hom_nay: 0,
      so_phieu_nhap_hom_nay: 0,
      tong_xuat_hom_nay: 0,
      so_phieu_xuat_hom_nay: 0,
      tong_nhap_thang_nay: 0,
      so_phieu_nhap_thang_nay: 0,
      tong_xuat_thang_nay: 0,
      so_phieu_xuat_thang_nay: 0,
      tong_nhap_khoang_loc: 0,
      so_phieu_nhap_khoang_loc: 0,
      tong_xuat_khoang_loc: 0,
      so_phieu_xuat_khoang_loc: 0,
      chenh_lech_rong_khoang_loc: 0,
    });
    expect(result.offline_nodes).toEqual(['DN01', 'HCM01', 'HN01']);
  });

  it('aggregates low-stock alerts from the requested regional API', async () => {
    process.env.HANOI_API_URL = 'http://hanoi.test';
    const alerts = [{
      ma_kho: 'HN01',
      ma_sp: 'SKU-1',
      so_luong: 2,
      ten_sp: 'Product 1',
    }];
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ success: true, alerts }), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      })
    ));

    const result = await getLowStockAlerts('HN01', 'Bearer test-token');

    expect(result.alerts).toEqual(alerts);
    expect(result.offline_nodes).toEqual([]);
  });
});
