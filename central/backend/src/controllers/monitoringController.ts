import { Request, Response } from 'express';
import { monitoringService } from '../services/monitoringService';

export async function getHealthController(_req: Request, res: Response): Promise<void> {
  res.json({ success: true, data: await monitoringService.getSystemHealth() });
}

export async function getNodesController(_req: Request, res: Response): Promise<void> {
  res.json({ success: true, data: await monitoringService.getNodeStatuses() });
}

export async function getMetricsController(_req: Request, res: Response): Promise<void> {
  res.json({ success: true, data: await monitoringService.getSystemMetrics() });
}
