import { CheckCircle2, Loader2 } from 'lucide-react';
import { GoogleLogo } from './GoogleLogo';
import type { AuthProcessStage } from '../../hooks/useAuth';

interface AuthLoadingModalProps {
  open: boolean;
  mode: 'login' | 'register';
  role?: 'job_seeker' | 'employer' | null;
  stage: AuthProcessStage;
}

export function AuthLoadingModal({
  open,
  mode,
  role,
  stage,
}: AuthLoadingModalProps) {
  if (!open) return null;

  const isCreating = stage === 'creating_account';
  const isAccountStepDone = stage === 'loading_profile' || stage === 'redirecting';

  const heading =
    mode === 'register'
      ? role === 'employer'
        ? 'Menyiapkan Akun Penerbit'
        : 'Menyiapkan Akun Pencari Kerja'
      : 'Memproses Masuk Akun';

  const description =
    mode === 'register'
      ? 'Akun Google Anda berhasil dipilih. Kami sedang mendaftarkan akun dan menyiapkan langkah berikutnya.'
      : 'Akun Google Anda berhasil dipilih. Kami sedang memverifikasi data akun dan memuat profil Anda.';

  const step2Label = isAccountStepDone
    ? mode === 'register'
      ? 'Akun berhasil disiapkan'
      : 'Data akun terverifikasi'
    : isCreating
      ? role === 'employer'
        ? 'Mendaftarkan akun Penerbit Lowongan...'
        : 'Mendaftarkan akun Pencari Kerja...'
      : 'Memeriksa data akun terdaftar...';

  const step3Label =
    stage === 'redirecting'
      ? 'Mengarahkan ke halaman tujuan...'
      : stage === 'loading_profile'
        ? 'Memuat profil dan preferensi akun...'
        : 'Menyiapkan halaman tujuan';

  const isStep3Active = stage === 'loading_profile' || stage === 'redirecting';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-loading-modal-title"
      aria-live="polite"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/55 dark:bg-slate-950/75 backdrop-blur-xs"
    >
      <div className="w-full max-w-sm rounded-2xl border border-[#E5EAF1] dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl p-6 sm:p-7 text-center space-y-5">
        <div className="relative w-16 h-16 mx-auto flex items-center justify-center">
          <div
            className="absolute inset-0 rounded-full border-[3px] border-[#E5EAF1] dark:border-slate-800"
            aria-hidden="true"
          />
          <div
            className="absolute inset-0 rounded-full border-[3px] border-transparent border-t-[#082B65] border-r-[#FF8A00] dark:border-t-sky-400 dark:border-r-[#FF8A00] animate-spin"
            aria-hidden="true"
          />
          <div className="w-10 h-10 rounded-full bg-white dark:bg-slate-800 border border-[#E5EAF1] dark:border-slate-700 flex items-center justify-center shadow-xs">
            <GoogleLogo className="w-5 h-5" />
          </div>
        </div>

        <div className="space-y-1.5">
          <h2
            id="auth-loading-modal-title"
            className="text-lg font-bold text-[#082B65] dark:text-white"
          >
            {heading}
          </h2>
          <p className="text-xs sm:text-sm text-[#687386] dark:text-slate-300 leading-relaxed">
            {description}
          </p>
        </div>

        <div className="rounded-xl border border-[#E5EAF1] dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-800/60 p-3.5 space-y-2.5 text-left">
          <div className="flex items-center gap-2.5 text-xs font-medium text-[#15803D] dark:text-emerald-400">
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Akun Google berhasil dipilih</span>
          </div>

          <div
            className={`flex items-center gap-2.5 text-xs font-medium ${
              isAccountStepDone
                ? 'text-[#15803D] dark:text-emerald-400'
                : 'text-[#082B65] dark:text-sky-300'
            }`}
          >
            {isAccountStepDone ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            ) : (
              <Loader2 className="w-4 h-4 shrink-0 animate-spin text-[#FF8A00]" aria-hidden="true" />
            )}
            <span>{step2Label}</span>
          </div>

          <div
            className={`flex items-center gap-2.5 text-xs font-medium ${
              isStep3Active
                ? 'text-[#082B65] dark:text-sky-300'
                : 'text-[#687386] dark:text-slate-400'
            }`}
          >
            {isStep3Active ? (
              <Loader2 className="w-4 h-4 shrink-0 animate-spin text-[#FF8A00]" aria-hidden="true" />
            ) : (
              <span
                className="w-4 h-4 rounded-full border border-[#CBD5E1] dark:border-slate-600 shrink-0"
                aria-hidden="true"
              />
            )}
            <span>{step3Label}</span>
          </div>
        </div>

        <p className="text-[11px] text-[#687386] dark:text-slate-400">
          Mohon jangan menutup halaman ini sampai proses selesai.
        </p>
      </div>
    </div>
  );
}
