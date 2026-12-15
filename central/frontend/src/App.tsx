import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { WarehouseProvider } from './contexts/WarehouseContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Transfer from './pages/Transfer';
import AuditLogs from './pages/AuditLogs';
import DemandForecast from './pages/DemandForecast';
import SystemMonitoring from './pages/SystemMonitoring';
import BackupRecovery from './pages/BackupRecovery';

function AppRoutes() {
  const { token } = useAuth();
  const location = useLocation();

  if (location.pathname === '/login') {
    return token ? <Navigate to="/" replace /> : <Login />;
  }

  if (!token) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/transfer" element={<Transfer />} />
        <Route path="/audit" element={<AuditLogs />} />
        <Route path="/data-mining" element={<DemandForecast />} />
        <Route path="/monitoring" element={<SystemMonitoring />} />
        <Route path="/backup" element={<BackupRecovery />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <WarehouseProvider>
          <AppRoutes />
        </WarehouseProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
