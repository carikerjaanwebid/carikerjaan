import { RESERVED_SYNC_STATE_ID, logDualDbEvent } from './dualDbConfig.ts';

export interface SupabaseConfig {
  url: string;
  secretKey: string;
}

export interface SupabaseRow {
  firestore_id: string;
  data: Record<string, unknown>;
  created_at?: string;
  updated_at?: string;
}

export interface SupabaseQueryFilter {
  field: string;
  value: string | boolean | number;
}

export interface SupabaseQueryOptions {
  filters?: SupabaseQueryFilter[];
  limit?: number;
  offset?: number;
  orderBy?: 'updated_at' | 'created_at' | 'firestore_id';
  orderDir?: 'asc' | 'desc';
  includeDeleted?: boolean;
  includeReserved?: boolean;
}

export interface SupabaseHealthStatus {
  configured: boolean;
  reachable: boolean;
  latencyMs: number | null;
  checkedAt: string;
  keyFormat: 'sb_secret' | 'jwt' | 'unknown' | 'missing';
  error?: string;
}

const DEFAULT_TIMEOUT_MS = 6_000;
const SAFE_FIELD_RE = /^[a-zA-Z0-9_]+$/;
const SAFE_TABLE_RE = /^[a-z0-9_]+$/;

let fetchImpl: typeof fetch = (...args) => globalThis.fetch(...args);
let configOverride: SupabaseConfig | null | undefined = undefined;

export function __setSupabaseFetchForTests(customFetch: typeof fetch | null): void {
  fetchImpl = customFetch || ((...args) => globalThis.fetch(...args));
}

export function __setSupabaseConfigForTests(cfg: SupabaseConfig | null | undefined): void {
  configOverride = cfg;
}

export function getSupabaseConfig(): SupabaseConfig | null {
  if (configOverride !== undefined) {
    return configOverride;
  }
  const rawUrl = String(process.env.SUPABASE_URL || '').trim();
  const secretKey = String(process.env.SUPABASE_SECRET_KEY || '').trim();
  if (!rawUrl || !secretKey) {
    return null;
  }
  try {
    const parsed = new URL(rawUrl);
    if (
      parsed.protocol !== 'https:' ||
      Boolean(parsed.username) ||
      Boolean(parsed.password)
    ) {
      return null;
    }
    return {
      url: parsed.origin,
      secretKey,
    };
  } catch {
    return null;
  }
}

export function isSupabaseConfigured(): boolean {
  return getSupabaseConfig() !== null;
}

export function buildSupabaseHeaders(
  secretKey: string,
  extra?: Record<string, string>
): Record<string, string> {
  const headers: Record<string, string> = {
    apikey: secretKey,
    'Content-Type': 'application/json',
    ...extra,
  };
  // Legacy service_role JWT keys require Authorization: Bearer; new sb_secret_ keys only need apikey.
  if (secretKey.startsWith('eyJ')) {
    headers.Authorization = `Bearer ${secretKey}`;
  }
  return headers;
}

function assertValidTable(table: string): void {
  if (!SAFE_TABLE_RE.test(table)) {
    throw new Error(`Nama tabel Supabase tidak valid: ${table}`);
  }
}

function parseContentRangeCount(header: string | null): number {
  if (!header) return 0;
  const slashIdx = header.indexOf('/');
  if (slashIdx === -1) return 0;
  const raw = header.slice(slashIdx + 1).trim();
  const num = Number(raw);
  return Number.isFinite(num) && num >= 0 ? num : 0;
}

function isRowDeleted(row: SupabaseRow): boolean {
  return Boolean(row.data && row.data._deleted === true);
}

function isReservedId(id: string): boolean {
  return id === RESERVED_SYNC_STATE_ID || id.startsWith('__dual_db_');
}

function buildFilterParam(field: string, value: string | boolean | number): string | null {
  if (!SAFE_FIELD_RE.test(field)) return null;
  const strVal = typeof value === 'boolean' ? (value ? 'true' : 'false') : String(value);
  return `data->>${field}=eq.${encodeURIComponent(strVal)}`;
}

async function supabaseFetch(
  pathWithQuery: string,
  init: RequestInit = {},
  timeoutMs = DEFAULT_TIMEOUT_MS
): Promise<Response> {
  const cfg = getSupabaseConfig();
  if (!cfg) {
    const err = new Error('Supabase belum dikonfigurasi (SUPABASE_URL / SUPABASE_SECRET_KEY).');
    err.name = 'SupabaseNotConfiguredError';
    throw err;
  }

  const headers = buildSupabaseHeaders(
    cfg.secretKey,
    (init.headers as Record<string, string> | undefined) || undefined
  );

  const resp = await fetchImpl(`${cfg.url}${pathWithQuery}`, {
    ...init,
    headers,
    signal: AbortSignal.timeout(timeoutMs),
    redirect: 'error',
  });
  return resp;
}

async function readSupabaseErrorText(resp: Response): Promise<string> {
  try {
    const text = await resp.text();
    return text.slice(0, 260);
  } catch {
    return `HTTP ${resp.status}`;
  }
}

export async function checkSupabaseHealth(): Promise<SupabaseHealthStatus> {
  const checkedAt = new Date().toISOString();
  const rawKey = configOverride !== undefined
    ? configOverride?.secretKey || ''
    : String(process.env.SUPABASE_SECRET_KEY || '').trim();
  const keyFormat: SupabaseHealthStatus['keyFormat'] = !rawKey
    ? 'missing'
    : rawKey.startsWith('sb_secret_')
      ? 'sb_secret'
      : rawKey.startsWith('eyJ')
        ? 'jwt'
        : 'unknown';

  const cfg = getSupabaseConfig();
  if (!cfg) {
    return {
      configured: false,
      reachable: false,
      latencyMs: null,
      checkedAt,
      keyFormat,
      error: 'Variabel SUPABASE_URL atau SUPABASE_SECRET_KEY belum diatur di server.',
    };
  }

  const startedAt = Date.now();
  try {
    const resp = await supabaseFetch(
      '/rest/v1/site_settings?select=firestore_id&limit=1',
      { method: 'GET', headers: { Prefer: 'count=exact' } },
      5_000
    );
    const latencyMs = Date.now() - startedAt;
    if (!resp.ok) {
      const detail = await readSupabaseErrorText(resp);
      return {
        configured: true,
        reachable: false,
        latencyMs,
        checkedAt,
        keyFormat,
        error: `Supabase HTTP ${resp.status}: ${detail}`,
      };
    }
    return {
      configured: true,
      reachable: true,
      latencyMs,
      checkedAt,
      keyFormat,
    };
  } catch (err) {
    return {
      configured: true,
      reachable: false,
      latencyMs: Date.now() - startedAt,
      checkedAt,
      keyFormat,
      error: err instanceof Error ? err.message : 'Koneksi ke Supabase gagal.',
    };
  }
}

export async function upsertDocument(
  table: string,
  firestoreId: string,
  data: Record<string, unknown>,
  createdAt?: string
): Promise<void> {
  assertValidTable(table);
  if (!firestoreId || firestoreId.length > 512) {
    throw new Error('firestore_id tidak valid untuk UPSERT Supabase.');
  }
  const nowIso = new Date().toISOString();
  const payload: Record<string, unknown> = {
    firestore_id: firestoreId,
    data,
    updated_at: nowIso,
  };
  if (createdAt) {
    payload.created_at = createdAt;
  }

  const resp = await supabaseFetch(
    `/rest/v1/${table}?on_conflict=firestore_id`,
    {
      method: 'POST',
      headers: {
        Prefer: 'resolution=merge-duplicates,return=minimal',
      },
      body: JSON.stringify([payload]),
    },
    8_000
  );

  if (!resp.ok) {
    const detail = await readSupabaseErrorText(resp);
    throw new Error(`Supabase UPSERT ${table}/${firestoreId} gagal (${resp.status}): ${detail}`);
  }
}

export async function upsertBatch(
  table: string,
  rows: Array<{ firestore_id: string; data: Record<string, unknown>; created_at?: string }>
): Promise<number> {
  assertValidTable(table);
  if (rows.length === 0) return 0;

  const nowIso = new Date().toISOString();
  const body = rows.map((row) => ({
    firestore_id: row.firestore_id,
    data: row.data,
    updated_at: nowIso,
    ...(row.created_at ? { created_at: row.created_at } : {}),
  }));

  const resp = await supabaseFetch(
    `/rest/v1/${table}?on_conflict=firestore_id`,
    {
      method: 'POST',
      headers: {
        Prefer: 'resolution=merge-duplicates,return=minimal',
      },
      body: JSON.stringify(body),
    },
    15_000
  );

  if (!resp.ok) {
    const detail = await readSupabaseErrorText(resp);
    throw new Error(`Supabase batch UPSERT ${table} gagal (${resp.status}): ${detail}`);
  }
  return rows.length;
}

export async function markDeletedTombstone(
  table: string,
  firestoreId: string
): Promise<void> {
  assertValidTable(table);
  await upsertDocument(table, firestoreId, {
    id: firestoreId,
    _deleted: true,
    _deletedAt: new Date().toISOString(),
    _source: 'firestore',
  });
}

export async function getDocumentById(
  table: string,
  firestoreId: string,
  options?: { includeDeleted?: boolean }
): Promise<Record<string, unknown> | null> {
  assertValidTable(table);
  const resp = await supabaseFetch(
    `/rest/v1/${table}?select=firestore_id,data,created_at,updated_at&firestore_id=eq.${encodeURIComponent(firestoreId)}&limit=1`,
    { method: 'GET' }
  );
  if (!resp.ok) {
    const detail = await readSupabaseErrorText(resp);
    throw new Error(`Supabase GET ${table}/${firestoreId} gagal (${resp.status}): ${detail}`);
  }
  const rows = (await resp.json()) as SupabaseRow[];
  if (!Array.isArray(rows) || rows.length === 0) return null;
  const row = rows[0];
  if (!options?.includeDeleted && isRowDeleted(row)) return null;
  return {
    ...(row.data || {}),
    id: row.firestore_id,
  };
}

export async function queryCollection(
  table: string,
  options: SupabaseQueryOptions = {}
): Promise<Array<Record<string, unknown>>> {
  assertValidTable(table);
  const queryParts: string[] = ['select=firestore_id,data,created_at,updated_at'];

  if (options.filters && options.filters.length > 0) {
    for (const f of options.filters) {
      const param = buildFilterParam(f.field, f.value);
      if (param) {
        queryParts.push(param);
      }
    }
  }

  if (!options.includeDeleted) {
    // Exclude tombstones; handle rows where _deleted key is absent or not 'true'
    queryParts.push('or=(data->>_deleted.is.null,data->>_deleted.neq.true)');
  }

  if (!options.includeReserved && table === 'site_settings') {
    queryParts.push(`firestore_id=neq.${encodeURIComponent(RESERVED_SYNC_STATE_ID)}`);
  }

  const orderBy = options.orderBy || 'updated_at';
  const orderDir = options.orderDir || 'desc';
  queryParts.push(`order=${orderBy}.${orderDir}`);

  const limit = Math.max(1, Math.min(options.limit ?? 1000, 1000));
  const offset = Math.max(0, options.offset ?? 0);
  queryParts.push(`limit=${limit}`);
  if (offset > 0) {
    queryParts.push(`offset=${offset}`);
  }

  const resp = await supabaseFetch(
    `/rest/v1/${table}?${queryParts.join('&')}`,
    { method: 'GET' }
  );

  if (!resp.ok) {
    const detail = await readSupabaseErrorText(resp);
    throw new Error(`Supabase query ${table} gagal (${resp.status}): ${detail}`);
  }

  const rows = (await resp.json()) as SupabaseRow[];
  if (!Array.isArray(rows)) return [];

  return rows
    .filter((row) => {
      if (!options.includeDeleted && isRowDeleted(row)) return false;
      if (!options.includeReserved && isReservedId(row.firestore_id)) return false;
      return true;
    })
    .map((row) => ({
      ...(row.data || {}),
      id: row.firestore_id,
    }));
}

export async function queryAllRowsForReconcile(
  table: string,
  maxRows = 2000
): Promise<SupabaseRow[]> {
  assertValidTable(table);
  const pageSize = 500;
  const collected: SupabaseRow[] = [];
  let offset = 0;

  while (collected.length < maxRows) {
    const remaining = Math.min(pageSize, maxRows - collected.length);
    const resp = await supabaseFetch(
      `/rest/v1/${table}?select=firestore_id,data,updated_at&order=firestore_id.asc&limit=${remaining}&offset=${offset}`,
      { method: 'GET' }
    );
    if (!resp.ok) {
      const detail = await readSupabaseErrorText(resp);
      throw new Error(`Supabase scan ${table} gagal (${resp.status}): ${detail}`);
    }
    const batch = (await resp.json()) as SupabaseRow[];
    if (!Array.isArray(batch) || batch.length === 0) break;
    for (const row of batch) {
      if (isReservedId(row.firestore_id)) continue;
      collected.push(row);
    }
    if (batch.length < remaining) break;
    offset += batch.length;
  }
  return collected;
}

export async function countDocuments(
  table: string,
  options?: { onlyTombstones?: boolean; includeReserved?: boolean }
): Promise<number> {
  assertValidTable(table);
  const parts = ['select=firestore_id', 'limit=1'];
  if (options?.onlyTombstones) {
    parts.push('data->>_deleted=eq.true');
  } else {
    parts.push('or=(data->>_deleted.is.null,data->>_deleted.neq.true)');
  }
  if (!options?.includeReserved && table === 'site_settings') {
    parts.push(`firestore_id=neq.${encodeURIComponent(RESERVED_SYNC_STATE_ID)}`);
  }

  try {
    const resp = await supabaseFetch(
      `/rest/v1/${table}?${parts.join('&')}`,
      {
        method: 'GET',
        headers: { Prefer: 'count=exact' },
      },
      5_000
    );
    if (!resp.ok) return -1;
    return parseContentRangeCount(resp.headers.get('content-range'));
  } catch (err) {
    logDualDbEvent({
      level: 'warn',
      event: 'supabase_count_failed',
      collection: table,
      detail: err instanceof Error ? err.message : 'Count gagal',
    });
    return -1;
  }
}
