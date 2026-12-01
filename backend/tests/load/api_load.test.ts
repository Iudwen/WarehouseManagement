import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import app from '../../src/app';

describe('Performance & API Load Stress Tests', () => {
  let adminToken: string;

  beforeAll(async () => {
    const adminRes = await request(app)
      .post('/api/v1/auth/login')
      .send({ username: 'admin', password: 'admin123' });
    adminToken = adminRes.body.token;
  });

  it('should handle 50 concurrent requests to /health with 100% success and low latency', async () => {
    const concurrentRequests = 50;
    const start = Date.now();

    const promises = Array.from({ length: concurrentRequests }, async () => {
      const reqStart = Date.now();
      const res = await request(app).get('/health');
      const latency = Date.now() - reqStart;
      return { status: res.status, latency };
    });

    const results = await Promise.all(promises);
    const totalDuration = Date.now() - start;

    const latencies = results.map((r) => r.latency).sort((a, b) => a - b);
    const minLatency = latencies[0];
    const maxLatency = latencies[latencies.length - 1];
    const avgLatency = latencies.reduce((sum, v) => sum + v, 0) / latencies.length;
    const p95Latency = latencies[Math.floor(latencies.length * 0.95)];

    const successfulCount = results.filter((r) => r.status === 200).length;

    console.log(`\n📊 LOAD TEST RESULTS [/health - ${concurrentRequests} requests]:`);
    console.log(`   - Total Wall Duration: ${totalDuration} ms`);
    console.log(`   - Success Rate       : ${(successfulCount / concurrentRequests) * 100}% (${successfulCount}/${concurrentRequests})`);
    console.log(`   - Latency Min / Max  : ${minLatency} ms / ${maxLatency} ms`);
    console.log(`   - Latency Avg / P95  : ${avgLatency.toFixed(1)} ms / ${p95Latency} ms`);

    expect(successfulCount).toBe(concurrentRequests);
    expect(p95Latency).toBeLessThan(1000); // p95 phải dưới 1 giây
  });

  it('should handle 30 concurrent authenticated requests to /api/v1/dashboard/summary under multi-node DB load', async () => {
    const concurrentRequests = 30;
    const start = Date.now();

    const promises = Array.from({ length: concurrentRequests }, async () => {
      const reqStart = Date.now();
      const res = await request(app)
        .get('/api/v1/dashboard/summary')
        .set('Authorization', `Bearer ${adminToken}`)
        .set('x-warehouse-id', 'HN01');
      const latency = Date.now() - reqStart;
      return { status: res.status, latency };
    });

    const results = await Promise.all(promises);
    const totalDuration = Date.now() - start;

    const latencies = results.map((r) => r.latency).sort((a, b) => a - b);
    const minLatency = latencies[0];
    const maxLatency = latencies[latencies.length - 1];
    const avgLatency = latencies.reduce((sum, v) => sum + v, 0) / latencies.length;
    const p95Latency = latencies[Math.floor(latencies.length * 0.95)];

    const successfulCount = results.filter((r) => r.status === 200).length;

    console.log(`\n📊 LOAD TEST RESULTS [/dashboard/summary - ${concurrentRequests} requests]:`);
    console.log(`   - Total Wall Duration: ${totalDuration} ms`);
    console.log(`   - Success Rate       : ${(successfulCount / concurrentRequests) * 100}% (${successfulCount}/${concurrentRequests})`);
    console.log(`   - Latency Min / Max  : ${minLatency} ms / ${maxLatency} ms`);
    console.log(`   - Latency Avg / P95  : ${avgLatency.toFixed(1)} ms / ${p95Latency} ms`);

    expect(successfulCount).toBe(concurrentRequests);
    expect(p95Latency).toBeLessThan(3000);
  });
});
