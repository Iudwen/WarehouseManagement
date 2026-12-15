import { generateKeyPairSync } from 'crypto';
import jwt from 'jsonwebtoken';
import request from 'supertest';
import { beforeAll, describe, expect, it } from 'vitest';
import app from '../app';

const sagaId = '11111111-1111-4111-8111-111111111111';
const globalId = '22222222-2222-4222-8222-222222222222';
let token: string;

describe('HN internal transfer APIs', () => {
  beforeAll(() => {
    const keys = generateKeyPairSync('rsa', {
      modulusLength: 2048,
      publicKeyEncoding: { type: 'spki', format: 'pem' },
      privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
    });
    process.env.JWT_PUBLIC_KEY = keys.publicKey;
    token = jwt.sign({
      ma_nguoi_dung: 'central-admin',
      ho_ten: 'Central Admin',
      vai_tro: 'ADMIN',
      ma_kho: null,
    }, keys.privateKey, {
      algorithm: 'RS256',
      ...(process.env.JWT_ISSUER ? { issuer: process.env.JWT_ISSUER } : {}),
      ...(process.env.JWT_AUDIENCE ? { audience: process.env.JWT_AUDIENCE } : {}),
    });
  });

  it('requires a signed bearer token', async () => {
    const response = await request(app)
      .post('/api/v1/internal/transfers/DC-1/source-confirm')
      .send({});

    expect(response.status).toBe(401);
  });

  it('rejects a transfer assigned to another warehouse before database access', async () => {
    const response = await request(app)
      .post('/api/v1/internal/transfers/DC-1/source-confirm')
      .set('Authorization', `Bearer ${token}`)
      .send({
        saga_id: sagaId,
        ma_giao_dich_global: globalId,
        ma_kho: 'DN01',
        ma_sp: 'SP-1',
        so_luong: 1,
      });

    expect(response.status).toBe(403);
  });

  it('does not claim compensation is complete after shipment', async () => {
    const response = await request(app)
      .post('/api/v1/internal/transfers/DC-1/compensate')
      .set('Authorization', `Bearer ${token}`)
      .send({ current_state: 'IN_TRANSIT' });

    expect(response.status).toBe(501);
    expect(response.body.success).toBe(false);
  });
});
