import { centralPool } from '../config/postgresql';
import {
  createSaga,
  createTransfer,
  findTransferById,
  getSagaByTransferId,
  getTransferReceiptsList,
  TransferRecord,
  updateTransferStatus,
} from '../repositories/transferRepository';
import { UserPayload } from '../types';
import { requestNode, WarehouseNode } from './nodeApiClient';

const NODE_BY_WAREHOUSE: Record<string, WarehouseNode> = {
  HN01: 'HN',
  DN01: 'DN',
  HCM01: 'HCM',
};

function nodeForWarehouse(code: string): WarehouseNode {
  const node = NODE_BY_WAREHOUSE[code.trim().toUpperCase()];
  if (!node) throw new Error(`Kho không hợp lệ: ${code}`);
  return node;
}

function checkWarehousePermission(user: UserPayload, warehouse: string): void {
  if (user.vai_tro === 'ADMIN' || user.vai_tro === 'DIEU_PHOI') return;
  if (user.ma_kho?.trim().toUpperCase() !== warehouse.trim().toUpperCase()) {
    throw new Error('Bạn không có quyền thao tác với kho này');
  }
}

export async function processTransfer(
  payload: {
    ma_phieu_dc: string;
    kho_xuat: string;
    kho_nhap: string;
    ma_sp: string;
    so_luong: number;
  },
  authorization?: string
) {
  const source = payload.kho_xuat?.trim().toUpperCase();
  const destination = payload.kho_nhap?.trim().toUpperCase();
  if (!payload.ma_phieu_dc?.trim() || !payload.ma_sp?.trim()) {
    throw new Error('Mã phiếu và mã sản phẩm không được để trống');
  }
  if (!Number.isFinite(Number(payload.so_luong)) || Number(payload.so_luong) <= 0) {
    throw new Error('Số lượng điều chuyển phải lớn hơn 0');
  }
  const sourceNode = nodeForWarehouse(source);
  nodeForWarehouse(destination);
  if (source === destination) throw new Error('Kho xuất và kho nhập không được giống nhau');

  const existing = await findTransferById(centralPool, payload.ma_phieu_dc.trim());
  if (existing) throw new Error(`Phiếu điều chuyển ${payload.ma_phieu_dc} đã tồn tại`);

  const sourceSummary = await requestNode<{
    stocks?: Array<{ ma_sp?: string; so_luong?: number }>;
  }>(sourceNode, `/api/v1/dashboard/summary?ma_kho=${source}`, { authorization });
  const stock = sourceSummary.stocks?.find((item) => item.ma_sp === payload.ma_sp);
  if (Number(stock?.so_luong || 0) < Number(payload.so_luong)) {
    throw new Error(`Kho xuất ${source} không đủ tồn kho cho sản phẩm ${payload.ma_sp}`);
  }

  return createTransfer(centralPool, {
    ma_phieu_dc: payload.ma_phieu_dc.trim(),
    kho_xuat: source,
    kho_nhap: destination,
    ma_sp: payload.ma_sp.trim(),
    so_luong: Number(payload.so_luong),
    trang_thai: 'PENDING',
  });
}

export async function approveTransfer(
  maPhieu: string,
  user: UserPayload
) {
  const transfer = await findTransferById(centralPool, maPhieu);
  if (!transfer) throw new Error(`Không tìm thấy phiếu điều chuyển ${maPhieu}`);
  checkWarehousePermission(user, transfer.kho_xuat);
  if (!['PENDING', 'CREATED', 'CHO_XU_LY'].includes(transfer.trang_thai)) {
    throw new Error(`Phiếu ${maPhieu} không ở trạng thái có thể duyệt`);
  }

  const client = await centralPool.connect();
  try {
    await client.query('BEGIN');
    const saga = await createSaga(client, transfer);
    await updateTransferStatus(client, maPhieu, 'DANG_XU_LY');
    await client.query('COMMIT');
    return { ma_phieu_dc: maPhieu, saga_id: saga.saga_id, trang_thai: 'DANG_XU_LY' };
  } catch (error) {
    try {
      await client.query('ROLLBACK');
    } catch (rollbackError) {
      console.error('Central Saga transaction rollback failed:', rollbackError);
    }
    throw error;
  } finally {
    client.release();
  }
}

async function loadSagaForAction(maPhieu: string, user: UserPayload) {
  const saga = await getSagaByTransferId(centralPool, maPhieu);
  if (!saga) throw new Error(`Phiếu ${maPhieu} chưa có Saga`);
  const code = user.vai_tro === 'ADMIN' || user.vai_tro === 'DIEU_PHOI'
    ? undefined
    : user.ma_kho?.trim().toUpperCase();
  return { saga, code };
}

async function transitionSaga(
  sagaId: string,
  expectedState: string,
  nextState: string,
  nextStatus?: string,
  transferStatus?: string
): Promise<void> {
  const client = await centralPool.connect();
  try {
    await client.query('BEGIN');
    const sagaUpdate = await client.query(
      `UPDATE saga_transaction
       SET current_state = $3, status = COALESCE($4, status), updated_at = CURRENT_TIMESTAMP
       WHERE saga_id = $1 AND current_state = $2`,
      [sagaId, expectedState, nextState, nextStatus ?? null]
    );
    if (sagaUpdate.rowCount !== 1) {
      throw new Error(`Saga ${sagaId} changed state before ${nextState}.`);
    }

    const monitoringUpdate = await client.query(
      `UPDATE saga_monitoring
       SET current_state = $2, status = COALESCE($3, status),
         last_event_type = 'SAGA_STATE_UPDATED',
         last_event_at = CURRENT_TIMESTAMP,
         updated_at = CURRENT_TIMESTAMP
       WHERE saga_id = $1`,
      [sagaId, nextState, nextStatus ?? null]
    );
    if (monitoringUpdate.rowCount === 0) {
      const monitoringInsert = await client.query(
        `INSERT INTO saga_monitoring (
           saga_id, ma_giao_dich_global, ma_phieu_dc, kho_xuat, kho_nhap, ma_sp,
           so_luong_yeu_cau, so_luong_da_xuat, so_luong_thuc_nhan, so_luong_chenh_lech,
           current_state, status, source_node, destination_node, last_event_type, last_event_at,
           source_confirm_deadline, ship_deadline, receive_deadline, created_at, updated_at
         )
         SELECT saga_id, ma_giao_dich_global, ma_phieu_dc, kho_xuat, kho_nhap, ma_sp,
           so_luong_yeu_cau, so_luong_da_xuat, so_luong_thuc_nhan, so_luong_chenh_lech,
           current_state, status, source_node, destination_node, 'SAGA_STATE_UPDATED',
           CURRENT_TIMESTAMP, source_confirm_deadline, ship_deadline, receive_deadline,
           created_at, CURRENT_TIMESTAMP
         FROM saga_transaction
         WHERE saga_id = $1`,
        [sagaId]
      );
      if (monitoringInsert.rowCount !== 1) {
        throw new Error(`Saga monitoring record ${sagaId} could not be created.`);
      }
    }

    if (transferStatus) {
      const transferUpdate = await client.query(
        'UPDATE dieu_chuyen_central SET trang_thai = $2 WHERE ma_phieu_dc = (SELECT ma_phieu_dc FROM saga_transaction WHERE saga_id = $1)',
        [sagaId, transferStatus]
      );
      if (transferUpdate.rowCount !== 1) {
        throw new Error(`Transfer record for Saga ${sagaId} is missing.`);
      }
    }
    await client.query('COMMIT');
  } catch (error) {
    try {
      await client.query('ROLLBACK');
    } catch (rollbackError) {
      console.error(`Saga ${sagaId} transition rollback failed:`, rollbackError);
    }
    throw error;
  } finally {
    client.release();
  }
}

export async function confirmSourceTransfer(
  maPhieu: string,
  user: UserPayload,
  authorization?: string
) {
  const { saga } = await loadSagaForAction(maPhieu, user);
  checkWarehousePermission(user, saga.kho_xuat);
  if (saga.current_state === 'SOURCE_ACCEPTED') {
    return { success: true, ma_phieu_dc: maPhieu, already_confirmed: true };
  }
  if (saga.current_state !== 'WAITING_SOURCE_CONFIRMATION') {
    throw new Error(`Saga không ở trạng thái chờ kho nguồn xác nhận: ${saga.current_state}`);
  }

  await requestNode(nodeForWarehouse(saga.kho_xuat),
    `/api/v1/internal/transfers/${encodeURIComponent(maPhieu)}/source-confirm`, {
      method: 'POST',
      authorization,
      idempotencyKey: `${saga.saga_id}:source-confirm`,
      body: {
        saga_id: saga.saga_id,
        ma_giao_dich_global: saga.ma_giao_dich_global,
        ma_kho: saga.kho_xuat,
        ma_sp: saga.ma_sp,
        so_luong: saga.so_luong_yeu_cau,
      },
    });
  await transitionSaga(
    saga.saga_id,
    'WAITING_SOURCE_CONFIRMATION',
    'SOURCE_ACCEPTED'
  );
  return { success: true, ma_phieu_dc: maPhieu, saga_id: saga.saga_id, event_type: 'TRANSFER_ACCEPTED' };
}

export async function shipTransfer(
  maPhieu: string,
  user: UserPayload,
  authorization?: string
) {
  const { saga } = await loadSagaForAction(maPhieu, user);
  checkWarehousePermission(user, saga.kho_xuat);
  if (saga.current_state !== 'SOURCE_ACCEPTED') {
    throw new Error(`Saga chưa được kho nguồn xác nhận: ${saga.current_state}`);
  }
  await requestNode(nodeForWarehouse(saga.kho_xuat),
    `/api/v1/internal/transfers/${encodeURIComponent(maPhieu)}/source-ship`, {
      method: 'POST',
      authorization,
      idempotencyKey: `${saga.saga_id}:source-ship`,
      body: {
        saga_id: saga.saga_id,
        ma_giao_dich_global: saga.ma_giao_dich_global,
        ma_kho: saga.kho_xuat,
        ma_sp: saga.ma_sp,
      },
    });
  return { success: true, ma_phieu_dc: maPhieu, saga_id: saga.saga_id, status: 'SHIPPED_PENDING_EVENT' };
}

export async function receiveTransfer(
  maPhieu: string,
  body: { so_luong_thuc_nhan?: number },
  user: UserPayload,
  authorization?: string
) {
  const { saga } = await loadSagaForAction(maPhieu, user);
  checkWarehousePermission(user, saga.kho_nhap);
  if (saga.current_state !== 'IN_TRANSIT') {
    throw new Error(`Saga chưa ở trạng thái đang vận chuyển: ${saga.current_state}`);
  }
  const received = Number(body.so_luong_thuc_nhan ?? saga.so_luong_yeu_cau);
  if (!Number.isFinite(received) || received < 0 || received > Number(saga.so_luong_yeu_cau)) {
    throw new Error('Số lượng thực nhận không hợp lệ');
  }
  await requestNode(nodeForWarehouse(saga.kho_nhap),
    `/api/v1/internal/transfers/${encodeURIComponent(maPhieu)}/destination-receive`, {
      method: 'POST',
      authorization,
      idempotencyKey: `${saga.saga_id}:destination-receive`,
      body: {
        saga_id: saga.saga_id,
        ma_giao_dich_global: saga.ma_giao_dich_global,
        ma_kho: saga.kho_nhap,
        ma_sp: saga.ma_sp,
        so_luong_thuc_nhan: received,
      },
    });
  return { success: true, ma_phieu_dc: maPhieu, saga_id: saga.saga_id, status: 'RECEIVED_PENDING_EVENT' };
}

export async function compensateTransfer(
  maPhieu: string,
  user: UserPayload,
  authorization?: string
) {
  if (user.vai_tro !== 'ADMIN' && user.vai_tro !== 'DIEU_PHOI') {
    throw new Error('Chỉ Điều phối hoặc ADMIN được yêu cầu bù trừ Saga');
  }
  const saga = await getSagaByTransferId(centralPool, maPhieu);
  if (!saga) throw new Error(`Phiếu ${maPhieu} chưa có Saga`);
  if (saga.current_state === 'COMPENSATION_COMPLETED') {
    return { success: true, ma_phieu_dc: maPhieu, already_compensated: true };
  }
  if (!['SOURCE_ACCEPTED', 'IN_TRANSIT', 'FAILED'].includes(saga.current_state)) {
    throw new Error(`Saga không thể bù trừ ở trạng thái ${saga.current_state}`);
  }

  await transitionSaga(
    saga.saga_id,
    saga.current_state,
    'COMPENSATION_REQUIRED'
  );
  try {
    await requestNode(nodeForWarehouse(saga.kho_xuat),
      `/api/v1/internal/transfers/${encodeURIComponent(maPhieu)}/compensate`, {
        method: 'POST',
        authorization,
        idempotencyKey: `${saga.saga_id}:compensate`,
        body: {
          saga_id: saga.saga_id,
          ma_giao_dich_global: saga.ma_giao_dich_global,
          current_state: saga.current_state,
          ma_kho: saga.kho_xuat,
          ma_sp: saga.ma_sp,
          so_luong: saga.so_luong_yeu_cau,
          reason: 'Central Saga compensation requested before shipment.',
        },
      });
  } catch (error) {
    try {
      await transitionSaga(
        saga.saga_id,
        'COMPENSATION_REQUIRED',
        saga.current_state
      );
    } catch (stateError) {
      throw new Error(
        `Remote compensation failed (${error instanceof Error ? error.message : String(error)}); ` +
        `Saga state could not be restored (${stateError instanceof Error ? stateError.message : String(stateError)}).`
      );
    }
    throw error;
  }
  await transitionSaga(
    saga.saga_id,
    'COMPENSATION_REQUIRED',
    'COMPENSATION_COMPLETED',
    'CANCELLED',
    'DA_HUY'
  );
  return {
    success: true,
    ma_phieu_dc: maPhieu,
    saga_id: saga.saga_id,
    current_state: 'COMPENSATION_COMPLETED',
  };
}

export async function listTransfers(filters?: {
  kho_xuat?: string;
  kho_nhap?: string;
  trang_thai?: string;
  ma_kho?: string;
}) {
  return getTransferReceiptsList(centralPool, filters);
}

export type { TransferRecord };
