import { Link, useLocation } from 'react-router-dom';
import { ShoppingBag } from 'lucide-react';

export function FloatingCariShopButton() {
  const { pathname } = useLocation();

  const shouldHide =
    pathname.startsWith('/admin') ||
    pathname.startsWith('/dashboard') ||
    pathname.startsWith('/onboarding') ||
    pathname.startsWith('/carishop');

  if (shouldHide) {
    return null;
  }

  return (
    <div className="fixed bottom-5 right-4 sm:bottom-6 sm:right-6 z-40">
      <Link
        to="/carishop"
        aria-label="Buka CariShop — Produk Pilihan TikTok Shop"
        className="group relative inline-flex items-center gap-2.5 h-12 px-4 rounded-full bg-[#082B65] dark:bg-blue-700 text-white shadow-lg shadow-[#082B65]/25 hover:bg-[#FF8A00] dark:hover:bg-[#FF8A00] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF8A00]"
      >
        <ShoppingBag className="w-5 h-5 shrink-0 transition-transform duration-200 group-hover:scale-105" />
        <span className="text-xs sm:text-sm font-semibold tracking-tight whitespace-nowrap">
          CariShop
        </span>
        <span
          role="tooltip"
          className="pointer-events-none hidden sm:block absolute bottom-full right-0 mb-2 px-2.5 py-1 rounded-md bg-[#182338] text-white text-[11px] font-medium whitespace-nowrap opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-150 shadow-md"
        >
          CariShop · TikTok Shop Picks
        </span>
      </Link>
    </div>
  );
}
