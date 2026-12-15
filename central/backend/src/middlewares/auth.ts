import { NextFunction, Response } from 'express';
import jwt, { JwtPayload } from 'jsonwebtoken';
import { CentralRequest, UserRole } from '../types';

const userRoles = new Set<UserRole>([
  'ADMIN',
  'DIEU_PHOI',
  'DATA_ANALYST',
  'QUAN_LY_KHO',
  'NHAN_VIEN_KHO',
]);

function getPublicKey(): string | undefined {
  return process.env.JWT_PUBLIC_KEY?.replace(/\\n/g, '\n');
}

export const auth = (
  req: CentralRequest,
  res: Response,
  next: NextFunction
): void => {
  const publicKey = getPublicKey();
  if (!publicKey) {
    res.status(503).json({ message: 'JWT public key is not configured.' });
    return;
  }

  const authorization = req.headers.authorization;
  if (!authorization?.startsWith('Bearer ')) {
    res.status(401).json({ message: 'Chưa đăng nhập' });
    return;
  }

  try {
    const decoded = jwt.verify(authorization.slice(7), publicKey, {
      algorithms: ['RS256'],
      ...(process.env.JWT_ISSUER ? { issuer: process.env.JWT_ISSUER } : {}),
      ...(process.env.JWT_AUDIENCE ? { audience: process.env.JWT_AUDIENCE } : {}),
    });

    if (typeof decoded === 'string') {
      res.status(401).json({ message: 'JWT payload không hợp lệ' });
      return;
    }

    const payload = decoded as JwtPayload & Partial<CentralRequest['user']>;
    if (
      !payload.ma_nguoi_dung ||
      !payload.ho_ten ||
      !payload.vai_tro ||
      !userRoles.has(payload.vai_tro)
    ) {
      res.status(401).json({ message: 'JWT thiếu thông tin người dùng hợp lệ' });
      return;
    }

    req.user = {
      ma_nguoi_dung: payload.ma_nguoi_dung,
      ho_ten: payload.ho_ten,
      vai_tro: payload.vai_tro,
      ma_kho: payload.ma_kho ?? null,
    };
    next();
  } catch {
    res.status(401).json({ message: 'JWT không hợp lệ hoặc đã hết hạn' });
  }
};
