import { Router } from 'express';
import { dashboardLowStockAlerts } from '../controllers/dashboardController';
import { auth } from '../middlewares/auth';

const router = Router();

router.use(auth);
router.get('/low-stock', dashboardLowStockAlerts);

export default router;
