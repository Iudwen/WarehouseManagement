import { BrowserRouter, Routes, Route, useLocation, Link } from 'react-router-dom';
import { AlertTriangle, ArrowLeft } from 'lucide-react';
import { AuthProvider } from './contexts/AuthContext';
import { WarehouseProvider } from './contexts/WarehouseContext';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import StockCatalog from './pages/StockCatalog';
import Inventory from './pages/Inventory';
import Transfer from './pages/Transfer';
import AuditLogs from './pages/AuditLogs';
import WarehouseMap from './pages/WarehouseMap';
import Login from './pages/Login';
import DemandForecast from './pages/DemandForecast';
import SystemMonitoring from './pages/SystemMonitoring';
import BackupRecovery from './pages/BackupRecovery';

function NotFound() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-white border border-slate-200/80 rounded-2xl p-8 text-center shadow-xs space-y-4">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600">
          <AlertTriangle className="w-7 h-7" />
        </div>
        <div className="space-y-1.5">
          <span className="inline-block px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 font-mono text-xs font-bold">
            404 • KHÔNG TÌM THẤY TRANG
          </span>
          <h1 className="text-xl font-black text-slate-900">Đường dẫn không tồn tại</h1>
          <p className="text-xs text-slate-500 leading-relaxed">
            Trang bạn đang truy cập không hợp lệ hoặc đã được di chuyển. Vui lòng kiểm tra lại đường dẫn.
          </p>
        </div>
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-xs transition-all"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Quay về Bảng Điều Khiển</span>
        </Link>
      </div>
    </div>
  );
}

function AppRoutes() {
  const location = useLocation();
  const isLoginPage = location.pathname === '/login';

  if (isLoginPage) {
    return (
      <Routes>
        <Route path="/login" element={<Login />} />
      </Routes>
    );
  }

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/inventory" element={<StockCatalog />} />
        <Route path="/map" element={<WarehouseMap />} />
        <Route path="/import" element={<Inventory />} />
        <Route path="/export" element={<Inventory />} />
        <Route path="/transfer" element={<Transfer />} />
        <Route path="/audit" element={<AuditLogs />} />
        <Route path="/logs" element={<AuditLogs />} />
        <Route path="/reports" element={<DemandForecast />} />
        <Route path="/data-mining" element={<DemandForecast />} />
        <Route path="/forecast" element={<DemandForecast />} />
        <Route path="/monitoring" element={<SystemMonitoring />} />
        <Route path="/backup" element={<BackupRecovery />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Layout>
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