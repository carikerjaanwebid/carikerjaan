import crypto from 'node:crypto';
import { SERVER_JOB_CATEGORIES } from '../categoriesCatalog.ts';
import {
  AdminFirestoreExecutor,
  SERVER_TIMESTAMP,
  generateFirestoreId,
} from './firestoreExecutor.ts';

export interface GroqToolDefinition {
  type: 'function';
  function: {
    name: string;
    description: string;
    parameters: {
      type: 'object';
      properties: Record<string, unknown>;
      required?: string[];
    };
  };
}

export interface PendingConfirmationItem {
  actionId: string;
  toolName: string;
  targetType: 'job' | 'article' | 'announcement' | 'category';
  targetId: string;
  targetLabel: string;
  args: Record<string, unknown>;
  warning: string;
}

export interface ToolExecutionContext {
  adminUid: string;
  adminEmail: string;
  db: AdminFirestoreExecutor;
  confirmedDeleteTargets?: Set<string>;
}

export interface ToolExecutionResult {
  ok: boolean;
  toolName: string;
  data?: unknown;
  error?: string;
  changedTarget?: string;
  requiresConfirmation?: PendingConfirmationItem;
}

export const DESTRUCTIVE_TOOL_NAMES = new Set([
  'deleteJob',
  'deleteArticle',
  'deleteAnnouncement',
  'deleteCategory',
]);

const VALID_JOB_TYPES = ['Full Time', 'Part Time', 'Freelance', 'Kontrak', 'Magang'] as const;
const VALID_WORK_SYSTEMS = ['WFO', 'WFH', 'Hybrid'] as const;
const VALID_JOB_STATUSES = ['draft', 'pending', 'approved', 'rejected', 'suspended', 'closed', 'expired'] as const;
const VALID_PUBLISH_STATUSES = ['draft', 'published'] as const;
const VALID_PRIORITIES = ['normal', 'tinggi', 'mendesak'] as const;

export function generateSlugServer(text: string): string {
  const normalized = String(text || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
  return normalized.slice(0, 180) || 'item';
}

export function sanitizePlainText(value: unknown, maxLen: number): string {
  return String(value ?? '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

export function sanitizeMultilineText(value: unknown, maxLen: number): string {
  return String(value ?? '')
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?>[\s\S]*?<\/style>/gi, '')
    .replace(/<[^>]*>/g, '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '')
    .trim()
    .slice(0, maxLen);
}

const ALLOWED_HTML_TAGS = new Set([
  'p', 'h2', 'h3', 'h4', 'ul', 'ol', 'li',
  'strong', 'b', 'em', 'i', 'blockquote', 'a', 'br', 'hr',
]);

export function sanitizeRichHtmlServer(inputHtml: string, maxLen = 30000): string {
  if (!inputHtml) return '';
  let cleaned = String(inputHtml)
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?>[\s\S]*?<\/style>/gi, '')
    .replace(/<iframe[\s\S]*?>[\s\S]*?<\/iframe>/gi, '')
    .replace(/<object[\s\S]*?>[\s\S]*?<\/object>/gi, '')
    .replace(/<embed[\s\S]*?>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '');

  cleaned = cleaned.replace(/<\/?([a-zA-Z0-9]+)([^>]*)>/g, (fullMatch, rawTag, rawAttrs) => {
    const tag = String(rawTag).toLowerCase();
    if (!ALLOWED_HTML_TAGS.has(tag)) return '';
    if (fullMatch.startsWith('</')) return `</${tag}>`;
    if (tag === 'br' || tag === 'hr') return `<${tag} />`;
    if (tag === 'a') {
      const hrefMatch = String(rawAttrs).match(/href\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
      const rawHref = hrefMatch ? (hrefMatch[1] || hrefMatch[2] || hrefMatch[3] || '').trim() : '';
      try {
        const parsed = new URL(rawHref);
        if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
          return `<a href="${rawHref.replace(/"/g, '&quot;')}" target="_blank" rel="noopener noreferrer">`;
        }
      } catch {
        return '<a>';
      }
      return '<a>';
    }
    return `<${tag}>`;
  });

  return cleaned.trim().slice(0, maxLen);
}

export function todayIsoDateServer(ref = new Date()): string {
  const y = ref.getUTCFullYear();
  const m = String(ref.getUTCMonth() + 1).padStart(2, '0');
  const d = String(ref.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDaysIsoDateServer(days: number, ref = new Date()): string {
  const target = new Date(ref.getTime() + days * 86400_000);
  return todayIsoDateServer(target);
}

export function resolveCategoryName(rawCategory: string): string {
  const needle = rawCategory.trim().toLowerCase();
  const exact = SERVER_JOB_CATEGORIES.find(
    (c) => c.name.toLowerCase() === needle || c.slug.toLowerCase() === needle
  );
  if (exact) return exact.name;
  const partial = SERVER_JOB_CATEGORIES.find(
    (c) =>
      c.name.toLowerCase().includes(needle) ||
      needle.includes(c.name.toLowerCase()) ||
      c.subcategories.some((s) => s.toLowerCase().includes(needle))
  );
  if (partial) return partial.name;
  return sanitizePlainText(rawCategory, 80) || 'Lainnya';
}

function isValidIsoDate(val: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(val);
}

function isValidSafeUrl(url: string): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

async function generateUniqueCkwiId(db: AdminFirestoreExecutor): Promise<string> {
  for (let i = 0; i < 6; i += 1) {
    const num = Math.floor(10000000 + Math.random() * 90000000);
    const candidate = `CKWI-${num}`;
    const existing = await db.getDoc('companyIds', candidate);
    if (!existing) return candidate;
  }
  return `CKWI-${String(Date.now()).slice(-8)}`;
}

async function writeAdminAuditLog(
  ctx: ToolExecutionContext,
  action: string,
  targetType: string,
  targetId: string,
  details: string
): Promise<void> {
  try {
    await ctx.db.createDoc('adminLogs', null, {
      adminUid: ctx.adminUid,
      adminEmail: ctx.adminEmail,
      action: sanitizePlainText(action, 100),
      targetType: sanitizePlainText(targetType, 60),
      targetId: sanitizePlainText(targetId, 128) || 'system',
      details: sanitizePlainText(details, 1000),
      createdAt: SERVER_TIMESTAMP,
    });
  } catch {
    // Non-blocking audit log safeguard
  }
}

export function analyzeContentSeoDeterministic(input: {
  title: string;
  content: string;
  metaTitle?: string;
  metaDescription?: string;
  keywords?: string;
  targetKeyword?: string;
}) {
  const title = sanitizePlainText(input.title, 200);
  const plainContent = sanitizePlainText(input.content, 50000);
  const metaTitle = sanitizePlainText(input.metaTitle || title, 200);
  const metaDescription = sanitizePlainText(input.metaDescription || '', 400);
  const keywords = sanitizePlainText(input.keywords || '', 400);
  const targetKeyword = sanitizePlainText(input.targetKeyword || keywords.split(',')[0] || '', 80).toLowerCase();

  const wordCount = plainContent ? plainContent.split(/\s+/).filter(Boolean).length : 0;
  const hasH2 = /<h2\b/i.test(input.content) || /^##\s+/m.test(input.content);
  const hasH3 = /<h3\b/i.test(input.content) || /^###\s+/m.test(input.content);

  let score = 0;
  const recommendations: string[] = [];

  if (title.length >= 25 && title.length <= 75) score += 15;
  else if (title.length >= 10) {
    score += 8;
    recommendations.push('Idealkan panjang judul utama antara 25-75 karakter agar kuat di hasil pencarian.');
  } else {
    recommendations.push('Judul terlalu pendek; tambahkan kata kunci utama posisi atau topik.');
  }

  if (metaTitle.length >= 30 && metaTitle.length <= 65) score += 15;
  else {
    score += metaTitle.length > 0 ? 7 : 0;
    recommendations.push('Optimalkan Meta Title menjadi 30-65 karakter agar tidak terpotong di Google.');
  }

  if (metaDescription.length >= 110 && metaDescription.length <= 160) score += 20;
  else if (metaDescription.length >= 50) {
    score += 10;
    recommendations.push('Meta Description idealnya 110-160 karakter dengan ajakan bertindak yang jelas.');
  } else {
    recommendations.push('Tambahkan Meta Description 110-160 karakter untuk meningkatkan CTR pencarian.');
  }

  if (wordCount >= 300) score += 20;
  else if (wordCount >= 120) {
    score += 12;
    recommendations.push('Tambahkan kedalaman konten (minimal 300 kata untuk artikel atau detail lengkap untuk loker).');
  } else {
    score += 5;
    recommendations.push('Konten masih terlalu singkat; lengkapi informasi inti agar relevan di mesin pencari.');
  }

  if (hasH2) score += 10;
  else recommendations.push('Gunakan subjudul H2 (<h2>) untuk memecah bagian penting konten.');

  if (hasH3) score += 5;

  if (keywords.length >= 5) score += 5;
  else recommendations.push('Isi daftar kata kunci SEO relevan (misal: loker indramayu, tips wawancara).');

  if (targetKeyword) {
    const inTitle = title.toLowerCase().includes(targetKeyword);
    const inBody = plainContent.toLowerCase().includes(targetKeyword);
    if (inTitle && inBody) score += 10;
    else if (inTitle || inBody) {
      score += 5;
      recommendations.push(`Sertakan kata kunci target "${targetKeyword}" di judul maupun isi konten.`);
    } else {
      recommendations.push(`Kata kunci target "${targetKeyword}" belum muncul pada judul dan isi konten.`);
    }
  } else {
    score += 5;
  }

  score = Math.min(100, Math.max(0, score));
  const grade = score >= 85 ? 'Sangat Baik' : score >= 65 ? 'Baik' : score >= 45 ? 'Cukup' : 'Perlu Perbaikan';

  return {
    score,
    grade,
    metrics: {
      titleLength: title.length,
      metaTitleLength: metaTitle.length,
      metaDescriptionLength: metaDescription.length,
      wordCount,
      hasH2,
      hasH3,
      targetKeyword: targetKeyword || null,
    },
    recommendations,
  };
}

export function generateSeoPackage(input: {
  type: 'job' | 'article' | 'news' | 'category';
  title: string;
  summaryOrDescription: string;
  city?: string;
  category?: string;
  keywords?: string;
}) {
  const cleanTitle = sanitizePlainText(input.title, 160);
  const cleanDesc = sanitizePlainText(input.summaryOrDescription, 400);
  const cleanCity = sanitizePlainText(input.city || '', 80);
  const cleanCategory = sanitizePlainText(input.category || '', 80);
  const slug = generateSlugServer(cleanCity ? `${cleanTitle} ${cleanCity}` : cleanTitle);

  const metaTitleBase =
    input.type === 'job' && cleanCity
      ? `${cleanTitle} ${cleanCity} - CariKerjaan.web.id`
      : `${cleanTitle} | CariKerjaan.web.id`;
  const metaTitle = metaTitleBase.slice(0, 68);

  const rawMetaDesc =
    input.type === 'job'
      ? `Lowongan ${cleanTitle}${cleanCity ? ` di ${cleanCity}` : ''}. ${cleanDesc} Lamar langsung di CariKerjaan.web.id.`
      : `${cleanDesc} Baca panduan karir & info kerja terbaru di CariKerjaan.web.id.`;
  const metaDescription = rawMetaDesc.slice(0, 158);

  const autoKeywords = Array.from(
    new Set(
      [
        input.keywords,
        cleanTitle.toLowerCase(),
        cleanCity ? `loker ${cleanCity.toLowerCase()}` : '',
        cleanCategory ? `lowongan ${cleanCategory.toLowerCase()}` : '',
        'carikerjaan.web.id',
        'lowongan kerja indonesia',
      ]
        .filter(Boolean)
        .flatMap((part) =>
          String(part)
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
        )
    )
  )
    .join(', ')
    .slice(0, 290);

  return {
    slug,
    metaTitle,
    metaDescription,
    keywords: autoKeywords,
  };
}

export const GROQ_TOOL_DEFINITIONS: GroqToolDefinition[] = [
  // A. LOWONGAN KERJA
  {
    type: 'function',
    function: {
      name: 'getJobs',
      description: 'Mengambil daftar lowongan kerja dari Firestore dengan filter opsional status, kategori, provinsi, atau kota.',
      parameters: {
        type: 'object',
        properties: {
          status: { type: 'string', enum: [...VALID_JOB_STATUSES] },
          category: { type: 'string' },
          province: { type: 'string' },
          city: { type: 'string' },
          limit: { type: 'number' },
        },
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'getJobById',
      description: 'Mengambil detail lengkap satu lowongan kerja berdasarkan jobId atau slug.',
      parameters: {
        type: 'object',
        properties: {
          jobIdOrSlug: { type: 'string', description: 'ID dokumen Firestore atau slug lowongan' },
        },
        required: ['jobIdOrSlug'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'createJob',
      description:
        'Membuat lowongan kerja baru (default status draft atau approved jika admin menginstruksikan langsung). Jangan mengarang data perusahaan resmi, link eksternal, atau kontak fiktif jika tidak tersedia; tandai perlu verifikasi.',
      parameters: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          position: { type: 'string' },
          companyName: { type: 'string' },
          companyId: { type: 'string', description: 'Opsional ID CKWI-XXXXXXXX jika perusahaan sudah terdaftar' },
          category: { type: 'string' },
          subcategory: { type: 'string' },
          description: { type: 'string', description: 'Minimal 20 karakter' },
          requirements: { type: 'string', description: 'Minimal 10 karakter' },
          salaryMin: { type: 'number' },
          salaryMax: { type: 'number' },
          hideSalary: { type: 'boolean' },
          workAddress: { type: 'string' },
          province: { type: 'string' },
          city: { type: 'string' },
          district: { type: 'string' },
          minEducation: { type: 'string' },
          minAge: { type: 'number' },
          maxAge: { type: 'number' },
          experience: { type: 'string' },
          headcount: { type: 'number' },
          jobType: { type: 'string', enum: [...VALID_JOB_TYPES] },
          workSystem: { type: 'string', enum: [...VALID_WORK_SYSTEMS] },
          whatsappNumber: { type: 'string', description: 'Minimal 8 digit; jika belum ada beri 00000000 sebagai draft' },
          deadline: { type: 'string', description: 'Format YYYY-MM-DD' },
          status: { type: 'string', enum: ['draft', 'pending', 'approved'] },
        },
        required: ['title', 'position', 'companyName', 'category', 'description', 'requirements', 'province', 'city'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'updateJob',
      description: 'Memperbarui data lowongan kerja yang sudah ada berdasarkan jobId.',
      parameters: {
        type: 'object',
        properties: {
          jobId: { type: 'string' },
          title: { type: 'string' },
          position: { type: 'string' },
          companyName: { type: 'string' },
          category: { type: 'string' },
          subcategory: { type: 'string' },
          description: { type: 'string' },
          requirements: { type: 'string' },
          salaryMin: { type: 'number' },
          salaryMax: { type: 'number' },
          hideSalary: { type: 'boolean' },
          workAddress: { type: 'string' },
          province: { type: 'string' },
          city: { type: 'string' },
          district: { type: 'string' },
          minEducation: { type: 'string' },
          minAge: { type: 'number' },
          maxAge: { type: 'number' },
          experience: { type: 'string' },
          headcount: { type: 'number' },
          jobType: { type: 'string', enum: [...VALID_JOB_TYPES] },
          workSystem: { type: 'string', enum: [...VALID_WORK_SYSTEMS] },
          whatsappNumber: { type: 'string' },
          deadline: { type: 'string' },
          status: { type: 'string', enum: [...VALID_JOB_STATUSES] },
        },
        required: ['jobId'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'deleteJob',
      description: 'Menghapus permanen satu lowongan kerja. Tindakan ini membutuhkan konfirmasi eksplisit admin.',
      parameters: {
        type: 'object',
        properties: {
          jobId: { type: 'string' },
        },
        required: ['jobId'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'publishJob',
      description: 'Mempublikasikan (menyetujui status -> approved) lowongan kerja setelah memvalidasi kelengkapan datanya.',
      parameters: {
        type: 'object',
        properties: {
          jobId: { type: 'string' },
        },
        required: ['jobId'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'unpublishJob',
      description: 'Menurunkan atau menangguhkan penayangan lowongan kerja dari publik.',
      parameters: {
        type: 'object',
        properties: {
          jobId: { type: 'string' },
          targetStatus: { type: 'string', enum: ['draft', 'closed', 'suspended', 'rejected'] },
          reason: { type: 'string' },
        },
        required: ['jobId'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'getPendingJobs',
      description: 'Mengambil daftar lowongan kerja yang sedang menunggu moderasi (status pending).',
      parameters: {
        type: 'object',
        properties: {
          limit: { type: 'number' },
        },
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'searchJobs',
      description: 'Mencari lowongan kerja berdasarkan kata kunci judul, posisi, perusahaan, kategori, atau kota.',
      parameters: {
        type: 'object',
        properties: {
          query: { type: 'string' },
          status: { type: 'string', enum: [...VALID_JOB_STATUSES] },
          category: { type: 'string' },
          city: { type: 'string' },
          limit: { type: 'number' },
        },
        required: ['query'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'getExpiredJobs',
      description: 'Mengambil daftar lowongan yang sudah melewati tanggal batas lamaran atau berstatus expired.',
      parameters: {
        type: 'object',
        properties: {
          limit: { type: 'number' },
        },
      },
    },
  },

  // B. ARTIKEL & KONTEN
  {
    type: 'function',
    function: {
      name: 'createArticle',
      description: 'Membuat artikel karir baru (draft atau published) beserta metadata SEO.',
      parameters: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          summary: { type: 'string' },
          content: { type: 'string', description: 'Konten HTML/teks bersih minimal 20 karakter' },
          slug: { type: 'string' },
          thumbnailUrl: { type: 'string' },
          metaTitle: { type: 'string' },
          metaDescription: { type: 'string' },
          keywords: { type: 'string' },
          author: { type: 'string' },
          status: { type: 'string', enum: [...VALID_PUBLISH_STATUSES] },
        },
        required: ['title', 'summary', 'content'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'updateArticle',
      description: 'Memperbarui artikel yang sudah ada berdasarkan articleId.',
      parameters: {
        type: 'object',
        properties: {
          articleId: { type: 'string' },
          title: { type: 'string' },
          summary: { type: 'string' },
          content: { type: 'string' },
          slug: { type: 'string' },
          thumbnailUrl: { type: 'string' },
          metaTitle: { type: 'string' },
          metaDescription: { type: 'string' },
          keywords: { type: 'string' },
          author: { type: 'string' },
          status: { type: 'string', enum: [...VALID_PUBLISH_STATUSES] },
        },
        required: ['articleId'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'deleteArticle',
      description: 'Menghapus artikel secara permanen. Membutuhkan konfirmasi eksplisit administrator.',
      parameters: {
        type: 'object',
        properties: {
          articleId: { type: 'string' },
        },
        required: ['articleId'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'publishArticle',
      description: 'Mempublikasikan artikel draft menjadi status published.',
      parameters: {
        type: 'object',
        properties: {
          articleId: { type: 'string' },
        },
        required: ['articleId'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'getArticles',
      description: 'Mengambil daftar artikel karir dengan filter status opsional.',
      parameters: {
        type: 'object',
        properties: {
          status: { type: 'string', enum: [...VALID_PUBLISH_STATUSES] },
          limit: { type: 'number' },
        },
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'getArticleById',
      description: 'Mengambil detail lengkap satu artikel berdasarkan ID atau slug.',
      parameters: {
        type: 'object',
        properties: {
          articleIdOrSlug: { type: 'string' },
        },
        required: ['articleIdOrSlug'],
      },
    },
  },

  // C. PERUSAHAAN
  {
    type: 'function',
    function: {
      name: 'getCompanies',
      description: 'Mengambil daftar profil perusahaan/penerbit lowongan dengan filter status verifikasi atau provinsi.',
      parameters: {
        type: 'object',
        properties: {
          verificationStatus: { type: 'string', enum: ['pending', 'verified', 'rejected', 'revoked'] },
          isActive: { type: 'boolean' },
          province: { type: 'string' },
          limit: { type: 'number' },
        },
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'getCompanyById',
      description: 'Mengambil detail perusahaan berdasarkan UID, ID CKWI-XXXXXXXX, atau slug perusahaan.',
      parameters: {
        type: 'object',
        properties: {
          companyIdOrUid: { type: 'string' },
        },
        required: ['companyIdOrUid'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'createCompany',
      description: 'Mendaftarkan profil perusahaan baru dengan ID unik CKWI-XXXXXXXX secara atomik.',
      parameters: {
        type: 'object',
        properties: {
          companyName: { type: 'string' },
          address: { type: 'string' },
          province: { type: 'string' },
          city: { type: 'string' },
          district: { type: 'string' },
          phone: { type: 'string' },
          whatsapp: { type: 'string' },
          website: { type: 'string' },
          logoUrl: { type: 'string' },
          description: { type: 'string' },
          verificationStatus: { type: 'string', enum: ['pending', 'verified'] },
        },
        required: ['companyName', 'address', 'province', 'city', 'district', 'phone', 'whatsapp', 'description'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'updateCompany',
      description: 'Memperbarui data profil perusahaan berdasarkan uid.',
      parameters: {
        type: 'object',
        properties: {
          uid: { type: 'string' },
          companyName: { type: 'string' },
          address: { type: 'string' },
          province: { type: 'string' },
          city: { type: 'string' },
          district: { type: 'string' },
          phone: { type: 'string' },
          whatsapp: { type: 'string' },
          website: { type: 'string' },
          description: { type: 'string' },
          isActive: { type: 'boolean' },
        },
        required: ['uid'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'verifyCompany',
      description: 'Mengubah status verifikasi perusahaan (verified, rejected, revoked, pending).',
      parameters: {
        type: 'object',
        properties: {
          uid: { type: 'string' },
          verificationStatus: { type: 'string', enum: ['verified', 'rejected', 'revoked', 'pending'] },
          reason: { type: 'string' },
          isActive: { type: 'boolean' },
        },
        required: ['uid', 'verificationStatus'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'searchCompanies',
      description: 'Mencari perusahaan berdasarkan nama, CKWI ID, atau kota.',
      parameters: {
        type: 'object',
        properties: {
          query: { type: 'string' },
          limit: { type: 'number' },
        },
        required: ['query'],
      },
    },
  },

  // D. KATEGORI
  {
    type: 'function',
    function: {
      name: 'getCategories',
      description: 'Mengambil daftar kategori pekerjaan dan jumlah lowongan aktif per kategori.',
      parameters: {
        type: 'object',
        properties: {
          includeInactive: { type: 'boolean' },
          search: { type: 'string' },
        },
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'createCategory',
      description: 'Menambahkan kategori pekerjaan baru beserta daftar subkategori opsional.',
      parameters: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          slug: { type: 'string' },
          iconName: { type: 'string' },
          subcategories: { type: 'array', items: { type: 'string' } },
          isActive: { type: 'boolean' },
          order: { type: 'number' },
        },
        required: ['name'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'updateCategory',
      description: 'Memperbarui kategori pekerjaan yang sudah ada.',
      parameters: {
        type: 'object',
        properties: {
          categoryId: { type: 'string' },
          name: { type: 'string' },
          slug: { type: 'string' },
          iconName: { type: 'string' },
          subcategories: { type: 'array', items: { type: 'string' } },
          isActive: { type: 'boolean' },
          order: { type: 'number' },
        },
        required: ['categoryId'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'deleteCategory',
      description: 'Menghapus kategori pekerjaan dari database. Membutuhkan konfirmasi eksplisit admin.',
      parameters: {
        type: 'object',
        properties: {
          categoryId: { type: 'string' },
        },
        required: ['categoryId'],
      },
    },
  },

  // E. PELAMAR
  {
    type: 'function',
    function: {
      name: 'getApplicants',
      description: 'Mengambil daftar profil pencari kerja terdaftar (jobSeekers) dengan filter pendidikan opsional.',
      parameters: {
        type: 'object',
        properties: {
          education: { type: 'string' },
          limit: { type: 'number' },
        },
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'getApplicantById',
      description: 'Mengambil detail pencari kerja berdasarkan UID.',
      parameters: {
        type: 'object',
        properties: {
          uid: { type: 'string' },
        },
        required: ['uid'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'searchApplicants',
      description: 'Mencari pencari kerja berdasarkan nama, keahlian, pendidikan, atau domisili.',
      parameters: {
        type: 'object',
        properties: {
          query: { type: 'string' },
          education: { type: 'string' },
          limit: { type: 'number' },
        },
        required: ['query'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'getApplicationStatistics',
      description: 'Mengambil statistik nyata pencari kerja, kelengkapan profil, lowongan tersimpan (savedJobs), dan total tampilan lowongan.',
      parameters: {
        type: 'object',
        properties: {},
      },
    },
  },

  // F. DASHBOARD & ANALITIK
  {
    type: 'function',
    function: {
      name: 'getDashboardStatistics',
      description: 'Mengambil ringkasan statistik utama platform CariKerjaan.web.id secara realtime.',
      parameters: {
        type: 'object',
        properties: {},
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'getJobStatistics',
      description: 'Mengambil analitik lowongan berdasarkan status, kategori terbanyak, kota, tipe kerja, dan sistem kerja.',
      parameters: {
        type: 'object',
        properties: {},
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'getCompanyStatistics',
      description: 'Mengambil analitik perusahaan berdasarkan status verifikasi, keaktifan, dan provinsi.',
      parameters: {
        type: 'object',
        properties: {},
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'getWebsiteActivity',
      description: 'Mengambil riwayat aktivitas terbaru dari adminLogs, aiActivityLogs, laporan terbaru, dan lowongan terbaru.',
      parameters: {
        type: 'object',
        properties: {
          limit: { type: 'number' },
        },
      },
    },
  },

  // G. SEO
  {
    type: 'function',
    function: {
      name: 'generateSEO',
      description: 'Menghasilkan slug, metaTitle, metaDescription, dan keywords SEO teroptimasi untuk konten CariKerjaan.web.id.',
      parameters: {
        type: 'object',
        properties: {
          type: { type: 'string', enum: ['job', 'article', 'news', 'category'] },
          title: { type: 'string' },
          summaryOrDescription: { type: 'string' },
          city: { type: 'string' },
          category: { type: 'string' },
          keywords: { type: 'string' },
        },
        required: ['type', 'title', 'summaryOrDescription'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'updateSEO',
      description: 'Memperbarui metadata SEO (slug, metaTitle, metaDescription, keywords) pada artikel, berita CariKabar, atau pengaturan situs.',
      parameters: {
        type: 'object',
        properties: {
          targetType: { type: 'string', enum: ['article', 'news', 'siteSettings'] },
          targetId: { type: 'string', description: 'ID dokumen artikel/news, atau "general" untuk siteSettings' },
          slug: { type: 'string' },
          metaTitle: { type: 'string' },
          metaDescription: { type: 'string' },
          keywords: { type: 'string' },
          googleSearchConsoleVerification: { type: 'string' },
        },
        required: ['targetType', 'targetId'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'analyzeContentSEO',
      description: 'Menganalisis kualitas SEO sebuah judul, konten, dan metadata lalu memberikan skor 0-100 serta saran perbaikan.',
      parameters: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          content: { type: 'string' },
          metaTitle: { type: 'string' },
          metaDescription: { type: 'string' },
          keywords: { type: 'string' },
          targetKeyword: { type: 'string' },
        },
        required: ['title', 'content'],
      },
    },
  },

  // H. SISTEM ADMIN & PENGUMUMAN
  {
    type: 'function',
    function: {
      name: 'getAdminActivityLogs',
      description: 'Mengambil riwayat catatan aktivitas administrator terbaru dari koleksi adminLogs.',
      parameters: {
        type: 'object',
        properties: {
          limit: { type: 'number' },
        },
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'createAnnouncement',
      description: 'Membuat pengumuman resmi platform (draft atau published).',
      parameters: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          content: { type: 'string' },
          slug: { type: 'string' },
          imageUrl: { type: 'string' },
          priority: { type: 'string', enum: [...VALID_PRIORITIES] },
          status: { type: 'string', enum: [...VALID_PUBLISH_STATUSES] },
          expiresAt: { type: 'string', description: 'Opsional YYYY-MM-DD' },
        },
        required: ['title', 'content'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'getAnnouncements',
      description: 'Mengambil daftar pengumuman platform.',
      parameters: {
        type: 'object',
        properties: {
          status: { type: 'string', enum: [...VALID_PUBLISH_STATUSES] },
          limit: { type: 'number' },
        },
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'updateAnnouncement',
      description: 'Memperbarui pengumuman yang ada berdasarkan announcementId.',
      parameters: {
        type: 'object',
        properties: {
          announcementId: { type: 'string' },
          title: { type: 'string' },
          content: { type: 'string' },
          slug: { type: 'string' },
          imageUrl: { type: 'string' },
          priority: { type: 'string', enum: [...VALID_PRIORITIES] },
          status: { type: 'string', enum: [...VALID_PUBLISH_STATUSES] },
          expiresAt: { type: 'string' },
        },
        required: ['announcementId'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'deleteAnnouncement',
      description: 'Menghapus pengumuman secara permanen. Membutuhkan konfirmasi eksplisit admin.',
      parameters: {
        type: 'object',
        properties: {
          announcementId: { type: 'string' },
        },
        required: ['announcementId'],
      },
    },
  },
];

function summarizeJob(j: Record<string, unknown>) {
  return {
    id: j.id,
    slug: j.slug,
    title: j.title,
    position: j.position,
    companyName: j.companyName,
    companyId: j.companyId,
    companyVerified: Boolean(j.companyVerified),
    category: j.category,
    subcategory: j.subcategory || '',
    province: j.province,
    city: j.city,
    district: j.district,
    jobType: j.jobType,
    workSystem: j.workSystem,
    minEducation: j.minEducation,
    salaryMin: j.salaryMin ?? null,
    salaryMax: j.salaryMax ?? null,
    hideSalary: Boolean(j.hideSalary),
    deadline: j.deadline,
    status: j.status,
    viewsCount: Number(j.viewsCount || 0),
    savedCount: Number(j.savedCount || 0),
    createdAt: j.createdAt || '',
    updatedAt: j.updatedAt || '',
  };
}

function summarizeCompany(c: Record<string, unknown>) {
  return {
    uid: c.uid || c.id,
    companyId: c.companyId,
    companyName: c.companyName,
    slug: c.slug,
    province: c.province,
    city: c.city,
    district: c.district,
    verificationStatus: c.verificationStatus,
    isActive: c.isActive !== false,
    createdAt: c.createdAt || '',
  };
}

function summarizeApplicant(s: Record<string, unknown>, email?: string) {
  return {
    uid: s.uid || s.id,
    fullName: s.fullName,
    email: email || '',
    gender: s.gender,
    education: s.education,
    birthDate: s.birthDate,
    address: s.address,
    skills: Array.isArray(s.skills) ? s.skills : [],
    completeness: Number(s.completeness || 0),
    hasCv: Boolean(s.cvUrl || s.cvPublicId),
    createdAt: s.createdAt || '',
  };
}

export async function executeAgentTool(
  toolName: string,
  rawArgs: Record<string, unknown>,
  ctx: ToolExecutionContext
): Promise<ToolExecutionResult> {
  const args = rawArgs && typeof rawArgs === 'object' ? rawArgs : {};
  const { db } = ctx;

  try {
    switch (toolName) {
      // ================== A. LOWONGAN KERJA ==================
      case 'getJobs': {
        const limitNum = Math.min(Math.max(Number(args.limit || 25), 1), 100);
        const all = await db.listDocs('jobs', {
          orderBy: { field: 'createdAt', direction: 'DESCENDING' },
          limit: 300,
        });
        const filtered = all.filter((j) => {
          if (args.status && j.status !== args.status) return false;
          if (args.category && !String(j.category || '').toLowerCase().includes(String(args.category).toLowerCase())) return false;
          if (args.province && !String(j.province || '').toLowerCase().includes(String(args.province).toLowerCase())) return false;
          if (args.city && !String(j.city || '').toLowerCase().includes(String(args.city).toLowerCase())) return false;
          return true;
        });
        return {
          ok: true,
          toolName,
          data: {
            totalMatched: filtered.length,
            jobs: filtered.slice(0, limitNum).map(summarizeJob),
          },
        };
      }

      case 'getJobById': {
        const needle = sanitizePlainText(args.jobIdOrSlug, 200);
        if (!needle) return { ok: false, toolName, error: 'jobIdOrSlug wajib diisi.' };
        let doc = await db.getDoc('jobs', needle);
        if (!doc) {
          const matched = await db.listDocs('jobs', {
            filters: [{ field: 'slug', op: 'EQUAL', value: needle }],
            limit: 1,
          });
          doc = matched[0] || null;
        }
        if (!doc) return { ok: false, toolName, error: `Lowongan "${needle}" tidak ditemukan.` };
        return { ok: true, toolName, data: doc };
      }

      case 'createJob': {
        const title = sanitizePlainText(args.title, 160);
        const position = sanitizePlainText(args.position, 120);
        const companyName = sanitizePlainText(args.companyName, 150);
        const description = sanitizeMultilineText(args.description, 10000);
        const requirements = sanitizeMultilineText(args.requirements, 6000);
        const province = sanitizePlainText(args.province, 100);
        const city = sanitizePlainText(args.city, 100);
        const district = sanitizePlainText(args.district || city, 100) || city;
        const workAddress = sanitizePlainText(args.workAddress || `${district}, ${city}, ${province}`, 300);

        if (title.length < 3 || position.length < 2) {
          return { ok: false, toolName, error: 'Judul lowongan (min 3 karakter) dan posisi (min 2 karakter) wajib diisi.' };
        }
        if (companyName.length < 2) {
          return { ok: false, toolName, error: 'Nama perusahaan wajib diisi (min 2 karakter).' };
        }
        if (description.length < 20 || requirements.length < 10) {
          return { ok: false, toolName, error: 'Deskripsi minimal 20 karakter dan persyaratan minimal 10 karakter.' };
        }
        if (province.length < 2 || city.length < 2) {
          return { ok: false, toolName, error: 'Provinsi dan kota wajib diisi.' };
        }

        const requestedCompanyId = sanitizePlainText(args.companyId || '', 20).toUpperCase();
        let linkedCompany: Record<string, unknown> | null = null;
        if (requestedCompanyId && /^CKWI-\d{8}$/.test(requestedCompanyId)) {
          const found = await db.listDocs('employers', {
            filters: [{ field: 'companyId', op: 'EQUAL', value: requestedCompanyId }],
            limit: 1,
          });
          linkedCompany = found[0] || null;
        } else {
          const byName = await db.listDocs('employers', { limit: 150 });
          linkedCompany =
            byName.find((e) => String(e.companyName || '').toLowerCase() === companyName.toLowerCase()) || null;
        }

        const requestedStatus = String(args.status || 'draft');
        const status =
          requestedStatus === 'approved' || requestedStatus === 'pending' || requestedStatus === 'draft'
            ? requestedStatus
            : 'draft';

        const rawWa = String(args.whatsappNumber || linkedCompany?.whatsapp || '').replace(/\D/g, '');
        const whatsappNumber = rawWa.length >= 8 ? rawWa.slice(0, 20) : '00000000';
        const needsVerificationWarning = whatsappNumber === '00000000' || !linkedCompany;

        // Enforce anti-hallucination: never publish unverified placeholder contacts
        const finalStatus = status === 'approved' && whatsappNumber === '00000000' ? 'draft' : status;

        const jobId = generateFirestoreId('job');
        const slug = `${generateSlugServer(`${title}-${city}`)}-${jobId.slice(-6).toLowerCase()}`;
        const companyId = linkedCompany ? String(linkedCompany.companyId) : 'CKWI-00000000';
        const employerUid = linkedCompany ? String(linkedCompany.uid || linkedCompany.id) : ctx.adminUid;
        const companySlug = linkedCompany
          ? String(linkedCompany.slug || `resmi-${generateSlugServer(companyName)}`)
          : `resmi-${generateSlugServer(companyName)}`;
        const companyLogoUrl = linkedCompany && linkedCompany.logoUrl ? String(linkedCompany.logoUrl) : '';
        const companyVerified = linkedCompany ? linkedCompany.verificationStatus === 'verified' : false;

        const jobType = VALID_JOB_TYPES.includes(args.jobType as (typeof VALID_JOB_TYPES)[number])
          ? (args.jobType as string)
          : 'Full Time';
        const workSystem = VALID_WORK_SYSTEMS.includes(args.workSystem as (typeof VALID_WORK_SYSTEMS)[number])
          ? (args.workSystem as string)
          : 'WFO';
        const rawDeadline = sanitizePlainText(args.deadline || '', 10);
        const deadline = isValidIsoDate(rawDeadline) ? rawDeadline : addDaysIsoDateServer(30);
        const category = resolveCategoryName(String(args.category || 'Lainnya'));
        const subcategory = sanitizePlainText(args.subcategory || '', 80);
        const minEducation = sanitizePlainText(args.minEducation || 'SMA / SMK / Sederajat', 60);
        const minAge = Math.max(15, Math.min(80, Number(args.minAge || 18)));
        const maxAge = Math.max(minAge, Math.min(99, Number(args.maxAge || 45)));
        const experience = sanitizePlainText(args.experience || '', 200);
        const hideSalary = typeof args.hideSalary === 'boolean' ? args.hideSalary : !args.salaryMin && !args.salaryMax;

        const docPayload: Record<string, unknown> = {
          slug,
          employerUid,
          companyId,
          companyName,
          companySlug: companySlug.slice(0, 180),
          companyLogoUrl: companyLogoUrl.slice(0, 500),
          companyVerified,
          title,
          position,
          category,
          subcategory,
          description,
          requirements,
          hideSalary,
          workAddress,
          province,
          city,
          district,
          minEducation,
          minAge,
          maxAge,
          experience,
          jobType,
          workSystem,
          whatsappNumber,
          deadline,
          status: finalStatus,
          rejectionReason: '',
          viewsCount: 0,
          savedCount: 0,
          createdAt: SERVER_TIMESTAMP,
          updatedAt: SERVER_TIMESTAMP,
        };

        if (typeof args.salaryMin === 'number' && args.salaryMin > 0) {
          docPayload.salaryMin = Math.min(1_000_000_000, Math.round(args.salaryMin));
        }
        if (typeof args.salaryMax === 'number' && args.salaryMax > 0) {
          docPayload.salaryMax = Math.min(1_000_000_000, Math.round(args.salaryMax));
        }
        if (typeof args.headcount === 'number' && args.headcount >= 1) {
          docPayload.headcount = Math.min(1000, Math.round(args.headcount));
        }
        if (finalStatus === 'approved') {
          docPayload.publishedAt = SERVER_TIMESTAMP;
        }

        await db.createDoc('jobs', jobId, docPayload);
        const confirmed = await db.getDoc('jobs', jobId);
        await writeAdminAuditLog(
          ctx,
          finalStatus === 'approved' ? 'AI_TERBITKAN_LOKER' : 'AI_BUAT_DRAFT_LOKER',
          'job',
          jobId,
          `AI Agent membuat lowongan "${title}" (${companyName}, ${city}) dengan status ${finalStatus}.`
        );

        return {
          ok: true,
          toolName,
          changedTarget: `jobs/${jobId}`,
          data: {
            job: confirmed ? summarizeJob(confirmed) : { id: jobId, slug, title, status: finalStatus },
            publicUrl: `/lowongan/${slug}`,
            verificationWarning: needsVerificationWarning
              ? 'Perusahaan atau kontak WhatsApp belum terhubung ke penerbit terverifikasi; lengkapi/verifikasi sebelum publikasi final.'
              : null,
          },
        };
      }

      case 'updateJob': {
        const jobId = sanitizePlainText(args.jobId, 128);
        if (!jobId) return { ok: false, toolName, error: 'jobId wajib diisi.' };
        const existing = await db.getDoc('jobs', jobId);
        if (!existing) return { ok: false, toolName, error: `Lowongan "${jobId}" tidak ditemukan.` };

        const patch: Record<string, unknown> = { updatedAt: SERVER_TIMESTAMP };
        if (args.title !== undefined) patch.title = sanitizePlainText(args.title, 160);
        if (args.position !== undefined) patch.position = sanitizePlainText(args.position, 120);
        if (args.companyName !== undefined) {
          const cname = sanitizePlainText(args.companyName, 150);
          patch.companyName = cname;
          patch.companySlug = `resmi-${generateSlugServer(cname)}`.slice(0, 180);
        }
        if (args.category !== undefined) patch.category = resolveCategoryName(String(args.category));
        if (args.subcategory !== undefined) patch.subcategory = sanitizePlainText(args.subcategory, 80);
        if (args.description !== undefined) {
          const desc = sanitizeMultilineText(args.description, 10000);
          if (desc.length < 20) return { ok: false, toolName, error: 'Deskripsi minimal 20 karakter.' };
          patch.description = desc;
        }
        if (args.requirements !== undefined) {
          const req = sanitizeMultilineText(args.requirements, 6000);
          if (req.length < 10) return { ok: false, toolName, error: 'Persyaratan minimal 10 karakter.' };
          patch.requirements = req;
        }
        if (typeof args.salaryMin === 'number' && args.salaryMin >= 0) patch.salaryMin = Math.min(1_000_000_000, Math.round(args.salaryMin));
        if (typeof args.salaryMax === 'number' && args.salaryMax >= 0) patch.salaryMax = Math.min(1_000_000_000, Math.round(args.salaryMax));
        if (typeof args.hideSalary === 'boolean') patch.hideSalary = args.hideSalary;
        if (args.workAddress !== undefined) patch.workAddress = sanitizePlainText(args.workAddress, 300);
        if (args.province !== undefined) patch.province = sanitizePlainText(args.province, 100);
        if (args.city !== undefined) patch.city = sanitizePlainText(args.city, 100);
        if (args.district !== undefined) patch.district = sanitizePlainText(args.district, 100);
        if (args.minEducation !== undefined) patch.minEducation = sanitizePlainText(args.minEducation, 60);
        if (typeof args.minAge === 'number') patch.minAge = Math.max(15, Math.min(80, Math.round(args.minAge)));
        if (typeof args.maxAge === 'number') patch.maxAge = Math.max(15, Math.min(99, Math.round(args.maxAge)));
        if (args.experience !== undefined) patch.experience = sanitizePlainText(args.experience, 200);
        if (typeof args.headcount === 'number') patch.headcount = Math.max(1, Math.min(1000, Math.round(args.headcount)));
        if (VALID_JOB_TYPES.includes(args.jobType as (typeof VALID_JOB_TYPES)[number])) patch.jobType = args.jobType;
        if (VALID_WORK_SYSTEMS.includes(args.workSystem as (typeof VALID_WORK_SYSTEMS)[number])) patch.workSystem = args.workSystem;
        if (args.whatsappNumber !== undefined) {
          const wa = String(args.whatsappNumber).replace(/\D/g, '');
          if (wa.length < 8) return { ok: false, toolName, error: 'Nomor WhatsApp minimal 8 digit.' };
          patch.whatsappNumber = wa.slice(0, 20);
        }
        if (args.deadline !== undefined) {
          const dl = sanitizePlainText(args.deadline, 10);
          if (!isValidIsoDate(dl)) return { ok: false, toolName, error: 'Format deadline harus YYYY-MM-DD.' };
          patch.deadline = dl;
        }
        if (VALID_JOB_STATUSES.includes(args.status as (typeof VALID_JOB_STATUSES)[number])) {
          patch.status = args.status;
          if (args.status === 'approved') patch.publishedAt = SERVER_TIMESTAMP;
        }

        await db.updateDoc('jobs', jobId, patch);
        const updated = await db.getDoc('jobs', jobId);
        await writeAdminAuditLog(ctx, 'AI_PERBARUI_LOKER', 'job', jobId, `AI Agent memperbarui lowongan "${String(updated?.title || existing.title)}".`);
        return {
          ok: true,
          toolName,
          changedTarget: `jobs/${jobId}`,
          data: { job: updated ? summarizeJob(updated) : { id: jobId } },
        };
      }

      case 'deleteJob': {
        const jobId = sanitizePlainText(args.jobId, 128);
        if (!jobId) return { ok: false, toolName, error: 'jobId wajib diisi.' };
        const existing = await db.getDoc('jobs', jobId);
        if (!existing) return { ok: false, toolName, error: `Lowongan "${jobId}" tidak ditemukan.` };

        const confirmKey = `deleteJob:${jobId}`;
        if (!ctx.confirmedDeleteTargets?.has(confirmKey)) {
          return {
            ok: false,
            toolName,
            requiresConfirmation: {
              actionId: crypto.randomBytes(6).toString('hex'),
              toolName: 'deleteJob',
              targetType: 'job',
              targetId: jobId,
              targetLabel: `${String(existing.title)} (${String(existing.companyName || '-')})`,
              args: { jobId },
              warning: 'Lowongan ini akan dihapus permanen dari database dan sitemap.xml.',
            },
            data: {
              status: 'confirmation_required',
              message: `Menunggu konfirmasi administrator untuk menghapus lowongan "${String(existing.title)}" (${jobId}).`,
            },
          };
        }

        await db.deleteDoc('jobs', jobId);
        await writeAdminAuditLog(ctx, 'AI_HAPUS_LOKER', 'job', jobId, `AI Agent menghapus permanen lowongan "${String(existing.title)}" (${jobId}).`);
        return {
          ok: true,
          toolName,
          changedTarget: `jobs/${jobId} (deleted)`,
          data: { deleted: true, jobId, title: existing.title },
        };
      }

      case 'publishJob': {
        const jobId = sanitizePlainText(args.jobId, 128);
        if (!jobId) return { ok: false, toolName, error: 'jobId wajib diisi.' };
        const existing = await db.getDoc('jobs', jobId);
        if (!existing) return { ok: false, toolName, error: `Lowongan "${jobId}" tidak ditemukan.` };

        const waDigits = String(existing.whatsappNumber || '').replace(/\D/g, '');
        if (!waDigits || waDigits === '00000000' || waDigits.length < 8) {
          return {
            ok: false,
            toolName,
            error: `Lowongan "${String(existing.title)}" belum memiliki nomor WhatsApp resmi yang valid sehingga belum dapat dipublikasikan.`,
          };
        }
        if (String(existing.deadline || '') < todayIsoDateServer()) {
          return {
            ok: false,
            toolName,
            error: `Batas lamaran (${String(existing.deadline)}) sudah terlewat. Perbarui deadline terlebih dahulu sebelum publikasi.`,
          };
        }

        await db.updateDoc('jobs', jobId, {
          status: 'approved',
          rejectionReason: '',
          publishedAt: SERVER_TIMESTAMP,
          updatedAt: SERVER_TIMESTAMP,
        });
        const confirmed = await db.getDoc('jobs', jobId);
        if (!confirmed || confirmed.status !== 'approved') {
          return { ok: false, toolName, error: 'Publikasi gagal diverifikasi di Firestore.' };
        }
        await writeAdminAuditLog(ctx, 'AI_PUBLIKASI_LOKER', 'job', jobId, `AI Agent mempublikasikan lowongan "${String(confirmed.title)}".`);
        return {
          ok: true,
          toolName,
          changedTarget: `jobs/${jobId}`,
          data: {
            published: true,
            job: summarizeJob(confirmed),
            publicUrl: `/lowongan/${String(confirmed.slug)}`,
          },
        };
      }

      case 'unpublishJob': {
        const jobId = sanitizePlainText(args.jobId, 128);
        if (!jobId) return { ok: false, toolName, error: 'jobId wajib diisi.' };
        const existing = await db.getDoc('jobs', jobId);
        if (!existing) return { ok: false, toolName, error: `Lowongan "${jobId}" tidak ditemukan.` };

        const nextStatus = ['draft', 'closed', 'suspended', 'rejected'].includes(String(args.targetStatus || ''))
          ? String(args.targetStatus)
          : 'draft';
        const reason = sanitizePlainText(args.reason || '', 500);

        await db.updateDoc('jobs', jobId, {
          status: nextStatus,
          rejectionReason: reason,
          updatedAt: SERVER_TIMESTAMP,
        });
        const updated = await db.getDoc('jobs', jobId);
        await writeAdminAuditLog(ctx, 'AI_UNPUBLISH_LOKER', 'job', jobId, `AI Agent mengubah status lowongan "${String(existing.title)}" menjadi ${nextStatus}.`);
        return {
          ok: true,
          toolName,
          changedTarget: `jobs/${jobId}`,
          data: { job: updated ? summarizeJob(updated) : { id: jobId, status: nextStatus } },
        };
      }

      case 'getPendingJobs': {
        const limitNum = Math.min(Math.max(Number(args.limit || 30), 1), 100);
        const pending = await db.listDocs('jobs', {
          filters: [{ field: 'status', op: 'EQUAL', value: 'pending' }],
          limit: limitNum,
        });
        return {
          ok: true,
          toolName,
          data: { count: pending.length, jobs: pending.map(summarizeJob) },
        };
      }

      case 'searchJobs': {
        const needle = sanitizePlainText(args.query, 120).toLowerCase();
        const limitNum = Math.min(Math.max(Number(args.limit || 25), 1), 100);
        const all = await db.listDocs('jobs', { limit: 400 });
        const matched = all.filter((j) => {
          if (args.status && j.status !== args.status) return false;
          if (args.category && !String(j.category || '').toLowerCase().includes(String(args.category).toLowerCase())) return false;
          if (args.city && !String(j.city || '').toLowerCase().includes(String(args.city).toLowerCase())) return false;
          const hay = `${j.title || ''} ${j.position || ''} ${j.companyName || ''} ${j.category || ''} ${j.subcategory || ''} ${j.city || ''} ${j.province || ''}`.toLowerCase();
          return hay.includes(needle);
        });
        return {
          ok: true,
          toolName,
          data: { totalMatched: matched.length, jobs: matched.slice(0, limitNum).map(summarizeJob) },
        };
      }

      case 'getExpiredJobs': {
        const limitNum = Math.min(Math.max(Number(args.limit || 50), 1), 200);
        const today = todayIsoDateServer();
        const all = await db.listDocs('jobs', { limit: 400 });
        const expired = all.filter((j) => j.status === 'expired' || (typeof j.deadline === 'string' && j.deadline < today));
        return {
          ok: true,
          toolName,
          data: { count: expired.length, today, jobs: expired.slice(0, limitNum).map(summarizeJob) },
        };
      }

      // ================== B. ARTIKEL & KONTEN ==================
      case 'createArticle': {
        const title = sanitizePlainText(args.title, 180);
        const summary = sanitizePlainText(args.summary, 500);
        const content = sanitizeRichHtmlServer(String(args.content || ''), 30000);
        if (title.length < 5) return { ok: false, toolName, error: 'Judul artikel minimal 5 karakter.' };
        if (summary.length < 10) return { ok: false, toolName, error: 'Ringkasan artikel minimal 10 karakter.' };
        if (content.length < 20) return { ok: false, toolName, error: 'Konten artikel minimal 20 karakter.' };

        const status = args.status === 'published' ? 'published' : 'draft';
        const articleId = generateFirestoreId('art');
        const slug = `${generateSlugServer(String(args.slug || title))}-${articleId.slice(-5).toLowerCase()}`.slice(0, 200);
        const payload: Record<string, unknown> = {
          title,
          slug,
          thumbnailUrl: isValidSafeUrl(String(args.thumbnailUrl || '')) ? String(args.thumbnailUrl).slice(0, 500) : '',
          summary,
          content,
          metaTitle: sanitizePlainText(args.metaTitle || title, 180),
          metaDescription: sanitizePlainText(args.metaDescription || summary, 320),
          keywords: sanitizePlainText(args.keywords || '', 300),
          author: sanitizePlainText(args.author || 'Redaksi CariKerjaan', 100) || 'Redaksi CariKerjaan',
          status,
          createdAt: SERVER_TIMESTAMP,
          updatedAt: SERVER_TIMESTAMP,
        };
        if (status === 'published') payload.publishedAt = SERVER_TIMESTAMP;

        await db.createDoc('articles', articleId, payload);
        const confirmed = await db.getDoc('articles', articleId);
        await writeAdminAuditLog(ctx, 'AI_BUAT_ARTIKEL', 'article', articleId, `AI Agent membuat artikel "${title}" (${status}).`);
        return {
          ok: true,
          toolName,
          changedTarget: `articles/${articleId}`,
          data: { article: confirmed || { id: articleId, title, slug, status }, publicUrl: `/artikel/${slug}` },
        };
      }

      case 'updateArticle': {
        const articleId = sanitizePlainText(args.articleId, 128);
        if (!articleId) return { ok: false, toolName, error: 'articleId wajib diisi.' };
        const existing = await db.getDoc('articles', articleId);
        if (!existing) return { ok: false, toolName, error: `Artikel "${articleId}" tidak ditemukan.` };

        const patch: Record<string, unknown> = { updatedAt: SERVER_TIMESTAMP };
        if (args.title !== undefined) patch.title = sanitizePlainText(args.title, 180);
        if (args.summary !== undefined) patch.summary = sanitizePlainText(args.summary, 500);
        if (args.content !== undefined) {
          const clean = sanitizeRichHtmlServer(String(args.content), 30000);
          if (clean.length < 20) return { ok: false, toolName, error: 'Konten artikel minimal 20 karakter.' };
          patch.content = clean;
        }
        if (args.slug !== undefined) patch.slug = generateSlugServer(String(args.slug));
        if (args.thumbnailUrl !== undefined && isValidSafeUrl(String(args.thumbnailUrl))) patch.thumbnailUrl = String(args.thumbnailUrl).slice(0, 500);
        if (args.metaTitle !== undefined) patch.metaTitle = sanitizePlainText(args.metaTitle, 180);
        if (args.metaDescription !== undefined) patch.metaDescription = sanitizePlainText(args.metaDescription, 320);
        if (args.keywords !== undefined) patch.keywords = sanitizePlainText(args.keywords, 300);
        if (args.author !== undefined) patch.author = sanitizePlainText(args.author, 100);
        if (args.status === 'draft' || args.status === 'published') {
          patch.status = args.status;
          if (args.status === 'published') patch.publishedAt = SERVER_TIMESTAMP;
        }

        await db.updateDoc('articles', articleId, patch);
        const updated = await db.getDoc('articles', articleId);
        await writeAdminAuditLog(ctx, 'AI_PERBARUI_ARTIKEL', 'article', articleId, `AI Agent memperbarui artikel "${String(updated?.title || existing.title)}".`);
        return { ok: true, toolName, changedTarget: `articles/${articleId}`, data: { article: updated } };
      }

      case 'deleteArticle': {
        const articleId = sanitizePlainText(args.articleId, 128);
        if (!articleId) return { ok: false, toolName, error: 'articleId wajib diisi.' };
        const existing = await db.getDoc('articles', articleId);
        if (!existing) return { ok: false, toolName, error: `Artikel "${articleId}" tidak ditemukan.` };

        if (!ctx.confirmedDeleteTargets?.has(`deleteArticle:${articleId}`)) {
          return {
            ok: false,
            toolName,
            requiresConfirmation: {
              actionId: crypto.randomBytes(6).toString('hex'),
              toolName: 'deleteArticle',
              targetType: 'article',
              targetId: articleId,
              targetLabel: String(existing.title),
              args: { articleId },
              warning: 'Artikel ini akan dihapus permanen dari database.',
            },
            data: { status: 'confirmation_required', message: `Menunggu konfirmasi penghapusan artikel "${String(existing.title)}".` },
          };
        }

        await db.deleteDoc('articles', articleId);
        await writeAdminAuditLog(ctx, 'AI_HAPUS_ARTIKEL', 'article', articleId, `AI Agent menghapus permanen artikel "${String(existing.title)}".`);
        return { ok: true, toolName, changedTarget: `articles/${articleId} (deleted)`, data: { deleted: true, articleId } };
      }

      case 'publishArticle': {
        const articleId = sanitizePlainText(args.articleId, 128);
        if (!articleId) return { ok: false, toolName, error: 'articleId wajib diisi.' };
        const existing = await db.getDoc('articles', articleId);
        if (!existing) return { ok: false, toolName, error: `Artikel "${articleId}" tidak ditemukan.` };

        await db.updateDoc('articles', articleId, {
          status: 'published',
          publishedAt: SERVER_TIMESTAMP,
          updatedAt: SERVER_TIMESTAMP,
        });
        const confirmed = await db.getDoc('articles', articleId);
        await writeAdminAuditLog(ctx, 'AI_PUBLIKASI_ARTIKEL', 'article', articleId, `AI Agent mempublikasikan artikel "${String(existing.title)}".`);
        return {
          ok: true,
          toolName,
          changedTarget: `articles/${articleId}`,
          data: { published: true, article: confirmed, publicUrl: `/artikel/${String(confirmed?.slug || existing.slug)}` },
        };
      }

      case 'getArticles': {
        const limitNum = Math.min(Math.max(Number(args.limit || 30), 1), 100);
        const all = await db.listDocs('articles', {
          orderBy: { field: 'createdAt', direction: 'DESCENDING' },
          limit: 200,
        });
        const filtered = args.status ? all.filter((a) => a.status === args.status) : all;
        return {
          ok: true,
          toolName,
          data: {
            count: filtered.length,
            articles: filtered.slice(0, limitNum).map((a) => ({
              id: a.id,
              title: a.title,
              slug: a.slug,
              summary: a.summary,
              author: a.author,
              status: a.status,
              metaTitle: a.metaTitle || '',
              metaDescription: a.metaDescription || '',
              createdAt: a.createdAt || '',
            })),
          },
        };
      }

      case 'getArticleById': {
        const needle = sanitizePlainText(args.articleIdOrSlug, 200);
        if (!needle) return { ok: false, toolName, error: 'articleIdOrSlug wajib diisi.' };
        let doc = await db.getDoc('articles', needle);
        if (!doc) {
          const found = await db.listDocs('articles', {
            filters: [{ field: 'slug', op: 'EQUAL', value: needle }],
            limit: 1,
          });
          doc = found[0] || null;
        }
        if (!doc) return { ok: false, toolName, error: `Artikel "${needle}" tidak ditemukan.` };
        return { ok: true, toolName, data: doc };
      }

      // ================== C. PERUSAHAAN ==================
      case 'getCompanies': {
        const limitNum = Math.min(Math.max(Number(args.limit || 40), 1), 200);
        const all = await db.listDocs('employers', { limit: 300 });
        const filtered = all.filter((c) => {
          if (args.verificationStatus && c.verificationStatus !== args.verificationStatus) return false;
          if (typeof args.isActive === 'boolean' && (c.isActive !== false) !== args.isActive) return false;
          if (args.province && !String(c.province || '').toLowerCase().includes(String(args.province).toLowerCase())) return false;
          return true;
        });
        return {
          ok: true,
          toolName,
          data: { count: filtered.length, companies: filtered.slice(0, limitNum).map(summarizeCompany) },
        };
      }

      case 'getCompanyById': {
        const needle = sanitizePlainText(args.companyIdOrUid, 200);
        if (!needle) return { ok: false, toolName, error: 'companyIdOrUid wajib diisi.' };
        let doc = await db.getDoc('employers', needle);
        if (!doc) {
          const all = await db.listDocs('employers', { limit: 300 });
          doc =
            all.find(
              (c) =>
                String(c.companyId || '').toLowerCase() === needle.toLowerCase() ||
                String(c.slug || '').toLowerCase() === needle.toLowerCase()
            ) || null;
        }
        if (!doc) return { ok: false, toolName, error: `Perusahaan "${needle}" tidak ditemukan.` };
        return { ok: true, toolName, data: doc };
      }

      case 'createCompany': {
        const companyName = sanitizePlainText(args.companyName, 150);
        const address = sanitizePlainText(args.address, 300);
        const province = sanitizePlainText(args.province, 100);
        const city = sanitizePlainText(args.city, 100);
        const district = sanitizePlainText(args.district, 100);
        const phone = String(args.phone || '').replace(/\D/g, '').slice(0, 25);
        const whatsapp = String(args.whatsapp || phone).replace(/\D/g, '').slice(0, 20);
        const description = sanitizeMultilineText(args.description, 4000);

        if (companyName.length < 2 || address.length < 5 || description.length < 10) {
          return { ok: false, toolName, error: 'Nama perusahaan, alamat (min 5), dan deskripsi (min 10) wajib valid.' };
        }
        if (phone.length < 6 || whatsapp.length < 8) {
          return { ok: false, toolName, error: 'Nomor telepon dan WhatsApp perusahaan wajib valid.' };
        }

        const uid = generateFirestoreId('comp');
        const companyId = await generateUniqueCkwiId(db);
        const slug = `${generateSlugServer(companyName)}-${companyId.slice(-4).toLowerCase()}`.slice(0, 180);
        const verificationStatus = args.verificationStatus === 'verified' ? 'verified' : 'pending';
        const logoUrl = isValidSafeUrl(String(args.logoUrl || ''))
          ? String(args.logoUrl).slice(0, 500)
          : 'https://carikerjaan.web.id/favicon-192x192.png';

        await db.commitBatch([
          {
            type: 'create',
            collection: 'companyIds',
            docId: companyId,
            data: {
              companyId,
              employerUid: uid,
              createdAt: SERVER_TIMESTAMP,
            },
          },
          {
            type: 'create',
            collection: 'employers',
            docId: uid,
            data: {
              uid,
              companyId,
              companyName,
              slug,
              address,
              province,
              city,
              district,
              phone,
              whatsapp,
              website: isValidSafeUrl(String(args.website || '')) ? String(args.website).slice(0, 300) : '',
              logoUrl,
              description,
              verificationStatus,
              verificationReason: '',
              isActive: true,
              createdAt: SERVER_TIMESTAMP,
              updatedAt: SERVER_TIMESTAMP,
            },
          },
        ]);

        const confirmed = await db.getDoc('employers', uid);
        await writeAdminAuditLog(ctx, 'AI_TAMBAH_PERUSAHAAN', 'employer', companyId, `AI Agent mendaftarkan perusahaan "${companyName}" (${companyId}).`);
        return {
          ok: true,
          toolName,
          changedTarget: `employers/${uid}`,
          data: { company: confirmed ? summarizeCompany(confirmed) : { uid, companyId, companyName, slug } },
        };
      }

      case 'updateCompany': {
        const uid = sanitizePlainText(args.uid, 128);
        if (!uid) return { ok: false, toolName, error: 'uid perusahaan wajib diisi.' };
        const existing = await db.getDoc('employers', uid);
        if (!existing) return { ok: false, toolName, error: `Perusahaan "${uid}" tidak ditemukan.` };

        const patch: Record<string, unknown> = { updatedAt: SERVER_TIMESTAMP };
        if (args.companyName !== undefined) {
          patch.companyName = sanitizePlainText(args.companyName, 150);
          patch.slug = generateSlugServer(String(args.companyName));
        }
        if (args.address !== undefined) patch.address = sanitizePlainText(args.address, 300);
        if (args.province !== undefined) patch.province = sanitizePlainText(args.province, 100);
        if (args.city !== undefined) patch.city = sanitizePlainText(args.city, 100);
        if (args.district !== undefined) patch.district = sanitizePlainText(args.district, 100);
        if (args.phone !== undefined) patch.phone = String(args.phone).replace(/\D/g, '').slice(0, 25);
        if (args.whatsapp !== undefined) patch.whatsapp = String(args.whatsapp).replace(/\D/g, '').slice(0, 20);
        if (args.website !== undefined) patch.website = isValidSafeUrl(String(args.website)) ? String(args.website).slice(0, 300) : '';
        if (args.description !== undefined) patch.description = sanitizeMultilineText(args.description, 4000);
        if (typeof args.isActive === 'boolean') patch.isActive = args.isActive;

        await db.updateDoc('employers', uid, patch);
        const updated = await db.getDoc('employers', uid);
        await writeAdminAuditLog(ctx, 'AI_PERBARUI_PERUSAHAAN', 'employer', String(existing.companyId || uid), `AI Agent memperbarui profil perusahaan "${String(updated?.companyName || existing.companyName)}".`);
        return { ok: true, toolName, changedTarget: `employers/${uid}`, data: { company: updated } };
      }

      case 'verifyCompany': {
        const uid = sanitizePlainText(args.uid, 128);
        const verificationStatus = String(args.verificationStatus || '');
        if (!uid || !['verified', 'rejected', 'revoked', 'pending'].includes(verificationStatus)) {
          return { ok: false, toolName, error: 'uid dan verificationStatus yang valid wajib diisi.' };
        }
        const existing = await db.getDoc('employers', uid);
        if (!existing) return { ok: false, toolName, error: `Perusahaan "${uid}" tidak ditemukan.` };

        const reason = sanitizePlainText(args.reason || '', 500);
        const isActive = typeof args.isActive === 'boolean' ? args.isActive : existing.isActive !== false;

        await db.updateDoc('employers', uid, {
          verificationStatus,
          verificationReason: reason,
          isActive,
          updatedAt: SERVER_TIMESTAMP,
        });
        const updated = await db.getDoc('employers', uid);
        await writeAdminAuditLog(ctx, `AI_VERIFIKASI_${verificationStatus.toUpperCase()}`, 'employer', String(existing.companyId || uid), `AI Agent mengubah verifikasi "${String(existing.companyName)}" -> ${verificationStatus}.`);
        return {
          ok: true,
          toolName,
          changedTarget: `employers/${uid}`,
          data: { company: updated ? summarizeCompany(updated) : { uid, verificationStatus } },
        };
      }

      case 'searchCompanies': {
        const needle = sanitizePlainText(args.query, 120).toLowerCase();
        const limitNum = Math.min(Math.max(Number(args.limit || 25), 1), 100);
        const all = await db.listDocs('employers', { limit: 300 });
        const matched = all.filter((c) => {
          const hay = `${c.companyName || ''} ${c.companyId || ''} ${c.city || ''} ${c.province || ''}`.toLowerCase();
          return hay.includes(needle);
        });
        return {
          ok: true,
          toolName,
          data: { count: matched.length, companies: matched.slice(0, limitNum).map(summarizeCompany) },
        };
      }

      // ================== D. KATEGORI ==================
      case 'getCategories': {
        const search = sanitizePlainText(args.search || '', 80).toLowerCase();
        const includeInactive = Boolean(args.includeInactive);
        const [dbCats, jobs] = await Promise.all([
          db.listDocs('categories', { limit: 200 }),
          db.listDocs('jobs', { filters: [{ field: 'status', op: 'EQUAL', value: 'approved' }], limit: 500 }),
        ]);

        const countByCat = new Map<string, number>();
        for (const j of jobs) {
          const k = String(j.category || '').trim().toLowerCase();
          countByCat.set(k, (countByCat.get(k) || 0) + 1);
        }

        const seen = new Set(dbCats.map((c) => String(c.slug || c.id).toLowerCase()));
        const combined = [
          ...dbCats.map((c) => ({
            id: c.id,
            name: String(c.name || ''),
            slug: String(c.slug || c.id),
            subcategories: Array.isArray(c.subcategories) ? c.subcategories : [],
            isActive: c.isActive !== false,
            order: Number(c.order || 0),
            persistedInDb: true,
            activeJobsCount: countByCat.get(String(c.name || '').trim().toLowerCase()) || 0,
          })),
          ...SERVER_JOB_CATEGORIES.filter((d) => !seen.has(d.slug.toLowerCase())).map((d, i) => ({
            id: d.slug,
            name: d.name,
            slug: d.slug,
            subcategories: d.subcategories,
            isActive: true,
            order: i + 1,
            persistedInDb: false,
            activeJobsCount: countByCat.get(d.name.trim().toLowerCase()) || 0,
          })),
        ]
          .filter((c) => includeInactive || c.isActive)
          .filter((c) => !search || c.name.toLowerCase().includes(search) || c.slug.includes(search))
          .sort((a, b) => a.order - b.order);

        return { ok: true, toolName, data: { count: combined.length, categories: combined } };
      }

      case 'createCategory': {
        const name = sanitizePlainText(args.name, 80);
        if (name.length < 2) return { ok: false, toolName, error: 'Nama kategori minimal 2 karakter.' };
        const slug = generateSlugServer(String(args.slug || name)).slice(0, 100);
        const subcategories = Array.isArray(args.subcategories)
          ? Array.from(new Set(args.subcategories.map((s) => sanitizePlainText(s, 80)).filter(Boolean))).slice(0, 30)
          : [];
        const categoryId = slug;
        const payload = {
          name,
          slug,
          iconName: sanitizePlainText(args.iconName || 'Briefcase', 60) || 'Briefcase',
          subcategories,
          isActive: typeof args.isActive === 'boolean' ? args.isActive : true,
          order: Math.max(0, Math.min(1000, Number(args.order || 41))),
          createdAt: SERVER_TIMESTAMP,
          updatedAt: SERVER_TIMESTAMP,
        };
        await db.setDoc('categories', categoryId, payload);
        const confirmed = await db.getDoc('categories', categoryId);
        await writeAdminAuditLog(ctx, 'AI_TAMBAH_KATEGORI', 'category', categoryId, `AI Agent membuat kategori "${name}".`);
        return { ok: true, toolName, changedTarget: `categories/${categoryId}`, data: { category: confirmed } };
      }

      case 'updateCategory': {
        const categoryId = sanitizePlainText(args.categoryId, 128);
        if (!categoryId) return { ok: false, toolName, error: 'categoryId wajib diisi.' };
        const existing = await db.getDoc('categories', categoryId);
        if (!existing) return { ok: false, toolName, error: `Kategori "${categoryId}" belum tersimpan di database atau tidak ditemukan.` };

        const patch: Record<string, unknown> = { updatedAt: SERVER_TIMESTAMP };
        if (args.name !== undefined) patch.name = sanitizePlainText(args.name, 80);
        if (args.slug !== undefined) patch.slug = generateSlugServer(String(args.slug)).slice(0, 100);
        if (args.iconName !== undefined) patch.iconName = sanitizePlainText(args.iconName, 60);
        if (Array.isArray(args.subcategories)) {
          patch.subcategories = Array.from(new Set(args.subcategories.map((s) => sanitizePlainText(s, 80)).filter(Boolean))).slice(0, 30);
        }
        if (typeof args.isActive === 'boolean') patch.isActive = args.isActive;
        if (typeof args.order === 'number') patch.order = Math.max(0, Math.min(1000, Math.round(args.order)));

        await db.updateDoc('categories', categoryId, patch);
        const updated = await db.getDoc('categories', categoryId);
        await writeAdminAuditLog(ctx, 'AI_PERBARUI_KATEGORI', 'category', categoryId, `AI Agent memperbarui kategori "${String(updated?.name || existing.name)}".`);
        return { ok: true, toolName, changedTarget: `categories/${categoryId}`, data: { category: updated } };
      }

      case 'deleteCategory': {
        const categoryId = sanitizePlainText(args.categoryId, 128);
        if (!categoryId) return { ok: false, toolName, error: 'categoryId wajib diisi.' };
        const existing = await db.getDoc('categories', categoryId);
        if (!existing) return { ok: false, toolName, error: `Kategori "${categoryId}" tidak ditemukan di database.` };

        if (!ctx.confirmedDeleteTargets?.has(`deleteCategory:${categoryId}`)) {
          return {
            ok: false,
            toolName,
            requiresConfirmation: {
              actionId: crypto.randomBytes(6).toString('hex'),
              toolName: 'deleteCategory',
              targetType: 'category',
              targetId: categoryId,
              targetLabel: String(existing.name),
              args: { categoryId },
              warning: 'Kategori ini akan dihapus permanen dari database.',
            },
            data: { status: 'confirmation_required', message: `Menunggu konfirmasi penghapusan kategori "${String(existing.name)}".` },
          };
        }

        await db.deleteDoc('categories', categoryId);
        await writeAdminAuditLog(ctx, 'AI_HAPUS_KATEGORI', 'category', categoryId, `AI Agent menghapus kategori "${String(existing.name)}".`);
        return { ok: true, toolName, changedTarget: `categories/${categoryId} (deleted)`, data: { deleted: true, categoryId } };
      }

      // ================== E. PELAMAR ==================
      case 'getApplicants': {
        const limitNum = Math.min(Math.max(Number(args.limit || 30), 1), 150);
        const [seekers, users] = await Promise.all([
          db.listDocs('jobSeekers', { limit: 300 }),
          db.listDocs('users', { filters: [{ field: 'role', op: 'EQUAL', value: 'job_seeker' }], limit: 300 }),
        ]);
        const emailMap = new Map(users.map((u) => [String(u.uid || u.id), String(u.email || '')]));
        const filtered = args.education
          ? seekers.filter((s) => String(s.education || '').toLowerCase().includes(String(args.education).toLowerCase()))
          : seekers;

        return {
          ok: true,
          toolName,
          data: {
            totalSeekers: filtered.length,
            totalJobSeekerAccounts: users.length,
            applicants: filtered.slice(0, limitNum).map((s) => summarizeApplicant(s, emailMap.get(String(s.uid || s.id)))),
          },
        };
      }

      case 'getApplicantById': {
        const uid = sanitizePlainText(args.uid, 128);
        if (!uid) return { ok: false, toolName, error: 'uid pelamar wajib diisi.' };
        const [seeker, user] = await Promise.all([
          db.getDoc('jobSeekers', uid),
          db.getDoc('users', uid),
        ]);
        if (!seeker && !user) return { ok: false, toolName, error: `Pelamar "${uid}" tidak ditemukan.` };
        return {
          ok: true,
          toolName,
          data: seeker ? summarizeApplicant(seeker, String(user?.email || '')) : { uid, email: user?.email, displayName: user?.displayName, profileCompleted: false },
        };
      }

      case 'searchApplicants': {
        const needle = sanitizePlainText(args.query, 120).toLowerCase();
        const limitNum = Math.min(Math.max(Number(args.limit || 30), 1), 150);
        const [seekers, users] = await Promise.all([
          db.listDocs('jobSeekers', { limit: 300 }),
          db.listDocs('users', { filters: [{ field: 'role', op: 'EQUAL', value: 'job_seeker' }], limit: 300 }),
        ]);
        const emailMap = new Map(users.map((u) => [String(u.uid || u.id), String(u.email || '')]));
        const matched = seekers.filter((s) => {
          if (args.education && !String(s.education || '').toLowerCase().includes(String(args.education).toLowerCase())) return false;
          const skills = Array.isArray(s.skills) ? s.skills.join(' ') : '';
          const hay = `${s.fullName || ''} ${s.education || ''} ${s.address || ''} ${skills} ${s.bio || ''}`.toLowerCase();
          return hay.includes(needle);
        });
        return {
          ok: true,
          toolName,
          data: {
            count: matched.length,
            applicants: matched.slice(0, limitNum).map((s) => summarizeApplicant(s, emailMap.get(String(s.uid || s.id)))),
          },
        };
      }

      case 'getApplicationStatistics': {
        const [users, seekers, savedJobs, jobViews, jobs] = await Promise.all([
          db.listDocs('users', { filters: [{ field: 'role', op: 'EQUAL', value: 'job_seeker' }], limit: 500 }),
          db.listDocs('jobSeekers', { limit: 500 }),
          db.listDocs('savedJobs', { limit: 500 }),
          db.listDocs('jobViews', { limit: 500 }),
          db.listDocs('jobs', { limit: 500 }),
        ]);

        const totalJobViewsCount = jobs.reduce((acc, j) => acc + Number(j.viewsCount || 0), 0);
        const avgCompleteness = seekers.length
          ? Math.round(seekers.reduce((acc, s) => acc + Number(s.completeness || 0), 0) / seekers.length)
          : 0;
        const withCv = seekers.filter((s) => Boolean(s.cvUrl || s.cvPublicId)).length;

        const educationDistribution: Record<string, number> = {};
        for (const s of seekers) {
          const edu = String(s.education || 'Tidak diisi');
          educationDistribution[edu] = (educationDistribution[edu] || 0) + 1;
        }

        return {
          ok: true,
          toolName,
          data: {
            note: 'Platform CariKerjaan menerapkan lamaran langsung via WhatsApp perusahaan; statistik diambil dari akun pencari kerja, profil CV, bookmark lowongan, dan interaksi tampilan lowongan.',
            totalJobSeekerAccounts: users.length,
            completedSeekerProfiles: seekers.length,
            seekersWithCv: withCv,
            averageProfileCompleteness: avgCompleteness,
            totalSavedBookmarks: savedJobs.length,
            trackedJobViewLogs: jobViews.length,
            totalJobDetailViews: totalJobViewsCount,
            educationDistribution,
          },
        };
      }

      // ================== F. DASHBOARD & ANALITIK ==================
      case 'getDashboardStatistics': {
        const [users, seekers, employers, jobs, reports, articles, announcements, news, ads] = await Promise.all([
          db.listDocs('users', { limit: 500 }),
          db.listDocs('jobSeekers', { limit: 500 }),
          db.listDocs('employers', { limit: 500 }),
          db.listDocs('jobs', { limit: 500 }),
          db.listDocs('reports', { limit: 500 }),
          db.listDocs('articles', { limit: 300 }),
          db.listDocs('announcements', { limit: 300 }),
          db.listDocs('news', { limit: 300 }),
          db.listDocs('ads', { limit: 200 }),
        ]);

        return {
          ok: true,
          toolName,
          data: {
            totalUsers: users.length,
            totalJobSeekers: seekers.length,
            totalEmployers: employers.length,
            verifiedEmployers: employers.filter((e) => e.verificationStatus === 'verified').length,
            pendingEmployers: employers.filter((e) => e.verificationStatus === 'pending').length,
            totalJobs: jobs.length,
            approvedJobs: jobs.filter((j) => j.status === 'approved').length,
            pendingJobs: jobs.filter((j) => j.status === 'pending').length,
            draftJobs: jobs.filter((j) => j.status === 'draft').length,
            totalReports: reports.length,
            openReports: reports.filter((r) => r.status === 'baru' || r.status === 'sedang_diperiksa').length,
            totalArticles: articles.length,
            publishedArticles: articles.filter((a) => a.status === 'published').length,
            totalNews: news.length,
            publishedNews: news.filter((n) => n.status === 'published').length,
            totalAnnouncements: announcements.length,
            activeAds: ads.filter((a) => a.isActive !== false).length,
          },
        };
      }

      case 'getJobStatistics': {
        const jobs = await db.listDocs('jobs', { limit: 500 });
        const byStatus: Record<string, number> = {};
        const byCategory: Record<string, number> = {};
        const byCity: Record<string, number> = {};
        const byWorkSystem: Record<string, number> = {};
        const byJobType: Record<string, number> = {};

        for (const j of jobs) {
          const st = String(j.status || 'unknown');
          byStatus[st] = (byStatus[st] || 0) + 1;
          const cat = String(j.category || 'Lainnya');
          byCategory[cat] = (byCategory[cat] || 0) + 1;
          const city = String(j.city || '-');
          byCity[city] = (byCity[city] || 0) + 1;
          const ws = String(j.workSystem || '-');
          byWorkSystem[ws] = (byWorkSystem[ws] || 0) + 1;
          const jt = String(j.jobType || '-');
          byJobType[jt] = (byJobType[jt] || 0) + 1;
        }

        const topViewed = [...jobs]
          .sort((a, b) => Number(b.viewsCount || 0) - Number(a.viewsCount || 0))
          .slice(0, 5)
          .map(summarizeJob);

        return {
          ok: true,
          toolName,
          data: {
            totalJobs: jobs.length,
            byStatus,
            byCategory,
            topCities: Object.entries(byCity).sort((a, b) => b[1] - a[1]).slice(0, 10),
            byWorkSystem,
            byJobType,
            topViewed,
          },
        };
      }

      case 'getCompanyStatistics': {
        const employers = await db.listDocs('employers', { limit: 500 });
        const byVerification: Record<string, number> = {};
        const byProvince: Record<string, number> = {};
        let activeCount = 0;

        for (const e of employers) {
          const vs = String(e.verificationStatus || 'pending');
          byVerification[vs] = (byVerification[vs] || 0) + 1;
          const prov = String(e.province || '-');
          byProvince[prov] = (byProvince[prov] || 0) + 1;
          if (e.isActive !== false) activeCount += 1;
        }

        return {
          ok: true,
          toolName,
          data: {
            totalCompanies: employers.length,
            activeCompanies: activeCount,
            inactiveCompanies: employers.length - activeCount,
            byVerification,
            byProvince,
          },
        };
      }

      case 'getWebsiteActivity': {
        const limitNum = Math.min(Math.max(Number(args.limit || 15), 1), 50);
        const [adminLogs, aiLogs, recentJobs, recentReports] = await Promise.all([
          db.listDocs('adminLogs', { orderBy: { field: 'createdAt', direction: 'DESCENDING' }, limit: limitNum }),
          db.listDocs('aiActivityLogs', { orderBy: { field: 'createdAt', direction: 'DESCENDING' }, limit: limitNum }).catch(() => []),
          db.listDocs('jobs', { orderBy: { field: 'createdAt', direction: 'DESCENDING' }, limit: limitNum }),
          db.listDocs('reports', { orderBy: { field: 'createdAt', direction: 'DESCENDING' }, limit: limitNum }),
        ]);

        return {
          ok: true,
          toolName,
          data: {
            recentAdminLogs: adminLogs,
            recentAiLogs: aiLogs,
            recentJobs: recentJobs.map(summarizeJob),
            recentReports: recentReports.map((r) => ({
              id: r.id,
              companyId: r.companyId,
              category: r.category,
              status: r.status,
              createdAt: r.createdAt || '',
            })),
          },
        };
      }

      // ================== G. SEO ==================
      case 'generateSEO': {
        const type = ['job', 'article', 'news', 'category'].includes(String(args.type))
          ? (String(args.type) as 'job' | 'article' | 'news' | 'category')
          : 'article';
        const seo = generateSeoPackage({
          type,
          title: String(args.title || ''),
          summaryOrDescription: String(args.summaryOrDescription || ''),
          city: args.city ? String(args.city) : undefined,
          category: args.category ? String(args.category) : undefined,
          keywords: args.keywords ? String(args.keywords) : undefined,
        });
        return { ok: true, toolName, data: seo };
      }

      case 'updateSEO': {
        const targetType = String(args.targetType || '');
        const targetId = sanitizePlainText(args.targetId, 128);
        if (!targetId) return { ok: false, toolName, error: 'targetId wajib diisi.' };

        if (targetType === 'siteSettings') {
          const settingsId = targetId || 'general';
          const existing = await db.getDoc('siteSettings', settingsId);
          if (!existing) return { ok: false, toolName, error: `Pengaturan situs "${settingsId}" tidak ditemukan.` };
          const patch: Record<string, unknown> = { updatedAt: SERVER_TIMESTAMP };
          if (args.googleSearchConsoleVerification !== undefined) {
            patch.googleSearchConsoleVerification = sanitizePlainText(args.googleSearchConsoleVerification, 200);
          }
          await db.updateDoc('siteSettings', settingsId, patch);
          const updated = await db.getDoc('siteSettings', settingsId);
          await writeAdminAuditLog(ctx, 'AI_UPDATE_SEO_SITUS', 'siteSettings', settingsId, 'AI Agent memperbarui verifikasi Search Console.');
          return { ok: true, toolName, changedTarget: `siteSettings/${settingsId}`, data: { settings: updated } };
        }

        if (targetType !== 'article' && targetType !== 'news') {
          return { ok: false, toolName, error: 'targetType harus "article", "news", atau "siteSettings".' };
        }

        const col = targetType === 'article' ? 'articles' : 'news';
        const existing = await db.getDoc(col, targetId);
        if (!existing) return { ok: false, toolName, error: `Dokumen ${col}/${targetId} tidak ditemukan.` };

        const patch: Record<string, unknown> = { updatedAt: SERVER_TIMESTAMP };
        if (args.slug !== undefined) patch.slug = generateSlugServer(String(args.slug));
        if (args.metaTitle !== undefined) patch.metaTitle = sanitizePlainText(args.metaTitle, 180);
        if (args.metaDescription !== undefined) patch.metaDescription = sanitizePlainText(args.metaDescription, 320);
        if (args.keywords !== undefined) patch.keywords = sanitizePlainText(args.keywords, 300);

        await db.updateDoc(col, targetId, patch);
        const updated = await db.getDoc(col, targetId);
        await writeAdminAuditLog(ctx, `AI_UPDATE_SEO_${targetType.toUpperCase()}`, targetType, targetId, `AI Agent memperbarui metadata SEO pada ${col}/${targetId}.`);
        return { ok: true, toolName, changedTarget: `${col}/${targetId}`, data: { updated } };
      }

      case 'analyzeContentSEO': {
        const analysis = analyzeContentSeoDeterministic({
          title: String(args.title || ''),
          content: String(args.content || ''),
          metaTitle: args.metaTitle ? String(args.metaTitle) : undefined,
          metaDescription: args.metaDescription ? String(args.metaDescription) : undefined,
          keywords: args.keywords ? String(args.keywords) : undefined,
          targetKeyword: args.targetKeyword ? String(args.targetKeyword) : undefined,
        });
        return { ok: true, toolName, data: analysis };
      }

      // ================== H. SISTEM ADMIN & PENGUMUMAN ==================
      case 'getAdminActivityLogs': {
        const limitNum = Math.min(Math.max(Number(args.limit || 25), 1), 100);
        const logs = await db.listDocs('adminLogs', {
          orderBy: { field: 'createdAt', direction: 'DESCENDING' },
          limit: limitNum,
        });
        return { ok: true, toolName, data: { count: logs.length, logs } };
      }

      case 'createAnnouncement': {
        const title = sanitizePlainText(args.title, 180);
        const content = sanitizeRichHtmlServer(String(args.content || ''), 15000);
        if (title.length < 5) return { ok: false, toolName, error: 'Judul pengumuman minimal 5 karakter.' };
        if (content.length < 10) return { ok: false, toolName, error: 'Isi pengumuman minimal 10 karakter.' };

        const priority = VALID_PRIORITIES.includes(args.priority as (typeof VALID_PRIORITIES)[number])
          ? String(args.priority)
          : 'normal';
        const status = args.status === 'published' ? 'published' : 'draft';
        const announcementId = generateFirestoreId('ann');
        const slug = `${generateSlugServer(String(args.slug || title))}-${announcementId.slice(-5).toLowerCase()}`.slice(0, 200);

        const payload: Record<string, unknown> = {
          title,
          slug,
          content,
          imageUrl: isValidSafeUrl(String(args.imageUrl || '')) ? String(args.imageUrl).slice(0, 500) : '',
          priority,
          status,
          expiresAt: isValidIsoDate(String(args.expiresAt || '')) ? String(args.expiresAt) : '',
          createdAt: SERVER_TIMESTAMP,
          updatedAt: SERVER_TIMESTAMP,
        };
        if (status === 'published') payload.publishedAt = SERVER_TIMESTAMP;

        await db.createDoc('announcements', announcementId, payload);
        const confirmed = await db.getDoc('announcements', announcementId);
        await writeAdminAuditLog(ctx, 'AI_BUAT_PENGUMUMAN', 'announcement', announcementId, `AI Agent membuat pengumuman "${title}" (${status}).`);
        return {
          ok: true,
          toolName,
          changedTarget: `announcements/${announcementId}`,
          data: { announcement: confirmed, publicUrl: `/pengumuman/${slug}` },
        };
      }

      case 'getAnnouncements': {
        const limitNum = Math.min(Math.max(Number(args.limit || 25), 1), 100);
        const all = await db.listDocs('announcements', {
          orderBy: { field: 'createdAt', direction: 'DESCENDING' },
          limit: 150,
        });
        const filtered = args.status ? all.filter((a) => a.status === args.status) : all;
        return { ok: true, toolName, data: { count: filtered.length, announcements: filtered.slice(0, limitNum) } };
      }

      case 'updateAnnouncement': {
        const announcementId = sanitizePlainText(args.announcementId, 128);
        if (!announcementId) return { ok: false, toolName, error: 'announcementId wajib diisi.' };
        const existing = await db.getDoc('announcements', announcementId);
        if (!existing) return { ok: false, toolName, error: `Pengumuman "${announcementId}" tidak ditemukan.` };

        const patch: Record<string, unknown> = { updatedAt: SERVER_TIMESTAMP };
        if (args.title !== undefined) patch.title = sanitizePlainText(args.title, 180);
        if (args.content !== undefined) {
          const clean = sanitizeRichHtmlServer(String(args.content), 15000);
          if (clean.length < 10) return { ok: false, toolName, error: 'Isi pengumuman minimal 10 karakter.' };
          patch.content = clean;
        }
        if (args.slug !== undefined) patch.slug = generateSlugServer(String(args.slug));
        if (args.imageUrl !== undefined) patch.imageUrl = isValidSafeUrl(String(args.imageUrl)) ? String(args.imageUrl).slice(0, 500) : '';
        if (VALID_PRIORITIES.includes(args.priority as (typeof VALID_PRIORITIES)[number])) patch.priority = args.priority;
        if (args.expiresAt !== undefined) patch.expiresAt = isValidIsoDate(String(args.expiresAt)) ? String(args.expiresAt) : '';
        if (args.status === 'draft' || args.status === 'published') {
          patch.status = args.status;
          if (args.status === 'published') patch.publishedAt = SERVER_TIMESTAMP;
        }

        await db.updateDoc('announcements', announcementId, patch);
        const updated = await db.getDoc('announcements', announcementId);
        await writeAdminAuditLog(ctx, 'AI_PERBARUI_PENGUMUMAN', 'announcement', announcementId, `AI Agent memperbarui pengumuman "${String(updated?.title || existing.title)}".`);
        return { ok: true, toolName, changedTarget: `announcements/${announcementId}`, data: { announcement: updated } };
      }

      case 'deleteAnnouncement': {
        const announcementId = sanitizePlainText(args.announcementId, 128);
        if (!announcementId) return { ok: false, toolName, error: 'announcementId wajib diisi.' };
        const existing = await db.getDoc('announcements', announcementId);
        if (!existing) return { ok: false, toolName, error: `Pengumuman "${announcementId}" tidak ditemukan.` };

        if (!ctx.confirmedDeleteTargets?.has(`deleteAnnouncement:${announcementId}`)) {
          return {
            ok: false,
            toolName,
            requiresConfirmation: {
              actionId: crypto.randomBytes(6).toString('hex'),
              toolName: 'deleteAnnouncement',
              targetType: 'announcement',
              targetId: announcementId,
              targetLabel: String(existing.title),
              args: { announcementId },
              warning: 'Pengumuman ini akan dihapus permanen dari database.',
            },
            data: { status: 'confirmation_required', message: `Menunggu konfirmasi penghapusan pengumuman "${String(existing.title)}".` },
          };
        }

        await db.deleteDoc('announcements', announcementId);
        await writeAdminAuditLog(ctx, 'AI_HAPUS_PENGUMUMAN', 'announcement', announcementId, `AI Agent menghapus pengumuman "${String(existing.title)}".`);
        return { ok: true, toolName, changedTarget: `announcements/${announcementId} (deleted)`, data: { deleted: true, announcementId } };
      }

      default:
        return { ok: false, toolName, error: `Tool "${toolName}" tidak dikenal atau tidak diizinkan.` };
    }
  } catch (err) {
    return {
      ok: false,
      toolName,
      error: err instanceof Error ? err.message : 'Gagal menjalankan tool pada database.',
    };
  }
}
