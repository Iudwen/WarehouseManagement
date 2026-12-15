import dotenv from 'dotenv';
import { Pool } from 'pg';

dotenv.config();

export const pools: Record<string, Pool> = {
  DN: new Pool({
    user: process.env.POSTGRES_USER,
    password: process.env.POSTGRES_PASSWORD,
    host: process.env.POSTGRES_HOST_DN || 'localhost',
    port: Number(process.env.POSTGRES_PORT_DN || 5434),
    database: process.env.POSTGRES_DB_DN || 'warehouse_dn',
    connectionTimeoutMillis: 2500,
  }),
};

export const getDbPool = (warehouseCode = 'DN01'): Pool => {
  const normalized = warehouseCode.trim().toUpperCase();
  if (normalized !== 'DN' && normalized !== 'DN01') {
    throw new Error(`Da Nang backend cannot access warehouse ${normalized}.`);
  }
  return pools.DN;
};
