import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import app from '../../src/app';

describe('API Integration Tests: Authentication, RBAC & Multi-tenant DB Routing', () => {
  let adminToken: string;
  let staffHnToken: string;

  beforeAll(async () => {
    // Lấy token cho Admin
    const adminRes = await request(app)
      .post('/api/v1/auth/login')
      .send({ username: 'admin', password: 'admin123' });
    expect(adminRes.status).toBe(200);
    expect(adminRes.body.token).toBeDefined();
    adminToken = adminRes.body.token;

    // Lấy token cho Nhân viên kho HN
    const staffRes = await request(app)
      .post('/api/v1/auth/login')
      .send({ username: 'nv_hn', password: 'admin123' });
    expect(staffRes.status).toBe(200);
    expect(staffRes.body.token).toBeDefined();
    staffHnToken = staffRes.body.token;
  });

  describe('Authentication Endpoint: POST /api/v1/auth/login', () => {
    it('should successfully authenticate with valid admin credentials', async () => {
      const res = await request(app)
        .post('/api/v1/auth/login')
        .send({ username: 'admin', password: 'admin123' });

      expect(res.status).toBe(200);
      expect(res.body.token).toBeDefined();
      expect(res.body.user).toBeDefined();
      expect(res.body.user.vai_tro).toBe('ADMIN');
    });

    it('should successfully authenticate with valid branch staff credentials and return assigned warehouse', async () => {
      const res = await request(app)
        .post('/api/v1/auth/login')
        .send({ username: 'nv_hn', password: 'admin123' });

      expect(res.status).toBe(200);
      expect(res.body.user.vai_tro).toBe('NHAN_VIEN_KHO');
      expect(res.body.user.ma_kho).toBe('HN01');
    });

    it('should return 401 when password is incorrect', async () => {
      const res = await request(app)
        .post('/api/v1/auth/login')
        .send({ username: 'admin', password: 'wrongpassword' });

      expect(res.status).toBe(401);
      expect(res.body.message).toContain('không chính xác');
    });

    it('should return 400 when username or password is missing', async () => {
      const res = await request(app)
        .post('/api/v1/auth/login')
        .send({ username: 'admin' });

      expect(res.status).toBe(400);
    });
  });

  describe('RBAC RoleGuard Middleware', () => {
    it('should allow ADMIN to access protected monitoring status endpoint', async () => {
      const res = await request(app)
        .get('/api/v1/monitoring/health')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });

    it('should forbid NHAN_VIEN_KHO from accessing ADMIN-only monitoring endpoint with 403', async () => {
      const res = await request(app)
        .get('/api/v1/monitoring/health')
        .set('Authorization', `Bearer ${staffHnToken}`);

      expect(res.status).toBe(403);
      expect(res.body.message).toContain('không có quyền');
    });

    it('should reject requests with missing token with 401', async () => {
      const res = await request(app).get('/api/v1/monitoring/health');
      expect(res.status).toBe(401);
      expect(res.body.message).toContain('Chưa đăng nhập');
    });

    it('should reject requests with forged/invalid token with 401', async () => {
      const res = await request(app)
        .get('/api/v1/monitoring/health')
        .set('Authorization', 'Bearer invalid_forged_jwt_token_12345');

      expect(res.status).toBe(401);
      expect(res.body.message).toContain('không hợp lệ');
    });
  });

  describe('Database Selector (Multi-tenant & Branch Isolation)', () => {
    it('should allow ADMIN to query dashboard summary across different branch databases using x-warehouse-id', async () => {
      const resHN = await request(app)
        .get('/api/v1/dashboard/summary')
        .set('Authorization', `Bearer ${adminToken}`)
        .set('x-warehouse-id', 'HN01');

      expect(resHN.status).toBe(200);
      expect(resHN.body).toBeDefined();

      const resDN = await request(app)
        .get('/api/v1/dashboard/summary')
        .set('Authorization', `Bearer ${adminToken}`)
        .set('x-warehouse-id', 'DN01');

      expect(resDN.status).toBe(200);
      expect(resDN.body).toBeDefined();
    });

    it('should automatically bind branch staff to their own branch database (HN01)', async () => {
      const res = await request(app)
        .get('/api/v1/dashboard/summary')
        .set('Authorization', `Bearer ${staffHnToken}`);

      expect(res.status).toBe(200);
      expect(res.body).toBeDefined();
    });
  });
});
