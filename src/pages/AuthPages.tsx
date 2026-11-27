import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Briefcase, Building2, CheckCircle2, Loader2, LogIn, ShieldCheck } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import {
  registerOrUpdateEmployerProfile,
  saveJobSeekerProfile,
} from '../services/firestoreService';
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
      {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <LogIn className="w-4 h-4" />}
      <span>{loading ? 'Menghubungkan ke Google...' : label}</span>
    </button>
  );
}

export function LoginPage() {
  const navigate = useNavigate();
  const { firebaseUser, userAccount, isAdmin, signInWithGoogle, authError, clearAuthError } =
    useAuth();
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    clearAuthError();
  }, [clearAuthError]);

  useEffect(() => {
    if (!firebaseUser) return;
    if (isAdmin) {
      navigate('/admin', { replace: true });
    } else if (userAccount?.role === 'employer') {
      navigate(
        userAccount.profileCompleted ? '/dashboard/penerbit' : '/onboarding/penerbit',
        { replace: true }
      );
    } else if (userAccount?.role === 'job_seeker') {
      navigate(
        userAccount.profileCompleted ? '/dashboard/pencari-kerja' : '/onboarding/pencari-kerja',
        { replace: true }
      );
    }
  }, [firebaseUser, userAccount, isAdmin, navigate]);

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
        navigate(
          res.needsOnboarding ? '/onboarding/pencari-kerja' : '/dashboard/pencari-kerja',
          { replace: true }
        );
      }
    } catch {
      return;
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <SeoHead
        title="Masuk ke Akun Anda — CariKerjaan.web.id"
        description="Masuk ke akun Pencari Kerja atau Penerbit Lowongan CariKerjaan.web.id menggunakan Google Sign-In."
        canonicalPath="/login"
        noindex
      />

      <section className="max-w-lg mx-auto px-4 sm:px-6 py-14">
        <div className="border border-[#E5EAF1] rounded-2xl bg-white p-6 sm:p-8 space-y-6">
          <div className="space-y-2">
            <h1 className="text-2xl font-bold text-[#082B65]">Masuk ke CariKerjaan.web.id</h1>
            <p className="text-sm text-[#687386] leading-relaxed">
              Masuk menggunakan akun Google yang sudah terdaftar sebagai Pencari Kerja atau Penerbit Lowongan.
            </p>
          </div>

          <GoogleButton
            label="Masuk dengan Google"
            loading={submitting}
            onClick={handleLogin}
          />

          {authError && (
            <div className="border border-[#FECACA] bg-[#FEF2F2] rounded-lg p-4 text-sm text-[#B91C1C]">
              {authError}
            </div>
          )}

          <div className="border-t border-[#E5EAF1] pt-5 space-y-3 text-sm text-[#687386]">
            <p>
              Belum punya akun?{' '}
              <Link to="/daftar" className="font-semibold text-[#FF8A00] hover:underline">
                Daftar dan pilih jenis akun terlebih dahulu
              </Link>
            </p>
            <p className="text-xs leading-relaxed">
              Peran Pencari Kerja dan Penerbit Lowongan terpisah secara permanen demi keamanan data pelamar dan validitas perusahaan.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}

export function RegisterPage() {
  const navigate = useNavigate();
  const { firebaseUser, userAccount, isAdmin, signInWithGoogle, authError, clearAuthError } =
    useAuth();
  const [selectedRole, setSelectedRole] = useState<'job_seeker' | 'employer' | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    clearAuthError();
  }, [clearAuthError]);

  useEffect(() => {
    if (!firebaseUser) return;
    if (isAdmin) {
      navigate('/admin', { replace: true });
    } else if (userAccount?.role === 'employer') {
      navigate(
        userAccount.profileCompleted ? '/dashboard/penerbit' : '/onboarding/penerbit',
        { replace: true }
      );
    } else if (userAccount?.role === 'job_seeker') {
      navigate(
        userAccount.profileCompleted ? '/dashboard/pencari-kerja' : '/onboarding/pencari-kerja',
        { replace: true }
      );
    }
  }, [firebaseUser, userAccount, isAdmin, navigate]);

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
        navigate(
          res.needsOnboarding ? '/onboarding/pencari-kerja' : '/dashboard/pencari-kerja',
          { replace: true }
        );
      }
    } catch {
      return;
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <SeoHead
        title="Daftar Akun Baru — CariKerjaan.web.id"
        description="Pilih peran Anda sebagai Pencari Kerja atau Penerbit Lowongan dan daftar mudah dengan Google di CariKerjaan.web.id."
        canonicalPath="/daftar"
      />

      <section className="max-w-2xl mx-auto px-4 sm:px-6 py-12">
        <div className="border border-[#E5EAF1] rounded-2xl bg-white p-6 sm:p-8 space-y-6">
          <div className="space-y-2">
            <h1 className="text-2xl sm:text-3xl font-bold text-[#082B65]">
              Daftar Akun CariKerjaan.web.id
            </h1>
            <p className="text-sm text-[#687386] leading-relaxed">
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
                  ? 'border-[#082B65] bg-[#F3F6FA] ring-2 ring-[#082B65]/20'
                  : 'border-[#E5EAF1] bg-white hover:border-[#082B65]/40'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="w-10 h-10 rounded-lg bg-white border border-[#E5EAF1] text-[#082B65] flex items-center justify-center">
                  <Briefcase className="w-5 h-5" />
                </div>
                {selectedRole === 'job_seeker' && (
                  <CheckCircle2 className="w-5 h-5 text-[#082B65]" />
                )}
              </div>
              <h2 className="text-base font-bold text-[#182338]">Pencari Kerja</h2>
              <p className="text-xs text-[#687386] mt-1.5 leading-relaxed">
                Lengkapi profil pribadi, unggah CV privat, simpan lowongan favorit, dan lamar langsung via WhatsApp perusahaan.
              </p>
            </button>

            <button
              type="button"
              role="radio"
              aria-checked={selectedRole === 'employer'}
              onClick={() => setSelectedRole('employer')}
              className={`text-left border rounded-xl p-5 transition-colors ${
                selectedRole === 'employer'
                  ? 'border-[#FF8A00] bg-[#FFF8F0] ring-2 ring-[#FF8A00]/20'
                  : 'border-[#E5EAF1] bg-white hover:border-[#FF8A00]/50'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="w-10 h-10 rounded-lg bg-white border border-[#E5EAF1] text-[#FF8A00] flex items-center justify-center">
                  <Building2 className="w-5 h-5" />
                </div>
                {selectedRole === 'employer' && (
                  <CheckCircle2 className="w-5 h-5 text-[#FF8A00]" />
                )}
              </div>
              <h2 className="text-base font-bold text-[#182338]">Penerbit Lowongan</h2>
              <p className="text-xs text-[#687386] mt-1.5 leading-relaxed">
                Dapatkan ID perusahaan unik CKWI, ajukan verifikasi instansi, pasang lowongan kerja, dan pantau statistik pelamar.
              </p>
            </button>
          </div>

          <div className="space-y-3 pt-2">
            <p className="text-xs font-semibold text-[#182338]">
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
            <div className="border border-[#FECACA] bg-[#FEF2F2] rounded-lg p-4 text-sm text-[#B91C1C]">
              {authError}
            </div>
          )}

          <div className="border-t border-[#E5EAF1] pt-4 flex items-center justify-between flex-wrap gap-2 text-xs text-[#687386]">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#082B65]" />
              Login aman menggunakan Google OAuth
            </span>
            <Link to="/login" className="text-[#082B65] font-semibold hover:underline">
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
      navigate('/login', { replace: true });
      return;
    }
    if (userAccount?.role === 'employer') {
      navigate('/dashboard/penerbit', { replace: true });
      return;
    }
    if (userAccount?.profileCompleted && jobSeekerProfile) {
      navigate('/dashboard/pencari-kerja', { replace: true });
    }
  }, [loading, firebaseUser, userAccount, jobSeekerProfile, navigate]);

  if (loading || !firebaseUser) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center text-sm text-[#687386]">
        Memuat halaman pendaftaran pencari kerja...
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
        <div className="border-b border-[#E5EAF1] pb-5">
          <p className="text-xs font-semibold text-[#FF8A00]">Langkah Terakhir Pendaftaran</p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#082B65] mt-1">
            Lengkapi Profil Pencari Kerja
          </h1>
          <p className="text-sm text-[#687386] mt-1">
            Lengkapi informasi dasar di bawah ini agar Anda dapat masuk ke Dashboard Pencari Kerja.
          </p>
        </div>

        <div className="border border-[#E5EAF1] rounded-2xl bg-white p-6 sm:p-8">
          <JobSeekerProfileForm
            initialProfile={jobSeekerProfile}
            defaultName={firebaseUser.displayName || ''}
            submitLabel="Selesaikan & Buka Dashboard"
            onSave={async (payload) => {
              await saveJobSeekerProfile(firebaseUser.uid, payload);
              await refreshProfile();
              navigate('/dashboard/pencari-kerja', { replace: true });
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
      <div className="max-w-4xl mx-auto px-4 py-16 text-center text-sm text-[#687386]">
        Memuat halaman pendaftaran perusahaan...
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
        <div className="border-b border-[#E5EAF1] pb-5">
          <p className="text-xs font-semibold text-[#FF8A00]">Registrasi Penerbit Lowongan</p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#082B65] mt-1">
            Lengkapi Profil Perusahaan
          </h1>
          <p className="text-sm text-[#687386] mt-1">
            Setelah profil disimpan, sistem akan membuatkan ID Perusahaan unik (CKWI-XXXXXXXX) untuk instansi Anda.
          </p>
        </div>

        <div className="border border-[#E5EAF1] rounded-2xl bg-white p-6 sm:p-8">
          <EmployerProfileForm
            initialProfile={employerProfile}
            submitLabel="Buat ID Perusahaan & Masuk Dashboard"
            onSave={async (payload) => {
              await registerOrUpdateEmployerProfile(firebaseUser.uid, payload);
              await refreshProfile();
              navigate('/dashboard/penerbit', { replace: true });
            }}
          />
        </div>
      </section>
    </>
  );
}
