import { NavLink } from 'react-router-dom';
import {
  Activity,
  ArrowLeftRight,
  Building2,
  ClipboardList,
  DatabaseBackup,
  LayoutDashboard,
  LineChart,
} from 'lucide-react';

const navigation = [
  { to: '/', label: 'Dashboard toàn quốc', icon: LayoutDashboard },
  { to: '/transfer', label: 'Quản lý điều chuyển', icon: ArrowLeftRight },
  { to: '/audit', label: 'Audit', icon: ClipboardList },
  { to: '/data-mining', label: 'Data Mining', icon: LineChart },
  { to: '/monitoring', label: 'Monitoring', icon: Activity },
  { to: '/backup', label: 'Backup Recovery', icon: DatabaseBackup },
];

export default function Sidebar() {
  return (
    <aside className="w-64 shrink-0 bg-slate-900 text-slate-300 flex flex-col border-r border-slate-800">
      <div className="p-5 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-blue-600/20 text-blue-400 border border-blue-500/30">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <div className="text-sm font-black text-white">Warehouse Management</div>
            <div className="text-xs text-slate-400">Central Data Center</div>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-3 space-y-1">
        {navigation.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                isActive
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`
            }
          >
            <Icon className="w-4 h-4 shrink-0" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
