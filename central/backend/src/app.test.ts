import { generateKeyPairSync } from 'crypto';
import request from 'supertest';
import { beforeAll, describe, expect, it } from 'vitest';
import { app } from './app';

describe('Central API routes', () => {
  beforeAll(() => {
    const { publicKey } = generateKeyPairSync('rsa', {
      modulusLength: 2048,
      publicKeyEncoding: { type: 'spki', format: 'pem' },
      privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
    });
    process.env.JWT_PUBLIC_KEY = publicKey;
  });

  it('exposes an unauthenticated service health endpoint', async () => {
    const response = await request(app).get('/health');

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: 'ok', service: 'central-backend' });
  });

  it.each([
    '/api/v1/alerts/low-stock',
    '/api/v1/backup/history',
    '/api/v1/data-mining/summary',
    '/api/v1/dashboard/summary',
    '/api/v1/monitoring/health',
    '/api/v1/transfer',
  ])('protects %s with JWT authentication', async (path) => {
    const response = await request(app).get(path);

    expect(response.status).toBe(401);
  });
});
