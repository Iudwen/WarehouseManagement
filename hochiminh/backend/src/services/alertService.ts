import { getDbPool } from '../config/postgresql';

export interface LowStockAlert {
  ma_kho: string;
  ten_kho: string;
  ma_sp: string;
  ten_sp: string;
  so_luong: number;
  ton_toi_thieu: number;
  ton_an_toan: number;
  muc_do: 'CRITICAL' | 'WARNING';
}

export interface SystemNotification {
  id: string;
  type: 'STOCK_ALERT' | 'SYSTEM_INFO';
  title: string;
  message: string;
  severity: 'error' | 'warning' | 'info';
  timestamp: string;
  link: string;
  metadata?: Record<string, unknown>;
}

export async function getLowStockAlerts(maKho = 'HCM01'): Promise<LowStockAlert[]> {
  if (!['HCM', 'HCM01'].includes(maKho.trim().toUpperCase())) {
    throw new Error('Ho Chi Minh backend only serves warehouse HCM01.');
  }

  const result = await getDbPool('HCM01').query<LowStockAlert>(`
    SELECT t.ma_kho, k.ten_kho, t.ma_sp, sp.ten_sp, t.so_luong,
           sp.ton_toi_thieu, sp.ton_an_toan,
           CASE WHEN t.so_luong <= sp.ton_toi_thieu THEN 'CRITICAL'
                ELSE 'WARNING' END AS muc_do
    FROM ton_kho t
    JOIN san_pham sp ON t.ma_sp = sp.ma_sp
    JOIN kho k ON t.ma_kho = k.ma_kho
    WHERE t.ma_kho = 'HCM01'
      AND t.so_luong <= sp.ton_an_toan
    ORDER BY t.so_luong ASC
  `);
  return result.rows;
}

export async function getSystemNotifications(maKho = 'HCM01') {
  const alerts = await getLowStockAlerts(maKho);
  const notifications: SystemNotification[] = alerts.map((alert) => ({
    id: `stock-${alert.ma_kho}-${alert.ma_sp}`,
    type: 'STOCK_ALERT',
    title:
      alert.muc_do === 'CRITICAL'
        ? 'Hàng tồn dưới mức tối thiểu'
        : 'Cảnh báo chạm ngưỡng tồn an toàn',
    message: `${alert.ten_sp} (${alert.ma_sp}) tại ${alert.ten_kho} còn ${alert.so_luong} đơn vị.`,
    severity: alert.muc_do === 'CRITICAL' ? 'error' : 'warning',
    timestamp: new Date().toISOString(),
    link: '/inventory',
    metadata: {
      ma_kho: alert.ma_kho,
      ma_sp: alert.ma_sp,
      so_luong: alert.so_luong,
      muc_do: alert.muc_do,
    },
  }));

  return {
    summary: {
      total: notifications.length,
      lowStockCount: notifications.length,
      transferCount: 0,
      systemOnline: true,
    },
    notifications,
  };
}
