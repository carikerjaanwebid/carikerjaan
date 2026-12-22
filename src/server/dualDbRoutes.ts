import type { Express, Request, RequestHandler, Response } from 'express';
import {
  getAdminFirestore,
  isDecodedTokenOfficialAdmin,
  loadFirebaseAppletConfig,
  verifyFirebaseIdToken,
} from './firebaseAdmin.ts';
import {
  ALL_FIRESTORE_COLLECTIONS,
  COLLECTION_META,
  FIRESTORE_TO_SUPABASE_TABLE,
  RESERVED_SYNC_STATE_ID,
  classifyFallbackError,
  getRecentDualDbEvents,
  isKnownFirestoreCollection,
  isPublicCollection,
  logDualDbEvent,
  serializeFirestoreDoc,
  withTimeout,
  type FirestoreCollectionName,
} from './dualDbConfig.ts';
import {
  checkSupabaseHealth,
  getDocumentById,
  isSupabaseConfigured,
  queryCollection,
} from './supabaseClient.ts';
import {
  deleteSingleDocumentWithTombstone,
  enqueueSyncDelete,
  enqueueSyncUpsert,
  flushRetryQueue,
  getCollectionSyncStatuses,
  getLastPersistedSyncMetadata,
  getOutboxSummary,
  reconcileCollection,
  resyncCollectionFromFirestore,
  runInitialBackup,
  syncSingleDocumentNow,
} from './dualDbSync.ts';
import {
  getDualDbRuntimeStatus,
  readPublicCollection,
  readPublicDocById,
} from './centralDataAccess.ts';

type RateLimiterFactory = (maxRequests: number, windowMs: number) => RequestHandler;
type AdminAuthFn = (req: Request) => Promise<{ uid: string; email: string; idToken: string }>;

const SAFE_DOC_ID_RE = /^[a-zA-Z0-9_.:-]{1,256}$/;

async function checkFirebaseAdminHealth(): Promise<{
  reachable: boolean;
  latencyMs: number | null;
  projectId: string;
  databaseId: string;
  checkedAt: string;
  error?: string;
}> {
  const checkedAt = new Date().toISOString();
  let projectId = process.env.FIREBASE_PROJECT_ID || '';
  let databaseId = process.env.FIREBASE_DATABASE_ID || '(default)';
  try {
    const cfg = loadFirebaseAppletConfig();
    projectId = projectId || cfg.projectId;
    databaseId = cfg.firestoreDatabaseId || databaseId;
  } catch {
    // Keep env values
  }

  const startedAt = Date.now();
  try {
    const db = getAdminFirestore();
    await withTimeout(
      db.collection('siteSettings').doc('general').get(),
      4_500,
      'firebase_health_check'
    );
    return {
      reachable: true,
      latencyMs: Date.now() - startedAt,
      projectId,
      databaseId,
      checkedAt,
    };
  } catch (err) {
    const classified = classifyFallbackError(err);
    return {
      reachable: false,
      latencyMs: Date.now() - startedAt,
      projectId,
      databaseId,
      checkedAt,
      error: `${classified.code}: ${classified.message}`,
    };
  }
}

function getHttpStatusForAuthError(err: unknown): number {
  if (err && typeof err === 'object' && 'status' in err) {
    const s = Number((err as { status?: unknown }).status);
    if (s === 401 || s === 403) return s;
  }
  return 401;
}

export function isAuthorizedOwnerForSync(
  collection: FirestoreCollectionName,
  docId: string,
  docData: Record<string, unknown> | null,
  callerUid: string,
  isAdmin: boolean
): boolean {
  if (isAdmin) return true;
  if (collection === 'users' || collection === 'jobSeekers' || collection === 'employers') {
    return docId === callerUid;
  }
  const meta = COLLECTION_META[collection];
  if (!meta.ownerField) return false;
  if (!docData) return false;
  const ownerVal = docData[meta.ownerField];
  return typeof ownerVal === 'string' && ownerVal === callerUid;
}

export function parseSafePublicFilters(
  collection: FirestoreCollectionName,
  query: Record<string, unknown>
): Array<{ field: string; value: string | boolean }> {
  const allowed = new Set(COLLECTION_META[collection].allowedPublicFilters || []);
  const filters: Array<{ field: string; value: string | boolean }> = [];
  for (const [key, raw] of Object.entries(query)) {
    if (!allowed.has(key)) continue;
    if (typeof raw !== 'string') continue;
    const trimmed = raw.trim();
    if (!trimmed || trimmed.length > 200) continue;
    if (trimmed === 'true') {
      filters.push({ field: key, value: true });
    } else if (trimmed === 'false') {
      filters.push({ field: key, value: false });
    } else {
      filters.push({ field: key, value: trimmed });
    }
    if (filters.length >= 4) break;
  }
  return filters;
}

export function registerDualDbRoutes(
  app: Express,
  createRateLimiter: RateLimiterFactory,
  authenticateOfficialAdminRequest: AdminAuthFn
): void {
  // ---------------------------------------------------------------------------
  // 1. PUBLIC READ FALLBACK API (strictly allowlisted public collections only)
  // ---------------------------------------------------------------------------
  app.get(
    '/api/data/public/:collection',
    createRateLimiter(120, 60_000),
    async (req: Request, res: Response) => {
      const rawCollection = String(req.params.collection || '').trim();
      if (!isPublicCollection(rawCollection)) {
        res.status(404).json({
          ok: false,
          error: 'Koleksi tidak tersedia untuk pembacaan publik.',
        });
        return;
      }

      const preferSource = req.query.source === 'supabase' ? 'supabase' : 'auto';
      const rawLimit = Number(req.query.limit || 100);
      const limitCount = Number.isFinite(rawLimit)
        ? Math.max(1, Math.min(Math.floor(rawLimit), 500))
        : 100;
      const extraFilters = parseSafePublicFilters(
        rawCollection,
        req.query as Record<string, unknown>
      );

      // When client browser already encountered a fallback-eligible Firestore error,
      // allow direct read from server-side Supabase backup without re-spending Firestore quota!
      if (preferSource === 'supabase') {
        if (!isSupabaseConfigured()) {
          res.status(503).json({
            ok: false,
            source: 'unavailable',
            fallbackUsed: false,
            error: 'Database cadangan Supabase belum dikonfigurasi.',
          });
          return;
        }
        try {
          const table = FIRESTORE_TO_SUPABASE_TABLE[rawCollection];
          const meta = COLLECTION_META[rawCollection];
          let items: Array<Record<string, unknown>>;
          if (rawCollection === 'siteSettings') {
            const doc = await getDocumentById(table, 'general');
            items = doc ? [doc] : [];
          } else {
            const filters = [
              ...(meta.defaultFilter ? [meta.defaultFilter] : []),
              ...extraFilters,
            ];
            items = await queryCollection(table, { filters, limit: limitCount });
          }
          logDualDbEvent({
            level: 'info',
            event: 'client_fallback_read_supabase',
            collection: rawCollection,
            source: 'supabase_fallback',
            count: items.length,
          });
          res.setHeader('Cache-Control', 'public, max-age=15, s-maxage=30');
          res.json({
            ok: true,
            items,
            source: 'supabase_fallback',
            fallbackUsed: true,
          });
        } catch (err) {
          res.status(503).json({
            ok: false,
            source: 'unavailable',
            fallbackUsed: false,
            error:
              err instanceof Error
                ? err.message
                : 'Gagal membaca database cadangan Supabase.',
          });
        }
        return;
      }

      const result = await readPublicCollection(rawCollection, extraFilters, limitCount);
      if (!result.ok) {
        res.status(result.fallbackReason === 'NON_FALLBACK' ? 403 : 503).json({
          ok: false,
          items: [],
          source: result.source,
          fallbackUsed: result.fallbackUsed,
          fallbackReason: result.fallbackReason,
          error: result.error || 'Gagal mengambil data.',
        });
        return;
      }
      res.setHeader('Cache-Control', 'public, max-age=15, s-maxage=30');
      res.json({
        ok: true,
        items: result.items,
        source: result.source,
        fallbackUsed: result.fallbackUsed,
        ...(result.fallbackReason ? { fallbackReason: result.fallbackReason } : {}),
      });
    }
  );

  app.get(
    '/api/data/public/:collection/:docId',
    createRateLimiter(150, 60_000),
    async (req: Request, res: Response) => {
      const rawCollection = String(req.params.collection || '').trim();
      const docId = String(req.params.docId || '').trim();
      if (!isPublicCollection(rawCollection) || !SAFE_DOC_ID_RE.test(docId) || docId === RESERVED_SYNC_STATE_ID) {
        res.status(404).json({
          ok: false,
          error: 'Dokumen tidak ditemukan atau tidak tersedia.',
        });
        return;
      }

      const preferSource = req.query.source === 'supabase' ? 'supabase' : 'auto';
      if (preferSource === 'supabase') {
        if (!isSupabaseConfigured()) {
          res.status(503).json({
            ok: false,
            source: 'unavailable',
            error: 'Database cadangan Supabase belum dikonfigurasi.',
          });
          return;
        }
        try {
          const table = FIRESTORE_TO_SUPABASE_TABLE[rawCollection];
          const meta = COLLECTION_META[rawCollection];
          const doc = await getDocumentById(table, docId);
          const passesFilter =
            !doc || !meta.defaultFilter || doc[meta.defaultFilter.field] === meta.defaultFilter.value;
          if (!doc || !passesFilter) {
            res.status(404).json({ ok: false, item: null, source: 'supabase_fallback' });
            return;
          }
          res.setHeader('Cache-Control', 'public, max-age=15, s-maxage=30');
          res.json({ ok: true, item: doc, source: 'supabase_fallback', fallbackUsed: true });
        } catch (err) {
          res.status(503).json({
            ok: false,
            source: 'unavailable',
            error: err instanceof Error ? err.message : 'Gagal membaca backup Supabase.',
          });
        }
        return;
      }

      const result = await readPublicDocById(rawCollection, docId);
      if (!result.ok) {
        res.status(503).json({
          ok: false,
          item: null,
          source: result.source,
          error: result.error || 'Gagal memuat dokumen.',
        });
        return;
      }
      if (result.items.length === 0) {
        res.status(404).json({ ok: false, item: null, source: result.source });
        return;
      }
      res.setHeader('Cache-Control', 'public, max-age=15, s-maxage=30');
      res.json({
        ok: true,
        item: result.items[0],
        source: result.source,
        fallbackUsed: result.fallbackUsed,
      });
    }
  );

  // ---------------------------------------------------------------------------
  // 2. AUTHENTICATED WRITE-SYNC HOOK (re-reads authoritative doc from Firestore)
  // ---------------------------------------------------------------------------
  app.post(
    '/api/sync/notify',
    createRateLimiter(90, 60_000),
    async (req: Request, res: Response) => {
      let decoded;
      try {
        decoded = await verifyFirebaseIdToken(req.headers.authorization);
      } catch (err) {
        res.status(401).json({
          ok: false,
          error: err instanceof Error ? err.message : 'Autentikasi gagal.',
        });
        return;
      }

      const body = (req.body || {}) as {
        collection?: unknown;
        docId?: unknown;
        action?: unknown;
      };
      const collection = typeof body.collection === 'string' ? body.collection.trim() : '';
      const docId = typeof body.docId === 'string' ? body.docId.trim() : '';
      const action = body.action === 'delete' ? 'delete' : body.action === 'upsert' ? 'upsert' : '';

      if (!isKnownFirestoreCollection(collection)) {
        res.status(400).json({ ok: false, error: 'Nama koleksi tidak dikenali.' });
        return;
      }
      if (!SAFE_DOC_ID_RE.test(docId) || docId === RESERVED_SYNC_STATE_ID) {
        res.status(400).json({ ok: false, error: 'ID dokumen tidak valid.' });
        return;
      }
      if (!action) {
        res.status(400).json({ ok: false, error: 'Aksi sinkronisasi harus upsert atau delete.' });
        return;
      }

      const isAdmin = isDecodedTokenOfficialAdmin(decoded);

      try {
        const db = getAdminFirestore();
        const snap = await withTimeout(
          db.collection(collection).doc(docId).get(),
          5_000,
          `sync_notify_verify:${collection}/${docId}`
        );

        if (action === 'delete') {
          if (snap.exists) {
            // Never write a tombstone for a document that still exists in Firestore
            res.status(409).json({
              ok: false,
              error: 'Dokumen masih ada di Firestore; tombstone dibatalkan.',
            });
            return;
          }
          if (!isAdmin && !isAuthorizedOwnerForSync(collection, docId, null, decoded.uid, false)) {
            // For non-admin deletes of owned sub-records (savedJobs, jobViews, jobs),
            // queue tombstone only if Supabase copy belongs to caller
            if (isSupabaseConfigured()) {
              const existingBackup = await getDocumentById(
                FIRESTORE_TO_SUPABASE_TABLE[collection],
                docId
              );
              if (!isAuthorizedOwnerForSync(collection, docId, existingBackup, decoded.uid, false)) {
                res.status(403).json({
                  ok: false,
                  error: 'Anda tidak memiliki izin menyinkronkan penghapusan dokumen ini.',
                });
                return;
              }
            } else {
              enqueueSyncDelete(collection, docId);
              res.json({ ok: true, queued: true, tombstone: true });
              return;
            }
          }
          const delResult = await deleteSingleDocumentWithTombstone(collection, docId);
          res.json({ ...delResult, ok: true, tombstone: true });
          return;
        }

        if (!snap.exists) {
          res.status(404).json({
            ok: false,
            error: 'Dokumen tidak ditemukan di Firestore.',
          });
          return;
        }

        const authoritativeData = serializeFirestoreDoc(
          docId,
          (snap.data() || {}) as Record<string, unknown>
        );
        if (
          !isAuthorizedOwnerForSync(collection, docId, authoritativeData, decoded.uid, isAdmin)
        ) {
          res.status(403).json({
            ok: false,
            error: 'Anda tidak memiliki izin menyinkronkan dokumen ini.',
          });
          return;
        }

        const syncRes = await syncSingleDocumentNow(collection, docId, authoritativeData);
        res.json({ ...syncRes, ok: true });
      } catch (err) {
        const classified = classifyFallbackError(err);
        if (classified.shouldFallback) {
          if (action === 'delete') {
            enqueueSyncDelete(collection, docId);
          } else {
            enqueueSyncUpsert(collection, docId);
          }
          res.json({ ok: true, queued: true, note: 'Firestore sibuk; sync masuk antrean retry.' });
          return;
        }
        res.status(500).json({
          ok: false,
          error: err instanceof Error ? err.message : 'Gagal memproses notifikasi sinkronisasi.',
        });
      }
    }
  );

  // ---------------------------------------------------------------------------
  // 3. ADMIN MONITORING & CONTROL API (official verified admin only)
  // ---------------------------------------------------------------------------
  app.get(
    '/api/admin/database/status',
    createRateLimiter(40, 60_000),
    async (req: Request, res: Response) => {
      try {
        await authenticateOfficialAdminRequest(req);
      } catch (err) {
        res.status(getHttpStatusForAuthError(err)).json({
          ok: false,
          error: err instanceof Error ? err.message : 'Autentikasi admin gagal.',
        });
        return;
      }

      const includeCounts = req.query.counts === '1' || req.query.counts === 'true';
      const [firebase, supabase, collections, persistedMeta] = await Promise.all([
        checkFirebaseAdminHealth(),
        checkSupabaseHealth(),
        getCollectionSyncStatuses({ includeSupabaseCounts: includeCounts }),
        getLastPersistedSyncMetadata(),
      ]);

      const runtime = getDualDbRuntimeStatus();
      const outbox = getOutboxSummary();

      const totals = collections.reduce(
        (acc, col) => {
          acc.syncedCount += col.syncedCount;
          acc.failedCount += col.failedCount;
          acc.deletedCount += col.deletedCount;
          acc.queuedCount += col.queuedCount;
          if (typeof col.supabaseDocCount === 'number' && col.supabaseDocCount >= 0) {
            acc.supabaseTotalDocs += col.supabaseDocCount;
          }
          return acc;
        },
        { syncedCount: 0, failedCount: 0, deletedCount: 0, queuedCount: 0, supabaseTotalDocs: 0 }
      );

      res.json({
        ok: true,
        checkedAt: new Date().toISOString(),
        firebase,
        supabase,
        runtime,
        totals,
        outbox,
        persistedMeta,
        collections,
        recentEvents: getRecentDualDbEvents(30),
        tableMappingCount: ALL_FIRESTORE_COLLECTIONS.length,
      });
    }
  );

  app.post(
    '/api/admin/database/flush-queue',
    createRateLimiter(15, 60_000),
    async (req: Request, res: Response) => {
      try {
        await authenticateOfficialAdminRequest(req);
      } catch (err) {
        res.status(getHttpStatusForAuthError(err)).json({
          ok: false,
          error: err instanceof Error ? err.message : 'Autentikasi admin gagal.',
        });
        return;
      }

      const result = await flushRetryQueue({ force: true, maxItems: 100 });
      res.json({ ok: true, ...result });
    }
  );

  app.post(
    '/api/admin/database/resync-collection',
    createRateLimiter(20, 60_000),
    async (req: Request, res: Response) => {
      try {
        await authenticateOfficialAdminRequest(req);
      } catch (err) {
        res.status(getHttpStatusForAuthError(err)).json({
          ok: false,
          error: err instanceof Error ? err.message : 'Autentikasi admin gagal.',
        });
        return;
      }

      const rawCollection = String(req.body?.collection || '').trim();
      if (!isKnownFirestoreCollection(rawCollection)) {
        res.status(400).json({ ok: false, error: 'Nama koleksi tidak valid.' });
        return;
      }
      const rawLimit = Number(req.body?.limit || 100);
      const limit = Number.isFinite(rawLimit) ? Math.max(1, Math.min(rawLimit, 500)) : 100;

      const report = await resyncCollectionFromFirestore(rawCollection, { limit });
      res.json({ ok: !report.error, ...report });
    }
  );

  app.post(
    '/api/admin/database/reconcile',
    createRateLimiter(15, 60_000),
    async (req: Request, res: Response) => {
      try {
        await authenticateOfficialAdminRequest(req);
      } catch (err) {
        res.status(getHttpStatusForAuthError(err)).json({
          ok: false,
          error: err instanceof Error ? err.message : 'Autentikasi admin gagal.',
        });
        return;
      }

      const rawCollection = String(req.body?.collection || '').trim();
      if (!isKnownFirestoreCollection(rawCollection)) {
        res.status(400).json({ ok: false, error: 'Nama koleksi tidak valid.' });
        return;
      }
      const rawLimit = Number(req.body?.limit || 150);
      const limit = Number.isFinite(rawLimit) ? Math.max(1, Math.min(rawLimit, 500)) : 150;

      const report = await reconcileCollection(rawCollection, { limit });
      res.json({ ok: !report.error, ...report });
    }
  );

  app.post(
    '/api/admin/database/initial-backup',
    createRateLimiter(6, 60_000),
    async (req: Request, res: Response) => {
      try {
        await authenticateOfficialAdminRequest(req);
      } catch (err) {
        res.status(getHttpStatusForAuthError(err)).json({
          ok: false,
          error: err instanceof Error ? err.message : 'Autentikasi admin gagal.',
        });
        return;
      }

      const rawCollections = Array.isArray(req.body?.collections)
        ? req.body.collections
            .map((c: unknown) => String(c || '').trim())
            .filter((c: string): c is FirestoreCollectionName => isKnownFirestoreCollection(c))
        : undefined;
      const batchSize = Number(req.body?.batchSize || 50);
      const maxBatchesPerCollection = Number(req.body?.maxBatchesPerCollection || 5);
      const dryRun = Boolean(req.body?.dryRun);
      const resumeState =
        req.body?.resumeState && typeof req.body.resumeState === 'object'
          ? (req.body.resumeState as Partial<Record<FirestoreCollectionName, string>>)
          : undefined;

      const report = await runInitialBackup({
        collections: rawCollections,
        batchSize,
        maxBatchesPerCollection,
        dryRun,
        resumeState,
      });

      res.json({ ok: true, ...report });
    }
  );
}
