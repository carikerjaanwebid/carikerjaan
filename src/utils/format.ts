import type { JobSeekerProfile } from '../types/models';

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
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function isJobExpired(deadline: string, referenceDate: Date = new Date()): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(deadline)) return false;
  const today = getTodayIsoDate(referenceDate);
  return deadline < today;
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
