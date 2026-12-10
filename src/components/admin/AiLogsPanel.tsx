import { useCallback, useEffect, useState } from 'react';
import { Loader2, RefreshCw, Search } from 'lucide-react';
import type { AiActivityLogItem } from '../../types/models';
import { listAiActivityLogs } from '../../services/aiAgentService';
import { formatIndonesianDate } from '../../utils/format';
import { DataTable } from './AdminComponents';

const STATUS_BADGE: Record<AiActivityLogItem['status'], { label: string; cls: string }> = {
  success: {
    label: 'Berhasil',
    cls: 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300',
  },
  partial: {
    label: 'Sebagian',
    cls: 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-300',
  },
  awaiting_confirmation: {
    label: 'Menunggu Konfirmasi',
    cls: 'border-blue-200 bg-blue-50 text-blue-800 dark:border-blue-900 dark:bg-blue-950/40 dark:text-blue-300',
  },
  cancelled: {
    label: 'Dibatalkan',
    cls: 'border-slate-200 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300',
  },
  error: {
    label: 'Gagal',
    cls: 'border-red-200 bg-red-50 text-[#B91C1C] dark:border-red-900 dark:bg-red-950/40 dark:text-red-300',
  },
};

export function AiLogsPanel() {
  const [logs, setLogs] = useState<AiActivityLogItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const loadLogs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const items = await listAiActivityLogs(120);
      setLogs(items);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat riwayat aktivitas AI.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadLogs();
  }, [loadLogs]);

  const filtered = logs.filter((log) => {
    if (statusFilter !== 'all' && log.status !== statusFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      const hay = `${log.prompt} ${log.summary} ${log.toolsExecuted.join(' ')} ${log.changedTargets.join(' ')} ${log.model}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-[240px]">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-[#687386] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari prompt, tool, atau target..."
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-[#182338] dark:text-white focus:outline-none focus:border-[#082B65]"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-[#182338] dark:text-white"
          >
            <option value="all">Semua Status</option>
            <option value="success">Berhasil</option>
            <option value="awaiting_confirmation">Menunggu Konfirmasi</option>
            <option value="partial">Sebagian</option>
            <option value="cancelled">Dibatalkan</option>
            <option value="error">Gagal</option>
          </select>
        </div>

        <button
          type="button"
          onClick={loadLogs}
          disabled={loading}
          className="min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-[#082B65] dark:text-blue-300"
        >
          {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
          <span>Segarkan Log AI</span>
        </button>
      </div>

      {error && (
        <div className="border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 rounded-lg p-3 text-xs text-[#B91C1C] dark:text-red-300">
          {error}
        </div>
      )}

      {loading ? (
        <div className="border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-8 text-center text-sm text-[#687386] dark:text-slate-400">
          Memuat riwayat audit Carikerjaan AI...
        </div>
      ) : (
        <DataTable
          keyExtractor={(row) => row.id}
          emptyText="Belum ada aktivitas eksekusi Carikerjaan AI yang tercatat."
          rows={filtered}
          columns={[
            {
              key: 'prompt',
              header: 'Instruksi & Ringkasan',
              render: (row) => (
                <div className="max-w-md space-y-1">
                  <p className="text-xs font-semibold text-[#082B65] dark:text-white line-clamp-2">
                    {row.prompt}
                  </p>
                  <p className="text-xs text-[#687386] dark:text-slate-300 line-clamp-2">
                    {row.summary}
                  </p>
                  {row.errorMessage && (
                    <p className="text-[11px] text-[#B91C1C] dark:text-red-400">
                      Error: {row.errorMessage}
                    </p>
                  )}
                </div>
              ),
            },
            {
              key: 'tools',
              header: 'Tools & Target Data',
              render: (row) => (
                <div className="space-y-1">
                  <p className="font-mono text-[11px] text-[#082B65] dark:text-blue-300">
                    {row.toolsExecuted.length > 0 ? row.toolsExecuted.join(', ') : '-'}
                  </p>
                  {row.changedTargets.length > 0 && (
                    <p className="font-mono text-[11px] text-emerald-700 dark:text-emerald-400">
                      Diubah: {row.changedTargets.join(', ')}
                    </p>
                  )}
                </div>
              ),
            },
            {
              key: 'model',
              header: 'Model & Token',
              render: (row) => (
                <div className="text-xs tabular-nums">
                  <p className="font-mono text-[11px] text-[#182338] dark:text-slate-200">
                    {row.model}
                  </p>
                  <p className="text-[11px] text-[#687386] dark:text-slate-400">
                    {(row.tokensUsed || 0).toLocaleString('id-ID')} token
                  </p>
                </div>
              ),
            },
            {
              key: 'status',
              header: 'Status',
              render: (row) => {
                const badge = STATUS_BADGE[row.status] || STATUS_BADGE.success;
                return (
                  <span className={`inline-flex px-2 py-0.5 rounded border text-[11px] font-semibold ${badge.cls}`}>
                    {badge.label}
                  </span>
                );
              },
            },
            {
              key: 'createdAt',
              header: 'Waktu',
              align: 'right',
              render: (row) => (
                <span className="text-xs text-[#687386] dark:text-slate-400 whitespace-nowrap">
                  {formatIndonesianDate(row.createdAt)}
                </span>
              ),
            },
          ]}
        />
      )}
    </div>
  );
}
