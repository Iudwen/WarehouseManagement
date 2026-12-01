import { describe, it, expect } from 'vitest';
import {
  classifyRelayError,
  normalizePayloadForCentral,
} from '../../src/workers/outboxRelay';
import { OutboxEvent } from '../../src/workers/types';

describe('Unit Tests: Outbox Relay & Payload Normalization', () => {
  describe('classifyRelayError', () => {
    it('should classify U0003 as PAYLOAD_CONFLICT_U0003', () => {
      const err = { code: 'U0003', message: 'Payload conflict detected' };
      const res = classifyRelayError(err);
      expect(res.errorType).toBe('PAYLOAD_CONFLICT_U0003');
      expect(res.sqlState).toBe('U0003');
    });

    it('should classify U0004 as MISSING_VWH_U0004', () => {
      const err = { code: 'U0004', message: 'VWH transfer record not found' };
      const res = classifyRelayError(err);
      expect(res.errorType).toBe('MISSING_VWH_U0004');
      expect(res.sqlState).toBe('U0004');
    });

    it('should classify network/transient connection errors as RETRYABLE_NETWORK', () => {
      const transientCodes = ['ECONNREFUSED', 'ECONNRESET', 'ETIMEDOUT', '57P01', '40001', '40P01'];
      for (const code of transientCodes) {
        const res = classifyRelayError({ code, message: `Error ${code}` });
        expect(res.errorType).toBe('RETRYABLE_NETWORK');
      }
    });

    it('should classify business SP exceptions (P0001, 23503, 23514) as BUSINESS_ERROR', () => {
      const bizCodes = ['P0001', '23503', '23514'];
      for (const code of bizCodes) {
        const res = classifyRelayError({ code, message: `Business rule violation ${code}` });
        expect(res.errorType).toBe('BUSINESS_ERROR');
      }
    });

    it('should classify unknown errors as UNKNOWN', () => {
      const res = classifyRelayError({ code: '99999', message: 'Something completely unexpected' });
      expect(res.errorType).toBe('UNKNOWN');
    });
  });

  describe('normalizePayloadForCentral', () => {
    it('should correctly propagate saga_id and ma_giao_dich_global from event metadata', () => {
      const mockEvent: OutboxEvent = {
        event_id: 'e1111111-1111-1111-1111-111111111111',
        aggregate_id: 'DC-HN-DN-202611-0001',
        event_type: 'TRANSFER_SHIPPED',
        saga_id: '12345',
        ma_giao_dich_global: 'g1111111-1111-1111-1111-111111111111',
        payload: { ma_sp: 'SP001', so_luong: 10 },
        retry_count: 0,
      };

      const normalized = normalizePayloadForCentral(mockEvent);
      expect(normalized.saga_id).toBe('12345');
      expect(normalized.ma_giao_dich_global).toBe('g1111111-1111-1111-1111-111111111111');
      expect(normalized.ma_phieu_dc).toBe('DC-HN-DN-202611-0001');
      expect(normalized.ma_sp).toBe('SP001');
      expect(normalized.so_luong).toBe(10);
    });

    it('should map ma_kho to kho_xuat for TRANSFER_SHIPPED events', () => {
      const mockEvent: OutboxEvent = {
        event_id: 'e2222222-2222-2222-2222-222222222222',
        aggregate_id: 'DC-HN-HCM-001',
        event_type: 'TRANSFER_SHIPPED',
        payload: { ma_kho: 'HN01', ma_sp: 'SP002' },
        retry_count: 0,
      };

      const normalized = normalizePayloadForCentral(mockEvent);
      expect(normalized.kho_xuat).toBe('HN01');
    });

    it('should map ma_kho to kho_nhap for TRANSFER_RECEIVED events', () => {
      const mockEvent: OutboxEvent = {
        event_id: 'e3333333-3333-3333-3333-333333333333',
        aggregate_id: 'DC-HN-HCM-001',
        event_type: 'TRANSFER_RECEIVED',
        payload: { ma_kho: 'HCM01', ma_sp: 'SP002' },
        retry_count: 0,
      };

      const normalized = normalizePayloadForCentral(mockEvent);
      expect(normalized.kho_nhap).toBe('HCM01');
    });

    it('should safely parse stringified JSON payload without throwing exceptions', () => {
      const mockEvent: OutboxEvent = {
        event_id: 'e4444444-4444-4444-4444-444444444444',
        aggregate_id: 'DC-DN-HN-002',
        event_type: 'TRANSFER_SHIPPED',
        payload: '{"ma_sp":"SP003","so_luong":50}' as any,
        retry_count: 0,
      };

      const normalized = normalizePayloadForCentral(mockEvent);
      expect(normalized.ma_sp).toBe('SP003');
      expect(normalized.so_luong).toBe(50);
    });

    it('should handle corrupted JSON string payload gracefully by falling back to empty object', () => {
      const mockEvent: OutboxEvent = {
        event_id: 'e5555555-5555-5555-5555-555555555555',
        aggregate_id: 'DC-TEST-BAD-JSON',
        event_type: 'TRANSFER_SHIPPED',
        payload: '{corrupted_json_string:' as any,
        retry_count: 0,
      };

      const normalized = normalizePayloadForCentral(mockEvent);
      expect(normalized).toBeDefined();
      expect(normalized.ma_phieu_dc).toBe('DC-TEST-BAD-JSON');
    });
  });
});
