import { FieldPath } from 'firebase-admin/firestore';
import { getAdminFirestore, loadFirebaseAppletConfig } from './firebaseAdmin.ts';
import {
  COLLECTION_META,
  classifyFallbackError,
  getSupabaseTableName,
  isPublicCollection,
  logDualDbEvent,
  withTimeout,
  type FallbackReasonCode,
  type FirestoreCollectionName,
} from './dualDbConfig.ts';
import {
  getDocumentById,
  isSupabaseConfigured,
  queryCollection,
} from './supabaseClient.ts';
import {
  deleteSingleDocumentWithTombstone,
  syncSingleDocumentNow,
} from './dualDbSync.ts';

export type ActiveReadSource = 'firebase' | 'firestore_rest' | 'supabase_fallback' | 'unavailable';

export interface CentralReadResult<T = Record<string, unknown>> {
  items: T[];
  ok: boolean;
  source: ActiveReadSource;
  fallbackUsed: boolean;
  fallbackReason?: FallbackReasonCode;
  durationMs: number;
  error?: string;
}

export interface DualDbRuntimeStatus {
  activeReadSource: ActiveReadSource;
  fallbackActive: boolean;
  lastFallbackReason: FallbackReasonCode | null;
  lastFallbackAt: string | null;
  lastFirebaseOkAt: string | null;
  lastFirebaseError: string | null;
  totalFirebaseReads: number;
  totalFallbackReads: number;
  totalBothFailed: number;
  consecutiveFirebaseFailures: number;
}

const FIREBASE_READ_TIMEOUT_MS = 5_500;

const runtimeState: DualDbRuntimeStatus = {
  activeReadSource: 'firebase',
  fallbackActive: false,
  lastFallbackReason: null,
  lastFallbackAt: null,
  lastFirebaseOkAt: null,
  lastFirebaseError: null,
  totalFirebaseReads: 0,
  totalFallbackReads: 0,
  totalBothFailed: 0,
  consecutiveFirebaseFailures: 0,
};

export function __resetRuntimeStatusForTests(): void {
  runtimeState.activeReadSource = 'firebase';
  runtimeState.fallbackActive = false;
  runtimeState.lastFallbackReason = null;
  runtimeState.lastFallbackAt = null;
  runtimeState.lastFirebaseOkAt = null;
  runtimeState.lastFirebaseError = null;
  runtimeState.totalFirebaseReads = 0;
  runtimeState.totalFallbackReads = 0;
  runtimeState.totalBothFailed = 0;
  runtimeState.consecutiveFirebaseFailures = 0;
}

export function getDualDbRuntimeStatus(): DualDbRuntimeStatus {
  return { ...runtimeState };
}

function recordFirebaseSuccess(source: 'firebase' | 'firestore_rest'): void {
  const wasFallback = runtimeState.fallbackActive;
  runtimeState.activeReadSource = source;
  runtimeState.fallbackActive = false;
  runtimeState.consecutiveFirebaseFailures = 0;
  runtimeState.lastFirebaseOkAt = new Date().toISOString();
  runtimeState.totalFirebaseReads += 1;
  if (wasFallback) {
    logDualDbEvent({
      level: 'info',
      event: 'firebase_recovered',
      source,
      detail: 'Koneksi Firebase kembali sehat; pembacaan otomatis dikembalikan ke Primary DB.',
    });
  }
}

function recordFallbackSuccess(collection: string, reason: FallbackReasonCode, durationMs: number): void {
  runtimeState.activeReadSource = 'supabase_fallback';
  runtimeState.fallbackActive = true;
  runtimeState.lastFallbackReason = reason;
  runtimeState.lastFallbackAt = new Date().toISOString();
  runtimeState.consecutiveFirebaseFailures += 1;
  runtimeState.totalFallbackReads += 1;

  logDualDbEvent({
    level: 'warn',
    event: 'read_fallback_supabase',
    collection,
    source: 'supabase_fallback',
    reason,
    durationMs,
    detail: `Fallback otomatis ke Supabase karena ${reason}`,
  });
}

function recordBothFailed(collection: string, reason: FallbackReasonCode, errorMsg: string): void {
  runtimeState.activeReadSource = 'unavailable';
  runtimeState.consecutiveFirebaseFailures += 1;
  runtimeState.totalBothFailed += 1;
  runtimeState.lastFirebaseError = errorMsg.slice(0, 240);

  logDualDbEvent({
    level: 'error',
    event: 'read_both_failed',
    collection,
    source: 'unavailable',
    reason,
    detail: errorMsg.slice(0, 240),
  });
}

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
    _docName: doc.name,
  };
  if (!doc.fields) return result;
  for (const key of Object.keys(doc.fields)) {
    result[key] = readRestField(doc.fields, key);
  }
  return result;
}

function toRestFieldFilter(field: string, value: string | boolean) {
  return {
    fieldFilter: {
      field: { fieldPath: field },
      op: 'EQUAL',
      value: typeof value === 'string' ? { stringValue: value } : { booleanValue: value },
    },
  };
}

class HttpStatusError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function fetchPublicRestQuery(
  collection: FirestoreCollectionName,
  extraFilters: Array<{ field: string; value: string | boolean }> = [],
  limitCount = 1000,
  startAfterDocName?: string
): Promise<Array<Record<string, unknown>>> {
  const cfg = loadFirebaseAppletConfig();
  const dbId = cfg.firestoreDatabaseId || '(default)';

  if (collection === 'siteSettings') {
    const docUrl = `https://firestore.googleapis.com/v1/projects/${cfg.projectId}/databases/${dbId}/documents/siteSettings/general`;
    const resp = await fetch(docUrl, { signal: AbortSignal.timeout(FIREBASE_READ_TIMEOUT_MS) });
    if (resp.status === 404) return [];
    if (!resp.ok) throw new HttpStatusError(resp.status, `REST status ${resp.status}`);
    const doc = (await resp.json()) as FirestoreRestDoc;
    return doc?.name ? [restDocToRecord(doc)] : [];
  }

  const baseFilter = COLLECTION_META[collection].defaultFilter;
  const allFilters: Array<{ field: string; value: string | boolean }> = [];
  if (baseFilter) {
    allFilters.push({ field: baseFilter.field, value: baseFilter.value });
  }
  for (const extra of extraFilters) {
    allFilters.push(extra);
  }

  const structuredQuery: Record<string, unknown> = {
    from: [{ collectionId: collection }],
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
    signal: AbortSignal.timeout(FIREBASE_READ_TIMEOUT_MS),
  });
  if (!resp.ok) {
    throw new HttpStatusError(resp.status, `REST runQuery ${collection} failed: ${resp.status}`);
  }
  const rows = (await resp.json()) as Array<{ document?: FirestoreRestDoc }>;
  return rows
    .map((row) => row.document)
    .filter((doc): doc is FirestoreRestDoc => Boolean(doc && doc.name))
    .map(restDocToRecord);
}

/**
 * Generic Central Read Executor with strict error-based automatic fallback.
 * ONLY falls back when classifyFallbackError(err).shouldFallback === true.
 */
export async function executeWithReadFallback<T>(params: {
  collection: string;
  primaryFn: () => Promise<T>;
  fallbackFn: () => Promise<T>;
  allowFallback?: boolean;
}): Promise<{
  data: T;
  source: ActiveReadSource;
  fallbackUsed: boolean;
  fallbackReason?: FallbackReasonCode;
  durationMs: number;
}> {
  const startedAt = Date.now();
  try {
    const data = await withTimeout(
      params.primaryFn(),
      FIREBASE_READ_TIMEOUT_MS,
      `firebase_read:${params.collection}`
    );
    recordFirebaseSuccess('firebase');
    return {
      data,
      source: 'firebase',
      fallbackUsed: false,
      durationMs: Date.now() - startedAt,
    };
  } catch (primaryErr) {
    const classification = classifyFallbackError(primaryErr);
    runtimeState.lastFirebaseError = classification.message;

    if (params.allowFallback === false || !classification.shouldFallback || !isSupabaseConfigured()) {
      throw primaryErr;
    }

    try {
      const data = await params.fallbackFn();
      const durationMs = Date.now() - startedAt;
      recordFallbackSuccess(params.collection, classification.reason, durationMs);
      return {
        data,
        source: 'supabase_fallback',
        fallbackUsed: true,
        fallbackReason: classification.reason,
        durationMs,
      };
    } catch (fallbackErr) {
      const msg = `Firebase (${classification.code}): ${classification.message} | Supabase: ${
        fallbackErr instanceof Error ? fallbackErr.message : 'gagal'
      }`;
      recordBothFailed(params.collection, classification.reason, msg);
      throw new Error(msg);
    }
  }
}

export async function readPublicCollection(
  collection: FirestoreCollectionName,
  extraFilters: Array<{ field: string; value: string | boolean }> = [],
  limitCount = 1000
): Promise<CentralReadResult> {
  if (!isPublicCollection(collection)) {
    return {
      items: [],
      ok: false,
      source: 'unavailable',
      fallbackUsed: false,
      durationMs: 0,
      error: `Koleksi ${collection} bukan koleksi publik.`,
    };
  }

  const startedAt = Date.now();
  const meta = COLLECTION_META[collection];
  const table = getSupabaseTableName(collection);

  // Build Supabase query filters (always enforce public filter)
  const buildSupabaseFilters = () => {
    const filters: Array<{ field: string; value: string | boolean }> = [];
    if (meta.defaultFilter) {
      filters.push({ field: meta.defaultFilter.field, value: meta.defaultFilter.value });
    }
    for (const extra of extraFilters) {
      filters.push(extra);
    }
    return filters;
  };

  // Step 1: Firebase Admin SDK
  let lastInfraError: unknown = null;
  let lastClassification = classifyFallbackError(new Error('unknown'));
  try {
    const db = getAdminFirestore();
    if (collection === 'siteSettings') {
      const snap = await withTimeout(
        db.collection('siteSettings').doc('general').get(),
        FIREBASE_READ_TIMEOUT_MS,
        'admin_read:siteSettings/general'
      );
      const items = snap.exists ? [{ id: snap.id, ...snap.data() }] : [];
      recordFirebaseSuccess('firebase');
      return {
        items,
        ok: true,
        source: 'firebase',
        fallbackUsed: false,
        durationMs: Date.now() - startedAt,
      };
    }

    let ref: FirebaseFirestore.Query = db.collection(collection);
    if (meta.defaultFilter) {
      ref = ref.where(meta.defaultFilter.field, '==', meta.defaultFilter.value);
    }
    for (const extra of extraFilters) {
      ref = ref.where(extra.field, '==', extra.value);
    }
    const snap = await withTimeout(
      ref.limit(limitCount).get(),
      FIREBASE_READ_TIMEOUT_MS,
      `admin_read:${collection}`
    );
    recordFirebaseSuccess('firebase');
    return {
      items: snap.docs.map((d) => ({ id: d.id, ...d.data() })),
      ok: true,
      source: 'firebase',
      fallbackUsed: false,
      durationMs: Date.now() - startedAt,
    };
  } catch (adminErr) {
    lastInfraError = adminErr;
    lastClassification = classifyFallbackError(adminErr);
    runtimeState.lastFirebaseError = lastClassification.message;

    // For PERMISSION_DENIED on Admin SDK (missing IAM role), try public Firestore REST API
    // For RESOURCE_EXHAUSTED, skip REST (shares same daily quota) and go straight to Supabase!
    if (lastClassification.reason !== 'RESOURCE_EXHAUSTED') {
      try {
        const items = await fetchPublicRestQuery(collection, extraFilters, limitCount);
        recordFirebaseSuccess('firestore_rest');
        return {
          items,
          ok: true,
          source: 'firestore_rest',
          fallbackUsed: false,
          durationMs: Date.now() - startedAt,
        };
      } catch (restErr) {
        lastInfraError = restErr;
        lastClassification = classifyFallbackError(restErr);
        runtimeState.lastFirebaseError = lastClassification.message;
      }
    }
  }

  // Step 2: Only fallback to Supabase if error is infrastructure/quota eligible
  if (!lastClassification.shouldFallback) {
    return {
      items: [],
      ok: false,
      source: 'unavailable',
      fallbackUsed: false,
      fallbackReason: 'NON_FALLBACK',
      durationMs: Date.now() - startedAt,
      error: lastInfraError instanceof Error ? lastInfraError.message : 'Kesalahan Firestore.',
    };
  }

  if (!isSupabaseConfigured()) {
    recordBothFailed(
      collection,
      lastClassification.reason,
      `${lastClassification.code}: ${lastClassification.message} (Supabase belum dikonfigurasi)`
    );
    return {
      items: [],
      ok: false,
      source: 'unavailable',
      fallbackUsed: false,
      fallbackReason: lastClassification.reason,
      durationMs: Date.now() - startedAt,
      error: lastClassification.message,
    };
  }

  try {
    let items: Array<Record<string, unknown>>;
    if (collection === 'siteSettings') {
      const doc = await getDocumentById(table, 'general');
      items = doc ? [doc] : [];
    } else {
      items = await queryCollection(table, {
        filters: buildSupabaseFilters(),
        limit: limitCount,
      });
    }
    const durationMs = Date.now() - startedAt;
    recordFallbackSuccess(collection, lastClassification.reason, durationMs);
    return {
      items,
      ok: true,
      source: 'supabase_fallback',
      fallbackUsed: true,
      fallbackReason: lastClassification.reason,
      durationMs,
    };
  } catch (sbErr) {
    const durationMs = Date.now() - startedAt;
    const msg = `Firebase (${lastClassification.code}) gagal & Supabase fallback gagal: ${
      sbErr instanceof Error ? sbErr.message : 'unknown'
    }`;
    recordBothFailed(collection, lastClassification.reason, msg);
    return {
      items: [],
      ok: false,
      source: 'unavailable',
      fallbackUsed: false,
      fallbackReason: lastClassification.reason,
      durationMs,
      error: msg,
    };
  }
}

export async function readAllPublicCollection(
  collection: FirestoreCollectionName
): Promise<CentralReadResult> {
  if (!isPublicCollection(collection)) {
    return {
      items: [],
      ok: false,
      source: 'unavailable',
      fallbackUsed: false,
      durationMs: 0,
      error: `Koleksi ${collection} bukan koleksi publik.`,
    };
  }

  const pageSize = 1000;
  const startedAt = Date.now();
  const meta = COLLECTION_META[collection];
  const table = getSupabaseTableName(collection);

  let lastClassification = classifyFallbackError(new Error('unknown'));
  let lastError: unknown = null;

  try {
    const db = getAdminFirestore();
    if (collection === 'siteSettings') {
      const snap = await withTimeout(
        db.collection('siteSettings').doc('general').get(),
        FIREBASE_READ_TIMEOUT_MS,
        'admin_read_all:siteSettings'
      );
      recordFirebaseSuccess('firebase');
      return {
        items: snap.exists ? [{ id: snap.id, ...snap.data() }] : [],
        ok: true,
        source: 'firebase',
        fallbackUsed: false,
        durationMs: Date.now() - startedAt,
      };
    }

    let baseRef: FirebaseFirestore.Query = db.collection(collection);
    if (meta.defaultFilter) {
      baseRef = baseRef.where(meta.defaultFilter.field, '==', meta.defaultFilter.value);
    }

    const firstSnap = await withTimeout(
      baseRef.limit(pageSize).get(),
      FIREBASE_READ_TIMEOUT_MS,
      `admin_read_all:${collection}`
    );
    const collected = firstSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
    if (firstSnap.docs.length >= pageSize) {
      const seenIds = new Set(collected.map((d) => String(d.id)));
      let lastId = String(firstSnap.docs[firstSnap.docs.length - 1].id);
      for (let page = 0; page < 10; page += 1) {
        const nextSnap = await withTimeout(
          baseRef.orderBy(FieldPath.documentId()).startAfter(lastId).limit(pageSize).get(),
          FIREBASE_READ_TIMEOUT_MS,
          `admin_read_all_page:${collection}`
        );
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
    }
    recordFirebaseSuccess('firebase');
    return {
      items: collected,
      ok: true,
      source: 'firebase',
      fallbackUsed: false,
      durationMs: Date.now() - startedAt,
    };
  } catch (adminErr) {
    lastError = adminErr;
    lastClassification = classifyFallbackError(adminErr);
    runtimeState.lastFirebaseError = lastClassification.message;

    if (lastClassification.reason !== 'RESOURCE_EXHAUSTED') {
      try {
        const firstBatch = await fetchPublicRestQuery(collection, [], pageSize);
        const all = [...firstBatch];
        if (firstBatch.length >= pageSize) {
          const seenIds = new Set(firstBatch.map((d) => String(d.id)));
          let cursorName = String(firstBatch[firstBatch.length - 1]._docName || '');
          for (let page = 0; page < 10 && cursorName; page += 1) {
            const nextBatch = await fetchPublicRestQuery(collection, [], pageSize, cursorName);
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
        }
        recordFirebaseSuccess('firestore_rest');
        return {
          items: all,
          ok: true,
          source: 'firestore_rest',
          fallbackUsed: false,
          durationMs: Date.now() - startedAt,
        };
      } catch (restErr) {
        lastError = restErr;
        lastClassification = classifyFallbackError(restErr);
        runtimeState.lastFirebaseError = lastClassification.message;
      }
    }
  }

  if (!lastClassification.shouldFallback || !isSupabaseConfigured()) {
    return {
      items: [],
      ok: false,
      source: 'unavailable',
      fallbackUsed: false,
      fallbackReason: lastClassification.reason,
      durationMs: Date.now() - startedAt,
      error: lastError instanceof Error ? lastError.message : 'Gagal membaca koleksi.',
    };
  }

  try {
    const filters = meta.defaultFilter
      ? [{ field: meta.defaultFilter.field, value: meta.defaultFilter.value }]
      : [];
    const collected: Array<Record<string, unknown>> = [];
    for (let page = 0; page < 10; page += 1) {
      const batch = await queryCollection(table, {
        filters,
        limit: pageSize,
        offset: page * pageSize,
        orderBy: 'firestore_id',
        orderDir: 'asc',
      });
      collected.push(...batch);
      if (batch.length < pageSize) break;
    }
    const durationMs = Date.now() - startedAt;
    recordFallbackSuccess(collection, lastClassification.reason, durationMs);
    return {
      items: collected,
      ok: true,
      source: 'supabase_fallback',
      fallbackUsed: true,
      fallbackReason: lastClassification.reason,
      durationMs,
    };
  } catch (sbErr) {
    const msg = `Firebase (${lastClassification.code}) & Supabase fallback gagal: ${
      sbErr instanceof Error ? sbErr.message : 'unknown'
    }`;
    recordBothFailed(collection, lastClassification.reason, msg);
    return {
      items: [],
      ok: false,
      source: 'unavailable',
      fallbackUsed: false,
      fallbackReason: lastClassification.reason,
      durationMs: Date.now() - startedAt,
      error: msg,
    };
  }
}

export async function readPublicDocById(
  collection: FirestoreCollectionName,
  docId: string
): Promise<CentralReadResult> {
  if (!isPublicCollection(collection)) {
    return {
      items: [],
      ok: false,
      source: 'unavailable',
      fallbackUsed: false,
      durationMs: 0,
      error: `Koleksi ${collection} bukan koleksi publik.`,
    };
  }

  const startedAt = Date.now();
  const meta = COLLECTION_META[collection];
  const table = getSupabaseTableName(collection);

  const passesDefaultFilter = (doc: Record<string, unknown>): boolean => {
    if (!meta.defaultFilter) return true;
    return doc[meta.defaultFilter.field] === meta.defaultFilter.value;
  };

  let lastClassification = classifyFallbackError(new Error('unknown'));
  let lastError: unknown = null;

  try {
    const db = getAdminFirestore();
    const snap = await withTimeout(
      db.collection(collection).doc(docId).get(),
      FIREBASE_READ_TIMEOUT_MS,
      `admin_doc:${collection}/${docId}`
    );
    recordFirebaseSuccess('firebase');
    if (!snap.exists) {
      return {
        items: [],
        ok: true,
        source: 'firebase',
        fallbackUsed: false,
        durationMs: Date.now() - startedAt,
      };
    }
    const record = { id: snap.id, ...snap.data() } as Record<string, unknown>;
    return {
      items: passesDefaultFilter(record) ? [record] : [],
      ok: true,
      source: 'firebase',
      fallbackUsed: false,
      durationMs: Date.now() - startedAt,
    };
  } catch (err) {
    lastError = err;
    lastClassification = classifyFallbackError(err);
    runtimeState.lastFirebaseError = lastClassification.message;
  }

  if (!lastClassification.shouldFallback || !isSupabaseConfigured()) {
    return {
      items: [],
      ok: false,
      source: 'unavailable',
      fallbackUsed: false,
      fallbackReason: lastClassification.reason,
      durationMs: Date.now() - startedAt,
      error: lastError instanceof Error ? lastError.message : 'Gagal membaca dokumen.',
    };
  }

  try {
    const doc = await getDocumentById(table, docId);
    const durationMs = Date.now() - startedAt;
    recordFallbackSuccess(collection, lastClassification.reason, durationMs);
    return {
      items: doc && passesDefaultFilter(doc) ? [doc] : [],
      ok: true,
      source: 'supabase_fallback',
      fallbackUsed: true,
      fallbackReason: lastClassification.reason,
      durationMs,
    };
  } catch (sbErr) {
    const msg = `Firebase (${lastClassification.code}) & Supabase fallback gagal: ${
      sbErr instanceof Error ? sbErr.message : 'unknown'
    }`;
    recordBothFailed(collection, lastClassification.reason, msg);
    return {
      items: [],
      ok: false,
      source: 'unavailable',
      fallbackUsed: false,
      fallbackReason: lastClassification.reason,
      durationMs: Date.now() - startedAt,
      error: msg,
    };
  }
}

export async function writePrimaryThenSync<T>(params: {
  collection: FirestoreCollectionName;
  docId: string;
  primaryWriteFn: () => Promise<T>;
  dataForBackup?: Record<string, unknown>;
}): Promise<{ result: T; syncOk: boolean; syncQueued: boolean }> {
  // Primary write MUST succeed; never report success if Firestore fails!
  const result = await params.primaryWriteFn();
  const syncRes = await syncSingleDocumentNow(
    params.collection,
    params.docId,
    params.dataForBackup
  );
  return {
    result,
    syncOk: syncRes.ok,
    syncQueued: syncRes.queued,
  };
}

export async function deletePrimaryThenTombstone<T>(params: {
  collection: FirestoreCollectionName;
  docId: string;
  primaryDeleteFn: () => Promise<T>;
}): Promise<{ result: T; tombstoneOk: boolean; tombstoneQueued: boolean }> {
  // Primary delete MUST succeed first!
  const result = await params.primaryDeleteFn();
  const syncRes = await deleteSingleDocumentWithTombstone(params.collection, params.docId);
  return {
    result,
    tombstoneOk: syncRes.ok,
    tombstoneQueued: syncRes.queued,
  };
}
