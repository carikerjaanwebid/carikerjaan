import { Link, useLocation } from 'react-router-dom';
import { X } from 'lucide-react';
import { SITE_CONFIG } from '../../config/site';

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
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 md:hidden">
      <div
        className="fixed inset-0 bg-[#182338]/40"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className="fixed top-0 right-0 bottom-0 w-72 max-w-[85vw] bg-white border-l border-[#E5EAF1] flex flex-col justify-between p-5">
        <div>
          <div className="flex items-center justify-between pb-4 border-b border-[#E5EAF1]">
            <img
              src={SITE_CONFIG.logoHorizontal}
              alt="CariKerjaan.web.id"
              className="h-8 w-auto object-contain"
              referrerPolicy="no-referrer"
            />
            <button
              type="button"
              onClick={onClose}
              className="w-10 h-10 inline-flex items-center justify-center rounded-lg border border-[#E5EAF1] text-[#182338]"
              aria-label="Tutup menu navigasi"
            >
              <X className="w-5 h-5" />
            </button>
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
                      ? 'bg-[#F3F6FA] text-[#082B65] font-semibold'
                      : 'text-[#182338] hover:bg-[#F3F6FA]'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <Link
              to="/pengumuman"
              onClick={onClose}
              className="px-3 py-3 rounded-lg text-sm font-medium text-[#182338] hover:bg-[#F3F6FA]"
            >
              Pengumuman
            </Link>
            <Link
              to="/tentang-kami"
              onClick={onClose}
              className="px-3 py-3 rounded-lg text-sm font-medium text-[#182338] hover:bg-[#F3F6FA]"
            >
              Tentang Kami
            </Link>
            <Link
              to="/kontak"
              onClick={onClose}
              className="px-3 py-3 rounded-lg text-sm font-medium text-[#182338] hover:bg-[#F3F6FA]"
            >
              Kontak
            </Link>
          </nav>
        </div>

        <div className="pt-4 border-t border-[#E5EAF1] flex flex-col gap-2">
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
                className="w-full py-3 px-4 rounded-lg bg-[#082B65] text-white text-sm font-semibold text-center"
              >
                Masuk
              </Link>
              <Link
                to="/daftar"
                onClick={onClose}
                className="w-full py-3 px-4 rounded-lg bg-[#FF8A00] text-white text-sm font-semibold text-center"
              >
                Daftar Akun
              </Link>
            </>
          )}
        </div>
      </aside>
    </div>
  );
}
