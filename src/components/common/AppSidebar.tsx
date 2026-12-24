import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Bookmark,
  BookOpen,
  Briefcase,
  Building2,
  FileText,
  HelpCircle,
  Home,
  Megaphone,
  Moon,
  Newspaper,
  Settings,
  Sparkles,
  Sun,
  User,
  X,
} from 'lucide-react';
import { SITE_CONFIG } from '../../config/site';
import { useAuth } from '../../hooks/useAuth';
import { useTheme } from '../../hooks/useTheme';
import { GoogleLogo } from './GoogleLogo';

interface SidebarItem {
  label: string;
  to: string;
  Icon: typeof Home;
  matchPrefix?: boolean;
  matchSearch?: string;
}

function WhatsAppIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.46 0 .1 5.36.1 11.96c0 2.1.55 4.15 1.6 5.96L0 24l6.26-1.64a11.92 11.92 0 0 0 5.8 1.48h.01c6.6 0 11.96-5.36 11.96-11.96 0-3.2-1.25-6.2-3.51-8.4ZM12.07 21.82h-.01a9.89 9.89 0 0 1-5.04-1.38l-.36-.22-3.71.97.99-3.62-.24-.37a9.88 9.88 0 0 1-1.52-5.24c0-5.46 4.44-9.9 9.9-9.9 2.64 0 5.13 1.03 7 2.9a9.84 9.84 0 0 1 2.9 7c0 5.46-4.44 9.9-9.91 9.9Zm5.43-7.42c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.08-.8.37-.27.3-1.05 1.02-1.05 2.49s1.07 2.89 1.22 3.09c.15.2 2.11 3.22 5.11 4.52.71.31 1.27.49 1.7.63.72.23 1.37.2 1.88.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.42-.07-.12-.27-.2-.57-.35Z" />
    </svg>
  );
}

interface AppSidebarProps {
  open: boolean;
  onClose: () => void;
  dashboardPath: string;
}

export function AppSidebar({ open, onClose, dashboardPath }: AppSidebarProps) {
  const location = useLocation();
  const { firebaseUser, userAccount, isAdmin } = useAuth();
  const { isDark, toggleTheme } = useTheme();

  useEffect(() => {
    if (!open) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = originalOverflow;
      document.removeEventListener('keydown', handleKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  const isAuthenticated = Boolean(firebaseUser);
  const role = userAccount?.role;
  const isSeeker = role === 'job_seeker' && !isAdmin;
  const isEmployer = role === 'employer' && !isAdmin;

  const savedJobsPath = isSeeker
    ? userAccount?.profileCompleted
      ? '/dashboard/pencari-kerja?tab=tersimpan'
      : '/onboarding/pencari-kerja'
    : '/login';

  const profilePath = isAdmin
    ? '/admin'
    : isEmployer
      ? userAccount?.profileCompleted
        ? '/dashboard/penerbit'
        : '/onboarding/penerbit'
      : isSeeker
        ? userAccount?.profileCompleted
          ? '/dashboard/pencari-kerja?tab=profil'
          : '/onboarding/pencari-kerja'
        : '/login';

  const settingsPath = isAdmin
    ? '/admin'
    : isEmployer
      ? userAccount?.profileCompleted
        ? '/dashboard/penerbit'
        : '/onboarding/penerbit'
      : isSeeker
        ? userAccount?.profileCompleted
          ? '/dashboard/pencari-kerja?tab=pengaturan'
          : '/onboarding/pencari-kerja'
        : '/login';

  const mainMenu: SidebarItem[] = [
    { label: 'Beranda', to: '/beranda', Icon: Home },
    { label: 'Cari Lowongan', to: '/lowongan', Icon: Briefcase, matchPrefix: true },
    { label: 'Perusahaan', to: '/perusahaan', Icon: Building2, matchPrefix: true },
    ...(!isEmployer && !isAdmin
      ? [
          {
            label: 'Lowongan Tersimpan',
            to: savedJobsPath,
            Icon: Bookmark,
            matchSearch: 'tab=tersimpan',
          },
        ]
      : []),
  ];

  const infoMenu: SidebarItem[] = [
    { label: 'CariKabar', to: '/carikabar', Icon: Newspaper, matchPrefix: true },
    { label: 'Artikel & Tips Karier', to: '/artikel', Icon: BookOpen, matchPrefix: true },
    { label: 'Pengumuman', to: '/pengumuman', Icon: Megaphone, matchPrefix: true },
    { label: 'CariCV (AI)', to: '/caricv', Icon: FileText, matchPrefix: true },
    { label: 'CariAI', to: '/cariai', Icon: Sparkles, matchPrefix: true },
    { label: 'Pusat Bantuan', to: '/kontak', Icon: HelpCircle },
  ];

  const accountMenu: SidebarItem[] = isAuthenticated
    ? [
        {
          label: 'Profil Saya',
          to: profilePath,
          Icon: User,
          matchSearch: isSeeker ? 'tab=profil' : undefined,
        },
        {
          label: 'Pengaturan',
          to: settingsPath,
          Icon: Settings,
          matchSearch: isSeeker ? 'tab=pengaturan' : undefined,
        },
      ]
    : [];

  const isItemActive = (item: SidebarItem): boolean => {
    const [basePath, rawQuery] = item.to.split('?');
    if (item.matchSearch) {
      return location.pathname === basePath && location.search.includes(item.matchSearch);
    }
    if (rawQuery) {
      return location.pathname === basePath && location.search.includes(rawQuery);
    }
    if (basePath === '/beranda') {
      return location.pathname === '/' || location.pathname === '/beranda';
    }
    if (item.matchPrefix) {
      return location.pathname === basePath || location.pathname.startsWith(`${basePath}/`);
    }
    return location.pathname === basePath;
  };

  const renderGroup = (title: string | null, items: SidebarItem[]) => {
    if (items.length === 0) return null;
    return (
      <div className="space-y-1">
        {title && (
          <p className="px-3 pt-2 pb-1 text-[11px] font-semibold text-[#687386] dark:text-slate-400">
            {title}
          </p>
        )}
        {items.map((item) => {
          const active = isItemActive(item);
          const Icon = item.Icon;
          return (
            <Link
              key={`${item.label}-${item.to}`}
              to={item.to}
              onClick={onClose}
              className={`group flex items-center gap-3 min-h-[42px] px-3 py-2.5 rounded-lg text-sm transition-colors ${
                active
                  ? 'bg-[#082B65] text-white font-semibold shadow-xs'
                  : 'text-[#182338] dark:text-slate-200 font-medium hover:bg-[#F3F6FA] dark:hover:bg-slate-800/80 hover:text-[#082B65] dark:hover:text-white'
              }`}
            >
              <Icon
                className={`w-[18px] h-[18px] shrink-0 transition-colors ${
                  active
                    ? 'text-[#FF8A00]'
                    : 'text-[#687386] dark:text-slate-400 group-hover:text-[#082B65] dark:group-hover:text-[#FF8A00]'
                }`}
                aria-hidden="true"
              />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Menu navigasi">
      <div
        className="fixed inset-0 bg-[#082B65]/35 dark:bg-black/60 backdrop-blur-[1px] transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className="fixed top-0 left-0 bottom-0 w-72 max-w-[84vw] bg-white dark:bg-[#0B1220] border-r border-[#E5EAF1] dark:border-slate-800 flex flex-col shadow-2xl">
        <div className="flex items-center justify-between gap-2 px-4 h-16 border-b border-[#E5EAF1] dark:border-slate-800 shrink-0">
          <Link
            to="/beranda"
            onClick={onClose}
            className="flex items-center min-w-0"
            aria-label="Beranda CariKerjaan.web.id"
          >
            <img
              src={isDark ? SITE_CONFIG.headerLogoGifDark : SITE_CONFIG.headerLogoGif}
              alt="CariKerjaan.web.id"
              className="h-9 w-auto max-w-[148px] object-contain rounded-none"
              referrerPolicy="no-referrer"
            />
          </Link>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              className="w-9 h-9 inline-flex items-center justify-center rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-[#082B65] dark:text-amber-300 hover:bg-[#F3F6FA] dark:hover:bg-slate-800 transition-colors"
              aria-label={isDark ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 inline-flex items-center justify-center rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-[#182338] dark:text-slate-200 hover:bg-[#F3F6FA] dark:hover:bg-slate-800 transition-colors"
              aria-label="Tutup menu navigasi"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <nav aria-label="Sidebar utama" className="flex-1 overflow-y-auto px-3 py-4 space-y-4">
          {renderGroup(null, mainMenu)}

          <div className="border-t border-[#E5EAF1] dark:border-slate-800 pt-2">
            {renderGroup('Informasi & Fitur', infoMenu)}
          </div>

          {accountMenu.length > 0 && (
            <div className="border-t border-[#E5EAF1] dark:border-slate-800 pt-2">
              {renderGroup('Akun', accountMenu)}
            </div>
          )}

          <div className="border-t border-[#E5EAF1] dark:border-slate-800 pt-3 px-3 flex flex-wrap gap-x-3 gap-y-1 text-xs text-[#687386] dark:text-slate-400">
            <Link to="/kategori" onClick={onClose} className="hover:text-[#082B65] dark:hover:text-white">
              Semua Kategori
            </Link>
            <span aria-hidden="true">·</span>
            <Link to="/laporan" onClick={onClose} className="hover:text-[#082B65] dark:hover:text-white">
              Laporkan Loker
            </Link>
            <span aria-hidden="true">·</span>
            <Link to="/tentang-kami" onClick={onClose} className="hover:text-[#082B65] dark:hover:text-white">
              Tentang Kami
            </Link>
          </div>
        </nav>

        <div className="p-4 border-t border-[#E5EAF1] dark:border-slate-800 space-y-2 shrink-0 bg-[#F8FAFC] dark:bg-slate-900/60">
          <a
            href={SITE_CONFIG.whatsappGroupUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-2.5 px-4 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
          >
            <WhatsAppIcon className="w-4 h-4 shrink-0" />
            <span>Grup WhatsApp Loker</span>
          </a>

          {isAuthenticated ? (
            <Link
              to={dashboardPath}
              onClick={onClose}
              className="w-full py-2.5 px-4 rounded-lg bg-[#082B65] hover:bg-[#06204C] text-white text-xs sm:text-sm font-semibold text-center block transition-colors"
            >
              Buka Dashboard Saya
            </Link>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <Link
                to="/login"
                onClick={onClose}
                className="py-2.5 px-3 rounded-lg bg-[#082B65] hover:bg-[#06204C] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
              >
                <span className="w-4 h-4 rounded-full bg-white flex items-center justify-center shrink-0">
                  <GoogleLogo className="w-3 h-3" />
                </span>
                <span>Masuk</span>
              </Link>
              <Link
                to="/daftar"
                onClick={onClose}
                className="py-2.5 px-3 rounded-lg bg-[#FF8A00] hover:bg-[#E67C00] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
              >
                <span>Daftar</span>
              </Link>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
