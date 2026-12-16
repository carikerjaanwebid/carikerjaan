import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Briefcase, Building2, CheckCircle2, Loader2, ShieldCheck } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { SITE_CONFIG } from '../config/site';
import {
  registerOrUpdateEmployerProfile,
  saveJobSeekerProfile,
} from '../services/firestoreService';
import { sanitizeInternalRedirect } from '../utils/format';
import { AuthLoadingModal } from '../components/common/AuthLoadingModal';
import { GoogleLogo } from '../components/common/GoogleLogo';
import { LoadingSkeleton } from '../components/common/LoadingSkeleton';
import { SeoHead } from '../components/common/SeoHead';
import { JobSeekerProfileForm } from '../components/forms/JobSeekerProfileForm';
import { EmployerProfileForm } from '../components/forms/EmployerProfileForm';

function GoogleButton({
  label,
  disabled,
  loading,
  onClick,
}: {
  label: string;
  disabled?: boolean;
  loading: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      disabled={disabled || loading}
      onClick={onClick}
      className="w-full inline-flex items-center justify-center gap-3 px-5 py-3 rounded-lg bg-[#082B65] text-white text-sm font-semibold hover:bg-[#06204C] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
    >
      <span className="w-6 h-6 rounded-full bg-white flex items-center justify-center shrink-0">
        {loading ? (
          <Loader2 className="w-4 h-4 text-[#082B65] animate-spin" aria-hidden="true" />
        ) : (
          <GoogleLogo className="w-4 h-4" />
        )}
      </span>
      <span>{loading ? 'Menghubungkan ke Google...' : label}</span>
    </button>
  );
}

export function LoginPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTarget = sanitizeInternalRedirect(searchParams.get('redirect'));
  const {
    firebaseUser,
    userAccount,
    isAdmin,
    authStage,
    signInWithGoogle,
    authError,
    clearAuthError,
    clearAuthStage,
  } = useAuth();
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    clearAuthError();
    clearAuthStage();
    return () => {
      clearAuthStage();
    };
  }, [clearAuthError, clearAuthStage]);

  useEffect(() => {
    if (submitting || authStage !== 'idle' || !firebaseUser) return;
    if (isAdmin) {
      navigate('/admin', { replace: true });
    } else if (userAccount?.role === 'employer') {
      navigate(
        userAccount.profileCompleted ? '/dashboard/penerbit' : '/onboarding/penerbit',
        { replace: true }
      );
    } else if (userAccount?.role === 'job_seeker') {
      if (userAccount.profileCompleted) {
        navigate(redirectTarget || '/dashboard/pencari-kerja', { replace: true });
      } else {
        navigate(
          redirectTarget
            ? `/onboarding/pencari-kerja?redirect=${encodeURIComponent(redirectTarget)}`
            : '/onboarding/pencari-kerja',
          { replace: true }
        );
      }
    }
  }, [submitting, authStage, firebaseUser, userAccount, isAdmin, navigate, redirectTarget]);

  const handleLogin = async () => {
    setSubmitting(true);
    try {
      const res = await signInWithGoogle();
      if (res.isAdmin) {
        navigate('/admin', { replace: true });
      } else if (res.role === 'employer') {
        navigate(
          res.needsOnboarding ? '/onboarding/penerbit' : '/dashboard/penerbit',
          { replace: true }
        );
      } else if (res.role === 'job_seeker') {
        if (res.needsOnboarding) {
          navigate(
            redirectTarget
              ? `/onboarding/pencari-kerja?redirect=${encodeURIComponent(redirectTarget)}`
              : '/onboarding/pencari-kerja',
            { replace: true }
          );
        } else {
          navigate(redirectTarget || '/dashboard/pencari-kerja', { replace: true });
        }
      }
    } catch {
      return;
    } finally {
      clearAuthStage();
      setSubmitting(false);
    }
  };

  const registerHref = redirectTarget
    ? `/daftar?role=job_seeker&redirect=${encodeURIComponent(redirectTarget)}`
    : '/daftar';

  const showPostGooglePopup =
    authStage === 'verifying_account' ||
    authStage === 'creating_account' ||
    authStage === 'loading_profile' ||
    authStage === 'redirecting';

  return (
    <>
      <AuthLoadingModal
        open={showPostGooglePopup}
        mode="login"
        stage={authStage}
      />
      <SeoHead
        title="Login CariKerjaan.web.id — Masuk ke Akun Pencari Kerja"
        description="Login ke CariKerjaan.web.id untuk mengakses akun pencari kerja, menemukan lowongan terbaru, mengelola profil, dan mendapatkan informasi pekerjaan di Indonesia."
        keywords="carikerjaan web id login, carikerjaan login, login carikerjaan, masuk akun carikerjaan, carikerjaan web id masuk, login pencari kerja"
        canonicalPath="/login"
        structuredData={[
          {
            '@context': 'https://schema.org',
            '@type': 'WebPage',
            name: 'Login CariKerjaan.web.id — Masuk ke Akun Pencari Kerja',
            url: `${SITE_CONFIG.domain}/login`,
            description:
              'Login ke CariKerjaan.web.id untuk mengakses akun pencari kerja, menemukan lowongan terbaru, mengelola profil, dan mendapatkan informasi pekerjaan di Indonesia.',
            inLanguage: 'id-ID',
          },
          {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              {
                '@type': 'ListItem',
                position: 1,
                name: 'Beranda',
                item: `${SITE_CONFIG.domain}/beranda`,
              },
              {
                '@type': 'ListItem',
                position: 2,
                name: 'Login Akun',
                item: `${SITE_CONFIG.domain}/login`,
              },
            ],
          },
        ]}
      />

      <section className="max-w-lg mx-auto px-4 sm:px-6 py-14">
        <div className="border border-[#E5EAF1] dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900 p-6 sm:p-8 space-y-6">
          <div className="space-y-2">
            <h1 className="text-2xl font-bold text-[#082B65] dark:text-white">
              Login Akun CariKerjaan.web.id
            </h1>
            <p className="text-sm text-[#687386] dark:text-slate-400 leading-relaxed">
              Masuk ke akun CariKerjaan.web.id untuk menemukan informasi lowongan kerja terbaru di Indonesia, mengelola profil pencari kerja, dan mendapatkan akses ke berbagai fitur pencarian pekerjaan.
            </p>
          </div>

          <GoogleButton
            label="Masuk dengan Google"
            loading={submitting}
            onClick={handleLogin}
          />

          {authError && (
            <div className="border border-[#FECACA] dark:border-red-900 bg-[#FEF2F2] dark:bg-red-950/60 rounded-lg p-4 text-sm text-[#B91C1C] dark:text-red-300">
              {authError}
            </div>
          )}

          <div className="border-t border-[#E5EAF1] dark:border-slate-800 pt-5 space-y-3 text-sm text-[#687386] dark:text-slate-400">
            <p>
              Belum punya akun?{' '}
              <Link to={registerHref} className="font-semibold text-[#FF8A00] hover:underline">
                Daftar dan pilih jenis akun terlebih dahulu
              </Link>
            </p>
            <p className="text-xs leading-relaxed">
              Peran Pencari Kerja dan Penerbit Lowongan terpisah secara permanen demi keamanan data pelamar dan validitas perusahaan.
            </p>
            <nav
              aria-label="Navigasi bantuan halaman login"
              className="pt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-medium"
            >
              <Link to="/beranda" className="text-[#082B65] dark:text-blue-400 hover:underline">
                Beranda
              </Link>
              <Link to="/lowongan" className="text-[#082B65] dark:text-blue-400 hover:underline">
                Daftar Lowongan
              </Link>
              <Link to={registerHref} className="text-[#082B65] dark:text-blue-400 hover:underline">
                Registrasi Akun
              </Link>
              <Link to="/kontak" className="text-[#082B65] dark:text-blue-400 hover:underline">
                Bantuan & Kontak
              </Link>
            </nav>
          </div>
        </div>
      </section>
    </>
  );
}

export function RegisterPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTarget = sanitizeInternalRedirect(searchParams.get('redirect'));
  const roleParam = searchParams.get('role');
  const initialRole: 'job_seeker' | 'employer' | null =
    roleParam === 'job_seeker' || roleParam === 'employer' ? roleParam : null;
  const {
    firebaseUser,
    userAccount,
    isAdmin,
    authStage,
    signInWithGoogle,
    authError,
    clearAuthError,
    clearAuthStage,
  } = useAuth();
  const [selectedRole, setSelectedRole] = useState<'job_seeker' | 'employer' | null>(initialRole);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    clearAuthError();
    clearAuthStage();
    return () => {
      clearAuthStage();
    };
  }, [clearAuthError, clearAuthStage]);

  useEffect(() => {
    if (submitting || authStage !== 'idle' || !firebaseUser) return;
    if (isAdmin) {
      navigate('/admin', { replace: true });
    } else if (userAccount?.role === 'employer') {
      navigate(
        userAccount.profileCompleted ? '/dashboard/penerbit' : '/onboarding/penerbit',
        { replace: true }
      );
    } else if (userAccount?.role === 'job_seeker') {
      if (userAccount.profileCompleted) {
        navigate(redirectTarget || '/dashboard/pencari-kerja', { replace: true });
      } else {
        navigate(
          redirectTarget
            ? `/onboarding/pencari-kerja?redirect=${encodeURIComponent(redirectTarget)}`
            : '/onboarding/pencari-kerja',
          { replace: true }
        );
      }
    }
  }, [submitting, authStage, firebaseUser, userAccount, isAdmin, navigate, redirectTarget]);

  const handleRegister = async () => {
    if (!selectedRole) return;
    setSubmitting(true);
    try {
      const res = await signInWithGoogle({ selectedRole });
      if (res.role === 'employer') {
        navigate(
          res.needsOnboarding ? '/onboarding/penerbit' : '/dashboard/penerbit',
          { replace: true }
        );
      } else if (res.role === 'job_seeker') {
        if (res.needsOnboarding) {
          navigate(
            redirectTarget
              ? `/onboarding/pencari-kerja?redirect=${encodeURIComponent(redirectTarget)}`
              : '/onboarding/pencari-kerja',
            { replace: true }
          );
        } else {
          navigate(redirectTarget || '/dashboard/pencari-kerja', { replace: true });
        }
      }
    } catch {
      return;
    } finally {
      clearAuthStage();
      setSubmitting(false);
    }
  };

  const loginHref = redirectTarget
    ? `/login?redirect=${encodeURIComponent(redirectTarget)}`
    : '/login';

  const showPostGooglePopup =
    authStage === 'verifying_account' ||
    authStage === 'creating_account' ||
    authStage === 'loading_profile' ||
    authStage === 'redirecting';

  return (
    <>
      <AuthLoadingModal
        open={showPostGooglePopup}
        mode="register"
        role={selectedRole}
        stage={authStage}
      />
      <SeoHead
        title="Daftar Akun Baru — CariKerjaan.web.id"
        description="Pilih peran Anda sebagai Pencari Kerja atau Penerbit Lowongan dan daftar mudah dengan Google di CariKerjaan.web.id."
        canonicalPath="/daftar"
      />

      <section className="max-w-2xl mx-auto px-4 sm:px-6 py-12">
        <div className="border border-[#E5EAF1] dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900 p-6 sm:p-8 space-y-6">
          <div className="space-y-2">
            <h1 className="text-2xl sm:text-3xl font-bold text-[#082B65] dark:text-white">
              Daftar Akun CariKerjaan.web.id
            </h1>
            <p className="text-sm text-[#687386] dark:text-slate-400 leading-relaxed">
              Langkah 1: Pilih peran akun Anda terlebih dahulu. Satu email Google hanya dapat terdaftar untuk satu peran secara permanen.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4" role="radiogroup" aria-label="Pilih jenis akun">
            <button
              type="button"
              role="radio"
              aria-checked={selectedRole === 'job_seeker'}
              onClick={() => setSelectedRole('job_seeker')}
              className={`text-left border rounded-xl p-5 transition-colors ${
                selectedRole === 'job_seeker'
                  ? 'border-[#082B65] bg-[#F3F6FA] dark:bg-slate-800 ring-2 ring-[#082B65]/20'
                  : 'border-[#E5EAF1] dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-[#082B65]/40'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="w-10 h-10 rounded-lg bg-white dark:bg-slate-800 border border-[#E5EAF1] dark:border-slate-700 text-[#082B65] dark:text-blue-400 flex items-center justify-center">
                  <Briefcase className="w-5 h-5" />
                </div>
                {selectedRole === 'job_seeker' && (
                  <CheckCircle2 className="w-5 h-5 text-[#082B65] dark:text-blue-400" />
                )}
              </div>
              <h2 className="text-base font-bold text-[#182338] dark:text-white">Pencari Kerja</h2>
              <p className="text-xs text-[#687386] dark:text-slate-400 mt-1.5 leading-relaxed">
                Lengkapi profil pribadi, unggah CV privat, dan lamar lowongan kerja melalui WhatsApp, Email, maupun tautan resmi perusahaan.
              </p>
            </button>

            <button
              type="button"
              role="radio"
              aria-checked={selectedRole === 'employer'}
              onClick={() => setSelectedRole('employer')}
              className={`text-left border rounded-xl p-5 transition-colors ${
                selectedRole === 'employer'
                  ? 'border-[#FF8A00] bg-[#FFF8F0] dark:bg-amber-950/30 ring-2 ring-[#FF8A00]/20'
                  : 'border-[#E5EAF1] dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-[#FF8A00]/50'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="w-10 h-10 rounded-lg bg-white dark:bg-slate-800 border border-[#E5EAF1] dark:border-slate-700 text-[#FF8A00] flex items-center justify-center">
                  <Building2 className="w-5 h-5" />
                </div>
                {selectedRole === 'employer' && (
                  <CheckCircle2 className="w-5 h-5 text-[#FF8A00]" />
                )}
              </div>
              <h2 className="text-base font-bold text-[#182338] dark:text-white">Penerbit Lowongan</h2>
              <p className="text-xs text-[#687386] dark:text-slate-400 mt-1.5 leading-relaxed">
                Dapatkan ID perusahaan unik CKWI, pasang lowongan kerja, dan kelola pelamar.
              </p>
            </button>
          </div>

          <div className="space-y-3 pt-2">
            <p className="text-xs font-semibold text-[#182338] dark:text-slate-200">
              Langkah 2: Lanjutkan otentikasi Google
            </p>
            <GoogleButton
              label={
                selectedRole === 'job_seeker'
                  ? 'Daftar Pencari Kerja dengan Google'
                  : selectedRole === 'employer'
                    ? 'Daftar Penerbit Lowongan dengan Google'
                    : 'Pilih Jenis Akun Terlebih Dahulu'
              }
              disabled={!selectedRole}
              loading={submitting}
              onClick={handleRegister}
            />
          </div>

          {authError && (
            <div className="border border-[#FECACA] dark:border-red-900 bg-[#FEF2F2] dark:bg-red-950/60 rounded-lg p-4 text-sm text-[#B91C1C] dark:text-red-300">
              {authError}
            </div>
          )}

          <div className="border-t border-[#E5EAF1] dark:border-slate-800 pt-4 flex items-center justify-between flex-wrap gap-2 text-xs text-[#687386] dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#082B65] dark:text-blue-400" />
              Login aman menggunakan Google OAuth
            </span>
            <Link to={loginHref} className="text-[#082B65] dark:text-blue-400 font-semibold hover:underline">
              Sudah punya akun? Masuk di sini
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

export function JobSeekerOnboardingPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTarget = sanitizeInternalRedirect(searchParams.get('redirect'));
  const {
    firebaseUser,
    userAccount,
    jobSeekerProfile,
    loading,
    refreshProfile,
  } = useAuth();

  useEffect(() => {
    if (loading) return;
    if (!firebaseUser) {
      navigate(
        redirectTarget
          ? `/daftar?role=job_seeker&redirect=${encodeURIComponent(redirectTarget)}`
          : '/login',
        { replace: true }
      );
      return;
    }
    if (userAccount?.role === 'employer') {
      navigate('/dashboard/penerbit', { replace: true });
      return;
    }
    if (userAccount?.profileCompleted && jobSeekerProfile) {
      navigate(redirectTarget || '/dashboard/pencari-kerja', { replace: true });
    }
  }, [loading, firebaseUser, userAccount, jobSeekerProfile, navigate, redirectTarget]);

  if (loading || !firebaseUser) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12">
        <LoadingSkeleton variant="detail" />
      </div>
    );
  }

  return (
    <>
      <SeoHead
        title="Lengkapi Profil Pencari Kerja"
        description="Lengkapi biodata pencari kerja Anda untuk mulai melamar lowongan kerja di CariKerjaan.web.id."
        canonicalPath="/onboarding/pencari-kerja"
        noindex
      />
      <section className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-6">
        <div className="border-b border-[#E5EAF1] dark:border-slate-800 pb-5">
          <p className="text-xs font-semibold text-[#FF8A00]">Langkah Terakhir Pendaftaran</p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#082B65] dark:text-white mt-1">
            Lengkapi Profil Pencari Kerja
          </h1>
          <p className="text-sm text-[#687386] dark:text-slate-400 mt-1">
            Isi biodata lengkap Anda agar proses lamaran ke perusahaan berjalan cepat dan profesional.
          </p>
        </div>

        <div className="border border-[#E5EAF1] dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900 p-6 sm:p-8">
          <JobSeekerProfileForm
            initialProfile={jobSeekerProfile}
            defaultName={firebaseUser.displayName || ''}
            submitLabel={redirectTarget ? 'Simpan & Lanjutkan Melamar' : 'Simpan & Buka Dashboard'}
            onSave={async (payload) => {
              await saveJobSeekerProfile(firebaseUser.uid, payload);
              const fresh = await refreshProfile();
              if (fresh.account?.profileCompleted && fresh.jobSeekerProfile) {
                navigate(redirectTarget || '/dashboard/pencari-kerja', { replace: true });
              }
            }}
          />
        </div>
      </section>
    </>
  );
}

export function EmployerOnboardingPage() {
  const navigate = useNavigate();
  const {
    firebaseUser,
    userAccount,
    employerProfile,
    loading,
    refreshProfile,
  } = useAuth();

  useEffect(() => {
    if (loading) return;
    if (!firebaseUser) {
      navigate('/login', { replace: true });
      return;
    }
    if (userAccount?.role === 'job_seeker') {
      navigate('/dashboard/pencari-kerja', { replace: true });
      return;
    }
    if (userAccount?.profileCompleted && employerProfile) {
      navigate('/dashboard/penerbit', { replace: true });
    }
  }, [loading, firebaseUser, userAccount, employerProfile, navigate]);

  if (loading || !firebaseUser) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12">
        <LoadingSkeleton variant="detail" />
      </div>
    );
  }

  return (
    <>
      <SeoHead
        title="Lengkapi Profil Perusahaan"
        description="Lengkapi data perusahaan untuk memperoleh ID CKWI unik dan mulai memasang lowongan di CariKerjaan.web.id."
        canonicalPath="/onboarding/penerbit"
        noindex
      />
      <section className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-6">
        <div className="border-b border-[#E5EAF1] dark:border-slate-800 pb-5">
          <p className="text-xs font-semibold text-[#FF8A00]">Registrasi Penerbit Lowongan</p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#082B65] dark:text-white mt-1">
            Lengkapi Profil Perusahaan
          </h1>
          <p className="text-sm text-[#687386] dark:text-slate-400 mt-1">
            Setelah simpan profil, sistem akan membuatkan ID Perusahaan unik (CKWI-XXXXXXXX) untuk perusahaan Anda.
          </p>
        </div>

        <div className="border border-[#E5EAF1] dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900 p-6 sm:p-8">
          <EmployerProfileForm
            initialProfile={employerProfile}
            submitLabel="Simpan & Buat ID Perusahaan"
            onSave={async (payload) => {
              await registerOrUpdateEmployerProfile(firebaseUser.uid, payload);
              const fresh = await refreshProfile();
              if (fresh.account?.profileCompleted && fresh.employerProfile) {
                navigate('/dashboard/penerbit', { replace: true });
              }
            }}
          />
        </div>
      </section>
    </>
  );
}
