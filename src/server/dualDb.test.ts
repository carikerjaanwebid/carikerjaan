import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ALL_FIRESTORE_COLLECTIONS,
  COLLECTION_META,
  FIRESTORE_TO_SUPABASE_TABLE,
  RESERVED_SYNC_STATE_ID,
  SUPABASE_TABLE_TO_FIRESTORE,
  classifyFallbackError,
  isFallbackEligibleError,
  isPublicCollection,
  serializeFirestoreDoc,
} from './dualDbConfig.ts';
import {
  __setSupabaseConfigForTests,
  __setSupabaseFetchForTests,
  buildSupabaseHeaders,
  getDocumentById,
  markDeletedTombstone,
  queryCollection,
  upsertDocument,
} from './supabaseClient.ts';
import {
  __resetRuntimeStatusForTests,
  deletePrimaryThenTombstone,
  executeWithReadFallback,
  getDualDbRuntimeStatus,
  writePrimaryThenSync,
} from './centralDataAccess.ts';
import {
  __resetSyncStateForTests,
  enqueueSyncDelete,
  enqueueSyncUpsert,
  flushRetryQueue,
  getOutboxSummary,
  syncSingleDocumentNow,
} from './dualDbSync.ts';
import {
  isAuthorizedOwnerForSync,
  parseSafePublicFilters,
} from './dualDbRoutes.ts';
import { isClientFallbackEligibleError } from '../services/dualDbClient.ts';

const EXPECTED_23_TABLES = [
  'users',
  'job_seekers',
  'employers',
  'company_ids',
  'jobs',
  'categories',
  'saved_jobs',
  'job_views',
  'reports',
  'notifications',
  'articles',
  'announcements',
  'news_categories',
  'news',
  'ads',
  'admin_logs',
  'site_settings',
  'ai_settings',
  'carishop_categories',
  'carishop_products',
  'carishop_clicks',
  'priority_subscriptions',
  'priority_transactions',
];

test('all 23 Firestore collections map 1-to-1 to the 23 Supabase tables', () => {
  assert.equal(ALL_FIRESTORE_COLLECTIONS.length, 23);
  const mappedTables = ALL_FIRESTORE_COLLECTIONS.map((c) => FIRESTORE_TO_SUPABASE_TABLE[c]);
  assert.equal(new Set(mappedTables).size, 23, 'No duplicate table mappings');
  assert.deepEqual([...mappedTables].sort(), [...EXPECTED_23_TABLES].sort());
  for (const table of EXPECTED_23_TABLES) {
    assert.ok(SUPABASE_TABLE_TO_FIRESTORE[table], `Reverse mapping missing for ${table}`);
  }
  assert.equal(COLLECTION_META.companyIds.supabaseTable, 'company_ids');
  assert.equal(isPublicCollection('jobs'), true);
  assert.equal(isPublicCollection('users'), false);
  assert.equal(isPublicCollection('adminLogs'), false);
  assert.equal(isPublicCollection('reports'), false);
  assert.equal(isPublicCollection('aiSettings'), false);
  assert.equal(isPublicCollection('priorityTransactions'), false);
});

test('classifyFallbackError allows ONLY infrastructure and quota errors', () => {
  // Eligible for fallback
  assert.equal(isFallbackEligibleError({ code: 'RESOURCE_EXHAUSTED', message: 'Quota exceeded' }), true);
  assert.equal(isFallbackEligibleError({ code: 8, message: '8 RESOURCE_EXHAUSTED' }), true);
  assert.equal(isFallbackEligibleError({ status: 429, message: 'Too many requests' }), true);
  assert.equal(isFallbackEligibleError({ code: 'UNAVAILABLE', message: 'Service unavailable' }), true);
  assert.equal(isFallbackEligibleError({ status: 503, message: 'Backend down' }), true);
  assert.equal(isFallbackEligibleError({ code: 'DEADLINE_EXCEEDED', message: 'Deadline exceeded' }), true);
  assert.equal(isFallbackEligibleError(Object.assign(new Error('DUAL_DB_TIMEOUT'), { name: 'TimeoutError' })), true);
  assert.equal(isFallbackEligibleError({ code: 'ECONNRESET', message: 'socket hang up' }), true);
  assert.equal(classifyFallbackError({ status: 429, message: 'limit' }).reason, 'RESOURCE_EXHAUSTED');

  // MUST NOT fallback
  assert.equal(isFallbackEligibleError({ code: 'PERMISSION_DENIED', message: 'Missing permissions' }), false);
  assert.equal(isFallbackEligibleError({ status: 403, message: 'Forbidden' }), false);
  assert.equal(isFallbackEligibleError({ code: 'UNAUTHENTICATED', message: 'Invalid token' }), false);
  assert.equal(isFallbackEligibleError({ status: 401, message: 'Unauthorized' }), false);
  assert.equal(isFallbackEligibleError({ code: 'NOT_FOUND', message: 'Doc missing' }), false);
  assert.equal(isFallbackEligibleError({ status: 404, message: 'Not found' }), false);
  assert.equal(isFallbackEligibleError({ code: 'INVALID_ARGUMENT', message: 'Bad field' }), false);
  assert.equal(isFallbackEligibleError({ status: 400, message: 'Validation failed' }), false);
});

test('client fallback classifier mirrors strict server policy', () => {
  assert.equal(isClientFallbackEligibleError({ code: 'resource-exhausted', message: 'Quota exceeded' }), true);
  assert.equal(isClientFallbackEligibleError({ code: 'unavailable', message: 'offline' }), true);
  assert.equal(isClientFallbackEligibleError({ code: 'deadline-exceeded', message: 'timeout' }), true);
  assert.equal(isClientFallbackEligibleError({ code: 'permission-denied', message: 'Missing perms' }), false);
  assert.equal(isClientFallbackEligibleError({ code: 'unauthenticated', message: 'Login required' }), false);
  assert.equal(isClientFallbackEligibleError({ code: 'not-found', message: 'Not found' }), false);
});

test('Supabase header builder supports both sb_secret and legacy JWT keys', () => {
  const newKeyHeaders = buildSupabaseHeaders('sb_secret_test123');
  assert.equal(newKeyHeaders.apikey, 'sb_secret_test123');
  assert.equal(newKeyHeaders.Authorization, undefined);

  const jwtKey = 'eyJhbGciOiJIUzI1NiJ9.payload.sig';
  const jwtHeaders = buildSupabaseHeaders(jwtKey);
  assert.equal(jwtHeaders.apikey, jwtKey);
  assert.equal(jwtHeaders.Authorization, `Bearer ${jwtKey}`);
});

test('serializeFirestoreDoc converts Timestamp-like objects and preserves id', () => {
  const serialized = serializeFirestoreDoc('job-1', {
    title: 'Admin Gudang',
    createdAt: { toDate: () => new Date('2026-01-15T10:00:00.000Z') },
    updatedAt: { seconds: 1768471200, nanoseconds: 0 },
    nested: { active: true },
  });
  assert.equal(serialized.id, 'job-1');
  assert.equal(serialized.createdAt, '2026-01-15T10:00:00.000Z');
  assert.equal(serialized.updatedAt, '2026-01-15T10:00:00.000Z');
  assert.deepEqual(serialized.nested, { active: true });
});

test('Supabase client UPSERT, tombstone deletion, and read filtering work cleanly', async () => {
  const store = new Map<string, { firestore_id: string; data: Record<string, unknown> }>();

  __setSupabaseConfigForTests({
    url: 'https://example-project.supabase.co',
    secretKey: 'sb_secret_unit_test',
  });
  __setSupabaseFetchForTests(async (input, init) => {
    const url = new URL(String(input));
    const method = init?.method || 'GET';
    const table = url.pathname.split('/').pop() || '';
    if (method === 'POST') {
      const rows = JSON.parse(String(init?.body || '[]')) as Array<{
        firestore_id: string;
        data: Record<string, unknown>;
      }>;
      for (const r of rows) {
        store.set(`${table}:${r.firestore_id}`, { firestore_id: r.firestore_id, data: r.data });
      }
      return new Response(null, { status: 201 });
    }
    const idParam = url.searchParams.get('firestore_id');
    if (idParam?.startsWith('eq.')) {
      const id = decodeURIComponent(idParam.slice(3));
      const row = store.get(`${table}:${id}`);
      return new Response(JSON.stringify(row ? [row] : []), { status: 200 });
    }
    const rows = Array.from(store.entries())
      .filter(([k]) => k.startsWith(`${table}:`))
      .map(([, v]) => v);
    return new Response(JSON.stringify(rows), { status: 200 });
  });

  try {
    await upsertDocument('jobs', 'j1', { title: 'Operator Produksi', status: 'approved' });
    await upsertDocument('jobs', 'j2', { title: 'Kurir', status: 'approved' });
    await upsertDocument('site_settings', RESERVED_SYNC_STATE_ID, { internal: true });
    await upsertDocument('site_settings', 'general', { siteName: 'CariKerjaan.web.id' });

    await markDeletedTombstone('jobs', 'j2');

    const activeJobs = await queryCollection('jobs');
    assert.equal(activeJobs.length, 1);
    assert.equal(activeJobs[0].id, 'j1');

    const deletedJob = await getDocumentById('jobs', 'j2');
    assert.equal(deletedJob, null);

    const deletedWithFlag = await getDocumentById('jobs', 'j2', { includeDeleted: true });
    assert.equal(deletedWithFlag?._deleted, true);

    const settingsRows = await queryCollection('site_settings');
    assert.equal(settingsRows.length, 1);
    assert.equal(settingsRows[0].id, 'general');
  } finally {
    __setSupabaseFetchForTests(null);
    __setSupabaseConfigForTests(undefined);
  }
});

test('executeWithReadFallback falls back on RESOURCE_EXHAUSTED, blocks PERMISSION_DENIED, and recovers', async () => {
  __resetRuntimeStatusForTests();
  __setSupabaseConfigForTests({
    url: 'https://example-project.supabase.co',
    secretKey: 'sb_secret_unit_test',
  });

  try {
    // 1. RESOURCE_EXHAUSTED triggers Supabase fallback
    const fb = await executeWithReadFallback({
      collection: 'jobs',
      primaryFn: async () => {
        const err = new Error('RESOURCE_EXHAUSTED: Quota exceeded');
        (err as { code?: string }).code = 'RESOURCE_EXHAUSTED';
        throw err;
      },
      fallbackFn: async () => [{ id: 'backup-1' }],
    });
    assert.equal(fb.source, 'supabase_fallback');
    assert.equal(fb.fallbackUsed, true);
    assert.equal(fb.fallbackReason, 'RESOURCE_EXHAUSTED');
    assert.equal(getDualDbRuntimeStatus().fallbackActive, true);

    // 2. When Firebase recovers, reads return automatically to Firebase primary
    const recovered = await executeWithReadFallback({
      collection: 'jobs',
      primaryFn: async () => [{ id: 'live-1' }],
      fallbackFn: async () => [{ id: 'backup-1' }],
    });
    assert.equal(recovered.source, 'firebase');
    assert.equal(recovered.fallbackUsed, false);
    assert.equal(getDualDbRuntimeStatus().fallbackActive, false);

    // 3. PERMISSION_DENIED must NEVER fall back
    let fallbackCalled = false;
    await assert.rejects(
      () =>
        executeWithReadFallback({
          collection: 'jobs',
          primaryFn: async () => {
            const err = new Error('PERMISSION_DENIED');
            (err as { code?: string }).code = 'PERMISSION_DENIED';
            throw err;
          },
          fallbackFn: async () => {
            fallbackCalled = true;
            return [];
          },
        }),
      /PERMISSION_DENIED/
    );
    assert.equal(fallbackCalled, false);

    // 4. Both failing throws combined error
    await assert.rejects(
      () =>
        executeWithReadFallback({
          collection: 'jobs',
          primaryFn: async () => {
            throw Object.assign(new Error('UNAVAILABLE'), { code: 'UNAVAILABLE' });
          },
          fallbackFn: async () => {
            throw new Error('Supabase down');
          },
        }),
      /Supabase down/
    );
  } finally {
    __setSupabaseConfigForTests(undefined);
  }
});

test('sync outbox deduplicates, retries with backoff, and respects primary-first writes', async () => {
  __resetSyncStateForTests();
  const upserted: Array<{ id: string; data: Record<string, unknown> }> = [];
  let shouldFailSupabase = true;

  __setSupabaseConfigForTests({
    url: 'https://example-project.supabase.co',
    secretKey: 'sb_secret_unit_test',
  });
  __setSupabaseFetchForTests(async (_input, init) => {
    if (shouldFailSupabase) {
      return new Response('temporary outage', { status: 503 });
    }
    const rows = JSON.parse(String(init?.body || '[]')) as Array<{
      firestore_id: string;
      data: Record<string, unknown>;
    }>;
    for (const r of rows) {
      upserted.push({ id: r.firestore_id, data: r.data });
    }
    return new Response(null, { status: 201 });
  });

  try {
    // Primary write failure MUST reject and NOT report success or write to Supabase
    await assert.rejects(
      () =>
        writePrimaryThenSync({
          collection: 'jobs',
          docId: 'fail-doc',
          primaryWriteFn: async () => {
            throw new Error('Firestore write failed');
          },
          dataForBackup: { title: 'Should Not Sync' },
        }),
      /Firestore write failed/
    );
    assert.equal(upserted.length, 0);
    assert.equal(getOutboxSummary().pendingCount, 0);

    // Deduplication: multiple updates to same doc collapse to 1 queued entry
    enqueueSyncUpsert('jobs', 'doc-a', { title: 'v1' });
    enqueueSyncUpsert('jobs', 'doc-a', { title: 'v2' });
    assert.equal(getOutboxSummary().pendingCount, 1);

    // Delete replaces queued upsert for same doc
    enqueueSyncDelete('jobs', 'doc-a');
    assert.equal(getOutboxSummary().pendingCount, 1);
    assert.equal(getOutboxSummary().entries[0].action, 'delete');

    // Sync failure queues doc cleanly
    const failedSync = await syncSingleDocumentNow('jobs', 'doc-b', { title: 'Job B' });
    assert.equal(failedSync.ok, false);
    assert.equal(failedSync.queued, true);
    assert.equal(getOutboxSummary().pendingCount, 2);

    // Recovery flush empties queue and sends tombstone + upsert
    shouldFailSupabase = false;
    const flushRes = await flushRetryQueue({ force: true });
    assert.equal(flushRes.succeeded, 2);
    assert.equal(flushRes.failed, 0);
    assert.equal(flushRes.remaining, 0);

    const tombstone = upserted.find((u) => u.id === 'doc-a');
    assert.equal(tombstone?.data._deleted, true);

    const jobB = upserted.find((u) => u.id === 'doc-b');
    assert.equal(jobB?.data.title, 'Job B');

    // Primary delete + tombstone
    const delOut = await deletePrimaryThenTombstone({
      collection: 'jobs',
      docId: 'doc-c',
      primaryDeleteFn: async () => 'deleted',
    });
    assert.equal(delOut.result, 'deleted');
    assert.equal(delOut.tombstoneOk, true);
  } finally {
    __setSupabaseFetchForTests(null);
    __setSupabaseConfigForTests(undefined);
  }
});

test('sync authorization and public filter allowlists block unauthorized access', () => {
  // Ownership checks
  assert.equal(isAuthorizedOwnerForSync('users', 'u1', { uid: 'u1' }, 'u1', false), true);
  assert.equal(isAuthorizedOwnerForSync('users', 'u2', { uid: 'u2' }, 'u1', false), false);
  assert.equal(isAuthorizedOwnerForSync('jobs', 'j1', { employerUid: 'emp1' }, 'emp1', false), true);
  assert.equal(isAuthorizedOwnerForSync('jobs', 'j1', { employerUid: 'emp1' }, 'emp2', false), false);
  assert.equal(isAuthorizedOwnerForSync('siteSettings', 'general', {}, 'emp1', false), false);
  assert.equal(isAuthorizedOwnerForSync('siteSettings', 'general', {}, 'admin1', true), true);

  // Filter allowlist strips disallowed fields
  const filters = parseSafePublicFilters('jobs', {
    city: 'Indramayu',
    status: 'draft', // disallowed!
    __proto__: 'hack',
  });
  assert.deepEqual(filters, [{ field: 'city', value: 'Indramayu' }]);
});
