import axios from 'axios';
import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import type { LoginResponse } from '../types';
import logoKho from '../assets/logo_kho_da_chi_nhanh.png';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage('');

    if (!username.trim() || !password.trim()) {
      setErrorMessage('Vui lòng nhập tên đăng nhập và mật khẩu.');
      return;
    }

    setLoading(true);
    try {
      const response = await api.post<LoginResponse>('/auth/login', {
        username: username.trim(),
        password,
      });
      const { token, user } = response.data;
      if (!token || !user) {
        throw new Error('Phản hồi không hợp lệ từ Ho Chi Minh Backend.');
      }

      login(
        {
          ma_nguoi_dung: user.ma_nguoi_dung,
          ho_ten: user.ho_ten,
          vai_tro: user.vai_tro,
          ma_kho: user.ma_kho,
          username: username.trim(),
        },
        token
      );
      navigate('/', { replace: true });
    } catch (error) {
      console.error('Ho Chi Minh login failed:', error);
      const message = axios.isAxiosError<{ message?: string }>(error)
        ? error.response?.data?.message || error.message
        : error instanceof Error
          ? error.message
          : 'Không thể kết nối tới Ho Chi Minh Backend.';
      setErrorMessage(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 p-4">
      <form
        onSubmit={handleLogin}
        className="w-full max-w-md space-y-5 rounded-2xl border border-slate-200 bg-white p-8 shadow-xl"
      >
        <div className="text-center">
          <img
            src={logoKho}
            alt="Quản lý kho"
            className="mx-auto mb-4 h-20 w-auto object-contain"
          />
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-700">
            Kho TP. Hồ Chí Minh · HCM01
          </p>
          <h1 className="mt-2 text-2xl font-extrabold text-slate-900">Đăng nhập</h1>
        </div>

        {errorMessage && (
          <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {errorMessage}
          </p>
        )}

        <label className="block text-sm font-semibold text-slate-700">
          Tên đăng nhập
          <input
            autoComplete="username"
            required
            disabled={loading}
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 p-2.5 font-normal text-slate-900 focus:outline-blue-500 disabled:bg-slate-100"
          />
        </label>

        <label className="block text-sm font-semibold text-slate-700">
          Mật khẩu
          <input
            type="password"
            autoComplete="current-password"
            required
            disabled={loading}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 p-2.5 font-normal text-slate-900 focus:outline-blue-500 disabled:bg-slate-100"
          />
        </label>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-blue-700 py-2.5 font-bold text-white transition hover:bg-blue-800 disabled:cursor-wait disabled:bg-blue-400"
        >
          {loading ? 'Đang đăng nhập…' : 'Đăng nhập'}
        </button>
      </form>
    </main>
  );
}
