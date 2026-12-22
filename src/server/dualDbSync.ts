import fs from 'node:fs';
import path from 'node:path';
import { FieldPath } from 'firebase-admin/firestore';
import { getAdminFirestore } from './firebaseAdmin.ts';
import {
  ALL_FIRESTORE_COLLECTIONS,
  COLLECTION_META,
  RESERVED_SYNC_STATE_ID,
  classifyFallbackError,
  getSupabaseTableName,
  logDualDbEvent,
  serializeFirestoreDoc,
  withTimeout,
  type FirestoreCollectionName,
} from './dualDbConfig.ts';
import {
  countDocuments,
  getDocumentById,
  isSupabaseConfigured,
  markDeletedTombstone,
  queryAllRowsForReconcile,
  upsertBatch,
  upsertDocument,
} from './supabaseClient.ts';

export type SyncAction = 'upsert' | 'delete';

export interface OutboxEntry {
  key: string; // `${collection}:${docId}`
  collection: FirestoreCollectionName;
  docId: string;
  action: SyncAction;
  data?: Record<string, unknown>;
  attempts: number;
  nextAttemptAt: number;
  lastError?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CollectionSyncStats {
  collection: FirestoreCollectionName;
  supabaseTable: string;
  label: string;
  isPublicRead: boolean;
  lastSyncAt: string | null;
  syncedCount: number;
  failedCount: number;
  deletedCount: number;
  queuedCount: number;
  supabaseDocCount: number | null;
  supabaseTombstoneCount: number | null;
  lastError: string | null;
  status: 'idle' | 'synced' | 'queued' | 'error' | 'not_configured';
}

export interface ReconcileReport {
  collection: FirestoreCollectionName;
  supabaseTable: string;
  checkedAt: string;
  firestoreScanned: number;
  supabaseActiveCount: number;
  supabaseTombstoneCount: number;
  missingInSupabase: string[];
  extraInSupabase: string[];
  outdatedInSupabase: string[];
  abortedQuota: boolean;
  error?: string;
}

export interface InitialBackupCollectionResult {
  collection: FirestoreCollectionName;
  supabaseTable: string;
  copiedCount: number;
  skippedCount: number;
  failedCount: number;
  hasMore: boolean;
  nextCursor: string | null;
  error?: string;
  abortedQuota: boolean;
}

export interface InitialBackupReport {
  startedAt: string;
  finishedAt: string;
  dryRun: boolean;
  batchSize: number;
  totalCopied: number;
  totalFailed: number;
  abortedDueToQuota: boolean;
  results: InitialBackupCollectionResult[];
  resumeState: Partial<Record<FirestoreCollectionName, string>>;
}

interface PersistedState {
  outbox: OutboxEntry[];
  collectionStats: Partial<
    Record<
      FirestoreCollectionName,
      {
        lastSyncAt: string | null;
        syncedCount: number;
        failedCount: number;
        deletedCount: number;
        lastError: string | null;
      }
    >
  >;
  lastGlobalSyncAt: string | null;
}

const MAX_ATTEMPTS = 6;
const BASE_RETRY_MS = 2_000;
const OUTBOX_FILE = path.resolve(process.cwd(), '.dual-db-outbox.json');

const outboxMap = new Map<string, OutboxEntry>();
const collectionStatsMap = new Map<
  FirestoreCollectionName,
  {
    lastSyncAt: string | null;
    syncedCount: number;
    failedCount: number;
    deletedCount: number;
    lastError: string | null;
  }
>();
let lastGlobalSyncAt: string | null = null;
let flushTimer: NodeJS.Timeout | null = null;
let isFlushing = false;
let stateLoaded = false;

function ensureStats(collection: FirestoreCollectionName) {
  let stats = collectionStatsMap.get(collection);
  if (!stats) {
    stats = {
      lastSyncAt: null,
      syncedCount: 0,
      failedCount: 0,
      deletedCount: 0,
      lastError: null,
    };
    collectionStatsMap.set(collection, stats);
  }
  return stats;
}

function loadStateFromDiskOnce(): void {
  if (stateLoaded) return;
  stateLoaded = true;
  if (process.env.VERCEL || process.env.NODE_ENV === 'test') return;
  try {
    if (!fs.existsSync(OUTBOX_FILE)) return;
    const raw = fs.readFileSync(OUTBOX_FILE, 'utf8');
    const parsed = JSON.parse(raw) as PersistedState;
    if (Array.isArray(parsed.outbox)) {
      for (const entry of parsed.outbox) {
        if (entry?.key && entry.collection && entry.docId) {
          outboxMap.set(entry.key, entry);
        }
      }
    }
    if (parsed.collectionStats) {
      for (const [col, stats] of Object.entries(parsed.collectionStats)) {
        if (stats) {
          collectionStatsMap.set(col as FirestoreCollectionName, stats);
        }
      }
    }
    if (parsed.lastGlobalSyncAt) {
      lastGlobalSyncAt = parsed.lastGlobalSyncAt;
    }
  } catch {
    // Non-fatal: start with clean in-memory state
  }
}

function persistStateToDiskBestEffort(): void {
  if (process.env.VERCEL || process.env.NODE_ENV === 'test') return;
  try {
    const payload: PersistedState = {
      outbox: Array.from(outboxMap.values()),
      collectionStats: Object.fromEntries(collectionStatsMap.entries()),
      lastGlobalSyncAt,
    };
    fs.writeFileSync(OUTBOX_FILE, JSON.stringify(payload, null, 2), 'utf8');
  } catch {
    // Read-only filesystem (serverless) — state remains in memory / Supabase sync metadata
  }
}

async function persistSyncMetadataToSupabaseBestEffort(): Promise<void> {
  if (!isSupabaseConfigured()) return;
  try {
    const summary: Record<string, unknown> = {
      id: RESERVED_SYNC_STATE_ID,
      lastGlobalSyncAt,
      pendingQueueCount: outboxMap.size,
      updatedAt: new Date().toISOString(),
      collections: Object.fromEntries(collectionStatsMap.entries()),
      // Keep compact snapshot of pending IDs so state is inspectable after cold restart
      pendingKeys: Array.from(outboxMap.values())
        .slice(0, 100)
        .map((e) => ({
          collection: e.collection,
          docId: e.docId,
          action: e.action,
          attempts: e.attempts,
          lastError: e.lastError || null,
        })),
    };
    await upsertDocument('site_settings', RESERVED_SYNC_STATE_ID, summary);
  } catch {
    // Never throw from metadata checkpoint
  }
}

function computeNextBackoffMs(attempts: number): number {
  const exp = Math.min(attempts, 8);
  return Math.min(BASE_RETRY_MS * Math.pow(2, exp), 15 * 60_000);
}

function scheduleBackgroundFlush(): void {
  if (flushTimer || process.env.NODE_ENV === 'test') return;
  flushTimer = setTimeout(() => {
    flushTimer = null;
    void flushRetryQueue().catch(() => undefined);
  }, 500);
  if (typeof flushTimer.unref === 'function') {
    flushTimer.unref();
  }
}

export function __resetSyncStateForTests(): void {
  outboxMap.clear();
  collectionStatsMap.clear();
  lastGlobalSyncAt = null;
  stateLoaded = true;
  if (flushTimer) {
    clearTimeout(flushTimer);
    flushTimer = null;
  }
  isFlushing = false;
}

export function enqueueSyncUpsert(
  collection: FirestoreCollectionName,
  docId: string,
  data?: Record<string, unknown>
): OutboxEntry {
  loadStateFromDiskOnce();
  const key = `${collection}:${docId}`;
  const nowIso = new Date().toISOString();
  const existing = outboxMap.get(key);
  const entry: OutboxEntry = {
    key,
    collection,
    docId,
    action: 'upsert',
    data: data ? serializeFirestoreDoc(docId, data) : undefined,
    attempts: 0,
    nextAttemptAt: Date.now(),
    createdAt: existing?.createdAt || nowIso,
    updatedAt: nowIso,
  };
  outboxMap.set(key, entry);
  persistStateToDiskBestEffort();
  scheduleBackgroundFlush();
  return entry;
}

export function enqueueSyncDelete(
  collection: FirestoreCollectionName,
  docId: string
): OutboxEntry {
  loadStateFromDiskOnce();
  const key = `${collection}:${docId}`;
  const nowIso = new Date().toISOString();
  const existing = outboxMap.get(key);
  const entry: OutboxEntry = {
    key,
    collection,
    docId,
    action: 'delete',
    attempts: 0,
    nextAttemptAt: Date.now(),
    createdAt: existing?.createdAt || nowIso,
    updatedAt: nowIso,
  };
  outboxMap.set(key, entry);
  persistStateToDiskBestEffort();
  scheduleBackgroundFlush();
  return entry;
}

export async function syncSingleDocumentNow(
  collection: FirestoreCollectionName,
  docId: string,
  preloadedData?: Record<string, unknown>
): Promise<{ ok: boolean; queued: boolean; error?: string }> {
  loadStateFromDiskOnce();
  const stats = ensureStats(collection);
  const table = getSupabaseTableName(collection);

  if (!isSupabaseConfigured()) {
    enqueueSyncUpsert(collection, docId, preloadedData);
    stats.lastError = 'Supabase belum dikonfigurasi.';
    return { ok: false, queued: true, error: stats.lastError };
  }

  try {
    let payload = preloadedData;
    if (!payload) {
      const db = getAdminFirestore();
      const snap = await withTimeout(
        db.collection(collection).doc(docId).get(),
        5_000,
        `firestore_sync_read:${collection}/${docId}`
      );
      if (!snap.exists) {
        await markDeletedTombstone(table, docId);
        const nowIso = new Date().toISOString();
        stats.deletedCount += 1;
        stats.lastSyncAt = nowIso;
        stats.lastError = null;
        lastGlobalSyncAt = nowIso;
        outboxMap.delete(`${collection}:${docId}`);
        persistStateToDiskBestEffort();
        return { ok: true, queued: false };
      }
      payload = serializeFirestoreDoc(docId, (snap.data() || {}) as Record<string, unknown>);
    } else {
      payload = serializeFirestoreDoc(docId, payload);
    }

    await upsertDocument(table, docId, payload);
    const nowIso = new Date().toISOString();
    stats.syncedCount += 1;
    stats.lastSyncAt = nowIso;
    stats.lastError = null;
    lastGlobalSyncAt = nowIso;
    outboxMap.delete(`${collection}:${docId}`);
    persistStateToDiskBestEffort();

    logDualDbEvent({
      level: 'info',
      event: 'sync_upsert_ok',
      collection,
      source: 'firestore->supabase',
      detail: `${docId} berhasil disinkronkan`,
    });
    return { ok: true, queued: false };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Gagal sinkronisasi ke Supabase.';
    stats.failedCount += 1;
    stats.lastError = message;
    enqueueSyncUpsert(collection, docId, preloadedData);
    logDualDbEvent({
      level: 'warn',
      event: 'sync_upsert_queued',
      collection,
      source: 'firestore->supabase',
      detail: `${docId}: ${message}`,
    });
    return { ok: false, queued: true, error: message };
  }
}

export async function deleteSingleDocumentWithTombstone(
  collection: FirestoreCollectionName,
  docId: string
): Promise<{ ok: boolean; queued: boolean; error?: string }> {
  loadStateFromDiskOnce();
  const stats = ensureStats(collection);
  const table = getSupabaseTableName(collection);

  if (!isSupabaseConfigured()) {
    enqueueSyncDelete(collection, docId);
    stats.lastError = 'Supabase belum dikonfigurasi.';
    return { ok: false, queued: true, error: stats.lastError };
  }

  try {
    await markDeletedTombstone(table, docId);
    const nowIso = new Date().toISOString();
    stats.deletedCount += 1;
    stats.lastSyncAt = nowIso;
    stats.lastError = null;
    lastGlobalSyncAt = nowIso;
    outboxMap.delete(`${collection}:${docId}`);
    persistStateToDiskBestEffort();

    logDualDbEvent({
      level: 'info',
      event: 'sync_delete_tombstone_ok',
      collection,
      source: 'firestore->supabase',
      detail: `Tombstone dibuat untuk ${docId}`,
    });
    return { ok: true, queued: false };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Gagal menandai tombstone di Supabase.';
    stats.failedCount += 1;
    stats.lastError = message;
    enqueueSyncDelete(collection, docId);
    logDualDbEvent({
      level: 'warn',
      event: 'sync_delete_queued',
      collection,
      source: 'firestore->supabase',
      detail: `${docId}: ${message}`,
    });
    return { ok: false, queued: true, error: message };
  }
}

export async function flushRetryQueue(options?: {
  force?: boolean;
  maxItems?: number;
}): Promise<{
  processed: number;
  succeeded: number;
  failed: number;
  remaining: number;
}> {
  loadStateFromDiskOnce();
  if (isFlushing) {
    return { processed: 0, succeeded: 0, failed: 0, remaining: outboxMap.size };
  }
  if (!isSupabaseConfigured()) {
    return { processed: 0, succeeded: 0, failed: 0, remaining: outboxMap.size };
  }

  isFlushing = true;
  let processed = 0;
  let succeeded = 0;
  let failed = 0;
  const maxItems = Math.max(1, Math.min(options?.maxItems ?? 50, 200));
  const now = Date.now();

  try {
    const entries = Array.from(outboxMap.values())
      .filter((entry) => options?.force || entry.nextAttemptAt <= now)
      .slice(0, maxItems);

    for (const entry of entries) {
      processed += 1;
      const stats = ensureStats(entry.collection);
      const table = getSupabaseTableName(entry.collection);

      try {
        if (entry.action === 'delete') {
          await markDeletedTombstone(table, entry.docId);
          stats.deletedCount += 1;
        } else {
          let payload = entry.data;
          if (!payload) {
            const db = getAdminFirestore();
            const snap = await withTimeout(
              db.collection(entry.collection).doc(entry.docId).get(),
              5_000,
              `flush_read:${entry.collection}/${entry.docId}`
            );
            if (!snap.exists) {
              await markDeletedTombstone(table, entry.docId);
              stats.deletedCount += 1;
            } else {
              payload = serializeFirestoreDoc(
                entry.docId,
                (snap.data() || {}) as Record<string, unknown>
              );
              await upsertDocument(table, entry.docId, payload);
              stats.syncedCount += 1;
            }
          } else {
            await upsertDocument(table, entry.docId, payload);
            stats.syncedCount += 1;
          }
        }

        const nowIso = new Date().toISOString();
        stats.lastSyncAt = nowIso;
        stats.lastError = null;
        lastGlobalSyncAt = nowIso;
        outboxMap.delete(entry.key);
        succeeded += 1;
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Retry sync gagal.';
        const nextAttempts = entry.attempts + 1;
        stats.failedCount += 1;
        stats.lastError = message;
        failed += 1;

        if (nextAttempts >= MAX_ATTEMPTS && !options?.force) {
          entry.attempts = nextAttempts;
          entry.lastError = `${message} (mencapai batas retry otomatis — tunggu flush manual)`;
          entry.nextAttemptAt = Date.now() + 60 * 60_000;
          entry.updatedAt = new Date().toISOString();
        } else {
          entry.attempts = nextAttempts;
          entry.lastError = message;
          entry.nextAttemptAt = Date.now() + computeNextBackoffMs(nextAttempts);
          entry.updatedAt = new Date().toISOString();
        }
        outboxMap.set(entry.key, entry);
      }
    }

    persistStateToDiskBestEffort();
    if (processed > 0) {
      await persistSyncMetadataToSupabaseBestEffort();
    }
  } finally {
    isFlushing = false;
  }

  return {
    processed,
    succeeded,
    failed,
    remaining: outboxMap.size,
  };
}

export async function resyncCollectionFromFirestore(
  collection: FirestoreCollectionName,
  options?: { limit?: number }
): Promise<{
  collection: FirestoreCollectionName;
  synced: number;
  failed: number;
  abortedQuota: boolean;
  error?: string;
}> {
  loadStateFromDiskOnce();
  if (!isSupabaseConfigured()) {
    return {
      collection,
      synced: 0,
      failed: 0,
      abortedQuota: false,
      error: 'Supabase belum dikonfigurasi.',
    };
  }
  const limit = Math.max(1, Math.min(options?.limit ?? 100, 500));
  const table = getSupabaseTableName(collection);
  const stats = ensureStats(collection);

  try {
    const db = getAdminFirestore();
    const snap = await withTimeout(
      db.collection(collection).limit(limit).get(),
      10_000,
      `resync:${collection}`
    );

    const rows = snap.docs
      .filter((d) => d.id !== RESERVED_SYNC_STATE_ID)
      .map((d) => ({
        firestore_id: d.id,
        data: serializeFirestoreDoc(d.id, (d.data() || {}) as Record<string, unknown>),
      }));

    if (rows.length > 0) {
      await upsertBatch(table, rows);
    }

    const nowIso = new Date().toISOString();
    stats.syncedCount += rows.length;
    stats.lastSyncAt = nowIso;
    stats.lastError = null;
    lastGlobalSyncAt = nowIso;
    persistStateToDiskBestEffort();
    await persistSyncMetadataToSupabaseBestEffort();

    logDualDbEvent({
      level: 'info',
      event: 'resync_collection_ok',
      collection,
      count: rows.length,
    });
    return { collection, synced: rows.length, failed: 0, abortedQuota: false };
  } catch (err) {
    const classified = classifyFallbackError(err);
    const message = err instanceof Error ? err.message : 'Gagal re-sync koleksi.';
    stats.failedCount += 1;
    stats.lastError = message;
    persistStateToDiskBestEffort();

    logDualDbEvent({
      level: 'error',
      event: 'resync_collection_failed',
      collection,
      reason: classified.reason,
      detail: message,
    });

    return {
      collection,
      synced: 0,
      failed: 1,
      abortedQuota: classified.reason === 'RESOURCE_EXHAUSTED',
      error: message,
    };
  }
}

export async function reconcileCollection(
  collection: FirestoreCollectionName,
  options?: { limit?: number }
): Promise<ReconcileReport> {
  loadStateFromDiskOnce();
  const table = getSupabaseTableName(collection);
  const checkedAt = new Date().toISOString();
  const limit = Math.max(1, Math.min(options?.limit ?? 200, 500));

  if (!isSupabaseConfigured()) {
    return {
      collection,
      supabaseTable: table,
      checkedAt,
      firestoreScanned: 0,
      supabaseActiveCount: 0,
      supabaseTombstoneCount: 0,
      missingInSupabase: [],
      extraInSupabase: [],
      outdatedInSupabase: [],
      abortedQuota: false,
      error: 'Supabase belum dikonfigurasi.',
    };
  }

  try {
    const db = getAdminFirestore();
    const [fsSnap, sbRows] = await Promise.all([
      withTimeout(db.collection(collection).limit(limit).get(), 10_000, `reconcile:${collection}`),
      queryAllRowsForReconcile(table, limit * 2),
    ]);

    const sbActiveMap = new Map<string, { data: Record<string, unknown>; updatedAt?: string }>();
    let tombstoneCount = 0;
    for (const row of sbRows) {
      if (row.data && row.data._deleted === true) {
        tombstoneCount += 1;
      } else {
        sbActiveMap.set(row.firestore_id, { data: row.data || {}, updatedAt: row.updated_at });
      }
    }

    const fsIds = new Set<string>();
    const missingInSupabase: string[] = [];
    const outdatedInSupabase: string[] = [];

    for (const doc of fsSnap.docs) {
      if (doc.id === RESERVED_SYNC_STATE_ID) continue;
      fsIds.add(doc.id);
      const sbEntry = sbActiveMap.get(doc.id);
      if (!sbEntry) {
        missingInSupabase.push(doc.id);
        continue;
      }
      const fsData = serializeFirestoreDoc(doc.id, (doc.data() || {}) as Record<string, unknown>);
      const fsUpdated = typeof fsData.updatedAt === 'string' ? fsData.updatedAt : '';
      const sbUpdated = typeof sbEntry.data.updatedAt === 'string' ? sbEntry.data.updatedAt : '';
      if (fsUpdated && sbUpdated && fsUpdated > sbUpdated) {
        outdatedInSupabase.push(doc.id);
      }
    }

    const extraInSupabase: string[] = [];
    if (fsSnap.docs.length < limit) {
      for (const sbId of sbActiveMap.keys()) {
        if (!fsIds.has(sbId)) {
          extraInSupabase.push(sbId);
        }
      }
    }

    return {
      collection,
      supabaseTable: table,
      checkedAt,
      firestoreScanned: fsIds.size,
      supabaseActiveCount: sbActiveMap.size,
      supabaseTombstoneCount: tombstoneCount,
      missingInSupabase: missingInSupabase.slice(0, 100),
      extraInSupabase: extraInSupabase.slice(0, 100),
      outdatedInSupabase: outdatedInSupabase.slice(0, 100),
      abortedQuota: false,
    };
  } catch (err) {
    const classified = classifyFallbackError(err);
    return {
      collection,
      supabaseTable: table,
      checkedAt,
      firestoreScanned: 0,
      supabaseActiveCount: 0,
      supabaseTombstoneCount: 0,
      missingInSupabase: [],
      extraInSupabase: [],
      outdatedInSupabase: [],
      abortedQuota: classified.reason === 'RESOURCE_EXHAUSTED',
      error: err instanceof Error ? err.message : 'Rekonsiliasi gagal.',
    };
  }
}

export async function runInitialBackup(options?: {
  collections?: FirestoreCollectionName[];
  batchSize?: number;
  resumeState?: Partial<Record<FirestoreCollectionName, string>>;
  dryRun?: boolean;
  maxBatchesPerCollection?: number;
}): Promise<InitialBackupReport> {
  loadStateFromDiskOnce();
  const startedAt = new Date().toISOString();
  const batchSize = Math.max(10, Math.min(options?.batchSize ?? 50, 100));
  const maxBatches = Math.max(1, Math.min(options?.maxBatchesPerCollection ?? 20, 50));
  const dryRun = Boolean(options?.dryRun);
  const targets = (options?.collections && options.collections.length > 0
    ? options.collections
    : [...ALL_FIRESTORE_COLLECTIONS]
  ).sort((a, b) => COLLECTION_META[a].priority - COLLECTION_META[b].priority);

  const resumeState: Partial<Record<FirestoreCollectionName, string>> = {
    ...(options?.resumeState || {}),
  };
  const results: InitialBackupCollectionResult[] = [];
  let totalCopied = 0;
  let totalFailed = 0;
  let abortedDueToQuota = false;

  if (!dryRun && !isSupabaseConfigured()) {
    return {
      startedAt,
      finishedAt: new Date().toISOString(),
      dryRun,
      batchSize,
      totalCopied: 0,
      totalFailed: targets.length,
      abortedDueToQuota: false,
      results: targets.map((collection) => ({
        collection,
        supabaseTable: getSupabaseTableName(collection),
        copiedCount: 0,
        skippedCount: 0,
        failedCount: 1,
        hasMore: true,
        nextCursor: resumeState[collection] || null,
        error: 'Supabase belum dikonfigurasi (SUPABASE_URL / SUPABASE_SECRET_KEY).',
        abortedQuota: false,
      })),
      resumeState,
    };
  }

  const db = getAdminFirestore();

  for (const collection of targets) {
    const table = getSupabaseTableName(collection);
    const stats = ensureStats(collection);

    if (abortedDueToQuota) {
      results.push({
        collection,
        supabaseTable: table,
        copiedCount: 0,
        skippedCount: 0,
        failedCount: 0,
        hasMore: true,
        nextCursor: resumeState[collection] || null,
        error: 'Dilewati sementara karena kuota Firestore RESOURCE_EXHAUSTED.',
        abortedQuota: true,
      });
      continue;
    }

    let cursor = resumeState[collection] || null;
    let copiedCount = 0;
    let skippedCount = 0;
    let failedCount = 0;
    let hasMore = false;
    let lastError: string | undefined;
    let collectionAbortedQuota = false;

    for (let batchIdx = 0; batchIdx < maxBatches; batchIdx += 1) {
      try {
        let q: FirebaseFirestore.Query = db
          .collection(collection)
          .orderBy(FieldPath.documentId())
          .limit(batchSize);
        if (cursor) {
          q = q.startAfter(cursor);
        }
        const snap = await withTimeout(q.get(), 10_000, `initial_backup:${collection}`);
        if (snap.empty) {
          hasMore = false;
          delete resumeState[collection];
          break;
        }

        const rows = snap.docs
          .filter((doc) => doc.id !== RESERVED_SYNC_STATE_ID)
          .map((doc) => ({
            firestore_id: doc.id,
            data: serializeFirestoreDoc(doc.id, (doc.data() || {}) as Record<string, unknown>),
          }));

        skippedCount += snap.docs.length - rows.length;

        if (!dryRun && rows.length > 0) {
          await upsertBatch(table, rows);
        }

        copiedCount += rows.length;
        totalCopied += rows.length;
        cursor = snap.docs[snap.docs.length - 1].id;

        if (snap.docs.length < batchSize) {
          hasMore = false;
          delete resumeState[collection];
          break;
        }

        hasMore = true;
        resumeState[collection] = cursor;
      } catch (err) {
        const classified = classifyFallbackError(err);
        lastError = err instanceof Error ? err.message : 'Gagal membaca/menyalin batch.';
        failedCount += 1;
        totalFailed += 1;
        hasMore = true;
        if (cursor) {
          resumeState[collection] = cursor;
        }
        if (classified.reason === 'RESOURCE_EXHAUSTED') {
          collectionAbortedQuota = true;
          abortedDueToQuota = true;
        }
        stats.failedCount += 1;
        stats.lastError = lastError;
        break;
      }
    }

    if (!dryRun && copiedCount > 0) {
      const nowIso = new Date().toISOString();
      stats.syncedCount += copiedCount;
      stats.lastSyncAt = nowIso;
      if (!lastError) {
        stats.lastError = null;
      }
      lastGlobalSyncAt = nowIso;
    }

    results.push({
      collection,
      supabaseTable: table,
      copiedCount,
      skippedCount,
      failedCount,
      hasMore,
      nextCursor: hasMore ? cursor : null,
      ...(lastError ? { error: lastError } : {}),
      abortedQuota: collectionAbortedQuota,
    });
  }

  persistStateToDiskBestEffort();
  if (!dryRun) {
    await persistSyncMetadataToSupabaseBestEffort();
  }

  logDualDbEvent({
    level: abortedDueToQuota ? 'warn' : 'info',
    event: dryRun ? 'initial_backup_dry_run' : 'initial_backup_run',
    count: totalCopied,
    reason: abortedDueToQuota ? 'RESOURCE_EXHAUSTED' : undefined,
    detail: `Disalin: ${totalCopied}, Gagal: ${totalFailed}`,
  });

  return {
    startedAt,
    finishedAt: new Date().toISOString(),
    dryRun,
    batchSize,
    totalCopied,
    totalFailed,
    abortedDueToQuota,
    results,
    resumeState,
  };
}

export function getOutboxSummary(): {
  pendingCount: number;
  entries: Array<Omit<OutboxEntry, 'data'>>;
  lastGlobalSyncAt: string | null;
} {
  loadStateFromDiskOnce();
  const entries = Array.from(outboxMap.values()).map(({ data: _omit, ...rest }) => rest);
  return {
    pendingCount: outboxMap.size,
    entries,
    lastGlobalSyncAt,
  };
}

export async function getCollectionSyncStatuses(options?: {
  includeSupabaseCounts?: boolean;
}): Promise<CollectionSyncStats[]> {
  loadStateFromDiskOnce();
  const configured = isSupabaseConfigured();

  const queueCounts = new Map<FirestoreCollectionName, number>();
  for (const entry of outboxMap.values()) {
    queueCounts.set(entry.collection, (queueCounts.get(entry.collection) || 0) + 1);
  }

  const statuses: CollectionSyncStats[] = [];

  for (const collection of ALL_FIRESTORE_COLLECTIONS) {
    const meta = COLLECTION_META[collection];
    const stats = ensureStats(collection);
    const queuedCount = queueCounts.get(collection) || 0;

    let supabaseDocCount: number | null = null;
    let supabaseTombstoneCount: number | null = null;

    if (configured && options?.includeSupabaseCounts) {
      const [active, deleted] = await Promise.all([
        countDocuments(meta.supabaseTable, { onlyTombstones: false }),
        countDocuments(meta.supabaseTable, { onlyTombstones: true }),
      ]);
      supabaseDocCount = active >= 0 ? active : null;
      supabaseTombstoneCount = deleted >= 0 ? deleted : null;
    }

    let status: CollectionSyncStats['status'] = 'idle';
    if (!configured) {
      status = 'not_configured';
    } else if (queuedCount > 0) {
      status = 'queued';
    } else if (stats.lastError) {
      status = 'error';
    } else if (stats.lastSyncAt || (supabaseDocCount !== null && supabaseDocCount > 0)) {
      status = 'synced';
    }

    statuses.push({
      collection,
      supabaseTable: meta.supabaseTable,
      label: meta.label,
      isPublicRead: meta.isPublicRead,
      lastSyncAt: stats.lastSyncAt,
      syncedCount: stats.syncedCount,
      failedCount: stats.failedCount,
      deletedCount: stats.deletedCount,
      queuedCount,
      supabaseDocCount,
      supabaseTombstoneCount,
      lastError: stats.lastError,
      status,
    });
  }

  return statuses;
}

export async function getLastPersistedSyncMetadata(): Promise<Record<string, unknown> | null> {
  if (!isSupabaseConfigured()) return null;
  try {
    return await getDocumentById('site_settings', RESERVED_SYNC_STATE_ID, { includeDeleted: false });
  } catch {
    return null;
  }
}
