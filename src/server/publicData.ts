import { getAdminFirestore, loadFirebaseAppletConfig } from './firebaseAdmin.ts';
import { SERVER_JOB_CATEGORIES } from './categoriesCatalog.ts';
import {
  buildArticleJsonLd,
  buildBreadcrumbJsonLd,
  buildCarishopProductJsonLd,
  buildJobPostingJsonLd,
  buildNewsArticleJsonLd,
  buildOrganizationJsonLd,
  normalizeIsoDateString,
  resolveStaticRouteSeo,
  type SeoMetadataPayload,
  type SitemapEntry,
} from './seo.ts';

interface FirestoreRestValue {
  stringValue?: string;
  integerValue?: string;
  doubleValue?: number;
  booleanValue?: boolean;
  timestampValue?: string;
  arrayValue?: { values?: FirestoreRestValue[] };
}

interface FirestoreRestDoc {
  name: string;
  fields?: Record<string, FirestoreRestValue>;
  updateTime?: string;
}

function readRestField(fields: Record<string, FirestoreRestValue> | undefined, key: string): unknown {
  const v = fields?.[key];
  if (!v) return undefined;
  if (v.stringValue !== undefined) return v.stringValue;
  if (v.integerValue !== undefined) return Number(v.integerValue);
  if (v.doubleValue !== undefined) return Number(v.doubleValue);
  if (v.booleanValue !== undefined) return v.booleanValue;
  if (v.timestampValue !== undefined) return v.timestampValue;
  if (v.arrayValue?.values) {
    return v.arrayValue.values
      .map((item) => item.stringValue ?? item.integerValue ?? item.doubleValue ?? item.booleanValue ?? '')
      .filter((item) => item !== '');
  }
  return undefined;
}

function restDocToRecord(doc: FirestoreRestDoc): Record<string, unknown> {
  const result: Record<string, unknown> = {
    id: doc.name.split('/').pop() || '',
  };
  if (!doc.fields) return result;
  for (const key of Object.keys(doc.fields)) {
    result[key] = readRestField(doc.fields, key);
  }
  return result;
}

type PublicFilterSpec =
  | { field: string; stringValue: string }
  | { field: string; booleanValue: boolean };

const PUBLIC_COLLECTION_FILTERS: Record<string, PublicFilterSpec> = {
  jobs: { field: 'status', stringValue: 'approved' },
  employers: { field: 'isActive', booleanValue: true },
  articles: { field: 'status', stringValue: 'published' },
  news: { field: 'status', stringValue: 'published' },
  announcements: { field: 'status', stringValue: 'published' },
  categories: { field: 'isActive', booleanValue: true },
  carishop_products: { field: 'isPublished', booleanValue: true },
};

async function fetchCollectionPublicRest(collectionName: string): Promise<Array<Record<string, unknown>>> {
  const cfg = loadFirebaseAppletConfig();
  const dbId = cfg.firestoreDatabaseId || '(default)';

  if (collectionName === 'siteSettings') {
    const docUrl = `https://firestore.googleapis.com/v1/projects/${cfg.projectId}/databases/${dbId}/documents/siteSettings/general`;
    const resp = await fetch(docUrl);
    if (!resp.ok) return [];
    const doc = (await resp.json()) as FirestoreRestDoc;
    return doc?.name ? [restDocToRecord(doc)] : [];
  }

  const filter = PUBLIC_COLLECTION_FILTERS[collectionName];
  if (!filter) return [];

  const queryUrl = `https://firestore.googleapis.com/v1/projects/${cfg.projectId}/databases/${dbId}/documents:runQuery`;
  const resp = await fetch(queryUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      structuredQuery: {
        from: [{ collectionId: collectionName }],
        where: {
          fieldFilter: {
            field: { fieldPath: filter.field },
            op: 'EQUAL',
            value:
              'stringValue' in filter
                ? { stringValue: filter.stringValue }
                : { booleanValue: filter.booleanValue },
          },
        },
        limit: 1000,
      },
    }),
  });
  if (!resp.ok) return [];
  const rows = (await resp.json()) as Array<{ document?: FirestoreRestDoc }>;
  return rows
    .map((row) => row.document)
    .filter((doc): doc is FirestoreRestDoc => Boolean(doc && doc.name))
    .map(restDocToRecord);
}

async function fetchPublicCollection(collectionName: string): Promise<Array<Record<string, unknown>>> {
  try {
    const db = getAdminFirestore();
    if (collectionName === 'siteSettings') {
      const snap = await db.collection('siteSettings').doc('general').get();
      return snap.exists ? [{ id: snap.id, ...snap.data() }] : [];
    }
    const filter = PUBLIC_COLLECTION_FILTERS[collectionName];
    if (filter) {
      const val = 'stringValue' in filter ? filter.stringValue : filter.booleanValue;
      const snap = await db
        .collection(collectionName)
        .where(filter.field, '==', val)
        .limit(1000)
        .get();
      return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    }
    const snap = await db.collection(collectionName).limit(200).get();
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  } catch {
    return fetchCollectionPublicRest(collectionName);
  }
}

function isFutureOrTodayDeadline(deadline: unknown): boolean {
  const iso = normalizeIsoDateString(deadline)?.slice(0, 10);
  if (!iso) return false;
  const today = new Date().toISOString().slice(0, 10);
  return iso >= today;
}

function resolveSitemapLastmod(...candidates: unknown[]): string | undefined {
  for (const candidate of candidates) {
    const iso = normalizeIsoDateString(candidate);
    if (iso) return iso.slice(0, 10);
  }
  return undefined;
}

export async function resolveDynamicRouteSeo(pathname: string): Promise<SeoMetadataPayload> {
  const cleanPath = pathname.split('?')[0] || '/';
  const baseSeo = resolveStaticRouteSeo(cleanPath);

  try {
    const settingsDocs = await fetchPublicCollection('siteSettings');
    const generalSettings = settingsDocs.find((d) => d.id === 'general');
    const googleVerification = generalSettings?.googleSearchConsoleVerification
      ? String(generalSettings.googleSearchConsoleVerification)
      : undefined;

    if (cleanPath.startsWith('/lowongan/')) {
      const slug = decodeURIComponent(cleanPath.slice('/lowongan/'.length));
      const jobs = await fetchPublicCollection('jobs');
      const job = jobs.find(
        (j) =>
          j.slug === slug &&
          j.status === 'approved' &&
          isFutureOrTodayDeadline(j.deadline)
      );
      if (job) {
        const title = `${String(job.title)} — ${String(job.companyName)} (${String(job.city)})`;
        const desc = `Lowongan ${String(job.position)} di ${String(job.companyName)}, ${String(job.city)}, ${String(job.province)}. Sistem ${String(job.workSystem)}, ${String(job.jobType)}. Batas lamaran ${String(job.deadline)}.`;
        return {
          title,
          description: desc,
          keywords: [
            `loker ${String(job.city || '')}`.trim(),
            `lowongan ${String(job.position || '')}`.trim(),
            `loker ${String(job.province || '')}`.trim(),
            job.education ? `loker lulusan ${String(job.education)}` : '',
            String(job.workSystem || ''),
            String(job.companyName || ''),
            'loker terbaru',
            'loker 2026',
          ]
            .filter(Boolean)
            .join(', '),
          canonicalPath: cleanPath,
          ogType: 'article',
          ogImage: job.companyLogoUrl ? String(job.companyLogoUrl) : baseSeo.ogImage,
          noindex: false,
          googleVerification,
          structuredData: [
            buildOrganizationJsonLd(),
            buildJobPostingJsonLd({
              title: String(job.title || ''),
              description: String(job.description || ''),
              publishedAt: normalizeIsoDateString(job.publishedAt),
              createdAt: normalizeIsoDateString(job.createdAt),
              deadline: normalizeIsoDateString(job.deadline)?.slice(0, 10) || String(job.deadline || ''),
              jobType: String(job.jobType || 'Full Time'),
              workSystem: String(job.workSystem || 'WFO'),
              companyName: String(job.companyName || ''),
              companyLogoUrl: job.companyLogoUrl ? String(job.companyLogoUrl) : undefined,
              workAddress: String(job.workAddress || ''),
              city: String(job.city || ''),
              province: String(job.province || ''),
              salaryMin: typeof job.salaryMin === 'number' ? job.salaryMin : undefined,
              salaryMax: typeof job.salaryMax === 'number' ? job.salaryMax : undefined,
              hideSalary: Boolean(job.hideSalary),
            }),
          ],
        };
      }
    }

    if (cleanPath.startsWith('/perusahaan/')) {
      const slug = decodeURIComponent(cleanPath.slice('/perusahaan/'.length));
      const employers = await fetchPublicCollection('employers');
      const comp = employers.find((e) => e.slug === slug && e.isActive !== false);
      if (comp) {
        return {
          title: `${String(comp.companyName)} (${String(comp.companyId)}) — Profil Perusahaan`,
          description: `Profil resmi dan daftar lowongan kerja aktif dari ${String(comp.companyName)} di ${String(comp.city)}, ${String(comp.province)}.`,
          keywords: [
            String(comp.companyName || ''),
            `loker ${String(comp.companyName || '')}`.trim(),
            `lowongan ${String(comp.city || '')}`.trim(),
            String(comp.companyId || ''),
            'profil perusahaan indonesia',
          ]
            .filter(Boolean)
            .join(', '),
          canonicalPath: cleanPath,
          ogType: 'website',
          ogImage: comp.logoUrl ? String(comp.logoUrl) : baseSeo.ogImage,
          noindex: false,
          googleVerification,
          structuredData: [buildOrganizationJsonLd()],
        };
      }
    }

    if (cleanPath.startsWith('/artikel/')) {
      const slug = decodeURIComponent(cleanPath.slice('/artikel/'.length));
      const articles = await fetchPublicCollection('articles');
      const art = articles.find((a) => a.slug === slug && a.status === 'published');
      if (art) {
        return {
          title: String(art.metaTitle || art.title),
          description: String(art.metaDescription || art.summary),
          keywords: art.keywords
            ? String(art.keywords)
            : `${String(art.title || '')}, tips karir, info loker indonesia`,
          canonicalPath: cleanPath,
          ogType: 'article',
          ogImage: art.thumbnailUrl ? String(art.thumbnailUrl) : baseSeo.ogImage,
          noindex: false,
          googleVerification,
          structuredData: [
            buildOrganizationJsonLd(),
            buildArticleJsonLd({
              title: String(art.title || ''),
              summary: String(art.summary || ''),
              thumbnailUrl: art.thumbnailUrl ? String(art.thumbnailUrl) : undefined,
              publishedAt: normalizeIsoDateString(art.publishedAt),
              createdAt: normalizeIsoDateString(art.createdAt),
              updatedAt: normalizeIsoDateString(art.updatedAt),
              author: String(art.author || 'Denis'),
              slug: String(art.slug || slug),
            }),
          ],
        };
      }
    }

    if (cleanPath.startsWith('/carikabar/')) {
      const slug = decodeURIComponent(cleanPath.slice('/carikabar/'.length));
      const newsList = await fetchPublicCollection('news');
      const newsItem = newsList.find((n) => n.slug === slug && n.status === 'published');
      if (newsItem) {
        return {
          title: String(newsItem.metaTitle || newsItem.title),
          description: String(newsItem.metaDescription || newsItem.summary),
          keywords: newsItem.keywords
            ? String(newsItem.keywords)
            : `${String(newsItem.title || '')}, ${String(newsItem.categoryName || 'Berita')}, carikabar, carikerjaan`,
          canonicalPath: cleanPath,
          ogType: 'article',
          ogImage: newsItem.imageUrl ? String(newsItem.imageUrl) : baseSeo.ogImage,
          noindex: false,
          googleVerification,
          structuredData: [
            buildOrganizationJsonLd(),
            buildNewsArticleJsonLd({
              title: String(newsItem.title || ''),
              summary: String(newsItem.summary || ''),
              categoryName: String(newsItem.categoryName || 'Berita'),
              imageUrl: newsItem.imageUrl ? String(newsItem.imageUrl) : undefined,
              publishedAt: normalizeIsoDateString(newsItem.publishedAt),
              createdAt: normalizeIsoDateString(newsItem.createdAt),
              updatedAt: normalizeIsoDateString(newsItem.updatedAt),
              author: String(newsItem.author || 'Redaksi CariKerjaan'),
              slug: String(newsItem.slug || slug),
            }),
            buildBreadcrumbJsonLd([
              { name: 'Beranda', path: '/beranda' },
              { name: 'CariKabar', path: '/carikabar' },
              { name: String(newsItem.title || 'Berita'), path: cleanPath },
            ]),
          ],
        };
      }
    }

    if (cleanPath.startsWith('/carishop/')) {
      const slug = decodeURIComponent(cleanPath.slice('/carishop/'.length));
      const products = await fetchPublicCollection('carishop_products');
      const prod = products.find((p) => p.slug === slug && p.isPublished === true);
      if (prod) {
        const prodName = String(prod.name || 'Produk Pilihan');
        const prodDesc = prod.description
          ? String(prod.description).slice(0, 160)
          : `${prodName} — Pilihan produk menarik dari TikTok Shop, dikurasi untuk kamu di CariShop CariKerjaan.web.id.`;
        return {
          title: `${prodName} — CariShop TikTok Shop Picks`,
          description: prodDesc,
          keywords: [
            prodName,
            prod.categoryName ? String(prod.categoryName) : '',
            'carishop',
            'tiktok shop picks',
            'carikerjaan',
          ]
            .filter(Boolean)
            .join(', '),
          canonicalPath: cleanPath,
          ogType: 'website',
          ogImage: prod.imageUrl ? String(prod.imageUrl) : baseSeo.ogImage,
          noindex: false,
          googleVerification,
          structuredData: [
            buildOrganizationJsonLd(),
            buildCarishopProductJsonLd({
              name: prodName,
              description: prod.description ? String(prod.description) : undefined,
              imageUrl: prod.imageUrl ? String(prod.imageUrl) : undefined,
              price: typeof prod.price === 'number' ? prod.price : undefined,
              slug: String(prod.slug || slug),
              affiliateUrl: String(prod.affiliateUrl || ''),
              categoryName: prod.categoryName ? String(prod.categoryName) : undefined,
            }),
            buildBreadcrumbJsonLd([
              { name: 'Beranda', path: '/beranda' },
              { name: 'CariShop', path: '/carishop' },
              { name: prodName, path: cleanPath },
            ]),
          ],
        };
      }
    }

    if (cleanPath.startsWith('/pengumuman/')) {
      const slug = decodeURIComponent(cleanPath.slice('/pengumuman/'.length));
      const announcements = await fetchPublicCollection('announcements');
      const ann = announcements.find((a) => a.slug === slug && a.status === 'published');
      if (ann) {
        return {
          title: `${String(ann.title)} — Pengumuman Resmi`,
          description: String(ann.title),
          canonicalPath: cleanPath,
          ogType: 'article',
          ogImage: ann.imageUrl ? String(ann.imageUrl) : baseSeo.ogImage,
          noindex: false,
          googleVerification,
          structuredData: [buildOrganizationJsonLd()],
        };
      }
    }

    if (cleanPath.startsWith('/kategori/')) {
      const slug = decodeURIComponent(cleanPath.slice('/kategori/'.length)).toLowerCase();
      const dbCats = await fetchPublicCollection('categories');
      const dbMatch = dbCats.find(
        (c) => String(c.slug || '').toLowerCase() === slug && c.isActive !== false
      );
      const defMatch = SERVER_JOB_CATEGORIES.find((d) => d.slug.toLowerCase() === slug);
      const catName = dbMatch ? String(dbMatch.name) : defMatch?.name;
      const catSubs = Array.isArray(dbMatch?.subcategories)
        ? dbMatch.subcategories.map(String)
        : defMatch?.subcategories || [];
      if (catName) {
        return {
          title: `Lowongan Kerja ${catName} Terbaru — CariKerjaan.web.id`,
          description: `Daftar lowongan kerja ${catName}${
            catSubs.length > 0 ? ` (${catSubs.slice(0, 3).join(', ')})` : ''
          } terbaru di seluruh Indonesia. Lamar langsung tanpa perantara di CariKerjaan.web.id.`,
          keywords: [
            `loker ${catName}`.toLowerCase(),
            `lowongan kerja ${catName}`.toLowerCase(),
            ...catSubs.slice(0, 4).map((s) => `loker ${s}`.toLowerCase()),
            'carikerjaan',
          ].join(', '),
          canonicalPath: cleanPath,
          ogType: 'website',
          ogImage: baseSeo.ogImage,
          noindex: false,
          googleVerification,
          structuredData: [
            buildOrganizationJsonLd(),
            buildBreadcrumbJsonLd([
              { name: 'Beranda', path: '/beranda' },
              { name: 'Kategori Pekerjaan', path: '/kategori' },
              { name: catName, path: cleanPath },
            ]),
          ],
        };
      }
    }

    return {
      ...baseSeo,
      googleVerification,
    };
  } catch {
    return baseSeo;
  }
}

export async function generateDynamicSitemapEntries(): Promise<SitemapEntry[]> {
  const entries: SitemapEntry[] = [
    { loc: '/beranda', changefreq: 'daily', priority: '1.0' },
    { loc: '/lowongan', changefreq: 'daily', priority: '0.9' },
    { loc: '/kategori', changefreq: 'weekly', priority: '0.9' },
    { loc: '/perusahaan', changefreq: 'daily', priority: '0.8' },
    { loc: '/artikel', changefreq: 'weekly', priority: '0.8' },
    { loc: '/carikabar', changefreq: 'daily', priority: '0.9' },
    { loc: '/carishop', changefreq: 'daily', priority: '0.8' },
    { loc: '/pengumuman', changefreq: 'weekly', priority: '0.7' },
    { loc: '/laporan', changefreq: 'monthly', priority: '0.6' },
    { loc: '/tentang-kami', changefreq: 'monthly', priority: '0.6' },
    { loc: '/founder', changefreq: 'monthly', priority: '0.8' },
    { loc: '/kontak', changefreq: 'monthly', priority: '0.6' },
    { loc: '/privacy-policy', changefreq: 'monthly', priority: '0.4' },
    { loc: '/terms-and-conditions', changefreq: 'monthly', priority: '0.4' },
    { loc: '/disclaimer', changefreq: 'monthly', priority: '0.4' },
    { loc: '/kebijakan-pelaporan', changefreq: 'monthly', priority: '0.4' },
  ];

  try {
    const [jobs, employers, articles, newsList, announcements, dbCategories, carishopProducts] = await Promise.all([
      fetchPublicCollection('jobs'),
      fetchPublicCollection('employers'),
      fetchPublicCollection('articles'),
      fetchPublicCollection('news'),
      fetchPublicCollection('announcements'),
      fetchPublicCollection('categories'),
      fetchPublicCollection('carishop_products'),
    ]);

    const seenCategorySlugs = new Set<string>();
    for (const cat of dbCategories) {
      if (cat.isActive !== false && cat.slug) {
        const slug = String(cat.slug);
        seenCategorySlugs.add(slug.toLowerCase());
        entries.push({
          loc: `/kategori/${slug}`,
          lastmod: resolveSitemapLastmod(cat.updatedAt, cat.createdAt),
          changefreq: 'weekly',
          priority: '0.8',
        });
      }
    }
    if (dbCategories.length < 30) {
      for (const defCat of SERVER_JOB_CATEGORIES) {
        if (!seenCategorySlugs.has(defCat.slug.toLowerCase())) {
          entries.push({
            loc: `/kategori/${defCat.slug}`,
            changefreq: 'weekly',
            priority: '0.8',
          });
        }
      }
    }

    for (const job of jobs) {
      const hasValidDeadline = !job.deadline || isFutureOrTodayDeadline(job.deadline);
      if (job.status === 'approved' && hasValidDeadline && job.slug) {
        entries.push({
          loc: `/lowongan/${String(job.slug)}`,
          lastmod: resolveSitemapLastmod(job.updatedAt, job.publishedAt, job.createdAt),
          changefreq: 'daily',
          priority: '0.9',
        });
      }
    }

    for (const emp of employers) {
      if (emp.isActive !== false && emp.slug) {
        entries.push({
          loc: `/perusahaan/${String(emp.slug)}`,
          lastmod: resolveSitemapLastmod(emp.updatedAt, emp.createdAt),
          changefreq: 'weekly',
          priority: '0.7',
        });
      }
    }

    for (const art of articles) {
      if (art.status === 'published' && art.slug) {
        entries.push({
          loc: `/artikel/${String(art.slug)}`,
          lastmod: resolveSitemapLastmod(art.updatedAt, art.publishedAt, art.createdAt),
          changefreq: 'weekly',
          priority: '0.7',
        });
      }
    }

    for (const newsItem of newsList) {
      if (newsItem.status === 'published' && newsItem.slug) {
        entries.push({
          loc: `/carikabar/${String(newsItem.slug)}`,
          lastmod: resolveSitemapLastmod(newsItem.updatedAt, newsItem.publishedAt, newsItem.createdAt),
          changefreq: 'daily',
          priority: '0.8',
        });
      }
    }

    for (const ann of announcements) {
      if (ann.status === 'published' && ann.slug) {
        entries.push({
          loc: `/pengumuman/${String(ann.slug)}`,
          lastmod: resolveSitemapLastmod(ann.updatedAt, ann.publishedAt, ann.createdAt),
          changefreq: 'weekly',
          priority: '0.6',
        });
      }
    }

    for (const prod of carishopProducts) {
      if (prod.isPublished === true && prod.slug) {
        entries.push({
          loc: `/carishop/${String(prod.slug)}`,
          lastmod: resolveSitemapLastmod(prod.updatedAt, prod.createdAt),
          changefreq: 'daily',
          priority: '0.7',
        });
      }
    }
  } catch {
    return entries;
  }

  return entries;
}
