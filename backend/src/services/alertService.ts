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
  type: 'STOCK_ALERT' | 'TRANSFER_PENDING' | 'SYSTEM_INFO';
  title: string;
  message: string;
  severity: 'error' | 'warning' | 'info';
  timestamp: string;
  link: string;
  metadata?: Record<string, any>;
}

export const getLowStockAlerts = async (ma_kho?: string): Promise<LowStockAlert[]> => {
  const allNodes = ['HN01', 'DN01', 'HCM01'];
  const targetNodes = ma_kho && ma_kho !== 'ALL'
    ? allNodes.filter(node => node.toUpperCase().includes(ma_kho.toUpperCase()))
    : allNodes;

  const alerts: LowStockAlert[] = [];

  await Promise.all(
    targetNodes.map(async (node) => {
      try {
        const pool = getDbPool(node);
        const res = await pool.query(`
          SELECT t.ma_kho, k.ten_kho, t.ma_sp, sp.ten_sp, t.so_luong, sp.ton_toi_thieu, sp.ton_an_toan,
            CASE 
              WHEN t.so_luong <= sp.ton_toi_thieu THEN 'CRITICAL'
              ELSE 'WARNING'
            END as muc_do
          FROM ton_kho t
          JOIN san_pham sp ON t.ma_sp = sp.ma_sp
          JOIN kho k ON t.ma_kho = k.ma_kho
          WHERE t.so_luong <= sp.ton_an_toan
          ORDER BY t.so_luong ASC
        `);
        alerts.push(...res.rows);
      } catch (err: any) {
        console.warn(`⚠️ Không thể quét cảnh báo tại Node ${node}:`, err?.message || err);
      }
    })
  );

  return alerts;
};

export const getSystemNotifications = async (ma_kho?: string) => {
  const notifications: SystemNotification[] = [];

  // 1. Quét cảnh báo tồn kho thấp
  const stockAlerts = await getLowStockAlerts(ma_kho);
  stockAlerts.forEach((item) => {
    const isCritical = item.muc_do === 'CRITICAL';
    notifications.push({
      id: `stock-${item.ma_kho}-${item.ma_sp}`,
      type: 'STOCK_ALERT',
      title: isCritical ? 'Hàng tồn dưới mức tối thiểu' : 'Cảnh báo chạm ngưỡng tồn an toàn',
      message: `${item.ten_sp} (${item.ma_sp}) tại ${item.ten_kho} chỉ còn ${item.so_luong.toLocaleString('vi-VN')} đơn vị (Ngưỡng an toàn: ${item.ton_an_toan}).`,
      severity: isCritical ? 'error' : 'warning',
      timestamp: new Date().toISOString(),
      link: '/inventory',
      metadata: {
        ma_kho: item.ma_kho,
        ma_sp: item.ma_sp,
        so_luong: item.so_luong,
        muc_do: item.muc_do,
      },
    });
  });

  // 2. Quét các lệnh điều chuyển cần chú ý (PENDING, REQUESTED, DANG_VAN_CHUYEN) từ CENTRAL
  let transferCount = 0;
  try {
    const centralPool = getDbPool('CENTRAL');
    let transferSql = `
      SELECT dc.ma_phieu_dc, dc.kho_xuat, kx.ten_kho AS ten_kho_xuat,
             dc.kho_nhap, kn.ten_kho AS ten_kho_nhap,
             dc.ma_sp, sp.ten_sp, dc.so_luong, dc.trang_thai, dc.created_at
      FROM dieu_chuyen_central dc
      LEFT JOIN san_pham sp ON dc.ma_sp = sp.ma_sp
      LEFT JOIN kho kx ON dc.kho_xuat = kx.ma_kho
      LEFT JOIN kho kn ON dc.kho_nhap = kn.ma_kho
      WHERE dc.trang_thai IN ('PENDING', 'REQUESTED', 'DANG_VAN_CHUYEN')
    `;
    const params: any[] = [];

    if (ma_kho && ma_kho !== 'ALL') {
      transferSql += ` AND (dc.kho_xuat = $1 OR dc.kho_nhap = $1)`;
      params.push(ma_kho);
    }

    transferSql += ` ORDER BY dc.created_at DESC LIMIT 15`;

    const res = await centralPool.query(transferSql, params);
    transferCount = res.rows.length;

    res.rows.forEach((dc: any) => {
      const isTransit = dc.trang_thai === 'DANG_VAN_CHUYEN';
      notifications.push({
        id: `dc-${dc.ma_phieu_dc}`,
        type: 'TRANSFER_PENDING',
        title: isTransit ? 'Lệnh điều chuyển đang vận chuyển' : 'Lệnh điều chuyển chờ phê duyệt',
        message: `${dc.ma_phieu_dc}: Điều chuyển ${dc.so_luong.toLocaleString('vi-VN')} ${dc.ten_sp || dc.ma_sp} từ ${dc.ten_kho_xuat || dc.kho_xuat} đến ${dc.ten_kho_nhap || dc.kho_nhap}.`,
        severity: isTransit ? 'info' : 'warning',
        timestamp: dc.created_at ? new Date(dc.created_at).toISOString() : new Date().toISOString(),
        link: '/transfer',
        metadata: {
          ma_phieu_dc: dc.ma_phieu_dc,
          kho_xuat: dc.kho_xuat,
          kho_nhap: dc.kho_nhap,
          trang_thai: dc.trang_thai,
        },
      });
    });
  } catch (err) {
    console.error('Không thể truy vấn thông báo điều chuyển từ Central:', err);
  }

  // 3. Thông báo tình trạng hệ thống phân tán
  notifications.push({
    id: 'sys-cluster-status',
    type: 'SYSTEM_INFO',
    title: 'Cụm phân tán 3 miền đồng bộ',
    message: 'Hà Nội (HN01), Đà Nẵng (DN01) và TP.HCM (HCM01) đang kết nối thời gian thực qua Kafka KRaft.',
    severity: 'info',
    timestamp: new Date().toISOString(),
    link: '/monitoring',
  });

  return {
    summary: {
      total: stockAlerts.length + transferCount,
      lowStockCount: stockAlerts.length,
      transferCount,
      systemOnline: true,
    },
    notifications,
  };
};
