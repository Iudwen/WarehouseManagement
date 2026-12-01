import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  AlertTriangle,
  ArrowRightLeft,
  CheckCheck,
  RefreshCw,
  CheckCircle2,
  ExternalLink,
  ShieldCheck,
  Package,
} from 'lucide-react';
import api from '../services/api';

interface SystemNotification {
  id: string;
  type: 'STOCK_ALERT' | 'TRANSFER_PENDING' | 'SYSTEM_INFO';
  title: string;
  message: string;
  severity: 'error' | 'warning' | 'info';
  timestamp: string;
  link: string;
  metadata?: Record<string, any>;
}

interface NotificationSummary {
  total: number;
  lowStockCount: number;
  transferCount: number;
  systemOnline: boolean;
}

interface NotificationDropdownProps {
  selectedWarehouse?: string;
}

export default function NotificationDropdown({ selectedWarehouse = 'ALL' }: NotificationDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<SystemNotification[]>([]);
  const [summary, setSummary] = useState<NotificationSummary>({
    total: 0,
    lowStockCount: 0,
    transferCount: 0,
    systemOnline: true,
  });
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'ALL' | 'STOCK' | 'TRANSFER'>('ALL');
  const [readIds, setReadIds] = useState<Set<string>>(() => {
    try {
      const saved = localStorage.getItem('wms_read_notification_ids');
      return saved ? new Set(JSON.parse(saved)) : new Set();
    } catch {
      return new Set();
    }
  });

  const dropdownRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  const fetchNotifications = async (showLoading = true) => {
    if (showLoading) setLoading(true);
    try {
      const res = await api.get('/alerts/notifications', {
        params: { ma_kho: selectedWarehouse },
      });
      if (res.data?.success) {
        setNotifications(res.data.notifications || []);
        if (res.data.summary) {
          setSummary(res.data.summary);
        }
      }
    } catch (err) {
      console.error('Lỗi khi tải thông báo hệ thống:', err);
    } finally {
      if (showLoading) setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications(true);
    // Tự động kiểm tra thông báo mới mỗi 45 giây
    const interval = setInterval(() => {
      fetchNotifications(false);
    }, 45000);
    return () => clearInterval(interval);
  }, [selectedWarehouse]);

  // Đóng dropdown khi click ra ngoài hoặc bấm Escape (Light dismiss UX)
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const markAllAsRead = () => {
    const allIds = new Set([...readIds, ...notifications.map((n) => n.id)]);
    setReadIds(allIds);
    try {
      localStorage.setItem('wms_read_notification_ids', JSON.stringify(Array.from(allIds)));
    } catch (e) {
      console.warn('Không thể lưu trạng thái đã xem vào localStorage:', e);
    }
  };

  const handleNotificationClick = (item: SystemNotification) => {
    // Đánh dấu thông báo này đã xem
    const nextReadIds = new Set(readIds);
    nextReadIds.add(item.id);
    setReadIds(nextReadIds);
    try {
      localStorage.setItem('wms_read_notification_ids', JSON.stringify(Array.from(nextReadIds)));
    } catch {}

    setIsOpen(false);
    if (item.link) {
      navigate(item.link);
    }
  };

  // Tính số lượng thông báo chưa đọc (loại trừ thông báo hệ thống thông thường)
  const unreadCount = notifications.filter(
    (n) => !readIds.has(n.id) && n.type !== 'SYSTEM_INFO'
  ).length;

  const filteredNotifications = notifications.filter((n) => {
    if (activeTab === 'STOCK') return n.type === 'STOCK_ALERT';
    if (activeTab === 'TRANSFER') return n.type === 'TRANSFER_PENDING';
    return true;
  });

  return (
    <div className="relative inline-block text-left" ref={dropdownRef}>
      {/* Nút Chuông Thông Báo */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`relative p-2 rounded-xl transition-all cursor-pointer flex items-center justify-center ${
          isOpen
            ? 'bg-blue-100/80 text-blue-700 shadow-xs ring-2 ring-blue-500/30'
            : unreadCount > 0
            ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            : 'text-slate-400 hover:text-slate-600 hover:bg-slate-100'
        }`}
        title={`Thông báo hệ thống (${unreadCount} mới)`}
        aria-label="Thông báo hệ thống"
        aria-expanded={isOpen}
      >
        <Bell className="w-4 h-4" />

        {/* Badge số lượng thông báo thật */}
        {unreadCount > 0 ? (
          <span className="absolute -top-1 -right-1 bg-rose-600 text-white font-bold text-[10px] min-w-4.5 h-4.5 px-1 rounded-full flex items-center justify-center ring-2 ring-white shadow-xs animate-pulse">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        ) : (
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-emerald-500 rounded-full ring-2 ring-white" />
        )}
      </button>

      {/* Dropdown Panel */}
      {isOpen && (
        <div className="absolute right-0 top-full mt-2.5 w-84 sm:w-96 bg-white border border-slate-200 rounded-2xl shadow-2xl z-50 overflow-hidden ring-1 ring-slate-900/5 animate-in fade-in slide-in-from-top-2 duration-150">
          {/* Header Panel */}
          <div className="p-3.5 bg-slate-900 text-white flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center text-white shadow-xs">
                <Bell className="w-3.5 h-3.5" />
              </div>
              <div>
                <h4 className="text-xs font-bold leading-none text-white">Thông Báo Vận Hành</h4>
                <p className="text-[10px] text-slate-400 mt-1">
                  {unreadCount > 0
                    ? `${unreadCount} cảnh báo cần xử lý`
                    : 'Tất cả các kho đang ổn định'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={() => fetchNotifications(true)}
                disabled={loading}
                title="Tải lại thông báo"
                className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-blue-400' : ''}`} />
              </button>

              {unreadCount > 0 && (
                <button
                  onClick={markAllAsRead}
                  title="Đánh dấu tất cả là đã đọc"
                  className="flex items-center gap-1 text-[11px] font-medium text-slate-300 hover:text-white px-2 py-1 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <CheckCheck className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Đã đọc</span>
                </button>
              )}
            </div>
          </div>

          {/* Filter Tab Pills */}
          <div className="flex items-center gap-1.5 px-3 py-2 bg-slate-50 border-b border-slate-200 text-xs">
            <button
              onClick={() => setActiveTab('ALL')}
              className={`px-2.5 py-1 rounded-lg font-semibold text-[11px] transition-all cursor-pointer ${
                activeTab === 'ALL'
                  ? 'bg-blue-600 text-white shadow-2xs'
                  : 'text-slate-600 hover:bg-slate-200/70'
              }`}
            >
              Tất cả ({notifications.length})
            </button>
            <button
              onClick={() => setActiveTab('STOCK')}
              className={`px-2.5 py-1 rounded-lg font-semibold text-[11px] transition-all cursor-pointer ${
                activeTab === 'STOCK'
                  ? 'bg-rose-600 text-white shadow-2xs'
                  : 'text-slate-600 hover:bg-slate-200/70'
              }`}
            >
              Tồn kho ({summary.lowStockCount})
            </button>
            <button
              onClick={() => setActiveTab('TRANSFER')}
              className={`px-2.5 py-1 rounded-lg font-semibold text-[11px] transition-all cursor-pointer ${
                activeTab === 'TRANSFER'
                  ? 'bg-amber-600 text-white shadow-2xs'
                  : 'text-slate-600 hover:bg-slate-200/70'
              }`}
            >
              Điều chuyển ({summary.transferCount})
            </button>
          </div>

          {/* Notification List Items */}
          <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
            {filteredNotifications.length > 0 ? (
              filteredNotifications.map((item) => {
                const isRead = readIds.has(item.id);
                return (
                  <div
                    key={item.id}
                    onClick={() => handleNotificationClick(item)}
                    className={`p-3.5 transition-colors cursor-pointer flex items-start gap-3 hover:bg-blue-50/50 ${
                      isRead ? 'opacity-65 bg-white' : 'bg-slate-50/40'
                    }`}
                  >
                    {/* Category Icon */}
                    <div
                      className={`w-7 h-7 rounded-xl shrink-0 flex items-center justify-center mt-0.5 shadow-2xs ${
                        item.type === 'STOCK_ALERT'
                          ? item.severity === 'error'
                            ? 'bg-rose-100 text-rose-600 border border-rose-200'
                            : 'bg-amber-100 text-amber-600 border border-amber-200'
                          : item.type === 'TRANSFER_PENDING'
                          ? 'bg-blue-100 text-blue-600 border border-blue-200'
                          : 'bg-emerald-100 text-emerald-600 border border-emerald-200'
                      }`}
                    >
                      {item.type === 'STOCK_ALERT' ? (
                        <AlertTriangle className="w-3.5 h-3.5" />
                      ) : item.type === 'TRANSFER_PENDING' ? (
                        <ArrowRightLeft className="w-3.5 h-3.5" />
                      ) : (
                        <ShieldCheck className="w-3.5 h-3.5" />
                      )}
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1 mb-1">
                        <span
                          className={`text-xs font-bold leading-tight truncate ${
                            item.severity === 'error'
                              ? 'text-rose-900'
                              : item.severity === 'warning'
                              ? 'text-amber-900'
                              : 'text-slate-800'
                          }`}
                        >
                          {item.title}
                        </span>
                        {!isRead && item.type !== 'SYSTEM_INFO' && (
                          <span className="w-1.5 h-1.5 rounded-full bg-blue-600 shrink-0" />
                        )}
                      </div>

                      <p className="text-[11px] text-slate-600 leading-snug line-clamp-2">
                        {item.message}
                      </p>

                      <div className="flex items-center justify-between mt-2 pt-1.5 border-t border-slate-100 text-[10px] text-slate-400 font-medium">
                        <span className="inline-flex items-center gap-1 text-blue-600 font-semibold group">
                          Xem chi tiết <ExternalLink className="w-2.5 h-2.5" />
                        </span>
                        <span>{new Date(item.timestamp).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="p-8 text-center">
                <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-2.5 shadow-2xs">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div className="text-xs font-bold text-slate-800">Không có cảnh báo mới</div>
                <div className="text-[11px] text-slate-500 mt-1 max-w-xs mx-auto">
                  Tất cả các kho tại chi nhánh này đều đang hoạt động trong ngưỡng an toàn!
                </div>
              </div>
            )}
          </div>

          {/* Footer Quick Links */}
          <div className="p-2.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-[11px]">
            <button
              onClick={() => {
                setIsOpen(false);
                navigate('/inventory');
              }}
              className="text-slate-600 hover:text-blue-700 font-semibold flex items-center gap-1 cursor-pointer"
            >
              <Package className="w-3.5 h-3.5 text-slate-400" />
              <span>Kho hàng</span>
            </button>
            <button
              onClick={() => {
                setIsOpen(false);
                navigate('/transfer');
              }}
              className="text-slate-600 hover:text-blue-700 font-semibold flex items-center gap-1 cursor-pointer"
            >
              <ArrowRightLeft className="w-3.5 h-3.5 text-slate-400" />
              <span>Điều chuyển</span>
            </button>
            <button
              onClick={() => setIsOpen(false)}
              className="text-slate-400 hover:text-slate-600 font-medium cursor-pointer"
            >
              Đóng
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
