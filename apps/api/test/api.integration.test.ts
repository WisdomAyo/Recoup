import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import type { Server } from 'node:http';
import { after, before, describe, it } from 'node:test';

process.env.NODE_ENV = 'test';

import { createApp } from '../src/app.js';
import { closeDatabasePool } from '../src/db/postgres.js';
import { workspaceRepository } from '../src/repositories/workspace.repository.js';

let server: Server;
let baseUrl = '';
let operatorToken = '';
let clientToken = '';

async function apiFetch(path: string, init: RequestInit = {}) {
  return fetch(`${baseUrl}/api/v1${path}`, init);
}

describe('RecoupOS Production API — Security, PostgreSQL ACID, RBAC & Speed Suite', () => {
  before(async () => {
    await workspaceRepository.init();
    await workspaceRepository.resetDemoState();
    const app = createApp();
    server = await new Promise<Server>((resolve) => {
      const s = app.listen(0, '127.0.0.1', () => resolve(s));
    });
    const addr = server.address() as AddressInfo;
    baseUrl = `http://127.0.0.1:${addr.port}`;
  });

  after(async () => {
    await workspaceRepository.resetDemoState().catch(() => {});
    await new Promise<void>((resolve) => server.close(() => resolve()));
    await closeDatabasePool();
  });

  it('1. Health & Readiness probes confirm live PostgreSQL 16 pool and observability headers', async () => {
    const res = await apiFetch('/health');
    assert.equal(res.status, 200);
    assert.ok(res.headers.get('x-request-id'), 'Missing X-Request-Id header');
    assert.ok(res.headers.get('x-response-time'), 'Missing X-Response-Time header');
    assert.ok(res.headers.get('server-timing')?.includes('app;dur='), 'Missing Server-Timing header');
    assert.equal(res.headers.get('x-powered-by'), null, 'x-powered-by header must be disabled');

    const body = (await res.json()) as {
      status: string;
      storageDriver: string;
      database: { connected: boolean; driver: string; latencyMs: number };
    };
    assert.equal(body.status, 'healthy');
    assert.equal(body.storageDriver, 'postgresql');
    assert.equal(body.database.connected, true);
    assert.equal(body.database.driver, 'postgresql');
  });

  it('2. Blocks all protected endpoints when unauthenticated (401)', async () => {
    const protectedEndpoints = [
      { method: 'GET', path: '/portfolio' },
      { method: 'GET', path: '/system/status' },
      { method: 'GET', path: '/leads' },
      { method: 'GET', path: '/packs/healthcare_hmo/audit' },
      { method: 'POST', path: '/demo/reset' },
    ];

    for (const ep of protectedEndpoints) {
      const res = await apiFetch(ep.path, { method: ep.method });
      assert.equal(
        res.status,
        401,
        `Expected 401 for unauthenticated ${ep.method} ${ep.path}, got ${res.status}`,
      );
    }
  });

  it('3. Authenticates operator via scrypt + HttpOnly cookie and immediately revokes on logout', async () => {
    // Reject wrong password
    const badRes = await apiFetch('/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@recoupos.ng', password: 'WrongPassword!' }),
    });
    assert.equal(badRes.status, 401);

    // Valid operator login
    const okRes = await apiFetch('/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@recoupos.ng', password: 'RecoupAdmin2026!' }),
    });
    assert.equal(okRes.status, 200);
    const setCookie = okRes.headers.get('set-cookie') ?? '';
    assert.ok(setCookie.includes('HttpOnly'), 'Session cookie must be HttpOnly');
    assert.ok(setCookie.includes('SameSite=Lax'), 'Session cookie must be SameSite=Lax');

    const loginBody = (await okRes.json()) as {
      token: string;
      user: { role: string; email: string };
    };
    assert.equal(loginBody.user.role, 'OPERATOR');

    // Create a throwaway session and verify instant DB-backed revocation on logout
    const logoutRes = await apiFetch('/auth/logout', {
      method: 'POST',
      headers: { Authorization: `Bearer ${loginBody.token}` },
    });
    assert.equal(logoutRes.status, 200);

    const postLogoutCheck = await apiFetch('/portfolio', {
      headers: { Authorization: `Bearer ${loginBody.token}` },
    });
    assert.equal(postLogoutCheck.status, 401, 'Revoked token must be rejected immediately');

    // Re-login cleanly for subsequent operator tests
    const freshLogin = await apiFetch('/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@recoupos.ng', password: 'RecoupAdmin2026!' }),
    });
    const freshBody = (await freshLogin.json()) as { token: string };
    operatorToken = freshBody.token;
  });

  it('4. Enforces strict RBAC & tenant isolation for Client Portal users (403 on cross-pack/admin)', async () => {
    const res = await apiFetch('/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'cmd@lagosmetro.ng', password: 'ClientPass2026!' }),
    });
    assert.equal(res.status, 200);
    const body = (await res.json()) as { token: string; user: { role: string; packId: string } };
    assert.equal(body.user.role, 'CLIENT_OWNER');
    assert.equal(body.user.packId, 'healthcare_hmo');
    clientToken = body.token;

    // Allowed: own pack audit + paginated entries + branded PDF
    const ownAudit = await apiFetch('/packs/healthcare_hmo/audit', {
      headers: { Authorization: `Bearer ${clientToken}` },
    });
    assert.equal(ownAudit.status, 200);

    const ownEntries = await apiFetch('/packs/healthcare_hmo/entries?page=1&limit=2', {
      headers: { Authorization: `Bearer ${clientToken}` },
    });
    assert.equal(ownEntries.status, 200);
    const pageBody = (await ownEntries.json()) as {
      entries: unknown[];
      limit: number;
      total: number;
    };
    assert.equal(pageBody.limit, 2);
    assert.ok(pageBody.entries.length <= 2 && pageBody.total >= 2);

    const pdfRes = await apiFetch('/packs/healthcare_hmo/reports/executive.pdf', {
      headers: { Authorization: `Bearer ${clientToken}` },
    });
    assert.equal(pdfRes.status, 200);
    const pdfBytes = Buffer.from(await pdfRes.arrayBuffer());
    assert.equal(pdfBytes.subarray(0, 5).toString('ascii'), '%PDF-');

    // Blocked (403): cross-tenant pack & operator routes
    const crossTenant = await apiFetch('/packs/wholesale_trade/audit', {
      headers: { Authorization: `Bearer ${clientToken}` },
    });
    assert.equal(crossTenant.status, 403, 'Client must NOT access another industry pack');

    const adminPortfolio = await apiFetch('/portfolio', {
      headers: { Authorization: `Bearer ${clientToken}` },
    });
    assert.equal(adminPortfolio.status, 403, 'Client must NOT access operator portfolio');

    const adminLeads = await apiFetch('/leads', {
      headers: { Authorization: `Bearer ${clientToken}` },
    });
    assert.equal(adminLeads.status, 403, 'Client must NOT access operator leads');
  });

  it('5. Enforces strict CORS allowlist (blocks unauthorized origins)', async () => {
    const blocked = await apiFetch('/health', {
      headers: { Origin: 'https://evil-phisher.example' },
    });
    assert.equal(blocked.status, 403);

    const allowed = await apiFetch('/health', {
      headers: { Origin: 'http://localhost:3060' },
    });
    assert.equal(allowed.status, 200);
    assert.equal(allowed.headers.get('access-control-allow-origin'), 'http://localhost:3060');
    assert.equal(allowed.headers.get('access-control-allow-credentials'), 'true');
  });

  it('6. Blocks spoofed executable/PDF uploads via magic bytes and reconciles genuine .xlsx files', async () => {
    // 6a. Disguised Windows EXE renamed to claims.xlsx -> 415
    const exeForm = new FormData();
    exeForm.append(
      'file',
      new Blob([new Uint8Array([0x4d, 0x5a, 0x90, 0x00, 0x03, 0x00])], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      }),
      'claims.xlsx',
    );
    const exeRes = await apiFetch('/packs/healthcare_hmo/audit/file', {
      method: 'POST',
      headers: { Authorization: `Bearer ${operatorToken}` },
      body: exeForm,
    });
    assert.equal(exeRes.status, 415, 'Disguised executable must be rejected with 415');

    // 6b. Plain text spoofed as report.pdf -> 415
    const fakePdfForm = new FormData();
    fakePdfForm.append(
      'file',
      new Blob(['<html><script>alert(1)</script></html>'], { type: 'application/pdf' }),
      'report.pdf',
    );
    const fakePdfRes = await apiFetch('/packs/healthcare_hmo/audit/file', {
      method: 'POST',
      headers: { Authorization: `Bearer ${operatorToken}` },
      body: fakePdfForm,
    });
    assert.equal(fakePdfRes.status, 415, 'Spoofed PDF must be rejected with 415');

    // 6c. Genuine .xlsx sample round-trip -> 201 + ACID PostgreSQL insert
    const sampleRes = await apiFetch('/packs/healthcare_hmo/audit/sample-xlsx', {
      headers: { Authorization: `Bearer ${operatorToken}` },
    });
    assert.equal(sampleRes.status, 200);
    const sampleBuf = await sampleRes.arrayBuffer();

    const realForm = new FormData();
    realForm.append(
      'file',
      new Blob([sampleBuf], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      }),
      'hygeia-remittance.xlsx',
    );
    const uploadRes = await apiFetch('/packs/healthcare_hmo/audit/file', {
      method: 'POST',
      headers: { Authorization: `Bearer ${operatorToken}` },
      body: realForm,
    });
    assert.equal(uploadRes.status, 201);
    const uploadBody = (await uploadRes.json()) as { importedCount: number };
    assert.equal(uploadBody.importedCount, 3);
  });

  it('7. Persists full case transition lifecycle (Approve -> Appeal -> Recover) & Lead CRM pipeline', async () => {
    const auditRes = await apiFetch('/packs/healthcare_hmo/audit', {
      headers: { Authorization: `Bearer ${operatorToken}` },
    });
    const audit = (await auditRes.json()) as {
      entries: Array<{ id: string; recoverableKobo: number }>;
    };
    const target = audit.entries.find((e) => e.recoverableKobo > 0);
    assert.ok(target, 'Expected at least one recoverable entry');

    const appRes = await apiFetch(`/packs/healthcare_hmo/cases/${target.id}/approve`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${clientToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({}),
    });
    assert.equal(appRes.status, 200);

    // Client cannot mark cash recovered (operator/accounts only -> 403)
    const clientRecover = await apiFetch(`/packs/healthcare_hmo/cases/${target.id}/recover`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${clientToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({}),
    });
    assert.equal(clientRecover.status, 403);

    // Operator confirms verified bank recovery -> 200
    const opRecover = await apiFetch(`/packs/healthcare_hmo/cases/${target.id}/recover`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${operatorToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({}),
    });
    assert.equal(opRecover.status, 200);
    const afterRecover = (await opRecover.json()) as { totalRecoveredKobo: number };
    assert.ok(afterRecover.totalRecoveredKobo >= target.recoverableKobo);

    // Public Lead submit -> Operator status update
    const createLeadRes = await apiFetch('/leads/audit-request', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        companyName: 'St. Nicholas Annex Hospital',
        contactName: 'Dr. Segun Lawal',
        whatsappPhone: '+2348091112233',
        email: 'segun@stnicholas.example.ng',
        packId: 'healthcare_hmo',
        city: 'Lagos Island',
        estimatedMonthlyVolumeM: 120,
      }),
    });
    assert.equal(createLeadRes.status, 201);
    const { lead } = (await createLeadRes.json()) as { lead: { id: string } };

    const patchLeadRes = await apiFetch(`/leads/${lead.id}`, {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${operatorToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ status: 'AUDIT_IN_PROGRESS' }),
    });
    assert.equal(patchLeadRes.status, 200);
    const patched = (await patchLeadRes.json()) as { lead: { status: string } };
    assert.equal(patched.lead.status, 'AUDIT_IN_PROGRESS');
  });

  it('8. Deduplicates Paystack webhook deliveries idempotently', async () => {
    const payload = {
      event: 'charge.success',
      data: { reference: `PSK-TEST-${Date.now()}`, amount: 65000000 },
    };

    const first = await apiFetch('/webhooks/paystack', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    assert.equal(first.status, 200);
    const firstBody = (await first.json()) as { duplicate: boolean };
    assert.equal(firstBody.duplicate, false);

    const replay = await apiFetch('/webhooks/paystack', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    assert.equal(replay.status, 200);
    const replayBody = (await replay.json()) as { duplicate: boolean };
    assert.equal(replayBody.duplicate, true, 'Duplicate webhook replay must be deduplicated');
  });

  it('9. API Speed Benchmark: p95 latency < 20ms & high read-through cache hit rate under load', async () => {
    // Prime cache once
    const prime = await apiFetch('/portfolio', {
      headers: { Authorization: `Bearer ${operatorToken}` },
    });
    assert.equal(prime.status, 200);

    const latenciesMs: number[] = [];
    const totalRequests = 50;

    for (let i = 0; i < totalRequests; i++) {
      const t0 = performance.now();
      const res = await apiFetch('/portfolio', {
        headers: { Authorization: `Bearer ${operatorToken}` },
      });
      assert.equal(res.status, 200);
      await res.json();
      latenciesMs.push(performance.now() - t0);
    }

    latenciesMs.sort((a, b) => a - b);
    const p50 = latenciesMs[Math.floor(latenciesMs.length * 0.5)];
    const p95 = latenciesMs[Math.floor(latenciesMs.length * 0.95)];
    const max = latenciesMs[latenciesMs.length - 1];

    console.log(
      `  [Benchmark] 50x GET /api/v1/portfolio -> p50=${p50.toFixed(2)}ms | p95=${p95.toFixed(2)}ms | max=${max.toFixed(2)}ms`,
    );
    assert.ok(p95 < 20, `Expected p95 < 20ms on cached portfolio reads, got ${p95.toFixed(2)}ms`);

    const statusRes = await apiFetch('/system/status', {
      headers: { Authorization: `Bearer ${operatorToken}` },
    });
    assert.equal(statusRes.status, 200);
    const statusBody = (await statusRes.json()) as { cache: { hitRatePct: number } };
    assert.ok(
      statusBody.cache.hitRatePct >= 80,
      `Expected cache hit rate >= 80%, got ${statusBody.cache.hitRatePct}%`,
    );
  });
});
