import bcrypt from 'bcrypt';
import jwt, { SignOptions } from 'jsonwebtoken';
import { centralPool } from '../config/postgresql';
import { findUserByUsername } from '../repositories/userRepository';
import { UserPayload, UserRole } from '../types';

const validRoles = new Set<UserRole>([
  'ADMIN',
  'DIEU_PHOI',
  'DATA_ANALYST',
  'QUAN_LY_KHO',
  'NHAN_VIEN_KHO',
]);

function getPrivateKey(): string {
  const key = process.env.JWT_PRIVATE_KEY?.replace(/\\n/g, '\n');
  if (!key) throw new Error('JWT_PRIVATE_KEY is not configured');
  return key;
}

export async function loginUser(
  username: string,
  password: string
): Promise<{ token: string; user: UserPayload }> {
  const user = await findUserByUsername(centralPool, username);
  if (!user || user.trang_thai !== 'ACTIVE') {
    throw new Error(user ? 'ACCOUNT_INACTIVE' : 'INVALID_CREDENTIALS');
  }

  const storedPassword = user.mat_khau || '';
  const passwordValid = /^\$2[aby]\$/.test(storedPassword)
    ? await bcrypt.compare(password, storedPassword)
    : password === storedPassword;
  if (!passwordValid) throw new Error('INVALID_CREDENTIALS');

  if (!validRoles.has(user.vai_tro as UserRole)) {
    throw new Error('INVALID_USER_ROLE');
  }

  const payload: UserPayload = {
    ma_nguoi_dung: String(user.ma_nguoi_dung),
    ho_ten: user.ho_ten,
    vai_tro: user.vai_tro as UserRole,
    ma_kho: user.ma_kho,
  };
  const token = jwt.sign(payload, getPrivateKey(), {
    algorithm: 'RS256',
    expiresIn: (process.env.JWT_EXPIRES_IN || '1d') as SignOptions['expiresIn'],
    ...(process.env.JWT_ISSUER ? { issuer: process.env.JWT_ISSUER } : {}),
    ...(process.env.JWT_AUDIENCE ? { audience: process.env.JWT_AUDIENCE } : {}),
  });
  return { token, user: payload };
}
