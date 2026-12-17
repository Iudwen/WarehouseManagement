import { Router } from 'express';
import mongoose from 'mongoose';
import { auth } from '../middlewares/auth';
import { roleGuard } from '../middlewares/roleGuard';

const router = Router();

router.use(auth);

async function ensureMongoDb() {
  if (mongoose.connection.readyState === 1 && mongoose.connection.db) {
    return mongoose.connection.db;
  }
  const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27018/warehouse_events';
  await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 3000 });
  return mongoose.connection.db;
}

router.get(
  '/logs',
  roleGuard('ADMIN', 'DIEU_PHOI', 'DATA_ANALYST', 'QUAN_LY_KHO', 'NHAN_VIEN_KHO'),
  async (req, res) => {
    try {
      const db = await ensureMongoDb();
      if (!db) {
        res.status(503).json({ success: false, message: 'MongoDB chưa sẵn sàng' });
        return;
      }

      const maKhoFilter = typeof req.query.ma_kho === 'string' ? req.query.ma_kho.trim().toUpperCase() : 'ALL';
      const categoryFilter = typeof req.query.category === 'string' ? req.query.category.trim().toUpperCase() : 'ALL';
      const limit = Math.min(Math.max(Number(req.query.limit) || 100, 1), 500);

      const [transferDocs, inventoryDocs, systemDocs] = await Promise.all([
        db.collection('transfer_events').find({}).sort({ created_at: -1 }).limit(limit).toArray(),
        db.collection('inventory_events').find({}).sort({ created_at: -1 }).limit(limit).toArray(),
        db.collection('system_logs').find({}).sort({ created_at: -1 }).limit(limit).toArray(),
      ]);

      const normalized = [
        ...transferDocs.map((d: any) => ({
          _id: String(d._id),
          event_id: d.event_id || String(d._id),
          event_type: d.event_type || 'TRANSFER_EVENT',
          category: 'TRANSFER',
          ma_kho: d.kho_xuat || d.source_node || 'CENTRAL',
          title: `${d.event_type || 'TRANSFER'} · ${d.ma_phieu_dc || d.aggregate_id || ''}`.trim(),
          description: `${d.kho_xuat || ''} → ${d.kho_nhap || ''} · ${d.ma_sp || ''} (SL: ${d.so_luong ?? 0})`,
          details: d,
          user: d.source_node || 'SYSTEM',
          status: d.status || 'SUCCESS',
          timestamp: d.event_time || d.created_at || new Date().toISOString(),
          raw: d,
        })),
        ...inventoryDocs.map((d: any) => ({
          _id: String(d._id),
          event_id: d.event_id || String(d._id),
          event_type: d.event_type || 'INVENTORY_EVENT',
          category: 'INVENTORY',
          ma_kho: d.ma_kho || 'HN01',
          title: `${d.event_type || 'INVENTORY'} · ${d.ma_phieu || ''}`.trim(),
          description: `Kho ${d.ma_kho || ''} · ${Array.isArray(d.items) ? d.items.length : 0} mặt hàng`,
          details: d,
          user: d.ma_kho || 'SYSTEM',
          status: 'SUCCESS',
          timestamp: d.created_at || new Date().toISOString(),
          raw: d,
        })),
        ...systemDocs.map((d: any) => ({
          _id: String(d._id),
          event_id: d.event_id || String(d._id),
          event_type: d.event_type || 'SYSTEM_LOG',
          category: 'SYSTEM',
          ma_kho: 'CENTRAL',
          title: d.message || d.event_type || 'System Log',
          description: d.service || 'system',
          details: d,
          user: d.service || 'SYSTEM',
          status: d.level || 'INFO',
          timestamp: d.created_at || new Date().toISOString(),
          raw: d,
        })),
      ];

      const filtered = normalized
        .filter((item) => {
          if (maKhoFilter && maKhoFilter !== 'ALL' && item.ma_kho !== maKhoFilter) return false;
          if (categoryFilter && categoryFilter !== 'ALL' && item.category !== categoryFilter) return false;
          return true;
        })
        .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
        .slice(0, limit);

      const summary = {
        total: filtered.length,
        inventory: filtered.filter((x) => x.category === 'INVENTORY').length,
        transfer: filtered.filter((x) => x.category === 'TRANSFER').length,
        sales: 0,
        system: filtered.filter((x) => x.category === 'SYSTEM').length,
        warehouse: 0,
        active_nodes: new Set(filtered.map((x) => x.ma_kho)).size,
      };

      res.status(200).json({ success: true, data: filtered, summary });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error?.message || 'Lỗi tải Audit Logs từ MongoDB',
      });
    }
  }
);

export default router;
