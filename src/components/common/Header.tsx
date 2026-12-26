import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Loader2, MapPin, Menu, Moon, RefreshCw, Sun, User, X } from 'lucide-react';
import { SITE_CONFIG } from '../../config/site';
import { useAuth } from '../../hooks/useAuth';
import { useTheme } from '../../hooks/useTheme';
import { useUserLocation } from '../../hooks/useUserLocation';
import { GoogleLogo } from './GoogleLogo';
import { AppSidebar } from './AppSidebar';

function WhatsAppIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.46 0 .1 5.36.1 11.96c0 2.1.55 4.15 1.6 5.96L0 24l6.26-1.64a11.92 11.92 0 0 0 5.8 1.48h.01c6.6 0 11.96-5.36 11.96-11.96 0-3.2-1.25-6.2-3.51-8.4ZM12.07 21.82h-.01a9.89 9.89 0 0 1-5.04-1.38l-.36-.22-3.71.97.99-3.62-.24-.37a9.88 9.88 0 0 1-1.52-5.24c0-5.46 4.44-9.9 9.9-9.9 2.64 0 5.13 1.03 7 2.9a9.84 9.84 0 0 1 2.9 7c0 5.46-4.44 9.9-9.91 9.9Zm5.43-7.42c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.08-.8.37-.27.3-1.05 1.02-1.05 2.49s1.07 2.89 1.22 3.09c.15.2 2.11 3.22 5.11 4.52.71.31 1.27.49 1.7.63.72.23 1.37.2 1.88.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.42-.07-.12-.27-.2-.57-.35Z" />
    </svg>
  );
}

const NAV_ITEMS = [
  { label: 'Beranda', to: '/beranda' },
  { label: 'Cari Lowongan', to: '/lowongan' },
  { label: 'Kategori', to: '/kategori' },
  { label: 'Perusahaan', to: '/perusahaan' },
];

export function Header() {
  const location = useLocation();
  const { firebaseUser, userAccount, jobSeekerProfile, employerProfile, isAdmin } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const {
    city: userCity,
    slug: userCitySlug,
    loading: locLoading,
    error: locError,
    detectLocation,
    clearLocation,
  } = useUserLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [locPopoverOpen, setLocPopoverOpen] = useState(false);
  const locWrapperRef = useRef<HTMLDivElement>(null);

  const userPhotoUrl =
    jobSeekerProfile?.photoUrl ||
    employerProfile?.logoUrl ||
    userAccount?.photoURL ||
    firebaseUser?.photoURL ||
    '';

  const userDisplayName =
    jobSeekerProfile?.fullName ||
    employerProfile?.companyName ||
    userAccount?.displayName ||
    firebaseUser?.displayName ||
    'Profil Saya';

  useEffect(() => {
    setAvatarFailed(false);
  }, [userPhotoUrl]);

  useEffect(() => {
    if (!locPopoverOpen) return;
    const handleOutside = (event: MouseEvent) => {
      if (locWrapperRef.current && !locWrapperRef.current.contains(event.target as Node)) {
        setLocPopoverOpen(false);
      }
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setLocPopoverOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [locPopoverOpen]);

  const handleLocationClick = async () => {
    if (!userCity) {
      setLocPopoverOpen(true);
      await detectLocation();
      return;
    }
    setLocPopoverOpen((prev) => !prev);
  };

  const dashboardPath = isAdmin
    ? '/admin'
    : userAccount?.role === 'employer'
      ? userAccount.profileCompleted
        ? '/dashboard/penerbit'
        : '/onboarding/penerbit'
      : userAccount?.role === 'job_seeker'
        ? userAccount.profileCompleted
          ? '/dashboard/pencari-kerja'
          : '/onboarding/pencari-kerja'
        : '/daftar';

  return (
    <>
      <header className="sticky top-0 z-40 bg-white dark:bg-[#0B1220] border-b border-[#E5E7EB] dark:border-slate-800 shadow-[0_2px_10px_-6px_rgba(15,23,42,0.16)] transition-colors">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 sm:h-[76px] flex items-center justify-between gap-2 sm:gap-4 w-full min-w-0">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0 shrink">
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-slate-900 text-[#0F172A] dark:text-slate-200 hover:bg-[#F8FAFC] dark:hover:bg-slate-800 hover:border-[#1D4ED8]/40 transition-colors shrink-0"
              aria-label="Buka atau tutup sidebar menu"
              aria-expanded={mobileOpen}
              title="Menu Sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>

            <Link
              to="/beranda"
              className="flex items-center min-w-0 shrink focus-visible:outline-2 focus-visible:outline-[#1D4ED8] rounded-none"
              aria-label="Beranda CariKerjaan.web.id"
            >
              <img
                src={isDark ? SITE_CONFIG.headerLogoGifDark : SITE_CONFIG.headerLogoGif}
                alt="CariKerjaan.web.id"
                className="h-10 max-w-[168px] sm:max-w-none sm:h-12 lg:h-[52px] w-auto object-contain object-left rounded-none"
                referrerPolicy="no-referrer"
              />
            </Link>
          </div>

          <nav
            aria-label="Navigasi utama"
            className="hidden md:flex items-center gap-5 lg:gap-6 text-sm font-medium text-[#334155] dark:text-slate-200"
          >
            {NAV_ITEMS.map((item) => {
              const isActive =
                location.pathname === item.to ||
                (item.to === '/beranda' && location.pathname === '/') ||
                (item.to !== '/beranda' && location.pathname.startsWith(item.to));
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`whitespace-nowrap shrink-0 py-1.5 border-b-2 transition-colors ${
                    isActive
                      ? 'border-[#1D4ED8] text-[#1D4ED8] dark:text-blue-400 dark:border-blue-400 font-semibold'
                      : 'border-transparent text-[#475569] dark:text-slate-400 hover:text-[#1D4ED8] dark:hover:text-white'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <div ref={locWrapperRef} className="relative shrink-0">
              <button
                type="button"
                onClick={handleLocationClick}
                aria-label={userCity ? `Lokasi terdeteksi: ${userCity}` : 'Deteksi lokasi perangkat'}
                aria-expanded={locPopoverOpen}
                title={userCity || 'Deteksi Lokasi'}
                className={`relative inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-lg border transition-colors shrink-0 ${
                  userCity
                    ? 'border-[#1D4ED8]/40 bg-[#EFF6FF] dark:bg-blue-950/50 text-[#1D4ED8] dark:text-blue-300 hover:bg-[#DBEAFE] dark:hover:bg-blue-900/50'
                    : 'border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-slate-900 text-[#334155] dark:text-slate-200 hover:bg-[#F8FAFC] dark:hover:bg-slate-800 hover:border-[#1D4ED8]/40'
                }`}
              >
                {locLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <MapPin className="w-4 h-4" />
                )}
                {userCity && !locLoading && (
                  <span
                    aria-hidden="true"
                    className="absolute top-1 right-1 sm:top-1.5 sm:right-1.5 w-2 h-2 rounded-full bg-[#FF8A00] ring-2 ring-white dark:ring-slate-900"
                  />
                )}
              </button>

              {locPopoverOpen && (
                <div
                  role="dialog"
                  aria-label="Informasi lokasi perangkat"
                  className="fixed left-3 right-3 top-[4.35rem] sm:absolute sm:left-auto sm:right-0 sm:top-auto sm:mt-2 sm:w-64 rounded-xl border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-900 shadow-xl p-3.5 z-50 text-left"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="w-8 h-8 rounded-lg bg-[#FFF7ED] dark:bg-amber-950/50 text-[#EA580C] dark:text-amber-300 inline-flex items-center justify-center shrink-0">
                        {locLoading ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <MapPin className="w-4 h-4" />
                        )}
                      </span>
                      <div className="min-w-0">
                        <p className="text-[11px] font-medium text-[#687386] dark:text-slate-400">
                          {locLoading ? 'Mendeteksi...' : 'Lokasi Anda'}
                        </p>
                        <p className="text-sm font-bold text-[#082B65] dark:text-white truncate">
                          {locLoading
                            ? 'Meminta izin lokasi'
                            : userCity || 'Belum terdeteksi'}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setLocPopoverOpen(false)}
                      aria-label="Tutup panel lokasi"
                      className="text-[#687386] hover:text-[#182338] dark:text-slate-400 dark:hover:text-white p-0.5 shrink-0"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {locError && (
                    <p className="mt-2.5 text-xs text-[#B91C1C] dark:text-red-300 bg-[#FEF2F2] dark:bg-red-950/40 border border-[#FECACA] dark:border-red-900 rounded-lg px-2.5 py-2 leading-snug">
                      {locError}
                    </p>
                  )}

                  {userCity && !locLoading && (
                    <p className="mt-2 text-xs text-[#687386] dark:text-slate-400 leading-snug">
                      Lowongan di <span className="font-semibold text-[#182338] dark:text-slate-200">{userCity}</span> diprioritaskan untuk Anda.
                    </p>
                  )}

                  <div className="mt-3 flex flex-col gap-1.5">
                    {userCity && userCitySlug && (
                      <Link
                        to={`/lokasi/${userCitySlug}`}
                        onClick={() => setLocPopoverOpen(false)}
                        className="w-full py-2 px-3 rounded-lg bg-[#082B65] hover:bg-[#06204C] text-white text-xs font-semibold text-center transition-colors"
                      >
                        Lihat Loker di {userCity}
                      </Link>
                    )}

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={locLoading}
                        onClick={async () => {
                          await detectLocation();
                        }}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-semibold text-[#182338] dark:text-slate-200 hover:bg-[#F3F6FA] dark:hover:bg-slate-800 disabled:opacity-60 transition-colors"
                      >
                        <RefreshCw className={`w-3.5 h-3.5 ${locLoading ? 'animate-spin' : ''}`} />
                        <span>{userCity ? 'Perbarui' : 'Deteksi'}</span>
                      </button>

                      {userCity && (
                        <button
                          type="button"
                          onClick={() => {
                            clearLocation();
                            setLocPopoverOpen(false);
                          }}
                          className="py-2 px-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-semibold text-[#B91C1C] dark:text-red-400 hover:bg-[#FEF2F2] dark:hover:bg-red-950/40 transition-colors"
                        >
                          Hapus
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-lg border border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-slate-900 text-[#334155] dark:text-amber-300 hover:bg-[#F8FAFC] dark:hover:bg-slate-800 hover:border-[#1D4ED8]/40 transition-colors shrink-0"
              aria-label={isDark ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
              title={isDark ? 'Mode Terang' : 'Mode Gelap'}
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <a
              href={SITE_CONFIG.whatsappGroupUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Gabung Grup WhatsApp Loker CariKerjaan"
              title="Grup WhatsApp"
              className="inline-flex items-center justify-center gap-1.5 w-9 h-9 sm:w-auto sm:h-10 sm:px-3.5 rounded-lg bg-[#059669] hover:bg-[#047857] text-white text-xs font-semibold whitespace-nowrap shrink-0 transition-colors"
            >
              <WhatsAppIcon className="w-4 h-4 shrink-0" />
              <span className="hidden lg:inline">Grup WhatsApp</span>
            </a>

            {firebaseUser ? (
              <Link
                to={dashboardPath}
                aria-label={`Buka dashboard ${userDisplayName}`}
                title={userDisplayName}
                className="inline-flex items-center justify-center md:gap-2 w-9 h-9 sm:w-10 sm:h-10 md:w-auto md:px-3.5 rounded-full md:rounded-lg bg-white md:bg-[#1D4ED8] dark:bg-slate-800 md:dark:bg-[#1D4ED8] border border-[#E5E7EB] md:border-transparent dark:border-slate-700 text-[#1D4ED8] md:text-white dark:text-slate-100 md:hover:bg-[#1E40AF] transition-colors shrink-0 overflow-hidden"
              >
                {userPhotoUrl && !avatarFailed ? (
                  <img
                    src={userPhotoUrl}
                    alt={userDisplayName}
                    onError={() => setAvatarFailed(true)}
                    className="w-9 h-9 sm:w-10 sm:h-10 md:w-6 md:h-6 rounded-full object-cover shrink-0 border-0 md:border md:border-white/30"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <span className="w-9 h-9 sm:w-10 sm:h-10 md:w-6 md:h-6 rounded-full bg-[#EFF6FF] md:bg-white/15 dark:bg-slate-700 text-[#1D4ED8] md:text-white dark:text-blue-300 inline-flex items-center justify-center text-xs font-bold shrink-0">
                    {userDisplayName.charAt(0).toUpperCase() || <User className="w-4 h-4" />}
                  </span>
                )}
                <span className="hidden md:inline text-sm font-semibold whitespace-nowrap">
                  Dashboard
                </span>
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="hidden md:inline-flex items-center justify-center gap-2 h-10 px-3.5 rounded-lg border border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-slate-900 text-[#0F172A] dark:text-slate-100 text-sm font-semibold hover:border-[#1D4ED8] hover:text-[#1D4ED8] dark:hover:text-blue-400 transition-colors whitespace-nowrap shrink-0"
                >
                  <GoogleLogo className="w-4 h-4 shrink-0" />
                  <span>Masuk / Daftar</span>
                </Link>
                <Link
                  to="/daftar"
                  className="hidden xl:inline-flex items-center justify-center h-10 px-4 rounded-lg bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-sm font-semibold shadow-sm transition-colors whitespace-nowrap shrink-0"
                >
                  Pasang Lowongan
                </Link>
              </>
            )}

          </div>
        </div>
      </header>

      <AppSidebar
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        dashboardPath={dashboardPath}
      />
    </>
  );
}
