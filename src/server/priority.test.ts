import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import {
  PRIORITY_BASE_AMOUNT,
  evaluateForcePayVerification,
  validateJobSeekerEligibility,
} from './priority.ts';
import type { ForcePayCheckInvoiceResult } from './forcepay.ts';
import { createServerApp } from '../../server.ts';
import {
  isPrioritySubscriptionActive,
  validateJobSeekerPriorityEligibility,
} from '../utils/format.ts';

function buildCompleteJobSeekerDoc(): Record<string, unknown> {
  return {
    fullName: 'Budi Santoso',
    birthPlace: 'Indramayu',
    birthDate: '1999-05-15',
    gender: 'Laki-laki',
    education: 'S1 / D4',
    address: 'Jl. Jenderal Sudirman No. 12, Indramayu',
    whatsapp: '081234567890',
    photoUrl: 'https://res.cloudinary.com/gxpm0ac4/image/upload/v1/sample.jpg',
  };
}

function buildCheckResult(
  overrides: Partial<ForcePayCheckInvoiceResult> = {}
): ForcePayCheckInvoiceResult {
  return {
    success: true,
    paid: true,
    isWaitingPayment: false,
    terminal: true,
    cancelled: false,
    status: 'OK',
    statusLabel: 'Pembayaran Berhasil',
    invoiceId: 'FP-TEST-001',
    amount: PRIORITY_BASE_AMOUNT,
    totalAmount: 12745,
    uniqueCode: 45,
    fee: 0,
    feePct: 0,
    feeMode: 'merchant',
    netAmount: 12700,
    creditedAmount: 12700,
    paidAt: '2026-12-11T10:00:00Z',
    sandbox: false,
    ...overrides,
  };
}

test('validateJobSeekerEligibility enforces auth/role/blocked/profile completeness rules', () => {
  const ref = new Date('2026-12-11T00:00:00Z');

  assert.equal(validateJobSeekerEligibility(null, null, ref).code, 'NOT_JOB_SEEKER');

  assert.equal(
    validateJobSeekerEligibility(
      { role: 'job_seeker', status: 'blocked', profileCompleted: true },
      buildCompleteJobSeekerDoc(),
      ref
    ).code,
    'ACCOUNT_BLOCKED'
  );

  assert.equal(
    validateJobSeekerEligibility(
      { role: 'employer', status: 'active', profileCompleted: true },
      null,
      ref
    ).code,
    'NOT_JOB_SEEKER'
  );

  assert.equal(
    validateJobSeekerEligibility(
      { role: 'admin', status: 'active', profileCompleted: true },
      null,
      ref
    ).code,
    'NOT_JOB_SEEKER'
  );

  const incomplete = validateJobSeekerEligibility(
    { role: 'job_seeker', status: 'active', profileCompleted: false },
    {
      fullName: 'A',
      birthPlace: '',
      birthDate: '2020-01-01', // underage (< 15)
      gender: '',
      education: '',
      address: 'Jl',
      whatsapp: '0812', // invalid short WA
      photoUrl: '',
    },
    ref
  );
  assert.equal(incomplete.eligible, false);
  assert.equal(incomplete.code, 'PROFILE_INCOMPLETE');
  assert.equal(incomplete.missingFields.length, 8);

  const missingFlag = validateJobSeekerEligibility(
    { role: 'job_seeker', status: 'active', profileCompleted: false },
    buildCompleteJobSeekerDoc(),
    ref
  );
  assert.equal(missingFlag.eligible, false);
  assert.equal(missingFlag.code, 'PROFILE_INCOMPLETE');

  const ok = validateJobSeekerEligibility(
    { role: 'job_seeker', status: 'active', profileCompleted: true },
    buildCompleteJobSeekerDoc(),
    ref
  );
  assert.equal(ok.eligible, true);
  assert.equal(ok.code, 'OK');
  assert.equal(ok.missingFields.length, 0);
});

test('evaluateForcePayVerification only activates on real paid OK non-sandbox matching amounts', () => {
  const realPaid = evaluateForcePayVerification(
    buildCheckResult(),
    'FP-TEST-001',
    12745
  );
  assert.equal(realPaid.action, 'ACTIVATE');

  // Rejects sandbox even if paid === true
  const sandboxPaid = evaluateForcePayVerification(
    buildCheckResult({ sandbox: true, status: 'OK', paid: true }),
    'FP-TEST-001',
    12745
  );
  assert.equal(sandboxPaid.action, 'REJECT_SANDBOX');

  const simulatedStatus = evaluateForcePayVerification(
    buildCheckResult({ status: 'SIMULATED_PAID', sandbox: false, paid: true }),
    'FP-TEST-001',
    12745
  );
  assert.equal(simulatedStatus.action, 'REJECT_SANDBOX');

  // Rejects WP / EXP / CANCELLED
  assert.equal(
    evaluateForcePayVerification(
      buildCheckResult({ status: 'WP', paid: false, isWaitingPayment: true }),
      'FP-TEST-001',
      12745
    ).action,
    'WAITING'
  );
  assert.equal(
    evaluateForcePayVerification(
      buildCheckResult({ status: 'EXP', paid: false }),
      'FP-TEST-001',
      12745
    ).action,
    'EXPIRED'
  );
  assert.equal(
    evaluateForcePayVerification(
      buildCheckResult({ status: 'CANCELLED', paid: false, cancelled: true }),
      'FP-TEST-001',
      12745
    ).action,
    'CANCELLED'
  );

  // Rejects ID and nominal mismatches
  assert.equal(
    evaluateForcePayVerification(
      buildCheckResult({ invoiceId: 'FP-OTHER-999' }),
      'FP-TEST-001',
      12745
    ).action,
    'REJECT_INVALID'
  );
  assert.equal(
    evaluateForcePayVerification(
      buildCheckResult({ amount: 5000 }),
      'FP-TEST-001',
      12745
    ).action,
    'REJECT_INVALID'
  );
  assert.equal(
    evaluateForcePayVerification(
      buildCheckResult({ totalAmount: 99999 }),
      'FP-TEST-001',
      12745
    ).action,
    'REJECT_INVALID'
  );
});

test('client Priority helpers mirror eligibility and active subscription expiry checks', () => {
  const ref = new Date('2026-12-11T00:00:00Z');
  assert.equal(validateJobSeekerPriorityEligibility(null, null, ref).code, 'NOT_JOB_SEEKER');

  assert.equal(
    validateJobSeekerPriorityEligibility(
      { role: 'employer', status: 'active', profileCompleted: true },
      null,
      ref
    ).code,
    'NOT_JOB_SEEKER'
  );

  assert.equal(
    validateJobSeekerPriorityEligibility(
      { role: 'job_seeker', status: 'active', profileCompleted: true },
      {
        uid: 'u2',
        fullName: 'Siti Aminah',
        birthPlace: 'Indramayu',
        birthDate: '2000-02-10',
        gender: 'Perempuan',
        education: 'S1 / D4',
        address: 'Jl. Raya Indramayu No. 1',
        whatsapp: '081234567890',
        photoUrl: 'https://res.cloudinary.com/gxpm0ac4/image/upload/v1/avatar.jpg',
        completeness: 70,
        createdAt: '',
        updatedAt: '',
      },
      ref
    ).eligible,
    true
  );

  assert.equal(isPrioritySubscriptionActive(null, ref), false);
  assert.equal(
    isPrioritySubscriptionActive(
      {
        status: 'active',
        endDate: '2027-03-01T00:00:00.000Z',
      },
      ref
    ),
    true
  );
  assert.equal(
    isPrioritySubscriptionActive(
      {
        status: 'active',
        endDate: '2026-11-01T00:00:00.000Z',
      },
      ref
    ),
    false
  );
});

test('Priority HTTP endpoints reject unauthenticated callers with 401', async () => {
  const prevEnv = process.env.NODE_ENV;
  const prevVercel = process.env.VERCEL;
  process.env.NODE_ENV = 'production';
  process.env.VERCEL = '1';

  try {
    const app = await createServerApp();
    const server = http.createServer(app);
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
    try {
      const addr = server.address() as { port: number };
      const base = `http://127.0.0.1:${addr.port}`;

      const routes: Array<{ method: 'GET' | 'POST'; path: string }> = [
        { method: 'GET', path: '/api/priority/status' },
        { method: 'POST', path: '/api/priority/invoice/create' },
        { method: 'POST', path: '/api/priority/invoice/check' },
        { method: 'POST', path: '/api/priority/invoice/cancel' },
        { method: 'GET', path: '/api/priority/admin/balance' },
      ];

      for (const route of routes) {
        const res = await fetch(`${base}${route.path}`, {
          method: route.method,
          headers: {
            'Content-Type': 'application/json',
            Connection: 'close',
          },
          body: route.method === 'POST' ? JSON.stringify({ invoiceId: 'FP-123' }) : undefined,
        });
        assert.equal(
          res.status,
          401,
          `${route.method} ${route.path} expected 401 without Bearer token, got ${res.status}`
        );
      }
    } finally {
      server.closeAllConnections?.();
      await new Promise<void>((resolve) => server.close(() => resolve()));
    }
  } finally {
    process.env.NODE_ENV = prevEnv;
    process.env.VERCEL = prevVercel;
  }
});
