import { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRightLeft,
  CheckCircle2,
  Database,
  HardDriveDownload,
  RefreshCw,
  ServerCrash,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { auth } from '../../lib/firebase';

interface CollectionSyncRow {
  collection: string;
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

interface DualDbEvent {
  timestamp: string;
  level: 'info' | 'warn' | 'error';
  event: string;
  collection?: string;
  source?: string;
  reason?: string;
  durationMs?: number;
  count?: number;
  detail?: string;
}

interface DatabaseStatusPayload {
  ok: boolean;
  checkedAt: string;
  firebase: {
    reachable: boolean;
    latencyMs: number | null;
    projectId: string;
    databaseId: string;
    checkedAt: string;
    error?: string;
  };
  supabase: {
    configured: boolean;
    reachable: boolean;
    latencyMs: number | null;
    checkedAt: string;
    keyFormat: string;
    error?: string;
  };
  runtime: {
    activeReadSource: 'firebase' | 'firestore_rest' | 'supabase_fallback' | 'unavailable';
    fallbackActive: boolean;
    lastFallbackReason: string | null;
    lastFallbackAt: string | null;
    lastFirebaseOkAt: string | null;
    lastFirebaseError: string | null;
    totalFirebaseReads: number;
    totalFallbackReads: number;
    totalBothFailed: number;
    consecutiveFirebaseFailures: number;
  };
  totals: {
    syncedCount: number;
    failedCount: number;
    deletedCount: number;
    queuedCount: number;
    supabaseTotalDocs: number;
  };
  outbox: {
    pendingCount: number;
    lastGlobalSyncAt: string | null;
  };
  collections: CollectionSyncRow[];
  recentEvents: DualDbEvent[];
  tableMappingCount: number;
}

interface ReconcileSummary {
  collection: string;
  supabaseTable: string;
  firestoreScanned: number;
  supabaseActiveCount: number;
  supabaseTombstoneCount: number;
  missingInSupabase: string[];
  extraInSupabase: string[];
  outdatedInSupabase: string[];
  abortedQuota: boolean;
  error?: string;
}

interface BackupSummary {
  startedAt: string;
  finishedAt: string;
  dryRun: boolean;
  totalCopied: number;
  totalFailed: number;
  abortedDueToQuota: boolean;
  resumeState: Record<string, string>;
}

function formatDateTime(iso?: string | null): string {
  if (!iso) return 'Belum pernah';
  try {
    return new Date(iso).toLocaleString('id-ID', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  } catch {
    return iso;
  }
}

async function callAdminDbApi<T>(path: string, init?: RequestInit): Promise<T> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Sesi admin tidak ditemukan. Silakan login ulang.');
  }
  const token = await user.getIdToken();
  const resp = await fetch(path, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...(init?.headers || {}),
    },
  });
  const payload = (await resp.json()) as T & { error?: string };
  if (!resp.ok) {
    throw new Error(payload?.error || `Permintaan gagal (${resp.status}).`);
  }
  return payload;
}

export function DatabaseMonitoringPanel({
  onToast,
}: {
  onToast: (message: string) => void;
}) {
  const [statusData, setStatusData] = useState<DatabaseStatusPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [includeCounts, setIncludeCounts] = useState(false);
  const [actionBusy, setActionBusy] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [reconcileResult, setReconcileResult] = useState<ReconcileSummary | null>(null);
  const [backupResult, setBackupResult] = useState<BackupSummary | null>(null);
  const [resumeState, setResumeState] = useState<Record<string, string>>({});

  const loadStatus = useCallback(async (withCounts = false) => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const data = await callAdminDbApi<DatabaseStatusPayload>(
        `/api/admin/database/status${withCounts ? '?counts=1' : ''}`
      );
      setStatusData(data);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal memuat status dual database.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadStatus(false);
  }, [loadStatus]);

  const handleFlushQueue = async () => {
    setActionBusy('flush');
    try {
      const res = await callAdminDbApi<{
        processed: number;
        succeeded: number;
        failed: number;
        remaining: number;
      }>('/api/admin/database/flush-queue', { method: 'POST' });
      onToast(
        `Antrean retry diproses: ${res.succeeded} berhasil, ${res.failed} gagal, ${res.remaining} tersisa.`
      );
      await loadStatus(includeCounts);
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Gagal memproses antrean retry.');
    } finally {
      setActionBusy(null);
    }
  };

  const handleResyncCollection = async (collection: string) => {
    setActionBusy(`resync:${collection}`);
    try {
      const res = await callAdminDbApi<{
        synced: number;
        failed: number;
        abortedQuota: boolean;
        error?: string;
      }>('/api/admin/database/resync-collection', {
        method: 'POST',
        body: JSON.stringify({ collection, limit: 100 }),
      });
      if (res.abortedQuota) {
        onToast(`Re-sync ${collection} dihentikan sementara karena kuota Firestore habis.`);
      } else if (res.error) {
        onToast(`Gagal re-sync ${collection}: ${res.error}`);
      } else {
        onToast(`Re-sync ${collection} selesai (${res.synced} dokumen disalin ke Supabase).`);
      }
      await loadStatus(includeCounts);
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Gagal melakukan re-sync koleksi.');
    } finally {
      setActionBusy(null);
    }
  };

  const handleReconcile = async (collection: string) => {
    setActionBusy(`reconcile:${collection}`);
    try {
      const res = await callAdminDbApi<ReconcileSummary>('/api/admin/database/reconcile', {
        method: 'POST',
        body: JSON.stringify({ collection, limit: 150 }),
      });
      setReconcileResult(res);
      if (res.error) {
        onToast(`Rekonsiliasi ${collection}: ${res.error}`);
      } else {
        onToast(
          `Rekonsiliasi ${collection}: ${res.missingInSupabase.length} belum tersalin, ${res.outdatedInSupabase.length} usang.`
        );
      }
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Rekonsiliasi gagal.');
    } finally {
      setActionBusy(null);
    }
  };

  const handleInitialBackup = async () => {
    setActionBusy('backup');
    try {
      const res = await callAdminDbApi<BackupSummary>('/api/admin/database/initial-backup', {
        method: 'POST',
        body: JSON.stringify({
          batchSize: 50,
          maxBatchesPerCollection: 2,
          resumeState,
        }),
      });
      setBackupResult(res);
      setResumeState(res.resumeState || {});
      if (res.abortedDueToQuota) {
        onToast(
          `Initial backup berhenti aman karena kuota Firestore habis. ${res.totalCopied} dokumen tersalin.`
        );
      } else {
        onToast(
          `Initial backup batch selesai: ${res.totalCopied} disalin, ${res.totalFailed} gagal.`
        );
      }
      await loadStatus(true);
      setIncludeCounts(true);
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Gagal menjalankan initial backup.');
    } finally {
      setActionBusy(null);
    }
  };

  const activeSourceLabel = (() => {
    const src = statusData?.runtime.activeReadSource;
    if (src === 'firebase') return 'Firebase Primary';
    if (src === 'firestore_rest') return 'Firestore REST';
    if (src === 'supabase_fallback') return 'Supabase Backup (Fallback)';
    return 'Tidak Tersedia';
  })();

  const statusBadge = (status: CollectionSyncRow['status']) => {
    if (status === 'synced') {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
          <CheckCircle2 className="h-3 w-3" /> Tersinkron
        </span>
      );
    }
    if (status === 'queued') {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
          <RefreshCw className="h-3 w-3" /> Antrean
        </span>
      );
    }
    if (status === 'error') {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2 py-0.5 text-[11px] font-semibold text-rose-700 dark:bg-rose-500/15 dark:text-rose-300">
          <XCircle className="h-3 w-3" /> Error
        </span>
      );
    }
    if (status === 'not_configured') {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
          Belum Diatur
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2 py-0.5 text-[11px] font-semibold text-sky-700 dark:bg-sky-500/15 dark:text-sky-300">
        Siaga
      </span>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Database className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Monitoring Dual Database (Firebase + Supabase)
            </h2>
          </div>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Firebase Firestore tetap menjadi database utama &amp; autentikasi. Supabase PostgreSQL
            menjadi cadangan otomatis untuk pembacaan publik ketika kuota atau koneksi Firestore bermasalah.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void loadStatus(includeCounts)}
            disabled={loading || Boolean(actionBusy)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Muat Ulang Status
          </button>
          <button
            type="button"
            onClick={() => {
              const next = !includeCounts;
              setIncludeCounts(next);
              void loadStatus(next);
            }}
            disabled={loading || Boolean(actionBusy)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100 disabled:opacity-60 dark:border-indigo-500/30 dark:bg-indigo-500/15 dark:text-indigo-300"
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            {includeCounts ? 'Sembunyikan Hitung Baris' : 'Hitung Baris Supabase'}
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {statusData && !statusData.supabase.configured && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
          <p className="font-bold">Supabase belum terhubung di environment server.</p>
          <p className="mt-1 text-xs leading-relaxed">
            Tambahkan variabel <code className="rounded bg-amber-100 px-1 py-0.5 font-mono dark:bg-amber-900/40">SUPABASE_URL</code> dan{' '}
            <code className="rounded bg-amber-100 px-1 py-0.5 font-mono dark:bg-amber-900/40">SUPABASE_SECRET_KEY</code>{' '}
            di Vercel Environment Variables (tanpa awalan <code className="font-mono">VITE_</code>), lalu lakukan redeploy.
          </p>
        </div>
      )}

      {statusData && (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Firebase Primary
                </span>
                {statusData.firebase.reachable ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                ) : (
                  <ServerCrash className="h-4 w-4 text-rose-500" />
                )}
              </div>
              <p className="mt-2 text-lg font-bold text-slate-900 dark:text-white">
                {statusData.firebase.reachable ? 'Terhubung' : 'Gangguan / Kuota'}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Latensi: {statusData.firebase.latencyMs ?? '-'} ms · DB: {statusData.firebase.databaseId}
              </p>
              {statusData.firebase.error && (
                <p className="mt-1.5 line-clamp-2 text-[11px] text-rose-600 dark:text-rose-400">
                  {statusData.firebase.error}
                </p>
              )}
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Supabase Backup
                </span>
                {statusData.supabase.reachable ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                ) : statusData.supabase.configured ? (
                  <XCircle className="h-4 w-4 text-rose-500" />
                ) : (
                  <AlertTriangle className="h-4 w-4 text-amber-500" />
                )}
              </div>
              <p className="mt-2 text-lg font-bold text-slate-900 dark:text-white">
                {statusData.supabase.reachable
                  ? 'Terhubung'
                  : statusData.supabase.configured
                    ? 'Tidak Terjangkau'
                    : 'Belum Dikonfigurasi'}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Latensi: {statusData.supabase.latencyMs ?? '-'} ms · Key: {statusData.supabase.keyFormat}
              </p>
              {statusData.supabase.error && (
                <p className="mt-1.5 line-clamp-2 text-[11px] text-amber-700 dark:text-amber-300">
                  {statusData.supabase.error}
                </p>
              )}
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Database Aktif (Read)
                </span>
                <ArrowRightLeft className="h-4 w-4 text-blue-500" />
              </div>
              <p className="mt-2 text-lg font-bold text-slate-900 dark:text-white">
                {activeSourceLabel}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Fallback: {statusData.runtime.fallbackActive ? 'AKTIF' : 'Siaga'} ·{' '}
                {statusData.runtime.totalFallbackReads}x dipakai
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Status Sinkronisasi
                </span>
                <Activity className="h-4 w-4 text-emerald-500" />
              </div>
              <p className="mt-2 text-lg font-bold text-slate-900 dark:text-white">
                {statusData.totals.syncedCount} tersalin · {statusData.outbox.pendingCount} antrean
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Gagal: {statusData.totals.failedCount} · Terakhir: {formatDateTime(statusData.outbox.lastGlobalSyncAt)}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <button
              type="button"
              onClick={handleFlushQueue}
              disabled={Boolean(actionBusy) || !statusData.supabase.configured}
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-amber-700 disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${actionBusy === 'flush' ? 'animate-spin' : ''}`} />
              Flush Antrean Retry ({statusData.outbox.pendingCount})
            </button>
            <button
              type="button"
              onClick={handleInitialBackup}
              disabled={Boolean(actionBusy) || !statusData.supabase.configured}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-blue-700 disabled:opacity-50"
            >
              <HardDriveDownload className={`h-3.5 w-3.5 ${actionBusy === 'backup' ? 'animate-pulse' : ''}`} />
              {Object.keys(resumeState).length > 0
                ? 'Lanjutkan Initial Backup Bertahap'
                : 'Jalankan Initial Backup Bertahap (Aman)'}
            </button>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              Batch kecil (50 dok/langkah) dan otomatis berhenti jika kuota Firestore RESOURCE_EXHAUSTED.
            </span>
          </div>

          {backupResult && (
            <div className="rounded-xl border border-blue-200 bg-blue-50 p-4 text-xs text-blue-900 dark:border-blue-500/30 dark:bg-blue-500/10 dark:text-blue-200">
              <p className="font-bold">
                Hasil Initial Backup Terakhir: {backupResult.totalCopied} dokumen disalin,{' '}
                {backupResult.totalFailed} gagal
                {backupResult.abortedDueToQuota ? ' (Berhenti aman karena RESOURCE_EXHAUSTED)' : ''}
              </p>
              <p className="mt-1">
                Waktu: {formatDateTime(backupResult.finishedAt)} · Sisa koleksi berlanjut:{' '}
                {Object.keys(backupResult.resumeState || {}).length}
              </p>
            </div>
          )}

          {reconcileResult && (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-800 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-200">
              <p className="font-bold">
                Laporan Rekonsiliasi: {reconcileResult.collection} → {reconcileResult.supabaseTable}
              </p>
              {reconcileResult.error ? (
                <p className="mt-1 text-rose-600 dark:text-rose-400">{reconcileResult.error}</p>
              ) : (
                <p className="mt-1">
                  Dipindai Firestore: {reconcileResult.firestoreScanned} · Aktif Supabase:{' '}
                  {reconcileResult.supabaseActiveCount} · Tombstone:{' '}
                  {reconcileResult.supabaseTombstoneCount} · Belum ada di Supabase:{' '}
                  {reconcileResult.missingInSupabase.length} · Perlu pembaruan:{' '}
                  {reconcileResult.outdatedInSupabase.length} · Extra di Supabase:{' '}
                  {reconcileResult.extraInSupabase.length}
                </p>
              )}
            </div>
          )}

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            <div className="border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Pemetaan {statusData.tableMappingCount} Koleksi Firestore ↔ Tabel Supabase
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-left text-xs dark:divide-slate-800">
                <thead className="bg-slate-50 text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:bg-slate-800/60 dark:text-slate-400">
                  <tr>
                    <th className="px-4 py-3">Koleksi Firestore</th>
                    <th className="px-4 py-3">Tabel Supabase</th>
                    <th className="px-4 py-3">Akses</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Sync / Antrean</th>
                    <th className="px-4 py-3 text-right">Baris Supabase</th>
                    <th className="px-4 py-3">Terakhir Sync</th>
                    <th className="px-4 py-3 text-right">Aksi Admin</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {statusData.collections.map((col) => (
                    <tr key={col.collection} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                      <td className="px-4 py-2.5 font-medium text-slate-900 dark:text-white">
                        <div>{col.collection}</div>
                        <div className="text-[11px] font-normal text-slate-500">{col.label}</div>
                      </td>
                      <td className="px-4 py-2.5 font-mono text-[11px] text-slate-600 dark:text-slate-300">
                        {col.supabaseTable}
                      </td>
                      <td className="px-4 py-2.5">
                        <span
                          className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${
                            col.isPublicRead
                              ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                              : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                          }`}
                        >
                          {col.isPublicRead ? 'Publik + Fallback' : 'Privat (Admin)'}
                        </span>
                      </td>
                      <td className="px-4 py-2.5">{statusBadge(col.status)}</td>
                      <td className="px-4 py-2.5 text-right tabular-nums text-slate-700 dark:text-slate-300">
                        {col.syncedCount} / {col.queuedCount}
                        {col.failedCount > 0 && (
                          <span className="ml-1 text-rose-600">({col.failedCount} gagal)</span>
                        )}
                      </td>
                      <td className="px-4 py-2.5 text-right tabular-nums text-slate-700 dark:text-slate-300">
                        {col.supabaseDocCount === null ? '-' : col.supabaseDocCount}
                      </td>
                      <td className="px-4 py-2.5 text-[11px] text-slate-500 dark:text-slate-400">
                        {formatDateTime(col.lastSyncAt)}
                      </td>
                      <td className="px-4 py-2.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => void handleResyncCollection(col.collection)}
                            disabled={Boolean(actionBusy) || !statusData.supabase.configured}
                            className="rounded-lg border border-slate-200 px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                          >
                            {actionBusy === `resync:${col.collection}` ? '...' : 'Sync'}
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleReconcile(col.collection)}
                            disabled={Boolean(actionBusy) || !statusData.supabase.configured}
                            className="rounded-lg border border-slate-200 px-2 py-1 text-[11px] font-semibold text-blue-700 hover:bg-blue-50 disabled:opacity-40 dark:border-slate-700 dark:text-blue-300 dark:hover:bg-blue-900/30"
                          >
                            {actionBusy === `reconcile:${col.collection}` ? '...' : 'Cek'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Log Kejadian Dual Database Terbaru
            </h3>
            {statusData.recentEvents.length === 0 ? (
              <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                Belum ada kejadian fallback atau sinkronisasi yang tercatat pada sesi server ini.
              </p>
            ) : (
              <div className="mt-3 max-h-64 space-y-2 overflow-y-auto">
                {statusData.recentEvents.map((ev, idx) => (
                  <div
                    key={`${ev.timestamp}-${idx}`}
                    className="flex flex-col gap-0.5 rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 text-[11px] dark:border-slate-800 dark:bg-slate-800/50 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded px-1.5 py-0.5 font-mono font-semibold uppercase ${
                          ev.level === 'error'
                            ? 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300'
                            : ev.level === 'warn'
                              ? 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300'
                              : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                        }`}
                      >
                        {ev.event}
                      </span>
                      {ev.collection && <span className="font-mono text-slate-600 dark:text-slate-300">{ev.collection}</span>}
                      {ev.detail && <span className="text-slate-700 dark:text-slate-300">{ev.detail}</span>}
                    </div>
                    <span className="shrink-0 text-slate-400">{formatDateTime(ev.timestamp)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
