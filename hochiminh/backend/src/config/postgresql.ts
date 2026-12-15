import dotenv from 'dotenv';
import { Pool } from 'pg';

dotenv.config();

export const pools: Record<string, Pool> = {
  HCM: new Pool({
    user: process.env.POSTGRES_USER,
    password: process.env.POSTGRES_PASSWORD,
    host: process.env.POSTGRES_HOST_HCM || 'localhost',
    port: Number(process.env.POSTGRES_PORT_HCM || 5435),
    database: process.env.POSTGRES_DB_HCM || 'warehouse_hcm',
    connectionTimeoutMillis: 2500,
  }),
};

export const getDbPool = (warehouseCode = 'HCM01'): Pool => {
  const normalized = warehouseCode.trim().toUpperCase();
  if (normalized !== 'HCM' && normalized !== 'HCM01') {
    throw new Error(`Ho Chi Minh backend cannot access warehouse ${normalized}.`);
  }
  return pools.HCM;
};
