import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, Moon, Sun, User } from 'lucide-react';
import { SITE_CONFIG } from '../../config/site';
import { useAuth } from '../../hooks/useAuth';
import { useTheme } from '../../hooks/useTheme';
import { GoogleLogo } from './GoogleLogo';
import { MobileNav } from './MobileNav';

function WhatsAppIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.46 0 .1 5.36.1 11.96c0 2.1.55 4.15 1.6 5.96L0 24l6.26-1.64a11.92 11.92 0 0 0 5.8 1.48h.01c6.6 0 11.96-5.36 11.96-11.96 0-3.2-1.25-6.2-3.51-8.4ZM12.07 21.82h-.01a9.89 9.89 0 0 1-5.04-1.38l-.36-.22-3.71.97.99-3.62-.24-.37a9.88 9.88 0 0 1-1.52-5.24c0-5.46 4.44-9.9 9.9-9.9 2.64 0 5.13 1.03 7 2.9a9.84 9.84 0 0 1 2.9 7c0 5.46-4.44 9.9-9.91 9.9Zm5.43-7.42c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.08-.8.37-.27.3-1.05 1.02-1.05 2.49s1.07 2.89 1.22 3.09c.15.2 2.11 3.22 5.11 4.52.71.31 1.27.49 1.7.63.72.23 1.37.2 1.88.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.42-.07-.12-.27-.2-.57-.35Z" />
    </svg>
  );
}

const NAV_ITEMS = [
  { label: 'Beranda', to: '/beranda' },
  { label: 'Lowongan', to: '/lowongan' },
  { label: 'Perusahaan', to: '/perusahaan' },
  { label: 'CariKabar', to: '/carikabar' },
  { label: 'CariAI', to: '/cariai' },
  { label: 'Artikel', to: '/artikel' },
  { label: 'Laporkan', to: '/laporan' },
];

export function Header() {
  const location = useLocation();
  const { firebaseUser, userAccount, jobSeekerProfile, employerProfile, isAdmin } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);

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
      <header className="sticky top-0 z-40 bg-white dark:bg-[#0B1220] border-b border-[#E5EAF1] dark:border-slate-800 transition-colors">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-2 sm:gap-6">
          <Link
            to="/beranda"
            className="flex items-center shrink-0 focus-visible:outline-2 focus-visible:outline-[#082B65] rounded-none"
            aria-label="Beranda CariKerjaan.web.id"
          >
            <img
              src={isDark ? SITE_CONFIG.headerLogoGifDark : SITE_CONFIG.headerLogoGif}
              alt="CariKerjaan.web.id"
              className="h-9 sm:h-12 lg:h-14 w-auto object-contain rounded-none"
              referrerPolicy="no-referrer"
            />
          </Link>

          <nav
            aria-label="Navigasi utama"
            className="hidden md:flex items-center gap-5 lg:gap-6 text-sm font-medium text-[#182338] dark:text-slate-200"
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
                  className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                    isActive
                      ? 'border-[#FF8A00] text-[#082B65] dark:text-white font-semibold'
                      : 'border-transparent text-[#687386] dark:text-slate-400 hover:text-[#082B65] dark:hover:text-white'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-900 text-[#082B65] dark:text-amber-300 hover:bg-[#F3F6FA] dark:hover:bg-slate-800 transition-colors shrink-0"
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
              className="inline-flex items-center justify-center gap-1.5 h-9 sm:h-10 px-2.5 sm:px-3.5 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-white text-[11px] sm:text-xs font-bold tracking-wide whitespace-nowrap shrink-0 transition-colors"
            >
              <WhatsAppIcon className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">Grup WhatsApp</span>
              <span className="sm:hidden">Grup WA</span>
            </a>

            {firebaseUser ? (
              <Link
                to={dashboardPath}
                aria-label={`Buka dashboard ${userDisplayName}`}
                title={userDisplayName}
                className="inline-flex items-center justify-center md:gap-2 w-9 h-9 sm:w-10 sm:h-10 md:w-auto md:px-3 md:pr-4 rounded-full md:rounded-lg bg-white md:bg-[#082B65] dark:bg-slate-800 md:dark:bg-[#082B65] border border-[#E5EAF1] md:border-transparent dark:border-slate-700 text-[#082B65] md:text-white dark:text-slate-100 md:hover:bg-[#06204C] transition-colors shrink-0 overflow-hidden"
              >
                {userPhotoUrl && !avatarFailed ? (
                  <img
                    src={userPhotoUrl}
                    alt={userDisplayName}
                    onError={() => setAvatarFailed(true)}
                    className="w-9 h-9 sm:w-10 sm:h-10 md:w-7 md:h-7 rounded-full object-cover shrink-0 border-0 md:border md:border-white/30"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <span className="w-9 h-9 sm:w-10 sm:h-10 md:w-7 md:h-7 rounded-full bg-[#EFF6FF] md:bg-white/15 dark:bg-slate-700 text-[#082B65] md:text-white dark:text-blue-300 inline-flex items-center justify-center text-xs font-bold shrink-0">
                    {userDisplayName.charAt(0).toUpperCase() || <User className="w-4 h-4" />}
                  </span>
                )}
                <span className="hidden md:inline text-sm font-semibold whitespace-nowrap">
                  Dashboard Saya
                </span>
              </Link>
            ) : (
              <Link
                to="/login"
                className="hidden md:inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-[#FF8A00] text-white text-sm font-semibold hover:bg-[#E67C00] transition-colors whitespace-nowrap shrink-0"
              >
                <span className="w-5 h-5 rounded-full bg-white flex items-center justify-center shrink-0">
                  <GoogleLogo className="w-3.5 h-3.5" />
                </span>
                <span>Masuk / Daftar</span>
              </Link>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="md:hidden inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-[#082B65] dark:text-slate-200 hover:bg-[#F3F6FA] dark:hover:bg-slate-800 transition-colors shrink-0"
              aria-label="Buka menu navigasi"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      <MobileNav
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        navItems={NAV_ITEMS}
        dashboardPath={dashboardPath}
        isAuthenticated={Boolean(firebaseUser)}
      />
    </>
  );
}
