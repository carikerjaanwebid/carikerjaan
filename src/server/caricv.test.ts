import test from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import {
  CariCvHttpError,
  DEFAULT_GROQ_MODEL,
  GROQ_MODELS_URL,
  buildCariCvSystemPrompt,
  callGroqForCariCv,
  checkUidRateLimit,
  clearGroqModelCache,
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
  const prevModel = process.env.GROQ_MODEL;
  clearGroqModelCache();
  const payload = validateCariCvAiRequest({
    action: 'generate_summary',
    targetPosition: 'Admin Gudang',
  });

  try {
    delete process.env.GROQ_MODEL;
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
      const reqBody = JSON.parse(String(init?.body || '{}')) as {
        model?: string;
        max_tokens?: number;
      };
      assert.equal(reqBody.model, DEFAULT_GROQ_MODEL);
      assert.equal(DEFAULT_GROQ_MODEL, 'openai/gpt-oss-120b');
      assert.ok((reqBody.max_tokens || 0) >= 1000);
      return new Response(
        JSON.stringify({
          model: 'openai/gpt-oss-120b',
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

    assert.equal(okResult.model, 'openai/gpt-oss-120b');
    assert.equal(okResult.result.headline, 'Staff Admin Gudang');
    assert.equal(okResult.result.missingInfoQuestions?.length, 1);
    assert.equal(okResult.usage?.totalTokens, 160);
  } finally {
    clearGroqModelCache();
    if (prevKey === undefined) {
      delete process.env.GROQ_API_KEY;
    } else {
      process.env.GROQ_API_KEY = prevKey;
    }
    if (prevModel === undefined) {
      delete process.env.GROQ_MODEL;
    } else {
      process.env.GROQ_MODEL = prevModel;
    }
  }
});

test('callGroqForCariCv discovers fallback chat models on 404 and caches working model', async () => {
  const prevKey = process.env.GROQ_API_KEY;
  const prevModel = process.env.GROQ_MODEL;
  clearGroqModelCache();
  process.env.GROQ_API_KEY = 'test-fake-key-fallback';
  process.env.GROQ_MODEL = 'llama-3.3-70b-versatile';

  const payload = validateCariCvAiRequest({
    action: 'generate_summary',
    targetPosition: 'Staff Keuangan',
  });

  const calledModels: string[] = [];
  let modelsDiscoveryCalls = 0;

  const mockFetch: typeof fetch = async (url, init) => {
    const urlStr = String(url);
    if (urlStr === GROQ_MODELS_URL) {
      modelsDiscoveryCalls += 1;
      return new Response(
        JSON.stringify({
          data: [
            { id: 'whisper-large-v3', active: true },
            { id: 'meta-llama/llama-guard-4-12b', active: true },
            { id: 'openai/gpt-oss-20b', active: true },
            { id: 'openai/gpt-oss-120b', active: true },
          ],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const reqBody = JSON.parse(String(init?.body || '{}')) as { model?: string };
    const requestedModel = String(reqBody.model || '');
    calledModels.push(requestedModel);

    if (requestedModel === 'llama-3.3-70b-versatile') {
      return new Response(
        JSON.stringify({
          error: {
            code: 'model_not_found',
            message:
              'The model `llama-3.3-70b-versatile` does not exist or you do not have access to it.',
          },
        }),
        { status: 404, headers: { 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({
        model: requestedModel,
        choices: [
          {
            message: {
              content: JSON.stringify({
                headline: 'Staff Keuangan',
                summary: 'Berpengalaman menyusun pembukuan harian dan rekonsiliasi bank.',
              }),
            },
          },
        ],
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  };

  try {
    const first = await callGroqForCariCv(payload, mockFetch);
    assert.equal(first.model, 'openai/gpt-oss-120b');
    assert.equal(modelsDiscoveryCalls, 1);
    assert.deepEqual(calledModels, ['llama-3.3-70b-versatile', 'openai/gpt-oss-120b']);

    // Second call uses cached resolved model directly without hitting retired model again.
    const second = await callGroqForCariCv(payload, mockFetch);
    assert.equal(second.model, 'openai/gpt-oss-120b');
    assert.equal(modelsDiscoveryCalls, 1);
    assert.deepEqual(calledModels, [
      'llama-3.3-70b-versatile',
      'openai/gpt-oss-120b',
      'openai/gpt-oss-120b',
    ]);
  } finally {
    clearGroqModelCache();
    if (prevKey === undefined) {
      delete process.env.GROQ_API_KEY;
    } else {
      process.env.GROQ_API_KEY = prevKey;
    }
    if (prevModel === undefined) {
      delete process.env.GROQ_MODEL;
    } else {
      process.env.GROQ_MODEL = prevModel;
    }
  }
});

test('callGroqForCariCv retries once without response_format when model rejects json_object', async () => {
  const prevKey = process.env.GROQ_API_KEY;
  const prevModel = process.env.GROQ_MODEL;
  clearGroqModelCache();
  process.env.GROQ_API_KEY = 'test-fake-key-json-retry';
  delete process.env.GROQ_MODEL;

  const payload = validateCariCvAiRequest({
    action: 'generate_summary',
    targetPosition: 'Kasir',
  });

  const responseFormatFlags: boolean[] = [];
  const mockFetch: typeof fetch = async (_url, init) => {
    const reqBody = JSON.parse(String(init?.body || '{}')) as { response_format?: unknown };
    const hasResponseFormat = Boolean(reqBody.response_format);
    responseFormatFlags.push(hasResponseFormat);

    if (hasResponseFormat) {
      return new Response(
        JSON.stringify({
          error: {
            message: 'response_format json_object is not supported by this model.',
          },
        }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({
        model: 'openai/gpt-oss-120b',
        choices: [
          {
            message: {
              content: '```json\n{"headline":"Kasir","summary":"Ramah dan teliti dalam transaksi."}\n```',
            },
          },
        ],
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  };

  try {
    const res = await callGroqForCariCv(payload, mockFetch);
    assert.deepEqual(responseFormatFlags, [true, false]);
    assert.equal(res.result.headline, 'Kasir');
  } finally {
    clearGroqModelCache();
    if (prevKey === undefined) {
      delete process.env.GROQ_API_KEY;
    } else {
      process.env.GROQ_API_KEY = prevKey;
    }
    if (prevModel === undefined) {
      delete process.env.GROQ_MODEL;
    } else {
      process.env.GROQ_MODEL = prevModel;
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
