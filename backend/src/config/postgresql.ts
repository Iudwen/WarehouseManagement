import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { Pool } from 'pg';

// Đảm bảo biến môi trường luôn được nạp đầy đủ dù file được gọi từ app, worker hay script độc lập
const envPaths = [
  path.resolve(process.cwd(), '.env'),
  path.resolve(process.cwd(), '../.env'),
  path.resolve(__dirname, '../../../.env'),
];
for (const envPath of envPaths) {
  if (fs.existsSync(envPath)) {
    dotenv.config({ path: envPath });
    break;
  }
}

export const pools: Record<string, Pool> = {
  HN: new Pool({
    user: process.env.POSTGRES_USER || 'admin',
    password: process.env.POSTGRES_PASSWORD || 'admin123',
    host: process.env.POSTGRES_HOST_HN || 'localhost',
    port: Number(process.env.POSTGRES_PORT_HN) || 5433,
    database: process.env.POSTGRES_DB_HN || 'warehouse_hn',
    connectionTimeoutMillis: 2500,
  }),
  DN: new Pool({
    user: process.env.POSTGRES_USER || 'admin',
    password: process.env.POSTGRES_PASSWORD || 'admin123',
    host: process.env.POSTGRES_HOST_DN || 'localhost',
    port: Number(process.env.POSTGRES_PORT_DN) || 5434,
    database: process.env.POSTGRES_DB_DN || 'warehouse_dn',
    connectionTimeoutMillis: 2500,
  }),
  HCM: new Pool({
    user: process.env.POSTGRES_USER || 'admin',
    password: process.env.POSTGRES_PASSWORD || 'admin123',
    host: process.env.POSTGRES_HOST_HCM || 'localhost',
    port: Number(process.env.POSTGRES_PORT_HCM) || 5435,
    database: process.env.POSTGRES_DB_HCM || 'warehouse_hcm',
    connectionTimeoutMillis: 2500,
  }),
  CENTRAL: new Pool({
    user: process.env.POSTGRES_USER || 'admin',
    password: process.env.POSTGRES_PASSWORD || 'admin123',
    host: process.env.POSTGRES_HOST_CENTRAL || 'localhost',
    port: Number(process.env.POSTGRES_PORT_CENTRAL) || 5436,
    database: process.env.POSTGRES_DB_CENTRAL || 'warehouse_central',
    connectionTimeoutMillis: 2500,
  }),
};

// Ngăn tiến trình Backend bị crash khi một node PostgreSQL từ xa bị dừng/restart (mã 57P01 / ECONNRESET)
for (const [nodeName, pool] of Object.entries(pools)) {
  pool.on('error', (err) => {
    console.warn(`⚠️ [PostgreSQL Pool ${nodeName}] Ngắt kết nối client nhàn rỗi:`, err.message);
  });
  pool.on('connect', (client) => {
    client.on('error', (err) => {
      console.warn(`⚠️ [PostgreSQL Client ${nodeName}] Lỗi kết nối client đang hoạt động:`, err.message);
    });
  });
}

/**
 * Lấy Database Connection Pool dựa trên Mã Kho truyền vào.
 * Chuẩn hóa chuỗi (chữ hoa/chữ thường) và nhận diện chuỗi linh hoạt.
 */
export const getDbPool = (maKho?: string): Pool => {
  if (!maKho) return pools.CENTRAL;

  const kho = maKho.trim().toUpperCase();

  if (kho.startsWith('HN') || kho.includes('HN')) return pools.HN;
  if (kho.startsWith('DN') || kho.includes('DN')) return pools.DN;
  if (kho.startsWith('HCM') || kho.includes('HCM')) return pools.HCM;
  if (kho.startsWith('CENTRAL')) return pools.CENTRAL;

  return pools.CENTRAL;
};