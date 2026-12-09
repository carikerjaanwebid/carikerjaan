import { LockKeyhole, ShieldAlert, ShieldCheck, LogIn, RefreshCw } from 'lucide-react';
import { SITE_CONFIG } from '../config/site';
import { useAuth } from '../hooks/useAuth';
import { PWAInstallButton } from '../components/common/PWAInstallButton';

export function LoginPage() {
  const {
    signingIn,
    authError,
    accessDenied,
    signInAsOfficialAdmin,
    clearAuthNotices,
  } = useAuth();

  if (accessDenied) {
    return (
      <main className="min-h-screen bg-[#F6F8FC] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white border border-[#FECACA] rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-[#FEF2F2] text-[#B91C1C] flex items-center justify-center shrink-0">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#B91C1C]">
                Akses Ditolak · 403
              </p>
              <h1 className="text-xl font-extrabold text-[#182338]">Bukan Akun Administrator</h1>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#FEF2F2]/70 border border-[#FECACA] space-y-1.5 text-sm">
            <p className="font-semibold text-[#991B1B]">Akun yang dicoba:</p>
            <p className="font-mono text-xs text-[#182338] break-all">{accessDenied.attemptedEmail}</p>
            <p className="text-xs text-[#7F1D1D] pt-1 leading-relaxed">{accessDenied.reason}</p>
          </div>

          <p className="text-xs text-[#64748B] leading-relaxed">
            Konsol ini terkunci secara ketat di level autentikasi Google dan Firebase Security Rules.
            Pendaftaran akun admin mandiri tidak tersedia.
          </p>

          <div className="space-y-2.5">
            <button
              type="button"
              disabled={signingIn}
              onClick={async () => {
                clearAuthNotices();
                await signInAsOfficialAdmin();
              }}
              className="w-full min-h-12 px-4 rounded-xl bg-[#082B65] text-white text-sm font-semibold hover:bg-[#06204C] inline-flex items-center justify-center gap-2 disabled:opacity-60"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Masuk dengan Akun Admin Resmi</span>
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F6F8FC] flex flex-col items-center justify-center p-4">
      <div className="max-w-md w-full bg-white border border-[#E5EAF1] rounded-2xl p-6 sm:p-8 shadow-xs space-y-6">
        <div className="flex items-center justify-between gap-3 pb-5 border-b border-[#E5EAF1]">
          <img
            src={SITE_CONFIG.brandLogo}
            alt="CariKerjaan.web.id"
            className="h-9 w-auto object-contain"
          />
          <span className="text-[11px] font-bold tracking-wider uppercase text-[#082B65] bg-[#EFF6FF] border border-[#BFDBFE] px-2.5 py-1 rounded">
            Admin Console
          </span>
        </div>

        <div className="space-y-2">
          <div className="flex items-center gap-2 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
            <LockKeyhole className="w-3.5 h-3.5" />
            <span>Akses Terbatas</span>
          </div>
          <h1 className="text-2xl font-extrabold text-[#082B65] leading-tight">
            Masuk Pusat Kendali Administrator
          </h1>
          <p className="text-sm text-[#475569] leading-relaxed">
            Kelola moderasi lowongan, verifikasi perusahaan, berita CariKabar, iklan, laporan, dan
            pengaturan {SITE_CONFIG.name} secara langsung dari smartphone Anda.
          </p>
        </div>

        <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E5EAF1] flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-[#082B65] shrink-0 mt-0.5" />
          <div className="text-xs text-[#475569] leading-relaxed">
            Otentikasi diverifikasi melalui Google OAuth,{' '}
            <span className="font-mono font-semibold text-[#182338]">emailVerified</span>, dan
            Firebase Admin Custom Claims khusus untuk{' '}
            <span className="font-mono font-semibold text-[#082B65] break-all">
              {SITE_CONFIG.adminEmail}
            </span>
            .
          </div>
        </div>

        {authError && (
          <div className="p-3.5 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-xs font-medium text-[#B91C1C] leading-relaxed">
            {authError}
          </div>
        )}

        <div className="space-y-3">
          <button
            type="button"
            disabled={signingIn}
            onClick={() => signInAsOfficialAdmin()}
            className="w-full min-h-12 px-5 rounded-xl bg-[#082B65] hover:bg-[#06204C] text-white text-sm font-semibold inline-flex items-center justify-center gap-2.5 transition-colors disabled:opacity-60 shadow-xs"
          >
            <LogIn className="w-4 h-4" />
            <span>{signingIn ? 'Memverifikasi Akun Google...' : 'Masuk dengan Google Admin'}</span>
          </button>

          <PWAInstallButton />
        </div>
      </div>

      <p className="mt-6 text-[11px] text-[#64748B] text-center">
        CariKerjaan.web.id · Terhubung Langsung ke Database Produksi
      </p>
    </main>
  );
}
