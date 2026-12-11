import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Download,
  ExternalLink,
  Loader2,
  QrCode,
  RefreshCw,
  ShieldCheck,
  UserCheck,
  X,
  XCircle,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import type { PrioritySubscription, PriorityTransaction } from '../../types/models';
import { formatIndonesianDate, formatRupiah } from '../../utils/format';
import { usePriority } from './PriorityContext';

const POLL_INTERVAL_MS = 4000;
const PROMO_DEADLINE_STORAGE_KEY = 'ckwi_priority_promo_deadline_v1';
const PROMO_DURATION_MS = 12 * 60 * 60 * 1000; // 12 jam

function getOrInitPromoDeadline(): number {
  const fallback = Date.now() + PROMO_DURATION_MS;
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(PROMO_DEADLINE_STORAGE_KEY);
    const parsed = raw ? Number(raw) : 0;
    if (Number.isFinite(parsed) && parsed > Date.now() + 60_000) {
      return parsed;
    }
    window.localStorage.setItem(PROMO_DEADLINE_STORAGE_KEY, String(fallback));
  } catch {
    // Ignore storage access restriction
  }
  return fallback;
}

function formatCountdownParts(remainingMs: number): {
  hours: string;
  minutes: string;
  seconds: string;
} {
  const totalSeconds = Math.max(0, Math.floor(remainingMs / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return {
    hours: String(hours).padStart(2, '0'),
    minutes: String(minutes).padStart(2, '0'),
    seconds: String(seconds).padStart(2, '0'),
  };
}

export function PriorityOfferModal() {
  const navigate = useNavigate();
  const { firebaseUser, userAccount, getIdToken } = useAuth();
  const {
    isModalOpen,
    closeModal,
    isActivePremium,
    subscription,
    activeInvoice,
    eligibility,
    statusLoading,
    refreshPriorityStatus,
    applyActivationResult,
    setActiveInvoiceDirect,
  } = usePriority();

  const [checkoutInvoice, setCheckoutInvoice] = useState<PriorityTransaction | null>(null);
  const [creatingInvoice, setCreatingInvoice] = useState(false);
  const [checkingPayment, setCheckingPayment] = useState(false);
  const [cancellingInvoice, setCancellingInvoice] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [gateFeedbackVisible, setGateFeedbackVisible] = useState(false);
  const [justPaidSub, setJustPaidSub] = useState<PrioritySubscription | null>(null);
  const [promoDeadlineMs, setPromoDeadlineMs] = useState<number>(() => getOrInitPromoDeadline());
  const [remainingMs, setRemainingMs] = useState<number>(() =>
    Math.max(0, promoDeadlineMs - Date.now())
  );
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  // Live 12-hour promo countdown tick while modal offer view is open
  useEffect(() => {
    if (!isModalOpen) return;
    const target = getOrInitPromoDeadline();
    setPromoDeadlineMs(target);
    setRemainingMs(Math.max(0, target - Date.now()));

    const interval = window.setInterval(() => {
      setRemainingMs(Math.max(0, target - Date.now()));
    }, 1000);
    return () => window.clearInterval(interval);
  }, [isModalOpen]);

  // Sync open waiting invoice from context when modal opens
  useEffect(() => {
    if (!isModalOpen) {
      setCheckoutError(null);
      setStatusMessage(null);
      setGateFeedbackVisible(false);
      setJustPaidSub(null);
      return;
    }
    if (activeInvoice && activeInvoice.status === 'WP' && !isActivePremium) {
      setCheckoutInvoice((prev) =>
        prev && prev.invoiceId === activeInvoice.invoiceId ? prev : activeInvoice
      );
    } else if (isActivePremium) {
      setCheckoutInvoice(null);
    }
  }, [isModalOpen, activeInvoice, isActivePremium]);

  // Keyboard Escape handler
  useEffect(() => {
    if (!isModalOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeModal();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isModalOpen, closeModal]);

  const checkInvoiceStatus = useCallback(
    async (invoiceId: string, silent = false) => {
      if (!firebaseUser || !invoiceId) return;
      if (!silent) {
        setCheckingPayment(true);
      }
      try {
        const token = await getIdToken();
        const resp = await fetch('/api/priority/invoice/check', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ invoiceId }),
        });
        const data = (await resp.json().catch(() => ({}))) as {
          status?: PriorityTransaction['status'];
          paid?: boolean;
          sandboxRejected?: boolean;
          message?: string;
          error?: string;
          subscription?: PrioritySubscription | null;
          invoice?: PriorityTransaction | null;
        };

        if (!resp.ok) {
          if (!silent) {
            setCheckoutError(data.error || 'Gagal memeriksa status pembayaran QRIS.');
          }
          return;
        }

        if (data.invoice) {
          setCheckoutInvoice(data.invoice);
        }

        if (data.paid && data.status === 'PAID' && data.subscription) {
          setCheckoutError(null);
          setStatusMessage(data.message || 'Pembayaran terverifikasi! CariKerjaan PRIORITY aktif.');
          setJustPaidSub(data.subscription);
          applyActivationResult(data.subscription, null);
          void refreshPriorityStatus();
          return;
        }

        if (data.sandboxRejected) {
          setCheckoutError(
            data.message ||
              'Pembayaran simulasi Sandbox tidak dapat mengaktifkan CariKerjaan PRIORITY.'
          );
          setActiveInvoiceDirect(null);
          return;
        }

        if (data.status === 'EXP' || data.status === 'CANCELLED') {
          setStatusMessage(data.message || null);
          setActiveInvoiceDirect(null);
          return;
        }

        if (!silent && data.message) {
          setStatusMessage(data.message);
        }
      } catch (err) {
        if (!silent) {
          setCheckoutError(
            err instanceof Error ? err.message : 'Gagal menghubungi server verifikasi pembayaran.'
          );
        }
      } finally {
        if (!silent) {
          setCheckingPayment(false);
        }
      }
    },
    [firebaseUser, getIdToken, applyActivationResult, refreshPriorityStatus, setActiveInvoiceDirect]
  );

  // Automatic polling while invoice is waiting for payment ('WP') and modal is open
  useEffect(() => {
    if (!isModalOpen || !checkoutInvoice || checkoutInvoice.status !== 'WP') return;
    const timer = window.setInterval(() => {
      void checkInvoiceStatus(checkoutInvoice.invoiceId, true);
    }, POLL_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [isModalOpen, checkoutInvoice, checkInvoiceStatus]);

  if (!isModalOpen) return null;

  const handlePrimaryActivate = async () => {
    setCheckoutError(null);
    setStatusMessage(null);

    if (!firebaseUser) {
      setGateFeedbackVisible(true);
      return;
    }

    if (!eligibility.eligible) {
      setGateFeedbackVisible(true);
      return;
    }

    if (activeInvoice && activeInvoice.status === 'WP') {
      setCheckoutInvoice(activeInvoice);
      return;
    }

    setCreatingInvoice(true);
    try {
      const token = await getIdToken();
      const resp = await fetch('/api/priority/invoice/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });
      const data = (await resp.json().catch(() => ({}))) as {
        reused?: boolean;
        alreadyActive?: boolean;
        subscription?: PrioritySubscription;
        invoice?: PriorityTransaction;
        error?: string;
        eligibilityCode?: string;
      };

      if (!resp.ok) {
        if (data.alreadyActive && data.subscription) {
          applyActivationResult(data.subscription, null);
          return;
        }
        if (resp.status === 403 && data.eligibilityCode) {
          await refreshPriorityStatus();
          setGateFeedbackVisible(true);
          return;
        }
        throw new Error(data.error || 'Gagal membuat tagihan pembayaran QRIS.');
      }

      if (data.alreadyActive && data.subscription) {
        applyActivationResult(data.subscription, null);
        return;
      }

      if (data.invoice) {
        setCheckoutInvoice(data.invoice);
        setActiveInvoiceDirect(data.invoice);
      }
    } catch (err) {
      setCheckoutError(
        err instanceof Error ? err.message : 'Gagal membuat tagihan QRIS Force Pay.'
      );
    } finally {
      setCreatingInvoice(false);
    }
  };

  const handleCancelInvoice = async () => {
    if (!checkoutInvoice || !firebaseUser) return;
    setCancellingInvoice(true);
    setCheckoutError(null);
    try {
      const token = await getIdToken();
      const resp = await fetch('/api/priority/invoice/cancel', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ invoiceId: checkoutInvoice.invoiceId }),
      });
      const data = (await resp.json().catch(() => ({}))) as { error?: string };
      if (!resp.ok) {
        throw new Error(data.error || 'Gagal membatalkan tagihan pembayaran.');
      }
      setCheckoutInvoice({ ...checkoutInvoice, status: 'CANCELLED', forcepayStatus: 'CANCELLED' });
      setActiveInvoiceDirect(null);
      setStatusMessage('Tagihan QRIS berhasil dibatalkan.');
    } catch (err) {
      setCheckoutError(err instanceof Error ? err.message : 'Gagal membatalkan tagihan.');
    } finally {
      setCancellingInvoice(false);
    }
  };

  const goTo = (to: string) => {
    closeModal();
    navigate(to);
  };

  const displaySubscription = justPaidSub || (isActivePremium ? subscription : null);
  const countdown = formatCountdownParts(remainingMs);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-[#082B65]/70 dark:bg-black/80"
      role="dialog"
      aria-modal="true"
      aria-labelledby="priority-modal-title"
    >
      <div className="fixed inset-0" onClick={closeModal} aria-hidden="true" />

      <div className="relative z-10 w-full max-w-lg max-h-[92vh] overflow-y-auto rounded-xl bg-white dark:bg-slate-900 border border-[#E5EAF1] dark:border-slate-700 shadow-2xl">
        {/* Top Brand Header */}
        <div className="relative bg-[#082B65] text-white px-5 sm:px-7 pt-6 pb-5 rounded-t-xl border-b border-[#06204C]">
          <button
            ref={closeButtonRef}
            type="button"
            onClick={closeModal}
            aria-label="Tutup jendela CariKerjaan PRIORITY"
            className="absolute top-4 right-4 w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 text-white inline-flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-[#FF8A00]"
          >
            <X className="w-5 h-5" />
          </button>

          <p className="text-xs font-bold tracking-wide text-[#FF8A00]">
            {displaySubscription ? 'PREMIUM AKTIF · CariKerjaan PRIORITY' : 'CariKerjaan PRIORITY'}
          </p>

          <h2
            id="priority-modal-title"
            className="mt-1.5 text-xl sm:text-2xl font-bold leading-snug tracking-tight pr-10"
          >
            {displaySubscription
              ? 'Status Langganan CariKerjaan PRIORITY'
              : checkoutInvoice
                ? 'Pembayaran QRIS CariKerjaan PRIORITY'
                : 'Jangan Sampai Ketinggalan Loker Terbaru!'}
          </h2>

          {!displaySubscription && !checkoutInvoice && (
            <p className="mt-2 text-xs sm:text-sm text-blue-100 leading-relaxed">
              Dapatkan informasi lowongan kerja terbaru langsung melalui WhatsApp kamu bersama CariKerjaan PRIORITY.
            </p>
          )}
        </div>

        <div className="p-5 sm:p-7 space-y-5">
          {/* VIEW A: ACTIVE PREMIUM SUBSCRIBER */}
          {displaySubscription ? (
            <div className="space-y-5">
              <div className="rounded-lg border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50 dark:bg-emerald-950/35 p-4 flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="text-sm font-bold text-[#182338] dark:text-white">
                    Langganan CariKerjaan PRIORITY Anda Aktif
                  </p>
                  <p className="text-xs text-[#687386] dark:text-slate-300 leading-relaxed">
                    Setiap lowongan kerja terbaru yang dipublikasikan akan diinformasikan oleh admin CariKerjaan langsung melalui WhatsApp Anda selama masa berlangganan.
                  </p>
                </div>
              </div>

              <div className="divide-y divide-[#E5EAF1] dark:divide-slate-800 border-y border-[#E5EAF1] dark:border-slate-800 text-sm">
                <div className="py-2.5 flex items-center justify-between gap-2">
                  <span className="text-xs text-[#687386] dark:text-slate-400">Paket</span>
                  <span className="font-bold text-[#082B65] dark:text-white">
                    {displaySubscription.packageName}
                  </span>
                </div>
                <div className="py-2.5 flex items-center justify-between gap-2">
                  <span className="text-xs text-[#687386] dark:text-slate-400">Status</span>
                  <span className="inline-flex items-center gap-1 font-bold text-emerald-700 dark:text-emerald-300 text-xs">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    PREMIUM AKTIF
                  </span>
                </div>
                <div className="py-2.5 flex items-center justify-between gap-2">
                  <span className="text-xs text-[#687386] dark:text-slate-400">WhatsApp Penerima</span>
                  <span className="font-semibold text-[#182338] dark:text-white tabular-nums">
                    {displaySubscription.whatsapp || '-'}
                  </span>
                </div>
                <div className="py-2.5 flex items-center justify-between gap-2">
                  <span className="text-xs text-[#687386] dark:text-slate-400">Mulai Aktif</span>
                  <span className="font-medium text-[#182338] dark:text-slate-200">
                    {formatIndonesianDate(displaySubscription.startDate)}
                  </span>
                </div>
                <div className="py-2.5 flex items-center justify-between gap-2">
                  <span className="text-xs text-[#687386] dark:text-slate-400">Berlaku Hingga</span>
                  <span className="font-bold text-[#082B65] dark:text-white">
                    {formatIndonesianDate(displaySubscription.endDate)}
                  </span>
                </div>
                {displaySubscription.invoiceId && (
                  <div className="py-2.5 flex items-center justify-between gap-2">
                    <span className="text-xs text-[#687386] dark:text-slate-400">ID Invoice</span>
                    <span className="font-mono text-xs text-[#182338] dark:text-slate-200">
                      {displaySubscription.invoiceId}
                    </span>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => goTo('/dashboard/pencari-kerja')}
                  className="px-4 py-2.5 rounded-lg bg-[#082B65] text-white text-xs sm:text-sm font-semibold hover:bg-[#06204C] transition-colors"
                >
                  Buka Dashboard Pencari Kerja
                </button>
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-4 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs sm:text-sm font-semibold text-[#182338] dark:text-slate-200 hover:bg-[#F3F6FA] dark:hover:bg-slate-800"
                >
                  Tutup
                </button>
              </div>
            </div>
          ) : checkoutInvoice ? (
            /* VIEW B: FORCE PAY QRIS CHECKOUT */
            <div className="space-y-4">
              {checkoutInvoice.sandbox && (
                <div className="rounded-lg border border-amber-300 bg-amber-50 dark:bg-amber-950/40 dark:border-amber-700 p-3.5 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <p className="font-bold">Mode Sandbox Force Pay Aktif</p>
                    <p className="leading-relaxed">
                      Gateway sedang berada di mode uji Sandbox. Simulasi pembayaran Sandbox tidak akan mengaktifkan langganan CariKerjaan PRIORITY asli.
                    </p>
                    {checkoutInvoice.sandboxPayUrl && (
                      <a
                        href={checkoutInvoice.sandboxPayUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-semibold underline"
                      >
                        Buka Halaman Uji Sandbox
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                </div>
              )}

              {checkoutError && (
                <div className="rounded-lg border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 p-3.5 text-xs text-[#B91C1C] dark:text-red-300 flex items-start gap-2">
                  <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{checkoutError}</span>
                </div>
              )}

              {statusMessage && !checkoutError && (
                <div className="rounded-lg border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/40 p-3 text-xs text-[#082B65] dark:text-blue-200 flex items-center gap-2">
                  <Clock className="w-4 h-4 shrink-0" />
                  <span>{statusMessage}</span>
                </div>
              )}

              <div className="rounded-lg border border-[#E5EAF1] dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-800/60 p-4 space-y-2 text-xs sm:text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-[#687386] dark:text-slate-400">Status Tagihan</span>
                  <span
                    className={`font-bold text-xs ${
                      checkoutInvoice.status === 'WP'
                        ? 'text-amber-700 dark:text-amber-300'
                        : checkoutInvoice.status === 'PAID'
                          ? 'text-emerald-700 dark:text-emerald-300'
                          : 'text-[#B91C1C] dark:text-red-300'
                    }`}
                  >
                    {checkoutInvoice.status === 'WP'
                      ? 'Menunggu Pembayaran'
                      : checkoutInvoice.status === 'EXP'
                        ? 'Kedaluwarsa'
                        : checkoutInvoice.status === 'CANCELLED'
                          ? 'Dibatalkan'
                          : checkoutInvoice.status === 'SIMULATED_PAID'
                            ? 'Simulasi Sandbox'
                            : checkoutInvoice.status}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#687386] dark:text-slate-400">ID Invoice</span>
                  <span className="font-mono font-semibold text-[#182338] dark:text-white">
                    {checkoutInvoice.invoiceId}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#687386] dark:text-slate-400">Harga Paket (3 Bulan)</span>
                  <span className="font-medium text-[#182338] dark:text-slate-200 tabular-nums">
                    {formatRupiah(checkoutInvoice.baseAmount)}
                  </span>
                </div>
                {checkoutInvoice.uniqueCode > 0 && (
                  <div className="flex items-center justify-between">
                    <span className="text-[#687386] dark:text-slate-400">Kode Unik</span>
                    <span className="font-medium text-[#182338] dark:text-slate-200 tabular-nums">
                      +{formatRupiah(checkoutInvoice.uniqueCode)}
                    </span>
                  </div>
                )}
                {checkoutInvoice.fee > 0 && (
                  <div className="flex items-center justify-between">
                    <span className="text-[#687386] dark:text-slate-400">Biaya Layanan QRIS</span>
                    <span className="font-medium text-[#182338] dark:text-slate-200 tabular-nums">
                      {formatRupiah(checkoutInvoice.fee)}
                    </span>
                  </div>
                )}
                <div className="flex items-center justify-between pt-2 border-t border-[#E5EAF1] dark:border-slate-700">
                  <span className="font-bold text-[#182338] dark:text-white">Total Pembayaran QRIS</span>
                  <span className="text-lg font-extrabold text-[#FF8A00] tabular-nums">
                    {formatRupiah(checkoutInvoice.totalAmount)}
                  </span>
                </div>
              </div>

              {checkoutInvoice.status === 'WP' && checkoutInvoice.qrisImage ? (
                <div className="flex flex-col items-center gap-3 rounded-lg border border-[#E5EAF1] dark:border-slate-800 p-4 bg-[#F3F6FA]/60 dark:bg-slate-800/40">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#082B65] dark:text-blue-300">
                    <QrCode className="w-4 h-4" />
                    <span>Scan QRIS melalui DANA, OVO, GoPay, ShopeePay, atau Mobile Banking</span>
                  </div>
                  <div className="bg-white p-3 rounded-lg border border-[#E5EAF1]">
                    <img
                      src={checkoutInvoice.qrisImage}
                      alt={`QRIS Pembayaran ${checkoutInvoice.invoiceId}`}
                      className="w-52 h-52 sm:w-56 sm:h-56 object-contain"
                    />
                  </div>
                  {checkoutInvoice.expiredAt && (
                    <p className="text-[11px] text-[#687386] dark:text-slate-400 text-center">
                      Selesaikan sebelum:{' '}
                      <span className="font-semibold">{formatIndonesianDate(checkoutInvoice.expiredAt)}</span>
                    </p>
                  )}
                  <div className="flex flex-wrap items-center justify-center gap-2 w-full">
                    <a
                      href={checkoutInvoice.qrisImage}
                      download={`QRIS-${checkoutInvoice.invoiceId}.png`}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-[#082B65] dark:text-slate-100 hover:bg-[#F3F6FA] dark:hover:bg-slate-800"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Simpan Gambar QRIS</span>
                    </a>
                    <button
                      type="button"
                      disabled={checkingPayment}
                      onClick={() => void checkInvoiceStatus(checkoutInvoice.invoiceId, false)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#082B65] text-white text-xs font-semibold hover:bg-[#06204C] disabled:opacity-60"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${checkingPayment ? 'animate-spin' : ''}`} />
                      <span>{checkingPayment ? 'Memeriksa...' : 'Cek Status Pembayaran'}</span>
                    </button>
                  </div>
                  <button
                    type="button"
                    disabled={cancellingInvoice}
                    onClick={() => void handleCancelInvoice()}
                    className="text-xs font-semibold text-[#B91C1C] dark:text-red-400 hover:underline disabled:opacity-60"
                  >
                    {cancellingInvoice ? 'Membatalkan...' : 'Batalkan Tagihan Ini'}
                  </button>
                </div>
              ) : (
                <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setCheckoutInvoice(null);
                      setCheckoutError(null);
                      setStatusMessage(null);
                    }}
                    className="px-4 py-2.5 rounded-lg bg-[#FF8A00] text-white text-xs sm:text-sm font-semibold hover:bg-[#E67C00]"
                  >
                    Buat Tagihan QRIS Baru
                  </button>
                  <button
                    type="button"
                    onClick={closeModal}
                    className="px-4 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs sm:text-sm font-semibold text-[#182338] dark:text-slate-200"
                  >
                    Tutup
                  </button>
                </div>
              )}
            </div>
          ) : (
            /* VIEW C: EDITORIAL OFFER & ELIGIBILITY GATE */
            <div className="space-y-5">
              {/* Countdown Strip + Clean Promo Price Comparison */}
              <div className="pb-5 border-b border-[#E5EAF1] dark:border-slate-800 space-y-4">
                <div className="flex items-center justify-between gap-3 bg-[#F3F6FA] dark:bg-slate-800/80 px-3.5 py-2.5 rounded-lg">
                  <span className="text-xs font-semibold text-[#182338] dark:text-slate-200">
                    Promo Berakhir Dalam
                  </span>
                  <div
                    className="flex items-center gap-1 font-mono text-xs sm:text-sm font-bold tabular-nums text-[#082B65] dark:text-white"
                    aria-label={`Sisa waktu penawaran ${countdown.hours} jam ${countdown.minutes} menit ${countdown.seconds} detik`}
                  >
                    <span className="px-2 py-0.5 rounded bg-white dark:bg-slate-900 border border-[#E5EAF1] dark:border-slate-700">
                      {countdown.hours}
                    </span>
                    <span aria-hidden="true">:</span>
                    <span className="px-2 py-0.5 rounded bg-white dark:bg-slate-900 border border-[#E5EAF1] dark:border-slate-700">
                      {countdown.minutes}
                    </span>
                    <span aria-hidden="true">:</span>
                    <span className="px-2 py-0.5 rounded bg-white dark:bg-slate-900 border border-[#E5EAF1] dark:border-slate-700 text-[#FF8A00]">
                      {countdown.seconds}
                    </span>
                  </div>
                </div>

                <div>
                  <div className="flex items-center gap-2 text-xs sm:text-sm">
                    <span className="text-[#687386] dark:text-slate-400 line-through tabular-nums">
                      Rp98.500
                    </span>
                    <span aria-hidden="true" className="text-[#687386] dark:text-slate-500">
                      ·
                    </span>
                    <span className="font-bold text-[#FF8A00]">Hemat 87%</span>
                  </div>

                  <div className="mt-1 flex items-baseline gap-2.5 flex-wrap">
                    <span className="text-3xl sm:text-4xl font-extrabold text-[#082B65] dark:text-white tracking-tight tabular-nums">
                      Rp12.700
                    </span>
                    <span className="text-sm font-medium text-[#687386] dark:text-slate-300">
                      / Masa aktif: 3 bulan
                    </span>
                  </div>
                </div>
              </div>

              {/* Exact 3 Benefits — Clean Editorial List */}
              <div className="space-y-3">
                <p className="text-xs font-bold uppercase tracking-wider text-[#687386] dark:text-slate-400">
                  Keuntungan Paket PRIORITY
                </p>
                <ol className="divide-y divide-[#E5EAF1] dark:divide-slate-800 text-xs sm:text-sm text-[#182338] dark:text-slate-200">
                  <li className="py-2.5 flex items-baseline gap-3">
                    <span className="font-mono text-xs font-bold text-[#FF8A00] tabular-nums shrink-0">
                      01.
                    </span>
                    <span>Notifikasi lowongan terbaru melalui WhatsApp.</span>
                  </li>
                  <li className="py-2.5 flex items-baseline gap-3">
                    <span className="font-mono text-xs font-bold text-[#FF8A00] tabular-nums shrink-0">
                      02.
                    </span>
                    <span>Informasi langsung dari admin CariKerjaan.</span>
                  </li>
                  <li className="py-2.5 flex items-baseline gap-3">
                    <span className="font-mono text-xs font-bold text-[#FF8A00] tabular-nums shrink-0">
                      03.
                    </span>
                    <span>
                      Mendapatkan informasi setiap kali ada lowongan baru yang dipublikasikan selama masa berlangganan.
                    </span>
                  </li>
                </ol>
              </div>

              {/* Eligibility Gate Feedback */}
              {(gateFeedbackVisible || checkoutError) && (
                <div className="rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F3F6FA] dark:bg-slate-800/70 p-4 space-y-3">
                  {checkoutError ? (
                    <div className="flex items-start gap-2 text-xs text-[#B91C1C] dark:text-red-300">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{checkoutError}</span>
                    </div>
                  ) : !firebaseUser ? (
                    <div className="space-y-2.5">
                      <div className="flex items-start gap-2 text-xs text-[#082B65] dark:text-blue-200">
                        <UserCheck className="w-4 h-4 shrink-0 mt-0.5" />
                        <p className="leading-relaxed">
                          Untuk mengaktifkan <strong>CariKerjaan PRIORITY</strong>, Anda wajib masuk terlebih dahulu dengan akun <strong>Pencari Kerja</strong> dan melengkapi profil Anda.
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => goTo('/login')}
                          className="px-4 py-2 rounded-lg bg-[#082B65] text-white text-xs font-semibold hover:bg-[#06204C]"
                        >
                          Masuk Akun
                        </button>
                        <button
                          type="button"
                          onClick={() => goTo('/daftar')}
                          className="px-4 py-2 rounded-lg bg-[#FF8A00] text-white text-xs font-semibold hover:bg-[#E67C00]"
                        >
                          Daftar Pencari Kerja
                        </button>
                      </div>
                    </div>
                  ) : eligibility.code === 'NOT_JOB_SEEKER' || eligibility.code === 'ACCOUNT_BLOCKED' ? (
                    <div className="space-y-1.5 text-xs text-[#B91C1C] dark:text-red-300">
                      <p className="font-bold flex items-center gap-1.5">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        Paket Khusus Pencari Kerja
                      </p>
                      <p className="leading-relaxed">{eligibility.reason}</p>
                    </div>
                  ) : eligibility.code === 'PROFILE_INCOMPLETE' ? (
                    <div className="space-y-2.5">
                      <div className="text-xs text-amber-900 dark:text-amber-200 space-y-1.5">
                        <p className="font-bold flex items-center gap-1.5">
                          <AlertCircle className="w-4 h-4 shrink-0" />
                          Profil Pencari Kerja Belum Lengkap
                        </p>
                        <p className="leading-relaxed">
                          Lengkapi seluruh kolom profil wajib agar kami bisa mengirimkan info loker terbaru ke WhatsApp Anda dengan tepat:
                        </p>
                        {eligibility.missingFields.length > 0 && (
                          <ul className="list-disc pl-5 space-y-0.5 font-medium">
                            {eligibility.missingFields.map((field) => (
                              <li key={field.key}>{field.label}</li>
                            ))}
                          </ul>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          goTo(
                            userAccount?.profileCompleted
                              ? '/dashboard/pencari-kerja?tab=edit_profil'
                              : '/onboarding/pencari-kerja'
                          )
                        }
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#082B65] text-white text-xs font-semibold hover:bg-[#06204C]"
                      >
                        <span>Lengkapi Profil Pencari Kerja</span>
                      </button>
                    </div>
                  ) : null}
                </div>
              )}

              {/* Primary Action */}
              <div className="space-y-2.5 pt-1">
                <button
                  type="button"
                  disabled={creatingInvoice || statusLoading}
                  onClick={() => void handlePrimaryActivate()}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-lg bg-[#FF8A00] hover:bg-[#E67C00] text-white text-sm font-bold tracking-wide transition-colors disabled:opacity-60 cursor-pointer"
                >
                  {creatingInvoice || statusLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>
                        {creatingInvoice ? 'Menyiapkan Pembayaran QRIS...' : 'Memeriksa Status...'}
                      </span>
                    </>
                  ) : activeInvoice && activeInvoice.status === 'WP' ? (
                    <span>LANJUTKAN PEMBAYARAN QRIS</span>
                  ) : (
                    <span>AKTIFKAN PRIORITY SEKARANG</span>
                  )}
                </button>

                <p className="text-xs text-[#687386] dark:text-slate-400 text-center">
                  Pembayaran aman via QRIS · Aktif otomatis setelah pembayaran terverifikasi
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
