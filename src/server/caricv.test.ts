import test from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import {
  CariCvHttpError,
  buildCariCvSystemPrompt,
  callGroqForCariCv,
  checkUidRateLimit,
  extractJsonObject,
  registerCariCvRoutes,
  sanitizeAiResult,
  validateCariCvAiRequest,
} from './caricv.ts';

test('validateCariCvAiRequest validates actions, payload size, and required fields', () => {
  const valid = validateCariCvAiRequest({
    action: 'generate_summary',
    targetPosition: 'Staff Administrasi',
    cv: {
      personal: { fullName: 'Budi Santoso' },
      skills: ['Microsoft Excel', 'Administrasi'],
    },
  });
  assert.equal(valid.action, 'generate_summary');
  assert.equal(valid.targetPosition, 'Staff Administrasi');

  assert.throws(
    () => validateCariCvAiRequest({ action: 'unknown_action' }),
    (err: unknown) => err instanceof CariCvHttpError && err.status === 400
  );

  assert.throws(
    () => validateCariCvAiRequest({ action: 'fix_grammar', inputText: '   ' }),
    (err: unknown) => err instanceof CariCvHttpError && err.code === 'MISSING_TEXT'
  );

  assert.throws(
    () => validateCariCvAiRequest({ action: 'tailor_to_job', jobDescription: '' }),
    (err: unknown) => err instanceof CariCvHttpError && err.code === 'MISSING_JOB_DESC'
  );

  assert.throws(
    () =>
      validateCariCvAiRequest({
        action: 'generate_summary',
        extraNotes: 'a'.repeat(30_000),
      }),
    (err: unknown) => err instanceof CariCvHttpError && err.status === 413
  );
});

test('buildCariCvSystemPrompt enforces Indonesian default and no-fabrication rule', () => {
  const prompt = buildCariCvSystemPrompt();
  assert.ok(prompt.includes('Bahasa Indonesia'));
  assert.ok(prompt.includes('DILARANG KERAS mengarang'));
  assert.ok(prompt.includes('missingInfoQuestions'));
});

test('extractJsonObject and sanitizeAiResult handle fenced JSON and clamp bounds', () => {
  const parsed = extractJsonObject(
    '```json\n{"readinessScore": 140, "summary": " Ringkasan rapi ", "skills": ["Excel", ""]}\n```'
  );
  const clean = sanitizeAiResult(parsed);
  assert.equal(clean.readinessScore, 100);
  assert.equal(clean.summary, 'Ringkasan rapi');
  assert.deepEqual(clean.skills, ['Excel']);
});

test('checkUidRateLimit blocks requests after threshold', () => {
  const uid = `test_uid_${Date.now()}`;
  assert.equal(checkUidRateLimit(uid, 2, 60_000), true);
  assert.equal(checkUidRateLimit(uid, 2, 60_000), true);
  assert.equal(checkUidRateLimit(uid, 2, 60_000), false);
});

test('callGroqForCariCv handles missing key, 429 rate limit, 401 auth error, timeout, and success', async () => {
  const prevKey = process.env.GROQ_API_KEY;
  const payload = validateCariCvAiRequest({
    action: 'generate_summary',
    targetPosition: 'Admin Gudang',
  });

  try {
    delete process.env.GROQ_API_KEY;
    await assert.rejects(
      () => callGroqForCariCv(payload),
      (err: unknown) =>
        err instanceof CariCvHttpError && err.status === 503 && err.code === 'GROQ_NOT_CONFIGURED'
    );

    process.env.GROQ_API_KEY = 'test-fake-key-never-used-real';

    await assert.rejects(
      () =>
        callGroqForCariCv(payload, async () =>
          new Response(JSON.stringify({ error: { message: 'Rate limit exceeded' } }), { status: 429 })
        ),
      (err: unknown) =>
        err instanceof CariCvHttpError && err.status === 429 && err.code === 'GROQ_RATE_LIMIT'
    );

    await assert.rejects(
      () =>
        callGroqForCariCv(payload, async () =>
          new Response(JSON.stringify({ error: { message: 'Invalid API key' } }), { status: 401 })
        ),
      (err: unknown) =>
        err instanceof CariCvHttpError && err.status === 502 && err.code === 'GROQ_AUTH_ERROR'
    );

    await assert.rejects(
      () =>
        callGroqForCariCv(payload, async () => {
          const timeoutErr = new Error('The operation was aborted due to timeout');
          timeoutErr.name = 'TimeoutError';
          throw timeoutErr;
        }),
      (err: unknown) =>
        err instanceof CariCvHttpError && err.status === 504 && err.code === 'GROQ_TIMEOUT'
    );

    const okResult = await callGroqForCariCv(payload, async (_url, init) => {
      const authHeader = (init?.headers as Record<string, string>)?.Authorization || '';
      assert.equal(authHeader, 'Bearer test-fake-key-never-used-real');
      return new Response(
        JSON.stringify({
          model: 'llama-3.3-70b-versatile',
          choices: [
            {
              message: {
                content: JSON.stringify({
                  headline: 'Staff Admin Gudang',
                  summary: 'Terbiasa mengelola pencatatan stok dan pelaporan inventaris.',
                  missingInfoQuestions: ['Berapa lama pengalaman Anda di bidang gudang?'],
                }),
              },
            },
          ],
          usage: { prompt_tokens: 100, completion_tokens: 60, total_tokens: 160 },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    });

    assert.equal(okResult.model, 'llama-3.3-70b-versatile');
    assert.equal(okResult.result.headline, 'Staff Admin Gudang');
    assert.equal(okResult.result.missingInfoQuestions?.length, 1);
    assert.equal(okResult.usage?.totalTokens, 160);
  } finally {
    if (prevKey === undefined) {
      delete process.env.GROQ_API_KEY;
    } else {
      process.env.GROQ_API_KEY = prevKey;
    }
  }
});

test('CariCV Express endpoints reject unauthenticated requests with 401', async () => {
  const app = express();
  app.use(express.json());
  registerCariCvRoutes(app, () => (_req, _res, next) => next());

  const server = app.listen(0);
  const addr = server.address();
  const port = typeof addr === 'object' && addr ? addr.port : 0;
  try {
    const statusRes = await fetch(`http://127.0.0.1:${port}/api/caricv/status`);
    assert.equal(statusRes.status, 401);

    const aiRes = await fetch(`http://127.0.0.1:${port}/api/caricv/ai`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'generate_summary' }),
    });
    assert.equal(aiRes.status, 401);
  } finally {
    server.close();
  }
});
