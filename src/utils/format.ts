import type { EmployerProfile, JobPosting, JobSeekerProfile } from '../types/models';

export function calculateAge(birthDate: string, referenceDate: Date = new Date()): number {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(birthDate)) return 0;
  const [yearStr, monthStr, dayStr] = birthDate.split('-');
  const birthYear = Number(yearStr);
  const birthMonth = Number(monthStr);
  const birthDay = Number(dayStr);
  if (!birthYear || !birthMonth || !birthDay) return 0;

  let age = referenceDate.getFullYear() - birthYear;
  const monthDiff = referenceDate.getMonth() + 1 - birthMonth;
  if (monthDiff < 0 || (monthDiff === 0 && referenceDate.getDate() < birthDay)) {
    age -= 1;
  }
  return age < 0 ? 0 : age;
}

export function calculateProfileCompleteness(profile: Partial<JobSeekerProfile>): number {
  const requiredChecks = [
    Boolean(profile.fullName && profile.fullName.trim().length >= 2),
    Boolean(profile.birthPlace && profile.birthPlace.trim().length >= 2),
    Boolean(profile.birthDate && /^\d{4}-\d{2}-\d{2}$/.test(profile.birthDate)),
    Boolean(profile.gender),
    Boolean(profile.education),
    Boolean(profile.address && profile.address.trim().length >= 5),
    Boolean(profile.whatsapp && profile.whatsapp.trim().length >= 8),
    Boolean(profile.photoUrl && profile.photoUrl.trim().length >= 10),
  ];
  const optionalChecks = [
    Boolean(profile.workExperience && profile.workExperience.trim().length > 0),
    Boolean(profile.skills && profile.skills.length > 0),
    Boolean(profile.bio && profile.bio.trim().length > 0),
    Boolean(
      (profile.cvUrl && profile.cvUrl.trim().length > 0) ||
        (profile.cvPublicId && profile.cvPublicId.trim().length > 0)
    ),
  ];
  const requiredScore = (requiredChecks.filter(Boolean).length / requiredChecks.length) * 70;
  const optionalScore = (optionalChecks.filter(Boolean).length / optionalChecks.length) * 30;
  return Math.round(requiredScore + optionalScore);
}

export function normalizeWhatsappNumber(rawPhone: string): string {
  const digits = rawPhone.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('0')) {
    return `62${digits.slice(1)}`;
  }
  if (digits.startsWith('62')) {
    return digits;
  }
  if (digits.startsWith('8')) {
    return `62${digits}`;
  }
  return digits;
}

export interface JobWhatsappApplicationInput {
  targetWhatsapp: string;
  applicantName: string;
  applicantBirthDate: string;
  applicantAddress: string;
  applicantEducation: string;
  positionName: string;
  companyName: string;
  companyId: string;
  referenceDate?: Date;
}

export function buildJobApplicationMessage(input: JobWhatsappApplicationInput): string {
  const age = calculateAge(input.applicantBirthDate, input.referenceDate);
  return [
    'Halo, saya tertarik untuk melamar pekerjaan melalui CariKerjaan.web.id.',
    '',
    'Berikut data saya:',
    '',
    `Nama: ${input.applicantName}`,
    `Umur: ${age} tahun`,
    `Alamat: ${input.applicantAddress}`,
    `Pendidikan terakhir: ${input.applicantEducation}`,
    `Posisi yang dilamar: ${input.positionName}`,
    `Perusahaan: ${input.companyName}`,
    `ID Perusahaan: ${input.companyId}`,
    '',
    'Saya mengetahui informasi lowongan ini melalui CariKerjaan.web.id.',
    '',
    'Terima kasih.',
  ].join('\n');
}

export function buildJobApplicationWhatsappUrl(input: JobWhatsappApplicationInput): string {
  const normalizedPhone = normalizeWhatsappNumber(input.targetWhatsapp);
  const message = buildJobApplicationMessage(input);
  return `https://wa.me/${normalizedPhone}?text=${encodeURIComponent(message)}`;
}

export function isValidEmail(email?: string): boolean {
  if (!email) return false;
  const trimmed = email.trim();
  if (trimmed.length < 5 || trimmed.length > 200) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed);
}

export interface JobEmailApplicationInput {
  targetEmail: string;
  applicantName: string;
  applicantBirthDate: string;
  applicantAddress: string;
  applicantEducation: string;
  positionName: string;
  companyName: string;
  companyId: string;
  referenceDate?: Date;
}

export function buildJobApplicationMailtoUrl(input: JobEmailApplicationInput): string {
  const cleanEmail = input.targetEmail.trim();
  if (!isValidEmail(cleanEmail)) return '';
  const subject = `Lamaran Pekerjaan: ${input.positionName} - ${input.applicantName}`;
  const body = buildJobApplicationMessage({
    ...input,
    targetWhatsapp: '',
  });
  return `mailto:${cleanEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function buildContactAdminWhatsappUrl(
  customMessage = 'Halo Admin CariKerjaan.web.id, saya ingin menghubungi Anda mengenai layanan website.'
): string {
  return `https://wa.me/6282379474173?text=${encodeURIComponent(customMessage)}`;
}

export function generateSlug(text: string): string {
  const normalized = text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
  return normalized || 'item';
}

export function generateCandidateCkwiId(): string {
  const randomNumber = Math.floor(10000000 + Math.random() * 90000000);
  return `CKWI-${randomNumber}`;
}

export function isValidCkwiId(value: string): boolean {
  return /^CKWI-\d{8}$/.test(value.trim());
}

export function formatRupiah(amount?: number): string {
  if (amount === undefined || amount === null || Number.isNaN(amount)) return '';
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatSalaryRange(min?: number, max?: number, hideSalary?: boolean): string {
  if (hideSalary) return 'Gaji dirahasiakan perusahaan';
  const hasMin = typeof min === 'number' && min > 0;
  const hasMax = typeof max === 'number' && max > 0;
  if (hasMin && hasMax) {
    return `${formatRupiah(min)} - ${formatRupiah(max)}`;
  }
  if (hasMin) {
    return `Mulai ${formatRupiah(min)}`;
  }
  if (hasMax) {
    return `Hingga ${formatRupiah(max)}`;
  }
  return 'Kompetitif (negosiasi)';
}

export function getTodayIsoDate(date: Date = new Date()): string {
  try {
    const formatted = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Jakarta',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(date);
    if (/^\d{4}-\d{2}-\d{2}$/.test(formatted)) {
      return formatted;
    }
  } catch {
    // Fallback to fixed UTC+7 offset calculation
  }
  const jakartaDate = new Date(date.getTime() + 7 * 60 * 60 * 1000);
  const year = jakartaDate.getUTCFullYear();
  const month = String(jakartaDate.getUTCMonth() + 1).padStart(2, '0');
  const day = String(jakartaDate.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function isJobExpired(deadline: string, referenceDate: Date = new Date()): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(deadline)) return false;
  const today = getTodayIsoDate(referenceDate);
  return deadline < today;
}

export function mapSchemaJobType(
  jobType?: string
): 'FULL_TIME' | 'PART_TIME' | 'CONTRACTOR' | 'INTERN' | 'OTHER' {
  switch (String(jobType || '').trim()) {
    case 'Full Time':
      return 'FULL_TIME';
    case 'Part Time':
      return 'PART_TIME';
    case 'Freelance':
    case 'Kontrak':
      return 'CONTRACTOR';
    case 'Magang':
      return 'INTERN';
    default:
      return 'OTHER';
  }
}

export function formatIndonesianDate(value?: string): string {
  if (!value) return '-';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(parsed);
}

export function formatRelativeUploadTime(
  publishedAt?: string,
  createdAt?: string,
  referenceDate: Date = new Date()
): string {
  const targetIso = (publishedAt || createdAt || '').trim();
  if (!targetIso) return '';
  const parsed = new Date(targetIso);
  if (Number.isNaN(parsed.getTime())) return '';

  const diffMs = referenceDate.getTime() - parsed.getTime();
  if (diffMs < 60_000) {
    return 'Baru saja';
  }

  const diffMinutes = Math.floor(diffMs / 60_000);
  if (diffMinutes < 60) {
    return `${diffMinutes} menit yang lalu`;
  }

  const diffHours = Math.floor(diffMs / 3_600_000);
  if (diffHours < 24) {
    return `${diffHours} jam yang lalu`;
  }

  const diffDays = Math.floor(diffMs / 86_400_000);
  if (diffDays < 30) {
    return `${diffDays} hari yang lalu`;
  }

  const diffMonths = Math.floor(diffDays / 30);
  if (diffMonths < 12) {
    return `${Math.max(1, diffMonths)} bulan yang lalu`;
  }

  const diffYears = Math.floor(diffDays / 365);
  return `${Math.max(1, diffYears)} tahun yang lalu`;
}

export function isSafeHttpUrl(url?: string): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

const ALLOWED_TAGS = new Set([
  'p',
  'h2',
  'h3',
  'h4',
  'ul',
  'ol',
  'li',
  'strong',
  'b',
  'em',
  'i',
  'blockquote',
  'a',
  'br',
  'hr',
]);

export function sanitizeRichHtml(inputHtml: string): string {
  if (!inputHtml) return '';
  let cleaned = inputHtml
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?>[\s\S]*?<\/style>/gi, '')
    .replace(/<iframe[\s\S]*?>[\s\S]*?<\/iframe>/gi, '')
    .replace(/<object[\s\S]*?>[\s\S]*?<\/object>/gi, '')
    .replace(/<embed[\s\S]*?>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '');

  cleaned = cleaned.replace(/<\/?([a-zA-Z0-9]+)([^>]*)>/g, (fullMatch, rawTag, rawAttrs) => {
    const tag = String(rawTag).toLowerCase();
    if (!ALLOWED_TAGS.has(tag)) {
      return '';
    }
    const isClosing = fullMatch.startsWith('</');
    if (isClosing) {
      return `</${tag}>`;
    }
    if (tag === 'br' || tag === 'hr') {
      return `<${tag} />`;
    }
    if (tag === 'a') {
      const hrefMatch = String(rawAttrs).match(/href\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
      const rawHref = hrefMatch ? (hrefMatch[1] || hrefMatch[2] || hrefMatch[3] || '').trim() : '';
      if (isSafeHttpUrl(rawHref)) {
        const safeHref = rawHref.replace(/"/g, '&quot;');
        return `<a href="${safeHref}" target="_blank" rel="noopener noreferrer">`;
      }
      return '<a>';
    }
    return `<${tag}>`;
  });

  return cleaned.trim();
}

export function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}

export function isPrioritySubscriptionActive(
  subscription?: { status?: string; endDate?: string } | null,
  referenceDate: Date = new Date()
): boolean {
  if (!subscription || subscription.status !== 'active' || !subscription.endDate) {
    return false;
  }
  const endMs = Date.parse(subscription.endDate);
  return !Number.isNaN(endMs) && endMs > referenceDate.getTime();
}

export function validateJobSeekerPriorityEligibility(
  userAccount?: { role?: string; status?: string; profileCompleted?: boolean } | null,
  profile?: Partial<JobSeekerProfile> | null,
  referenceDate: Date = new Date()
): {
  eligible: boolean;
  code: 'OK' | 'UNAUTHENTICATED' | 'ACCOUNT_BLOCKED' | 'NOT_JOB_SEEKER' | 'PROFILE_INCOMPLETE';
  reason: string;
  missingFields: Array<{ key: string; label: string }>;
} {
  if (!userAccount) {
    return {
      eligible: false,
      code: 'NOT_JOB_SEEKER',
      reason: 'Paket CariKerjaan PRIORITY hanya tersedia untuk akun Pencari Kerja.',
      missingFields: [],
    };
  }
  if (userAccount.status === 'blocked') {
    return {
      eligible: false,
      code: 'ACCOUNT_BLOCKED',
      reason: 'Akun Anda sedang diblokir oleh administrator.',
      missingFields: [],
    };
  }
  if (userAccount.role !== 'job_seeker') {
    const label = userAccount.role === 'employer' ? 'Penerbit Lowongan' : 'Administrator';
    return {
      eligible: false,
      code: 'NOT_JOB_SEEKER',
      reason: `Akun Anda terdaftar sebagai ${label}. Paket CariKerjaan PRIORITY dikhususkan hanya untuk Pencari Kerja.`,
      missingFields: [],
    };
  }

  const missingFields: Array<{ key: string; label: string }> = [];
  const p = profile || {};
  if (!p.fullName || p.fullName.trim().length < 2) {
    missingFields.push({ key: 'fullName', label: 'Nama Lengkap' });
  }
  if (!p.birthPlace || p.birthPlace.trim().length < 2) {
    missingFields.push({ key: 'birthPlace', label: 'Tempat Lahir' });
  }
  const birthDate = (p.birthDate || '').trim();
  const age = calculateAge(birthDate, referenceDate);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(birthDate) || age < 15 || age > 90) {
    missingFields.push({ key: 'birthDate', label: 'Tanggal Lahir (usia 15–90 tahun)' });
  }
  if (p.gender !== 'Laki-laki' && p.gender !== 'Perempuan') {
    missingFields.push({ key: 'gender', label: 'Jenis Kelamin' });
  }
  if (!p.education || p.education.trim().length < 2) {
    missingFields.push({ key: 'education', label: 'Pendidikan Terakhir' });
  }
  if (!p.address || p.address.trim().length < 5) {
    missingFields.push({ key: 'address', label: 'Alamat Domisili Lengkap' });
  }
  const rawWa = (p.whatsapp || '').trim();
  const normWa = normalizeWhatsappNumber(rawWa);
  if (rawWa.length < 8 || !normWa.startsWith('628') || normWa.length < 10) {
    missingFields.push({ key: 'whatsapp', label: 'Nomor WhatsApp Aktif' });
  }
  if (!p.photoUrl || p.photoUrl.trim().length < 10) {
    missingFields.push({ key: 'photoUrl', label: 'Foto Profil Formal' });
  }

  if (!profile || missingFields.length > 0 || !userAccount.profileCompleted) {
    return {
      eligible: false,
      code: 'PROFILE_INCOMPLETE',
      reason:
        missingFields.length > 0
          ? `Lengkapi kolom profil wajib berikut sebelum berlangganan: ${missingFields.map((m) => m.label).join(', ')}.`
          : 'Silakan simpan dan lengkapi profil Pencari Kerja Anda terlebih dahulu.',
      missingFields,
    };
  }

  return {
    eligible: true,
    code: 'OK',
    reason: 'Memenuhi syarat langganan CariKerjaan PRIORITY.',
    missingFields: [],
  };
}

export function sanitizeInternalRedirect(rawRedirect?: string | null, fallback = ''): string {
  if (!rawRedirect) return fallback;
  const trimmed = rawRedirect.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//')) {
    return fallback;
  }
  return trimmed;
}

export function validateJobSeekerApplyEligibility(
  userAccount?: { role?: string; status?: string; profileCompleted?: boolean } | null,
  profile?: Partial<JobSeekerProfile> | null,
  isAdmin = false,
  referenceDate: Date = new Date()
): {
  eligible: boolean;
  code: 'OK' | 'UNAUTHENTICATED' | 'ACCOUNT_BLOCKED' | 'NOT_JOB_SEEKER' | 'PROFILE_INCOMPLETE';
  reason: string;
  missingFields: Array<{ key: string; label: string }>;
} {
  if (!userAccount && isAdmin) {
    return {
      eligible: false,
      code: 'NOT_JOB_SEEKER',
      reason: 'Akun Administrator tidak dapat melamar pekerjaan. Gunakan akun Pencari Kerja.',
      missingFields: [],
    };
  }
  if (!userAccount) {
    return {
      eligible: false,
      code: 'UNAUTHENTICATED',
      reason: 'Silakan daftar dan masuk dengan akun Pencari Kerja terlebih dahulu untuk melamar.',
      missingFields: [],
    };
  }
  if (userAccount.role === 'employer') {
    return {
      eligible: false,
      code: 'NOT_JOB_SEEKER',
      reason: 'Akun Penerbit Lowongan tidak dapat melamar pekerjaan. Gunakan akun Pencari Kerja.',
      missingFields: [],
    };
  }
  if (userAccount.role !== 'job_seeker') {
    return {
      eligible: false,
      code: 'NOT_JOB_SEEKER',
      reason: 'Hanya akun Pencari Kerja yang dapat melamar pekerjaan.',
      missingFields: [],
    };
  }

  const baseCheck = validateJobSeekerPriorityEligibility(userAccount, profile, referenceDate);
  if (!baseCheck.eligible) {
    return {
      ...baseCheck,
      reason:
        baseCheck.code === 'PROFILE_INCOMPLETE'
          ? baseCheck.missingFields.length > 0
            ? `Lengkapi data profil wajib berikut sebelum melamar: ${baseCheck.missingFields.map((m) => m.label).join(', ')}.`
            : 'Silakan lengkapi dan simpan profil Pencari Kerja Anda terlebih dahulu sebelum melamar.'
          : baseCheck.reason,
    };
  }

  return {
    eligible: true,
    code: 'OK',
    reason: 'Profil lengkap dan siap melamar pekerjaan.',
    missingFields: [],
  };
}

export function mergeCompaniesWithAdminJobs(
  employers: EmployerProfile[],
  approvedJobs: JobPosting[]
): EmployerProfile[] {
  const result: EmployerProfile[] = [];
  const seenSlugs = new Set<string>();
  const seenNames = new Set<string>();

  for (const emp of employers) {
    if (emp.isActive === false) continue;
    result.push(emp);
    if (emp.slug) seenSlugs.add(emp.slug.toLowerCase());
    if (emp.companyName) seenNames.add(emp.companyName.trim().toLowerCase());
  }

  const sortedJobs = [...approvedJobs].sort((a, b) =>
    (b.publishedAt || b.createdAt || '').localeCompare(a.publishedAt || a.createdAt || '')
  );

  for (const job of sortedJobs) {
    const slugKey = (job.companySlug || '').trim().toLowerCase();
    const nameKey = (job.companyName || '').trim().toLowerCase();
    if (!nameKey && !slugKey) continue;
    if ((slugKey && seenSlugs.has(slugKey)) || (nameKey && seenNames.has(nameKey))) {
      continue;
    }

    const fallbackSlug = slugKey || `resmi-${generateSlug(job.companyName)}`;
    seenSlugs.add(fallbackSlug);
    if (nameKey) seenNames.add(nameKey);

    result.push({
      uid: fallbackSlug,
      companyId: job.companyId || 'CKWI-00000000',
      companyName: job.companyName,
      slug: fallbackSlug,
      address: job.workAddress || `${job.city}, ${job.province}`,
      province: job.province,
      city: job.city,
      district: job.district,
      phone: job.whatsappNumber || '',
      whatsapp: job.whatsappNumber || '',
      logoUrl: job.companyLogoUrl || '',
      description: `Perusahaan resmi penerbit lowongan kerja ${job.companyName} di ${job.city}, ${job.province} yang terverifikasi dan terkurasi melalui CariKerjaan.web.id.`,
      verificationStatus:
        job.companyVerified || fallbackSlug.startsWith('resmi-') ? 'verified' : 'pending',
      isActive: true,
      createdAt: job.publishedAt || job.createdAt,
      updatedAt: job.updatedAt,
    });
  }

  return result.sort((a, b) =>
    (b.createdAt || '').localeCompare(a.createdAt || '')
  );
}

