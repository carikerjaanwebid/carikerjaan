import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import {
  DEFAULT_CARIAI_MODEL,
  clearCariAiResolvedModelCache,
  extractIndonesianJobSearchIntent,
  looksLikeJobSearchQuestion,
  matchesEducationRequirement,
  resolveCariAiPreferredModel,
  runCariAiChat,
  searchActiveJobs,
} from './cariai.ts';
import {
  CARIAI_OG_IMAGE,
  CARISHOP_OG_IMAGE,
  injectSsrMetadataIntoHtml,
  resolveStaticRouteSeo,
} from './seo.ts';
import { createServerApp } from '../../server.ts';

test('extractIndonesianJobSearchIntent parses location, position, education, and workSystem from natural Indonesian queries', () => {
  const q1 = extractIndonesianJobSearchIntent(
    'Apakah ada lowongan operator produksi di Karawang?'
  );
  assert.equal(q1.location, 'karawang');
  assert.ok(q1.query?.includes('operator') && q1.query?.includes('produksi'));

  const q2 = extractIndonesianJobSearchIntent(
    'Ada lowongan kerja di Karawang untuk lulusan SMK?'
  );
  assert.equal(q2.location, 'karawang');
  assert.equal(q2.education, 'SMK');

  const q3 = extractIndonesianJobSearchIntent('Info loker WFH untuk S1 IT terbaru');
  assert.equal(q3.workSystem, 'WFH');
  assert.equal(q3.education, 'S1');
  assert.ok(q3.query?.includes('it'));

  assert.equal(looksLikeJobSearchQuestion('Ada loker di Bekasi?'), true);
  assert.equal(looksLikeJobSearchQuestion('Tips membuat CV yang menarik HRD'), false);
});

test('matchesEducationRequirement and searchActiveJobs accurately match Indonesian jobs and rank relevance', () => {
  assert.equal(matchesEducationRequirement('SMA / SMK / Sederajat', 'SMK'), true);
  assert.equal(matchesEducationRequirement('SMP / Sederajat', 'SMK'), true);
  assert.equal(matchesEducationRequirement('S1 Teknik Informatika', 'SMK'), false);
  assert.equal(matchesEducationRequirement('S1 Semua Jurusan', 'S1'), true);

  const sampleJobs = [
    {
      id: 'job-1',
      slug: 'operator-produksi-karawang-abc123',
      title: 'Operator Produksi Pabrik Otomotif',
      position: 'Operator Produksi',
      companyName: 'PT Astra Otomotif Karawang',
      companyVerified: true,
      city: 'Karawang',
      district: 'Telukjambe Timur',
      province: 'Jawa Barat',
      minEducation: 'SMA / SMK / Sederajat',
      jobType: 'Full Time',
      workSystem: 'WFO',
      deadline: '2027-12-31',
      hideSalary: true,
      isActive: true,
      url: '/lowongan/operator-produksi-karawang-abc123',
      category: 'Manufaktur & Produksi',
      subcategory: 'Operator Produksi',
      description: 'Mengoperasikan mesin produksi di kawasan industri Karawang.',
      requirements: 'Lulusan SMK/SMA, usia 18-28 tahun.',
      workAddress: 'KIIC Karawang',
      experience: 'Fresh graduate dipersilakan',
      publishedAt: '2026-12-10T08:00:00.000Z',
      createdAt: '2026-12-10T08:00:00.000Z',
    },
    {
      id: 'job-2',
      slug: 'backend-developer-wfh-xyz999',
      title: 'Backend Engineer Remote',
      position: 'Software Engineer',
      companyName: 'PT Teknologi Nusantara',
      companyVerified: true,
      city: 'Jakarta Selatan',
      district: 'Kebayoran Baru',
      province: 'DKI Jakarta',
      minEducation: 'S1',
      jobType: 'Full Time',
      workSystem: 'WFH',
      deadline: '2027-12-31',
      hideSalary: false,
      salaryMin: 8000000,
      salaryMax: 12000000,
      isActive: true,
      url: '/lowongan/backend-developer-wfh-xyz999',
      category: 'IT & Software Development',
      subcategory: 'Backend Developer',
      description: 'Membangun API TypeScript secara remote.',
      requirements: 'Minimal S1 Informatika.',
      workAddress: 'Remote Indonesia',
      experience: '1-2 tahun',
      publishedAt: '2026-12-11T08:00:00.000Z',
      createdAt: '2026-12-11T08:00:00.000Z',
    },
  ];

  const krwSmk = searchActiveJobs(sampleJobs, {
    query: 'operator produksi',
    location: 'karawang',
    education: 'SMK',
  });
  assert.equal(krwSmk.length, 1);
  assert.equal(krwSmk[0].slug, 'operator-produksi-karawang-abc123');
  assert.equal(krwSmk[0].url, '/lowongan/operator-produksi-karawang-abc123');

  const wfhResults = searchActiveJobs(sampleJobs, { workSystem: 'WFH', education: 'S1' });
  assert.equal(wfhResults.length, 1);
  assert.equal(wfhResults[0].slug, 'backend-developer-wfh-xyz999');

  const emptyResults = searchActiveJobs(sampleJobs, { location: 'Papua' });
  assert.equal(emptyResults.length, 0);
});

test('CariShop and CariAI OpenGraph images point to dedicated logo assets instead of favicon', () => {
  const template =
    '<html><head><title>x</title><meta name="description" content="" /><meta name="keywords" content="" /><meta name="robots" content="" /><link rel="canonical" href="" /><meta property="og:type" content="" /><meta property="og:title" content="" /><meta property="og:description" content="" /><meta property="og:url" content="" /><meta property="og:image" content="" /><meta property="og:image:secure_url" content="" /><meta property="og:image:alt" content="" /><meta name="twitter:title" content="" /><meta name="twitter:description" content="" /><meta name="twitter:image" content="" /><meta name="ssr-head-slot" content="true" /></head><body><div id="root"></div></body></html>';

  const carishopSeo = resolveStaticRouteSeo('/carishop');
  assert.equal(carishopSeo.ogImage, CARISHOP_OG_IMAGE);
  assert.ok(!carishopSeo.ogImage.includes('favicon'));
  const carishopHtml = injectSsrMetadataIntoHtml(template, '<main>Shop</main>', carishopSeo);
  assert.ok(carishopHtml.includes(`<meta property="og:image" content="${CARISHOP_OG_IMAGE}" />`));
  assert.ok(
    carishopHtml.includes(`<meta property="og:image:secure_url" content="${CARISHOP_OG_IMAGE}" />`)
  );
  assert.ok(carishopHtml.includes(`<meta name="twitter:image" content="${CARISHOP_OG_IMAGE}" />`));

  const cariaiSeo = resolveStaticRouteSeo('/cariai');
  assert.equal(cariaiSeo.ogImage, CARIAI_OG_IMAGE);
  assert.equal(cariaiSeo.noindex, false);
  const cariaiHtml = injectSsrMetadataIntoHtml(template, '<main>AI</main>', cariaiSeo);
  assert.ok(cariaiHtml.includes(`<meta property="og:image" content="${CARIAI_OG_IMAGE}" />`));
  assert.ok(
    cariaiHtml.includes(`<meta property="og:image:secure_url" content="${CARIAI_OG_IMAGE}" />`)
  );
  assert.ok(cariaiHtml.includes(`<meta name="twitter:image" content="${CARIAI_OG_IMAGE}" />`));
});

test('Footer renders CariAI Network logo with exact plain-white filter alongside CariShop', () => {
  const footerSrc = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/common/Footer.tsx'),
    'utf8'
  );
  assert.ok(footerSrc.includes('to="/cariai"'));
  assert.ok(footerSrc.includes('/assets/aistudio/20261213_013833_0aa78bde.png'));
  assert.match(
    footerSrc,
    /to="\/cariai"[\s\S]*className="h-9 sm:h-11 w-auto object-contain brightness-0 invert"/
  );
});

test('resolveCariAiPreferredModel ignores legacy gemini-* models and runCariAiChat uses Groq API', async () => {
  const prevGroqKey = process.env.GROQ_API_KEY;
  const prevGroqModel = process.env.GROQ_MODEL;
  clearCariAiResolvedModelCache();

  try {
    delete process.env.GROQ_MODEL;
    assert.equal(resolveCariAiPreferredModel('gemini-flash-latest'), DEFAULT_CARIAI_MODEL);
    assert.equal(resolveCariAiPreferredModel('models/gemini-2.5-flash'), DEFAULT_CARIAI_MODEL);
    assert.equal(resolveCariAiPreferredModel('openai/gpt-oss-20b'), 'openai/gpt-oss-20b');

    process.env.GROQ_API_KEY = 'test-cariai-groq-key';
    const result = await runCariAiChat(
      {
        message: 'Tips membuat CV yang menarik HRD',
        history: [{ role: 'user', content: 'Halo' }],
      },
      async (_url, init) => {
        const authHeader = (init?.headers as Record<string, string>)?.Authorization || '';
        assert.equal(authHeader, 'Bearer test-cariai-groq-key');
        const body = JSON.parse(String(init?.body || '{}')) as { model?: string };
        assert.equal(body.model, DEFAULT_CARIAI_MODEL);
        return new Response(
          JSON.stringify({
            model: DEFAULT_CARIAI_MODEL,
            choices: [
              {
                message: {
                  role: 'assistant',
                  content: 'Gunakan format ATS yang rapi dan cantumkan pengalaman paling relevan.',
                },
              },
            ],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }
    );

    assert.equal(result.ok, true);
    assert.ok(result.reply.includes('ATS'));
    assert.equal(result.searchExecuted, false);
  } finally {
    clearCariAiResolvedModelCache();
    if (prevGroqKey === undefined) delete process.env.GROQ_API_KEY;
    else process.env.GROQ_API_KEY = prevGroqKey;
    if (prevGroqModel === undefined) delete process.env.GROQ_MODEL;
    else process.env.GROQ_MODEL = prevGroqModel;
  }
});

test('CARI AI HTTP routes enforce validation, admin auth, non-leakage, and honest error handling', async () => {
  const prevEnv = process.env.NODE_ENV;
  const prevVercel = process.env.VERCEL;
  const prevGroqKey = process.env.GROQ_API_KEY;
  process.env.NODE_ENV = 'production';
  process.env.VERCEL = '1';
  delete process.env.GROQ_API_KEY;

  try {
    const app = await createServerApp();
    const server = http.createServer(app);
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
    try {
      const addr = server.address() as { port: number };
      const base = `http://127.0.0.1:${addr.port}`;

      // Public info never exposes systemInstructions or secrets
      const infoRes = await fetch(`${base}/api/cariai/public-info`, {
        headers: { Connection: 'close' },
      });
      assert.equal(infoRes.status, 200);
      const infoJson = (await infoRes.json()) as Record<string, unknown>;
      assert.equal(infoJson.ok, true);
      assert.equal(infoJson.groqConfigured, false);
      assert.equal(infoJson.systemInstructions, undefined);
      assert.equal(infoJson.additionalKnowledge, undefined);

      // Empty chat message rejected with 400
      const emptyRes = await fetch(`${base}/api/cariai/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Connection: 'close' },
        body: JSON.stringify({ message: '   ' }),
      });
      assert.equal(emptyRes.status, 400);

      // Missing GROQ_API_KEY returns honest 503 error (never fake AI reply)
      const noKeyRes = await fetch(`${base}/api/cariai/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Connection: 'close' },
        body: JSON.stringify({ message: 'Ada lowongan di Karawang?' }),
      });
      assert.equal(noKeyRes.status, 503);
      const noKeyJson = (await noKeyRes.json()) as { ok: boolean; error?: string };
      assert.equal(noKeyJson.ok, false);
      assert.ok(noKeyJson.error?.includes('GROQ_API_KEY'));

      // Admin endpoints reject unauthenticated requests with 401
      const unauthAdminGet = await fetch(`${base}/api/admin/cariai/settings`, {
        headers: { Connection: 'close' },
      });
      assert.equal(unauthAdminGet.status, 401);

      const unauthAdminPut = await fetch(`${base}/api/admin/cariai/settings`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Connection: 'close' },
        body: JSON.stringify({ aiName: 'Hacked' }),
      });
      assert.equal(unauthAdminPut.status, 401);

      // /cariai SSR and sitemap verification
      const ssrCariAi = await fetch(`${base}/cariai`, { headers: { Connection: 'close' } });
      const ssrCariAiBody = await ssrCariAi.text();
      assert.equal(ssrCariAi.status, 200);
      assert.ok(ssrCariAiBody.includes(CARIAI_OG_IMAGE));

      const ssrCariShop = await fetch(`${base}/carishop`, { headers: { Connection: 'close' } });
      const ssrCariShopBody = await ssrCariShop.text();
      assert.equal(ssrCariShop.status, 200);
      assert.ok(ssrCariShopBody.includes(CARISHOP_OG_IMAGE));

      const sitemapRes = await fetch(`${base}/sitemap.xml`, { headers: { Connection: 'close' } });
      const sitemapXml = await sitemapRes.text();
      assert.ok(sitemapXml.includes('https://carikerjaan.web.id/cariai'));
    } finally {
      server.closeAllConnections?.();
      await new Promise<void>((resolve) => server.close(() => resolve()));
    }
  } finally {
    process.env.NODE_ENV = prevEnv;
    process.env.VERCEL = prevVercel;
    if (prevGroqKey !== undefined) process.env.GROQ_API_KEY = prevGroqKey;
  }
});
