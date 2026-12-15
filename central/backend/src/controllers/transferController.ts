import { Response } from 'express';
import { CentralRequest } from '../types';
import {
  approveTransfer,
  compensateTransfer,
  confirmSourceTransfer,
  listTransfers,
  processTransfer,
  receiveTransfer,
  shipTransfer,
} from '../services/transferService';

function respondError(res: Response, error: unknown): void {
  const message = error instanceof Error ? error.message : String(error);
  const status = /not configured|ECONNREFUSED|ETIMEDOUT|fetch failed|HTTP 5\d\d/i.test(message)
    ? 502
    : 400;
  res.status(status).json({ success: false, message });
}

export async function listTransfersController(req: CentralRequest, res: Response): Promise<void> {
  try {
    const maKho = typeof req.query.ma_kho === 'string'
      ? req.query.ma_kho
      : req.user?.ma_kho || undefined;
    const data = await listTransfers({
      ma_kho: maKho,
      kho_xuat: typeof req.query.kho_xuat === 'string' ? req.query.kho_xuat : undefined,
      kho_nhap: typeof req.query.kho_nhap === 'string' ? req.query.kho_nhap : undefined,
      trang_thai: typeof req.query.trang_thai === 'string' ? req.query.trang_thai : undefined,
    });
    res.json({ success: true, count: data.length, data });
  } catch (error) {
    console.error('Central transfer listing failed:', error);
    res.status(500).json({ success: false, message: 'Không thể lấy danh sách phiếu điều chuyển' });
  }
}

export async function createTransferController(req: CentralRequest, res: Response): Promise<void> {
  try {
    const result = await processTransfer(req.body, req.headers.authorization);
    res.status(201).json({ success: true, message: 'Tạo yêu cầu điều chuyển thành công', data: result });
  } catch (error) {
    respondError(res, error);
  }
}

export async function transferActionController(req: CentralRequest, res: Response): Promise<void> {
  if (!req.user) {
    res.status(401).json({ success: false, message: 'Chưa đăng nhập' });
    return;
  }
  const { maPhieu, action } = req.params;
  try {
    let data: unknown;
    if (action === 'approve') {
      data = await approveTransfer(maPhieu, req.user);
    } else if (action === 'source-confirm') {
      data = await confirmSourceTransfer(maPhieu, req.user, req.headers.authorization);
    } else if (action === 'source-ship') {
      data = await shipTransfer(maPhieu, req.user, req.headers.authorization);
    } else if (action === 'destination-receive') {
      data = await receiveTransfer(maPhieu, req.body || {}, req.user, req.headers.authorization);
    } else if (action === 'compensate') {
      data = await compensateTransfer(maPhieu, req.user, req.headers.authorization);
    } else {
      res.status(404).json({ success: false, message: `Saga action không tồn tại: ${action}` });
      return;
    }
    res.json({ success: true, message: 'Thao tác Saga thành công', data });
  } catch (error) {
    respondError(res, error);
  }
}
