import dotenv from 'dotenv';
import { Pool } from 'pg';

dotenv.config();

export const centralPool = new Pool({
  user: process.env.POSTGRES_USER || 'admin',
  password: process.env.POSTGRES_PASSWORD,
  host: process.env.POSTGRES_HOST_CENTRAL || 'localhost',
  port: Number(process.env.POSTGRES_PORT_CENTRAL || 5436),
  database: process.env.POSTGRES_DB_CENTRAL || 'warehouse_central',
  connectionTimeoutMillis: 2500,
});

centralPool.on('error', (error) => {
  console.error('Central PostgreSQL idle client error:', error.message);
});
