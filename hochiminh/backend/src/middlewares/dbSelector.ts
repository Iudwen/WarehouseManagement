import { NextFunction, Response } from 'express';
import { getDbPool } from '../config/postgresql';
import { CustomRequest } from '../types';

const LOCAL_WAREHOUSE_CODES = new Set(['HCM', 'HCM01']);

export const dbSelector = (
  req: CustomRequest,
  res: Response,
  next: NextFunction
): void => {
  if (!req.user) {
    res.status(401).json({ message: 'Chưa đăng nhập' });
    return;
  }

  const requestedWarehouse =
    (req.query.ma_kho as string | undefined) ||
    (req.body?.ma_kho as string | undefined) ||
    (req.params?.ma_kho as string | undefined) ||
    (req.headers['x-warehouse-id'] as string | undefined);
  const normalizedRequest = requestedWarehouse?.trim().toUpperCase();
  const assignedWarehouse = req.user.ma_kho?.trim().toUpperCase();

  if (normalizedRequest && !LOCAL_WAREHOUSE_CODES.has(normalizedRequest)) {
    res.status(403).json({ message: 'Ho Chi Minh backend chỉ phục vụ kho HCM01' });
    return;
  }

  if (assignedWarehouse && !LOCAL_WAREHOUSE_CODES.has(assignedWarehouse)) {
    res.status(403).json({ message: 'Tài khoản không thuộc node HCM01' });
    return;
  }

  req.dbPool = getDbPool('HCM01');
  req.maKhoContext = 'HCM01';
  next();
};
