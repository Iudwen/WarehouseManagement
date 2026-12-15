import { useEffect, useState, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import slottingApi from '../services/slottingApi';
import { useWarehouse } from '../contexts/WarehouseContext';
import type {
  StockItem,
  LowStockAlert,
  MasterData,
  StorageBinItem,
} from '../types';
import {
  Package,
  AlertTriangle,
  RefreshCw,
  Search,
  Download,
  ArrowDownLeft,
  ArrowUpRight,
  ArrowLeftRight,
  MapPin,
  DollarSign,
  Layers,
  Eye,
  ArrowUpDown,
} from 'lucide-react';
import {
  PageHeader,
  StatCard,
  StatusBadge,
  EmptyState,
  DetailDrawer,
} from '../components/ui';

interface EnrichedStockRow {
  key: string;
  ma_kho: string;
  ten_kho: string;
  ma_sp: string;
  ten_sp: string;
  don_vi: string;
  so_luong: number;
  gia_nhap: number;
  gia_ban: number;
  gia_tri_ton: number;
  ton_toi_thieu: number | null;
  is_low_stock: boolean;
  vi_tri_ke: string | null;
  vung_luu_tru: string | null;
  ty_le_lap_day: number | null;
  cap_nhat_luc: string | null;
}

const formatCurrency = (val: number) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val);

export default function StockCatalog() {
  const navigate = useNavigate();
  const { selectedWarehouse } = useWarehouse();

  const [stocks, setStocks] = useState<StockItem[]>([]);
  const [alerts, setAlerts] = useState<LowStockAlert[]>([]);
  const [offlineNodes, setOfflineNodes] = useState<string[]>([]);
  const [master, setMaster] = useState<MasterData | null>(null);
  const [binsMap, setBinsMap] = useState<Record<string, StorageBinItem>>({});
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Filters & Sorting
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'OK' | 'LOW' | 'ZERO'>('ALL');
  const [branchFilter, setBranchFilter] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<'ma_sp' | 'qty_desc' | 'qty_asc' | 'val_desc'>('ma_sp');

  // Detail Drawer
  const [selectedRow, setSelectedRow] = useState<EnrichedStockRow | null>(null);

  const fetchInventoryData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [resSummary, resAlerts, resMaster] = await Promise.all([
        api.get(`/dashboard/summary?ma_kho=${selectedWarehouse}`),
        api.get(`/alerts/low-stock?ma_kho=${selectedWarehouse}`),
        api.get('/master-data'),
      ]);

      const sumData = resSummary.data?.data || resSummary.data || {};
      setStocks(sumData.stocks || sumData.san_pham || []);
      setOfflineNodes(Array.isArray(sumData.offline_nodes) ? sumData.offline_nodes : []);
      setAlerts(resAlerts.data?.alerts || []);
      setMaster(resMaster.data?.data || null);

      // Tải vị trí ô kệ thực tế từ Slotting API (hỗ trợ cả khi xem 1 kho lẫn ALL)
      const targetWarehouses =
        selectedWarehouse === 'ALL' ? ['HN01', 'DN01', 'HCM01'] : [selectedWarehouse];

      const binResults = await Promise.allSettled(
        targetWarehouses.map((wh) => slottingApi.getBins(wh, { only_occupied: true }))
      );

      const nextBinsMap: Record<string, StorageBinItem> = {};
      binResults.forEach((r) => {
        if (r.status === 'fulfilled' && Array.isArray(r.value)) {
          r.value.forEach((bin) => {
            if (bin.san_pham?.ma_sp) {
              nextBinsMap[`${bin.ma_kho}__${bin.san_pham.ma_sp}`] = bin;
            }
          });
        }
      });
      setBinsMap(nextBinsMap);
    } catch (err: any) {
      console.error('Lỗi tải Danh mục tồn kho:', err);
      setError(err.response?.data?.message || 'Không thể kết nối máy chủ để tải dữ liệu tồn kho.');
    } finally {
      setLoading(false);
    }
  }, [selectedWarehouse]);

  useEffect(() => {
    fetchInventoryData();
    setBranchFilter('ALL');
  }, [fetchInventoryData]);

  // Hợp nhất dữ liệu từ stocks + master-data + alerts + storage bins
  const enrichedRows: EnrichedStockRow[] = useMemo(() => {
    const productMap = new Map<string, MasterData['san_pham'][number]>();
    master?.san_pham?.forEach((sp) => productMap.set(sp.ma_sp, sp));

    const alertMap = new Map<string, LowStockAlert>();
    alerts.forEach((al) => alertMap.set(`${al.ma_kho}__${al.ma_sp}`, al));

    return stocks.map((item) => {
      const key = `${item.ma_kho}__${item.ma_sp}`;
      const spInfo = productMap.get(item.ma_sp);
      const alertInfo = alertMap.get(item.ma_kho ? key : '');
      const binInfo = binsMap[key];

      const giaNhap = Number(spInfo?.gia_nhap || 0);
      const giaBan = Number(spInfo?.gia_ban || 0);
      const qty = Number(item.so_luong || 0);
      const isLow = Boolean(alertInfo) || (qty > 0 && qty <= 15);

      return {
        key,
        ma_kho: item.ma_kho,
        ten_kho: item.ten_kho || item.ma_kho,
        ma_sp: item.ma_sp,
        ten_sp: item.ten_sp || spInfo?.ten_sp || item.ma_sp,
        don_vi: spInfo?.don_vi || 'Cái',
        so_luong: qty,
        gia_nhap: giaNhap,
        gia_ban: giaBan,
        gia_tri_ton: qty * giaNhap,
        ton_toi_thieu: alertInfo ? Number(alertInfo.ton_toi_thieu) : null,
        is_low_stock: isLow,
        vi_tri_ke: binInfo?.ma_vi_tri || null,
        vung_luu_tru: binInfo?.vung_luu_tru || null,
        ty_le_lap_day: binInfo ? binInfo.ty_le_lap_day : null,
        cap_nhat_luc: item.cap_nhat_luc || null,
      };
    });
  }, [stocks, master, alerts, binsMap]);

  // Lọc & sắp xếp
  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = enrichedRows.filter((row) => {
      if (branchFilter !== 'ALL' && row.ma_kho !== branchFilter) return false;
      if (statusFilter === 'ZERO' && row.so_luong > 0) return false;
      if (statusFilter === 'LOW' && !(row.is_low_stock && row.so_luong > 0)) return false;
      if (statusFilter === 'OK' && (row.is_low_stock || row.so_luong <= 0)) return false;

      if (q) {
        const match =
          row.ma_sp.toLowerCase().includes(q) ||
          row.ten_sp.toLowerCase().includes(q) ||
          row.ma_kho.toLowerCase().includes(q) ||
          (row.vi_tri_ke && row.vi_tri_ke.toLowerCase().includes(q));
        if (!match) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'qty_desc') return b.so_luong - a.so_luong;
      if (sortBy === 'qty_asc') return a.so_luong - b.so_luong;
      if (sortBy === 'val_desc') return b.gia_tri_ton - a.gia_tri_ton;
      return a.ma_sp.localeCompare(b.ma_sp) || a.ma_kho.localeCompare(b.ma_kho);
    });
  }, [enrichedRows, searchQuery, statusFilter, branchFilter, sortBy]);

  // Tổng hợp KPI
  const kpi = useMemo(() => {
    const uniqueSkus = new Set(enrichedRows.map((r) => r.ma_sp)).size;
    const totalQty = enrichedRows.reduce((s, r) => s + r.so_luong, 0);
    const totalValue = enrichedRows.reduce((s, r) => s + r.gia_tri_ton, 0);
    const lowCount = enrichedRows.filter((r) => r.is_low_stock || r.so_luong === 0).length;
    return { uniqueSkus, totalQty, totalValue, lowCount };
  }, [enrichedRows]);

  // Xuất CSV danh mục tồn kho
  const exportCSV = () => {
    if (filteredRows.length === 0) return;
    const headers = [
      'Mã Kho',
      'Mã SKU',
      'Tên Sản Phẩm',
      'Đơn Vị',
      'Vị Trí Ô Kệ',
      'Tồn Vật Lý',
      'Giá Nhập (VND)',
      'Giá Bán (VND)',
      'Giá Trị Tồn (VND)',
      'Trạng Thái',
    ];
    const rows = filteredRows.map((r) => [
      r.ma_kho,
      r.ma_sp,
      `"${r.ten_sp.replace(/"/g, '""')}"`,
      r.don_vi,
      r.vi_tri_ke || 'Chưa phân bổ',
      r.so_luong,
      r.gia_nhap,
      r.gia_ban,
      r.gia_tri_ton,
      r.so_luong <= 0 ? 'Hết hàng' : r.is_low_stock ? 'Dưới ngưỡng' : 'Sẵn hàng',
    ]);
    const csv = '\uFEFF' + [headers.join(','), ...rows.map((x) => x.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `danh_muc_ton_kho_${selectedWarehouse}_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* 1. Page Header */}
      <PageHeader
        title="DANH MỤC TỒN KHO & HÀNG HÓA"
        subtitle="Quản lý tồn kho vật lý (On-hand), đơn giá, định vị ô kệ thực tế và trạng thái ngưỡng an toàn theo từng chi nhánh"
        breadcrumbs={[
          { label: 'WMS', href: '/' },
          { label: 'Vận Hành Kho' },
          { label: 'Danh Mục Tồn Kho' },
        ]}
        badge={
          <StatusBadge variant="info">
            Phạm vi: {selectedWarehouse === 'ALL' ? 'Toàn quốc (3 chi nhánh)' : selectedWarehouse}
          </StatusBadge>
        }
        actions={
          <div className="flex items-center flex-wrap gap-2">
            <button
              onClick={() => navigate('/import')}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-xs transition-all cursor-pointer"
            >
              <ArrowDownLeft className="w-3.5 h-3.5" />
              <span>Nhập Kho</span>
            </button>
            <button
              onClick={() => navigate('/export')}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-xs transition-all cursor-pointer"
            >
              <ArrowUpRight className="w-3.5 h-3.5" />
              <span>Xuất Kho</span>
            </button>
            <button
              onClick={exportCSV}
              disabled={filteredRows.length === 0}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-all disabled:opacity-40 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Xuất CSV</span>
            </button>
            <button
              onClick={fetchInventoryData}
              disabled={loading}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-xs transition-all disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Làm mới</span>
            </button>
          </div>
        }
      />

      {offlineNodes.length > 0 && (
        <div className="flex items-center justify-between gap-3 px-4 py-3 bg-rose-50 border border-rose-200 rounded-2xl text-rose-800 text-xs font-medium shadow-2xs">
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>
              <strong>Không kết nối được tới chi nhánh: {offlineNodes.join(', ')}</strong> (máy nhánh đang tắt hoặc mất kết nối LAN/VPN). Dữ liệu các chi nhánh trực tuyến còn lại vẫn hiển thị bình thường.
            </span>
          </div>
        </div>
      )}

      {/* 2. Top KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Tổng Mặt Hàng (SKU)"
          value={kpi.uniqueSkus}
          unit="mã hàng"
          subtitle={`${enrichedRows.length} bản ghi tồn kho tại các chi nhánh`}
          icon={Layers}
          variant="primary"
          loading={loading}
        />
        <StatCard
          title="Tổng Tồn Vật Lý (On-Hand)"
          value={kpi.totalQty.toLocaleString()}
          unit="sản phẩm"
          subtitle="Số lượng thực tế khả dụng trên kệ"
          icon={Package}
          variant="info"
          loading={loading}
        />
        <StatCard
          title="Giá Trị Tồn Kho Ước Tính"
          value={kpi.totalValue >= 1e9 ? `${(kpi.totalValue / 1e9).toFixed(2)} tỷ` : `${Math.round(kpi.totalValue / 1e6).toLocaleString()} tr`}
          unit="VNĐ"
          subtitle={`Tính theo đơn giá nhập (${formatCurrency(kpi.totalValue)})`}
          icon={DollarSign}
          variant="success"
          loading={loading}
        />
        <StatCard
          title="Cảnh Báo Tồn Thấp / Hết"
          value={kpi.lowCount}
          unit="dòng hàng"
          subtitle={kpi.lowCount > 0 ? 'Cần nhập bổ sung hoặc điều chuyển' : 'Tồn kho ổn định'}
          icon={AlertTriangle}
          variant={kpi.lowCount > 0 ? 'danger' : 'success'}
          loading={loading}
          onClick={() => setStatusFilter(kpi.lowCount > 0 ? 'LOW' : 'ALL')}
        />
      </div>

      {/* 3. Filter Toolbar & Stock Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-200/80 bg-slate-50/70 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
          <div className="flex items-center gap-2 bg-white px-3.5 py-2 rounded-xl border border-slate-300 text-xs flex-1 max-w-md focus-within:ring-2 focus-within:ring-blue-500/20 focus-within:border-blue-500">
            <Search className="w-4 h-4 text-slate-400 shrink-0" />
            <input
              type="text"
              placeholder="Tìm mã SKU, tên sản phẩm, mã ô kệ (VD: SP001, A-01)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-transparent border-none outline-none w-full text-slate-700 placeholder-slate-400 text-xs"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            {selectedWarehouse === 'ALL' && (
              <select
                value={branchFilter}
                onChange={(e) => setBranchFilter(e.target.value)}
                className="border border-slate-300 rounded-xl px-3 py-2 bg-white text-slate-700 font-semibold cursor-pointer"
              >
                <option value="ALL">Tất cả chi nhánh</option>
                <option value="HN01">Kho Hà Nội (HN01)</option>
                <option value="DN01">Kho Đà Nẵng (DN01)</option>
                <option value="HCM01">Kho TP.HCM (HCM01)</option>
              </select>
            )}

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="border border-slate-300 rounded-xl px-3 py-2 bg-white text-slate-700 font-semibold cursor-pointer"
            >
              <option value="ALL">Tất cả trạng thái</option>
              <option value="OK">Sẵn hàng (Ổn định)</option>
              <option value="LOW">Sắp hết / Dưới ngưỡng</option>
              <option value="ZERO">Hết hàng (0 SP)</option>
            </select>

            <div className="flex items-center gap-1.5 border border-slate-300 rounded-xl px-3 py-2 bg-white text-slate-700 font-semibold">
              <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="bg-transparent outline-none cursor-pointer"
              >
                <option value="ma_sp">Sắp xếp: Mã SKU (A-Z)</option>
                <option value="qty_desc">Tồn kho: Cao → Thấp</option>
                <option value="qty_asc">Tồn kho: Thấp → Cao</option>
                <option value="val_desc">Giá trị tồn: Cao → Thấp</option>
              </select>
            </div>
          </div>
        </div>

        {error && (
          <div className="m-4 p-4 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 text-rose-500" />
            <span>{error}</span>
          </div>
        )}

        {loading ? (
          <div className="py-16 flex flex-col items-center justify-center text-slate-500 gap-2">
            <RefreshCw className="w-6 h-6 animate-spin text-blue-600" />
            <span className="text-sm font-medium">Đang tải danh mục tồn kho từ các node...</span>
          </div>
        ) : filteredRows.length === 0 ? (
          <EmptyState
            title="Không tìm thấy mặt hàng phù hợp"
            description="Thử thay đổi từ khóa tìm kiếm, bộ lọc trạng thái hoặc chọn chi nhánh kho khác."
            action={
              (searchQuery || statusFilter !== 'ALL' || branchFilter !== 'ALL') && (
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setStatusFilter('ALL');
                    setBranchFilter('ALL');
                  }}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold cursor-pointer"
                >
                  Xóa toàn bộ bộ lọc
                </button>
              )
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 text-slate-600 font-bold uppercase tracking-wider border-b border-slate-200">
                  <th className="py-3.5 px-4">Mã SKU</th>
                  <th className="py-3.5 px-4">Sản Phẩm</th>
                  <th className="py-3.5 px-4">Kho</th>
                  <th className="py-3.5 px-4">Vị Trí Ô Kệ</th>
                  <th className="py-3.5 px-4 text-right">Tồn Vật Lý</th>
                  <th className="py-3.5 px-4 text-right">Giá Nhập / Bán</th>
                  <th className="py-3.5 px-4 text-right">Giá Trị Tồn</th>
                  <th className="py-3.5 px-4">Tình Trạng</th>
                  <th className="py-3.5 px-4 text-center">Chi Tiết</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredRows.map((row) => (
                  <tr
                    key={row.key}
                    className="hover:bg-slate-50/80 transition-colors"
                  >
                    <td className="py-3 px-4 font-mono font-bold text-slate-900">
                      {row.ma_sp}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-800">{row.ten_sp}</div>
                      <div className="text-[11px] text-slate-400">ĐVT: {row.don_vi}</div>
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 border border-blue-200 font-bold text-[11px]">
                        {row.ma_kho}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      {row.vi_tri_ke ? (
                        <button
                          onClick={() => navigate('/map')}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-slate-700 font-mono font-bold text-[11px] border border-slate-200 transition-colors cursor-pointer"
                          title={`Vùng: ${row.vung_luu_tru} • Lấp đầy: ${row.ty_le_lap_day}%`}
                        >
                          <MapPin className="w-3 h-3 text-blue-500" />
                          <span>{row.vi_tri_ke}</span>
                        </button>
                      ) : (
                        <span className="text-slate-400 italic text-[11px]">Chưa gắn ô</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="font-black text-slate-900 text-sm">
                        {row.so_luong.toLocaleString()}
                      </div>
                      {row.ton_toi_thieu !== null && (
                        <div className="text-[10px] text-rose-500 font-semibold">
                          Min: {row.ton_toi_thieu}
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right font-mono">
                      <div className="text-slate-700 font-semibold">
                        {row.gia_nhap > 0 ? formatCurrency(row.gia_nhap) : '—'}
                      </div>
                      <div className="text-[10px] text-slate-400">
                        Bán: {row.gia_ban > 0 ? formatCurrency(row.gia_ban) : '—'}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right font-bold text-slate-800 font-mono">
                      {row.gia_tri_ton > 0 ? formatCurrency(row.gia_tri_ton) : '—'}
                    </td>
                    <td className="py-3 px-4">
                      {row.so_luong <= 0 ? (
                        <StatusBadge variant="danger">Hết hàng</StatusBadge>
                      ) : row.is_low_stock ? (
                        <StatusBadge variant="warning" pulse>Dưới ngưỡng</StatusBadge>
                      ) : (
                        <StatusBadge variant="success">Sẵn hàng</StatusBadge>
                      )}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <button
                        onClick={() => setSelectedRow(row)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors cursor-pointer"
                        title="Xem chi tiết tồn kho SKU"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* 4. Detail Drawer */}
      <DetailDrawer
        isOpen={Boolean(selectedRow)}
        onClose={() => setSelectedRow(null)}
        title={selectedRow ? `${selectedRow.ten_sp} (${selectedRow.ma_sp})` : 'Chi tiết mặt hàng'}
        subtitle={selectedRow ? `Chi nhánh ${selectedRow.ten_kho} (${selectedRow.ma_kho})` : undefined}
        width="md"
        footer={
          selectedRow && (
            <div className="flex items-center gap-2 w-full justify-end">
              <button
                onClick={() => navigate('/import')}
                className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowDownLeft className="w-3.5 h-3.5" /> Nhập thêm
              </button>
              <button
                onClick={() => navigate('/export')}
                className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowUpRight className="w-3.5 h-3.5" /> Tạo phiếu xuất
              </button>
              <button
                onClick={() => navigate('/transfer')}
                className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeftRight className="w-3.5 h-3.5" /> Điều chuyển
              </button>
            </div>
          )
        }
      >
        {selectedRow && (
          <div className="space-y-5 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-[11px] text-slate-500">Tồn Vật Lý Hiện Tại</span>
                <div className="text-2xl font-black text-slate-900 mt-1">
                  {selectedRow.so_luong.toLocaleString()}{' '}
                  <span className="text-xs font-semibold text-slate-500">{selectedRow.don_vi}</span>
                </div>
              </div>
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-[11px] text-slate-500">Vị Trí Ô Kệ (Slotting)</span>
                <div className="text-lg font-black text-blue-700 font-mono mt-1">
                  {selectedRow.vi_tri_ke || 'Chưa phân bổ'}
                </div>
                {selectedRow.vung_luu_tru && (
                  <div className="text-[10px] text-slate-500 mt-0.5">
                    {selectedRow.vung_luu_tru} · Lấp đầy {selectedRow.ty_le_lap_day}%
                  </div>
                )}
              </div>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-2.5">
              <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                Thông Số Định Giá & Kiểm Soát
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <span className="text-slate-500">Đơn giá nhập chuẩn:</span>
                <span className="font-bold font-mono text-slate-800">{formatCurrency(selectedRow.gia_nhap)}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <span className="text-slate-500">Đơn giá bán niêm yết:</span>
                <span className="font-bold font-mono text-slate-800">{formatCurrency(selectedRow.gia_ban)}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <span className="text-slate-500">Tổng giá trị tồn kho:</span>
                <span className="font-black font-mono text-emerald-700">{formatCurrency(selectedRow.gia_tri_ton)}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <span className="text-slate-500">Ngưỡng tồn tối thiểu:</span>
                <span className="font-bold text-slate-800">
                  {selectedRow.ton_toi_thieu !== null ? `${selectedRow.ton_toi_thieu} ${selectedRow.don_vi}` : 'Mặc định (15)'}
                </span>
              </div>
              <div className="flex justify-between py-1.5">
                <span className="text-slate-500">Cập nhật lần cuối:</span>
                <span className="font-mono text-slate-600">
                  {selectedRow.cap_nhat_luc
                    ? new Date(selectedRow.cap_nhat_luc).toLocaleString('vi-VN')
                    : '—'}
                </span>
              </div>
            </div>
          </div>
        )}
      </DetailDrawer>
    </div>
  );
}
