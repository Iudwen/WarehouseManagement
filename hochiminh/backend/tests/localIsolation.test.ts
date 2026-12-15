import { afterEach, describe, expect, it, vi } from 'vitest';
import { generateKeyPairSync } from 'node:crypto';
import jwt from 'jsonwebtoken';
import type { Response } from 'express';
import { getDbPool } from '../src/config/postgresql';
import { auth } from '../src/middlewares/auth';
import { dbSelector } from '../src/middlewares/dbSelector';
import type { CustomRequest } from '../src/types';

const { privateKey, publicKey } = generateKeyPairSync('rsa', {
  modulusLength: 2048,
});

const originalEnv = {
  JWT_PUBLIC_KEY: process.env.JWT_PUBLIC_KEY,
  JWT_ISSUER: process.env.JWT_ISSUER,
  JWT_AUDIENCE: process.env.JWT_AUDIENCE,
};

function createResponse() {
  const json = vi.fn();
  const status = vi.fn().mockReturnValue({ json });
  return { response: { status, json } as unknown as Response, status, json };
}

afterEach(() => {
  for (const [key, value] of Object.entries(originalEnv)) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
});

describe('HCM database isolation', () => {
  it('only resolves HCM pool and rejects other node codes', () => {
    expect(getDbPool('HCM01')).toBe(getDbPool('HCM'));
    expect(() => getDbPool('HN01')).toThrow('cannot access warehouse HN01');
    expect(() => getDbPool('DN01')).toThrow('cannot access warehouse DN01');
    expect(() => getDbPool('CENTRAL')).toThrow('cannot access warehouse CENTRAL');
  });

  it('rejects a request attempting to select another warehouse', () => {
    const req = {
      user: {
        ma_nguoi_dung: 'user-1',
        ho_ten: 'HCM user',
        vai_tro: 'ADMIN',
        ma_kho: null,
      },
      query: { ma_kho: 'DN01' },
      body: {},
      params: {},
      headers: {},
    } as unknown as CustomRequest;
    const { response, status, json } = createResponse();
    const next = vi.fn();

    dbSelector(req, response, next);

    expect(status).toHaveBeenCalledWith(403);
    expect(json).toHaveBeenCalledWith({
      message: 'Ho Chi Minh backend chỉ phục vụ kho HCM01',
    });
    expect(next).not.toHaveBeenCalled();
    expect(req.dbPool).toBeUndefined();
  });

  it('accepts RS256 tokens for HCM01 and rejects HMAC tokens', () => {
    process.env.JWT_PUBLIC_KEY = publicKey.export({ type: 'spki', format: 'pem' }).toString();
    process.env.JWT_ISSUER = 'warehouse-central';
    process.env.JWT_AUDIENCE = 'warehouse-nodes';

    const payload = {
      ma_nguoi_dung: 'user-1',
      ho_ten: 'HCM user',
      vai_tro: 'NHAN_VIEN_KHO',
      ma_kho: 'HCM01',
    };
    const validToken = jwt.sign(payload, privateKey, {
      algorithm: 'RS256',
      issuer: process.env.JWT_ISSUER,
      audience: process.env.JWT_AUDIENCE,
      expiresIn: '5m',
    });
    const req = {
      headers: { authorization: `Bearer ${validToken}` },
    } as unknown as CustomRequest;
    const { response, status } = createResponse();
    const next = vi.fn();

    auth(req, response, next);

    expect(next).toHaveBeenCalledOnce();
    expect(req.user?.ma_kho).toBe('HCM01');
    expect(status).not.toHaveBeenCalled();

    const wrongNodeToken = jwt.sign(
      { ...payload, ma_kho: 'HN01' },
      privateKey,
      {
        algorithm: 'RS256',
        issuer: process.env.JWT_ISSUER,
        audience: process.env.JWT_AUDIENCE,
        expiresIn: '5m',
      }
    );
    const wrongNodeRequest = {
      headers: { authorization: `Bearer ${wrongNodeToken}` },
    } as unknown as CustomRequest;
    const wrongNodeResponse = createResponse();
    const wrongNodeNext = vi.fn();

    auth(wrongNodeRequest, wrongNodeResponse.response, wrongNodeNext);

    expect(wrongNodeResponse.status).toHaveBeenCalledWith(403);
    expect(wrongNodeNext).not.toHaveBeenCalled();

    const hmacToken = jwt.sign(payload, 'not-a-public-key', { algorithm: 'HS256' });
    const badRequest = {
      headers: { authorization: `Bearer ${hmacToken}` },
    } as unknown as CustomRequest;
    const badResponse = createResponse();
    const badNext = vi.fn();

    auth(badRequest, badResponse.response, badNext);

    expect(badResponse.status).toHaveBeenCalledWith(401);
    expect(badNext).not.toHaveBeenCalled();
  });
});
