import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import app from '../../src/app';

describe('API Integration Tests: Inventory Lifecycle & Over-Stock Prevention', () => {
  let adminToken: string;
  let staffHnToken: string;

  beforeAll(async () => {
    // Lấy token cho Admin và Nhân viên kho
    const adminRes = await request(app)
      .post('/api/v1/auth/login')
      .send({ username: 'admin', password: 'admin123' });
    adminToken = adminRes.body.token;

    const staffRes = await request(app)
      .post('/api/v1/auth/login')
      .send({ username: 'nv_hn', password: 'admin123' });
    staffHnToken = staffRes.body.token;
  });

  describe('Receipt Query Endpoints', () => {
    it('should retrieve import receipt history for branch HN01', async () => {
      const res = await request(app)
        .get('/api/v1/inventory/import?ma_kho=HN01')
        .set('Authorization', `Bearer ${staffHnToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
    });

    it('should retrieve export receipt history for branch HN01', async () => {
      const res = await request(app)
        .get('/api/v1/inventory/export?ma_kho=HN01')
        .set('Authorization', `Bearer ${staffHnToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
    });

    it('should retrieve system notifications from alert service', async () => {
      const res = await request(app)
        .get('/api/v1/alerts/notifications')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.notifications)).toBe(true);
    });
  });

  describe('Export Business Validation & Negative Stock Prevention', () => {
    it('should strictly reject export request exceeding available stock (Over-stock protection)', async () => {
      const overExportPayload = {
        ma_phieu_xuat: `PX_TEST_OVER_${Date.now()}`,
        ma_kho: 'HN01',
        ma_kh: 'KH01',
        items: [
          {
            ma_sp: 'SP001',
            so_luong: 99999999, // Số lượng khổng lồ vượt quá tồn kho
            don_gia: 50000,
          },
        ],
      };

      const res = await request(app)
        .post('/api/v1/inventory/export')
        .set('Authorization', `Bearer ${staffHnToken}`)
        .send(overExportPayload);

      expect(res.status).toBe(400);
      expect(res.body.message).toMatch(/không đủ tồn kho/i);
    });

    it('should reject export request with empty items array', async () => {
      const emptyPayload = {
        ma_phieu_xuat: `PX_TEST_EMPTY_${Date.now()}`,
        ma_kho: 'HN01',
        ma_kh: 'KH01',
        items: [],
      };

      const res = await request(app)
        .post('/api/v1/inventory/export')
        .set('Authorization', `Bearer ${staffHnToken}`)
        .send(emptyPayload);

      expect(res.status).toBe(400);
      expect(res.body.message).toMatch(/không được rỗng/i);
    });

    it('should reject export request with non-positive quantity (so_luong <= 0)', async () => {
      const invalidQtyPayload = {
        ma_phieu_xuat: `PX_TEST_QTY_${Date.now()}`,
        ma_kho: 'HN01',
        ma_kh: 'KH01',
        items: [
          {
            ma_sp: 'SP001',
            so_luong: -5,
            don_gia: 50000,
          },
        ],
      };

      const res = await request(app)
        .post('/api/v1/inventory/export')
        .set('Authorization', `Bearer ${staffHnToken}`)
        .send(invalidQtyPayload);

      expect(res.status).toBe(400);
      expect(res.body.message).toMatch(/phải lớn hơn 0/i);
    });
  });
});
