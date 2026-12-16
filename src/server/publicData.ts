import { FieldPath } from 'firebase-admin/firestore';
import { getAdminFirestore, loadFirebaseAppletConfig } from './firebaseAdmin.ts';
import {
  SERVER_JOB_CATEGORIES,
  SERVER_LOCATION_ENTRIES,
  SERVER_PROVINCE_ENTRIES,
  doesServerJobMatchLocation,
  findServerCitySlug,
  findServerLocationBySlug,
  normalizeCategoryKey,
  normalizeLocationBase,
  slugifyServer,
  type ServerLocationEntry,
} from './categoriesCatalog.ts';
import {
  CARISHOP_OG_IMAGE,
  DEFAULT_OG_IMAGE,
  buildArticleJsonLd,
  buildBreadcrumbJsonLd,
  buildCarishopProductJsonLd,
  buildCollectionPageJsonLd,
  buildEmployerOrganizationJsonLd,
  buildJobPostingJsonLd,
  buildLocationSeoPayload,
  buildNewsArticleJsonLd,
  buildOrganizationJsonLd,
  buildServerJobDetailSeoDescription,
  buildServerJobDetailSeoTitle,
  hasSearchFilterQuery,
  isActiveJobDeadline,
  normalizeIsoDateString,
  parseUrlPathAndSearch,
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

export interface SsrRouteResolution {
  seo: SeoMetadataPayload;
  ssrData: Record<string, unknown>;
  httpStatus: number;
  fetchFailed: boolean;
}

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

const memoryCache = new Map<string, CacheEntry<unknown>>();

function getCachedValue<T>(key: string): T | undefined {
  const entry = memoryCache.get(key);
  if (!entry) return undefined;
  if (entry.expiresAt <= Date.now()) {
    memoryCache.delete(key);
    return undefined;
  }
  return entry.value as T;
}

function setCachedValue<T>(key: string, value: T, ttlMs: number): T {
  memoryCache.set(key, { value, expiresAt: Date.now() + ttlMs });
  return value;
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
    _docName: doc.name,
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
  newsCategories: { field: 'isActive', booleanValue: true },
  announcements: { field: 'status', stringValue: 'published' },
  categories: { field: 'isActive', booleanValue: true },
  carishop_products: { field: 'isPublished', booleanValue: true },
};

function toRestFieldFilter(field: string, value: string | boolean) {
  return {
    fieldFilter: {
      field: { fieldPath: field },
      op: 'EQUAL',
      value: typeof value === 'string' ? { stringValue: value } : { booleanValue: value },
    },
  };
}

async function fetchPublicRestQuery(
  collectionName: string,
  extraFilters: Array<{ field: string; value: string | boolean }> = [],
  limitCount = 1000,
  startAfterDocName?: string
): Promise<Array<Record<string, unknown>>> {
  const cfg = loadFirebaseAppletConfig();
  const dbId = cfg.firestoreDatabaseId || '(default)';

  if (collectionName === 'siteSettings') {
    const docUrl = `https://firestore.googleapis.com/v1/projects/${cfg.projectId}/databases/${dbId}/documents/siteSettings/general`;
    const resp = await fetch(docUrl);
    if (resp.status === 404) return [];
    if (!resp.ok) throw new Error(`REST status ${resp.status}`);
    const doc = (await resp.json()) as FirestoreRestDoc;
    return doc?.name ? [restDocToRecord(doc)] : [];
  }

  const baseFilter = PUBLIC_COLLECTION_FILTERS[collectionName];
  const allFilters: Array<{ field: string; value: string | boolean }> = [];
  if (baseFilter) {
    allFilters.push({
      field: baseFilter.field,
      value: 'stringValue' in baseFilter ? baseFilter.stringValue : baseFilter.booleanValue,
    });
  }
  for (const extra of extraFilters) {
    allFilters.push(extra);
  }

  const structuredQuery: Record<string, unknown> = {
    from: [{ collectionId: collectionName }],
    limit: limitCount,
  };

  if (allFilters.length === 1) {
    structuredQuery.where = toRestFieldFilter(allFilters[0].field, allFilters[0].value);
  } else if (allFilters.length > 1) {
    structuredQuery.where = {
      compositeFilter: {
        op: 'AND',
        filters: allFilters.map((f) => toRestFieldFilter(f.field, f.value)),
      },
    };
  }

  if (startAfterDocName) {
    structuredQuery.orderBy = [{ field: { fieldPath: '__name__' }, direction: 'ASCENDING' }];
    structuredQuery.startAt = {
      values: [{ referenceValue: startAfterDocName }],
      before: false,
    };
  }

  const queryUrl = `https://firestore.googleapis.com/v1/projects/${cfg.projectId}/databases/${dbId}/documents:runQuery`;
  const resp = await fetch(queryUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ structuredQuery }),
  });
  if (!resp.ok) {
    throw new Error(`REST runQuery ${collectionName} failed: ${resp.status}`);
  }
  const rows = (await resp.json()) as Array<{ document?: FirestoreRestDoc }>;
  return rows
    .map((row) => row.document)
    .filter((doc): doc is FirestoreRestDoc => Boolean(doc && doc.name))
    .map(restDocToRecord);
}

async function fetchPublicCollectionBatch(
  collectionName: string,
  extraFilters: Array<{ field: string; value: string | boolean }> = [],
  limitCount = 1000
): Promise<{ items: Array<Record<string, unknown>>; ok: boolean }> {
  try {
    const db = getAdminFirestore();
    if (collectionName === 'siteSettings') {
      const snap = await db.collection('siteSettings').doc('general').get();
      return { items: snap.exists ? [{ id: snap.id, ...snap.data() }] : [], ok: true };
    }
    let ref: FirebaseFirestore.Query = db.collection(collectionName);
    const baseFilter = PUBLIC_COLLECTION_FILTERS[collectionName];
    if (baseFilter) {
      const val = 'stringValue' in baseFilter ? baseFilter.stringValue : baseFilter.booleanValue;
      ref = ref.where(baseFilter.field, '==', val);
    }
    for (const extra of extraFilters) {
      ref = ref.where(extra.field, '==', extra.value);
    }
    const snap = await ref.limit(limitCount).get();
    return {
      items: snap.docs.map((d) => ({ id: d.id, ...d.data() })),
      ok: true,
    };
  } catch {
    try {
      const items = await fetchPublicRestQuery(collectionName, extraFilters, limitCount);
      return { items, ok: true };
    } catch {
      return { items: [], ok: false };
    }
  }
}

async function fetchAllPublicCollection(collectionName: string): Promise<Array<Record<string, unknown>>> {
  const pageSize = 1000;
  try {
    const db = getAdminFirestore();
    if (collectionName === 'siteSettings') {
      const snap = await db.collection('siteSettings').doc('general').get();
      return snap.exists ? [{ id: snap.id, ...snap.data() }] : [];
    }
    let baseRef: FirebaseFirestore.Query = db.collection(collectionName);
    const filter = PUBLIC_COLLECTION_FILTERS[collectionName];
    if (filter) {
      const val = 'stringValue' in filter ? filter.stringValue : filter.booleanValue;
      baseRef = baseRef.where(filter.field, '==', val);
    }

    const firstSnap = await baseRef.limit(pageSize).get();
    const collected = firstSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
    if (firstSnap.docs.length < pageSize) {
      return collected;
    }

    // Paginate beyond 1000 using documentId cursor if needed
    const seenIds = new Set(collected.map((d) => String(d.id)));
    let lastId = String(firstSnap.docs[firstSnap.docs.length - 1].id);
    for (let page = 0; page < 10; page += 1) {
      const nextSnap = await baseRef
        .orderBy(FieldPath.documentId())
        .startAfter(lastId)
        .limit(pageSize)
        .get();
      if (nextSnap.empty) break;
      for (const doc of nextSnap.docs) {
        if (!seenIds.has(doc.id)) {
          seenIds.add(doc.id);
          collected.push({ id: doc.id, ...doc.data() });
        }
      }
      if (nextSnap.docs.length < pageSize) break;
      lastId = nextSnap.docs[nextSnap.docs.length - 1].id;
    }
    return collected;
  } catch {
    try {
      const firstBatch = await fetchPublicRestQuery(collectionName, [], pageSize);
      if (firstBatch.length < pageSize) {
        return firstBatch;
      }
      const seenIds = new Set(firstBatch.map((d) => String(d.id)));
      const all = [...firstBatch];
      let cursorName = String(firstBatch[firstBatch.length - 1]._docName || '');
      for (let page = 0; page < 10 && cursorName; page += 1) {
        const nextBatch = await fetchPublicRestQuery(collectionName, [], pageSize, cursorName);
        if (nextBatch.length === 0) break;
        for (const item of nextBatch) {
          const id = String(item.id || '');
          if (!seenIds.has(id)) {
            seenIds.add(id);
            all.push(item);
          }
        }
        if (nextBatch.length < pageSize) break;
        cursorName = String(nextBatch[nextBatch.length - 1]._docName || '');
      }
      return all;
    } catch {
      return [];
    }
  }
}

async function fetchPublicBySlug(
  collectionName: string,
  slug: string
): Promise<{ items: Array<Record<string, unknown>>; ok: boolean }> {
  return fetchPublicCollectionBatch(collectionName, [{ field: 'slug', value: slug }], 5);
}

async function fetchPublicSettingsCached(): Promise<Record<string, unknown> | null> {
  const cached = getCachedValue<Record<string, unknown> | null>('siteSettings:general');
  if (cached !== undefined) return cached;
  const { items, ok } = await fetchPublicCollectionBatch('siteSettings', [], 1);
  const found = items.find((d) => d.id === 'general') || null;
  if (ok) {
    setCachedValue('siteSettings:general', found, 60_000);
  }
  return found;
}

function mapServerSiteSettings(raw: Record<string, unknown> | null): Record<string, unknown> | null {
  if (!raw) return null;
  return {
    siteName: String(raw.siteName || 'CariKerjaan.web.id'),
    slogan: String(raw.slogan || 'Temukan Pekerjaan Impianmu Sekarang!'),
    contactEmail: String(raw.contactEmail || 'carikerjaan.web.id@gmail.com'),
    contactWhatsapp: String(raw.contactWhatsapp || '082379474173'),
    location: String(raw.location || 'Indramayu, Jawa Barat, Indonesia'),
    announcementBanner: raw.announcementBanner ? String(raw.announcementBanner) : '',
    maintenanceMode: Boolean(raw.maintenanceMode),
    googleSearchConsoleVerification: raw.googleSearchConsoleVerification
      ? String(raw.googleSearchConsoleVerification)
      : '',
    updatedAt: normalizeIsoDateString(raw.updatedAt) || '',
  };
}

function mapServerJobRecord(raw: Record<string, unknown>): Record<string, unknown> {
  return {
    id: String(raw.id || ''),
    slug: String(raw.slug || ''),
    employerUid: String(raw.employerUid || ''),
    companyId: String(raw.companyId || ''),
    companyName: String(raw.companyName || ''),
    companySlug: String(raw.companySlug || ''),
    companyLogoUrl: raw.companyLogoUrl ? String(raw.companyLogoUrl) : '',
    companyVerified: Boolean(raw.companyVerified),
    title: String(raw.title || ''),
    position: String(raw.position || ''),
    category: String(raw.category || ''),
    subcategory: raw.subcategory ? String(raw.subcategory) : '',
    description: String(raw.description || ''),
    requirements: String(raw.requirements || ''),
    salaryMin: typeof raw.salaryMin === 'number' ? raw.salaryMin : undefined,
    salaryMax: typeof raw.salaryMax === 'number' ? raw.salaryMax : undefined,
    hideSalary: Boolean(raw.hideSalary),
    workAddress: String(raw.workAddress || ''),
    province: String(raw.province || ''),
    city: String(raw.city || ''),
    district: String(raw.district || ''),
    minEducation: String(raw.minEducation || ''),
    minAge: Number(raw.minAge || 18),
    maxAge: Number(raw.maxAge || 45),
    experience: raw.experience ? String(raw.experience) : '',
    headcount: typeof raw.headcount === 'number' ? raw.headcount : undefined,
    jobType: String(raw.jobType || 'Full Time'),
    workSystem: String(raw.workSystem || 'WFO'),
    applyMethod:
      raw.applyMethod === 'email' || raw.applyMethod === 'link' ? raw.applyMethod : 'whatsapp',
    whatsappNumber: raw.whatsappNumber ? String(raw.whatsappNumber) : '',
    applyEmail: raw.applyEmail ? String(raw.applyEmail) : '',
    applyUrl: raw.applyUrl ? String(raw.applyUrl) : '',
    deadline: normalizeIsoDateString(raw.deadline)?.slice(0, 10) || String(raw.deadline || ''),
    status: String(raw.status || 'approved'),
    rejectionReason: raw.rejectionReason ? String(raw.rejectionReason) : '',
    viewsCount: Number(raw.viewsCount || 0),
    savedCount: Number(raw.savedCount || 0),
    publishedAt: normalizeIsoDateString(raw.publishedAt) || '',
    createdAt: normalizeIsoDateString(raw.createdAt) || '',
    updatedAt: normalizeIsoDateString(raw.updatedAt) || '',
  };
}

function mapServerEmployerRecord(raw: Record<string, unknown>): Record<string, unknown> {
  return {
    uid: String(raw.uid || raw.id || ''),
    companyId: String(raw.companyId || ''),
    companyName: String(raw.companyName || ''),
    slug: String(raw.slug || ''),
    address: String(raw.address || ''),
    province: String(raw.province || ''),
    city: String(raw.city || ''),
    district: String(raw.district || ''),
    phone: String(raw.phone || ''),
    whatsapp: String(raw.whatsapp || ''),
    website: raw.website ? String(raw.website) : '',
    instagram: raw.instagram ? String(raw.instagram) : '',
    tiktok: raw.tiktok ? String(raw.tiktok) : '',
    facebook: raw.facebook ? String(raw.facebook) : '',
    twitter: raw.twitter ? String(raw.twitter) : '',
    logoUrl: String(raw.logoUrl || ''),
    logoPublicId: raw.logoPublicId ? String(raw.logoPublicId) : '',
    description: String(raw.description || ''),
    verificationStatus: String(raw.verificationStatus || 'pending'),
    verificationReason: raw.verificationReason ? String(raw.verificationReason) : '',
    isActive: raw.isActive !== false,
    createdAt: normalizeIsoDateString(raw.createdAt) || '',
    updatedAt: normalizeIsoDateString(raw.updatedAt) || '',
  };
}

function mapServerArticleRecord(raw: Record<string, unknown>): Record<string, unknown> {
  return {
    id: String(raw.id || ''),
    title: String(raw.title || ''),
    slug: String(raw.slug || ''),
    thumbnailUrl: raw.thumbnailUrl ? String(raw.thumbnailUrl) : '',
    summary: String(raw.summary || ''),
    content: String(raw.content || ''),
    metaTitle: raw.metaTitle ? String(raw.metaTitle) : '',
    metaDescription: raw.metaDescription ? String(raw.metaDescription) : '',
    keywords: raw.keywords ? String(raw.keywords) : '',
    author: String(raw.author || 'Denis'),
    status: String(raw.status || 'published'),
    publishedAt: normalizeIsoDateString(raw.publishedAt) || '',
    createdAt: normalizeIsoDateString(raw.createdAt) || '',
    updatedAt: normalizeIsoDateString(raw.updatedAt) || '',
  };
}

function mapServerNewsRecord(raw: Record<string, unknown>): Record<string, unknown> {
  return {
    id: String(raw.id || ''),
    title: String(raw.title || ''),
    slug: String(raw.slug || ''),
    categoryId: String(raw.categoryId || ''),
    categoryName: String(raw.categoryName || ''),
    imageUrl: raw.imageUrl ? String(raw.imageUrl) : '',
    summary: String(raw.summary || ''),
    content: String(raw.content || ''),
    metaTitle: raw.metaTitle ? String(raw.metaTitle) : '',
    metaDescription: raw.metaDescription ? String(raw.metaDescription) : '',
    keywords: raw.keywords ? String(raw.keywords) : '',
    author: String(raw.author || 'Redaksi CariKerjaan'),
    status: String(raw.status || 'published'),
    publishedAt: normalizeIsoDateString(raw.publishedAt) || '',
    createdAt: normalizeIsoDateString(raw.createdAt) || '',
    updatedAt: normalizeIsoDateString(raw.updatedAt) || '',
  };
}

function mapServerAnnouncementRecord(raw: Record<string, unknown>): Record<string, unknown> {
  return {
    id: String(raw.id || ''),
    title: String(raw.title || ''),
    slug: String(raw.slug || ''),
    content: String(raw.content || ''),
    imageUrl: raw.imageUrl ? String(raw.imageUrl) : '',
    priority: String(raw.priority || 'normal'),
    status: String(raw.status || 'published'),
    publishedAt: normalizeIsoDateString(raw.publishedAt) || '',
    expiresAt: raw.expiresAt ? String(raw.expiresAt) : '',
    createdAt: normalizeIsoDateString(raw.createdAt) || '',
    updatedAt: normalizeIsoDateString(raw.updatedAt) || '',
  };
}

function mapServerCategoryRecord(raw: Record<string, unknown>, idx: number): Record<string, unknown> {
  const name = String(raw.name || '');
  const slug = String(raw.slug || slugifyServer(name));
  const def = SERVER_JOB_CATEGORIES.find(
    (d) => d.slug === slug || d.name.toLowerCase() === name.toLowerCase()
  );
  const subs = Array.isArray(raw.subcategories)
    ? raw.subcategories.map((s) => String(s).trim()).filter(Boolean)
    : def
      ? [...def.subcategories]
      : [];
  return {
    id: String(raw.id || slug),
    name,
    slug,
    iconName: String(raw.iconName || 'Briefcase'),
    subcategories: subs,
    isActive: raw.isActive !== false,
    order: Number(raw.order || idx + 1),
    createdAt: normalizeIsoDateString(raw.createdAt) || '',
    updatedAt: normalizeIsoDateString(raw.updatedAt) || '',
  };
}

function mapServerCarishopProductRecord(raw: Record<string, unknown>): Record<string, unknown> {
  return {
    id: String(raw.id || ''),
    name: String(raw.name || ''),
    slug: String(raw.slug || ''),
    affiliateUrl: String(raw.affiliateUrl || ''),
    imageUrl: raw.imageUrl ? String(raw.imageUrl) : '',
    description: raw.description ? String(raw.description) : '',
    price: typeof raw.price === 'number' && raw.price > 0 ? raw.price : undefined,
    originalPrice:
      typeof raw.originalPrice === 'number' && raw.originalPrice > 0
        ? raw.originalPrice
        : undefined,
    categoryId: String(raw.categoryId || ''),
    categoryName: raw.categoryName ? String(raw.categoryName) : '',
    label: raw.label ? String(raw.label) : '',
    isFeatured: Boolean(raw.isFeatured),
    isPublished: Boolean(raw.isPublished),
    clickCount: Number(raw.clickCount || 0),
    createdAt: normalizeIsoDateString(raw.createdAt) || '',
    updatedAt: normalizeIsoDateString(raw.updatedAt) || '',
  };
}

function mapServerCarishopCategoryRecord(raw: Record<string, unknown>): Record<string, unknown> {
  return {
    id: String(raw.id || ''),
    name: String(raw.name || ''),
    slug: String(raw.slug || ''),
    sortOrder: Number(raw.sortOrder ?? 0),
    createdAt: normalizeIsoDateString(raw.createdAt) || '',
    updatedAt: normalizeIsoDateString(raw.updatedAt) || '',
  };
}

function mapServerNewsCategoryRecord(raw: Record<string, unknown>): Record<string, unknown> {
  return {
    id: String(raw.id || ''),
    name: String(raw.name || ''),
    slug: String(raw.slug || ''),
    isActive: raw.isActive !== false,
    order: Number(raw.order || 0),
    createdAt: normalizeIsoDateString(raw.createdAt) || '',
    updatedAt: normalizeIsoDateString(raw.updatedAt) || '',
  };
}

async function getActiveCategoriesWithFallback(): Promise<Array<Record<string, unknown>>> {
  const cached = getCachedValue<Array<Record<string, unknown>>>('categories:active');
  if (cached) return cached;

  const { items, ok } = await fetchPublicCollectionBatch('categories', [], 150);
  const mappedDb = items
    .map((c, idx) => mapServerCategoryRecord(c, idx))
    .sort((a, b) => Number(a.order || 0) - Number(b.order || 0));

  let result: Array<Record<string, unknown>>;
  if (mappedDb.length === 0) {
    result = SERVER_JOB_CATEGORIES.map((c, idx) => ({
      id: c.slug,
      name: c.name,
      slug: c.slug,
      iconName: 'Briefcase',
      subcategories: [...c.subcategories],
      isActive: true,
      order: idx + 1,
      createdAt: '',
      updatedAt: '',
    }));
  } else if (mappedDb.length < 30) {
    const existingKeys = new Set<string>();
    for (const item of mappedDb) {
      existingKeys.add(String(item.slug || '').toLowerCase());
      existingKeys.add(normalizeCategoryKey(String(item.name || '')));
    }
    const missing = SERVER_JOB_CATEGORIES.filter(
      (def) =>
        !existingKeys.has(def.slug.toLowerCase()) &&
        !existingKeys.has(normalizeCategoryKey(def.name))
    ).map((c, idx) => ({
      id: c.slug,
      name: c.name,
      slug: c.slug,
      iconName: 'Briefcase',
      subcategories: [...c.subcategories],
      isActive: true,
      order: idx + 1,
      createdAt: '',
      updatedAt: '',
    }));
    result = [...mappedDb, ...missing].sort((a, b) => Number(a.order || 0) - Number(b.order || 0));
  } else {
    result = mappedDb;
  }

  if (ok) {
    setCachedValue('categories:active', result, 60_000);
  }
  return result;
}

function sortByCreatedDesc(items: Array<Record<string, unknown>>): Array<Record<string, unknown>> {
  return [...items].sort((a, b) =>
    String(b.publishedAt || b.createdAt || '').localeCompare(String(a.publishedAt || a.createdAt || ''))
  );
}

function mergeServerCompaniesWithAdminJobs(
  employers: Array<Record<string, unknown>>,
  approvedJobs: Array<Record<string, unknown>>
): Array<Record<string, unknown>> {
  const result: Array<Record<string, unknown>> = [];
  const seenSlugs = new Set<string>();
  const seenNames = new Set<string>();

  for (const emp of employers) {
    if (emp.isActive === false) continue;
    result.push(emp);
    const empSlug = String(emp.slug || '').trim().toLowerCase();
    const empName = String(emp.companyName || '').trim().toLowerCase();
    if (empSlug) seenSlugs.add(empSlug);
    if (empName) seenNames.add(empName);
  }

  const sortedJobs = sortByCreatedDesc(approvedJobs);
  for (const job of sortedJobs) {
    const slugKey = String(job.companySlug || '').trim().toLowerCase();
    const nameKey = String(job.companyName || '').trim().toLowerCase();
    if (!nameKey && !slugKey) continue;
    if ((slugKey && seenSlugs.has(slugKey)) || (nameKey && seenNames.has(nameKey))) {
      continue;
    }

    const fallbackSlug = slugKey || `resmi-${slugifyServer(String(job.companyName || ''))}`;
    seenSlugs.add(fallbackSlug);
    if (nameKey) seenNames.add(nameKey);

    const city = String(job.city || '');
    const province = String(job.province || '');
    result.push({
      uid: fallbackSlug,
      companyId: String(job.companyId || 'CKWI-00000000'),
      companyName: String(job.companyName || ''),
      slug: fallbackSlug,
      address: String(job.workAddress || `${city}, ${province}`),
      province,
      city,
      district: String(job.district || ''),
      phone: String(job.whatsappNumber || ''),
      whatsapp: String(job.whatsappNumber || ''),
      logoUrl: String(job.companyLogoUrl || ''),
      description: `Perusahaan resmi penerbit lowongan kerja ${String(job.companyName || '')} di ${city}, ${province} yang terverifikasi dan terkurasi melalui CariKerjaan.web.id.`,
      verificationStatus:
        Boolean(job.companyVerified) || fallbackSlug.startsWith('resmi-') ? 'verified' : 'pending',
      isActive: true,
      createdAt: String(job.publishedAt || job.createdAt || ''),
      updatedAt: String(job.updatedAt || ''),
    });
  }

  return result.sort((a, b) =>
    String(b.createdAt || '').localeCompare(String(a.createdAt || ''))
  );
}

function computeCategoryCountsFromJobs(jobs: Array<Record<string, unknown>>): {
  counts: Record<string, number>;
  totalActiveJobs: number;
} {
  const counts: Record<string, number> = {};
  let totalActiveJobs = 0;
  for (const job of jobs) {
    if (!isActiveJobDeadline(job.deadline)) continue;
    totalActiveJobs += 1;
    const rawCat = String(job.category || '').trim();
    if (!rawCat) continue;
    const normKey = normalizeCategoryKey(rawCat);
    const slugKey = slugifyServer(normKey);
    const rawLower = rawCat.toLowerCase();
    counts[normKey] = (counts[normKey] || 0) + 1;
    if (slugKey && slugKey !== normKey) {
      counts[slugKey] = (counts[slugKey] || 0) + 1;
    }
    if (rawLower !== normKey) {
      counts[rawLower] = (counts[rawLower] || 0) + 1;
    }
  }
  return { counts, totalActiveJobs };
}

function resolveSitemapLastmod(...candidates: unknown[]): string | undefined {
  for (const candidate of candidates) {
    const iso = normalizeIsoDateString(candidate);
    if (iso) return iso.slice(0, 10);
  }
  return undefined;
}

export async function resolveSsrRouteContext(rawUrl: string): Promise<SsrRouteResolution> {
  const { cleanPath, searchParams } = parseUrlPathAndSearch(rawUrl);
  const canonicalPathNormalized = cleanPath === '/' ? '/beranda' : cleanPath;
  const baseSeo = resolveStaticRouteSeo(rawUrl);
  const baseOrg = buildOrganizationJsonLd();

  let generalSettingsRaw: Record<string, unknown> | null = null;
  try {
    generalSettingsRaw = await fetchPublicSettingsCached();
  } catch {
    generalSettingsRaw = null;
  }

  const siteSettings = mapServerSiteSettings(generalSettingsRaw);
  const googleVerification = generalSettingsRaw?.googleSearchConsoleVerification
    ? String(generalSettingsRaw.googleSearchConsoleVerification)
    : undefined;
  const seoWithVerification: SeoMetadataPayload = {
    ...baseSeo,
    googleVerification,
  };

  try {
    // 1. Private / auth / 404 routes
    if (
      cleanPath === '/404' ||
      cleanPath === '/login' ||
      cleanPath.startsWith('/admin') ||
      cleanPath.startsWith('/dashboard') ||
      cleanPath.startsWith('/onboarding')
    ) {
      return {
        seo: seoWithVerification,
        ssrData: {
          path: canonicalPathNormalized,
          matchedRoute: true,
          notFound: cleanPath === '/404',
          siteSettings,
        },
        httpStatus: cleanPath === '/404' ? 404 : 200,
        fetchFailed: false,
      };
    }

    // 2. Homepage (/ or /beranda)
    if (cleanPath === '/' || cleanPath === '/beranda') {
      const [jobsRes, empRes, categories, articlesRes, annRes, newsRes] = await Promise.all([
        fetchPublicCollectionBatch('jobs', [], 120),
        fetchPublicCollectionBatch('employers', [], 40),
        getActiveCategoriesWithFallback(),
        fetchPublicCollectionBatch('articles', [], 20),
        fetchPublicCollectionBatch('announcements', [], 20),
        fetchPublicCollectionBatch('news', [], 20),
      ]);

      const activeJobs = sortByCreatedDesc(
        jobsRes.items.map(mapServerJobRecord).filter((j) => isActiveJobDeadline(j.deadline))
      );
      const { counts: categoryCounts, totalActiveJobs } = computeCategoryCountsFromJobs(activeJobs);
      const companies = mergeServerCompaniesWithAdminJobs(
        empRes.items.map(mapServerEmployerRecord),
        activeJobs
      )
        .filter((e) => e.verificationStatus === 'verified')
        .slice(0, 6);
      const articles = sortByCreatedDesc(articlesRes.items.map(mapServerArticleRecord)).slice(0, 3);
      const announcements = sortByCreatedDesc(annRes.items.map(mapServerAnnouncementRecord)).slice(0, 3);
      const newsList = sortByCreatedDesc(newsRes.items.map(mapServerNewsRecord)).slice(0, 4);

      return {
        seo: seoWithVerification,
        ssrData: {
          path: '/beranda',
          matchedRoute: true,
          jobs: activeJobs.slice(0, 36),
          companies,
          categories,
          categoryCounts,
          totalActiveJobs,
          articles,
          announcements,
          newsList,
          siteSettings,
        },
        httpStatus: 200,
        fetchFailed: false,
      };
    }

    // 3. Dedicated Local SEO route (/lokasi/:slug) — provinces & kabupaten/kota
    if (cleanPath.startsWith('/lokasi/')) {
      const locSlug = decodeURIComponent(cleanPath.slice('/lokasi/'.length)).toLowerCase();
      const [jobsRes, categories] = await Promise.all([
        fetchPublicCollectionBatch('jobs', [], 250),
        getActiveCategoriesWithFallback(),
      ]);

      const allActiveJobs = sortByCreatedDesc(
        jobsRes.items.map(mapServerJobRecord).filter((j) => isActiveJobDeadline(j.deadline))
      );

      let matchedLocation: ServerLocationEntry | null = findServerLocationBySlug(locSlug);

      // Dynamically support Indonesian cities present in Firestore jobs even if not seeded
      if (!matchedLocation) {
        const dynamicMatchJob = allActiveJobs.find((j) => {
          const cityMeta = findServerCitySlug(String(j.city || ''), String(j.province || ''));
          return cityMeta?.slug === locSlug;
        });
        if (dynamicMatchJob) {
          const cityRaw = String(dynamicMatchJob.city || '').trim();
          const provRaw = String(dynamicMatchJob.province || '').trim();
          const cityMeta = findServerCitySlug(cityRaw, provRaw);
          if (cityMeta) {
            matchedLocation = {
              slug: cityMeta.slug,
              name: cityMeta.name,
              displayName: cityMeta.name,
              type: 'city',
              provinceName: provRaw || cityMeta.name,
              provinceSlug: slugifyServer(provRaw || cityMeta.name),
              aliases: [normalizeLocationBase(cityRaw), normalizeLocationBase(cityMeta.name)].filter(Boolean),
            };
          }
        }
      }

      if (!matchedLocation) {
        if (!jobsRes.ok) {
          return {
            seo: {
              ...baseSeo,
              title: 'Info Lowongan Berdasarkan Lokasi — CariKerjaan.web.id',
              description:
                'Informasi lowongan kerja terbaru berdasarkan kota dan provinsi di CariKerjaan.web.id.',
              canonicalPath: cleanPath,
              noindex: false,
              googleVerification,
              matchedRoute: true,
            },
            ssrData: {
              path: cleanPath,
              matchedRoute: true,
              fetchFailed: true,
              categories,
              siteSettings,
            },
            httpStatus: 200,
            fetchFailed: true,
          };
        }

        return {
          seo: {
            ...seoWithVerification,
            title: 'Lokasi Lowongan Tidak Ditemukan (404) — CariKerjaan.web.id',
            description: 'Halaman lokasi lowongan yang Anda cari tidak tersedia di CariKerjaan.web.id.',
            noindex: true,
            matchedRoute: false,
          },
          ssrData: {
            path: cleanPath,
            matchedRoute: false,
            notFound: true,
            siteSettings,
          },
          httpStatus: 404,
          fetchFailed: false,
        };
      }

      const matchingJobs = allActiveJobs
        .filter((j) => doesServerJobMatchLocation(j, matchedLocation as ServerLocationEntry))
        .slice(0, 24);

      const relatedLocations = SERVER_LOCATION_ENTRIES.filter((entry) => {
        if (entry.slug === matchedLocation?.slug) return false;
        if (matchedLocation?.type === 'province') {
          return entry.type === 'city' && entry.provinceSlug === matchedLocation.slug;
        }
        return (
          (entry.type === 'province' && entry.slug === matchedLocation?.provinceSlug) ||
          (entry.type === 'city' && entry.provinceSlug === matchedLocation?.provinceSlug)
        );
      })
        .slice(0, 12)
        .map((entry) => ({
          slug: entry.slug,
          displayName: entry.displayName,
          type: entry.type,
        }));

      const locationSeo = buildLocationSeoPayload(matchedLocation, {
        hasFilterParams: hasSearchFilterQuery(rawUrl),
        googleVerification,
        isEmpty: jobsRes.ok && matchingJobs.length === 0,
      });

      return {
        seo: locationSeo,
        ssrData: {
          path: cleanPath,
          matchedRoute: true,
          locationProvince:
            matchedLocation.type === 'province' ? matchedLocation.provinceName : null,
          locationData: {
            slug: matchedLocation.slug,
            name: matchedLocation.name,
            displayName: matchedLocation.displayName,
            type: matchedLocation.type,
            provinceName: matchedLocation.provinceName,
            provinceSlug: matchedLocation.provinceSlug,
            relatedLocations,
          },
          jobs: matchingJobs,
          categories,
          siteSettings,
        },
        httpStatus: 200,
        fetchFailed: !jobsRes.ok,
      };
    }

    // 3b. Legacy Location landing route (/lowongan/lokasi/:slug) — kept for backwards compatibility
    if (cleanPath.startsWith('/lowongan/lokasi/')) {
      const provSlug = decodeURIComponent(cleanPath.slice('/lowongan/lokasi/'.length)).toLowerCase();
      const matchedProvince = SERVER_PROVINCE_ENTRIES.find((p) => p.slug === provSlug);
      if (!matchedProvince) {
        return {
          seo: {
            ...seoWithVerification,
            title: 'Lokasi Lowongan Tidak Ditemukan (404) — CariKerjaan.web.id',
            noindex: true,
            matchedRoute: false,
          },
          ssrData: {
            path: cleanPath,
            matchedRoute: false,
            notFound: true,
            siteSettings,
          },
          httpStatus: 404,
          fetchFailed: false,
        };
      }

      const [jobsRes, categories] = await Promise.all([
        fetchPublicCollectionBatch('jobs', [{ field: 'province', value: matchedProvince.name }], 80),
        getActiveCategoriesWithFallback(),
      ]);

      const activeJobs = sortByCreatedDesc(
        jobsRes.items.map(mapServerJobRecord).filter((j) => isActiveJobDeadline(j.deadline))
      ).slice(0, 24);

      return {
        seo: {
          ...seoWithVerification,
          noindex: seoWithVerification.noindex || (jobsRes.ok && activeJobs.length === 0),
        },
        ssrData: {
          path: cleanPath,
          matchedRoute: true,
          locationProvince: matchedProvince.name,
          jobs: activeJobs,
          categories,
          siteSettings,
        },
        httpStatus: 200,
        fetchFailed: !jobsRes.ok,
      };
    }

    // 4. Main Jobs listing (/lowongan)
    if (cleanPath === '/lowongan') {
      const [jobsRes, categories] = await Promise.all([
        fetchPublicCollectionBatch('jobs', [], 120),
        getActiveCategoriesWithFallback(),
      ]);

      const activeJobs = sortByCreatedDesc(
        jobsRes.items.map(mapServerJobRecord).filter((j) => isActiveJobDeadline(j.deadline))
      );

      return {
        seo: seoWithVerification,
        ssrData: {
          path: '/lowongan',
          matchedRoute: true,
          jobs: activeJobs.slice(0, 12),
          categories,
          siteSettings,
        },
        httpStatus: 200,
        fetchFailed: !jobsRes.ok,
      };
    }

    // 5. Job detail (/lowongan/:slug)
    if (cleanPath.startsWith('/lowongan/')) {
      const slug = decodeURIComponent(cleanPath.slice('/lowongan/'.length));
      const { items, ok } = await fetchPublicBySlug('jobs', slug);
      const matchedRaw = items.find(
        (j) => j.status === 'approved' && isActiveJobDeadline(j.deadline)
      );

      if (!ok && !matchedRaw) {
        return {
          seo: {
            ...baseSeo,
            title: 'Info Lowongan Kerja — CariKerjaan.web.id',
            description:
              'Informasi lowongan kerja terbaru di CariKerjaan.web.id. Silakan muat ulang halaman jika koneksi terganggu.',
            canonicalPath: cleanPath,
            noindex: false,
            googleVerification,
            matchedRoute: true,
          },
          ssrData: {
            path: cleanPath,
            matchedRoute: true,
            fetchFailed: true,
            siteSettings,
          },
          httpStatus: 200,
          fetchFailed: true,
        };
      }

      if (!matchedRaw) {
        return {
          seo: {
            ...baseSeo,
            title: 'Lowongan Tidak Ditemukan — CariKerjaan.web.id',
            description:
              'Lowongan yang Anda cari tidak tersedia atau telah melewati batas waktu lamaran.',
            canonicalPath: cleanPath,
            noindex: true,
            googleVerification,
            matchedRoute: true,
          },
          ssrData: {
            path: cleanPath,
            matchedRoute: true,
            notFound: true,
            siteSettings,
          },
          httpStatus: 404,
          fetchFailed: false,
        };
      }

      const job = mapServerJobRecord(matchedRaw);
      const relRes = job.category
        ? await fetchPublicCollectionBatch(
            'jobs',
            [{ field: 'category', value: String(job.category) }],
            12
          )
        : { items: [], ok: true };
      const relatedJobs = sortByCreatedDesc(
        relRes.items
          .map(mapServerJobRecord)
          .filter((r) => r.id !== job.id && isActiveJobDeadline(r.deadline))
      ).slice(0, 3);

      const title = buildServerJobDetailSeoTitle({
        title: String(job.title || ''),
        position: String(job.position || ''),
        city: String(job.city || ''),
      });
      const desc = buildServerJobDetailSeoDescription({
        title: String(job.title || ''),
        position: String(job.position || ''),
        companyName: String(job.companyName || ''),
        city: String(job.city || ''),
        province: String(job.province || ''),
        minEducation: String(job.minEducation || ''),
        workSystem: String(job.workSystem || ''),
        jobType: String(job.jobType || ''),
        deadline: job.deadline ? String(job.deadline) : '',
      });

      const jobProvName = String(job.province || '').trim();
      const jobProvSlug = jobProvName ? slugifyServer(jobProvName) : '';
      const jobCityInfo = findServerCitySlug(String(job.city || ''), jobProvName);

      const jobBreadcrumbItems: Array<{ name: string; path: string }> = [
        { name: 'Beranda', path: '/beranda' },
        { name: 'Lowongan Kerja', path: '/lowongan' },
      ];
      if (jobProvName && jobProvSlug) {
        jobBreadcrumbItems.push({ name: jobProvName, path: `/lokasi/${jobProvSlug}` });
      }
      if (jobCityInfo && jobCityInfo.slug !== jobProvSlug) {
        jobBreadcrumbItems.push({
          name: jobCityInfo.name,
          path: `/lokasi/${jobCityInfo.slug}`,
        });
      }
      jobBreadcrumbItems.push({ name: String(job.title || 'Detail Lowongan'), path: cleanPath });

      return {
        seo: {
          title,
          description: desc,
          keywords: [
            `loker ${String(job.city || '')}`.trim(),
            `lowongan kerja ${String(job.position || '')}`.trim(),
            `loker ${String(job.province || '')}`.trim(),
            job.minEducation ? `loker lulusan ${String(job.minEducation)}` : '',
            String(job.workSystem || ''),
            String(job.companyName || ''),
            'loker terbaru',
            'loker 2026',
            'loker 2027',
          ]
            .filter(Boolean)
            .join(', '),
          canonicalPath: cleanPath,
          ogType: 'article',
          ogImage: job.companyLogoUrl ? String(job.companyLogoUrl) : DEFAULT_OG_IMAGE,
          noindex: false,
          googleVerification,
          matchedRoute: true,
          structuredData: [
            baseOrg,
            buildJobPostingJsonLd({
              title: String(job.title || ''),
              description: `${String(job.description || '')}\n\nPersyaratan:\n${String(job.requirements || '')}`,
              publishedAt: normalizeIsoDateString(job.publishedAt),
              createdAt: normalizeIsoDateString(job.createdAt),
              deadline: job.deadline ? String(job.deadline) : undefined,
              jobType: String(job.jobType || 'Full Time'),
              workSystem: String(job.workSystem || 'WFO'),
              companyName: String(job.companyName || ''),
              companyLogoUrl: job.companyLogoUrl ? String(job.companyLogoUrl) : undefined,
              companySlug: job.companySlug ? String(job.companySlug) : undefined,
              workAddress: String(job.workAddress || ''),
              city: String(job.city || ''),
              province: String(job.province || ''),
              salaryMin: typeof job.salaryMin === 'number' ? job.salaryMin : undefined,
              salaryMax: typeof job.salaryMax === 'number' ? job.salaryMax : undefined,
              hideSalary: Boolean(job.hideSalary),
            }),
            buildBreadcrumbJsonLd(jobBreadcrumbItems),
          ],
        },
        ssrData: {
          path: cleanPath,
          matchedRoute: true,
          job,
          relatedJobs,
          siteSettings,
        },
        httpStatus: 200,
        fetchFailed: false,
      };
    }

    // 6. Categories directory (/kategori)
    if (cleanPath === '/kategori') {
      const [categories, jobsRes] = await Promise.all([
        getActiveCategoriesWithFallback(),
        fetchPublicCollectionBatch('jobs', [], 500),
      ]);
      const mappedJobs = jobsRes.items.map(mapServerJobRecord);
      const { counts: categoryCounts, totalActiveJobs } = computeCategoryCountsFromJobs(mappedJobs);

      return {
        seo: seoWithVerification,
        ssrData: {
          path: '/kategori',
          matchedRoute: true,
          categories,
          categoryCounts,
          totalActiveJobs,
          siteSettings,
        },
        httpStatus: 200,
        fetchFailed: false,
      };
    }

    // 7. Category detail (/kategori/:slug)
    if (cleanPath.startsWith('/kategori/')) {
      const slug = decodeURIComponent(cleanPath.slice('/kategori/'.length)).toLowerCase();
      const categories = await getActiveCategoriesWithFallback();
      const matchedCat =
        categories.find((c) => String(c.slug || '').toLowerCase() === slug) ||
        categories.find((c) => slugifyServer(String(c.name || '')) === slug) ||
        null;

      if (!matchedCat) {
        return {
          seo: {
            ...baseSeo,
            title: 'Kategori Pekerjaan Tidak Ditemukan — CariKerjaan.web.id',
            description: 'Kategori pekerjaan yang Anda cari tidak tersedia.',
            canonicalPath: cleanPath,
            noindex: true,
            googleVerification,
            matchedRoute: true,
          },
          ssrData: {
            path: cleanPath,
            matchedRoute: true,
            notFound: true,
            siteSettings,
          },
          httpStatus: 404,
          fetchFailed: false,
        };
      }

      const catName = String(matchedCat.name || '');
      const catSlug = String(matchedCat.slug || slug);
      const catSubs = Array.isArray(matchedCat.subcategories)
        ? matchedCat.subcategories.map(String)
        : [];
      const targetNorm = normalizeCategoryKey(catName);

      const jobsRes = await fetchPublicCollectionBatch('jobs', [], 180);
      const matchingJobs = sortByCreatedDesc(
        jobsRes.items.map(mapServerJobRecord).filter((j) => {
          if (!isActiveJobDeadline(j.deadline)) return false;
          const jobNorm = normalizeCategoryKey(String(j.category || ''));
          const jobSlug = slugifyServer(jobNorm);
          return (
            jobNorm === targetNorm ||
            jobSlug === catSlug ||
            String(j.category || '').toLowerCase() === catName.toLowerCase()
          );
        })
      ).slice(0, 12);

      const hasParams = hasSearchFilterQuery(rawUrl);
      const canonical = `/kategori/${catSlug}`;
      const description = `Daftar lowongan kerja ${catName}${
        catSubs.length > 0 ? ` (${catSubs.slice(0, 3).join(', ')})` : ''
      } terbaru di seluruh Indonesia. Lamar langsung tanpa perantara di CariKerjaan.web.id.`;

      return {
        seo: {
          title: `Lowongan Kerja ${catName} Terbaru — CariKerjaan.web.id`,
          description,
          keywords: [
            `loker ${catName}`.toLowerCase(),
            `lowongan kerja ${catName}`.toLowerCase(),
            ...catSubs.slice(0, 4).map((s) => `loker ${s}`.toLowerCase()),
            'carikerjaan',
          ].join(', '),
          canonicalPath: canonical,
          ogType: 'website',
          ogImage: DEFAULT_OG_IMAGE,
          noindex: hasParams,
          googleVerification,
          matchedRoute: true,
          structuredData: [
            baseOrg,
            buildCollectionPageJsonLd({
              name: `Lowongan Kerja ${catName}`,
              path: canonical,
              description,
            }),
            buildBreadcrumbJsonLd([
              { name: 'Beranda', path: '/beranda' },
              { name: 'Kategori Pekerjaan', path: '/kategori' },
              { name: catName, path: canonical },
            ]),
          ],
        },
        ssrData: {
          path: cleanPath,
          matchedRoute: true,
          category: matchedCat,
          categories,
          jobs: matchingJobs,
          siteSettings,
        },
        httpStatus: 200,
        fetchFailed: false,
      };
    }

    // 8. Companies directory (/perusahaan)
    if (cleanPath === '/perusahaan') {
      const [empRes, jobsRes] = await Promise.all([
        fetchPublicCollectionBatch('employers', [], 100),
        fetchPublicCollectionBatch('jobs', [], 150),
      ]);
      const activeJobs = jobsRes.items
        .map(mapServerJobRecord)
        .filter((j) => isActiveJobDeadline(j.deadline));
      const companies = mergeServerCompaniesWithAdminJobs(
        empRes.items.map(mapServerEmployerRecord),
        activeJobs
      ).slice(0, 60);

      return {
        seo: seoWithVerification,
        ssrData: {
          path: '/perusahaan',
          matchedRoute: true,
          companies,
          siteSettings,
        },
        httpStatus: 200,
        fetchFailed: !empRes.ok && !jobsRes.ok,
      };
    }

    // 9. Company detail (/perusahaan/:slug)
    if (cleanPath.startsWith('/perusahaan/')) {
      const slug = decodeURIComponent(cleanPath.slice('/perusahaan/'.length));
      const { items: empItems, ok: empOk } = await fetchPublicBySlug('employers', slug);
      const matchedEmpRaw = empItems.find((e) => e.isActive !== false);

      let company: Record<string, unknown> | null = matchedEmpRaw
        ? mapServerEmployerRecord(matchedEmpRaw)
        : null;
      let jobs: Array<Record<string, unknown>> = [];
      let anyFetchOk = empOk;

      if (company) {
        const [jobsByUidRes, jobsBySlugRes] = await Promise.all([
          fetchPublicCollectionBatch(
            'jobs',
            [{ field: 'employerUid', value: String(company.uid) }],
            30
          ),
          fetchPublicCollectionBatch(
            'jobs',
            [{ field: 'companySlug', value: String(company.slug) }],
            30
          ),
        ]);
        anyFetchOk = anyFetchOk && (jobsByUidRes.ok || jobsBySlugRes.ok);
        const seenJobIds = new Set<string>();
        const combinedRaw: Array<Record<string, unknown>> = [];
        for (const item of [...jobsByUidRes.items, ...jobsBySlugRes.items]) {
          const itemId = String(item.id || '');
          if (itemId && seenJobIds.has(itemId)) continue;
          if (itemId) seenJobIds.add(itemId);
          combinedRaw.push(item);
        }
        jobs = sortByCreatedDesc(
          combinedRaw.map(mapServerJobRecord).filter((j) => isActiveJobDeadline(j.deadline))
        );
      } else {
        // Fallback matching getCompanyBySlug for standalone admin-created jobs
        const fallbackRes = await fetchPublicCollectionBatch(
          'jobs',
          [{ field: 'companySlug', value: slug }],
          30
        );
        anyFetchOk = anyFetchOk && fallbackRes.ok;
        jobs = sortByCreatedDesc(
          fallbackRes.items.map(mapServerJobRecord).filter((j) => isActiveJobDeadline(j.deadline))
        );
        if (jobs.length > 0) {
          const first = jobs[0];
          const firstSlug = String(first.companySlug || '');
          company = {
            uid: firstSlug || first.employerUid,
            companyId: first.companyId,
            companyName: first.companyName,
            slug: firstSlug,
            address: first.workAddress,
            province: first.province,
            city: first.city,
            district: first.district,
            phone: first.whatsappNumber || '',
            whatsapp: first.whatsappNumber || '',
            logoUrl: first.companyLogoUrl || '',
            description: `Perusahaan resmi penerbit lowongan kerja ${String(first.companyName)} di ${String(first.city)}, ${String(first.province)} yang terverifikasi dan terkurasi melalui CariKerjaan.web.id.`,
            verificationStatus:
              first.companyVerified || firstSlug.startsWith('resmi-') ? 'verified' : 'pending',
            isActive: true,
            createdAt: first.createdAt,
            updatedAt: first.updatedAt,
          };
        }
      }

      if (!anyFetchOk && !company) {
        return {
          seo: {
            ...baseSeo,
            title: 'Profil Perusahaan — CariKerjaan.web.id',
            description: 'Profil resmi perusahaan dan lowongan kerja aktif di CariKerjaan.web.id.',
            canonicalPath: cleanPath,
            noindex: false,
            googleVerification,
            matchedRoute: true,
          },
          ssrData: {
            path: cleanPath,
            matchedRoute: true,
            fetchFailed: true,
            siteSettings,
          },
          httpStatus: 200,
          fetchFailed: true,
        };
      }

      if (!company) {
        return {
          seo: {
            ...baseSeo,
            title: 'Perusahaan Tidak Ditemukan — CariKerjaan.web.id',
            description: 'Profil perusahaan yang Anda cari tidak tersedia.',
            canonicalPath: cleanPath,
            noindex: true,
            googleVerification,
            matchedRoute: true,
          },
          ssrData: {
            path: cleanPath,
            matchedRoute: true,
            notFound: true,
            siteSettings,
          },
          httpStatus: 404,
          fetchFailed: false,
        };
      }

      return {
        seo: {
          title: `${String(company.companyName)} (${String(company.companyId)}) — Profil Perusahaan`,
          description: `Profil resmi dan daftar lowongan kerja aktif dari ${String(company.companyName)} di ${String(company.city)}, ${String(company.province)}.`,
          keywords: [
            String(company.companyName || ''),
            `loker ${String(company.companyName || '')}`.trim(),
            `lowongan ${String(company.city || '')}`.trim(),
            String(company.companyId || ''),
            'profil perusahaan indonesia',
          ]
            .filter(Boolean)
            .join(', '),
          canonicalPath: cleanPath,
          ogType: 'website',
          ogImage: company.logoUrl ? String(company.logoUrl) : DEFAULT_OG_IMAGE,
          noindex: false,
          googleVerification,
          matchedRoute: true,
          structuredData: [
            baseOrg,
            buildEmployerOrganizationJsonLd({
              companyName: String(company.companyName || ''),
              companyId: String(company.companyId || ''),
              slug: String(company.slug || slug),
              logoUrl: company.logoUrl ? String(company.logoUrl) : undefined,
              address: String(company.address || ''),
              city: String(company.city || ''),
              province: String(company.province || ''),
              website: company.website ? String(company.website) : undefined,
            }),
            buildBreadcrumbJsonLd([
              { name: 'Beranda', path: '/beranda' },
              { name: 'Perusahaan', path: '/perusahaan' },
              { name: String(company.companyName || 'Perusahaan'), path: cleanPath },
            ]),
          ],
        },
        ssrData: {
          path: cleanPath,
          matchedRoute: true,
          company,
          jobs,
          siteSettings,
        },
        httpStatus: 200,
        fetchFailed: false,
      };
    }

    // 10. Articles directory (/artikel)
    if (cleanPath === '/artikel') {
      const artRes = await fetchPublicCollectionBatch('articles', [], 30);
      const articles = sortByCreatedDesc(artRes.items.map(mapServerArticleRecord));
      return {
        seo: seoWithVerification,
        ssrData: {
          path: '/artikel',
          matchedRoute: true,
          articles,
          siteSettings,
        },
        httpStatus: 200,
        fetchFailed: !artRes.ok,
      };
    }

    // 11. Article detail (/artikel/:slug)
    if (cleanPath.startsWith('/artikel/')) {
      const slug = decodeURIComponent(cleanPath.slice('/artikel/'.length));
      const { items, ok } = await fetchPublicBySlug('articles', slug);
      const matched = items.find((a) => a.status === 'published');

      if (!ok && !matched) {
        return {
          seo: {
            ...baseSeo,
            title: 'Artikel Karir — CariKerjaan.web.id',
            description: 'Artikel karir dan panduan melamar kerja di CariKerjaan.web.id.',
            canonicalPath: cleanPath,
            noindex: false,
            googleVerification,
            matchedRoute: true,
          },
          ssrData: { path: cleanPath, matchedRoute: true, fetchFailed: true, siteSettings },
          httpStatus: 200,
          fetchFailed: true,
        };
      }

      if (!matched) {
        return {
          seo: {
            ...baseSeo,
            title: 'Artikel Tidak Ditemukan — CariKerjaan.web.id',
            description: 'Artikel yang Anda cari tidak tersedia.',
            canonicalPath: cleanPath,
            noindex: true,
            googleVerification,
            matchedRoute: true,
          },
          ssrData: { path: cleanPath, matchedRoute: true, notFound: true, siteSettings },
          httpStatus: 404,
          fetchFailed: false,
        };
      }

      const article = mapServerArticleRecord(matched);
      return {
        seo: {
          title: String(article.metaTitle || article.title),
          description: String(article.metaDescription || article.summary),
          keywords: article.keywords
            ? String(article.keywords)
            : `${String(article.title || '')}, tips karir, info loker indonesia`,
          canonicalPath: cleanPath,
          ogType: 'article',
          ogImage: article.thumbnailUrl ? String(article.thumbnailUrl) : DEFAULT_OG_IMAGE,
          noindex: false,
          googleVerification,
          matchedRoute: true,
          structuredData: [
            baseOrg,
            buildArticleJsonLd({
              title: String(article.title || ''),
              summary: String(article.summary || ''),
              thumbnailUrl: article.thumbnailUrl ? String(article.thumbnailUrl) : undefined,
              publishedAt: normalizeIsoDateString(article.publishedAt),
              createdAt: normalizeIsoDateString(article.createdAt),
              updatedAt: normalizeIsoDateString(article.updatedAt),
              author: String(article.author || 'Denis'),
              slug: String(article.slug || slug),
            }),
            buildBreadcrumbJsonLd([
              { name: 'Beranda', path: '/beranda' },
              { name: 'Artikel', path: '/artikel' },
              { name: String(article.title || 'Artikel'), path: cleanPath },
            ]),
          ],
        },
        ssrData: {
          path: cleanPath,
          matchedRoute: true,
          article,
          siteSettings,
        },
        httpStatus: 200,
        fetchFailed: false,
      };
    }

    // 12. CariKabar directory (/carikabar)
    if (cleanPath === '/carikabar') {
      const [newsRes, catRes] = await Promise.all([
        fetchPublicCollectionBatch('news', [], 50),
        fetchPublicCollectionBatch('newsCategories', [], 40),
      ]);
      const newsList = sortByCreatedDesc(newsRes.items.map(mapServerNewsRecord));
      const newsCategories = catRes.items
        .map(mapServerNewsCategoryRecord)
        .sort((a, b) => Number(a.order || 0) - Number(b.order || 0));

      return {
        seo: seoWithVerification,
        ssrData: {
          path: '/carikabar',
          matchedRoute: true,
          newsList,
          newsCategories,
          siteSettings,
        },
        httpStatus: 200,
        fetchFailed: !newsRes.ok,
      };
    }

    // 13. CariKabar detail (/carikabar/:slug)
    if (cleanPath.startsWith('/carikabar/')) {
      const slug = decodeURIComponent(cleanPath.slice('/carikabar/'.length));
      const { items, ok } = await fetchPublicBySlug('news', slug);
      const matched = items.find((n) => n.status === 'published');

      if (!ok && !matched) {
        return {
          seo: {
            ...baseSeo,
            title: 'Berita CariKabar — CariKerjaan.web.id',
            description: 'Berita terbaru dan informasi dunia kerja di CariKabar CariKerjaan.web.id.',
            canonicalPath: cleanPath,
            noindex: false,
            googleVerification,
            matchedRoute: true,
          },
          ssrData: { path: cleanPath, matchedRoute: true, fetchFailed: true, siteSettings },
          httpStatus: 200,
          fetchFailed: true,
        };
      }

      if (!matched) {
        return {
          seo: {
            ...baseSeo,
            title: 'Berita Tidak Ditemukan — CariKerjaan.web.id',
            description: 'Berita CariKabar yang Anda cari tidak tersedia.',
            canonicalPath: cleanPath,
            noindex: true,
            googleVerification,
            matchedRoute: true,
          },
          ssrData: { path: cleanPath, matchedRoute: true, notFound: true, siteSettings },
          httpStatus: 404,
          fetchFailed: false,
        };
      }

      const newsItem = mapServerNewsRecord(matched);
      return {
        seo: {
          title: String(newsItem.metaTitle || newsItem.title),
          description: String(newsItem.metaDescription || newsItem.summary),
          keywords: newsItem.keywords
            ? String(newsItem.keywords)
            : `${String(newsItem.title || '')}, ${String(newsItem.categoryName || 'Berita')}, carikabar, carikerjaan`,
          canonicalPath: cleanPath,
          ogType: 'article',
          ogImage: newsItem.imageUrl ? String(newsItem.imageUrl) : DEFAULT_OG_IMAGE,
          noindex: false,
          googleVerification,
          matchedRoute: true,
          structuredData: [
            baseOrg,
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
        },
        ssrData: {
          path: cleanPath,
          matchedRoute: true,
          newsItem,
          siteSettings,
        },
        httpStatus: 200,
        fetchFailed: false,
      };
    }

    // 14. CariShop directory (/carishop)
    if (cleanPath === '/carishop') {
      const [prodRes, catRes] = await Promise.all([
        fetchPublicCollectionBatch('carishop_products', [], 200),
        fetchPublicCollectionBatch('carishop_categories', [], 100),
      ]);
      const carishopProducts = sortByCreatedDesc(prodRes.items.map(mapServerCarishopProductRecord));
      const carishopCategories = catRes.items
        .map(mapServerCarishopCategoryRecord)
        .sort((a, b) => Number(a.sortOrder || 0) - Number(b.sortOrder || 0));

      return {
        seo: seoWithVerification,
        ssrData: {
          path: '/carishop',
          matchedRoute: true,
          carishopProducts,
          carishopCategories,
          siteSettings,
        },
        httpStatus: 200,
        fetchFailed: !prodRes.ok,
      };
    }

    // 15. CariShop detail (/carishop/:slug)
    if (cleanPath.startsWith('/carishop/')) {
      const slug = decodeURIComponent(cleanPath.slice('/carishop/'.length));
      const [prodRes, catRes, allProdRes] = await Promise.all([
        fetchPublicBySlug('carishop_products', slug),
        fetchPublicCollectionBatch('carishop_categories', [], 100),
        fetchPublicCollectionBatch('carishop_products', [], 24),
      ]);
      const matched = prodRes.items.find((p) => p.isPublished === true);

      if (!prodRes.ok && !matched) {
        return {
          seo: {
            ...baseSeo,
            title: 'Produk Pilihan — CariShop TikTok Shop Picks',
            description:
              'Produk kurasi pilihan di CariShop CariKerjaan.web.id. Muat ulang halaman jika koneksi terganggu.',
            canonicalPath: cleanPath,
            ogImage: CARISHOP_OG_IMAGE,
            noindex: false,
            googleVerification,
            matchedRoute: true,
          },
          ssrData: { path: cleanPath, matchedRoute: true, fetchFailed: true, siteSettings },
          httpStatus: 200,
          fetchFailed: true,
        };
      }

      if (!matched) {
        return {
          seo: {
            ...baseSeo,
            title: 'Produk Tidak Ditemukan — CariShop',
            description: 'Produk yang Anda cari tidak tersedia atau telah disembunyikan.',
            canonicalPath: cleanPath,
            ogImage: CARISHOP_OG_IMAGE,
            noindex: true,
            googleVerification,
            matchedRoute: true,
          },
          ssrData: { path: cleanPath, matchedRoute: true, notFound: true, siteSettings },
          httpStatus: 404,
          fetchFailed: false,
        };
      }

      const prod = mapServerCarishopProductRecord(matched);
      const carishopCategories = catRes.items
        .map(mapServerCarishopCategoryRecord)
        .sort((a, b) => Number(a.sortOrder || 0) - Number(b.sortOrder || 0));
      const allProds = allProdRes.items.map(mapServerCarishopProductRecord);
      const sameCat = allProds.filter((p) => p.id !== prod.id && p.categoryId === prod.categoryId);
      const others = allProds.filter((p) => p.id !== prod.id && p.categoryId !== prod.categoryId);
      const carishopRelated = [...sameCat, ...others].slice(0, 5);

      const prodName = String(prod.name || 'Produk Pilihan');
      const prodDesc = prod.description
        ? String(prod.description).slice(0, 160)
        : `${prodName} — Pilihan produk menarik dari TikTok Shop, dikurasi untuk kamu di CariShop CariKerjaan.web.id.`;

      return {
        seo: {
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
          ogImage: prod.imageUrl ? String(prod.imageUrl) : CARISHOP_OG_IMAGE,
          noindex: false,
          googleVerification,
          matchedRoute: true,
          structuredData: [
            baseOrg,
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
        },
        ssrData: {
          path: cleanPath,
          matchedRoute: true,
          carishopProduct: prod,
          carishopCategories,
          carishopRelated,
          siteSettings,
        },
        httpStatus: 200,
        fetchFailed: false,
      };
    }

    // 16. Announcements directory (/pengumuman)
    if (cleanPath === '/pengumuman') {
      const annRes = await fetchPublicCollectionBatch('announcements', [], 30);
      const announcements = sortByCreatedDesc(annRes.items.map(mapServerAnnouncementRecord));
      return {
        seo: seoWithVerification,
        ssrData: {
          path: '/pengumuman',
          matchedRoute: true,
          announcements,
          siteSettings,
        },
        httpStatus: 200,
        fetchFailed: !annRes.ok,
      };
    }

    // 17. Announcement detail (/pengumuman/:slug)
    if (cleanPath.startsWith('/pengumuman/')) {
      const slug = decodeURIComponent(cleanPath.slice('/pengumuman/'.length));
      const { items, ok } = await fetchPublicBySlug('announcements', slug);
      const matched = items.find((a) => a.status === 'published');

      if (!ok && !matched) {
        return {
          seo: {
            ...baseSeo,
            title: 'Pengumuman Resmi — CariKerjaan.web.id',
            description: 'Pengumuman resmi CariKerjaan.web.id.',
            canonicalPath: cleanPath,
            noindex: false,
            googleVerification,
            matchedRoute: true,
          },
          ssrData: { path: cleanPath, matchedRoute: true, fetchFailed: true, siteSettings },
          httpStatus: 200,
          fetchFailed: true,
        };
      }

      if (!matched) {
        return {
          seo: {
            ...baseSeo,
            title: 'Pengumuman Tidak Ditemukan — CariKerjaan.web.id',
            description: 'Pengumuman yang Anda cari tidak tersedia.',
            canonicalPath: cleanPath,
            noindex: true,
            googleVerification,
            matchedRoute: true,
          },
          ssrData: { path: cleanPath, matchedRoute: true, notFound: true, siteSettings },
          httpStatus: 404,
          fetchFailed: false,
        };
      }

      const announcement = mapServerAnnouncementRecord(matched);
      return {
        seo: {
          title: `${String(announcement.title)} — Pengumuman Resmi`,
          description: `Pengumuman resmi CariKerjaan.web.id: ${String(announcement.title)}`,
          canonicalPath: cleanPath,
          ogType: 'article',
          ogImage: announcement.imageUrl ? String(announcement.imageUrl) : DEFAULT_OG_IMAGE,
          noindex: false,
          googleVerification,
          matchedRoute: true,
          structuredData: [
            baseOrg,
            buildBreadcrumbJsonLd([
              { name: 'Beranda', path: '/beranda' },
              { name: 'Pengumuman', path: '/pengumuman' },
              { name: String(announcement.title || 'Pengumuman'), path: cleanPath },
            ]),
          ],
        },
        ssrData: {
          path: cleanPath,
          matchedRoute: true,
          announcement,
          siteSettings,
        },
        httpStatus: 200,
        fetchFailed: false,
      };
    }

    // 18. Static matched routes (tentang-kami, founder, kontak, laporan, legal, daftar)
    if (baseSeo.matchedRoute) {
      return {
        seo: seoWithVerification,
        ssrData: {
          path: canonicalPathNormalized,
          matchedRoute: true,
          siteSettings,
        },
        httpStatus: searchParams.get('404') ? 404 : 200,
        fetchFailed: false,
      };
    }

    // 19. Unknown / 404 route
    return {
      seo: seoWithVerification,
      ssrData: {
        path: cleanPath,
        matchedRoute: false,
        notFound: true,
        siteSettings,
      },
      httpStatus: 404,
      fetchFailed: false,
    };
  } catch {
    const isDynamicDetail =
      cleanPath.startsWith('/lokasi/') ||
      cleanPath.startsWith('/lowongan/') ||
      cleanPath.startsWith('/perusahaan/') ||
      cleanPath.startsWith('/artikel/') ||
      cleanPath.startsWith('/carikabar/') ||
      cleanPath.startsWith('/carishop/') ||
      cleanPath.startsWith('/pengumuman/') ||
      cleanPath.startsWith('/kategori/');

    if (isDynamicDetail) {
      return {
        seo: {
          ...baseSeo,
          title: 'CariKerjaan.web.id — Info Loker & Karir Indonesia',
          description:
            'Portal lowongan kerja, profil perusahaan, berita CariKabar, dan panduan karir terpercaya di Indonesia.',
          canonicalPath: cleanPath,
          noindex: false,
          googleVerification,
          matchedRoute: true,
        },
        ssrData: {
          path: cleanPath,
          matchedRoute: true,
          fetchFailed: true,
          siteSettings,
        },
        httpStatus: 200,
        fetchFailed: true,
      };
    }

    return {
      seo: seoWithVerification,
      ssrData: {
        path: canonicalPathNormalized,
        matchedRoute: Boolean(baseSeo.matchedRoute),
        notFound: !baseSeo.matchedRoute,
        siteSettings,
      },
      httpStatus: baseSeo.matchedRoute ? 200 : 404,
      fetchFailed: true,
    };
  }
}

export async function resolveDynamicRouteSeo(rawUrl: string): Promise<SeoMetadataPayload> {
  const res = await resolveSsrRouteContext(rawUrl);
  return res.seo;
}

export async function generateDynamicSitemapEntries(): Promise<SitemapEntry[]> {
  const cached = getCachedValue<SitemapEntry[]>('sitemap:entries');
  if (cached) return cached;

  const entries: SitemapEntry[] = [
    { loc: '/beranda', changefreq: 'daily', priority: '1.0' },
    { loc: '/lowongan', changefreq: 'daily', priority: '0.9' },
    { loc: '/kategori', changefreq: 'weekly', priority: '0.9' },
    { loc: '/perusahaan', changefreq: 'daily', priority: '0.8' },
    { loc: '/artikel', changefreq: 'weekly', priority: '0.8' },
    { loc: '/carikabar', changefreq: 'daily', priority: '0.9' },
    { loc: '/cariai', changefreq: 'weekly', priority: '0.9' },
    { loc: '/carishop', changefreq: 'daily', priority: '0.8' },
    { loc: '/pengumuman', changefreq: 'weekly', priority: '0.7' },
    { loc: '/login', changefreq: 'monthly', priority: '0.5' },
    { loc: '/daftar', changefreq: 'monthly', priority: '0.5' },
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
    const [jobs, employers, articles, newsList, announcements, dbCategories, carishopProducts] =
      await Promise.all([
        fetchAllPublicCollection('jobs'),
        fetchAllPublicCollection('employers'),
        fetchAllPublicCollection('articles'),
        fetchAllPublicCollection('news'),
        fetchAllPublicCollection('announcements'),
        fetchAllPublicCollection('categories'),
        fetchAllPublicCollection('carishop_products'),
      ]);

    const activeJobs = jobs.filter(
      (job) => job.status === 'approved' && isActiveJobDeadline(job.deadline)
    );

    // Emit ONLY non-empty local SEO pages (/lokasi/:slug) — both provinces & kabupaten/kota
    const seenLocationSlugs = new Set<string>();
    for (const locEntry of SERVER_LOCATION_ENTRIES) {
      const matchedForLoc = activeJobs.filter((job) => doesServerJobMatchLocation(job, locEntry));
      if (matchedForLoc.length > 0 && !seenLocationSlugs.has(locEntry.slug)) {
        seenLocationSlugs.add(locEntry.slug);
        const latestLastmod = matchedForLoc
          .map((j) => resolveSitemapLastmod(j.updatedAt, j.publishedAt, j.createdAt) || '')
          .filter(Boolean)
          .sort()
          .pop();
        entries.push({
          loc: `/lokasi/${locEntry.slug}`,
          lastmod: latestLastmod,
          changefreq: 'daily',
          priority: locEntry.type === 'province' ? '0.85' : '0.8',
        });
      }
    }

    // Also emit dynamic cities from active jobs not yet in SERVER_LOCATION_ENTRIES
    const dynamicCityLastmod = new Map<string, string>();
    for (const job of activeJobs) {
      const cityInfo = findServerCitySlug(String(job.city || ''), String(job.province || ''));
      if (cityInfo && !seenLocationSlugs.has(cityInfo.slug)) {
        const mod = resolveSitemapLastmod(job.updatedAt, job.publishedAt, job.createdAt) || '';
        const prev = dynamicCityLastmod.get(cityInfo.slug) || '';
        if (mod > prev || !dynamicCityLastmod.has(cityInfo.slug)) {
          dynamicCityLastmod.set(cityInfo.slug, mod);
        }
      }
    }
    for (const [citySlug, lastmod] of dynamicCityLastmod.entries()) {
      entries.push({
        loc: `/lokasi/${citySlug}`,
        lastmod: lastmod || undefined,
        changefreq: 'daily',
        priority: '0.8',
      });
    }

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

    const seenCompanySlugs = new Set<string>();
    for (const emp of employers) {
      if (emp.isActive !== false && emp.slug) {
        const compSlug = String(emp.slug);
        seenCompanySlugs.add(compSlug.toLowerCase());
        entries.push({
          loc: `/perusahaan/${compSlug}`,
          lastmod: resolveSitemapLastmod(emp.updatedAt, emp.createdAt),
          changefreq: 'weekly',
          priority: '0.7',
        });
      }
    }

    for (const job of activeJobs) {
      if (job.slug) {
        entries.push({
          loc: `/lowongan/${String(job.slug)}`,
          lastmod: resolveSitemapLastmod(job.updatedAt, job.publishedAt, job.createdAt),
          changefreq: 'daily',
          priority: '0.9',
        });
        if (job.companySlug && !seenCompanySlugs.has(String(job.companySlug).toLowerCase())) {
          seenCompanySlugs.add(String(job.companySlug).toLowerCase());
          entries.push({
            loc: `/perusahaan/${String(job.companySlug)}`,
            lastmod: resolveSitemapLastmod(job.updatedAt, job.publishedAt, job.createdAt),
            changefreq: 'weekly',
            priority: '0.7',
          });
        }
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

    setCachedValue('sitemap:entries', entries, 60_000);
  } catch {
    return entries;
  }

  return entries;
}
