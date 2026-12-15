import { Response } from 'express';
import { CentralRequest } from '../types';
import {
  getAggregatedIOStatistics,
  getDashboardSummary,
  getLowStockAlerts,
} from '../services/dashboardService';

const CENTRAL_ROLES = new Set(['ADMIN', 'DIEU_PHOI', 'DATA_ANALYST']);

export async function dashboardSummary(req: CentralRequest, res: Response): Promise<void> {
  try {
    const warehouse = typeof req.query.ma_kho === 'string' ? req.query.ma_kho : undefined;
    res.json(await getDashboardSummary(warehouse, req.headers.authorization));
  } catch (error) {
    console.error('Central dashboard summary failed:', error);
    res.status(502).json({ success: false, message: 'Không thể tổng hợp dashboard từ các node' });
  }
}

export async function dashboardLowStockAlerts(req: CentralRequest, res: Response): Promise<void> {
  const requestedWarehouse = typeof req.query.ma_kho === 'string' ? req.query.ma_kho : undefined;
  const isCentralRole = CENTRAL_ROLES.has(req.user?.vai_tro || '');
  const warehouse = isCentralRole ? requestedWarehouse : req.user?.ma_kho || undefined;
  if (!isCentralRole && !warehouse) {
    res.status(403).json({ success: false, message: 'Tài khoản chưa được gán kho.' });
    return;
  }

  try {
    res.json(await getLowStockAlerts(warehouse, req.headers.authorization));
  } catch (error) {
    console.error('Central low-stock alerts failed:', error);
    res.status(502).json({ success: false, message: 'Không thể tổng hợp cảnh báo tồn kho từ các node' });
  }
}

export async function dashboardIOStatistics(req: CentralRequest, res: Response): Promise<void> {
  const requestedWarehouse = typeof req.query.ma_kho === 'string' ? req.query.ma_kho : undefined;
  const warehouse = CENTRAL_ROLES.has(req.user?.vai_tro || '')
    ? requestedWarehouse
    : req.user?.ma_kho || requestedWarehouse;
  const fromDate = typeof req.query.from_date === 'string'
    ? req.query.from_date
    : typeof req.query.from === 'string' ? req.query.from : undefined;
  const toDate = typeof req.query.to_date === 'string'
    ? req.query.to_date
    : typeof req.query.to === 'string' ? req.query.to : undefined;
  const granularity = req.query.granularity === 'month' ? 'month' : 'day';
  const datePattern = /^\d{4}-\d{2}-\d{2}$/;
  if ((fromDate && !datePattern.test(fromDate)) || (toDate && !datePattern.test(toDate))) {
    res.status(400).json({ success: false, message: 'Ngày phải theo định dạng YYYY-MM-DD' });
    return;
  }
  if (fromDate && toDate && fromDate > toDate) {
    res.status(400).json({ success: false, message: 'from_date không được lớn hơn to_date' });
    return;
  }

  try {
    const result = await getAggregatedIOStatistics(
      warehouse,
      fromDate,
      toDate,
      granularity,
      req.headers.authorization
    );
    res.status(200).json({ success: true, data: result, ...result });
  } catch (error) {
    console.error('Central dashboard IO aggregation failed:', error);
    res.status(502).json({ success: false, message: 'Không thể tổng hợp thống kê từ các node' });
  }
}
