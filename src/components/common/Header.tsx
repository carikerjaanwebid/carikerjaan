import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Crown, Menu, Moon, Sun, UserCheck } from 'lucide-react';
import { SITE_CONFIG } from '../../config/site';
import { useAuth } from '../../hooks/useAuth';
import { useTheme } from '../../hooks/useTheme';
import { usePriority } from '../priority/PriorityContext';
import { GoogleLogo } from './GoogleLogo';
import { MobileNav } from './MobileNav';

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
  const { firebaseUser, userAccount, isAdmin } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const { isActivePremium, openModal } = usePriority();
  const [mobileOpen, setMobileOpen] = useState(false);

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
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-3 sm:gap-6">
          <Link
            to="/beranda"
            className="flex items-center shrink-0 focus-visible:outline-2 focus-visible:outline-[#082B65] rounded-none"
            aria-label="Beranda CariKerjaan.web.id"
          >
            <img
              src={isDark ? SITE_CONFIG.headerLogoGifDark : SITE_CONFIG.headerLogoGif}
              alt="CariKerjaan.web.id"
              className="h-10 sm:h-12 lg:h-14 w-auto object-contain rounded-none"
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

          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={openModal}
              aria-label={
                isActivePremium
                  ? 'Lihat status langganan PREMIUM AKTIF CariKerjaan PRIORITY'
                  : 'Buka penawaran langganan CariKerjaan PRIORITY'
              }
              className={
                isActivePremium
                  ? 'inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-lg bg-[#082B65] border border-[#F59E0B] text-amber-300 text-[11px] sm:text-xs font-extrabold tracking-wide whitespace-nowrap shrink-0 hover:bg-[#06204C] transition-colors cursor-pointer'
                  : 'inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-lg bg-[#FFFBEB] dark:bg-amber-950/50 border border-[#F59E0B] text-[#92400E] dark:text-amber-300 text-[11px] sm:text-xs font-extrabold tracking-wide whitespace-nowrap shrink-0 hover:bg-[#FEF3C7] dark:hover:bg-amber-900/60 transition-colors cursor-pointer'
              }
            >
              <Crown className="w-3.5 h-3.5 shrink-0 text-[#F59E0B]" aria-hidden="true" />
              <span>{isActivePremium ? 'PREMIUM AKTIF' : 'PRIORITY'}</span>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-900 text-[#082B65] dark:text-amber-300 hover:bg-[#F3F6FA] dark:hover:bg-slate-800 transition-colors shrink-0"
              aria-label={isDark ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
              title={isDark ? 'Mode Terang' : 'Mode Gelap'}
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {firebaseUser ? (
              <Link
                to={dashboardPath}
                className="hidden md:inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#082B65] text-white text-sm font-semibold hover:bg-[#06204C] transition-colors whitespace-nowrap shrink-0"
              >
                <UserCheck className="w-4 h-4" />
                Dashboard Saya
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
              className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-[#082B65] dark:text-slate-200 hover:bg-[#F3F6FA] dark:hover:bg-slate-800 transition-colors shrink-0"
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
