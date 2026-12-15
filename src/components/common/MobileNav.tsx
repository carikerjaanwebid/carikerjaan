import { Link, useLocation } from 'react-router-dom';
import { Moon, Sun, X } from 'lucide-react';
import { SITE_CONFIG } from '../../config/site';
import { useTheme } from '../../hooks/useTheme';
import { GoogleLogo } from './GoogleLogo';

interface MobileNavProps {
  open: boolean;
  onClose: () => void;
  navItems: Array<{ label: string; to: string }>;
  dashboardPath: string;
  isAuthenticated: boolean;
}

export function MobileNav({
  open,
  onClose,
  navItems,
  dashboardPath,
  isAuthenticated,
}: MobileNavProps) {
  const location = useLocation();
  const { isDark, toggleTheme } = useTheme();
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 md:hidden">
      <div
        className="fixed inset-0 bg-[#182338]/40 dark:bg-black/60"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className="fixed top-0 right-0 bottom-0 w-72 max-w-[85vw] bg-white dark:bg-[#0B1220] border-l border-[#E5EAF1] dark:border-slate-800 flex flex-col justify-between p-5 overflow-y-auto">
        <div>
          <div className="flex items-center justify-between pb-4 border-b border-[#E5EAF1] dark:border-slate-800">
            <img
              src={isDark ? SITE_CONFIG.headerLogoGifDark : SITE_CONFIG.headerLogoGif}
              alt="CariKerjaan.web.id"
              className="h-8 w-auto object-contain rounded-none"
              referrerPolicy="no-referrer"
            />
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={toggleTheme}
                className="w-9 h-9 inline-flex items-center justify-center rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-[#082B65] dark:text-amber-300"
                aria-label="Ubah mode warna"
              >
                {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="w-9 h-9 inline-flex items-center justify-center rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-[#182338] dark:text-slate-200"
                aria-label="Tutup menu navigasi"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          <nav aria-label="Menu seluler" className="mt-4 flex flex-col gap-1">
            {navItems.map((item) => {
              const isActive =
                location.pathname === item.to ||
                (item.to === '/beranda' && location.pathname === '/');
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={onClose}
                  className={`px-3 py-3 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#F3F6FA] dark:bg-slate-800 text-[#082B65] dark:text-white font-semibold'
                      : 'text-[#182338] dark:text-slate-300 hover:bg-[#F3F6FA] dark:hover:bg-slate-800'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <Link
              to="/kategori"
              onClick={onClose}
              className="px-3 py-3 rounded-lg text-sm font-medium text-[#182338] dark:text-slate-300 hover:bg-[#F3F6FA] dark:hover:bg-slate-800"
            >
              Kategori Pekerjaan
            </Link>
            <Link
              to="/pengumuman"
              onClick={onClose}
              className="px-3 py-3 rounded-lg text-sm font-medium text-[#182338] dark:text-slate-300 hover:bg-[#F3F6FA] dark:hover:bg-slate-800"
            >
              Pengumuman
            </Link>
            <Link
              to="/tentang-kami"
              onClick={onClose}
              className="px-3 py-3 rounded-lg text-sm font-medium text-[#182338] dark:text-slate-300 hover:bg-[#F3F6FA] dark:hover:bg-slate-800"
            >
              Tentang Kami
            </Link>
            <Link
              to="/kontak"
              onClick={onClose}
              className="px-3 py-3 rounded-lg text-sm font-medium text-[#182338] dark:text-slate-300 hover:bg-[#F3F6FA] dark:hover:bg-slate-800"
            >
              Kontak
            </Link>
          </nav>
        </div>

        <div className="pt-4 border-t border-[#E5EAF1] dark:border-slate-800 flex flex-col gap-2">
          {isAuthenticated ? (
            <Link
              to={dashboardPath}
              onClick={onClose}
              className="w-full py-3 px-4 rounded-lg bg-[#082B65] text-white text-sm font-semibold text-center"
            >
              Dashboard Saya
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                onClick={onClose}
                className="w-full py-3 px-4 rounded-lg bg-[#082B65] text-white text-sm font-semibold inline-flex items-center justify-center gap-2"
              >
                <span className="w-5 h-5 rounded-full bg-white flex items-center justify-center shrink-0">
                  <GoogleLogo className="w-3.5 h-3.5" />
                </span>
                <span>Masuk</span>
              </Link>
              <Link
                to="/daftar"
                onClick={onClose}
                className="w-full py-3 px-4 rounded-lg bg-[#FF8A00] text-white text-sm font-semibold inline-flex items-center justify-center gap-2"
              >
                <span className="w-5 h-5 rounded-full bg-white flex items-center justify-center shrink-0">
                  <GoogleLogo className="w-3.5 h-3.5" />
                </span>
                <span>Daftar Akun</span>
              </Link>
            </>
          )}
        </div>
      </aside>
    </div>
  );
}
