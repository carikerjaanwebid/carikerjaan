import { auth } from '../lib/firebase';

const NON_FALLBACK_CODES = new Set([
  'permission-denied',
  'PERMISSION_DENIED',
  'unauthenticated',
  'UNAUTHENTICATED',
  'not-found',
  'NOT_FOUND',
  'invalid-argument',
  'INVALID_ARGUMENT',
  'already-exists',
  'ALREADY_EXISTS',
  'failed-precondition',
  'FAILED_PRECONDITION',
  'out-of-range',
  'OUT_OF_RANGE',
  'aborted',
  'ABORTED',
]);

export function isClientFallbackEligibleError(err: unknown): boolean {
  if (!err || typeof err !== 'object') {
    const msg = String(err || '').toUpperCase();
    return (
      msg.includes('RESOURCE_EXHAUSTED') ||
      msg.includes('RESOURCE-EXHAUSTED') ||
      msg.includes('UNAVAILABLE') ||
      msg.includes('DEADLINE_EXCEEDED') ||
      msg.includes('DEADLINE-EXCEEDED') ||
      msg.includes('FAILED TO FETCH') ||
      msg.includes('TIMEOUT')
    );
  }

  const obj = err as { code?: unknown; message?: unknown; name?: unknown };
  const code = String(obj.code || '').trim();
  const message = String(obj.message || '').toUpperCase();
  const name = String(obj.name || '').toUpperCase();

  if (NON_FALLBACK_CODES.has(code)) return false;
  for (const blocked of NON_FALLBACK_CODES) {
    if (message.includes(blocked.toUpperCase())) return false;
  }

  if (
    code === 'resource-exhausted' ||
    code === 'RESOURCE_EXHAUSTED' ||
    code === 'unavailable' ||
    code === 'UNAVAILABLE' ||
    code === 'deadline-exceeded' ||
    code === 'DEADLINE_EXCEEDED' ||
    name === 'TIMEOUTERROR' ||
    name === 'ABORTERROR'
  ) {
    return true;
  }

  return (
    message.includes('RESOURCE_EXHAUSTED') ||
    message.includes('RESOURCE-EXHAUSTED') ||
    message.includes('QUOTA EXCEEDED') ||
    message.includes('UNAVAILABLE') ||
    message.includes('DEADLINE_EXCEEDED') ||
    message.includes('DEADLINE-EXCEEDED') ||
    message.includes('NETWORK ERROR') ||
    message.includes('FAILED TO FETCH') ||
    message.includes('TIMEOUT')
  );
}

export async function fetchPublicBackupCollection(
  collection: string,
  options?: {
    filters?: Record<string, string | boolean>;
    limit?: number;
  }
): Promise<Array<Record<string, unknown>>> {
  if (typeof window === 'undefined') {
    throw new Error('Client backup fetch hanya tersedia di browser.');
  }
  const params = new URLSearchParams();
  params.set('source', 'supabase');
  if (options?.limit) {
    params.set('limit', String(options.limit));
  }
  if (options?.filters) {
    for (const [k, v] of Object.entries(options.filters)) {
      if (v !== undefined && v !== '') {
        params.set(k, String(v));
      }
    }
  }
  const resp = await fetch(
    `/api/data/public/${encodeURIComponent(collection)}?${params.toString()}`,
    {
      method: 'GET',
      headers: { Accept: 'application/json' },
    }
  );
  if (!resp.ok) {
    throw new Error(`Backup API ${collection} gagal (${resp.status}).`);
  }
  const payload = (await resp.json()) as {
    ok?: boolean;
    items?: Array<Record<string, unknown>>;
  };
  if (!payload.ok || !Array.isArray(payload.items)) {
    throw new Error(`Respons backup ${collection} tidak valid.`);
  }
  return payload.items;
}

/**
 * Executes a public Firestore read first. ONLY if a fallback-eligible
 * quota/infrastructure error occurs does it query the server-side Supabase backup API.
 */
export async function executeClientPublicReadWithFallback<T>(params: {
  collection: string;
  primaryFn: () => Promise<T>;
  filters?: Record<string, string | boolean>;
  limit?: number;
  mapBackupItems: (items: Array<Record<string, unknown>>) => T;
}): Promise<T> {
  try {
    return await params.primaryFn();
  } catch (err) {
    if (typeof window === 'undefined' || !isClientFallbackEligibleError(err)) {
      throw err;
    }
    try {
      const items = await fetchPublicBackupCollection(params.collection, {
        filters: params.filters,
        limit: params.limit,
      });
      return params.mapBackupItems(items);
    } catch {
      // Both databases failed — surface the original primary error cleanly
      throw err;
    }
  }
}

/**
 * Fire-and-forget notification telling the server to sync a document that was
 * ALREADY successfully written/deleted in Firebase Firestore.
 * The server verifies the Firebase ID token and re-reads the authoritative document
 * from Firestore before touching Supabase (never trusts client payloads).
 */
export function notifyServerSync(
  collection: string,
  docId: string,
  action: 'upsert' | 'delete' = 'upsert'
): void {
  if (typeof window === 'undefined' || !docId) return;
  const user = auth.currentUser;
  if (!user) return;

  void user
    .getIdToken()
    .then((token) =>
      fetch('/api/sync/notify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ collection, docId, action }),
      })
    )
    .catch(() => {
      // Non-blocking: server reconciliation/retry handles transient sync failures
    });
}
