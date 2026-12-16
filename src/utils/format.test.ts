import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildClientJobPostingJsonLd,
  buildContactAdminWhatsappUrl,
  buildJobApplicationMailtoUrl,
  buildJobApplicationMessage,
  buildJobApplicationWhatsappUrl,
  buildJobDetailSeoDescription,
  buildJobDetailSeoTitle,
  calculateAge,
  calculateProfileCompleteness,
  formatRelativeUploadTime,
  formatSalaryRange,
  generateCandidateCkwiId,
  generateSlug,
  isJobExpired,
  isValidCkwiId,
  isValidEmail,
  mergeCompaniesWithAdminJobs,
  normalizeWhatsappNumber,
  parseIndonesianWorkAddress,
  sanitizeInternalRedirect,
  sanitizeRichHtml,
  validateJobSeekerApplyEligibility,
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
  assert.equal(formatSalaryRange(4000000, 6000000, true), 'Kompetitif');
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

test('sanitizeInternalRedirect allows relative app paths and blocks open redirects', () => {
  assert.equal(sanitizeInternalRedirect('/lowongan/operator-produksi'), '/lowongan/operator-produksi');
  assert.equal(sanitizeInternalRedirect('  /perusahaan/pt-abc?tab=1  '), '/perusahaan/pt-abc?tab=1');
  assert.equal(sanitizeInternalRedirect('https://evil.com', '/beranda'), '/beranda');
  assert.equal(sanitizeInternalRedirect('//evil.com/phish', '/beranda'), '/beranda');
  assert.equal(sanitizeInternalRedirect(null, '/beranda'), '/beranda');
});

test('validateJobSeekerApplyEligibility enforces job seeker registration and complete profile', () => {
  const ref = new Date('2026-12-13T00:00:00Z');
  const fullProfile = {
    fullName: 'Dewi Lestari',
    birthPlace: 'Bandung',
    birthDate: '2000-03-14',
    gender: 'Perempuan' as const,
    education: 'S1 / D4',
    address: 'Jl. Asia Afrika No. 12, Bandung',
    whatsapp: '081234567890',
    photoUrl: 'https://res.cloudinary.com/gxpm0ac4/image/upload/dewi.jpg',
  };

  assert.equal(validateJobSeekerApplyEligibility(null, null, false, ref).code, 'UNAUTHENTICATED');
  assert.equal(validateJobSeekerApplyEligibility(null, null, true, ref).code, 'NOT_JOB_SEEKER');
  assert.equal(
    validateJobSeekerApplyEligibility({ role: 'employer', status: 'active', profileCompleted: true }, fullProfile, false, ref).code,
    'NOT_JOB_SEEKER'
  );
  assert.equal(
    validateJobSeekerApplyEligibility({ role: 'job_seeker', status: 'blocked', profileCompleted: true }, fullProfile, false, ref).code,
    'ACCOUNT_BLOCKED'
  );
  assert.equal(
    validateJobSeekerApplyEligibility({ role: 'job_seeker', status: 'active', profileCompleted: false }, { fullName: 'Dewi' }, false, ref).code,
    'PROFILE_INCOMPLETE'
  );
  const okRes = validateJobSeekerApplyEligibility(
    { role: 'job_seeker', status: 'active', profileCompleted: true },
    fullProfile,
    false,
    ref
  );
  assert.equal(okRes.eligible, true);
  assert.equal(okRes.code, 'OK');
});

test('mergeCompaniesWithAdminJobs includes admin-published companies equally as verified and deduplicates', () => {
  const registered = [
    {
      uid: 'emp-1',
      companyId: 'CKWI-11112222',
      companyName: 'PT Mandiri Jaya',
      slug: 'pt-mandiri-jaya',
      address: 'Jl. Sudirman No. 1',
      province: 'Jawa Barat',
      city: 'Karawang',
      district: 'Karawang Barat',
      phone: '08123456789',
      whatsapp: '08123456789',
      logoUrl: 'https://carikerjaan.web.id/favicon-192x192.png',
      description: 'Perusahaan terdaftar mandiri',
      verificationStatus: 'verified' as const,
      isActive: true,
      createdAt: '2026-12-01T00:00:00Z',
      updatedAt: '2026-12-01T00:00:00Z',
    },
  ];
  const jobs = [
    {
      id: 'job-dup',
      slug: 'operator-mandiri',
      employerUid: 'emp-1',
      companyId: 'CKWI-11112222',
      companyName: 'PT Mandiri Jaya',
      companySlug: 'pt-mandiri-jaya',
      companyLogoUrl: '',
      companyVerified: true,
      title: 'Operator',
      position: 'Operator',
      category: 'Manufaktur',
      description: 'Desc',
      requirements: 'Req',
      hideSalary: true,
      workAddress: 'Karawang',
      province: 'Jawa Barat',
      city: 'Karawang',
      district: 'Karawang Barat',
      minEducation: 'SMA/SMK',
      minAge: 18,
      maxAge: 35,
      jobType: 'Full Time' as const,
      workSystem: 'WFO' as const,
      applyMethod: 'whatsapp' as const,
      deadline: '2026-12-31',
      status: 'approved' as const,
      viewsCount: 0,
      savedCount: 0,
      publishedAt: '2026-12-05T00:00:00Z',
      createdAt: '2026-12-05T00:00:00Z',
      updatedAt: '2026-12-05T00:00:00Z',
    },
    {
      id: 'job-admin',
      slug: 'staff-gudang-nusantara',
      employerUid: 'admin-uid',
      companyId: 'CKWI-99887766',
      companyName: 'PT Nusantara Logistik',
      companySlug: 'resmi-pt-nusantara-logistik',
      companyLogoUrl: 'https://example.com/logo.png',
      companyVerified: true,
      title: 'Staff Gudang',
      position: 'Staff Gudang',
      category: 'Logistik',
      description: 'Desc',
      requirements: 'Req',
      hideSalary: true,
      workAddress: 'Bekasi Timur',
      province: 'Jawa Barat',
      city: 'Bekasi',
      district: 'Bekasi Timur',
      minEducation: 'SMA/SMK',
      minAge: 18,
      maxAge: 35,
      jobType: 'Full Time' as const,
      workSystem: 'WFO' as const,
      applyMethod: 'link' as const,
      applyUrl: 'https://karir.nusantara.co.id',
      deadline: '2026-12-31',
      status: 'approved' as const,
      viewsCount: 0,
      savedCount: 0,
      publishedAt: '2026-12-10T00:00:00Z',
      createdAt: '2026-12-10T00:00:00Z',
      updatedAt: '2026-12-10T00:00:00Z',
    },
  ];

  const merged = mergeCompaniesWithAdminJobs(registered, jobs);
  assert.equal(merged.length, 2);
  assert.equal(merged[0].companyName, 'PT Nusantara Logistik');
  assert.equal(merged[0].verificationStatus, 'verified');
  assert.equal(merged[0].slug, 'resmi-pt-nusantara-logistik');
  assert.equal(merged[1].companyName, 'PT Mandiri Jaya');
});

test('parseIndonesianWorkAddress extracts valid 5-digit Indonesian postalCode cleanly without false positives', () => {
  const withExplicitKodePos = parseIndonesianWorkAddress(
    'Jl. Raya Kujang Jaya, Desa Lamarantarung Blok Krupak, Kec. Cantigi, Kab. Indramayu, Kode Pos 45211',
    'Kab. Indramayu',
    'Jawa Barat'
  );
  assert.equal(withExplicitKodePos.postalCode, '45211');
  assert.equal(
    withExplicitKodePos.streetAddress,
    'Jl. Raya Kujang Jaya, Desa Lamarantarung Blok Krupak, Kec. Cantigi'
  );
  assert.equal(withExplicitKodePos.addressLocality, 'Kab. Indramayu');
  assert.equal(withExplicitKodePos.addressRegion, 'Jawa Barat');
  assert.equal(withExplicitKodePos.isPureRemote, false);

  const withTrailingZip = parseIndonesianWorkAddress(
    'Jl. Asia Afrika No. 12, Bandung, Jawa Barat 40111',
    'Bandung',
    'Jawa Barat'
  );
  assert.equal(withTrailingZip.postalCode, '40111');

  const streetNumberOnly = parseIndonesianWorkAddress(
    'Jl. Sudirman No. 12345, RT 00123, Jakarta Pusat',
    'Jakarta Pusat',
    'DKI Jakarta'
  );
  assert.equal(streetNumberOnly.postalCode, undefined);

  const pureRemote = parseIndonesianWorkAddress('Remote / Work From Home', 'Jakarta', 'DKI Jakarta');
  assert.equal(pureRemote.isPureRemote, false);
  const exactRemote = parseIndonesianWorkAddress('WFH', 'Jakarta', 'DKI Jakarta');
  assert.equal(exactRemote.isPureRemote, true);
});

test('buildClientJobPostingJsonLd and SEO title builders produce Google-compliant JobPosting data', () => {
  const physicalSchema = buildClientJobPostingJsonLd({
    title: 'Staff Administrasi',
    description: 'Mengelola dokumen perusahaan.',
    requirements: 'Minimal SMA/SMK.',
    publishedAt: '2026-12-01T08:00:00Z',
    deadline: '2026-12-31',
    jobType: 'Full Time',
    workSystem: 'WFO',
    companyName: 'PT Cantigi Jaya',
    companySlug: 'pt-cantigi-jaya',
    workAddress:
      'Jl. Raya Kujang Jaya, Desa Lamarantarung Blok Krupak, Kec. Cantigi, Kab. Indramayu, Kode Pos 45211',
    city: 'Indramayu',
    province: 'Jawa Barat',
    hideSalary: true,
  });
  const addr = (physicalSchema.jobLocation as { address: Record<string, unknown> }).address;
  assert.equal(addr.postalCode, '45211');
  assert.equal(addr.addressCountry, 'ID');
  assert.equal(addr.addressLocality, 'Indramayu');

  const remoteSchema = buildClientJobPostingJsonLd({
    title: 'Content Writer',
    description: 'Menulis artikel karir.',
    deadline: '2026-12-31',
    jobType: 'Freelance',
    workSystem: 'WFH',
    companyName: 'CariKerjaan Media',
    workAddress: 'Remote',
    city: 'Jakarta',
    province: 'DKI Jakarta',
  });
  assert.equal(remoteSchema.jobLocationType, 'TELECOMMUTE');
  assert.deepEqual(remoteSchema.applicantLocationRequirements, {
    '@type': 'Country',
    name: 'Indonesia',
  });
  assert.equal(remoteSchema.jobLocation, undefined);

  assert.equal(
    buildJobDetailSeoTitle({ title: 'Staff Administrasi', city: 'Indramayu' }),
    'Lowongan Kerja Staff Administrasi Indramayu — CariKerjaan.web.id'
  );
  assert.equal(
    buildJobDetailSeoTitle({
      title: 'Lowongan Kerja Operator Produksi Indramayu',
      city: 'Indramayu',
    }),
    'Lowongan Kerja Operator Produksi Indramayu — CariKerjaan.web.id'
  );
  assert.match(
    buildJobDetailSeoDescription({
      position: 'Staff Administrasi',
      companyName: 'PT Cantigi Jaya',
      city: 'Indramayu',
      province: 'Jawa Barat',
      minEducation: 'SMA / SMK / Sederajat',
    }),
    /Indramayu, Jawa Barat/
  );
});
