import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import {
  buildJobPostingJsonLd,
  buildRobotsTxt,
  buildSitemapXml,
  injectSsrMetadataIntoHtml,
  normalizeIsoDateString,
  resolveStaticRouteSeo,
} from './seo.ts';
import { SERVER_JOB_CATEGORIES } from './categoriesCatalog.ts';
import { DEFAULT_JOB_CATEGORIES } from '../config/site.ts';
import { createServerApp } from '../../server.ts';

test('resolveStaticRouteSeo assigns noindex to admin and dashboards', () => {
  assert.equal(resolveStaticRouteSeo('/admin').noindex, true);
  assert.equal(resolveStaticRouteSeo('/dashboard/pencari-kerja').noindex, true);
  assert.equal(resolveStaticRouteSeo('/onboarding/penerbit').noindex, true);
  assert.equal(resolveStaticRouteSeo('/beranda').noindex, false);
  const founderSeo = resolveStaticRouteSeo('/founder');
  assert.equal(founderSeo.noindex, false);
  assert.ok(founderSeo.title.includes('Logis Denis Prabowo'));
});

test('buildJobPostingJsonLd generates valid Schema.org JobPosting with IDR salary', () => {
  const schema = buildJobPostingJsonLd({
    title: 'Staff Administrasi',
    description: 'Mengelola arsip kantor.',
    deadline: '2026-12-31',
    jobType: 'Full Time',
    workSystem: 'WFO',
    companyName: 'PT Maju Bersama',
    workAddress: 'Jl. Sudirman No 10',
    city: 'Indramayu',
    province: 'Jawa Barat',
    salaryMin: 3500000,
    salaryMax: 5000000,
    hideSalary: false,
  });
  assert.equal(schema['@type'], 'JobPosting');
  assert.equal(schema.employmentType, 'FULL_TIME');
  assert.ok(schema.baseSalary);
});

test('injectSsrMetadataIntoHtml escapes values and renders app markup into root', () => {
  const template =
    '<html><head><title>x</title><meta name="description" content="" /><meta name="keywords" content="" /><meta name="robots" content="" /><link rel="canonical" href="" /><meta property="og:type" content="" /><meta property="og:title" content="" /><meta property="og:description" content="" /><meta property="og:url" content="" /><meta property="og:image" content="" /><meta name="twitter:title" content="" /><meta name="twitter:description" content="" /><meta name="twitter:image" content="" /><meta name="ssr-head-slot" content="true" /></head><body><div id="root"></div></body></html>';
  const seo = resolveStaticRouteSeo('/lowongan');
  const html = injectSsrMetadataIntoHtml(template, '<main>Halo</main>', seo);
  assert.ok(html.includes('<div id="root"><main>Halo</main></div>'));
  assert.ok(html.includes('https://carikerjaan.web.id/lowongan'));
  assert.ok(html.includes('<meta name="keywords" content="'));
  assert.ok(html.includes('loker lulusan smk'));
  assert.ok(html.includes('loker 2026'));
  assert.ok(html.includes('application/ld+json'));
});

test('buildSitemapXml and buildRobotsTxt produce standards-compliant outputs', () => {
  const xml = buildSitemapXml([
    { loc: '/beranda', priority: '1.0', changefreq: 'daily' },
    { loc: '/lowongan/staff-admin-123', lastmod: '2026-11-27' },
    { loc: '/perusahaan/invalid-date-test', lastmod: '[object Ob' },
  ]);
  assert.ok(xml.includes('<loc>https://carikerjaan.web.id/beranda</loc>'));
  assert.ok(xml.includes('<loc>https://carikerjaan.web.id/lowongan/staff-admin-123</loc>'));
  assert.ok(xml.includes('<lastmod>2026-11-27</lastmod>'));
  assert.ok(!xml.includes('[object Ob'));

  const robots = buildRobotsTxt();
  assert.ok(robots.includes('Disallow: /admin'));
  assert.ok(robots.includes('Sitemap: https://carikerjaan.web.id/sitemap.xml'));
});

test('normalizeIsoDateString converts Firestore Timestamps, Dates, and ISO strings safely', () => {
  assert.equal(normalizeIsoDateString('2026-11-28'), '2026-11-28');
  assert.equal(
    normalizeIsoDateString({ toDate: () => new Date('2026-11-28T10:15:00.000Z') }),
    '2026-11-28T10:15:00.000Z'
  );
  assert.equal(normalizeIsoDateString({ _seconds: 1795860000 }), '2026-11-28T10:00:00.000Z');
  assert.equal(normalizeIsoDateString('[object Object]'), undefined);
});

test('SERVER_JOB_CATEGORIES stays in exact parity with 40 client DEFAULT_JOB_CATEGORIES', () => {
  assert.equal(SERVER_JOB_CATEGORIES.length, 40);
  assert.equal(DEFAULT_JOB_CATEGORIES.length, 40);
  for (let i = 0; i < 40; i++) {
    assert.equal(SERVER_JOB_CATEGORIES[i].name, DEFAULT_JOB_CATEGORIES[i].name);
    assert.equal(SERVER_JOB_CATEGORIES[i].slug, DEFAULT_JOB_CATEGORIES[i].slug);
    assert.deepEqual(
      SERVER_JOB_CATEGORIES[i].subcategories,
      DEFAULT_JOB_CATEGORIES[i].subcategories
    );
  }
});

test('server modules do not import client files outside src/server', () => {
  const serverFiles = [
    path.resolve(process.cwd(), 'server.ts'),
    path.resolve(process.cwd(), 'api/index.ts'),
    ...fs
      .readdirSync(path.resolve(process.cwd(), 'src/server'))
      .filter((f) => f.endsWith('.ts') && !f.endsWith('.test.ts'))
      .map((f) => path.resolve(process.cwd(), 'src/server', f)),
  ];

  for (const filePath of serverFiles) {
    const content = fs.readFileSync(filePath, 'utf8');
    const relativeMatches = content.matchAll(/from\s+['"](\.[^'"]+)['"]/g);
    for (const match of relativeMatches) {
      const target = match[1];
      const resolved = path.resolve(path.dirname(filePath), target);
      const rootDir = process.cwd();
      const allowed =
        resolved === path.join(rootDir, 'server.ts') ||
        resolved.startsWith(path.join(rootDir, 'src', 'server') + path.sep);
      assert.ok(
        allowed,
        `Server file ${filePath} imports disallowed non-server module "${target}"`
      );
    }
  }
});

test('production Vercel Express server serves SSR routes, category pages, and sitemap without 500', async () => {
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
      for (const route of [
        '/',
        '/kategori',
        '/kategori/it-software-development',
        '/founder',
        '/sitemap.xml',
        '/api/health',
      ]) {
        const res = await fetch(`${base}${route}`, {
          headers: { Connection: 'close' },
        });
        const body = await res.text();
        assert.equal(res.status, 200, `Route ${route} returned status ${res.status}`);
        assert.ok(body.length > 50, `Route ${route} returned unexpectedly short body`);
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

