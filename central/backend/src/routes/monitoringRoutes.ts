import { Router } from 'express';
import { auth } from '../middlewares/auth';
import { roleGuard } from '../middlewares/roleGuard';
import {
  getHealthController,
  getMetricsController,
  getNodesController,
} from '../controllers/monitoringController';

const router = Router();
router.use(auth, roleGuard('ADMIN'));
router.get('/health', getHealthController);
router.get('/nodes', getNodesController);
router.get('/metrics', getMetricsController);

export default router;
