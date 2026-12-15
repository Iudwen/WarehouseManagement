import { requestNode, WarehouseNode } from './nodeApiClient';

const NODE_CONFIG: Array<{ code: string; node: WarehouseNode; name: string }> = [
  { code: 'HN01', node: 'HN', name: 'Kho Hà Nội' },
  { code: 'DN01', node: 'DN', name: 'Kho Đà Nẵng' },
  { code: 'HCM01', node: 'HCM', name: 'Kho TP.HCM' },
];

interface NodeDashboard {
  stocks?: Array<Record<string, unknown>>;
  pending_imports?: number;
  pending_exports?: number;
}

interface NodeLowStockAlerts {
  alerts?: Array<Record<string, unknown>>;
}

interface IOStatistics {
  source?: 'LIVE_DATABASE' | 'HISTORICAL_DATASET';
  warehouse?: string;
  granularity?: 'day' | 'month';
  from_date?: string;
  to_date?: string;
  kpi?: Record<string, number>;
  timeline?: Array<Record<string, string | number>>;
  warehouse_breakdown?: Array<Record<string, string | number>>;
  top_products?: {
    most_imported?: Array<Record<string, string | number>>;
    most_exported?: Array<Record<string, string | number>>;
  };
}

function requestedNodes(warehouse?: string) {
  const normalized = warehouse?.trim().toUpperCase();
  if (!normalized || normalized === 'ALL' || normalized === 'CENTRAL') {
    return NODE_CONFIG;
  }
  return NODE_CONFIG.filter((node) => node.code === normalized);
}

export async function getDashboardSummary(
  warehouse: string | undefined,
  authorization?: string
) {
  const nodes = requestedNodes(warehouse);
  const offlineNodes: string[] = [];
  const stocks: Array<Record<string, unknown>> = [];
  let pendingImports = 0;
  let pendingExports = 0;

  await Promise.all(nodes.map(async (node) => {
    try {
      const result = await requestNode<NodeDashboard>(
        node.node,
        `/api/v1/dashboard/summary?ma_kho=${node.code}`,
        { authorization }
      );
      stocks.push(...(result.stocks || []));
      pendingImports += Number(result.pending_imports || 0);
      pendingExports += Number(result.pending_exports || 0);
    } catch (error) {
      offlineNodes.push(node.code);
      console.warn(`Central dashboard could not reach ${node.code}:`, error);
    }
  }));

  return {
    success: true,
    warehouse: warehouse || 'CENTRAL',
    stocks,
    offline_nodes: offlineNodes.sort(),
    pending_imports: pendingImports,
    pending_exports: pendingExports,
    recentLogs: [],
  };
}

export async function getLowStockAlerts(
  warehouse: string | undefined,
  authorization?: string
) {
  const nodes = requestedNodes(warehouse);
  const results = await Promise.all(nodes.map(async (node) => {
    try {
      const response = await requestNode<NodeLowStockAlerts>(
        node.node,
        `/api/v1/alerts/low-stock?ma_kho=${node.code}`,
        { authorization }
      );
      return { alerts: response.alerts || [], offline: false };
    } catch (error) {
      console.warn(`Central alerts could not reach ${node.code}:`, error);
      return { alerts: [], offline: true };
    }
  }));

  return {
    success: true,
    alerts: results.flatMap((result) => result.alerts),
    offline_nodes: nodes
      .filter((_node, index) => results[index].offline)
      .map((node) => node.code)
      .sort(),
  };
}

export async function getAggregatedIOStatistics(
  warehouse: string | undefined,
  fromDate?: string,
  toDate?: string,
  granularity: 'day' | 'month' = 'day',
  authorization?: string
) {
  const nodes = requestedNodes(warehouse);
  const offlineNodes: string[] = [];
  const kpi: Record<string, number> = {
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
  };
  const timeline = new Map<string, Record<string, string | number>>();
  const warehouseBreakdown: IOStatistics['warehouse_breakdown'] = [];
  const mostImported = new Map<string, Record<string, string | number>>();
  const mostExported = new Map<string, Record<string, string | number>>();
  let source: 'LIVE_DATABASE' | 'HISTORICAL_DATASET' = 'LIVE_DATABASE';

  await Promise.all(nodes.map(async (node) => {
    const query = new URLSearchParams({
      ma_kho: node.code,
      granularity,
      ...(fromDate ? { from_date: fromDate } : {}),
      ...(toDate ? { to_date: toDate } : {}),
    });
    try {
      const response = await requestNode<{ data?: IOStatistics } & IOStatistics>(
        node.node,
        `/api/v1/dashboard/io-statistics?${query.toString()}`,
        { authorization }
      );
      const result = response.data || response;
      if (result.source === 'HISTORICAL_DATASET') source = 'HISTORICAL_DATASET';
      for (const [key, value] of Object.entries(result.kpi || {})) {
        kpi[key] = (kpi[key] || 0) + Number(value || 0);
      }
      for (const point of result.timeline || []) {
        const key = String(point.moc_thoi_gian);
        const current = timeline.get(key) || { ...point };
        for (const field of ['so_luong_nhap', 'so_phieu_nhap', 'so_luong_xuat', 'so_phieu_xuat']) {
          current[field] = Number(current[field] || 0) + Number(point[field] || 0);
        }
        current.chenh_lech_rong = Number(current.so_luong_nhap || 0) - Number(current.so_luong_xuat || 0);
        timeline.set(key, current);
      }
      if (result.warehouse_breakdown?.length) {
        warehouseBreakdown.push(...result.warehouse_breakdown);
      }
      for (const product of result.top_products?.most_imported || []) {
        const key = String(product.ma_sp);
        const current = mostImported.get(key) || { ...product, so_luong: 0, so_phieu: 0 };
        current.so_luong = Number(current.so_luong || 0) + Number(product.so_luong || 0);
        current.so_phieu = Number(current.so_phieu || 0) + Number(product.so_phieu || 0);
        mostImported.set(key, current);
      }
      for (const product of result.top_products?.most_exported || []) {
        const key = String(product.ma_sp);
        const current = mostExported.get(key) || { ...product, so_luong: 0, so_phieu: 0 };
        current.so_luong = Number(current.so_luong || 0) + Number(product.so_luong || 0);
        current.so_phieu = Number(current.so_phieu || 0) + Number(product.so_phieu || 0);
        mostExported.set(key, current);
      }
    } catch (error) {
      offlineNodes.push(node.code);
      console.warn(`Central IO aggregation could not reach ${node.code}:`, error);
    }
  }));

  kpi.chenh_lech_rong_khoang_loc = (kpi.tong_nhap_khoang_loc || 0) - (kpi.tong_xuat_khoang_loc || 0);
  const sortedTimeline = Array.from(timeline.values())
    .sort((a, b) => String(a.moc_thoi_gian).localeCompare(String(b.moc_thoi_gian)));
  return {
    warehouse: warehouse || 'ALL',
    granularity,
    from_date: fromDate || '',
    to_date: toDate || '',
    kpi,
    timeline: sortedTimeline,
    warehouse_breakdown: warehouseBreakdown,
    top_products: {
      most_imported: Array.from(mostImported.values()).sort((a, b) => Number(b.so_luong) - Number(a.so_luong)).slice(0, 5),
      most_exported: Array.from(mostExported.values()).sort((a, b) => Number(b.so_luong) - Number(a.so_luong)).slice(0, 5),
    },
    offline_nodes: offlineNodes.sort(),
    source,
  };
}
