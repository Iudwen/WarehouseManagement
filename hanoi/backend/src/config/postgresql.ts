import dotenv from 'dotenv';
import { Pool } from 'pg';

dotenv.config();

export const pools: Record<string, Pool> = {
  HN: new Pool({
    user: process.env.POSTGRES_USER,
    password: process.env.POSTGRES_PASSWORD,
    host: process.env.POSTGRES_HOST_HN || 'localhost',
    port: Number(process.env.POSTGRES_PORT_HN || 5433),
    database: process.env.POSTGRES_DB_HN || 'warehouse_hn',
    connectionTimeoutMillis: 2500,
  }),
};

export const getDbPool = (warehouseCode = 'HN01'): Pool => {
  const normalized = warehouseCode.trim().toUpperCase();
  if (normalized !== 'HN' && normalized !== 'HN01') {
    throw new Error(`Hanoi backend cannot access warehouse ${normalized}.`);
  }
  return pools.HN;
};
