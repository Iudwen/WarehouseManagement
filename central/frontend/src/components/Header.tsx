import { LogOut } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useWarehouse } from '../contexts/WarehouseContext';

const warehouses = [
  { value: 'ALL', label: 'Toàn quốc' },
  { value: 'HN01', label: 'Hà Nội' },
  { value: 'DN01', label: 'Đà Nẵng' },
  { value: 'HCM01', label: 'TP. Hồ Chí Minh' },
];

export default function Header() {
  const { user, logout } = useAuth();
  const { selectedWarehouse, setSelectedWarehouse } = useWarehouse();

  return (
    <header className="h-16 shrink-0 bg-white border-b border-slate-200 px-6 flex items-center justify-between">
      <div>
        <div className="text-sm font-bold text-slate-800">Central Operations</div>
        <div className="text-xs text-slate-500">Điều hành và giám sát toàn hệ thống</div>
      </div>
      <div className="flex items-center gap-4">
        <label className="flex items-center gap-2 text-xs text-slate-500">
          Khu vực
          <select
            value={selectedWarehouse}
            onChange={(event) => setSelectedWarehouse(event.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-sm text-slate-700"
          >
            {warehouses.map((warehouse) => (
              <option key={warehouse.value} value={warehouse.value}>
                {warehouse.label}
              </option>
            ))}
          </select>
        </label>
        <div className="text-right">
          <div className="text-sm font-semibold text-slate-700">{user?.ho_ten}</div>
          <div className="text-xs text-slate-500">{user?.vai_tro}</div>
        </div>
        <button
          type="button"
          onClick={logout}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-600 hover:bg-slate-50"
        >
          <LogOut className="h-4 w-4" />
          Đăng xuất
        </button>
      </div>
    </header>
  );
}
