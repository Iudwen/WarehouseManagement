import { createHash } from 'crypto';
import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';
import { Router, Response, NextFunction } from 'express';
import { PoolClient } from 'pg';
import { pools } from '../config/postgresql';
import { auth } from '../middlewares/auth';
import { roleGuard } from '../middlewares/roleGuard';
import { CustomRequest } from '../types';

const NODE_ID = 'HN';
const WAREHOUSE_CODE = 'HN01';
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

interface TransferRequest {
  saga_id?: string;
  ma_giao_dich_global?: string;
  current_state?: string;
  ma_kho?: string;
  ma_sp?: string;
  so_luong?: number;
  so_luong_thuc_nhan?: number;
  reason?: string;
}

function runCommand(
  executable: string,
  args: string[],
  environment: NodeJS.ProcessEnv = process.env
): Promise<void> {
  return new Promise((resolve, reject) => {
    const child = spawn(executable, args, { env: environment, stdio: ['ignore', 'ignore', 'pipe'] });
    let stderr = '';
    child.stderr.setEncoding('utf8');
    child.stderr.on('data', (chunk: string) => {
      stderr = (stderr + chunk).slice(-2000);
    });
    child.once('error', reject);
    child.once('close', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`${path.basename(executable)} exited with code ${code}: ${stderr.trim()}`));
    });
  });
}

function fileChecksum(filePath: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const hash = createHash('sha256');
    const stream = fs.createReadStream(filePath);
    stream.on('data', (chunk) => hash.update(chunk));
    stream.on('error', reject);
    stream.on('end', () => resolve(hash.digest('hex')));
  });
}

async function createPostgresBackup() {
  const user = process.env.POSTGRES_USER;
  const password = process.env.POSTGRES_PASSWORD;
  const database = process.env.POSTGRES_DB_HN || 'warehouse_hn';
  if (!user || !password) throw new Error('Regional PostgreSQL credentials are not configured.');

  const directory = path.resolve(process.env.BACKUP_BASE_DIR || '/backups', NODE_ID);
  await fs.promises.mkdir(directory, { recursive: true });
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
  const fileName = `${NODE_ID}_${stamp}_${process.pid}.dump`;
  const finalPath = path.join(directory, fileName);
  const temporaryPath = `${finalPath}.tmp`;
  const environment = { ...process.env, PGPASSWORD: password };
  const host = process.env.POSTGRES_HOST_HN || 'localhost';
  const port = process.env.POSTGRES_PORT_HN || '5433';
  const argumentsList = [
    '--no-password',
    '--format=custom',
    '--file', temporaryPath,
    '--host', host,
    '--port', port,
    '--username', user,
    '--dbname', database,
  ];

  try {
    await runCommand(process.env.PG_DUMP_PATH || 'pg_dump', argumentsList, environment);
    const stat = await fs.promises.stat(temporaryPath);
    if (stat.size === 0) throw new Error('pg_dump produced an empty archive.');
    await runCommand(process.env.PG_RESTORE_PATH || 'pg_restore', ['--list', temporaryPath]);
    const checksumSHA256 = await fileChecksum(temporaryPath);
    await fs.promises.rename(temporaryPath, finalPath);
    return {
      success: true,
      nodeId: NODE_ID,
      database,
      fileName,
      filePath: finalPath,
      fileSizeBytes: stat.size,
      checksumSHA256,
      validated: true,
    };
  } catch (error) {
    await fs.promises.rm(temporaryPath, { force: true });
    throw error;
  }
}

async function existingEvent(
  client: PoolClient,
  sagaId: string,
  maPhieuDc: string,
  eventType: string
): Promise<boolean> {
  const result = await client.query(
    `SELECT 1 FROM outbox_event
     WHERE saga_id = $1 AND aggregate_id = $2 AND event_type = $3
     LIMIT 1`,
    [sagaId, maPhieuDc, eventType]
  );
  return (result.rowCount || 0) > 0;
}

async function handleTransfer(
  req: CustomRequest,
  res: Response,
  next: NextFunction,
  action: 'source-confirm' | 'source-ship' | 'destination-receive'
): Promise<void> {
  const body = req.body as TransferRequest;
  const sagaId = body.saga_id;
  const globalId = body.ma_giao_dich_global;
  const maPhieuDc = req.params.maPhieuDc;
  const expectedWarehouse = action === 'destination-receive'
    ? body.ma_kho
    : WAREHOUSE_CODE;
  const maKho = body.ma_kho || WAREHOUSE_CODE;
  const maSp = body.ma_sp;

  if (!sagaId || !UUID_PATTERN.test(sagaId) ||
      !globalId || !UUID_PATTERN.test(globalId) ||
      !maPhieuDc || maPhieuDc.length > 20 ||
      !maSp || maSp.length > 20) {
    res.status(400).json({ success: false, message: 'Transfer identifiers are invalid.' });
    return;
  }
  if (expectedWarehouse !== WAREHOUSE_CODE) {
    res.status(403).json({ success: false, message: 'Transfer does not target HN01.' });
    return;
  }
  if (action !== 'destination-receive' && maKho !== WAREHOUSE_CODE) {
    res.status(403).json({ success: false, message: 'Transfer does not originate from HN01.' });
    return;
  }

  const eventType = action === 'source-ship'
    ? 'TRANSFER_SHIPPED'
    : action === 'destination-receive'
      ? 'TRANSFER_RECEIVED'
      : undefined;
  const client = await pools.HN.connect();
  let inTransaction = false;
  try {
    await client.query('BEGIN');
    inTransaction = true;
    await client.query('SELECT pg_advisory_xact_lock(hashtext($1))', [sagaId]);
    if (eventType && await existingEvent(client, sagaId, maPhieuDc, eventType)) {
      await client.query('COMMIT');
      inTransaction = false;
      res.json({ success: true, duplicate: true, nodeId: NODE_ID, ma_phieu_dc: maPhieuDc });
      return;
    }

    if (action === 'source-confirm') {
      const quantity = Number(body.so_luong);
      if (!Number.isInteger(quantity) || quantity <= 0) {
        res.status(400).json({ success: false, message: 'Transfer quantity must be a positive integer.' });
        return;
      }
      await client.query(
        'SELECT sp_accept_transfer($1::uuid, $2::uuid, $3::varchar, $4::varchar, $5::varchar, $6::int)',
        [sagaId, globalId, maPhieuDc, WAREHOUSE_CODE, maSp, quantity]
      );
    } else if (action === 'source-ship') {
      await client.query(
        'SELECT sp_ship_transfer($1::uuid, $2::uuid, $3::varchar, $4::varchar, $5::varchar)',
        [sagaId, globalId, maPhieuDc, WAREHOUSE_CODE, maSp]
      );
    } else {
      const received = Number(body.so_luong_thuc_nhan);
      if (!Number.isInteger(received) || received <= 0) {
        res.status(400).json({ success: false, message: 'Received quantity must be a positive integer.' });
        return;
      }
      await client.query(
        'SELECT sp_receive_transfer($1::uuid, $2::uuid, $3::varchar, $4::varchar, $5::varchar, $6::int)',
        [sagaId, globalId, maPhieuDc, WAREHOUSE_CODE, maSp, received]
      );
    }
    await client.query('COMMIT');
    inTransaction = false;
    res.json({ success: true, nodeId: NODE_ID, ma_phieu_dc: maPhieuDc });
  } catch (error) {
    if (inTransaction) {
      try {
        await client.query('ROLLBACK');
      } catch (rollbackError) {
        console.error('HN internal transfer rollback failed:', rollbackError);
      }
    }
    try {
      if (eventType && await existingEvent(client, sagaId, maPhieuDc, eventType)) {
        res.json({ success: true, duplicate: true, nodeId: NODE_ID, ma_phieu_dc: maPhieuDc });
        return;
      }
      next(error);
    } catch (verificationError) {
      next(verificationError);
    }
  } finally {
    client.release();
  }
}

async function handleCompensation(
  req: CustomRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  const body = req.body as TransferRequest;
  const sagaId = body.saga_id;
  const globalId = body.ma_giao_dich_global;
  const maPhieuDc = req.params.maPhieuDc;
  const maSp = body.ma_sp;
  const quantity = Number(body.so_luong);

  if (body.current_state !== 'SOURCE_ACCEPTED') {
    res.status(501).json({
      success: false,
      message: 'Compensation after shipment requires a destination-side recovery workflow; no inventory changes were made.',
    });
    return;
  }
  if (!sagaId || !UUID_PATTERN.test(sagaId) || !globalId || !UUID_PATTERN.test(globalId) ||
      !maPhieuDc || maPhieuDc.length > 20 || body.ma_kho !== WAREHOUSE_CODE ||
      !maSp || maSp.length > 20 || !Number.isInteger(quantity) || quantity <= 0) {
    res.status(400).json({ success: false, message: 'Compensation details are invalid.' });
    return;
  }

  const client = await pools.HN.connect();
  let inTransaction = false;
  try {
    await client.query('BEGIN');
    inTransaction = true;
    await client.query('SELECT pg_advisory_xact_lock(hashtext($1))', [sagaId]);
    if (await existingEvent(client, sagaId, maPhieuDc, 'TRANSFER_REJECTED')) {
      await client.query('COMMIT');
      inTransaction = false;
      res.json({ success: true, duplicate: true, nodeId: NODE_ID, ma_phieu_dc: maPhieuDc });
      return;
    }

    const reservation = await client.query(
      `SELECT reservation_id FROM stock_reservation
       WHERE saga_id = $1 AND ma_phieu_dc = $2 AND ma_kho = $3
         AND ma_sp = $4 AND trang_thai = 'RESERVED'
       FOR UPDATE`,
      [sagaId, maPhieuDc, WAREHOUSE_CODE, maSp]
    );
    if (reservation.rowCount !== 1) {
      await client.query('ROLLBACK');
      inTransaction = false;
      res.status(409).json({
        success: false,
        message: 'No active source reservation exists; compensation was not applied.',
      });
      return;
    }

    await client.query(
      'SELECT sp_reject_transfer($1::uuid, $2::uuid, $3::varchar, $4::varchar, $5::varchar, $6::int, $7::text)',
      [
        sagaId,
        globalId,
        maPhieuDc,
        WAREHOUSE_CODE,
        maSp,
        quantity,
        (body.reason || 'Central requested pre-shipment compensation.').slice(0, 500),
      ]
    );
    await client.query('COMMIT');
    inTransaction = false;
    res.json({ success: true, nodeId: NODE_ID, ma_phieu_dc: maPhieuDc, compensated: true });
  } catch (error) {
    if (inTransaction) {
      try {
        await client.query('ROLLBACK');
      } catch (rollbackError) {
        console.error('HN compensation rollback failed:', rollbackError);
      }
    }
    try {
      if (await existingEvent(client, sagaId, maPhieuDc, 'TRANSFER_REJECTED')) {
        res.json({ success: true, duplicate: true, nodeId: NODE_ID, ma_phieu_dc: maPhieuDc });
        return;
      }
      next(error);
    } catch (verificationError) {
      next(verificationError);
    }
  } finally {
    client.release();
  }
}

const router = Router();
router.use(auth);
router.post('/backup/postgres', roleGuard('ADMIN'), async (req: CustomRequest, res: Response, next: NextFunction) => {
  if (req.body?.nodeId !== NODE_ID) {
    res.status(400).json({ success: false, message: `This API only backs up node ${NODE_ID}.` });
    return;
  }
  try {
    res.json(await createPostgresBackup());
  } catch (error) {
    next(error);
  }
});
router.post('/transfers/:maPhieuDc/source-confirm', roleGuard('ADMIN', 'DIEU_PHOI'),
  (req, res, next) => handleTransfer(req as CustomRequest, res, next, 'source-confirm').catch(next));
router.post('/transfers/:maPhieuDc/source-ship', roleGuard('ADMIN', 'DIEU_PHOI'),
  (req, res, next) => handleTransfer(req as CustomRequest, res, next, 'source-ship').catch(next));
router.post('/transfers/:maPhieuDc/destination-receive', roleGuard('ADMIN', 'DIEU_PHOI'),
  (req, res, next) => handleTransfer(req as CustomRequest, res, next, 'destination-receive').catch(next));
router.post('/transfers/:maPhieuDc/compensate', roleGuard('ADMIN', 'DIEU_PHOI'),
  (req, res, next) => handleCompensation(req as CustomRequest, res, next).catch(next));

export default router;
