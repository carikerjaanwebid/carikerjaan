import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, MessageCircle, ShieldCheck, X } from 'lucide-react';
import { normalizeWhatsappNumber } from '../../utils/format';

interface OtpVerificationModalProps {
  open: boolean;
  phone: string;
  role: 'job_seeker' | 'employer';
  recipientName?: string;
  getIdToken: () => Promise<string>;
  onClose: () => void;
  onVerified: (verificationToken: string) => Promise<void> | void;
}

export function OtpVerificationModal({
  open,
  phone,
  role,
  recipientName,
  getIdToken,
  onClose,
  onVerified,
}: OtpVerificationModalProps) {
  const [code, setCode] = useState('');
  const [sending, setSending] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const normalizedPhone = normalizeWhatsappNumber(phone);

  const requestOtp = async () => {
    setError(null);
    setInfo(null);
    setSending(true);
    try {
      const token = await getIdToken();
      const resp = await fetch('/api/otp/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ phone, role, name: recipientName }),
      });
      const data = (await resp.json().catch(() => ({}))) as {
        error?: string;
        resendInSeconds?: number;
        retryAfterSeconds?: number;
      };
      if (resp.status === 429 && typeof data.retryAfterSeconds === 'number') {
        setCooldown(data.retryAfterSeconds);
        setInfo(
          `Kode OTP 4 angka yang dikirim ke +${normalizedPhone} masih berlaku. Silakan masukkan kode tersebut atau kirim ulang dalam ${data.retryAfterSeconds} detik.`
        );
        return;
      }
      if (!resp.ok) {
        if (typeof data.retryAfterSeconds === 'number') {
          setCooldown(data.retryAfterSeconds);
        }
        throw new Error(data.error || 'Gagal mengirim kode OTP WhatsApp.');
      }
      setCooldown(data.resendInSeconds || 45);
      setInfo(
        `Kode OTP 4 angka telah dikirim ke WhatsApp +${normalizedPhone}. Silakan periksa pesan masuk Anda.`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengirim OTP.');
    } finally {
      setSending(false);
    }
  };

  useEffect(() => {
    if (!open) {
      setCode('');
      setError(null);
      setInfo(null);
      return;
    }
    requestOtp();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, normalizedPhone]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setInterval(() => {
      setCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  if (!open) return null;

  const handleVerify = async () => {
    const cleanCode = code.replace(/\D/g, '').slice(0, 4);
    if (cleanCode.length !== 4) {
      setError('Masukkan tepat 4 digit angka kode OTP dari WhatsApp Anda.');
      inputRef.current?.focus();
      return;
    }

    setError(null);
    setVerifying(true);
    try {
      const token = await getIdToken();
      const resp = await fetch('/api/otp/verify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ phone, code: cleanCode }),
      });
      const data = (await resp.json().catch(() => ({}))) as {
        verified?: boolean;
        verificationToken?: string;
        error?: string;
      };
      if (!resp.ok || !data.verified || !data.verificationToken) {
        const errMsg = data.error || 'Kode OTP salah atau sudah tidak berlaku. Periksa kembali kode di WhatsApp Anda.';
        setError(errMsg);
        inputRef.current?.focus();
        inputRef.current?.select();
        return;
      }
      await onVerified(data.verificationToken);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memverifikasi kode OTP.');
      inputRef.current?.focus();
    } finally {
      setVerifying(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      e.stopPropagation();
      if (!verifying) {
        handleVerify();
      }
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0B1220]/65 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="otp-modal-title"
    >
      <div className="w-full max-w-md rounded-2xl border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-900 p-6 space-y-5 shadow-xl">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#F0FDF4] dark:bg-emerald-950 text-[#15803D] dark:text-emerald-400 flex items-center justify-center shrink-0">
              <MessageCircle className="w-5 h-5" />
            </div>
            <div>
              <h2
                id="otp-modal-title"
                className="text-lg font-bold text-[#082B65] dark:text-white"
              >
                Verifikasi WhatsApp OTP
              </h2>
              <p className="text-xs text-[#687386] dark:text-slate-400">
                Nomor tujuan: +{normalizedPhone}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg border border-[#E5EAF1] dark:border-slate-700 flex items-center justify-center text-[#687386] dark:text-slate-400 hover:bg-[#F3F6FA] dark:hover:bg-slate-800"
            aria-label="Tutup dialog OTP"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {sending && (
          <p className="text-xs font-medium text-[#082B65] dark:text-blue-300">
            Mengirim kode OTP 4 digit ke WhatsApp Anda...
          </p>
        )}

        {info && (
          <div className="rounded-lg border border-[#BBF7D0] dark:border-emerald-800 bg-[#F0FDF4] dark:bg-emerald-950/60 px-3.5 py-2.5 text-xs text-[#15803D] dark:text-emerald-300">
            {info}
          </div>
        )}

        <div className="space-y-4">
          <div>
            <label
              htmlFor="otp-code-input"
              className="block text-sm font-semibold text-[#182338] dark:text-slate-200 mb-1.5"
            >
              Masukkan 4 Angka Kode OTP *
            </label>
            <input
              ref={inputRef}
              id="otp-code-input"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={4}
              value={code}
              onChange={(e) => {
                setCode(e.target.value.replace(/\D/g, '').slice(0, 4));
                if (error) setError(null);
              }}
              onKeyDown={handleKeyDown}
              placeholder="Contoh: 4829"
              className={`w-full px-4 py-3 rounded-xl border bg-white dark:bg-slate-800 text-center font-mono text-2xl font-bold tracking-[0.5em] text-[#082B65] dark:text-white focus:outline-2 ${
                error
                  ? 'border-[#DC2626] dark:border-red-500 focus:outline-[#DC2626]'
                  : 'border-[#E5EAF1] dark:border-slate-700 focus:outline-[#082B65]'
              }`}
              autoFocus
            />
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 text-xs text-[#B91C1C] dark:text-red-300 bg-[#FEF2F2] dark:bg-red-950/70 border border-[#FCA5A5] dark:border-red-800 rounded-lg px-3.5 py-3"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#DC2626] dark:text-red-400" />
              <div>
                <p className="font-bold">Verifikasi OTP Gagal</p>
                <p className="mt-0.5">{error}</p>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between gap-3 text-xs">
            <span className="inline-flex items-center gap-1 text-[#687386] dark:text-slate-400">
              <ShieldCheck className="w-3.5 h-3.5 text-[#082B65] dark:text-blue-400" />
              Kode berlaku 5 menit
            </span>
            <button
              type="button"
              disabled={sending || cooldown > 0}
              onClick={requestOtp}
              className="font-semibold text-[#082B65] dark:text-blue-400 hover:text-[#FF8A00] disabled:opacity-50"
            >
              {cooldown > 0 ? `Kirim ulang (${cooldown}s)` : 'Kirim Ulang Kode'}
            </button>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-[#E5EAF1] dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-semibold text-[#687386] dark:text-slate-300 hover:bg-[#F3F6FA] dark:hover:bg-slate-800"
            >
              Batal
            </button>
            <button
              type="button"
              disabled={verifying || code.length !== 4}
              onClick={handleVerify}
              className="px-5 py-2.5 rounded-lg bg-[#FF8A00] text-white text-xs font-semibold hover:bg-[#E67C00] disabled:opacity-50 transition-colors"
            >
              {verifying ? 'Memverifikasi...' : 'Verifikasi & Lanjutkan'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
