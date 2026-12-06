import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ExternalLink, Megaphone, ArrowRight, X } from 'lucide-react';
import { getActiveAds } from '../../services/firestoreService';
import type { AdItem, AdPlacementPage } from '../../types/models';
import { isSafeHttpUrl } from '../../utils/format';

export function resolvePageKey(pathname: string): AdPlacementPage {
  if (pathname === '/' || pathname.startsWith('/beranda')) return 'home';
  if (pathname === '/lowongan') return 'jobs';
  if (pathname.startsWith('/lowongan/')) return 'job_detail';
  if (pathname.startsWith('/perusahaan')) return 'companies';
  if (pathname.startsWith('/carikabar')) return 'carikabar';
  if (pathname.startsWith('/artikel')) return 'articles';
  if (pathname.startsWith('/pengumuman')) return 'announcements';
  return 'all';
}

function getYoutubeEmbedUrl(url: string): string | null {
  try {
    const parsed = new URL(url);
    if (parsed.hostname.includes('youtu.be')) {
      const id = parsed.pathname.replace('/', '');
      return id ? `https://www.youtube.com/embed/${id}` : null;
    }
    if (parsed.hostname.includes('youtube.com')) {
      if (parsed.pathname.startsWith('/embed/')) return url;
      const v = parsed.searchParams.get('v');
      if (v) return `https://www.youtube.com/embed/${v}`;
      const shorts = parsed.pathname.match(/^\/shorts\/([a-zA-Z0-9_-]+)/);
      if (shorts?.[1]) return `https://www.youtube.com/embed/${shorts[1]}`;
    }
  } catch {
    return null;
  }
  return null;
}

function AdContentRenderer({ ad }: { ad: AdItem }) {
  const hasTarget = isSafeHttpUrl(ad.targetUrl);
  const youtubeEmbed = ad.videoUrl ? getYoutubeEmbedUrl(ad.videoUrl) : null;

  if (ad.adType === 'poster' && ad.imageUrl) {
    const imgEl = (
      <img
        src={ad.imageUrl}
        alt={ad.headline || ad.title}
        className="w-full h-auto max-h-[440px] object-contain mx-auto rounded-lg"
        referrerPolicy="no-referrer"
      />
    );
    return (
      <div className="space-y-2.5">
        {hasTarget ? (
          <a
            href={ad.targetUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="block group"
          >
            {imgEl}
            {ad.ctaLabel && (
              <div className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#082B65] dark:text-blue-300 group-hover:text-[#FF8A00]">
                <span>{ad.ctaLabel}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </div>
            )}
          </a>
        ) : (
          imgEl
        )}
      </div>
    );
  }

  if (ad.adType === 'video' && ad.videoUrl) {
    return (
      <div className="space-y-3">
        {youtubeEmbed ? (
          <div className="aspect-video w-full rounded-xl overflow-hidden bg-black">
            <iframe
              src={youtubeEmbed}
              title={ad.headline || ad.title}
              className="w-full h-full border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        ) : (
          <video
            src={ad.videoUrl}
            controls
            playsInline
            preload="metadata"
            className="w-full max-h-[380px] rounded-xl bg-black"
          />
        )}
        {(ad.headline || ad.bodyText || hasTarget) && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
            <div>
              {ad.headline && (
                <h4 className="text-sm font-bold text-[#182338] dark:text-white">{ad.headline}</h4>
              )}
              {ad.bodyText && (
                <p className="text-xs text-[#687386] dark:text-slate-300 mt-0.5">{ad.bodyText}</p>
              )}
            </div>
            {hasTarget && (
              <a
                href={ad.targetUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#FF8A00] text-white text-xs font-semibold hover:bg-[#E67C00] whitespace-nowrap shrink-0"
              >
                <span>{ad.ctaLabel || 'Kunjungi Tautan'}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="space-y-1">
        <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-[#FF8A00]">
          <Megaphone className="w-3.5 h-3.5" />
          <span>Promosi / Sponsor</span>
        </div>
        <h4 className="text-base font-bold text-[#082B65] dark:text-white">
          {ad.headline || ad.title}
        </h4>
        {ad.bodyText && (
          <p className="text-sm text-[#687386] dark:text-slate-300 leading-relaxed">{ad.bodyText}</p>
        )}
      </div>
      {hasTarget && (
        <a
          href={ad.targetUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-[#082B65] text-white text-xs font-semibold hover:bg-[#06204C] transition-colors whitespace-nowrap shrink-0"
        >
          <span>{ad.ctaLabel || 'Selengkapnya'}</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      )}
    </div>
  );
}

interface AdContextValue {
  ads: AdItem[];
  refreshAds: () => Promise<void>;
}

const AdContext = createContext<AdContextValue | null>(null);

export function useAds() {
  return useContext(AdContext);
}

export function AdProvider({ children }: { children: React.ReactNode }) {
  const [ads, setAds] = useState<AdItem[]>([]);
  const [popupAd, setPopupAd] = useState<AdItem | null>(null);
  const [pendingPath, setPendingPath] = useState<string | null>(null);
  const [lastShownMap, setLastShownMap] = useState<Record<string, number>>({});
  const location = useLocation();
  const navigate = useNavigate();

  const refreshAds = useCallback(async () => {
    try {
      const list = await getActiveAds();
      setAds(list);
    } catch {
      setAds([]);
    }
  }, []);

  useEffect(() => {
    refreshAds();
  }, [refreshAds]);

  // Intercept internal link clicks for popup_before_nav ads
  useEffect(() => {
    const popupAds = ads.filter((a) => a.isActive && a.deliveryMode === 'popup_before_nav');
    if (popupAds.length === 0) return;

    const handleDocumentClick = (e: MouseEvent) => {
      if (
        e.defaultPrevented ||
        e.button !== 0 ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey
      ) {
        return;
      }

      const targetEl = e.target as HTMLElement | null;
      const anchor = targetEl?.closest('a');
      if (!anchor) return;
      if (anchor.target === '_blank' || anchor.hasAttribute('download')) return;

      const rawHref = anchor.getAttribute('href');
      if (!rawHref || rawHref.startsWith('#') || rawHref.startsWith('mailto:') || rawHref.startsWith('tel:')) {
        return;
      }

      let destUrl: URL;
      try {
        destUrl = new URL(anchor.href, window.location.origin);
      } catch {
        return;
      }

      if (destUrl.origin !== window.location.origin) return;
      const destPath = `${destUrl.pathname}${destUrl.search}${destUrl.hash}`;
      const currentFull = `${location.pathname}${location.search}${location.hash}`;
      if (destPath === currentFull) return;

      // Do not interrupt admin/auth critical navigation
      if (
        destUrl.pathname.startsWith('/admin') ||
        destUrl.pathname.startsWith('/onboarding') ||
        destUrl.pathname === '/login' ||
        destUrl.pathname === '/daftar'
      ) {
        return;
      }

      const destKey = resolvePageKey(destUrl.pathname);
      const currKey = resolvePageKey(location.pathname);
      const now = Date.now();

      const matching = popupAds.find((ad) => {
        const lastShown = lastShownMap[ad.id] || 0;
        if (now - lastShown < 90_000) return false;
        return (
          ad.placementPages.includes('all') ||
          ad.placementPages.includes(destKey) ||
          ad.placementPages.includes(currKey)
        );
      });

      if (!matching) return;

      e.preventDefault();
      setLastShownMap((prev) => ({ ...prev, [matching.id]: now }));
      setPendingPath(destPath);
      setPopupAd(matching);
    };

    document.addEventListener('click', handleDocumentClick, true);
    return () => document.removeEventListener('click', handleDocumentClick, true);
  }, [ads, location.pathname, location.search, location.hash, lastShownMap]);

  const completeNavigation = () => {
    const dest = pendingPath;
    setPopupAd(null);
    setPendingPath(null);
    if (dest) {
      navigate(dest);
    }
  };

  return (
    <AdContext.Provider value={{ ads, refreshAds }}>
      {children}

      {popupAd && (
        <div
          className="fixed inset-0 z-50 bg-[#0B1220]/75 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Informasi Sponsor"
        >
          <div className="w-full max-w-xl rounded-2xl border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#E5EAF1] dark:border-slate-800">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#687386] dark:text-slate-400">
                Iklan Sponsor · CariKerjaan.web.id
              </span>
              <button
                type="button"
                onClick={completeNavigation}
                className="w-8 h-8 rounded-lg border border-[#E5EAF1] dark:border-slate-700 flex items-center justify-center text-[#687386] dark:text-slate-300 hover:bg-[#F3F6FA] dark:hover:bg-slate-800"
                aria-label="Tutup iklan dan lanjutkan"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <AdContentRenderer ad={popupAd} />

            <div className="pt-3 border-t border-[#E5EAF1] dark:border-slate-800 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={completeNavigation}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#082B65] text-white text-xs font-semibold hover:bg-[#06204C] transition-colors"
              >
                <span>Lanjutkan ke Halaman</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </AdContext.Provider>
  );
}

export function InlineAdSlot({
  placement,
  pageKey,
}: {
  placement: 'inline_top' | 'inline_bottom';
  pageKey?: AdPlacementPage;
}) {
  const ctx = useContext(AdContext);
  const location = useLocation();
  const activeKey = pageKey || resolvePageKey(location.pathname);

  const matchingAds = useMemo(() => {
    if (!ctx) return [];
    return ctx.ads.filter(
      (ad) =>
        ad.isActive &&
        ad.deliveryMode === placement &&
        (ad.placementPages.includes('all') || ad.placementPages.includes(activeKey))
    );
  }, [ctx, placement, activeKey]);

  if (matchingAds.length === 0) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 space-y-4">
      {matchingAds.map((ad) => (
        <aside
          key={ad.id}
          aria-label={ad.title}
          className="border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-xs"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-[#687386] dark:text-slate-400">
              Sponsored
            </span>
          </div>
          <AdContentRenderer ad={ad} />
        </aside>
      ))}
    </div>
  );
}
