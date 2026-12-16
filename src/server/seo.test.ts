import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import {
  buildJobPostingJsonLd,
  buildRobotsTxt,
  buildSitemapXml,
  getJakartaTodayIsoDate,
  hasSearchFilterQuery,
  injectSsrMetadataIntoHtml,
  isActiveJobDeadline,
  normalizeIsoDateString,
  resolveStaticRouteSeo,
} from './seo.ts';
import {
  SERVER_INDONESIAN_PROVINCES,
  SERVER_JOB_CATEGORIES,
} from './categoriesCatalog.ts';
import { resolveSsrRouteContext } from './publicData.ts';
import { DEFAULT_JOB_CATEGORIES, INDONESIAN_PROVINCES } from '../config/site.ts';
import { getTodayIsoDate, isJobExpired, mapSchemaJobType } from '../utils/format.ts';
import { createServerApp } from '../../server.ts';

test('resolveStaticRouteSeo handles indexable /login, Home keywords, /lokasi/:slug, and noindex private routes', () => {
  assert.equal(resolveStaticRouteSeo('/admin').noindex, true);
  assert.equal(resolveStaticRouteSeo('/dashboard/pencari-kerja').noindex, true);
  assert.equal(resolveStaticRouteSeo('/onboarding/penerbit').noindex, true);
  assert.equal(resolveStaticRouteSeo('/404').noindex, true);
  assert.equal(resolveStaticRouteSeo('/halaman-palsu-xyz').noindex, true);
  assert.equal(resolveStaticRouteSeo('/halaman-palsu-xyz').matchedRoute, false);

  const loginSeo = resolveStaticRouteSeo('/login');
  assert.equal(loginSeo.noindex, false);
  assert.equal(loginSeo.canonicalPath, '/login');
  assert.equal(loginSeo.title, 'Login CariKerjaan.web.id — Masuk ke Akun Pencari Kerja');
  assert.ok(loginSeo.description.includes('Login ke CariKerjaan.web.id'));
  assert.ok(loginSeo.structuredData.some((d) => d['@type'] === 'WebPage'));
  assert.ok(loginSeo.structuredData.some((d) => d['@type'] === 'BreadcrumbList'));

  const homeSeo = resolveStaticRouteSeo('/beranda');
  assert.equal(homeSeo.noindex, false);
  assert.equal(homeSeo.title, 'CariKerjaan.web.id — Info Loker Terbaru 2026–2027 di Indonesia');
  assert.ok(homeSeo.description.includes('SMA/SMK'));

  assert.equal(resolveStaticRouteSeo('/lowongan/').canonicalPath, '/lowongan');
  assert.equal(resolveStaticRouteSeo('/lowongan/').noindex, false);

  const filteredJobs = resolveStaticRouteSeo('/lowongan?q=operator');
  assert.equal(filteredJobs.noindex, true);
  assert.equal(filteredJobs.canonicalPath, '/lowongan');

  const trackedJobs = resolveStaticRouteSeo('/lowongan?utm_source=google');
  assert.equal(trackedJobs.noindex, false);

  const locProvSeo = resolveStaticRouteSeo('/lokasi/jawa-barat');
  assert.equal(locProvSeo.noindex, false);
  assert.equal(locProvSeo.matchedRoute, true);
  assert.equal(locProvSeo.canonicalPath, '/lokasi/jawa-barat');
  assert.equal(locProvSeo.title, 'Info Loker Jawa Barat Terbaru 2026–2027 — CariKerjaan.web.id');

  const locCitySeo = resolveStaticRouteSeo('/lokasi/indramayu');
  assert.equal(locCitySeo.noindex, false);
  assert.equal(locCitySeo.canonicalPath, '/lokasi/indramayu');
  assert.equal(locCitySeo.title, 'Info Loker Indramayu Terbaru 2026–2027 — CariKerjaan.web.id');

  const legacyProvSeo = resolveStaticRouteSeo('/lowongan/lokasi/jawa-barat');
  assert.equal(legacyProvSeo.noindex, false);
  assert.equal(legacyProvSeo.matchedRoute, true);
  assert.equal(legacyProvSeo.canonicalPath, '/lokasi/jawa-barat');

  const provFilteredSeo = resolveStaticRouteSeo('/lokasi/jawa-barat?q=admin');
  assert.equal(provFilteredSeo.noindex, true);
  assert.equal(provFilteredSeo.canonicalPath, '/lokasi/jawa-barat');

  const founderSeo = resolveStaticRouteSeo('/founder');
  assert.equal(founderSeo.noindex, false);
  assert.ok(founderSeo.title.includes('Logis Denis Prabowo'));
});

test('hasSearchFilterQuery detects filter params while ignoring harmless tracking params', () => {
  assert.equal(hasSearchFilterQuery('/lowongan?q=operator'), true);
  assert.equal(hasSearchFilterQuery('/kategori/it-software-development?sub=Backend'), true);
  assert.equal(hasSearchFilterQuery('/lowongan?q='), false);
  assert.equal(hasSearchFilterQuery('/lowongan?utm_medium=social&fbclid=123'), false);
});

test('buildJobPostingJsonLd and mapSchemaJobType generate valid Schema.org JobPosting with postalCode & remote support', () => {
  const schema = buildJobPostingJsonLd({
    title: 'Staff Administrasi',
    description: 'Mengelola arsip kantor.',
    deadline: '2026-12-31',
    jobType: 'Kontrak',
    workSystem: 'WFO',
    companyName: 'PT Maju Bersama',
    companySlug: 'pt-maju-bersama',
    workAddress:
      'Jl. Raya Kujang Jaya, Desa Lamarantarung Blok Krupak, Kec. Cantigi, Kab. Indramayu, Kode Pos 45211',
    city: 'Indramayu',
    province: 'Jawa Barat',
    salaryMin: 3500000,
    salaryMax: 5000000,
    hideSalary: false,
  });
  assert.equal(schema['@type'], 'JobPosting');
  assert.equal(schema.employmentType, 'CONTRACTOR');
  assert.equal(mapSchemaJobType('Kontrak'), 'CONTRACTOR');
  assert.equal(mapSchemaJobType('Freelance'), 'CONTRACTOR');
  assert.equal(mapSchemaJobType('Magang'), 'INTERN');
  assert.ok(schema.baseSalary);
  assert.ok(String(schema.validThrough).includes('2026-12-31T23:59:59+07:00'));
  const postalAddr = (schema.jobLocation as { address: Record<string, unknown> }).address;
  assert.equal(postalAddr.postalCode, '45211');
  assert.equal(postalAddr.addressLocality, 'Indramayu');
  assert.equal(postalAddr.addressRegion, 'Jawa Barat');
  assert.equal(postalAddr.addressCountry, 'ID');

  const noDeadlineSchema = buildJobPostingJsonLd({
    title: 'Desainer Grafis',
    description: 'Desain konten.',
    deadline: '',
    jobType: 'Freelance',
    workSystem: 'WFH',
    companyName: 'Studio Kreatif',
    workAddress: 'Remote',
    city: 'Jakarta',
    province: 'DKI Jakarta',
  });
  assert.equal(noDeadlineSchema.validThrough, undefined);
  assert.equal(noDeadlineSchema.jobLocationType, 'TELECOMMUTE');
  assert.deepEqual(noDeadlineSchema.applicantLocationRequirements, {
    '@type': 'Country',
    name: 'Indonesia',
  });
  assert.equal(noDeadlineSchema.jobLocation, undefined);
});

test('Jakarta WIB date parity holds between client format.ts and server seo.ts', () => {
  const utcBoundary = new Date('2026-12-12T18:00:00.000Z'); // 2026-12-13 01:00 WIB
  assert.equal(getJakartaTodayIsoDate(utcBoundary), '2026-12-13');
  assert.equal(getTodayIsoDate(utcBoundary), '2026-12-13');
  assert.equal(isActiveJobDeadline('2026-12-12', utcBoundary), false);
  assert.equal(isJobExpired('2026-12-12', utcBoundary), true);
  assert.equal(isActiveJobDeadline('2026-12-13', utcBoundary), true);
  assert.equal(isJobExpired('2026-12-13', utcBoundary), false);
  assert.equal(isActiveJobDeadline('', utcBoundary), true);
  assert.equal(isJobExpired('', utcBoundary), false);
});

test('injectSsrMetadataIntoHtml escapes values, embeds SSR data safely, and renders app markup', () => {
  const template =
    '<html><head><title>x</title><meta name="description" content="" /><meta name="keywords" content="" /><meta name="robots" content="" /><link rel="canonical" href="" /><meta property="og:type" content="" /><meta property="og:title" content="" /><meta property="og:description" content="" /><meta property="og:url" content="" /><meta property="og:image" content="" /><meta name="twitter:title" content="" /><meta name="twitter:description" content="" /><meta name="twitter:image" content="" /><meta name="ssr-head-slot" content="true" /></head><body><div id="root"></div></body></html>';
  const seo = resolveStaticRouteSeo('/lowongan');
  const html = injectSsrMetadataIntoHtml(template, '<main>Halo</main>', seo, {
    path: '/lowongan',
    xssProbe: '</script><script>alert(1)</script>',
  });
  assert.ok(html.includes('<div id="root"><main>Halo</main></div>'));
  assert.ok(html.includes('https://carikerjaan.web.id/lowongan'));
  assert.ok(html.includes('<meta name="keywords" content="'));
  assert.ok(html.includes('loker lulusan smk'));
  assert.ok(html.includes('loker 2026'));
  assert.ok(html.includes('application/ld+json'));
  assert.ok(html.includes('id="ckwi-ssr-data"'));
  assert.ok(!html.includes('</script><script>alert(1)</script>'));
});

test('buildSitemapXml allows /login, deduplicates & filters private paths, and buildRobotsTxt allows /login', () => {
  const xml = buildSitemapXml([
    { loc: '/beranda', priority: '1.0', changefreq: 'daily' },
    { loc: '/beranda/', priority: '1.0', changefreq: 'daily' },
    { loc: '/admin', priority: '0.1' },
    { loc: '/dashboard/pencari-kerja', priority: '0.1' },
    { loc: '/login', priority: '0.5' },
    { loc: '/lowongan/staff-admin-123', lastmod: '2026-11-27' },
    { loc: '/perusahaan/invalid-date-test', lastmod: '[object Ob' },
  ]);
  assert.equal((xml.match(/https:\/\/carikerjaan\.web\.id\/beranda<\/loc>/g) || []).length, 1);
  assert.ok(!xml.includes('/admin</loc>'));
  assert.ok(!xml.includes('/dashboard/pencari-kerja</loc>'));
  assert.ok(xml.includes('<loc>https://carikerjaan.web.id/login</loc>'));
  assert.ok(xml.includes('<loc>https://carikerjaan.web.id/lowongan/staff-admin-123</loc>'));
  assert.ok(xml.includes('<lastmod>2026-11-27</lastmod>'));
  assert.ok(!xml.includes('[object Ob'));

  const robots = buildRobotsTxt();
  const googlebotSection = robots.split('User-agent: Googlebot-Image')[0];
  assert.ok(googlebotSection.includes('User-agent: Googlebot'));
  assert.ok(googlebotSection.includes('Disallow: /admin'));
  assert.ok(googlebotSection.includes('Disallow: /dashboard/'));
  assert.ok(googlebotSection.includes('Disallow: /onboarding/'));
  assert.ok(!googlebotSection.includes('Disallow: /login'));
  assert.ok(googlebotSection.includes('Disallow: /api/'));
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

test('SERVER_JOB_CATEGORIES and SERVER_INDONESIAN_PROVINCES match client constants', () => {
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
  assert.deepEqual(SERVER_INDONESIAN_PROVINCES, INDONESIAN_PROVINCES);
});

test('resolveSsrRouteContext handles /login, /lokasi/:slug, categories with query params, and unknown routes accurately', async () => {
  const loginRes = await resolveSsrRouteContext('/login');
  assert.equal(loginRes.httpStatus, 200);
  assert.equal(loginRes.seo.noindex, false);
  assert.equal(loginRes.seo.canonicalPath, '/login');

  const catSub = await resolveSsrRouteContext('/kategori/it-software-development?sub=Backend');
  assert.equal(catSub.httpStatus, 200);
  assert.equal(catSub.seo.noindex, true);
  assert.equal(catSub.seo.canonicalPath, '/kategori/it-software-development');

  const unknown = await resolveSsrRouteContext('/halaman-tidak-pernah-ada-404');
  assert.equal(unknown.httpStatus, 404);
  assert.equal(unknown.seo.noindex, true);

  const cityLoc = await resolveSsrRouteContext('/lokasi/indramayu');
  assert.equal(cityLoc.httpStatus, 200);
  assert.equal(cityLoc.seo.canonicalPath, '/lokasi/indramayu');
  const cityJobCount = Array.isArray(cityLoc.ssrData.jobs) ? cityLoc.ssrData.jobs.length : 0;
  if (!cityLoc.fetchFailed && cityJobCount === 0) {
    assert.equal(cityLoc.seo.noindex, true);
  } else {
    assert.equal(cityLoc.seo.noindex, false);
  }

  const unknownLoc = await resolveSsrRouteContext('/lokasi/kota-fiktif-xyz-999');
  if (!unknownLoc.fetchFailed) {
    assert.equal(unknownLoc.httpStatus, 404);
    assert.equal(unknownLoc.seo.noindex, true);
  }

  const provLoc = await resolveSsrRouteContext('/lokasi/jawa-barat');
  assert.equal(provLoc.httpStatus, 200);
  assert.equal(provLoc.ssrData.locationProvince, 'Jawa Barat');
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

test('production Vercel Express server serves SSR HTML, HTTP status codes, X-Robots-Tag, and sitemap', async () => {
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
        '/login',
        '/lowongan',
        '/kategori',
        '/kategori/it-software-development',
        '/founder',
      ]) {
        const res = await fetch(`${base}${route}`, {
          headers: { Connection: 'close' },
        });
        const body = await res.text();
        assert.equal(res.status, 200, `Route ${route} returned status ${res.status}`);
        assert.equal(res.headers.get('x-robots-tag'), 'index, follow');
        assert.ok(body.includes('<meta name="robots" content="index, follow" />'));
        assert.ok(body.includes('id="ckwi-ssr-data"'));
        assert.ok(!body.includes('<div id="root"></div>'), `Route ${route} rendered empty SSR root`);
      }

      const locRes = await fetch(`${base}/lokasi/indramayu`, {
        headers: { Connection: 'close' },
      });
      const locBody = await locRes.text();
      assert.equal(locRes.status, 200);
      assert.ok(locBody.includes('Lowongan Kerja Terbaru di Indramayu'));
      assert.ok(locBody.includes('id="ckwi-ssr-data"'));

      for (const noindexRoute of ['/admin', '/dashboard/pencari-kerja', '/lowongan?q=operator']) {
        const res = await fetch(`${base}${noindexRoute}`, {
          headers: { Connection: 'close' },
        });
        const body = await res.text();
        assert.equal(res.status, 200);
        assert.equal(res.headers.get('x-robots-tag'), 'noindex, nofollow');
        assert.ok(body.includes('<meta name="robots" content="noindex, nofollow" />'));
      }

      for (const missingRoute of ['/404', '/tidak-ada-rute-xyz-123']) {
        const res = await fetch(`${base}${missingRoute}`, {
          headers: { Connection: 'close' },
        });
        const body = await res.text();
        assert.equal(res.status, 404, `Missing route ${missingRoute} returned ${res.status}`);
        assert.equal(res.headers.get('x-robots-tag'), 'noindex, nofollow');
        assert.ok(body.includes('<meta name="robots" content="noindex, nofollow" />'));
      }

      const sendRawHttpGet = (
        pathWithQuery: string,
        headers: Record<string, string>
      ): Promise<{ status: number; location: string | undefined }> =>
        new Promise((resolve, reject) => {
          const req = http.request(
            {
              hostname: '127.0.0.1',
              port: addr.port,
              path: pathWithQuery,
              method: 'GET',
              headers: { Connection: 'close', ...headers },
            },
            (res) => {
              res.resume();
              resolve({
                status: res.statusCode || 0,
                location:
                  typeof res.headers.location === 'string'
                    ? res.headers.location
                    : undefined,
              });
            }
          );
          req.on('error', reject);
          req.end();
        });

      const wwwRedirect = await sendRawHttpGet('/lowongan?q=admin', {
        Host: 'www.carikerjaan.web.id',
      });
      assert.equal(wwwRedirect.status, 301);
      assert.equal(
        wwwRedirect.location,
        'https://carikerjaan.web.id/lowongan?q=admin'
      );

      const httpRedirect = await sendRawHttpGet('/login', {
        Host: 'carikerjaan.web.id',
        'X-Forwarded-Proto': 'http',
      });
      assert.equal(httpRedirect.status, 301);
      assert.equal(httpRedirect.location, 'https://carikerjaan.web.id/login');

      const apiRes = await fetch(`${base}/api/health`, { headers: { Connection: 'close' } });
      assert.equal(apiRes.status, 200);
      assert.equal(apiRes.headers.get('x-robots-tag'), 'noindex, nofollow');

      const robotsRes = await fetch(`${base}/robots.txt`, { headers: { Connection: 'close' } });
      const robotsTxt = await robotsRes.text();
      assert.equal(robotsRes.status, 200);
      assert.ok(robotsTxt.includes('User-agent: Googlebot'));
      assert.ok(!robotsTxt.includes('Disallow: /login'));

      const sitemapRes = await fetch(`${base}/sitemap.xml`, { headers: { Connection: 'close' } });
      const sitemapXml = await sitemapRes.text();
      assert.equal(sitemapRes.status, 200);
      assert.ok(sitemapXml.includes('https://carikerjaan.web.id/login'));
      assert.ok(sitemapXml.includes('https://carikerjaan.web.id/kategori/it-software-development'));
      assert.ok(!sitemapXml.includes('/admin</loc>'));
    } finally {
      server.closeAllConnections?.();
      await new Promise<void>((resolve) => server.close(() => resolve()));
    }
  } finally {
    process.env.NODE_ENV = prevEnv;
    process.env.VERCEL = prevVercel;
  }
});

