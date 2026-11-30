import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, UserCheck } from 'lucide-react';
import { SITE_CONFIG } from '../../config/site';
import { useAuth } from '../../hooks/useAuth';
import { MobileNav } from './MobileNav';

const NAV_ITEMS = [
  { label: 'Beranda', to: '/beranda' },
  { label: 'Lowongan', to: '/lowongan' },
  { label: 'Perusahaan', to: '/perusahaan' },
  { label: 'Artikel', to: '/artikel' },
  { label: 'Laporkan', to: '/laporan' },
];

export function Header() {
  const location = useLocation();
  const { firebaseUser, userAccount, isAdmin } = useAuth();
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
      <header className="sticky top-0 z-40 bg-white border-b border-[#E5EAF1]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-8">
          <Link
            to="/beranda"
            className="flex items-center shrink-0 focus-visible:outline-2 focus-visible:outline-[#082B65] rounded"
            aria-label="Beranda CariKerjaan.web.id"
          >
            <img
              src={SITE_CONFIG.logoHorizontal}
              alt="CariKerjaan.web.id"
              className="h-11 sm:h-14 w-auto object-contain"
              referrerPolicy="no-referrer"
            />
          </Link>

          <nav
            aria-label="Navigasi utama"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#182338]"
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
                      ? 'border-[#FF8A00] text-[#082B65] font-semibold'
                      : 'border-transparent text-[#687386] hover:text-[#082B65]'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-3 shrink-0">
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
                className="hidden md:inline-flex items-center justify-center px-5 py-2 rounded-lg bg-[#FF8A00] text-white text-sm font-semibold hover:bg-[#E67C00] transition-colors whitespace-nowrap shrink-0"
              >
                Masuk / Daftar
              </Link>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-[#E5EAF1] text-[#082B65] hover:bg-[#F3F6FA] transition-colors"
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
