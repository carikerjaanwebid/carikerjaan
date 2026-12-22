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
      <aside className="ck-drawer-in fixed top-0 right-0 bottom-0 w-72 max-w-[85vw] bg-white dark:bg-[#0B1220] border-l border-[#E5EAF1] dark:border-slate-800 flex flex-col justify-between p-5 overflow-y-auto shadow-2xl">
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
          <a
            href={SITE_CONFIG.whatsappGroupUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-3 px-4 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
          >
            <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4 shrink-0" aria-hidden="true">
              <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.46 0 .1 5.36.1 11.96c0 2.1.55 4.15 1.6 5.96L0 24l6.26-1.64a11.92 11.92 0 0 0 5.8 1.48h.01c6.6 0 11.96-5.36 11.96-11.96 0-3.2-1.25-6.2-3.51-8.4ZM12.07 21.82h-.01a9.89 9.89 0 0 1-5.04-1.38l-.36-.22-3.71.97.99-3.62-.24-.37a9.88 9.88 0 0 1-1.52-5.24c0-5.46 4.44-9.9 9.9-9.9 2.64 0 5.13 1.03 7 2.9a9.84 9.84 0 0 1 2.9 7c0 5.46-4.44 9.9-9.91 9.9Zm5.43-7.42c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.08-.8.37-.27.3-1.05 1.02-1.05 2.49s1.07 2.89 1.22 3.09c.15.2 2.11 3.22 5.11 4.52.71.31 1.27.49 1.7.63.72.23 1.37.2 1.88.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.42-.07-.12-.27-.2-.57-.35Z" />
            </svg>
            <span>Grup WhatsApp Loker</span>
          </a>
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
