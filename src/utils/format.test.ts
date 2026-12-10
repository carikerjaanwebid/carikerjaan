import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildContactAdminWhatsappUrl,
  buildJobApplicationMailtoUrl,
  buildJobApplicationMessage,
  buildJobApplicationWhatsappUrl,
  calculateAge,
  calculateProfileCompleteness,
  formatRelativeUploadTime,
  formatSalaryRange,
  generateCandidateCkwiId,
  generateSlug,
  isJobExpired,
  isValidCkwiId,
  isValidEmail,
  normalizeWhatsappNumber,
  sanitizeRichHtml,
} from './format';

test('calculateAge computes exact age across birthday boundaries', () => {
  const ref = new Date('2026-11-27T00:00:00Z');
  assert.equal(calculateAge('2000-11-26', ref), 26);
  assert.equal(calculateAge('2000-11-28', ref), 25);
  assert.equal(calculateAge('invalid', ref), 0);
});

test('normalizeWhatsappNumber converts Indonesian numbers to 62 format', () => {
  assert.equal(normalizeWhatsappNumber('082379474173'), '6282379474173');
  assert.equal(normalizeWhatsappNumber('+62 823-7947-4173'), '6282379474173');
  assert.equal(normalizeWhatsappNumber('82379474173'), '6282379474173');
});

test('buildJobApplicationWhatsappUrl encodes official Indonesian application template', () => {
  const ref = new Date('2026-11-27T00:00:00Z');
  const message = buildJobApplicationMessage({
    targetWhatsapp: '081234567890',
    applicantName: 'Budi Santoso',
    applicantBirthDate: '1999-05-10',
    applicantAddress: 'Indramayu, Jawa Barat',
    applicantEducation: 'S1 / D4',
    positionName: 'Staff Administrasi',
    companyName: 'PT Maju Bersama',
    companyId: 'CKWI-12345678',
    referenceDate: ref,
  });
  assert.match(message, /Nama: Budi Santoso/);
  assert.match(message, /Umur: 27 tahun/);
  assert.match(message, /ID Perusahaan: CKWI-12345678/);

  const url = buildJobApplicationWhatsappUrl({
    targetWhatsapp: '081234567890',
    applicantName: 'Budi Santoso',
    applicantBirthDate: '1999-05-10',
    applicantAddress: 'Indramayu, Jawa Barat',
    applicantEducation: 'S1 / D4',
    positionName: 'Staff Administrasi',
    companyName: 'PT Maju Bersama',
    companyId: 'CKWI-12345678',
    referenceDate: ref,
  });
  assert.ok(url.startsWith('https://wa.me/6281234567890?text='));
});

test('isValidEmail and buildJobApplicationMailtoUrl validate email and encode mailto link', () => {
  assert.equal(isValidEmail('hrd@perusahaan.co.id'), true);
  assert.equal(isValidEmail('invalid-email'), false);
  assert.equal(isValidEmail('hrd@test?subject=hack'), false);

  const ref = new Date('2026-11-27T00:00:00Z');
  const mailto = buildJobApplicationMailtoUrl({
    targetEmail: 'hrd@perusahaan.co.id',
    applicantName: 'Budi Santoso',
    applicantBirthDate: '1999-05-10',
    applicantAddress: 'Indramayu, Jawa Barat',
    applicantEducation: 'S1 / D4',
    positionName: 'Staff Administrasi',
    companyName: 'PT Maju Bersama',
    companyId: 'CKWI-12345678',
    referenceDate: ref,
  });
  assert.ok(mailto.startsWith('mailto:hrd@perusahaan.co.id?subject='));
  assert.ok(mailto.includes('body='));
  assert.equal(
    buildJobApplicationMailtoUrl({
      targetEmail: 'invalid',
      applicantName: 'Budi',
      applicantBirthDate: '1999-05-10',
      applicantAddress: 'Indramayu',
      applicantEducation: 'S1',
      positionName: 'Admin',
      companyName: 'PT ABC',
      companyId: 'CKWI-12345678',
    }),
    ''
  );
});

test('buildContactAdminWhatsappUrl points to official admin WhatsApp', () => {
  const url = buildContactAdminWhatsappUrl();
  assert.ok(url.startsWith('https://wa.me/6282379474173?text='));
});

test('generateCandidateCkwiId produces valid CKWI-XXXXXXXX identifier', () => {
  const id = generateCandidateCkwiId();
  assert.equal(isValidCkwiId(id), true);
  assert.equal(isValidCkwiId('CKWI-1234'), false);
});

test('generateSlug normalizes Indonesian titles to clean URL slugs', () => {
  assert.equal(generateSlug('Staff Administrasi Indramayu!'), 'staff-administrasi-indramayu');
});

test('formatSalaryRange respects hideSalary flag and numeric bounds', () => {
  assert.equal(formatSalaryRange(4000000, 6000000, true), 'Gaji dirahasiakan perusahaan');
  assert.match(formatSalaryRange(4000000, 6000000, false), /4\.000\.000/);
});

test('isJobExpired flags deadlines before current date', () => {
  const ref = new Date('2026-11-27T12:00:00Z');
  assert.equal(isJobExpired('2026-11-26', ref), true);
  assert.equal(isJobExpired('2026-11-27', ref), false);
  assert.equal(isJobExpired('2026-12-01', ref), false);
});

test('calculateProfileCompleteness scores required and optional fields accurately', () => {
  const baseOnly = calculateProfileCompleteness({
    fullName: 'Siti Aminah',
    birthPlace: 'Indramayu',
    birthDate: '2001-01-15',
    gender: 'Perempuan',
    education: 'S1 / D4',
    address: 'Jl. Jenderal Sudirman No. 10',
    whatsapp: '08123456789',
    photoUrl: 'https://res.cloudinary.com/gxpm0ac4/image/upload/sample.jpg',
  });
  assert.equal(baseOnly, 70);

  const withCvUrl = calculateProfileCompleteness({
    fullName: 'Siti Aminah',
    birthPlace: 'Indramayu',
    birthDate: '2001-01-15',
    gender: 'Perempuan',
    education: 'S1 / D4',
    address: 'Jl. Jenderal Sudirman No. 10',
    whatsapp: '08123456789',
    photoUrl: 'https://res.cloudinary.com/gxpm0ac4/image/upload/sample.jpg',
    cvUrl: 'https://res.cloudinary.com/gxpm0ac4/raw/upload/cv.pdf',
  });
  assert.equal(withCvUrl, 78);
});

test('sanitizeRichHtml strips scripts, event handlers, and unsafe javascript URLs', () => {
  const dirty = '<p onclick="alert(1)">Halo</p><script>alert(2)</script><a href="javascript:alert(3)">Klik</a><a href="https://carikerjaan.web.id">Resmi</a>';
  const clean = sanitizeRichHtml(dirty);
  assert.equal(clean.includes('<script>'), false);
  assert.equal(clean.includes('onclick'), false);
  assert.equal(clean.includes('javascript:'), false);
  assert.ok(clean.includes('href="https://carikerjaan.web.id"'));
});

test('formatRelativeUploadTime formats Indonesian relative upload durations accurately', () => {
  const ref = new Date('2026-12-10T12:00:00.000Z');
  assert.equal(formatRelativeUploadTime('2026-12-10T11:59:35.000Z', undefined, ref), 'Baru saja');
  assert.equal(formatRelativeUploadTime('2026-12-10T11:45:00.000Z', undefined, ref), '15 menit yang lalu');
  assert.equal(formatRelativeUploadTime('2026-12-10T11:00:00.000Z', undefined, ref), '1 jam yang lalu');
  assert.equal(formatRelativeUploadTime('2026-12-10T07:00:00.000Z', undefined, ref), '5 jam yang lalu');
  assert.equal(formatRelativeUploadTime('2026-12-09T12:00:00.000Z', undefined, ref), '1 hari yang lalu');
  assert.equal(formatRelativeUploadTime('2026-12-05T12:00:00.000Z', undefined, ref), '5 hari yang lalu');
  assert.equal(formatRelativeUploadTime('', '2026-12-09T12:00:00.000Z', ref), '1 hari yang lalu');
  assert.equal(formatRelativeUploadTime('', '', ref), '');
});
