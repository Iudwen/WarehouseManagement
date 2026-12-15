import { Router } from 'express';
import { auth } from '../middlewares/auth';
import { roleGuard } from '../middlewares/roleGuard';
import {
  createTransferController,
  listTransfersController,
  transferActionController,
} from '../controllers/transferController';

const router = Router();
router.use(auth);
router.get('/', roleGuard('ADMIN', 'DIEU_PHOI', 'DATA_ANALYST', 'QUAN_LY_KHO', 'NHAN_VIEN_KHO'), listTransfersController);
router.post('/', roleGuard('ADMIN', 'DIEU_PHOI'), createTransferController);
router.post('/:maPhieu/:action', roleGuard('ADMIN', 'DIEU_PHOI', 'QUAN_LY_KHO', 'NHAN_VIEN_KHO'), transferActionController);

export default router;
