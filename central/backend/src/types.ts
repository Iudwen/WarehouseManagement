import { Request } from 'express';

export type UserRole =
  | 'ADMIN'
  | 'DIEU_PHOI'
  | 'DATA_ANALYST'
  | 'QUAN_LY_KHO'
  | 'NHAN_VIEN_KHO';

export interface UserPayload {
  ma_nguoi_dung: string;
  ho_ten: string;
  vai_tro: UserRole;
  ma_kho: string | null;
}

export interface CentralRequest extends Request {
  user?: UserPayload;
}
