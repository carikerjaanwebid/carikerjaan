import {
  SERVER_PROVINCE_ENTRIES,
  findServerLocationBySlug,
} from './categoriesCatalog.ts';

export interface SeoMetadataPayload {
  title: string;
  description: string;
  keywords?: string;
  canonicalPath: string;
  ogType: 'website' | 'article';
  ogImage: string;
  noindex: boolean;
  structuredData: Array<Record<string, unknown>>;
  googleVerification?: string;
  matchedRoute?: boolean;
}

export interface SitemapEntry {
  loc: string;
  lastmod?: string;
  changefreq?: 'daily' | 'weekly' | 'monthly';
  priority?: string;
}

export const SITE_DOMAIN = 'https://carikerjaan.web.id';
const SITE_NAME = 'CariKerjaan.web.id';
const SITE_ICON_IMAGE = 'https://carikerjaan.web.id/favicon-192x192.png';
export const DEFAULT_OG_IMAGE =
  'https://carikerjaan.web.id/assets/aistudio/file_00000000f5148211b6616dd5919ff6bb_f745941b.png';
export const CARISHOP_OG_IMAGE =
  'https://carikerjaan.web.id/assets/aistudio/20261211_234749_87a942fb.png';
export const CARIAI_OG_IMAGE =
  'https://carikerjaan.web.id/assets/aistudio/20261213_013833_0aa78bde.png';
export const DEFAULT_SEO_KEYWORDS =
  'loker, info loker, kerja, cari kerja, kerjaan online, kerja online, loker 2026, loker 2027, loker terbaru, loker lulusan smk, loker lulusan sma, loker 18 tahun, loker fresh graduate, loker wfh, lowongan kerja indonesia, carikerjaan, carikabar';

const SEARCH_FILTER_PARAM_KEYS = new Set([
  'q',
  'provinsi',
  'kategori',
  'sub',
  'kota',
  'pendidikan',
  'tipe',
  'sistem',
  'gaji',
  'hari',
  'page',
]);

export function parseUrlPathAndSearch(rawUrl: string): {
  cleanPath: string;
  searchParams: URLSearchParams;
} {
  const [rawPath = '/', rawQuery = ''] = String(rawUrl || '/').split('?');
  const cleanPath = rawPath.replace(/\/+$/, '') || '/';
  return {
    cleanPath,
    searchParams: new URLSearchParams(rawQuery),
  };
}

export function hasSearchFilterQuery(rawUrl: string): boolean {
  const { searchParams } = parseUrlPathAndSearch(rawUrl);
  for (const [key, value] of searchParams.entries()) {
    if (SEARCH_FILTER_PARAM_KEYS.has(key.toLowerCase()) && value.trim().length > 0) {
      return true;
    }
  }
  return false;
}

export function escapeHtml(input: string): string {
  return String(input)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function serializeJsonForHtmlScript(value: unknown): string {
  return JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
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

export function getJakartaTodayIsoDate(referenceDate: Date = new Date()): string {
  try {
    const formatted = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Jakarta',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(referenceDate);
    if (/^\d{4}-\d{2}-\d{2}$/.test(formatted)) {
      return formatted;
    }
  } catch {
    // Fallback to fixed UTC+7 offset calculation
  }
  const jakartaDate = new Date(referenceDate.getTime() + 7 * 60 * 60 * 1000);
  const year = jakartaDate.getUTCFullYear();
  const month = String(jakartaDate.getUTCMonth() + 1).padStart(2, '0');
  const day = String(jakartaDate.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function isActiveJobDeadline(
  deadline: unknown,
  referenceDate: Date = new Date()
): boolean {
  if (deadline === null || deadline === undefined || String(deadline).trim() === '') {
    return true;
  }
  const iso = normalizeIsoDateString(deadline)?.slice(0, 10);
  if (!iso) return false;
  return iso >= getJakartaTodayIsoDate(referenceDate);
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
    alternateName: ['Cari Kerjaan', 'CariKerjaan', 'Portal Loker Indonesia'],
    url: SITE_DOMAIN,
    logo: {
      '@type': 'ImageObject',
      url: SITE_ICON_IMAGE,
      width: 192,
      height: 192,
    },
    image: DEFAULT_OG_IMAGE,
    email: 'carikerjaan.web.id@gmail.com',
    areaServed: {
      '@type': 'Country',
      name: 'Indonesia',
    },
    knowsAbout: [
      'Info Loker Terbaru Indonesia',
      'Lowongan Kerja Lulusan SMA dan SMK',
      'Kerja Online dan Remote WFH',
      'Lowongan Kerja Fresh Graduate 2026 2027',
    ],
    founder: {
      '@type': 'Person',
      name: 'Logis Denis Prabowo',
      birthDate: '2008-02-08',
      url: `${SITE_DOMAIN}/founder`,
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
    alternateName: ['Cari Kerjaan', 'Info Loker CariKerjaan'],
    url: SITE_DOMAIN,
    inLanguage: 'id-ID',
    keywords: DEFAULT_SEO_KEYWORDS,
    potentialAction: {
      '@type': 'SearchAction',
      target: `${SITE_DOMAIN}/lowongan?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  };
}

export function buildCollectionPageJsonLd(page: {
  name: string;
  path: string;
  description: string;
}): Record<string, unknown> {
  const normalizedPath = page.path.startsWith('/') ? page.path : `/${page.path}`;
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: page.name,
    url: `${SITE_DOMAIN}${normalizedPath}`,
    description: page.description,
    inLanguage: 'id-ID',
    isPartOf: {
      '@type': 'WebSite',
      name: SITE_NAME,
      url: SITE_DOMAIN,
    },
  };
}

export function buildEmployerOrganizationJsonLd(company: {
  companyName: string;
  companyId?: string;
  slug: string;
  logoUrl?: string;
  address?: string;
  city?: string;
  province?: string;
  website?: string;
}): Record<string, unknown> {
  const payload: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: company.companyName,
    url: `${SITE_DOMAIN}/perusahaan/${company.slug}`,
    address: {
      '@type': 'PostalAddress',
      streetAddress: company.address || '',
      addressLocality: company.city || '',
      addressRegion: company.province || '',
      addressCountry: 'ID',
    },
  };
  if (company.companyId) payload.identifier = company.companyId;
  if (company.logoUrl) payload.logo = company.logoUrl;
  if (company.website && /^https?:\/\//i.test(company.website)) {
    payload.sameAs = company.website;
  }
  return payload;
}

export interface ParsedServerWorkAddress {
  streetAddress: string;
  addressLocality: string;
  addressRegion: string;
  postalCode?: string;
  isPureRemote: boolean;
}

const SERVER_REMOTE_ONLY_REGEX =
  /^(?:remote|wfh|work\s+from\s+home|kerja\s+remote|kerja\s+online|online|fleksibel|flexible|di\s+rumah|dari\s+rumah|mana\s+saja|anywhere|seluruh\s+indonesia|wherever)[.,\s\-/()]*$/i;

const SERVER_NON_POSTAL_PREFIX_REGEX =
  /\b(?:no\.?|nomor|rt\.?|rw\.?|km\.?|blok|kav\.?|kavling|lt\.?|lantai|unit|gedung|gang|gg\.?|telp\.?|hp\.?|wa\.?|kode|ext\.?|room|kamar|ruang|jl\.?|jalan)\s*[:.\-#]?\s*$/i;

function normalizeServerAddressSegment(value: string): string {
  return value
    .toLowerCase()
    .replace(/\b(kabupaten|kab\.?|kota\s+administrasi|kota\s+adm\.?|kota|provinsi|prov\.?)\b/gi, ' ')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function parseServerIndonesianWorkAddress(
  workAddress?: string,
  city?: string,
  province?: string
): ParsedServerWorkAddress {
  const rawAddress = String(workAddress || '').trim();
  const cleanCity = String(city || '').trim();
  const cleanProvince = String(province || '').trim();
  const isPureRemote = !rawAddress || SERVER_REMOTE_ONLY_REGEX.test(rawAddress);

  if (isPureRemote) {
    return {
      streetAddress: rawAddress,
      addressLocality: cleanCity,
      addressRegion: cleanProvince,
      isPureRemote: true,
    };
  }

  let working = rawAddress;
  let postalCode: string | undefined;

  const explicitMatch = working.match(
    /(?:,|\s|^)\b(?:kode\s*pos|kodepos|k\.?\s*pos|kp\.?)\s*[:.\-]?\s*([1-9]\d{4})\b/i
  );
  if (explicitMatch && explicitMatch[1]) {
    postalCode = explicitMatch[1];
    working = working.replace(explicitMatch[0], ' ');
  } else {
    const trailingMatches = Array.from(working.matchAll(/(?:,|\s|^)([1-9]\d{4})(?=\s*(?:,|$))/g));
    for (let i = trailingMatches.length - 1; i >= 0; i -= 1) {
      const m = trailingMatches[i];
      const fullIdx = m.index ?? 0;
      const beforeText = working.slice(0, fullIdx).trim();
      if (!SERVER_NON_POSTAL_PREFIX_REGEX.test(beforeText)) {
        postalCode = m[1];
        working = working.slice(0, fullIdx) + working.slice(fullIdx + m[0].length);
        break;
      }
    }
  }

  let segments = working
    .split(',')
    .map((s) => s.replace(/\s+/g, ' ').trim())
    .filter(Boolean);

  const normCity = normalizeServerAddressSegment(cleanCity);
  const normProvince = normalizeServerAddressSegment(cleanProvince);
  while (segments.length > 1) {
    const lastNorm = normalizeServerAddressSegment(segments[segments.length - 1]);
    if (
      (normProvince && lastNorm === normProvince) ||
      (normCity && lastNorm === normCity)
    ) {
      segments = segments.slice(0, -1);
    } else {
      break;
    }
  }

  const streetAddress = segments.join(', ').replace(/^[,\s-]+|[,\s-]+$/g, '') || rawAddress;

  return {
    streetAddress,
    addressLocality: cleanCity,
    addressRegion: cleanProvince,
    ...(postalCode ? { postalCode } : {}),
    isPureRemote: false,
  };
}

export function buildServerJobDetailSeoTitle(job: {
  title?: string;
  position?: string;
  city?: string;
}): string {
  const baseTitle = String(job.title || job.position || 'Lowongan Kerja').trim();
  const cityRaw = String(job.city || '').trim();
  const hasPrefix = /^lowongan(\s+kerja)?\b/i.test(baseTitle);
  const titleWithPrefix = hasPrefix ? baseTitle : `Lowongan Kerja ${baseTitle}`;

  const normTitle = normalizeServerAddressSegment(titleWithPrefix);
  const normCity = normalizeServerAddressSegment(cityRaw);
  const alreadyHasCity = Boolean(normCity && normTitle.includes(normCity));
  const fullCore =
    cityRaw && !alreadyHasCity ? `${titleWithPrefix} ${cityRaw}` : titleWithPrefix;

  return fullCore.includes(SITE_NAME) ? fullCore : `${fullCore} — ${SITE_NAME}`;
}

export function buildServerJobDetailSeoDescription(job: {
  position?: string;
  title?: string;
  companyName?: string;
  city?: string;
  province?: string;
  minEducation?: string;
  workSystem?: string;
  jobType?: string;
  deadline?: string;
}): string {
  const pos = String(job.position || job.title || 'Pekerjaan').trim();
  const company = String(job.companyName || 'Perusahaan').trim();
  const locParts = [String(job.city || '').trim(), String(job.province || '').trim()].filter(Boolean);
  const locText = locParts.length > 0 ? ` di ${locParts.join(', ')}` : '';
  const eduText = job.minEducation ? ` Pendidikan minimal ${job.minEducation}.` : '';
  const modeParts = [job.jobType, job.workSystem].filter(Boolean);
  const modeText = modeParts.length > 0 ? ` (${modeParts.join(' · ')})` : '';
  const cleanDeadline = String(job.deadline || '').trim().slice(0, 10);
  const deadlineText = cleanDeadline ? ` Batas lamaran ${cleanDeadline}.` : '';
  return `Lowongan kerja ${pos} di ${company}${locText}${modeText}.${eduText}${deadlineText} Lamar langsung via CariKerjaan.web.id.`;
}

export function buildLocationSeoPayload(location: {
  slug: string;
  displayName: string;
  type: 'province' | 'city';
  provinceName: string;
  provinceSlug: string;
}, options?: { hasFilterParams?: boolean; googleVerification?: string; isEmpty?: boolean }): SeoMetadataPayload {
  const canonicalPath = `/lokasi/${location.slug}`;
  const title = `Info Loker ${location.displayName} Terbaru 2026–2027 — CariKerjaan.web.id`;
  const description = `Temukan informasi lowongan kerja terbaru di ${location.displayName} melalui CariKerjaan.web.id. Jelajahi berbagai posisi pekerjaan berdasarkan pendidikan, pengalaman, dan jenis pekerjaan.`;
  const breadcrumbItems: Array<{ name: string; path: string }> = [
    { name: 'Beranda', path: '/beranda' },
    { name: 'Lowongan Kerja', path: '/lowongan' },
  ];
  if (location.type === 'city' && location.provinceSlug && location.provinceSlug !== location.slug) {
    breadcrumbItems.push({
      name: location.provinceName,
      path: `/lokasi/${location.provinceSlug}`,
    });
  }
  breadcrumbItems.push({ name: location.displayName, path: canonicalPath });

  return {
    title,
    description,
    keywords: [
      `loker ${location.displayName}`.toLowerCase(),
      `lowongan kerja ${location.displayName}`.toLowerCase(),
      `info loker ${location.displayName} terbaru`.toLowerCase(),
      `kerja di ${location.displayName}`.toLowerCase(),
      location.provinceName && location.provinceName !== location.displayName
        ? `loker ${location.provinceName}`.toLowerCase()
        : '',
      'loker 2026',
      'loker 2027',
      'carikerjaan',
    ]
      .filter(Boolean)
      .join(', '),
    canonicalPath,
    ogType: 'website',
    ogImage: DEFAULT_OG_IMAGE,
    noindex: Boolean(options?.hasFilterParams) || Boolean(options?.isEmpty),
    googleVerification: options?.googleVerification,
    matchedRoute: true,
    structuredData: [
      buildOrganizationJsonLd(),
      buildCollectionPageJsonLd({
        name: `Lowongan Kerja Terbaru di ${location.displayName}`,
        path: canonicalPath,
        description,
      }),
      buildBreadcrumbJsonLd(breadcrumbItems),
    ],
  };
}

export function buildJobPostingJsonLd(job: {
  title: string;
  description: string;
  publishedAt?: string;
  createdAt?: string;
  deadline?: string;
  jobType: string;
  workSystem: string;
  companyName: string;
  companyLogoUrl?: string;
  companySlug?: string;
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

  const hiringOrg: Record<string, unknown> = {
    '@type': 'Organization',
    name: job.companyName,
    logo: job.companyLogoUrl || DEFAULT_OG_IMAGE,
  };
  if (job.companySlug) {
    hiringOrg.sameAs = `${SITE_DOMAIN}/perusahaan/${job.companySlug}`;
  }

  const normalizedDeadline = normalizeIsoDateString(job.deadline)?.slice(0, 10);
  const parsedAddr = parseServerIndonesianWorkAddress(job.workAddress, job.city, job.province);
  const isRemote = job.workSystem === 'WFH';

  const payload: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'JobPosting',
    title: job.title,
    description: job.description,
    datePosted: job.publishedAt || job.createdAt || new Date().toISOString(),
    employmentType: empTypeMap[job.jobType] || 'OTHER',
    hiringOrganization: hiringOrg,
  };

  if (normalizedDeadline) {
    payload.validThrough = `${normalizedDeadline}T23:59:59+07:00`;
  }

  if (isRemote) {
    payload.jobLocationType = 'TELECOMMUTE';
    payload.applicantLocationRequirements = {
      '@type': 'Country',
      name: 'Indonesia',
    };
  }

  if (!isRemote || !parsedAddr.isPureRemote) {
    const postalAddress: Record<string, unknown> = {
      '@type': 'PostalAddress',
      streetAddress: parsedAddr.streetAddress,
      addressLocality: parsedAddr.addressLocality,
      addressRegion: parsedAddr.addressRegion,
      addressCountry: 'ID',
    };
    if (parsedAddr.postalCode) {
      postalAddress.postalCode = parsedAddr.postalCode;
    }
    payload.jobLocation = {
      '@type': 'Place',
      address: postalAddress,
    };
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
        url: SITE_ICON_IMAGE,
      },
    },
    mainEntityOfPage: `${SITE_DOMAIN}/artikel/${article.slug}`,
  };
}

export function buildNewsArticleJsonLd(news: {
  title: string;
  summary: string;
  categoryName: string;
  imageUrl?: string;
  publishedAt?: string;
  createdAt?: string;
  updatedAt?: string;
  author: string;
  slug: string;
}): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    headline: news.title,
    description: news.summary,
    articleSection: news.categoryName || 'Berita Terbaru',
    image: [news.imageUrl || DEFAULT_OG_IMAGE],
    datePublished: news.publishedAt || news.createdAt,
    dateModified: news.updatedAt || news.publishedAt || news.createdAt,
    author: {
      '@type': 'Person',
      name: news.author || 'Redaksi CariKerjaan',
    },
    publisher: {
      '@type': 'Organization',
      name: SITE_NAME,
      logo: {
        '@type': 'ImageObject',
        url: SITE_ICON_IMAGE,
      },
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': `${SITE_DOMAIN}/carikabar/${news.slug}`,
    },
  };
}

export function buildFounderJsonLd(): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    url: `${SITE_DOMAIN}/founder`,
    name: 'Founder CariKerjaan.web.id — Logis Denis Prabowo',
    mainEntity: {
      '@type': 'Person',
      name: 'Logis Denis Prabowo',
      birthDate: '2008-02-08',
      birthPlace: {
        '@type': 'Place',
        name: 'Indramayu, Jawa Barat, Indonesia',
      },
      jobTitle: 'Founder & Pengembang',
      worksFor: {
        '@type': 'Organization',
        name: SITE_NAME,
        url: SITE_DOMAIN,
      },
      url: `${SITE_DOMAIN}/founder`,
      image: `${SITE_DOMAIN}/assets/aistudio/file_000000007af48207907fdba170b3c31b_e51bede6.png`,
      sameAs: [SITE_DOMAIN, 'https://wa.me/6282379474173'],
    },
  };
}

export function buildBreadcrumbJsonLd(
  items: Array<{ name: string; path: string }>
): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: item.path.startsWith('http')
        ? item.path
        : `${SITE_DOMAIN}${item.path.startsWith('/') ? item.path : `/${item.path}`}`,
    })),
  };
}

export function buildCarishopProductJsonLd(product: {
  name: string;
  description?: string;
  imageUrl?: string;
  price?: number;
  slug: string;
  affiliateUrl: string;
  categoryName?: string;
}): Record<string, unknown> {
  const payload: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description:
      product.description ||
      `${product.name} — Rekomendasi produk pilihan CariShop di CariKerjaan.web.id.`,
    url: `${SITE_DOMAIN}/carishop/${product.slug}`,
  };
  if (product.imageUrl) {
    payload.image = [product.imageUrl];
  }
  if (product.categoryName) {
    payload.category = product.categoryName;
  }
  if (typeof product.price === 'number' && product.price > 0) {
    payload.offers = {
      '@type': 'Offer',
      priceCurrency: 'IDR',
      price: product.price,
      availability: 'https://schema.org/InStock',
      url: `${SITE_DOMAIN}/carishop/${product.slug}`,
    };
  }
  return payload;
}

export function resolveStaticRouteSeo(rawUrl: string): SeoMetadataPayload {
  const { cleanPath } = parseUrlPathAndSearch(rawUrl);
  const hasFilterParams = hasSearchFilterQuery(rawUrl);
  const baseOrg = buildOrganizationJsonLd();

  const staticMap: Record<
    string,
    {
      title: string;
      description: string;
      keywords?: string;
      ogImage?: string;
      noindex?: boolean;
      collectionName?: string;
      breadcrumbLabel?: string;
    }
  > = {
    '/': {
      title: 'CariKerjaan.web.id — Info Loker Terbaru 2026–2027 di Indonesia',
      description:
        'Temukan loker terbaru hari ini di seluruh Indonesia. Cari lowongan kerja SMA/SMK, fresh graduate, kerja online, WFH, dan berbagai posisi pekerjaan di CariKerjaan.web.id.',
      keywords: DEFAULT_SEO_KEYWORDS,
    },
    '/beranda': {
      title: 'CariKerjaan.web.id — Info Loker Terbaru 2026–2027 di Indonesia',
      description:
        'Temukan loker terbaru hari ini di seluruh Indonesia. Cari lowongan kerja SMA/SMK, fresh graduate, kerja online, WFH, dan berbagai posisi pekerjaan di CariKerjaan.web.id.',
      keywords: DEFAULT_SEO_KEYWORDS,
    },
    '/lowongan': {
      title: 'Info Loker Terbaru 2026–2027 SMA/SMK, S1 & Kerja Online — CariKerjaan.web.id',
      description:
        'Daftar lowongan kerja terbaru di Indonesia untuk lulusan SMA/SMK, D3/S1, usia minimal 18 tahun, part time, hingga kerja online WFH dari perusahaan terkurasi.',
      keywords:
        'loker terbaru, loker 2026, loker 2027, loker lulusan smk, loker lulusan sma, loker 18 tahun, kerjaan online, kerja wfh, loker full time, loker part time, lowongan kerja indonesia',
      collectionName: 'Daftar Lowongan Kerja Terbaru Indonesia',
      breadcrumbLabel: 'Lowongan Kerja',
    },
    '/kategori': {
      title: 'Kategori Pekerjaan Indonesia (40+ Bidang Karir) — CariKerjaan.web.id',
      description:
        'Jelajahi 40 kategori pekerjaan profesional beserta subkategori lengkap di Indonesia: Administrasi, IT, Keuangan, Marketing, Manufaktur, Kuliner, dan lainnya.',
      keywords:
        'kategori pekerjaan indonesia, bidang pekerjaan, loker it, loker administrasi, loker marketing, loker pabrik, loker remote, carikerjaan',
      collectionName: 'Kategori Pekerjaan Indonesia — CariKerjaan.web.id',
      breadcrumbLabel: 'Kategori Pekerjaan',
    },
    '/perusahaan': {
      title: 'Daftar Perusahaan & Penerbit Lowongan — CariKerjaan.web.id',
      description:
        'Telusuri profil resmi perusahaan terverifikasi lengkap dengan ID CKWI dan daftar lowongan aktif di CariKerjaan.web.id.',
      keywords:
        'perusahaan pembuka loker, profil perusahaan indonesia, perusahaan terverifikasi ckwi, rekrutmen resmi, loker perusahaan',
      collectionName: 'Daftar Perusahaan & Penerbit Lowongan Indonesia',
      breadcrumbLabel: 'Perusahaan',
    },
    '/artikel': {
      title: 'Artikel Karir, Tips Melamar Kerja & Panduan CV — CariKerjaan.web.id',
      description:
        'Baca artikel karir, tips membuat CV lolos seleksi, panduan wawancara kerja, serta informasi loker dan ketenagakerjaan Indonesia.',
      keywords:
        'artikel karir, tips melamar kerja, cara membuat cv, panduan wawancara kerja, info ketenagakerjaan, loker indonesia',
      collectionName: 'Artikel & Panduan Karir CariKerjaan.web.id',
      breadcrumbLabel: 'Artikel',
    },
    '/carikabar': {
      title: 'CariKabar — Portal Berita Terkini, Dunia Kerja & Informasi Indonesia',
      description:
        'Baca berita terbaru, kabar ketenagakerjaan, informasi ekonomi, teknologi, dan peristiwa terkini di CariKabar CariKerjaan.web.id.',
      keywords:
        'carikabar, berita terbaru, berita indonesia, kabar ketenagakerjaan, berita karir, info terkini, carikerjaan',
      collectionName: 'CariKabar — Portal Berita Indonesia',
      breadcrumbLabel: 'CariKabar',
    },
    '/carishop': {
      title: 'CariShop — TikTok Shop Picks & Produk Pilihan | CariKerjaan.web.id',
      description:
        'Temukan Produk Menarik Pilihan Kami. Berbagai pilihan produk menarik dari TikTok Shop, dikurasi oleh CariKerjaan.web.id.',
      keywords:
        'carishop, tiktok shop picks, rekomendasi produk pilihan, belanja pilihan, produk populer, carikerjaan',
      ogImage: CARISHOP_OG_IMAGE,
      collectionName: 'CariShop — TikTok Shop Picks',
      breadcrumbLabel: 'CariShop',
    },
    '/cariai': {
      title: 'CariAI — Asisten AI Pencarian Lowongan Kerja | CariKerjaan.web.id',
      description:
        'Tanya CariAI (AI For Ask About Jobs) untuk mencari lowongan kerja aktif terbaru di CariKerjaan.web.id berdasarkan lokasi, jabatan, pendidikan, dan perusahaan, serta tips CV & interview.',
      keywords:
        'cariai, ai loker, chatbot lowongan kerja, asisten pencari kerja ai, tanya loker, info loker terbaru, carikerjaan',
      ogImage: CARIAI_OG_IMAGE,
      breadcrumbLabel: 'CariAI',
    },
    '/caricv': {
      title: 'CariCV — Pembuat & Optimasi CV AI ATS-Friendly | CariKerjaan.web.id',
      description:
        'Buat, perbaiki, dan optimalkan CV profesional ATS-friendly serta surat lamaran kerja berbahasa Indonesia dengan mesin Groq AI, tersimpan privat per akun dan ekspor PDF langsung di browser.',
      keywords:
        'caricv, buat cv online, cv ats friendly, pembuat cv ai, surat lamaran kerja, optimasi cv, carikerjaan',
      breadcrumbLabel: 'CariCV',
    },
    '/lorong-3d': {
      title: 'Lorong Loker 3D Interaktif — CariKerjaan.web.id',
      description:
        'Jelajahi pameran lowongan kerja terbaru dalam ruang lorong 3D interaktif CariKerjaan.web.id menggunakan joystick atau keyboard WASD.',
      keywords:
        'lorong loker 3d, pameran kerja virtual, job fair 3d, info loker interaktif, carikerjaan',
      breadcrumbLabel: 'Lorong Loker 3D',
    },
    '/pengumuman': {
      title: 'Pengumuman Resmi — CariKerjaan.web.id',
      description:
        'Informasi terbaru, pembaruan kebijakan keamanan, dan pengumuman resmi dari tim CariKerjaan.web.id.',
      collectionName: 'Pengumuman Resmi CariKerjaan.web.id',
      breadcrumbLabel: 'Pengumuman',
    },
    '/laporan': {
      title: 'Laporkan Lowongan Palsu & Penipuan — CariKerjaan.web.id',
      description:
        'Laporkan indikasi lowongan kerja palsu atau pungutan biaya tidak sah dengan mencantumkan ID perusahaan CKWI.',
      breadcrumbLabel: 'Pelaporan',
    },
    '/tentang-kami': {
      title: 'Tentang Kami — CariKerjaan.web.id',
      description:
        'Mengenal CariKerjaan.web.id, platform lowongan kerja yang dikembangkan oleh Logis Denis Prabowo di Indramayu, Jawa Barat.',
      breadcrumbLabel: 'Tentang Kami',
    },
    '/founder': {
      title: 'Founder CariKerjaan.web.id — Logis Denis Prabowo',
      description:
        'Profil resmi Logis Denis Prabowo (Indramayu, 08 Februari 2008), Founder dan pengembang carikerjaan.web.id. Hubungi kerja sama via WhatsApp 082379474173.',
      keywords:
        'Logis Denis Prabowo, founder carikerjaan.web.id, pendiri carikerjaan, pembuat carikerjaan, kerja sama carikerjaan, Indramayu',
      breadcrumbLabel: 'Founder',
    },
    '/kontak': {
      title: 'Hubungi Kami — CariKerjaan.web.id',
      description:
        'Hubungi tim CariKerjaan.web.id melalui email carikerjaan.web.id@gmail.com atau WhatsApp resmi.',
      breadcrumbLabel: 'Kontak',
    },
    '/privacy-policy': {
      title: 'Kebijakan Privasi — CariKerjaan.web.id',
      description:
        'Kebijakan privasi pengelolaan data pencari kerja, perusahaan, dan keamanan berkas CV di CariKerjaan.web.id.',
      breadcrumbLabel: 'Kebijakan Privasi',
    },
    '/terms-and-conditions': {
      title: 'Syarat & Ketentuan — CariKerjaan.web.id',
      description:
        'Ketentuan penggunaan layanan bagi pencari kerja dan perusahaan penerbit lowongan di CariKerjaan.web.id.',
      breadcrumbLabel: 'Syarat & Ketentuan',
    },
    '/disclaimer': {
      title: 'Disclaimer — CariKerjaan.web.id',
      description:
        'Penyangkalan tanggung jawab dan panduan kewaspadaan melamar pekerjaan di CariKerjaan.web.id.',
      breadcrumbLabel: 'Disclaimer',
    },
    '/kebijakan-pelaporan': {
      title: 'Kebijakan Pelaporan — CariKerjaan.web.id',
      description:
        'Mekanisme penanganan aduan pelanggaran dan penipuan lowongan menggunakan ID perusahaan CKWI.',
      breadcrumbLabel: 'Kebijakan Pelaporan',
    },
    '/login': {
      title: 'Login CariKerjaan.web.id — Masuk ke Akun Pencari Kerja',
      description:
        'Login ke CariKerjaan.web.id untuk mengakses akun pencari kerja, menemukan lowongan terbaru, mengelola profil, dan mendapatkan informasi pekerjaan di Indonesia.',
      keywords:
        'carikerjaan web id login, carikerjaan login, login carikerjaan, masuk akun carikerjaan, carikerjaan web id masuk, login pencari kerja',
      breadcrumbLabel: 'Login Akun',
    },
    '/daftar': {
      title: 'Daftar Akun Baru — CariKerjaan.web.id',
      description:
        'Daftar sebagai Pencari Kerja atau Penerbit Lowongan di CariKerjaan.web.id.',
      breadcrumbLabel: 'Daftar Akun',
    },
    '/404': {
      title: 'Halaman Tidak Ditemukan (404) — CariKerjaan.web.id',
      description:
        'Halaman yang Anda cari tidak tersedia atau telah dipindahkan di CariKerjaan.web.id.',
      noindex: true,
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
      matchedRoute: true,
      structuredData: [baseOrg],
    };
  }

  if (cleanPath.startsWith('/lokasi/')) {
    const locSlug = decodeURIComponent(cleanPath.slice('/lokasi/'.length)).toLowerCase();
    const matchedLocation = findServerLocationBySlug(locSlug);
    if (matchedLocation) {
      return buildLocationSeoPayload(matchedLocation, { hasFilterParams });
    }
  }

  if (cleanPath.startsWith('/lowongan/lokasi/')) {
    const provSlug = decodeURIComponent(cleanPath.slice('/lowongan/lokasi/'.length)).toLowerCase();
    const matchedProvince = SERVER_PROVINCE_ENTRIES.find((p) => p.slug === provSlug);
    if (matchedProvince) {
      const canonical = `/lokasi/${matchedProvince.slug}`;
      const description = `Temukan informasi lowongan kerja terbaru di ${matchedProvince.name} melalui CariKerjaan.web.id. Jelajahi berbagai posisi pekerjaan berdasarkan pendidikan, pengalaman, dan jenis pekerjaan.`;
      return {
        title: `Info Loker ${matchedProvince.name} Terbaru 2026–2027 — CariKerjaan.web.id`,
        description,
        keywords: `loker ${matchedProvince.name}, lowongan kerja ${matchedProvince.name}, loker terbaru ${matchedProvince.name}, kerja di ${matchedProvince.name}, carikerjaan`,
        canonicalPath: canonical,
        ogType: 'website',
        ogImage: DEFAULT_OG_IMAGE,
        noindex: hasFilterParams,
        matchedRoute: true,
        structuredData: [
          baseOrg,
          buildCollectionPageJsonLd({
            name: `Lowongan Kerja Terbaru di ${matchedProvince.name}`,
            path: canonical,
            description,
          }),
          buildBreadcrumbJsonLd([
            { name: 'Beranda', path: '/beranda' },
            { name: 'Lowongan Kerja', path: '/lowongan' },
            { name: matchedProvince.name, path: canonical },
          ]),
        ],
      };
    }
  }

  const matched = staticMap[cleanPath];
  if (matched) {
    const canonicalPath = cleanPath === '/' ? '/beranda' : cleanPath;
    const structuredData: Array<Record<string, unknown>> =
      cleanPath === '/' || cleanPath === '/beranda'
        ? [baseOrg, buildWebSiteJsonLd()]
        : cleanPath === '/founder'
          ? [baseOrg, buildFounderJsonLd()]
          : [baseOrg];

    if (cleanPath === '/login') {
      structuredData.push({
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        name: matched.title,
        url: `${SITE_DOMAIN}/login`,
        description: matched.description,
        inLanguage: 'id-ID',
        isPartOf: {
          '@type': 'WebSite',
          name: SITE_NAME,
          url: SITE_DOMAIN,
        },
      });
    }

    if (matched.collectionName) {
      structuredData.push(
        buildCollectionPageJsonLd({
          name: matched.collectionName,
          path: canonicalPath,
          description: matched.description,
        })
      );
    }

    if (matched.breadcrumbLabel && cleanPath !== '/' && cleanPath !== '/beranda') {
      structuredData.push(
        buildBreadcrumbJsonLd([
          { name: 'Beranda', path: '/beranda' },
          { name: matched.breadcrumbLabel, path: canonicalPath },
        ])
      );
    }

    if (cleanPath === '/cariai') {
      structuredData.push({
        '@context': 'https://schema.org',
        '@type': 'WebApplication',
        name: 'CARI AI — AI For Ask About Jobs',
        url: `${SITE_DOMAIN}/cariai`,
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'All',
        inLanguage: 'id-ID',
        description: matched.description,
        image: CARIAI_OG_IMAGE,
        provider: {
          '@type': 'Organization',
          name: SITE_NAME,
          url: SITE_DOMAIN,
        },
      });
    }

    const isFilterableDirectory =
      cleanPath === '/lowongan' ||
      cleanPath === '/perusahaan' ||
      cleanPath === '/carikabar' ||
      cleanPath === '/carishop';

    return {
      title: matched.title,
      description: matched.description,
      keywords: matched.keywords || DEFAULT_SEO_KEYWORDS,
      canonicalPath,
      ogType: 'website',
      ogImage: matched.ogImage || DEFAULT_OG_IMAGE,
      noindex: Boolean(matched.noindex) || (isFilterableDirectory && hasFilterParams),
      matchedRoute: true,
      structuredData,
    };
  }

  return {
    title: 'Halaman Tidak Ditemukan (404) — CariKerjaan.web.id',
    description:
      'Halaman yang Anda cari tidak tersedia atau telah dipindahkan di CariKerjaan.web.id.',
    keywords: DEFAULT_SEO_KEYWORDS,
    canonicalPath: cleanPath,
    ogType: 'website',
    ogImage: DEFAULT_OG_IMAGE,
    noindex: true,
    matchedRoute: false,
    structuredData: [baseOrg],
  };
}

export function injectSsrMetadataIntoHtml(
  templateHtml: string,
  appHtml: string,
  seo: SeoMetadataPayload,
  ssrData?: Record<string, unknown> | null
): string {
  const fullTitle = escapeHtml(
    seo.title.includes(SITE_NAME) ? seo.title : `${seo.title} — ${SITE_NAME}`
  );
  const desc = escapeHtml(seo.description);
  const keywords = escapeHtml(seo.keywords || DEFAULT_SEO_KEYWORDS);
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
  if (/<meta\s+name="keywords"[^>]*>/i.test(out)) {
    out = out.replace(
      /<meta\s+name="keywords"[^>]*>/i,
      `<meta name="keywords" content="${keywords}" />`
    );
  }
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
    /<meta\s+property="og:image:secure_url"[^>]*>/i,
    `<meta property="og:image:secure_url" content="${ogImg}" />`
  );
  out = out.replace(
    /<meta\s+property="og:image:alt"[^>]*>/i,
    `<meta property="og:image:alt" content="${fullTitle}" />`
  );
  out = out.replace(
    /<meta\s+name="twitter:title"[^>]*>/i,
    `<meta name="twitter:title" content="${fullTitle}" />`
  );
  out = out.replace(
    /<meta\s+name="twitter:description"[^>]*>/i,
    `<meta name="twitter:description" content="${desc}" />`
  );
  out = out.replace(
    /<meta\s+name="twitter:image"[^>]*>/i,
    `<meta name="twitter:image" content="${ogImg}" />`
  );

  const extraHeadParts: string[] = [];
  if (!/<meta\s+name="keywords"[^>]*>/i.test(out)) {
    extraHeadParts.push(`<meta name="keywords" content="${keywords}" />`);
  }
  if (seo.googleVerification) {
    extraHeadParts.push(
      `<meta name="google-site-verification" content="${escapeHtml(seo.googleVerification)}" />`
    );
  }
  if (seo.structuredData.length > 0) {
    const jsonText = serializeJsonForHtmlScript(
      seo.structuredData.length === 1 ? seo.structuredData[0] : seo.structuredData
    );
    extraHeadParts.push(
      `<script id="ckwi-ssr-jsonld" type="application/ld+json">${jsonText}</script>`
    );
  }
  if (ssrData) {
    extraHeadParts.push(
      `<script id="ckwi-ssr-data">window.__CKWI_SSR_DATA__=${serializeJsonForHtmlScript(ssrData)};</script>`
    );
  }

  out = out.replace(
    /<meta\s+name="ssr-head-slot"[^>]*>/i,
    extraHeadParts.join('\n    ')
  );
  out = out.replace('<div id="root"></div>', `<div id="root">${appHtml}</div>`);
  return out;
}

function isBlockedSitemapPath(locUrl: string): boolean {
  const pathOnly = locUrl.startsWith(SITE_DOMAIN)
    ? locUrl.slice(SITE_DOMAIN.length) || '/'
    : locUrl;
  return (
    pathOnly.startsWith('/admin') ||
    pathOnly.startsWith('/dashboard') ||
    pathOnly.startsWith('/onboarding') ||
    pathOnly.startsWith('/api') ||
    pathOnly === '/404'
  );
}

export function buildSitemapXml(entries: SitemapEntry[]): string {
  const seen = new Set<string>();
  const urlsXml: string[] = [];

  for (const entry of entries) {
    const rawLoc = entry.loc.startsWith('http')
      ? entry.loc
      : `${SITE_DOMAIN}${entry.loc.startsWith('/') ? entry.loc : `/${entry.loc}`}`;
    const normalizedLoc = rawLoc.replace(/\/+$/, '') || SITE_DOMAIN;
    if (seen.has(normalizedLoc) || isBlockedSitemapPath(normalizedLoc)) {
      continue;
    }
    seen.add(normalizedLoc);

    const loc = escapeHtml(normalizedLoc);
    const safeLastmod = isValidSitemapDate(entry.lastmod) ? entry.lastmod : undefined;
    const lastmodTag = safeLastmod ? `<lastmod>${escapeHtml(safeLastmod)}</lastmod>` : '';
    const freqTag = entry.changefreq ? `<changefreq>${entry.changefreq}</changefreq>` : '';
    const priorityTag = entry.priority ? `<priority>${entry.priority}</priority>` : '';
    urlsXml.push(`  <url><loc>${loc}</loc>${lastmodTag}${freqTag}${priorityTag}</url>`);
  }

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urlsXml.join('\n')}\n</urlset>`;
}

export function buildRobotsTxt(): string {
  return [
    'User-agent: Googlebot',
    'Allow: /',
    'Allow: /login',
    'Allow: /assets/',
    'Disallow: /admin',
    'Disallow: /dashboard/',
    'Disallow: /onboarding/',
    'Disallow: /api/',
    '',
    'User-agent: Google-InspectionTool',
    'Allow: /',
    'Allow: /login',
    'Disallow: /admin',
    'Disallow: /dashboard/',
    'Disallow: /onboarding/',
    'Disallow: /api/',
    '',
    'User-agent: Googlebot-Image',
    'Allow: /',
    '',
    'User-agent: *',
    'Allow: /',
    'Allow: /login',
    'Allow: /assets/',
    'Disallow: /admin',
    'Disallow: /dashboard/',
    'Disallow: /onboarding/',
    'Disallow: /api/',
    '',
    `Sitemap: ${SITE_DOMAIN}/sitemap.xml`,
    '',
  ].join('\n');
}
