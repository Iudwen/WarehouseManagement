/**
 * backupController.ts
 * Controller điều khiển các tác vụ Sao lưu & Phục hồi (Phase 5 - Task 5.7)
 * Cung cấp API cho trang Quản trị Backup & Recovery trên Frontend
 */

import { Response } from 'express';
import { CentralRequest } from '../types';
import { requestNode } from '../services/nodeApiClient';
import {
  backupService,
  getBackupHistory,
  BackupMetadataRecord,
} from '../services/backupService';
import { backupScheduler } from '../services/backupScheduler';
import {
  restoreService,
  PROTECTED_POSTGRES_DBS,
  PROTECTED_MONGO_DBS,
  isValidDatabaseName,
} from '../services/restoreService';

/**
 * 1. Lấy lịch sử backup, số liệu tổng quan (Stats) và trạng thái Scheduler
 * GET /api/v1/backup/history
 */
export const getBackupHistoryController = async (
  req: CentralRequest,
  res: Response
): Promise<void> => {
  try {
    const history: BackupMetadataRecord[] = getBackupHistory();
    // Đảo ngược mảng để bản ghi mới nhất hiển thị lên đầu
    const sortedHistory = [...history].reverse();

    const total = history.length;
    const successCount = history.filter((r) => r.status === 'SUCCESS').length;
    const failedCount = history.filter((r) => r.status === 'FAILED').length;
    const replicaSuccessCount = history.filter((r) => r.replicaStatus === 'SUCCESS').length;
    const lastBackupTime = history.length > 0 ? history[history.length - 1].createdAt : null;

    const schedulerStatus = backupScheduler.getStatus();

    res.json({
      success: true,
      stats: {
        total,
        successCount,
        failedCount,
        replicaSuccessCount,
        lastBackupTime,
      },
      scheduler: schedulerStatus,
      history: sortedHistory,
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      message: err.message || 'Lỗi khi tải lịch sử sao lưu',
    });
  }
};

/**
 * 2. Back up Central PostgreSQL and the shared MongoDB Event Store
 * POST /api/v1/backup/all
 */
export const runFullBackupController = async (
  req: CentralRequest,
  res: Response
): Promise<void> => {
  try {
    const localResult = await backupService.runFullBackup('MANUAL');
    if (localResult.status === 'SKIPPED_ALREADY_RUNNING') {
      res.status(409).json({
        success: false,
        data: localResult,
        message: localResult.message || 'Phiên sao lưu Central đang chạy',
      });
      return;
    }

    const regionalResults = await Promise.all(
      (['HN', 'DN', 'HCM'] as const).map(async (nodeId) => {
        try {
          const data = await requestNode(nodeId, '/api/v1/internal/backup/postgres', {
            authorization: req.headers.authorization,
            method: 'POST',
            body: { nodeId },
          });
          return { nodeId, success: true, data };
        } catch (error) {
          return {
            nodeId,
            success: false,
            errorMessage: error instanceof Error ? error.message : String(error),
          };
        }
      })
    );
    const localSuccessCount =
      (localResult.postgresSummary?.successCount || 0) +
      (localResult.mongoResult?.success ? 1 : 0);
    const successCount =
      localSuccessCount + regionalResults.filter((result) => result.success).length;
    const status =
      successCount === 5 ? 'ALL_SUCCESS' : successCount > 0 ? 'PARTIAL_SUCCESS' : 'ALL_FAILED';
    const result = {
      ...localResult,
      status,
      successCount,
      totalDatabases: 5,
      regionalResults,
    };
    const isSuccess = status === 'ALL_SUCCESS' || status === 'PARTIAL_SUCCESS';

    res.json({
      success: isSuccess,
      data: result,
      message:
        status === 'ALL_SUCCESS'
          ? 'Sao lưu toàn bộ 5 database thành công'
          : status === 'PARTIAL_SUCCESS'
          ? `Sao lưu hoàn tất một phần (${successCount}/5 database); xem chi tiết node lỗi`
          : localResult.message || 'Phiên sao lưu thất bại',
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      message: err.message || 'Lỗi bất ngờ khi thực thi sao lưu toàn diện',
    });
  }
};

/**
 * 3. Thực hiện sao lưu PostgreSQL theo Node (HN, DN, HCM, Central)
 * POST /api/v1/backup/postgres
 */
export const backupPostgresController = async (
  req: CentralRequest,
  res: Response
): Promise<void> => {
  try {
    const { nodeId } = req.body;
    if (!nodeId || !['HN', 'DN', 'HCM', 'CENTRAL'].includes(nodeId)) {
      res.status(400).json({
        success: false,
        message: 'Node ID không hợp lệ. Chỉ chấp nhận: HN, DN, HCM, CENTRAL',
      });
      return;
    }

    if (nodeId !== 'CENTRAL') {
      const node = nodeId === 'HN' ? 'HN' : nodeId === 'DN' ? 'DN' : 'HCM';
      const remote = await requestNode(node, '/api/v1/internal/backup/postgres', {
        authorization: req.headers.authorization,
        method: 'POST',
        body: { nodeId },
      });
      res.json({
        success: true,
        data: remote,
        message: `Đã yêu cầu node ${nodeId} sao lưu qua HTTP`,
      });
      return;
    }

    const result = await backupService.backupPostgres('CENTRAL');
    res.json({
      success: result.success,
      data: result,
      message: result.success
        ? `Sao lưu thành công database ${result.database} (${nodeId})`
        : `Sao lưu thất bại: ${result.errorMessage}`,
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      message: err.message || 'Lỗi khi thực thi sao lưu PostgreSQL',
    });
  }
};

/**
 * 4. Thực hiện sao lưu MongoDB (warehouse_events)
 * POST /api/v1/backup/mongodb
 */
export const backupMongoController = async (
  req: CentralRequest,
  res: Response
): Promise<void> => {
  try {
    const result = await backupService.backupMongo();
    res.json({
      success: result.success,
      data: result,
      message: result.success
        ? `Sao lưu thành công MongoDB Event Store (${result.database})`
        : `Sao lưu thất bại: ${result.errorMessage}`,
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      message: err.message || 'Lỗi khi thực thi sao lưu MongoDB',
    });
  }
};

/**
 * 5. Khôi phục cơ sở dữ liệu PostgreSQL từ tệp dump
 * POST /api/v1/backup/restore/postgres
 */
export const restorePostgresController = async (
  req: CentralRequest,
  res: Response
): Promise<void> => {
  try {
    const { backupFilePath, targetDatabase, targetNodeId = 'CENTRAL', createDbIfNotExists = false } = req.body;

    if (!backupFilePath || typeof backupFilePath !== 'string') {
      res.status(400).json({
        success: false,
        message: 'Đường dẫn tệp backup (backupFilePath) không được để trống',
      });
      return;
    }

    if (!targetDatabase || !isValidDatabaseName(targetDatabase)) {
      res.status(400).json({
        success: false,
        message: `Tên database đích không hợp lệ: '${targetDatabase}'. Chỉ cho phép chữ cái, số và dấu gạch dưới (2-63 ký tự).`,
      });
      return;
    }

    if (targetNodeId !== 'CENTRAL') {
      res.status(501).json({
        success: false,
        message: 'Restore từ xa chưa được hỗ trợ: node API chưa cung cấp endpoint restore an toàn.',
      });
      return;
    }

    // Bảo vệ production tuyệt đối
    if (PROTECTED_POSTGRES_DBS.includes(targetDatabase)) {
      res.status(403).json({
        success: false,
        message: `Từ chối an toàn: Tuyệt đối không cho phép restore trực tiếp đè lên database production '${targetDatabase}'. Vui lòng khôi phục vào database tạm (staging/test).`,
      });
      return;
    }

    const result = await restoreService.restorePostgres({
      backupFilePath,
      targetDatabase,
      targetNodeId,
      createDbIfNotExists: Boolean(createDbIfNotExists),
      allowProductionOverwrite: false,
      allowExistingDataOverwrite: false,
    });

    if (result.success) {
      res.json({
        success: true,
        data: result,
        message: `Khôi phục thành công ${result.tablesRestoredCount} bảng vào database '${targetDatabase}'`,
      });
    } else {
      res.status(400).json({
        success: false,
        data: result,
        message: result.errorMessage || 'Khôi phục PostgreSQL thất bại',
      });
    }
  } catch (err: any) {
    res.status(500).json({
      success: false,
      message: err.message || 'Lỗi bất ngờ khi phục hồi PostgreSQL',
    });
  }
};

/**
 * 6. Khôi phục cơ sở dữ liệu MongoDB từ tệp archive.gz
 * POST /api/v1/backup/restore/mongodb
 */
export const restoreMongoController = async (
  req: CentralRequest,
  res: Response
): Promise<void> => {
  try {
    const { backupFilePath, targetDatabase } = req.body;

    if (!backupFilePath || typeof backupFilePath !== 'string') {
      res.status(400).json({
        success: false,
        message: 'Đường dẫn tệp backup (backupFilePath) không được để trống',
      });
      return;
    }

    if (!targetDatabase || !isValidDatabaseName(targetDatabase)) {
      res.status(400).json({
        success: false,
        message: `Tên database MongoDB đích không hợp lệ: '${targetDatabase}'. Chỉ cho phép chữ cái, số và dấu gạch dưới (2-63 ký tự).`,
      });
      return;
    }

    // Bảo vệ production tuyệt đối
    if (PROTECTED_MONGO_DBS.includes(targetDatabase)) {
      res.status(403).json({
        success: false,
        message: `Từ chối an toàn: Tuyệt đối không cho phép restore trực tiếp đè lên database production '${targetDatabase}'. Vui lòng khôi phục vào database test/staging.`,
      });
      return;
    }

    const result = await restoreService.restoreMongo({
      backupFilePath,
      targetDatabase,
      allowProductionOverwrite: false,
      allowExistingDataOverwrite: false,
    });

    if (result.success) {
      res.json({
        success: true,
        data: result,
        message: `Khôi phục thành công ${result.collectionsRestoredCount} collections (${result.documentsRestoredCount} docs) vào database '${targetDatabase}'`,
      });
    } else {
      res.status(400).json({
        success: false,
        data: result,
        message: result.errorMessage || 'Khôi phục MongoDB thất bại',
      });
    }
  } catch (err: any) {
    res.status(500).json({
      success: false,
      message: err.message || 'Lỗi bất ngờ khi phục hồi MongoDB',
    });
  }
};
