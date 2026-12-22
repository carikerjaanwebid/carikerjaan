export const ALL_FIRESTORE_COLLECTIONS = [
  'users',
  'jobSeekers',
  'employers',
  'companyIds',
  'jobs',
  'categories',
  'savedJobs',
  'jobViews',
  'reports',
  'notifications',
  'articles',
  'announcements',
  'newsCategories',
  'news',
  'ads',
  'adminLogs',
  'siteSettings',
  'aiSettings',
  'carishop_categories',
  'carishop_products',
  'carishop_clicks',
  'prioritySubscriptions',
  'priorityTransactions',
] as const;

export type FirestoreCollectionName = (typeof ALL_FIRESTORE_COLLECTIONS)[number];

export const FIRESTORE_TO_SUPABASE_TABLE: Record<FirestoreCollectionName, string> = {
  users: 'users',
  jobSeekers: 'job_seekers',
  employers: 'employers',
  companyIds: 'company_ids',
  jobs: 'jobs',
  categories: 'categories',
  savedJobs: 'saved_jobs',
  jobViews: 'job_views',
  reports: 'reports',
  notifications: 'notifications',
  articles: 'articles',
  announcements: 'announcements',
  newsCategories: 'news_categories',
  news: 'news',
  ads: 'ads',
  adminLogs: 'admin_logs',
  siteSettings: 'site_settings',
  aiSettings: 'ai_settings',
  carishop_categories: 'carishop_categories',
  carishop_products: 'carishop_products',
  carishop_clicks: 'carishop_clicks',
  prioritySubscriptions: 'priority_subscriptions',
  priorityTransactions: 'priority_transactions',
};

export const SUPABASE_TABLE_TO_FIRESTORE: Record<string, FirestoreCollectionName> = Object.entries(
  FIRESTORE_TO_SUPABASE_TABLE
).reduce(
  (acc, [collection, table]) => {
    acc[table] = collection as FirestoreCollectionName;
    return acc;
  },
  {} as Record<string, FirestoreCollectionName>
);

export const RESERVED_SYNC_STATE_ID = '__dual_db_sync_state__';

export interface CollectionMeta {
  firestore: FirestoreCollectionName;
  supabaseTable: string;
  label: string;
  isPublicRead: boolean;
  priority: number;
  defaultFilter?: { field: string; value: string | boolean };
  allowedPublicFilters?: readonly string[];
  ownerField?: string;
}

export const COLLECTION_META: Record<FirestoreCollectionName, CollectionMeta> = {
  jobs: {
    firestore: 'jobs',
    supabaseTable: 'jobs',
    label: 'Lowongan Kerja',
    isPublicRead: true,
    priority: 1,
    defaultFilter: { field: 'status', value: 'approved' },
    allowedPublicFilters: ['slug', 'category', 'province', 'city', 'companySlug', 'employerUid', 'jobType', 'workSystem'],
    ownerField: 'employerUid',
  },
  employers: {
    firestore: 'employers',
    supabaseTable: 'employers',
    label: 'Perusahaan / Penerbit',
    isPublicRead: true,
    priority: 2,
    defaultFilter: { field: 'isActive', value: true },
    allowedPublicFilters: ['slug', 'province', 'city', 'verificationStatus'],
    ownerField: 'uid',
  },
  categories: {
    firestore: 'categories',
    supabaseTable: 'categories',
    label: 'Kategori Pekerjaan',
    isPublicRead: true,
    priority: 3,
    defaultFilter: { field: 'isActive', value: true },
    allowedPublicFilters: ['slug'],
  },
  siteSettings: {
    firestore: 'siteSettings',
    supabaseTable: 'site_settings',
    label: 'Pengaturan Website',
    isPublicRead: true,
    priority: 4,
    allowedPublicFilters: [],
  },
  articles: {
    firestore: 'articles',
    supabaseTable: 'articles',
    label: 'Artikel Karir',
    isPublicRead: true,
    priority: 5,
    defaultFilter: { field: 'status', value: 'published' },
    allowedPublicFilters: ['slug'],
  },
  news: {
    firestore: 'news',
    supabaseTable: 'news',
    label: 'Berita CariKabar',
    isPublicRead: true,
    priority: 6,
    defaultFilter: { field: 'status', value: 'published' },
    allowedPublicFilters: ['slug', 'categoryId'],
  },
  newsCategories: {
    firestore: 'newsCategories',
    supabaseTable: 'news_categories',
    label: 'Kategori Berita',
    isPublicRead: true,
    priority: 7,
    defaultFilter: { field: 'isActive', value: true },
    allowedPublicFilters: ['slug'],
  },
  announcements: {
    firestore: 'announcements',
    supabaseTable: 'announcements',
    label: 'Pengumuman',
    isPublicRead: true,
    priority: 8,
    defaultFilter: { field: 'status', value: 'published' },
    allowedPublicFilters: ['slug'],
  },
  ads: {
    firestore: 'ads',
    supabaseTable: 'ads',
    label: 'Iklan',
    isPublicRead: true,
    priority: 9,
    defaultFilter: { field: 'isActive', value: true },
    allowedPublicFilters: ['placementPage', 'type'],
  },
  carishop_categories: {
    firestore: 'carishop_categories',
    supabaseTable: 'carishop_categories',
    label: 'Kategori CariShop',
    isPublicRead: true,
    priority: 10,
    allowedPublicFilters: ['slug'],
  },
  carishop_products: {
    firestore: 'carishop_products',
    supabaseTable: 'carishop_products',
    label: 'Produk CariShop',
    isPublicRead: true,
    priority: 11,
    defaultFilter: { field: 'isPublished', value: true },
    allowedPublicFilters: ['slug', 'categoryId', 'isFeatured'],
  },
  users: {
    firestore: 'users',
    supabaseTable: 'users',
    label: 'Akun Pengguna',
    isPublicRead: false,
    priority: 12,
    ownerField: 'uid',
  },
  jobSeekers: {
    firestore: 'jobSeekers',
    supabaseTable: 'job_seekers',
    label: 'Profil Pencari Kerja',
    isPublicRead: false,
    priority: 13,
    ownerField: 'uid',
  },
  companyIds: {
    firestore: 'companyIds',
    supabaseTable: 'company_ids',
    label: 'ID Perusahaan Unik',
    isPublicRead: false,
    priority: 14,
    ownerField: 'ownerUid',
  },
  savedJobs: {
    firestore: 'savedJobs',
    supabaseTable: 'saved_jobs',
    label: 'Lowongan Tersimpan',
    isPublicRead: false,
    priority: 15,
    ownerField: 'uid',
  },
  jobViews: {
    firestore: 'jobViews',
    supabaseTable: 'job_views',
    label: 'Riwayat Lihat Lowongan',
    isPublicRead: false,
    priority: 16,
    ownerField: 'uid',
  },
  reports: {
    firestore: 'reports',
    supabaseTable: 'reports',
    label: 'Laporan Pengguna',
    isPublicRead: false,
    priority: 17,
    ownerField: 'reporterUid',
  },
  notifications: {
    firestore: 'notifications',
    supabaseTable: 'notifications',
    label: 'Notifikasi',
    isPublicRead: false,
    priority: 18,
    ownerField: 'recipientUid',
  },
  adminLogs: {
    firestore: 'adminLogs',
    supabaseTable: 'admin_logs',
    label: 'Log Admin',
    isPublicRead: false,
    priority: 19,
  },
  aiSettings: {
    firestore: 'aiSettings',
    supabaseTable: 'ai_settings',
    label: 'Pengaturan AI',
    isPublicRead: false,
    priority: 20,
  },
  carishop_clicks: {
    firestore: 'carishop_clicks',
    supabaseTable: 'carishop_clicks',
    label: 'Klik CariShop',
    isPublicRead: false,
    priority: 21,
  },
  prioritySubscriptions: {
    firestore: 'prioritySubscriptions',
    supabaseTable: 'priority_subscriptions',
    label: 'Langganan Priority',
    isPublicRead: false,
    priority: 22,
    ownerField: 'uid',
  },
  priorityTransactions: {
    firestore: 'priorityTransactions',
    supabaseTable: 'priority_transactions',
    label: 'Transaksi Priority',
    isPublicRead: false,
    priority: 23,
    ownerField: 'uid',
  },
};

export const PUBLIC_READ_COLLECTIONS = new Set<FirestoreCollectionName>(
  ALL_FIRESTORE_COLLECTIONS.filter((name) => COLLECTION_META[name].isPublicRead)
);

export function isKnownFirestoreCollection(value: string): value is FirestoreCollectionName {
  return Object.prototype.hasOwnProperty.call(FIRESTORE_TO_SUPABASE_TABLE, value);
}

export function getSupabaseTableName(collection: FirestoreCollectionName): string {
  return FIRESTORE_TO_SUPABASE_TABLE[collection];
}

export function isPublicCollection(value: string): value is FirestoreCollectionName {
  return isKnownFirestoreCollection(value) && PUBLIC_READ_COLLECTIONS.has(value);
}

export type FallbackReasonCode =
  | 'RESOURCE_EXHAUSTED'
  | 'UNAVAILABLE'
  | 'DEADLINE_EXCEEDED'
  | 'NETWORK_TIMEOUT'
  | 'HTTP_INFRA_ERROR'
  | 'NON_FALLBACK';

export interface ErrorClassification {
  shouldFallback: boolean;
  reason: FallbackReasonCode;
  code: string;
  message: string;
}

const NON_FALLBACK_PATTERNS = [
  'PERMISSION_DENIED',
  'PERMISSION-DENIED',
  'UNAUTHENTICATED',
  'NOT_FOUND',
  'NOT-FOUND',
  'INVALID_ARGUMENT',
  'INVALID-ARGUMENT',
  'ALREADY_EXISTS',
  'ALREADY-EXISTS',
  'FAILED_PRECONDITION',
  'FAILED-PRECONDITION',
  'OUT_OF_RANGE',
  'OUT-OF-RANGE',
  'ABORTED',
];

const FALLBACK_CODES = new Set([
  'RESOURCE_EXHAUSTED',
  'RESOURCE-EXHAUSTED',
  '8', // gRPC RESOURCE_EXHAUSTED
  'UNAVAILABLE',
  '14', // gRPC UNAVAILABLE
  'DEADLINE_EXCEEDED',
  'DEADLINE-EXCEEDED',
  '4', // gRPC DEADLINE_EXCEEDED
  'ECONNRESET',
  'ETIMEDOUT',
  'ENOTFOUND',
  'ECONNREFUSED',
  'EAI_AGAIN',
  'UND_ERR_CONNECT_TIMEOUT',
  'UND_ERR_HEADERS_TIMEOUT',
  'UND_ERR_BODY_TIMEOUT',
  'ABORT_ERR',
  'TIMEOUTERROR',
]);

function extractErrorMeta(err: unknown): { code: string; status: number | null; message: string; name: string } {
  if (!err || typeof err !== 'object') {
    return {
      code: '',
      status: null,
      message: String(err || ''),
      name: '',
    };
  }
  const obj = err as Record<string, unknown>;
  const cause = obj.cause && typeof obj.cause === 'object' ? (obj.cause as Record<string, unknown>) : undefined;
  const rawCode = obj.code ?? cause?.code ?? '';
  const rawStatus = obj.status ?? obj.statusCode ?? obj.httpStatus ?? null;
  const status = typeof rawStatus === 'number' && Number.isFinite(rawStatus) ? rawStatus : null;
  const message = String(obj.message || cause?.message || '');
  const name = String(obj.name || '');
  return {
    code: String(rawCode).trim(),
    status,
    message,
    name,
  };
}

export function classifyFallbackError(err: unknown): ErrorClassification {
  const { code, status, message, name } = extractErrorMeta(err);
  const upperCode = code.toUpperCase();
  const upperName = name.toUpperCase();
  const upperMsg = message.toUpperCase();
  const combined = `${upperCode} ${upperName} ${upperMsg}`;

  // Explicitly block fallback for authorization, auth, missing docs, validation errors
  if (
    status === 400 ||
    status === 401 ||
    status === 403 ||
    status === 404 ||
    status === 409 ||
    status === 422
  ) {
    return {
      shouldFallback: false,
      reason: 'NON_FALLBACK',
      code: upperCode || String(status),
      message: message.slice(0, 240),
    };
  }

  for (const pattern of NON_FALLBACK_PATTERNS) {
    if (upperCode === pattern || upperMsg.includes(pattern)) {
      return {
        shouldFallback: false,
        reason: 'NON_FALLBACK',
        code: upperCode || pattern,
        message: message.slice(0, 240),
      };
    }
  }

  // Quota exhaustion
  if (
    upperCode === 'RESOURCE_EXHAUSTED' ||
    upperCode === 'RESOURCE-EXHAUSTED' ||
    upperCode === '8' ||
    status === 429 ||
    upperMsg.includes('RESOURCE_EXHAUSTED') ||
    upperMsg.includes('QUOTA EXCEEDED') ||
    upperMsg.includes('REST STATUS 429') ||
    upperMsg.includes('FAILED: 429')
  ) {
    return {
      shouldFallback: true,
      reason: 'RESOURCE_EXHAUSTED',
      code: upperCode || (status ? String(status) : 'RESOURCE_EXHAUSTED'),
      message: message.slice(0, 240),
    };
  }

  // Deadline / timeout
  if (
    upperCode === 'DEADLINE_EXCEEDED' ||
    upperCode === 'DEADLINE-EXCEEDED' ||
    upperCode === '4' ||
    upperName === 'TIMEOUTERROR' ||
    upperName === 'ABORTERROR' ||
    upperMsg.includes('DEADLINE_EXCEEDED') ||
    upperMsg.includes('DUAL_DB_TIMEOUT') ||
    upperMsg.includes('TIMEOUT') ||
    upperMsg.includes('TIMED OUT')
  ) {
    return {
      shouldFallback: true,
      reason: upperMsg.includes('DEADLINE_EXCEEDED') || upperCode === '4'
        ? 'DEADLINE_EXCEEDED'
        : 'NETWORK_TIMEOUT',
      code: upperCode || upperName || 'TIMEOUT',
      message: message.slice(0, 240),
    };
  }

  // Service unavailable / transient 5xx
  if (
    upperCode === 'UNAVAILABLE' ||
    upperCode === '14' ||
    status === 502 ||
    status === 503 ||
    status === 504 ||
    upperMsg.includes('UNAVAILABLE') ||
    upperMsg.includes('REST STATUS 502') ||
    upperMsg.includes('REST STATUS 503') ||
    upperMsg.includes('REST STATUS 504') ||
    upperMsg.includes('FAILED: 502') ||
    upperMsg.includes('FAILED: 503') ||
    upperMsg.includes('FAILED: 504')
  ) {
    return {
      shouldFallback: true,
      reason: status && status >= 500 ? 'HTTP_INFRA_ERROR' : 'UNAVAILABLE',
      code: upperCode || (status ? String(status) : 'UNAVAILABLE'),
      message: message.slice(0, 240),
    };
  }

  // Low-level network errors
  if (
    FALLBACK_CODES.has(upperCode) ||
    FALLBACK_CODES.has(upperName) ||
    combined.includes('ECONNRESET') ||
    combined.includes('ETIMEDOUT') ||
    combined.includes('ECONNREFUSED') ||
    combined.includes('ENOTFOUND') ||
    combined.includes('FETCH FAILED') ||
    combined.includes('SOCKET HANG UP') ||
    combined.includes('NETWORK ERROR')
  ) {
    return {
      shouldFallback: true,
      reason: 'NETWORK_TIMEOUT',
      code: upperCode || upperName || 'NETWORK_ERROR',
      message: message.slice(0, 240),
    };
  }

  return {
    shouldFallback: false,
    reason: 'NON_FALLBACK',
    code: upperCode || 'UNKNOWN',
    message: message.slice(0, 240),
  };
}

export function isFallbackEligibleError(err: unknown): boolean {
  return classifyFallbackError(err).shouldFallback;
}

export async function withTimeout<T>(
  promise: Promise<T>,
  timeoutMs: number,
  label: string
): Promise<T> {
  let timer: NodeJS.Timeout | undefined;
  try {
    const timeoutPromise = new Promise<never>((_, reject) => {
      timer = setTimeout(() => {
        const timeoutErr = new Error(`DUAL_DB_TIMEOUT: ${label} melewati batas ${timeoutMs}ms`);
        timeoutErr.name = 'TimeoutError';
        reject(timeoutErr);
      }, timeoutMs);
    });
    return await Promise.race([promise, timeoutPromise]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export function serializeFirestoreValue(value: unknown): unknown {
  if (value === null || value === undefined) return value;
  if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
    return value;
  }
  if (value instanceof Date) {
    return value.toISOString();
  }
  if (Array.isArray(value)) {
    return value.map((item) => serializeFirestoreValue(item));
  }
  if (typeof value === 'object') {
    const obj = value as Record<string, unknown>;
    if (typeof obj.toDate === 'function') {
      try {
        return (obj.toDate as () => Date)().toISOString();
      } catch {
        return null;
      }
    }
    if (typeof obj.toMillis === 'function') {
      try {
        return new Date((obj.toMillis as () => number)()).toISOString();
      } catch {
        return null;
      }
    }
    if (
      typeof obj.seconds === 'number' &&
      typeof obj.nanoseconds === 'number' &&
      Object.keys(obj).length <= 2
    ) {
      return new Date(obj.seconds * 1000 + Math.floor(obj.nanoseconds / 1_000_000)).toISOString();
    }
    if (
      typeof obj._seconds === 'number' &&
      typeof obj._nanoseconds === 'number' &&
      Object.keys(obj).length <= 2
    ) {
      return new Date(obj._seconds * 1000 + Math.floor(obj._nanoseconds / 1_000_000)).toISOString();
    }
    if (typeof obj.latitude === 'number' && typeof obj.longitude === 'number' && Object.keys(obj).length <= 2) {
      return { latitude: obj.latitude, longitude: obj.longitude };
    }
    if (typeof obj.path === 'string' && typeof obj.id === 'string') {
      return { _refPath: obj.path, _refId: obj.id };
    }
    const out: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(obj)) {
      if (val !== undefined && typeof val !== 'function') {
        out[key] = serializeFirestoreValue(val);
      }
    }
    return out;
  }
  return String(value);
}

export function serializeFirestoreDoc(
  docId: string,
  data: Record<string, unknown>
): Record<string, unknown> {
  const serialized = serializeFirestoreValue(data);
  const base = serialized && typeof serialized === 'object' && !Array.isArray(serialized)
    ? (serialized as Record<string, unknown>)
    : {};
  return {
    ...base,
    id: typeof base.id === 'string' && base.id ? base.id : docId,
  };
}

export type DualDbEventLevel = 'info' | 'warn' | 'error';

export interface DualDbLogEvent {
  timestamp: string;
  level: DualDbEventLevel;
  event: string;
  collection?: string;
  source?: string;
  reason?: string;
  durationMs?: number;
  count?: number;
  detail?: string;
}

const MAX_RECENT_EVENTS = 120;
const recentEvents: DualDbLogEvent[] = [];

function redactSecrets(text: string): string {
  return text
    .replace(/sb_secret_[A-Za-z0-9_-]+/g, '[REDACTED]')
    .replace(/eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/g, '[REDACTED_JWT]')
    .replace(/Bearer\s+[^\s]+/gi, 'Bearer [REDACTED]');
}

export function logDualDbEvent(input: Omit<DualDbLogEvent, 'timestamp'>): void {
  const entry: DualDbLogEvent = {
    timestamp: new Date().toISOString(),
    level: input.level,
    event: input.event,
    ...(input.collection ? { collection: input.collection } : {}),
    ...(input.source ? { source: input.source } : {}),
    ...(input.reason ? { reason: redactSecrets(input.reason).slice(0, 120) } : {}),
    ...(typeof input.durationMs === 'number' ? { durationMs: input.durationMs } : {}),
    ...(typeof input.count === 'number' ? { count: input.count } : {}),
    ...(input.detail ? { detail: redactSecrets(input.detail).slice(0, 260) } : {}),
  };

  recentEvents.unshift(entry);
  if (recentEvents.length > MAX_RECENT_EVENTS) {
    recentEvents.length = MAX_RECENT_EVENTS;
  }

  if (process.env.NODE_ENV !== 'test') {
    const line = JSON.stringify({ scope: 'dual-db', ...entry });
    if (entry.level === 'error') {
      console.error(line);
    } else if (entry.level === 'warn') {
      console.warn(line);
    } else {
      console.info(line);
    }
  }
}

export function getRecentDualDbEvents(limitCount = 40): DualDbLogEvent[] {
  return recentEvents.slice(0, Math.max(1, Math.min(limitCount, MAX_RECENT_EVENTS)));
}
