import { Router } from 'express';
import { auth } from '../middlewares/auth';
import { roleGuard } from '../middlewares/roleGuard';
import { centralPool } from '../config/postgresql';

const router = Router();

router.use(auth);

router.get(
  '/',
  roleGuard('ADMIN', 'DIEU_PHOI', 'DATA_ANALYST', 'QUAN_LY_KHO', 'NHAN_VIEN_KHO'),
  async (_req, res) => {
    try {
      const [sanPhamRes, khoRes] = await Promise.all([
        centralPool.query(
          `SELECT ma_sp, ten_sp, don_vi, gia_nhap, gia_ban
           FROM san_pham
           WHERE trang_thai = 'ACTIVE'
           ORDER BY ma_sp ASC`
        ),
        centralPool.query(
          `SELECT ma_kho, ten_kho
           FROM kho
           WHERE trang_thai = 'ACTIVE'
           ORDER BY ma_kho ASC`
        ),
      ]);

      res.status(200).json({
        success: true,
        data: {
          san_pham: sanPhamRes.rows,
          nha_cung_cap: [],
          khach_hang: [],
          danh_sach_kho: khoRes.rows,
        },
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error?.message || 'Lỗi tải danh mục master data tại Central',
      });
    }
  }
);

export default router;
