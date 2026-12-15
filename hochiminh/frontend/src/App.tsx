import { useAuth, AuthProvider } from './contexts/AuthContext';
import { WarehouseProvider } from './contexts/WarehouseContext';
import {
  BrowserRouter,
  Navigate,
  NavLink,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom';
import {
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowUpRight,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Map,
  Package,
} from 'lucide-react';
import AuditLogs from './pages/AuditLogs';
import Dashboard from './pages/Dashboard';
import Inventory from './pages/Inventory';
import Login from './pages/Login';
import StockCatalog from './pages/StockCatalog';
import Transfer from './pages/Transfer';
import WarehouseMap from './pages/WarehouseMap';

const navigation = [
  { label: 'Bảng điều khiển', to: '/', icon: LayoutDashboard, end: true },
  { label: 'Danh mục tồn kho', to: '/inventory', icon: Package },
  { label: 'Sơ đồ kho', to: '/map', icon: Map },
  { label: 'Nhập kho', to: '/import', icon: ArrowDownLeft },
  { label: 'Xuất kho', to: '/export', icon: ArrowUpRight },
  { label: 'Điều chuyển', to: '/transfer', icon: ArrowLeftRight },
  { label: 'Nhật ký kiểm toán', to: '/audit', icon: ClipboardList },
];

function WarehouseLayout() {
  const { logout, user } = useAuth();
  const location = useLocation();

  const pageTitle =
    navigation.find((item) =>
      item.end ? location.pathname === item.to : location.pathname.startsWith(item.to)
    )?.label ?? 'Dashboard';

  return (
    <div className="min-h-screen bg-slate-100 lg:flex">
      <aside className="w-full border-b border-slate-200 bg-slate-950 text-white lg:min-h-screen lg:w-64 lg:border-b-0 lg:border-r">
        <div className="border-b border-white/10 px-6 py-5">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-300">
            Quản lý kho
          </p>
          <h1 className="mt-2 text-xl font-bold">TP. Hồ Chí Minh · HCM01</h1>
        </div>
        <nav className="grid grid-cols-2 gap-1 p-3 sm:grid-cols-4 lg:grid-cols-1">
          {navigation.map(({ label, to, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              {label}
            </NavLink>
          ))}
        </nav>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="flex items-center justify-between border-b border-slate-200 bg-white px-5 py-4 sm:px-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Kho TP. Hồ Chí Minh
            </p>
            <h2 className="text-lg font-bold text-slate-900">{pageTitle}</h2>
          </div>
          <div className="flex items-center gap-3">
            <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
              HCM01
            </span>
            <span className="hidden text-sm text-slate-600 sm:inline">
              {user?.ho_ten ?? user?.username}
            </span>
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Đăng xuất</span>
            </button>
          </div>
        </header>
        <main className="p-4 sm:p-6 lg:p-8">
          <Routes>
            <Route index element={<Dashboard />} />
            <Route path="inventory" element={<StockCatalog />} />
            <Route path="map" element={<WarehouseMap />} />
            <Route path="import" element={<Inventory />} />
            <Route path="export" element={<Inventory />} />
            <Route path="transfer" element={<Transfer />} />
            <Route path="audit" element={<AuditLogs />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

function AppRoutes() {
  const { token } = useAuth();

  return (
    <Routes>
      <Route
        path="/login"
        element={token ? <Navigate to="/" replace /> : <Login />}
      />
      <Route
        path="/*"
        element={token ? <WarehouseLayout /> : <Navigate to="/login" replace />}
      />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <WarehouseProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </WarehouseProvider>
    </AuthProvider>
  );
}
