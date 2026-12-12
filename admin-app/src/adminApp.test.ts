import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { DEFAULT_JOB_CATEGORIES, SITE_CONFIG } from './config/site';
import { isOfficialAdminCandidate } from './utils/adminAuthGuard';
import {
  formatSalaryRange,
  generateSlug,
  isValidCkwiId,
  sanitizeRichHtml,
} from './utils/format';

test('Admin auth guard restricts access exclusively to verified official admin emails', () => {
  assert.equal(isOfficialAdminCandidate(null), false);
  assert.equal(
    isOfficialAdminCandidate({ email: 'carikerjaan.web.id@gmail.com', emailVerified: false }),
    false
  );
  assert.equal(
    isOfficialAdminCandidate({ email: 'muflihalnadhie@gmail.com', emailVerified: false }),
    false
  );
  assert.equal(
    isOfficialAdminCandidate({ email: 'hacker@gmail.com', emailVerified: true }),
    false
  );
  assert.equal(
    isOfficialAdminCandidate({ email: 'carikerjaan.web.id@gmail.com', emailVerified: true }),
    true
  );
  assert.equal(
    isOfficialAdminCandidate({ email: '  CariKerjaan.Web.ID@gmail.com ', emailVerified: true }),
    true
  );
  assert.equal(
    isOfficialAdminCandidate({ email: 'muflihalnadhie@gmail.com', emailVerified: true }),
    true
  );
  assert.equal(
    isOfficialAdminCandidate({ email: '  MuflihAlnadhie@gmail.com ', emailVerified: true }),
    true
  );
});

test('Firebase configuration matches CariKerjaan.web.id production project and database', () => {
  const adminConfig = JSON.parse(
    fs.readFileSync(path.resolve(process.cwd(), 'firebase-applet-config.json'), 'utf8')
  );
  const rootPath = path.resolve(process.cwd(), '../firebase-applet-config.json');
  if (fs.existsSync(rootPath)) {
    const rootConfig = JSON.parse(fs.readFileSync(rootPath, 'utf8'));
    assert.deepEqual(adminConfig, rootConfig);
  }
  assert.equal(adminConfig.projectId, 'carikerjaanwebid-e84fc');
  assert.equal(
    adminConfig.firestoreDatabaseId,
    'ai-studio-3060eb98-c843-4b2a-b5d1-b096bc14ba87'
  );
  assert.equal(SITE_CONFIG.adminEmail, 'carikerjaan.web.id@gmail.com');
  assert.deepEqual(SITE_CONFIG.adminEmails, [
    'carikerjaan.web.id@gmail.com',
    'muflihalnadhie@gmail.com',
  ]);
});

test('All 40 Indonesian job categories exist with unique slugs and subcategories', () => {
  assert.equal(DEFAULT_JOB_CATEGORIES.length, 40);
  const slugs = new Set(DEFAULT_JOB_CATEGORIES.map((c) => c.slug));
  assert.equal(slugs.size, 40);
  for (const cat of DEFAULT_JOB_CATEGORIES) {
    assert.ok(cat.name.length >= 2);
    assert.ok(/^[a-z0-9-]+$/.test(cat.slug));
    assert.ok(cat.subcategories.length >= 4);
  }
});

test('Formatters and HTML sanitizer preserve safe markup and strip XSS vectors', () => {
  assert.equal(generateSlug('Staff Admin & Keuangan!!'), 'staff-admin-keuangan');
  assert.equal(isValidCkwiId('CKWI-12345678'), true);
  assert.equal(isValidCkwiId('CKWI-123'), false);
  assert.equal(formatSalaryRange(3000000, 5000000, true), 'Gaji dirahasiakan perusahaan');

  const dirty =
    '<p>Lowongan resmi</p><script>alert(1)</script><a href="javascript:alert(2)">Bad</a><a href="https://carikerjaan.web.id">Resmi</a>';
  const clean = sanitizeRichHtml(dirty);
  assert.equal(clean.includes('<script>'), false);
  assert.equal(clean.includes('javascript:'), false);
  assert.equal(clean.includes('href="https://carikerjaan.web.id"'), true);
});

test('PWA public icon assets exist and meet size/format expectations', () => {
  const requiredFiles = [
    'public/icon.svg',
    'public/favicon.ico',
    'public/favicon-48x48.png',
    'public/apple-touch-icon.png',
    'public/pwa-192x192.png',
    'public/pwa-512x512.png',
    'public/pwa-maskable-512x512.png',
    'public/brand-logo.png',
  ];
  for (const rel of requiredFiles) {
    const abs = path.resolve(process.cwd(), rel);
    assert.ok(fs.existsSync(abs), `Missing PWA asset: ${rel}`);
    assert.ok(fs.statSync(abs).size > 500, `Empty asset: ${rel}`);
  }
});
