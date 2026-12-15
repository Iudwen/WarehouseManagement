import { Router } from 'express';
import { auth } from '../middlewares/auth';
import { dashboardIOStatistics, dashboardSummary } from '../controllers/dashboardController';

const router = Router();
router.use(auth);
router.get('/summary', dashboardSummary);
router.get('/io-statistics', dashboardIOStatistics);

export default router;
