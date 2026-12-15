import { useEffect, useRef, useState } from 'react';
import {
  Search,
  LogOut,
  Lock,
  Building2,
  WifiOff,
  Package,
  ArrowDownLeft,
  ArrowUpRight,
  ArrowLeftRight,
  X,
  RefreshCw,
} from 'lucide-react';
import { useWarehouse } from '../contexts/WarehouseContext';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import NotificationDropdown from './NotificationDropdown';
import api from '../services/api';
import type { StockItem, ImportReceiptListItem, TransferListItem } from '../types';

interface GlobalSearchResult {
  id: string;
  category: 'SKU' | 'IMPORT' | 'EXPORT' | 'TRANSFER';
  title: string;
  subtitle: string;
  badge: string;
  route: string;
}

interface ExportReceiptSearchItem {
  ma_phieu_xuat: string;
  ma_kho: string;
  ma_kh?: string | null;
  ten_kh?: string | null;
  trang_thai: string;
  items?: Array<{ ma_sp?: string }>;
}

const ROLE_LABELS: Record<string, string> = {
  ADMIN: 'Quản trị viên',
  QUAN_LY_KHO: 'Quản lý kho',
  NHAN_VIEN_KHO: 'Nhân viên kho',
  DIEU_PHOI: 'Điều phối viên',
  DATA_ANALYST: 'Chuyên viên phân tích',
};

const ROUTE_LABELS: Record<string, string> = {
  '/': 'Bảng Điều Khiển',
  '/inventory': 'Danh Mục Tồn Kho',
  '/map': 'Sơ Đồ Vị Trí Kho',
  '/import': 'Nhập Kho',
  '/export': 'Xuất Kho',
  '/transfer': 'Điều Chuyển Liên Kho (Saga)',
  '/audit': 'Kiểm Kê & Báo Cáo',
  '/reports': 'Dự Báo & Khai Phá Dữ Liệu',
  '/forecast': 'Dự Báo Nhu Cầu Tồn Kho',
  '/data-mining': 'Khai Phá Dữ Liệu (DSS)',
  '/monitoring': 'Giám Sát Hệ Thống Phân Tán',
  '/backup': 'Sao Lưu & Phục Hồi Dữ Liệu',
};

export default function Header() {
  const { selectedWarehouse, setSelectedWarehouse, isWarehouseLocked } = useWarehouse();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [offlineNodes, setOfflineNodes] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [searchResults, setSearchResults] = useState<GlobalSearchResult[]>([]);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === '/') {
        const target = e.target as HTMLElement | null;
        const isTyping =
          target &&
          (target.tagName === 'INPUT' ||
            target.tagName === 'TEXTAREA' ||
            target.tagName === 'SELECT' ||
            target.isContentEditable);
        if (!isTyping) {
          e.preventDefault();
          searchInputRef.current?.focus();
          setSearchOpen(true);
        }
      } else if (e.key === 'Escape') {
        setSearchOpen(false);
        searchInputRef.current?.blur();
      }
    };

    const handleClickOutside = (e: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  useEffect(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!user || !q) {
      return;
    }

    let active = true;
    const timer = setTimeout(async () => {
      setSearchLoading(true);
      setSearchError(null);

      try {
        const [summaryRes, importRes, exportRes, transferRes] = await Promise.allSettled([
          api.get('/dashboard/summary', { params: { ma_kho: selectedWarehouse } }),
          api.get('/inventory/import', { params: { ma_kho: selectedWarehouse } }),
          api.get('/inventory/export', { params: { ma_kho: selectedWarehouse } }),
          api.get('/transfer', {
            params: selectedWarehouse !== 'ALL' ? { ma_kho: selectedWarehouse } : undefined,
          }),
        ]);

        if (!active) return;

        const allFailed =
          summaryRes.status === 'rejected' &&
          importRes.status === 'rejected' &&
          exportRes.status === 'rejected' &&
          transferRes.status === 'rejected';

        if (allFailed) {
          setSearchResults([]);
          setSearchError('Không thể kết nối máy chủ để tìm kiếm dữ liệu.');
          return;
        }

        const matched: GlobalSearchResult[] = [];

        if (summaryRes.status === 'fulfilled') {
          const sumData = summaryRes.value.data?.data || summaryRes.value.data || {};
          const stocks: StockItem[] = sumData.stocks || sumData.san_pham || [];
          stocks
            .filter(
              (s) =>
                s.ma_sp?.toLowerCase().includes(q) ||
                (s.ten_sp && s.ten_sp.toLowerCase().includes(q)) ||
                s.ma_kho?.toLowerCase().includes(q)
            )
            .slice(0, 5)
            .forEach((s) => {
              matched.push({
                id: `sku-${s.ma_kho}-${s.ma_sp}`,
                category: 'SKU',
                title: `${s.ma_sp} — ${s.ten_sp || s.ma_sp}`,
                subtitle: `Kho ${s.ma_kho} • Tồn: ${Number(s.so_luong || 0).toLocaleString('vi-VN')} SP`,
                badge: 'Tồn kho',
                route: '/inventory',
              });
            });
        }

        if (importRes.status === 'fulfilled') {
          const imports: ImportReceiptListItem[] = importRes.value.data?.data || [];
          imports
            .filter(
              (r) =>
                r.ma_phieu_nhap?.toLowerCase().includes(q) ||
                (r.ten_ncc && r.ten_ncc.toLowerCase().includes(q)) ||
                (r.ma_ncc && r.ma_ncc.toLowerCase().includes(q)) ||
                r.items?.some((it) => it.ma_sp?.toLowerCase().includes(q))
            )
            .slice(0, 4)
            .forEach((r) => {
              matched.push({
                id: `imp-${r.ma_kho}-${r.ma_phieu_nhap}`,
                category: 'IMPORT',
                title: r.ma_phieu_nhap,
                subtitle: `Nhập • ${r.ma_kho} • ${r.ten_ncc || r.ma_ncc || 'NCC'}`,
                badge: r.trang_thai,
                route: '/import',
              });
            });
        }

        if (exportRes.status === 'fulfilled') {
          const exportsList: ExportReceiptSearchItem[] = exportRes.value.data?.data || [];
          exportsList
            .filter(
              (r) =>
                r.ma_phieu_xuat?.toLowerCase().includes(q) ||
                (r.ten_kh && r.ten_kh.toLowerCase().includes(q)) ||
                (r.ma_kh && r.ma_kh.toLowerCase().includes(q)) ||
                r.items?.some((it) => it.ma_sp?.toLowerCase().includes(q))
            )
            .slice(0, 4)
            .forEach((r) => {
              matched.push({
                id: `exp-${r.ma_kho}-${r.ma_phieu_xuat}`,
                category: 'EXPORT',
                title: r.ma_phieu_xuat,
                subtitle: `Xuất • ${r.ma_kho} • ${r.ten_kh || r.ma_kh || 'Khách hàng'}`,
                badge: r.trang_thai,
                route: '/export',
              });
            });
        }

        if (transferRes.status === 'fulfilled') {
          const transfers: TransferListItem[] = transferRes.value.data?.data || [];
          transfers
            .filter(
              (t) =>
                t.ma_phieu_dc?.toLowerCase().includes(q) ||
                t.ma_sp?.toLowerCase().includes(q) ||
                (t.ten_sp && t.ten_sp.toLowerCase().includes(q))
            )
            .slice(0, 4)
            .forEach((t) => {
              matched.push({
                id: `trf-${t.ma_phieu_dc}`,
                category: 'TRANSFER',
                title: t.ma_phieu_dc,
                subtitle: `Điều chuyển • ${t.kho_xuat} → ${t.kho_nhap} • ${t.ma_sp}`,
                badge: t.trang_thai,
                route: '/transfer',
              });
            });
        }

        setSearchResults(matched);
      } catch {
        if (active) {
          setSearchError('Lỗi khi tìm kiếm dữ liệu.');
        }
      } finally {
        if (active) {
          setSearchLoading(false);
        }
      }
    }, 300);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [searchQuery, selectedWarehouse, user]);

  useEffect(() => {
    if (!user) return;
    let active = true;

    const checkClusterStatus = async () => {
      try {
        if (user.vai_tro === 'ADMIN') {
          const res = await api.get('/monitoring/health');
          const infra = res.data?.data?.infrastructure;
          if (infra && active) {
            const down: string[] = [];
            if (infra.postgresHN !== 'ONLINE') down.push('HN01');
            if (infra.postgresDN !== 'ONLINE') down.push('DN01');
            if (infra.postgresHCM !== 'ONLINE') down.push('HCM01');
            setOfflineNodes(down);
          }
        } else {
          const res = await api.get(`/dashboard/summary?ma_kho=${selectedWarehouse}`);
          if (active && Array.isArray(res.data?.offline_nodes)) {
            setOfflineNodes(res.data.offline_nodes);
          }
        }
      } catch {
        // Bỏ qua lỗi polling nền
      }
    };

    checkClusterStatus();
    const timer = setInterval(checkClusterStatus, 15000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [user, selectedWarehouse]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const displayName = user?.ho_ten || user?.username || 'Chưa đăng nhập';
  const roleLabel = user?.vai_tro ? ROLE_LABELS[user.vai_tro] || user.vai_tro : 'Khách';
  const currentRouteName = ROUTE_LABELS[location.pathname] || 'Trang Hiện Tại';
  const initials = displayName
    .split(' ')
    .filter(Boolean)
    .slice(-2)
    .map((w) => w[0]?.toUpperCase())
    .join('') || 'U';

  return (
    <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between shrink-0 shadow-xs z-30 select-none">
      {/* Left: Breadcrumbs & Search */}
      <div className="flex items-center gap-6">
        <div className="hidden md:flex items-center gap-2 text-xs text-slate-500 font-medium">
          <Link to="/" className="text-slate-400 hover:text-slate-700 transition-colors">
            WMS
          </Link>
          <span className="text-slate-300">/</span>
          <span className="font-semibold text-slate-800">{currentRouteName}</span>
        </div>

        <div ref={searchContainerRef} className="relative">
          <div className="flex items-center gap-2 bg-slate-100 hover:bg-slate-200/70 focus-within:bg-white focus-within:ring-2 focus-within:ring-blue-500/20 focus-within:border-blue-500 px-3.5 py-1.5 rounded-xl text-xs border border-slate-200 transition-all w-60 sm:w-80">
            <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onFocus={() => setSearchOpen(true)}
              onChange={(e) => {
                const next = e.target.value;
                setSearchQuery(next);
                setSearchOpen(true);
                if (!next.trim()) {
                  setSearchResults([]);
                  setSearchError(null);
                  setSearchLoading(false);
                }
              }}
              placeholder="Tìm SKU, sản phẩm, mã phiếu..."
              className="bg-transparent border-none outline-none w-full text-slate-700 placeholder-slate-400 text-xs"
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSearchResults([]);
                  setSearchError(null);
                  searchInputRef.current?.focus();
                }}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
                title="Xóa tìm kiếm"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            ) : (
              <kbd className="hidden sm:inline-block text-[10px] font-mono text-slate-400 bg-white border border-slate-200 px-1.5 py-0.5 rounded shadow-2xs">
                /
              </kbd>
            )}
          </div>

          {searchOpen && searchQuery.trim() && (
            <div className="absolute left-0 mt-2 w-80 sm:w-96 bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden z-50">
              <div className="px-3.5 py-2 bg-slate-50 border-b border-slate-100 flex items-center justify-between text-[11px] text-slate-500 font-semibold">
                <span>Kết quả tại kho: {selectedWarehouse === 'ALL' ? 'Toàn quốc' : selectedWarehouse}</span>
                {searchLoading && <RefreshCw className="w-3.5 h-3.5 animate-spin text-blue-600" />}
              </div>

              <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                {searchError ? (
                  <div className="p-4 text-xs text-rose-600 font-medium">{searchError}</div>
                ) : !searchLoading && searchResults.length === 0 ? (
                  <div className="p-4 text-xs text-slate-500 text-center">
                    Không tìm thấy kết quả phù hợp cho "<strong className="text-slate-700">{searchQuery.trim()}</strong>".
                  </div>
                ) : (
                  searchResults.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setSearchOpen(false);
                        navigate(item.route);
                      }}
                      className="w-full px-3.5 py-2.5 text-left hover:bg-slate-50 flex items-center gap-3 transition-colors cursor-pointer"
                    >
                      <span
                        className={`p-1.5 rounded-lg shrink-0 ${
                          item.category === 'SKU'
                            ? 'bg-blue-50 text-blue-600'
                            : item.category === 'IMPORT'
                            ? 'bg-emerald-50 text-emerald-600'
                            : item.category === 'EXPORT'
                            ? 'bg-amber-50 text-amber-600'
                            : 'bg-purple-50 text-purple-600'
                        }`}
                      >
                        {item.category === 'SKU' ? (
                          <Package className="w-3.5 h-3.5" />
                        ) : item.category === 'IMPORT' ? (
                          <ArrowDownLeft className="w-3.5 h-3.5" />
                        ) : item.category === 'EXPORT' ? (
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        ) : (
                          <ArrowLeftRight className="w-3.5 h-3.5" />
                        )}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold text-slate-800 truncate">{item.title}</div>
                        <div className="text-[11px] text-slate-500 truncate">{item.subtitle}</div>
                      </div>
                      <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-600 shrink-0">
                        {item.badge}
                      </span>
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Right: Warehouse Context, Health Status, Notifications & Profile */}
      <div className="flex items-center gap-4">
        {/* Dynamic Warehouse Selector / Branch Lock Indicator */}
        <div className="flex items-center gap-2">
          <span className="hidden lg:inline text-[11px] font-bold text-slate-400 uppercase tracking-wider">
            Chi nhánh:
          </span>
          {isWarehouseLocked ? (
            <div
              className="flex items-center gap-1.5 bg-slate-100 text-slate-700 font-bold text-xs px-3 py-1.5 rounded-xl border border-slate-300 select-none shadow-2xs"
              title="Kho chi nhánh được cố định theo phân quyền tài khoản"
            >
              <Lock className="w-3.5 h-3.5 text-slate-500" />
              <span>
                {selectedWarehouse === 'HN01'
                  ? 'Kho Hà Nội (HN01)'
                  : selectedWarehouse === 'DN01'
                  ? 'Kho Đà Nẵng (DN01)'
                  : selectedWarehouse === 'HCM01'
                  ? 'Kho TP.HCM (HCM01)'
                  : selectedWarehouse}
              </span>
            </div>
          ) : (
            <div className="relative">
              <select
                value={selectedWarehouse}
                onChange={(e) => setSelectedWarehouse(e.target.value)}
                className="bg-blue-50 hover:bg-blue-100/80 font-bold text-blue-700 text-xs px-3 py-1.5 pr-8 rounded-xl border border-blue-200 focus:outline-blue-500 cursor-pointer shadow-2xs transition-all appearance-none"
              >
                <option value="ALL">🌐 Toàn quốc (Tất cả chi nhánh)</option>
                <option value="HN01">🏢 Kho Hà Nội (HN01)</option>
                <option value="DN01">🏢 Kho Đà Nẵng (DN01)</option>
                <option value="HCM01">🏢 Kho TP.HCM (HCM01)</option>
              </select>
              <Building2 className="w-3.5 h-3.5 text-blue-500 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          )}
        </div>

        {/* System Pulse Indicator (Realtime Cluster Health) */}
        {offlineNodes.length > 0 ? (
          <button
            type="button"
            onClick={() => user?.vai_tro === 'ADMIN' && navigate('/monitoring')}
            className={`hidden md:flex items-center gap-1.5 px-2.5 py-1 bg-rose-50 text-rose-700 border border-rose-200 rounded-full text-[11px] font-semibold ${
              user?.vai_tro === 'ADMIN' ? 'hover:bg-rose-100 cursor-pointer' : ''
            }`}
            title={`Không thể kết nối tới node: ${offlineNodes.join(', ')}`}
          >
            <WifiOff className="w-3.5 h-3.5 text-rose-600 shrink-0" />
            <span>Mất kết nối: {offlineNodes.join(', ')}</span>
          </button>
        ) : (
          <div
            className="hidden md:flex items-center gap-1.5 px-2.5 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full text-[11px] font-semibold"
            title="Tất cả các node dữ liệu đang kết nối bình thường"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>Hệ Thống Sẵn Sàng</span>
          </div>
        )}

        {/* Notifications Dropdown */}
        <NotificationDropdown selectedWarehouse={selectedWarehouse} />

        {/* User Profile Card */}
        <div className="flex items-center gap-3 pl-3 border-l border-slate-200">
          <div className="w-8 h-8 rounded-full bg-slate-900 border border-slate-700 flex items-center justify-center text-white font-bold text-xs shadow-xs">
            {initials}
          </div>
          <div className="text-left hidden sm:block">
            <div className="text-xs font-bold text-slate-900 leading-tight">
              {displayName}
            </div>
            <div className="text-[11px] text-slate-500 font-medium">
              {roleLabel} {user?.ma_kho ? `• ${user.ma_kho}` : ''}
            </div>
          </div>
          <button
            onClick={handleLogout}
            title="Đăng xuất khỏi hệ thống"
            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
