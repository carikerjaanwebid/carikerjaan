export interface SeoMetadataPayload {
  title: string;
  description: string;
  canonicalPath: string;
  ogType: 'website' | 'article';
  ogImage: string;
  noindex: boolean;
  structuredData: Array<Record<string, unknown>>;
  googleVerification?: string;
}

export interface SitemapEntry {
  loc: string;
  lastmod?: string;
  changefreq?: 'daily' | 'weekly' | 'monthly';
  priority?: string;
}

const SITE_DOMAIN = 'https://carikerjaan.web.id';
const SITE_NAME = 'CariKerjaan.web.id';
const DEFAULT_OG_IMAGE =
  'https://carikerjaan.web.id/assets/aistudio/file_00000000f5148211b6616dd5919ff6bb_f745941b.png';

export function escapeHtml(input: string): string {
  return String(input)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function normalizeIsoDateString(value: unknown): string | undefined {
  if (value === null || value === undefined || value === '') return undefined;

  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed) return undefined;
    if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
      const parsed = Date.parse(`${trimmed}T00:00:00Z`);
      return Number.isNaN(parsed) ? undefined : trimmed;
    }
    if (/^\d{4}-\d{2}-\d{2}T/.test(trimmed)) {
      const parsed = Date.parse(trimmed);
      return Number.isNaN(parsed) ? undefined : new Date(parsed).toISOString();
    }
    return undefined;
  }

  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? undefined : value.toISOString();
  }

  if (typeof value === 'number' && Number.isFinite(value)) {
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? undefined : d.toISOString();
  }

  if (typeof value === 'object') {
    const maybeTs = value as {
      toDate?: () => Date;
      seconds?: number;
      _seconds?: number;
    };
    if (typeof maybeTs.toDate === 'function') {
      try {
        const d = maybeTs.toDate();
        return d instanceof Date && !Number.isNaN(d.getTime()) ? d.toISOString() : undefined;
      } catch {
        return undefined;
      }
    }
    const secs =
      typeof maybeTs.seconds === 'number'
        ? maybeTs.seconds
        : typeof maybeTs._seconds === 'number'
          ? maybeTs._seconds
          : undefined;
    if (secs !== undefined && Number.isFinite(secs)) {
      const d = new Date(secs * 1000);
      return Number.isNaN(d.getTime()) ? undefined : d.toISOString();
    }
  }

  return undefined;
}

export function isValidSitemapDate(value: string | undefined): value is string {
  if (!value) return false;
  if (
    !/^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2}))?$/.test(value)
  ) {
    return false;
  }
  return !Number.isNaN(Date.parse(value.length === 10 ? `${value}T00:00:00Z` : value));
}

export function buildOrganizationJsonLd(): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: SITE_NAME,
    url: SITE_DOMAIN,
    logo: DEFAULT_OG_IMAGE,
    email: 'carikerjaan.web.id@gmail.com',
    founder: {
      '@type': 'Person',
      name: 'Denis',
    },
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Indramayu',
      addressRegion: 'Jawa Barat',
      addressCountry: 'ID',
    },
  };
}

export function buildWebSiteJsonLd(): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_NAME,
    url: SITE_DOMAIN,
    potentialAction: {
      '@type': 'SearchAction',
      target: `${SITE_DOMAIN}/lowongan?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  };
}

export function buildJobPostingJsonLd(job: {
  title: string;
  description: string;
  publishedAt?: string;
  createdAt?: string;
  deadline: string;
  jobType: string;
  workSystem: string;
  companyName: string;
  companyLogoUrl?: string;
  workAddress: string;
  city: string;
  province: string;
  salaryMin?: number;
  salaryMax?: number;
  hideSalary?: boolean;
}): Record<string, unknown> {
  const empTypeMap: Record<string, string> = {
    'Full Time': 'FULL_TIME',
    'Part Time': 'PART_TIME',
    Freelance: 'CONTRACTOR',
    Kontrak: 'CONTRACTOR',
    Magang: 'INTERN',
  };

  const payload: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'JobPosting',
    title: job.title,
    description: job.description,
    datePosted: job.publishedAt || job.createdAt || new Date().toISOString(),
    validThrough: job.deadline,
    employmentType: empTypeMap[job.jobType] || 'OTHER',
    hiringOrganization: {
      '@type': 'Organization',
      name: job.companyName,
      logo: job.companyLogoUrl || DEFAULT_OG_IMAGE,
    },
    jobLocation: {
      '@type': 'Place',
      address: {
        '@type': 'PostalAddress',
        streetAddress: job.workAddress,
        addressLocality: job.city,
        addressRegion: job.province,
        addressCountry: 'ID',
      },
    },
  };

  if (job.workSystem === 'WFH') {
    payload.jobLocationType = 'TELECOMMUTE';
  }

  if (!job.hideSalary && (job.salaryMin || job.salaryMax)) {
    payload.baseSalary = {
      '@type': 'MonetaryAmount',
      currency: 'IDR',
      value: {
        '@type': 'QuantitativeValue',
        minValue: job.salaryMin || job.salaryMax,
        maxValue: job.salaryMax || job.salaryMin,
        unitText: 'MONTH',
      },
    };
  }

  return payload;
}

export function buildArticleJsonLd(article: {
  title: string;
  summary: string;
  thumbnailUrl?: string;
  publishedAt?: string;
  createdAt?: string;
  updatedAt?: string;
  author: string;
  slug: string;
}): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.title,
    description: article.summary,
    image: article.thumbnailUrl || DEFAULT_OG_IMAGE,
    datePublished: article.publishedAt || article.createdAt,
    dateModified: article.updatedAt || article.publishedAt || article.createdAt,
    author: {
      '@type': 'Person',
      name: article.author || 'Denis',
    },
    publisher: {
      '@type': 'Organization',
      name: SITE_NAME,
      logo: {
        '@type': 'ImageObject',
        url: DEFAULT_OG_IMAGE,
      },
    },
    mainEntityOfPage: `${SITE_DOMAIN}/artikel/${article.slug}`,
  };
}

export function resolveStaticRouteSeo(pathname: string): SeoMetadataPayload {
  const cleanPath = pathname.split('?')[0] || '/';
  const baseOrg = buildOrganizationJsonLd();

  const staticMap: Record<string, { title: string; description: string; noindex?: boolean }> = {
    '/': {
      title: 'CariKerjaan.web.id — Temukan Pekerjaan Impianmu Sekarang!',
      description:
        'Platform pencarian dan penerbitan lowongan pekerjaan profesional di seluruh Indonesia. Temukan lowongan terverifikasi dan lamar langsung ke perusahaan.',
    },
    '/beranda': {
      title: 'CariKerjaan.web.id — Temukan Pekerjaan Impianmu Sekarang!',
      description:
        'Platform pencarian dan penerbitan lowongan pekerjaan profesional di seluruh Indonesia. Temukan lowongan terverifikasi dan lamar langsung ke perusahaan.',
    },
    '/lowongan': {
      title: 'Cari Lowongan Kerja Terbaru di Indonesia — CariKerjaan.web.id',
      description:
        'Jelajahi daftar lowongan kerja aktif dari perusahaan di seluruh provinsi Indonesia berdasarkan gaji, pendidikan, dan sistem kerja.',
    },
    '/perusahaan': {
      title: 'Daftar Perusahaan & Penerbit Lowongan — CariKerjaan.web.id',
      description:
        'Telusuri profil resmi perusahaan terverifikasi lengkap dengan ID CKWI dan daftar lowongan aktif di CariKerjaan.web.id.',
    },
    '/artikel': {
      title: 'Artikel & Panduan Karir — CariKerjaan.web.id',
      description:
        'Baca artikel karir, tips membuat CV, panduan wawancara kerja, serta informasi ketenagakerjaan Indonesia.',
    },
    '/pengumuman': {
      title: 'Pengumuman Resmi — CariKerjaan.web.id',
      description:
        'Informasi terbaru, pembaruan kebijakan keamanan, dan pengumuman resmi dari tim CariKerjaan.web.id.',
    },
    '/laporan': {
      title: 'Laporkan Lowongan Palsu & Penipuan — CariKerjaan.web.id',
      description:
        'Laporkan indikasi lowongan kerja palsu atau pungutan biaya tidak sah dengan mencantumkan ID perusahaan CKWI.',
    },
    '/tentang-kami': {
      title: 'Tentang Kami — CariKerjaan.web.id',
      description:
        'Mengenal CariKerjaan.web.id, platform lowongan kerja yang dikembangkan oleh Denis di Indramayu, Jawa Barat.',
    },
    '/kontak': {
      title: 'Hubungi Kami — CariKerjaan.web.id',
      description:
        'Hubungi tim CariKerjaan.web.id melalui email carikerjaan.web.id@gmail.com atau WhatsApp resmi.',
    },
    '/privacy-policy': {
      title: 'Kebijakan Privasi — CariKerjaan.web.id',
      description:
        'Kebijakan privasi pengelolaan data pencari kerja, perusahaan, dan keamanan berkas CV di CariKerjaan.web.id.',
    },
    '/terms-and-conditions': {
      title: 'Syarat & Ketentuan — CariKerjaan.web.id',
      description:
        'Ketentuan penggunaan layanan bagi pencari kerja dan perusahaan penerbit lowongan di CariKerjaan.web.id.',
    },
    '/disclaimer': {
      title: 'Disclaimer — CariKerjaan.web.id',
      description:
        'Penyangkalan tanggung jawab dan panduan kewaspadaan melamar pekerjaan di CariKerjaan.web.id.',
    },
    '/kebijakan-pelaporan': {
      title: 'Kebijakan Pelaporan — CariKerjaan.web.id',
      description:
        'Mekanisme penanganan aduan pelanggaran dan penipuan lowongan menggunakan ID perusahaan CKWI.',
    },
    '/login': {
      title: 'Masuk Akun — CariKerjaan.web.id',
      description: 'Masuk ke akun Pencari Kerja atau Penerbit Lowongan CariKerjaan.web.id.',
      noindex: true,
    },
    '/daftar': {
      title: 'Daftar Akun Baru — CariKerjaan.web.id',
      description:
        'Daftar sebagai Pencari Kerja atau Penerbit Lowongan di CariKerjaan.web.id.',
    },
  };

  if (
    cleanPath.startsWith('/dashboard') ||
    cleanPath.startsWith('/onboarding') ||
    cleanPath.startsWith('/admin')
  ) {
    return {
      title: 'Area Akun Terbatas — CariKerjaan.web.id',
      description: 'Halaman akun pengguna CariKerjaan.web.id.',
      canonicalPath: cleanPath,
      ogType: 'website',
      ogImage: DEFAULT_OG_IMAGE,
      noindex: true,
      structuredData: [baseOrg],
    };
  }

  const matched = staticMap[cleanPath];
  if (matched) {
    return {
      title: matched.title,
      description: matched.description,
      canonicalPath: cleanPath === '/' ? '/beranda' : cleanPath,
      ogType: 'website',
      ogImage: DEFAULT_OG_IMAGE,
      noindex: Boolean(matched.noindex),
      structuredData:
        cleanPath === '/' || cleanPath === '/beranda'
          ? [baseOrg, buildWebSiteJsonLd()]
          : [baseOrg],
    };
  }

  return {
    title: 'CariKerjaan.web.id — Temukan Pekerjaan Impianmu Sekarang!',
    description:
      'Platform pencarian dan penerbitan lowongan pekerjaan profesional di seluruh Indonesia.',
    canonicalPath: cleanPath,
    ogType: 'website',
    ogImage: DEFAULT_OG_IMAGE,
    noindex: false,
    structuredData: [baseOrg],
  };
}

export function injectSsrMetadataIntoHtml(
  templateHtml: string,
  appHtml: string,
  seo: SeoMetadataPayload
): string {
  const fullTitle = escapeHtml(
    seo.title.includes(SITE_NAME) ? seo.title : `${seo.title} — ${SITE_NAME}`
  );
  const desc = escapeHtml(seo.description);
  const canonical = escapeHtml(
    `${SITE_DOMAIN}${seo.canonicalPath.startsWith('/') ? seo.canonicalPath : `/${seo.canonicalPath}`}`
  );
  const ogImg = escapeHtml(seo.ogImage || DEFAULT_OG_IMAGE);
  const robots = seo.noindex ? 'noindex, nofollow' : 'index, follow';

  let out = templateHtml.replace(/<title>[\s\S]*?<\/title>/i, `<title>${fullTitle}</title>`);
  out = out.replace(
    /<meta\s+name="description"[^>]*>/i,
    `<meta name="description" content="${desc}" />`
  );
  out = out.replace(
    /<meta\s+name="robots"[^>]*>/i,
    `<meta name="robots" content="${robots}" />`
  );
  out = out.replace(
    /<link\s+rel="canonical"[^>]*>/i,
    `<link rel="canonical" href="${canonical}" />`
  );
  out = out.replace(
    /<meta\s+property="og:type"[^>]*>/i,
    `<meta property="og:type" content="${seo.ogType}" />`
  );
  out = out.replace(
    /<meta\s+property="og:title"[^>]*>/i,
    `<meta property="og:title" content="${fullTitle}" />`
  );
  out = out.replace(
    /<meta\s+property="og:description"[^>]*>/i,
    `<meta property="og:description" content="${desc}" />`
  );
  out = out.replace(
    /<meta\s+property="og:url"[^>]*>/i,
    `<meta property="og:url" content="${canonical}" />`
  );
  out = out.replace(
    /<meta\s+property="og:image"[^>]*>/i,
    `<meta property="og:image" content="${ogImg}" />`
  );
  out = out.replace(
    /<meta\s+name="twitter:title"[^>]*>/i,
    `<meta name="twitter:title" content="${fullTitle}" />`
  );
  out = out.replace(
    /<meta\s+name="twitter:description"[^>]*>/i,
    `<meta name="twitter:description" content="${desc}" />`
  );

  const extraHeadParts: string[] = [];
  if (seo.googleVerification) {
    extraHeadParts.push(
      `<meta name="google-site-verification" content="${escapeHtml(seo.googleVerification)}" />`
    );
  }
  if (seo.structuredData.length > 0) {
    const jsonText = JSON.stringify(
      seo.structuredData.length === 1 ? seo.structuredData[0] : seo.structuredData
    ).replace(/<\//g, '<\\/');
    extraHeadParts.push(
      `<script id="ckwi-ssr-jsonld" type="application/ld+json">${jsonText}</script>`
    );
  }

  out = out.replace(
    /<meta\s+name="ssr-head-slot"[^>]*>/i,
    extraHeadParts.join('\n    ')
  );
  out = out.replace('<div id="root"></div>', `<div id="root">${appHtml}</div>`);
  return out;
}

export function buildSitemapXml(entries: SitemapEntry[]): string {
  const urlsXml = entries
    .map((entry) => {
      const loc = escapeHtml(
        entry.loc.startsWith('http')
          ? entry.loc
          : `${SITE_DOMAIN}${entry.loc.startsWith('/') ? entry.loc : `/${entry.loc}`}`
      );
      const safeLastmod = isValidSitemapDate(entry.lastmod) ? entry.lastmod : undefined;
      const lastmodTag = safeLastmod ? `<lastmod>${escapeHtml(safeLastmod)}</lastmod>` : '';
      const freqTag = entry.changefreq ? `<changefreq>${entry.changefreq}</changefreq>` : '';
      const priorityTag = entry.priority ? `<priority>${entry.priority}</priority>` : '';
      return `  <url><loc>${loc}</loc>${lastmodTag}${freqTag}${priorityTag}</url>`;
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urlsXml}\n</urlset>`;
}

export function buildRobotsTxt(): string {
  return [
    'User-agent: *',
    'Allow: /',
    'Disallow: /admin',
    'Disallow: /dashboard/',
    'Disallow: /onboarding/',
    'Disallow: /api/',
    `Sitemap: ${SITE_DOMAIN}/sitemap.xml`,
    '',
  ].join('\n');
}
