import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock3,
  Crown,
  RefreshCw,
  Search,
  Wallet,
  XCircle,
} from 'lucide-react';
import { DashboardStatistic, DataTable } from './AdminComponents';
import { LoadingSkeleton, RealLoadingBar } from '../common/LoadingSkeleton';
import { useAuth } from '../../hooks/useAuth';
import { adminFetchPriorityData } from '../../services/firestoreService';
import type {
  PrioritySubscription,
  PriorityTransaction,
  PriorityTransactionStatus,
} from '../../types/models';
import { formatIndonesianDate, formatRupiah } from '../../utils/format';

interface ForcePayBalanceState {
  success?: boolean;
  balance?: number;
  balanceStr?: string;
  pending?: number;
  paid?: number;
  fetchedAt?: string;
}

function TransactionStatusBadge({ status }: { status: PriorityTransactionStatus }) {
  if (status === 'PAID') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md border border-[#BBF7D0] dark:border-emerald-800 bg-[#F0FDF4] dark:bg-emerald-950/50 text-[#15803D] dark:text-emerald-300 text-xs font-semibold">
        <CheckCircle2 className="w-3 h-3" />
        Lunas (PAID)
      </span>
    );
  }
  if (status === 'WP') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md border border-[#FDE68A] dark:border-amber-700 bg-[#FFFBEB] dark:bg-amber-950/40 text-[#B45309] dark:text-amber-300 text-xs font-semibold">
        <Clock3 className="w-3 h-3" />
        Menunggu Bayar (WP)
      </span>
    );
  }
  if (status === 'SIMULATED_PAID') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md border border-[#DDD6FE] dark:border-violet-800 bg-[#F5F3FF] dark:bg-violet-950/40 text-[#6D28D9] dark:text-violet-300 text-xs font-semibold">
        Simulasi Sandbox
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md border border-[#E5EAF1] dark:border-slate-700 bg-[#F3F6FA] dark:bg-slate-800 text-[#687386] dark:text-slate-300 text-xs font-semibold">
      <XCircle className="w-3 h-3" />
      {status === 'EXP' ? 'Kedaluwarsa (EXP)' : 'Dibatalkan'}
    </span>
  );
}

export function PriorityAdminPanel({ onToast }: { onToast: (msg: string) => void }) {
  const { getIdToken } = useAuth();
  const [subscriptions, setSubscriptions] = useState<PrioritySubscription[]>([]);
  const [transactions, setTransactions] = useState<PriorityTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [subFilter, setSubFilter] = useState<'all' | 'active' | 'expired'>('all');
  const [txFilter, setTxFilter] = useState<'all' | PriorityTransactionStatus>('all');
  const [balanceState, setBalanceState] = useState<ForcePayBalanceState | null>(null);
  const [balanceLoading, setBalanceLoading] = useState(false);
  const [balanceError, setBalanceError] = useState<string | null>(null);

  const loadPriorityData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await adminFetchPriorityData();
      setSubscriptions(data.subscriptions);
      setTransactions(data.transactions);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Gagal memuat data pelanggan & transaksi CariKerjaan PRIORITY.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  const handleFetchForcePayBalance = useCallback(async () => {
    setBalanceLoading(true);
    setBalanceError(null);
    try {
      const token = await getIdToken();
      const resp = await fetch('/api/priority/admin/balance', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const data = (await resp.json().catch(() => ({}))) as ForcePayBalanceState & {
        error?: string;
      };
      if (!resp.ok) {
        throw new Error(data.error || 'Gagal memeriksa saldo Force Pay.');
      }
      setBalanceState({
        ...data,
        fetchedAt: new Date().toISOString(),
      });
      onToast('Saldo Force Pay berhasil diperbarui.');
    } catch (err) {
      setBalanceError(
        err instanceof Error ? err.message : 'Saldo Force Pay belum dapat dimuat.'
      );
    } finally {
      setBalanceLoading(false);
    }
  }, [getIdToken, onToast]);

  useEffect(() => {
    void loadPriorityData();
  }, [loadPriorityData]);

  const stats = useMemo(() => {
    const activeCount = subscriptions.filter((s) => s.status === 'active').length;
    const expiredCount = subscriptions.filter((s) => s.status === 'expired').length;
    const verifiedPaidTx = transactions.filter(
      (t) => t.status === 'PAID' && !t.sandbox
    );
    const totalRevenue = verifiedPaidTx.reduce(
      (sum, t) => sum + Number(t.baseAmount || 12700),
      0
    );
    const pendingWpCount = transactions.filter((t) => t.status === 'WP').length;
    return {
      activeCount,
      expiredCount,
      paidCount: verifiedPaidTx.length,
      totalRevenue,
      pendingWpCount,
    };
  }, [subscriptions, transactions]);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredSubscriptions = useMemo(() => {
    return subscriptions.filter((sub) => {
      if (subFilter !== 'all' && sub.status !== subFilter) return false;
      if (!normalizedQuery) return true;
      return (
        sub.fullName.toLowerCase().includes(normalizedQuery) ||
        sub.userEmail.toLowerCase().includes(normalizedQuery) ||
        sub.whatsapp.toLowerCase().includes(normalizedQuery) ||
        sub.invoiceId.toLowerCase().includes(normalizedQuery)
      );
    });
  }, [subscriptions, subFilter, normalizedQuery]);

  const filteredTransactions = useMemo(() => {
    return transactions.filter((tx) => {
      if (txFilter !== 'all' && tx.status !== txFilter) return false;
      if (!normalizedQuery) return true;
      return (
        tx.invoiceId.toLowerCase().includes(normalizedQuery) ||
        (tx.userName || '').toLowerCase().includes(normalizedQuery) ||
        (tx.userEmail || '').toLowerCase().includes(normalizedQuery) ||
        (tx.whatsapp || '').toLowerCase().includes(normalizedQuery)
      );
    });
  }, [transactions, txFilter, normalizedQuery]);

  return (
    <div className="space-y-6">
      <RealLoadingBar active={loading || balanceLoading} />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border border-[#FDE68A] dark:border-amber-800/70 bg-[#FFFBEB] dark:bg-amber-950/30 rounded-xl p-4 sm:p-5">
        <div className="flex items-start gap-3">
          <span className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-[#082B65] text-[#FCD34D] shrink-0">
            <Crown className="w-5 h-5" />
          </span>
          <div>
            <h2 className="text-base font-bold text-[#082B65] dark:text-white">
              Monitoring Langganan CariKerjaan PRIORITY
            </h2>
            <p className="text-xs text-[#687386] dark:text-slate-300 mt-0.5">
              Paket Rp12.700 / 3 bulan (90 hari). Status premium hanya aktif setelah Force Pay QRIS nyata terverifikasi.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={balanceLoading}
            onClick={() => void handleFetchForcePayBalance()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-[#082B65] dark:text-white hover:bg-[#F3F6FA] dark:hover:bg-slate-800 disabled:opacity-60"
          >
            <Wallet className="w-3.5 h-3.5 text-[#FF8A00]" />
            <span>{balanceLoading ? 'Memeriksa Saldo...' : 'Cek Saldo Force Pay'}</span>
          </button>

          <button
            type="button"
            disabled={loading}
            onClick={() => void loadPriorityData()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#082B65] text-white text-xs font-semibold hover:bg-[#06204C] disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Muat Ulang Data</span>
          </button>
        </div>
      </div>

      {(balanceState || balanceError) && (
        <div
          className={`rounded-xl border px-4 py-3 text-sm flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
            balanceError
              ? 'border-[#FECACA] dark:border-red-900 bg-[#FEF2F2] dark:bg-red-950/40 text-[#B91C1C] dark:text-red-300'
              : 'border-[#BBF7D0] dark:border-emerald-800 bg-[#F0FDF4] dark:bg-emerald-950/40 text-[#15803D] dark:text-emerald-300'
          }`}
        >
          {balanceError ? (
            <span className="text-xs font-medium">{balanceError}</span>
          ) : (
            <>
              <div className="flex flex-wrap items-center gap-2">
                <Wallet className="w-4 h-4 shrink-0" />
                <span className="font-semibold">
                  Saldo Force Pay:{' '}
                  {typeof balanceState?.balance === 'number'
                    ? formatRupiah(balanceState.balance)
                    : balanceState?.balanceStr || '-'}
                </span>
                {typeof balanceState?.paid === 'number' && typeof balanceState?.pending === 'number' && (
                  <span className="text-xs opacity-90">
                    (Lunas: {formatRupiah(balanceState.paid)} · Pending: {formatRupiah(balanceState.pending)})
                  </span>
                )}
              </div>
              {balanceState?.fetchedAt && (
                <span className="text-xs opacity-80">
                  Diperbarui {formatIndonesianDate(balanceState.fetchedAt)}
                </span>
              )}
            </>
          )}
        </div>
      )}

      {error && (
        <div className="border border-[#FECACA] dark:border-red-900 bg-[#FEF2F2] dark:bg-red-950/40 text-[#B91C1C] dark:text-red-300 rounded-lg px-4 py-3 text-sm font-medium">
          {error}
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <DashboardStatistic
          label="Pelanggan PRIORITY Aktif"
          value={stats.activeCount}
          subtext={`${subscriptions.length} total pernah berlangganan`}
        />
        <DashboardStatistic
          label="Langganan Kedaluwarsa"
          value={stats.expiredCount}
          subtext="Masa aktif 90 hari selesai"
        />
        <DashboardStatistic
          label="Pendapatan Terverifikasi"
          value={formatRupiah(stats.totalRevenue)}
          subtext={`${stats.paidCount} pembayaran QRIS real lunas`}
        />
        <DashboardStatistic
          label="Menunggu Pembayaran (WP)"
          value={stats.pendingWpCount}
          subtext={`${transactions.length} total invoice tercatat`}
        />
      </div>

      <div className="relative">
        <Search className="w-4 h-4 text-[#687386] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Cari nama, email, nomor WhatsApp, atau ID Invoice Force Pay..."
          className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-[#182338] dark:text-slate-100 focus:outline-none focus:border-[#082B65] dark:focus:border-blue-400"
        />
      </div>

      {loading && subscriptions.length === 0 && transactions.length === 0 ? (
        <LoadingSkeleton rows={5} />
      ) : (
        <>
          <div className="space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <h3 className="text-base font-bold text-[#082B65] dark:text-white">
                Daftar Pelanggan CariKerjaan PRIORITY ({filteredSubscriptions.length})
              </h3>
              <div className="flex items-center gap-1.5">
                {(['all', 'active', 'expired'] as const).map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setSubFilter(status)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                      subFilter === status
                        ? 'bg-[#082B65] text-white'
                        : 'bg-white dark:bg-slate-900 border border-[#E5EAF1] dark:border-slate-700 text-[#687386] dark:text-slate-300 hover:bg-[#F3F6FA] dark:hover:bg-slate-800'
                    }`}
                  >
                    {status === 'all' ? 'Semua' : status === 'active' ? 'Aktif' : 'Kedaluwarsa'}
                  </button>
                ))}
              </div>
            </div>

            <DataTable
              rows={filteredSubscriptions}
              keyExtractor={(row) => row.uid}
              emptyText="Belum ada data pelanggan CariKerjaan PRIORITY yang sesuai."
              columns={[
                {
                  key: 'customer',
                  header: 'Pelanggan Pencari Kerja',
                  render: (row) => (
                    <div>
                      <p className="font-semibold text-[#182338] dark:text-white">
                        {row.fullName || 'Pencari Kerja'}
                      </p>
                      <p className="text-xs text-[#687386] dark:text-slate-400">
                        {row.userEmail || row.uid}
                      </p>
                    </div>
                  ),
                },
                {
                  key: 'whatsapp',
                  header: 'Nomor WhatsApp',
                  render: (row) => (
                    <span className="font-medium tabular-nums">
                      {row.whatsapp || '-'}
                    </span>
                  ),
                },
                {
                  key: 'status',
                  header: 'Status',
                  render: (row) =>
                    row.status === 'active' ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md border border-[#BBF7D0] dark:border-emerald-800 bg-[#F0FDF4] dark:bg-emerald-950/50 text-[#15803D] dark:text-emerald-300 text-xs font-semibold">
                        <Crown className="w-3 h-3 text-[#D97706]" />
                        Aktif
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-md border border-[#E5EAF1] dark:border-slate-700 bg-[#F3F6FA] dark:bg-slate-800 text-[#687386] dark:text-slate-300 text-xs font-semibold">
                        Kedaluwarsa
                      </span>
                    ),
                },
                {
                  key: 'period',
                  header: 'Masa Aktif (90 Hari)',
                  render: (row) => (
                    <div className="text-xs">
                      <p className="font-medium text-[#182338] dark:text-slate-200">
                        Mulai: {row.startDate ? formatIndonesianDate(row.startDate) : '-'}
                      </p>
                      <p className="text-[#687386] dark:text-slate-400 mt-0.5">
                        Berakhir: {row.endDate ? formatIndonesianDate(row.endDate) : '-'}
                      </p>
                    </div>
                  ),
                },
                {
                  key: 'invoice',
                  header: 'ID Invoice',
                  render: (row) => (
                    <span className="font-mono text-xs text-[#082B65] dark:text-blue-300">
                      {row.invoiceId || '-'}
                    </span>
                  ),
                },
                {
                  key: 'amount',
                  header: 'Nominal',
                  align: 'right',
                  render: (row) => (
                    <div>
                      <p className="font-semibold">{formatRupiah(row.baseAmount || 12700)}</p>
                      {row.totalAmount > row.baseAmount && (
                        <p className="text-[11px] text-[#687386] dark:text-slate-400">
                          QRIS: {formatRupiah(row.totalAmount)}
                        </p>
                      )}
                    </div>
                  ),
                },
              ]}
            />
          </div>

          <div className="space-y-3 pt-2">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <h3 className="text-base font-bold text-[#082B65] dark:text-white">
                Riwayat Transaksi & Invoice Force Pay ({filteredTransactions.length})
              </h3>
              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    { id: 'all', label: 'Semua' },
                    { id: 'PAID', label: 'PAID' },
                    { id: 'WP', label: 'WP' },
                    { id: 'EXP', label: 'EXP' },
                    { id: 'CANCELLED', label: 'CANCELLED' },
                    { id: 'SIMULATED_PAID', label: 'Sandbox' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTxFilter(item.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                      txFilter === item.id
                        ? 'bg-[#082B65] text-white'
                        : 'bg-white dark:bg-slate-900 border border-[#E5EAF1] dark:border-slate-700 text-[#687386] dark:text-slate-300 hover:bg-[#F3F6FA] dark:hover:bg-slate-800'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <DataTable
              rows={filteredTransactions}
              keyExtractor={(row) => row.invoiceId}
              emptyText="Belum ada transaksi Force Pay PRIORITY yang sesuai."
              columns={[
                {
                  key: 'invoiceId',
                  header: 'ID Invoice Force Pay',
                  render: (row) => (
                    <div>
                      <p className="font-mono text-xs font-semibold text-[#082B65] dark:text-blue-300">
                        {row.invoiceId}
                      </p>
                      <p className="text-[11px] text-[#687386] dark:text-slate-400 mt-0.5">
                        {row.sandbox ? 'Mode Sandbox' : 'QRIS Real'}
                      </p>
                    </div>
                  ),
                },
                {
                  key: 'user',
                  header: 'Pencari Kerja',
                  render: (row) => (
                    <div>
                      <p className="font-semibold text-[#182338] dark:text-white">
                        {row.userName || row.uid}
                      </p>
                      <p className="text-xs text-[#687386] dark:text-slate-400">
                        {row.userEmail || '-'}
                      </p>
                      {row.whatsapp && (
                        <p className="text-xs text-[#687386] dark:text-slate-400 tabular-nums">
                          WA: {row.whatsapp}
                        </p>
                      )}
                    </div>
                  ),
                },
                {
                  key: 'nominal',
                  header: 'Nominal QRIS',
                  render: (row) => (
                    <div className="text-xs">
                      <p className="font-semibold text-[#182338] dark:text-white">
                        Total: {formatRupiah(row.totalAmount || row.baseAmount)}
                      </p>
                      <p className="text-[#687386] dark:text-slate-400">
                        Paket: {formatRupiah(row.baseAmount || 12700)}
                        {row.uniqueCode > 0 ? ` · Kode +${row.uniqueCode}` : ''}
                      </p>
                    </div>
                  ),
                },
                {
                  key: 'status',
                  header: 'Status',
                  render: (row) => <TransactionStatusBadge status={row.status} />,
                },
                {
                  key: 'time',
                  header: 'Waktu',
                  render: (row) => (
                    <div className="text-xs">
                      <p className="text-[#182338] dark:text-slate-200">
                        {row.paidAt
                          ? `Lunas: ${formatIndonesianDate(row.paidAt)}`
                          : row.createdAt
                            ? `Dibuat: ${formatIndonesianDate(row.createdAt)}`
                            : '-'}
                      </p>
                      {row.expiredAt && row.status === 'WP' && (
                        <p className="text-[#B45309] dark:text-amber-300 mt-0.5">
                          Batas: {formatIndonesianDate(row.expiredAt)}
                        </p>
                      )}
                    </div>
                  ),
                },
              ]}
            />
          </div>
        </>
      )}
    </div>
  );
}
