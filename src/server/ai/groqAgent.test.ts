import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import {
  AdminFirestoreExecutor,
  decodeFirestoreValue,
  decodeRestDocument,
  encodeFirestoreValue,
  type BatchWriteSpec,
  type FirestoreWriteData,
  type ListOptions,
} from './firestoreExecutor.ts';
import {
  GROQ_TOOL_DEFINITIONS,
  executeAgentTool,
} from './tools.ts';
import {
  fetchLiveGroqModels,
  runCarikerjaanAiAgent,
  type AgentStreamEvent,
} from './groqAgent.ts';
import { createServerApp } from '../../../server.ts';

class InMemoryAdminDb extends AdminFirestoreExecutor {
  store = new Map<string, Map<string, Record<string, unknown>>>();

  constructor(seed?: Record<string, Record<string, Record<string, unknown>>>) {
    super('mock-id-token');
    if (seed) {
      for (const [col, docs] of Object.entries(seed)) {
        const m = new Map<string, Record<string, unknown>>();
        for (const [id, data] of Object.entries(docs)) {
          m.set(id, { ...data, id });
        }
        this.store.set(col, m);
      }
    }
  }

  private colMap(collection: string): Map<string, Record<string, unknown>> {
    let m = this.store.get(collection);
    if (!m) {
      m = new Map();
      this.store.set(collection, m);
    }
    return m;
  }

  override async getDoc(collection: string, docId: string): Promise<Record<string, unknown> | null> {
    const doc = this.colMap(collection).get(docId);
    return doc ? { ...doc } : null;
  }

  override async listDocs(collection: string, options: ListOptions = {}): Promise<Array<Record<string, unknown>>> {
    let items = Array.from(this.colMap(collection).values()).map((d) => ({ ...d }));
    for (const f of options.filters || []) {
      items = items.filter((doc) => {
        const val = doc[f.field];
        if (f.op === 'EQUAL') return val === f.value;
        if (f.op === 'NOT_EQUAL') return val !== f.value;
        if (f.op === 'GREATER_THAN_OR_EQUAL') return String(val ?? '') >= String(f.value ?? '');
        if (f.op === 'LESS_THAN_OR_EQUAL') return String(val ?? '') <= String(f.value ?? '');
        return true;
      });
    }
    if (options.orderBy) {
      const { field, direction } = options.orderBy;
      items.sort((a, b) => {
        const av = String(a[field] ?? '');
        const bv = String(b[field] ?? '');
        return direction === 'DESCENDING' ? bv.localeCompare(av) : av.localeCompare(bv);
      });
    }
    return items.slice(0, options.limit || 200);
  }

  override async commitBatch(writes: BatchWriteSpec[]): Promise<void> {
    for (const w of writes) {
      const m = this.colMap(w.collection);
      if (w.type === 'delete') {
        m.delete(w.docId);
      } else if (w.type === 'update') {
        const existing = m.get(w.docId);
        if (!existing) throw new Error(`Document ${w.collection}/${w.docId} not found`);
        m.set(w.docId, {
          ...existing,
          ...this.normalizeWriteData(w.data || {}),
          id: w.docId,
        });
      } else {
        m.set(w.docId, {
          ...this.normalizeWriteData(w.data || {}),
          id: w.docId,
        });
      }
    }
  }

  private normalizeWriteData(data: FirestoreWriteData): Record<string, unknown> {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(data)) {
      out[k] = typeof v === 'symbol' ? new Date().toISOString() : v;
    }
    return out;
  }
}

test('GROQ_TOOL_DEFINITIONS contains all 42 required autonomous admin tools without duplicates', () => {
  const expectedTools = [
    // Lowongan (10)
    'getJobs', 'getJobById', 'createJob', 'updateJob', 'deleteJob',
    'publishJob', 'unpublishJob', 'getPendingJobs', 'searchJobs', 'getExpiredJobs',
    // Artikel (6)
    'createArticle', 'updateArticle', 'deleteArticle', 'publishArticle', 'getArticles', 'getArticleById',
    // Perusahaan (6)
    'getCompanies', 'getCompanyById', 'createCompany', 'updateCompany', 'verifyCompany', 'searchCompanies',
    // Kategori (4)
    'getCategories', 'createCategory', 'updateCategory', 'deleteCategory',
    // Pelamar (4)
    'getApplicants', 'getApplicantById', 'searchApplicants', 'getApplicationStatistics',
    // Dashboard & Analitik (4)
    'getDashboardStatistics', 'getJobStatistics', 'getCompanyStatistics', 'getWebsiteActivity',
    // SEO (3)
    'generateSEO', 'updateSEO', 'analyzeContentSEO',
    // Sistem Admin & Pengumuman (5)
    'getAdminActivityLogs', 'createAnnouncement', 'getAnnouncements', 'updateAnnouncement', 'deleteAnnouncement',
  ];

  const actualNames = GROQ_TOOL_DEFINITIONS.map((t) => t.function.name);
  assert.equal(actualNames.length, 42);
  assert.equal(new Set(actualNames).size, 42);
  for (const name of expectedTools) {
    assert.ok(actualNames.includes(name), `Missing required tool definition: ${name}`);
  }
});

test('Firestore REST encoder and decoder round-trip nested maps, arrays, numbers, booleans, and null', () => {
  const original = {
    title: 'Staff Admin Indramayu',
    salaryMin: 3500000,
    rating: 4.5,
    verified: true,
    note: null,
    skills: ['Excel', 'Administrasi'],
    meta: { city: 'Indramayu', headcount: 2 },
  };
  const encoded = encodeFirestoreValue(original);
  const decoded = decodeFirestoreValue(encoded);
  assert.deepEqual(decoded, original);

  const restDoc = decodeRestDocument({
    name: 'projects/test/databases/(default)/documents/jobs/job_123',
    fields: encoded.mapValue?.fields,
  });
  assert.equal(restDoc.id, 'job_123');
  assert.equal(restDoc.title, 'Staff Admin Indramayu');
  assert.equal(restDoc.salaryMin, 3500000);
});

test('createJob and publishJob enforce anti-hallucination and deadline guards', async () => {
  const db = new InMemoryAdminDb();
  const ctx = { adminUid: 'admin_1', adminEmail: 'carikerjaan.web.id@gmail.com', db };

  // Requesting approved without WhatsApp or linked company must downgrade to draft with warning
  const draftResult = await executeAgentTool(
    'createJob',
    {
      title: 'Staff Administrasi Gudang',
      position: 'Staff Administrasi',
      companyName: 'PT Sejahtera Mandiri',
      category: 'Administrasi & Perkantoran',
      description: 'Mengelola pencatatan keluar masuk barang di gudang Indramayu.',
      requirements: 'Minimal lulusan SMA/SMK dan teliti.',
      province: 'Jawa Barat',
      city: 'Indramayu',
      status: 'approved',
    },
    ctx
  );

  assert.equal(draftResult.ok, true);
  const createdJob = (draftResult.data as { job: Record<string, unknown>; verificationWarning: string | null }).job;
  assert.equal(createdJob.status, 'draft');
  assert.ok((draftResult.data as { verificationWarning: string | null }).verificationWarning);

  // Attempting to publish that job with placeholder 00000000 WhatsApp must fail
  const blockedPublish = await executeAgentTool('publishJob', { jobId: String(createdJob.id) }, ctx);
  assert.equal(blockedPublish.ok, false);
  assert.ok(blockedPublish.error?.includes('WhatsApp'));

  // Updating with valid WhatsApp and future deadline enables publication
  const futureDate = new Date(Date.now() + 20 * 86400000).toISOString().slice(0, 10);
  await executeAgentTool(
    'updateJob',
    { jobId: String(createdJob.id), whatsappNumber: '081234567890', deadline: futureDate },
    ctx
  );

  const published = await executeAgentTool('publishJob', { jobId: String(createdJob.id) }, ctx);
  assert.equal(published.ok, true);
  const verifiedDoc = await db.getDoc('jobs', String(createdJob.id));
  assert.equal(verifiedDoc?.status, 'approved');
});

test('Destructive tools require explicit confirmation before deleting from database', async () => {
  const db = new InMemoryAdminDb({
    jobs: {
      job_del_1: {
        title: 'Kasir Minimarket',
        companyName: 'Toko Berkah',
        status: 'draft',
      },
    },
    articles: {
      art_del_1: {
        title: 'Tips Interview Kerja',
        status: 'draft',
      },
    },
    announcements: {
      ann_del_1: {
        title: 'Pemeliharaan Sistem',
        status: 'draft',
      },
    },
    categories: {
      cat_del_1: {
        name: 'Kategori Uji',
        slug: 'kategori-uji',
      },
    },
  });

  // 1. Unconfirmed call blocks deletion and returns requiresConfirmation payload
  const unconfirmed = await executeAgentTool(
    'deleteJob',
    { jobId: 'job_del_1' },
    { adminUid: 'admin_1', adminEmail: 'carikerjaan.web.id@gmail.com', db }
  );
  assert.equal(unconfirmed.ok, false);
  assert.ok(unconfirmed.requiresConfirmation);
  assert.equal(unconfirmed.requiresConfirmation?.targetId, 'job_del_1');
  assert.ok(await db.getDoc('jobs', 'job_del_1'), 'Job must still exist before confirmation');

  // 2. Confirmed call executes deletion cleanly and writes admin audit log
  const confirmed = await executeAgentTool(
    'deleteJob',
    { jobId: 'job_del_1' },
    {
      adminUid: 'admin_1',
      adminEmail: 'carikerjaan.web.id@gmail.com',
      db,
      confirmedDeleteTargets: new Set(['deleteJob:job_del_1']),
    }
  );
  assert.equal(confirmed.ok, true);
  assert.equal(await db.getDoc('jobs', 'job_del_1'), null);

  const adminLogs = await db.listDocs('adminLogs');
  assert.equal(adminLogs.length, 1);
  assert.equal(adminLogs[0].action, 'AI_HAPUS_LOKER');
});

test('generateSEO and analyzeContentSEO produce deterministic SEO metadata and score', async () => {
  const db = new InMemoryAdminDb();
  const ctx = { adminUid: 'admin_1', adminEmail: 'carikerjaan.web.id@gmail.com', db };

  const gen = await executeAgentTool(
    'generateSEO',
    {
      type: 'job',
      title: 'Operator Produksi Indramayu',
      summaryOrDescription: 'Lowongan operator produksi terbaru di Indramayu Jawa Barat untuk lulusan SMA/SMK.',
      city: 'Indramayu',
      category: 'Manufaktur & Produksi',
    },
    ctx
  );
  assert.equal(gen.ok, true);
  const seoData = gen.data as Record<string, unknown>;
  assert.ok(String(seoData.slug).includes('operator-produksi-indramayu'));
  assert.ok(String(seoData.metaTitle).includes('CariKerjaan.web.id'));
  assert.ok(String(seoData.metaDescription).length <= 165);

  const analysis = await executeAgentTool(
    'analyzeContentSEO',
    {
      title: 'Panduan Lengkap Cara Membuat CV ATS Friendly Untuk Lulusan Baru Tahun Ini',
      content:
        '<h2>Struktur CV ATS Friendly</h2><p>' +
        'Membuat CV ATS friendly membantu lamaran kerja lolos seleksi awal HRD perusahaan Indonesia. '.repeat(22) +
        '</p>',
      metaTitle: 'Panduan Cara Membuat CV ATS Friendly — CariKerjaan.web.id',
      metaDescription:
        'Pelajari langkah membuat CV ATS friendly agar mudah dibaca sistem rekrutmen dan menarik perhatian HRD perusahaan.',
      targetKeyword: 'CV ATS',
    },
    ctx
  );
  assert.equal(analysis.ok, true);
  const report = analysis.data as {
    score: number;
    grade: string;
    metrics: { wordCount: number; hasH2: boolean };
  };
  assert.ok(report.score >= 70);
  assert.ok(report.metrics.wordCount > 150);
  assert.equal(report.metrics.hasH2, true);
  assert.ok(['Sangat Baik', 'Baik'].includes(report.grade));
});

test('runCarikerjaanAiAgent reports error cleanly when GROQ_API_KEY is missing', async () => {
  const prevKey = process.env.GROQ_API_KEY;
  delete process.env.GROQ_API_KEY;
  try {
    const events: AgentStreamEvent[] = [];
    await runCarikerjaanAiAgent({
      adminUid: 'admin_1',
      adminEmail: 'carikerjaan.web.id@gmail.com',
      prompt: 'Tampilkan statistik website hari ini',
      history: [],
      onEvent: (ev) => events.push(ev),
    });
    assert.ok(events.some((e) => e.type === 'error' && e.message.includes('GROQ_API_KEY')));
  } finally {
    if (prevKey !== undefined) process.env.GROQ_API_KEY = prevKey;
  }
});

test('runCarikerjaanAiAgent executes multi-step Groq tool loop and emits live stream events', async () => {
  const prevKey = process.env.GROQ_API_KEY;
  process.env.GROQ_API_KEY = 'gsk_unit_test_placeholder_key';

  let groqCallCount = 0;
  const capturedPayloads: Array<Record<string, unknown>> = [];

  const mockFetch: typeof fetch = async (_input, init) => {
    groqCallCount += 1;
    const body = JSON.parse(String(init?.body || '{}')) as Record<string, unknown>;
    capturedPayloads.push(body);

    if (groqCallCount === 1) {
      return new Response(
        JSON.stringify({
          choices: [
            {
              message: {
                role: 'assistant',
                content: null,
                tool_calls: [
                  {
                    id: 'call_stats_1',
                    type: 'function',
                    function: {
                      name: 'getDashboardStatistics',
                      arguments: '{}',
                    },
                  },
                ],
              },
            },
          ],
          usage: { total_tokens: 120 },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({
        choices: [
          {
            message: {
              role: 'assistant',
              content: 'Statistik saat ini: 15 lowongan aktif dan 2 lowongan menunggu moderasi.',
            },
          },
        ],
        usage: { total_tokens: 80 },
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  };

  try {
    const events: AgentStreamEvent[] = [];
    await runCarikerjaanAiAgent({
      adminUid: 'admin_1',
      adminEmail: 'carikerjaan.web.id@gmail.com',
      prompt: 'Cek ringkasan statistik hari ini.',
      history: [{ role: 'user', content: 'Halo AI' }],
      fetchImpl: mockFetch,
      toolExecutorOverride: async (toolName) => ({
        ok: true,
        toolName,
        data: { jobs: { approved: 15, pending: 2 } },
      }),
      onEvent: (ev) => events.push(ev),
    });

    assert.equal(groqCallCount, 2);
    assert.ok(Array.isArray(capturedPayloads[0].tools), 'First Groq request must attach tool definitions');
    assert.ok(events.some((e) => e.type === 'tool_start' && e.toolName === 'getDashboardStatistics'));
    assert.ok(events.some((e) => e.type === 'tool_result' && e.ok === true));

    const finalMsg = events.find((e) => e.type === 'assistant_message');
    assert.ok(finalMsg && finalMsg.type === 'assistant_message');
    assert.equal(finalMsg.tokensUsed, 200);
    assert.deepEqual(finalMsg.toolsUsed, ['getDashboardStatistics']);
  } finally {
    if (prevKey === undefined) delete process.env.GROQ_API_KEY;
    else process.env.GROQ_API_KEY = prevKey;
  }
});

test('fetchLiveGroqModels filters non-chat models and ranks accessible chat models', async () => {
  const mockFetch: typeof fetch = async () =>
    new Response(
      JSON.stringify({
        data: [
          { id: 'whisper-large-v3', active: true, owned_by: 'OpenAI' },
          { id: 'playai-tts', active: true, owned_by: 'PlayAI' },
          { id: 'meta-llama/llama-guard-4-12b', active: true, owned_by: 'Meta' },
          { id: 'llama-3.1-8b-instant', active: true, owned_by: 'Meta', context_window: 131072 },
          { id: 'meta-llama/llama-4-scout-17b-16e-instruct', active: true, owned_by: 'Meta', context_window: 131072 },
          { id: 'inactive-model', active: false, owned_by: 'Test' },
        ],
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );

  const models = await fetchLiveGroqModels('gsk_test_key', mockFetch);
  const ids = models.map((m) => m.id);
  assert.deepEqual(ids, [
    'meta-llama/llama-4-scout-17b-16e-instruct',
    'llama-3.1-8b-instant',
  ]);
  assert.equal(models[0].liveVerified, true);
  assert.equal(models[0].recommended, true);
});

test('runCarikerjaanAiAgent automatically switches to an accessible Groq model when primary model returns 404 access error', async () => {
  const prevKey = process.env.GROQ_API_KEY;
  process.env.GROQ_API_KEY = 'gsk_unit_test_fallback_key';

  const modelsTried: string[] = [];
  const mockFetch: typeof fetch = async (input, init) => {
    const url = String(input);
    if (url.endsWith('/models')) {
      return new Response(
        JSON.stringify({
          data: [
            { id: 'llama-3.1-8b-instant', active: true, owned_by: 'Meta' },
            { id: 'meta-llama/llama-4-scout-17b-16e-instruct', active: true, owned_by: 'Meta' },
          ],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const body = JSON.parse(String(init?.body || '{}')) as { model?: string };
    modelsTried.push(String(body.model || ''));

    if (body.model === 'llama-3.3-70b-versatile') {
      return new Response(
        JSON.stringify({
          error: {
            message: 'The model `llama-3.3-70b-versatile` does not exist or you do not have access to it.',
            type: 'invalid_request_error',
            code: 'model_not_found',
          },
        }),
        { status: 404, headers: { 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({
        choices: [
          {
            message: {
              role: 'assistant',
              content: 'Berhasil dijalankan menggunakan model alternatif yang tersedia.',
            },
          },
        ],
        usage: { total_tokens: 55 },
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  };

  try {
    const events: AgentStreamEvent[] = [];
    await runCarikerjaanAiAgent({
      adminUid: 'admin_1',
      adminEmail: 'carikerjaan.web.id@gmail.com',
      prompt: 'Halo, cek status.',
      history: [],
      fetchImpl: mockFetch,
      onEvent: (ev) => events.push(ev),
    });

    assert.deepEqual(modelsTried, [
      'llama-3.3-70b-versatile',
      'meta-llama/llama-4-scout-17b-16e-instruct',
    ]);
    const finalMsg = events.find((e) => e.type === 'assistant_message');
    assert.ok(finalMsg && finalMsg.type === 'assistant_message');
    assert.equal(finalMsg.model, 'meta-llama/llama-4-scout-17b-16e-instruct');
    assert.equal(finalMsg.tokensUsed, 55);
  } finally {
    if (prevKey === undefined) delete process.env.GROQ_API_KEY;
    else process.env.GROQ_API_KEY = prevKey;
  }
});

test('/api/admin/ai/* endpoints enforce strict 401 authentication guard', async () => {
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

      const getModels = await fetch(`${base}/api/admin/ai/models`, {
        headers: { Connection: 'close' },
      });
      assert.equal(getModels.status, 401);

      for (const postPath of ['/api/admin/ai/test', '/api/admin/ai/chat', '/api/admin/ai/confirm']) {
        const res = await fetch(`${base}${postPath}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Connection: 'close' },
          body: JSON.stringify({ prompt: 'test', items: [] }),
        });
        assert.equal(res.status, 401, `${postPath} must reject unauthenticated callers with 401`);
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
