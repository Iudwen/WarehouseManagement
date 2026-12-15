import { Request, Response } from 'express';
import { loginUser } from '../services/authService';

export async function login(req: Request, res: Response): Promise<void> {
  const { username, password } = req.body ?? {};
  if (typeof username !== 'string' || !username.trim() || typeof password !== 'string' || !password) {
    res.status(400).json({ message: 'Vui lòng nhập tên đăng nhập và mật khẩu' });
    return;
  }

  try {
    const result = await loginUser(username.trim(), password);
    res.json({
      message: 'Đăng nhập thành công',
      token: result.token,
      user: result.user,
    });
  } catch (error) {
    if (error instanceof Error && error.message === 'INVALID_CREDENTIALS') {
      res.status(401).json({ message: 'Tài khoản hoặc mật khẩu không chính xác' });
      return;
    }
    if (error instanceof Error && error.message === 'ACCOUNT_INACTIVE') {
      res.status(403).json({ message: 'Tài khoản đã bị khóa hoặc không còn hoạt động' });
      return;
    }
    if (error instanceof Error && error.message === 'INVALID_USER_ROLE') {
      res.status(403).json({ message: 'Tài khoản có vai trò không hợp lệ' });
      return;
    }
    if (error instanceof Error && error.message === 'JWT_PRIVATE_KEY is not configured') {
      res.status(503).json({ message: 'Central token signing key is not configured.' });
      return;
    }
    console.error('Central login failed:', error);
    res.status(500).json({ message: 'Lỗi hệ thống khi đăng nhập' });
  }
}
