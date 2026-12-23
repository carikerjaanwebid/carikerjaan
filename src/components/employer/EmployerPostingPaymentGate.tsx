import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  QrCode,
  RefreshCw,
  ShieldCheck,
  Users,
  XCircle,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import { formatRupiah } from '../../utils/format';

export interface EmployerPostingAccessInfo {
  uid: string;
  companyId: string;
  companyName: string;
  packageName: string;
  status: 'active';
  lifetime: true;
  invoiceId: string;
  baseAmount: number;
  fee: number;
  totalAmount: number;
  activatedAt: string;
}

export interface EmployerPostingInvoice {
  invoiceId: string;
  baseAmount: number;
  totalAmount: number;
  uniqueCode: number;
  fee: number;
  feePct: number;
  feeMode: string;
  qrisImage: string;
  qrisString: string;
  sandbox: boolean;
  qrisMode: 'real' | 'sandbox';
  sandboxPayUrl?: string | null;
  status: 'WP' | 'PAID' | 'CANCELLED' | 'EXP' | 'SIMULATED_PAID';
  statusLabel: string;
  expiredAt: string;
}

interface EmployerPostingPaymentGateProps {
  firebaseUser: User;
  companyName: string;
  companyId: string;
  initialInvoice?: EmployerPostingInvoice | null;
  gatewayConfigured?: boolean;
  onActivated: (access: EmployerPostingAccessInfo) => void;
}

export function EmployerPostingPaymentGate({
  firebaseUser,
  companyName,
  companyId,
  initialInvoice = null,
  gatewayConfigured = true,
  onActivated,
}: EmployerPostingPaymentGateProps) {
  const [invoice, setInvoice] = useState<EmployerPostingInvoice | null>(initialInvoice);
  const [creating, setCreating] = useState(false);
  const [checking, setChecking] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [copiedQris, setCopiedQris] = useState(false);
  const [copiedTotal, setCopiedTotal] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (initialInvoice && !invoice) {
      setInvoice(initialInvoice);
    }
  }, [initialInvoice, invoice]);

  const authHeaders = useCallback(async () => {
    const token = await firebaseUser.getIdToken();
    return {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    };
  }, [firebaseUser]);

  const handleCreateInvoice = async () => {
    setCreating(true);
    setError(null);
    setMessage(null);
    try {
      const headers = await authHeaders();
      const resp = await fetch('/api/employer-billing/invoice/create', {
        method: 'POST',
        headers,
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok) {
        if (data?.alreadyActive && data?.access) {
          onActivated(data.access as EmployerPostingAccessInfo);
          return;
        }
        throw new Error(data?.error || 'Gagal membuat tagihan QRIS Force Pay.');
      }
      if (data?.alreadyActive && data?.access) {
        onActivated(data.access as EmployerPostingAccessInfo);
        return;
      }
      if (data?.invoice) {
        setInvoice(data.invoice as EmployerPostingInvoice);
        setMessage(
          data?.reused
            ? 'Menampilkan tagihan QRIS aktif sebelumnya. Silakan selesaikan pembayaran.'
            : 'Tagihan QRIS berhasil dibuat. Pindai kode QRIS di bawah untuk mengaktifkan akses selamanya.'
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal membuat tagihan pembayaran.');
    } finally {
      setCreating(false);
    }
  };

  const handleCheckStatus = useCallback(
    async (silent = false) => {
      if (!invoice?.invoiceId || checking) return;
      if (!silent) {
        setChecking(true);
        setError(null);
      }
      try {
        const headers = await authHeaders();
        const resp = await fetch('/api/employer-billing/invoice/check', {
          method: 'POST',
          headers,
          body: JSON.stringify({ invoiceId: invoice.invoiceId }),
        });
        const data = await resp.json().catch(() => ({}));
        if (!resp.ok) {
          if (!silent) {
            throw new Error(data?.error || 'Gagal memeriksa status pembayaran.');
          }
          return;
        }
        if (data?.paid && data?.access) {
          setMessage(
            data?.message ||
              'Pembayaran berhasil diverifikasi! Akses pasang lowongan aktif selamanya.'
          );
          onActivated(data.access as EmployerPostingAccessInfo);
          return;
        }
        if (data?.invoice) {
          setInvoice(data.invoice as EmployerPostingInvoice);
        }
        if (data?.status === 'CANCELLED' || data?.status === 'EXP' || data?.sandboxRejected) {
          setMessage(null);
          setError(data?.message || 'Tagihan tidak dapat digunakan. Silakan buat tagihan baru.');
        } else if (!silent && data?.message) {
          setMessage(String(data.message));
        }
      } catch (err) {
        if (!silent) {
          setError(err instanceof Error ? err.message : 'Gagal memeriksa status pembayaran.');
        }
      } finally {
        if (!silent) {
          setChecking(false);
        }
      }
    },
    [authHeaders, checking, invoice?.invoiceId, onActivated]
  );

  // Gentle auto-check while waiting for payment
  useEffect(() => {
    if (!invoice || invoice.status !== 'WP') return;
    const timer = window.setInterval(() => {
      void handleCheckStatus(true);
    }, 10_000);
    return () => window.clearInterval(timer);
  }, [invoice, handleCheckStatus]);

  const handleCancelInvoice = async () => {
    if (!invoice?.invoiceId || cancelling) return;
    setCancelling(true);
    setError(null);
    setMessage(null);
    try {
      const headers = await authHeaders();
      const resp = await fetch('/api/employer-billing/invoice/cancel', {
        method: 'POST',
        headers,
        body: JSON.stringify({ invoiceId: invoice.invoiceId }),
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok) {
        throw new Error(data?.error || 'Gagal membatalkan tagihan pembayaran.');
      }
      setInvoice(null);
      setMessage('Tagihan QRIS berhasil dibatalkan.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal membatalkan tagihan.');
    } finally {
      setCancelling(false);
    }
  };

  const copyValue = async (text: string, type: 'qris' | 'total') => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      if (type === 'qris') {
        setCopiedQris(true);
        window.setTimeout(() => setCopiedQris(false), 2000);
      } else {
        setCopiedTotal(true);
        window.setTimeout(() => setCopiedTotal(false), 2000);
      }
    } catch {
      // ignore clipboard errors
    }
  };

  const isWaitingPayment = invoice && invoice.status === 'WP';

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border-2 border-[#082B65]/15 dark:border-slate-700 bg-gradient-to-br from-[#082B65] via-[#0A347A] to-[#06204C] text-white p-6 sm:p-7">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15 text-[#FFB35C] text-xs font-bold">
              <Users className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Jangkauan 1,2 Juta+ User Aktif</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold leading-snug">
              Aktifkan Akses Pasang Lowongan Selamanya
            </h2>
            <p className="text-xs sm:text-sm text-white/80 leading-relaxed max-w-xl">
              Profil perusahaan ({companyName} ·{' '}
              <span className="font-mono font-semibold text-white">{companyId}</span>) sudah siap.
              Aktifkan akses sekali bayar untuk mulai menerbitkan lowongan kerja dan menjangkau
              lebih dari <strong className="text-white">1,2 juta+ user aktif</strong> di seluruh
              Indonesia.
            </p>
          </div>

          <div className="shrink-0 rounded-xl bg-white/10 border border-white/20 px-5 py-4 text-center sm:text-right">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-white/75">
              Sekali Bayar · Selamanya
            </p>
            <p className="text-3xl font-extrabold text-[#FF8A00] tabular-nums mt-0.5">
              Rp35.000
            </p>
            <p className="text-[11px] text-white/80 mt-0.5">Belum termasuk pajak</p>
          </div>
        </div>

        <div className="mt-5 pt-4 border-t border-white/15">
          <p className="text-[11px] font-bold uppercase tracking-wider text-white/70 mb-3">
            Benefit yang Anda Dapatkan
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-white/95">
            <div className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#FF8A00] shrink-0 mt-0.5" />
              <span>Jangkau <strong>1,2 juta+ user aktif</strong> pencari kerja seluruh Indonesia</span>
            </div>
            <div className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#FF8A00] shrink-0 mt-0.5" />
              <span>Bayar <strong>sekali saja</strong>, akses pasang lowongan berlaku selamanya</span>
            </div>
            <div className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#FF8A00] shrink-0 mt-0.5" />
              <span>Identitas perusahaan resmi ber-ID <strong>CKWI</strong></span>
            </div>
            <div className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#FF8A00] shrink-0 mt-0.5" />
              <span>Tampil di halaman pencarian, kategori &amp; rekomendasi lowongan</span>
            </div>
            <div className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#FF8A00] shrink-0 mt-0.5" />
              <span>Kelola, edit, dan perbarui lowongan kerja tanpa batas waktu</span>
            </div>
            <div className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#FF8A00] shrink-0 mt-0.5" />
              <span>Aktivasi instan &amp; otomatis melalui QRIS Force Pay</span>
            </div>
          </div>
        </div>
      </div>

      {!gatewayConfigured && (
        <div className="rounded-xl border border-[#FDE68A] dark:border-amber-800 bg-[#FFFBEB] dark:bg-amber-950/40 p-4 flex items-start gap-2.5 text-xs sm:text-sm text-[#92400E] dark:text-amber-200">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>
            Gateway pembayaran QRIS Force Pay belum selesai dikonfigurasi pada server. Hubungi
            administrator bila pembayaran belum dapat dimulai.
          </span>
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-[#FECACA] dark:border-red-900 bg-[#FEF2F2] dark:bg-red-950/40 p-4 flex items-start gap-2.5 text-xs sm:text-sm text-[#B91C1C] dark:text-red-300">
          <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {message && (
        <div className="rounded-xl border border-[#BFDBFE] dark:border-blue-900 bg-[#EFF6FF] dark:bg-blue-950/40 p-4 flex items-start gap-2.5 text-xs sm:text-sm text-[#082B65] dark:text-blue-200">
          <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{message}</span>
        </div>
      )}

      {!isWaitingPayment ? (
        <div className="rounded-2xl border border-[#E5EAF1] dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-800/60 p-5 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm sm:text-base font-bold text-[#082B65] dark:text-white">
                Metode Pembayaran: QRIS (Force Pay)
              </h3>
              <p className="text-xs text-[#687386] dark:text-slate-400 mt-0.5">
                Mendukung seluruh m-Banking, DANA, OVO, GoPay, ShopeePay, dan LinkAja.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#082B65] dark:text-blue-300 whitespace-nowrap">
              <QrCode className="w-4 h-4" />
              Verifikasi Otomatis
            </span>
          </div>

          <button
            type="button"
            disabled={creating}
            onClick={handleCreateInvoice}
            className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl bg-[#FF8A00] hover:bg-[#E67C00] active:bg-[#CC6E00] disabled:opacity-60 text-white text-sm sm:text-base font-extrabold shadow-md shadow-orange-500/20 transition-colors cursor-pointer"
          >
            {creating ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Membuat Tagihan QRIS Force Pay...</span>
              </>
            ) : (
              <>
                <QrCode className="w-5 h-5" />
                <span>Bayar Rp35.000 via QRIS Force Pay</span>
              </>
            )}
          </button>

          <p className="text-[11px] text-[#687386] dark:text-slate-400 text-center">
            Nominal akhir akan menampilkan kode unik dan biaya layanan/pajak gateway sesuai tagihan
            Force Pay.
          </p>
        </div>
      ) : (
        <div className="rounded-2xl border border-[#E5EAF1] dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-5">
          <div className="flex items-center justify-between gap-2 flex-wrap border-b border-[#E5EAF1] dark:border-slate-800 pb-3">
            <div>
              <p className="text-xs text-[#687386] dark:text-slate-400">Invoice Pembayaran</p>
              <p className="text-sm font-mono font-bold text-[#082B65] dark:text-white">
                {invoice.invoiceId}
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFF7ED] dark:bg-amber-950/50 border border-[#FDE68A] dark:border-amber-800 text-xs font-semibold text-[#B45309] dark:text-amber-300">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              Menunggu Pembayaran
            </span>
          </div>

          {invoice.sandbox && (
            <div className="rounded-xl border border-[#FDE68A] dark:border-amber-800 bg-[#FFFBEB] dark:bg-amber-950/40 p-3 text-xs text-[#92400E] dark:text-amber-200">
              Perhatian: Gateway Force Pay sedang dalam mode <strong>Sandbox</strong>. Pembayaran
              simulasi tidak akan mengaktifkan akses pasang lowongan asli.
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-center">
            <div className="flex flex-col items-center gap-3">
              <div className="rounded-xl border border-[#E5EAF1] dark:border-slate-700 bg-white p-3 shadow-xs">
                <img
                  src={invoice.qrisImage}
                  alt="Kode QRIS Pembayaran Force Pay"
                  className="w-56 h-56 sm:w-64 sm:h-64 object-contain"
                  referrerPolicy="no-referrer"
                />
              </div>
              {invoice.qrisString && (
                <button
                  type="button"
                  onClick={() => copyValue(invoice.qrisString, 'qris')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 text-xs font-semibold text-[#082B65] dark:text-slate-200 hover:bg-[#EFF6FF] dark:hover:bg-slate-700 cursor-pointer"
                >
                  {copiedQris ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedQris ? 'Kode QRIS Tersalin' : 'Salin String QRIS'}</span>
                </button>
              )}
            </div>

            <div className="space-y-4">
              <div className="rounded-xl border border-[#E5EAF1] dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800/70 p-4 space-y-2.5 text-sm">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#687386] dark:text-slate-400">Paket Selamanya</span>
                  <span className="font-semibold text-[#182338] dark:text-white tabular-nums">
                    {formatRupiah(invoice.baseAmount)}
                  </span>
                </div>
                {invoice.fee > 0 && (
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="text-[#687386] dark:text-slate-400">
                      Biaya Layanan / Pajak Gateway
                    </span>
                    <span className="font-semibold text-[#182338] dark:text-white tabular-nums">
                      {formatRupiah(invoice.fee)}
                    </span>
                  </div>
                )}
                {invoice.uniqueCode > 0 && (
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="text-[#687386] dark:text-slate-400">Kode Unik</span>
                    <span className="font-semibold text-[#182338] dark:text-white tabular-nums">
                      +{formatRupiah(invoice.uniqueCode)}
                    </span>
                  </div>
                )}
                <div className="pt-2.5 border-t border-[#E5EAF1] dark:border-slate-700 flex items-center justify-between gap-2">
                  <span className="font-bold text-[#082B65] dark:text-white">Total Transfer</span>
                  <button
                    type="button"
                    onClick={() => copyValue(String(invoice.totalAmount), 'total')}
                    className="inline-flex items-center gap-1.5 text-lg font-extrabold text-[#FF8A00] tabular-nums hover:underline cursor-pointer"
                    title="Salin total nominal"
                  >
                    <span>{formatRupiah(invoice.totalAmount)}</span>
                    {copiedTotal ? (
                      <Check className="w-4 h-4 text-[#16A34A]" />
                    ) : (
                      <Copy className="w-3.5 h-3.5 text-[#687386]" />
                    )}
                  </button>
                </div>
              </div>

              {invoice.expiredAt && (
                <p className="text-xs text-[#687386] dark:text-slate-400">
                  Batas waktu bayar: <strong className="text-[#182338] dark:text-slate-200">{invoice.expiredAt}</strong>
                </p>
              )}

              <div className="space-y-2">
                <button
                  type="button"
                  disabled={checking}
                  onClick={() => void handleCheckStatus(false)}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#082B65] hover:bg-[#06204C] disabled:opacity-60 text-white text-sm font-bold transition-colors cursor-pointer"
                >
                  <RefreshCw className={`w-4 h-4 ${checking ? 'animate-spin' : ''}`} />
                  <span>{checking ? 'Memeriksa Pembayaran...' : 'Cek Status Pembayaran'}</span>
                </button>

                <button
                  type="button"
                  disabled={cancelling}
                  onClick={() => void handleCancelInvoice()}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-[#FECACA] dark:border-red-900 text-[#B91C1C] dark:text-red-400 hover:bg-[#FEF2F2] dark:hover:bg-red-950/40 text-xs font-semibold transition-colors cursor-pointer"
                >
                  {cancelling ? 'Membatalkan...' : 'Batalkan Tagihan Ini'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
