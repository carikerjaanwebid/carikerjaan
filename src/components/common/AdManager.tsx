import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, ExternalLink, Megaphone, Play, X } from 'lucide-react';
import { getActiveAds } from '../../services/firestoreService';
import type { AdItem, AdPlacementPage } from '../../types/models';
import {
  UNDER_HEADER_AD_LOGO,
  isAdWithinSchedule,
  resolvePageKey,
  selectUnderHeaderAd,
} from '../../utils/adSchedule';
import { isSafeHttpUrl } from '../../utils/format';

export { isAdWithinSchedule, resolvePageKey, selectUnderHeaderAd, UNDER_HEADER_AD_LOGO };

const UNDER_HEADER_DISMISSED_KEY = 'ck_under_header_dismissed_ids';

function readDismissedUnderHeaderIds(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.sessionStorage.getItem(UNDER_HEADER_DISMISSED_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

function saveDismissedUnderHeaderIds(ids: string[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(UNDER_HEADER_DISMISSED_KEY, JSON.stringify(ids));
  } catch {
    // ignore storage errors
  }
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

export function UnderHeaderAdIdentityLogo() {
  return (
    <div className="relative overflow-hidden shrink-0 w-24 sm:w-36 md:w-40 aspect-[2864/835]">
      <img
        src={UNDER_HEADER_AD_LOGO}
        alt="Advertisement CariKerjaan.web.id"
        className="block max-w-none w-[113.97%] h-auto -ml-[6.98%] -mt-[38.41%] select-none pointer-events-none"
      />
    </div>
  );
}

export function UnderHeaderAdBarContent({
  ad,
  onDismiss,
  isPreview = false,
}: {
  ad: Pick<
    AdItem,
    'title' | 'adType' | 'imageUrl' | 'videoUrl' | 'headline' | 'bodyText' | 'ctaLabel' | 'targetUrl'
  >;
  onDismiss?: () => void;
  isPreview?: boolean;
}) {
  const hasTarget = isSafeHttpUrl(ad.targetUrl);
  const youtubeEmbed = ad.videoUrl ? getYoutubeEmbedUrl(ad.videoUrl) : null;
  const hasSupplementalCopy = Boolean(ad.headline?.trim() || ad.bodyText?.trim());
  const effectiveLabel = (ad.ctaLabel || '').trim() || 'Selengkapnya';

  const renderPosterCreative = () => {
    const inner = (
      <div className="flex items-center justify-center gap-3 sm:gap-4 min-w-0 max-w-full">
        {ad.imageUrl ? (
          <img
            src={ad.imageUrl}
            alt={ad.headline || ad.title || 'Banner Iklan'}
            className="h-11 sm:h-14 w-auto max-w-full object-contain rounded"
            referrerPolicy="no-referrer"
          />
        ) : (
          <div className="h-11 sm:h-14 px-4 rounded border border-dashed border-[#CBD5E1] bg-[#F8FAFC] flex items-center justify-center text-xs text-[#64748B]">
            Gambar banner iklan belum diunggah
          </div>
        )}

        {hasSupplementalCopy && (
          <div className="hidden lg:flex items-center gap-3 min-w-0">
            <div className="min-w-0 text-left">
              {ad.headline?.trim() && (
                <p className="text-xs font-bold text-[#082B65] truncate max-w-[240px]">
                  {ad.headline}
                </p>
              )}
              {ad.bodyText?.trim() && (
                <p className="text-[11px] text-[#64748B] truncate max-w-[260px]">
                  {ad.bodyText}
                </p>
              )}
            </div>
            {ad.ctaLabel?.trim() && (
              <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md bg-[#082B65] text-white text-[11px] font-semibold whitespace-nowrap shrink-0">
                <span>{ad.ctaLabel}</span>
                <ExternalLink className="w-3 h-3" />
              </span>
            )}
          </div>
        )}
      </div>
    );

    if (hasTarget && !isPreview) {
      return (
        <a
          href={ad.targetUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center min-w-0 max-w-full hover:opacity-95 transition-opacity focus-visible:outline-2 focus-visible:outline-[#082B65] rounded"
          aria-label={ad.headline || ad.title || 'Buka tautan iklan'}
        >
          {inner}
        </a>
      );
    }

    return <div className="flex items-center justify-center min-w-0 max-w-full">{inner}</div>;
  };

  const renderTextCreative = () => {
    const content = (
      <div className="flex items-center justify-between sm:justify-center gap-3 sm:gap-5 w-full min-w-0">
        <div className="min-w-0 text-left">
          <p className="text-xs sm:text-sm font-bold text-[#082B65] truncate">
            {ad.headline?.trim() || ad.title || 'Judul Iklan'}
          </p>
          {ad.bodyText?.trim() && (
            <p className="hidden sm:block text-xs text-[#64748B] truncate max-w-md">
              {ad.bodyText}
            </p>
          )}
        </div>
        {hasTarget && (
          <span className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-1.5 rounded-md bg-[#082B65] text-white text-[11px] sm:text-xs font-semibold whitespace-nowrap shrink-0">
            <span>{effectiveLabel}</span>
            <ExternalLink className="w-3 h-3" />
          </span>
        )}
      </div>
    );

    if (hasTarget && !isPreview) {
      return (
        <a
          href={ad.targetUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center w-full min-w-0 hover:opacity-90 transition-opacity focus-visible:outline-2 focus-visible:outline-[#082B65] rounded"
        >
          {content}
        </a>
      );
    }

    return content;
  };

  const renderVideoCreative = () => {
    const targetHref = isSafeHttpUrl(ad.targetUrl)
      ? ad.targetUrl
      : isSafeHttpUrl(ad.videoUrl)
        ? ad.videoUrl
        : undefined;

    const inner = (
      <div className="flex items-center justify-between sm:justify-center gap-3 w-full min-w-0">
        {ad.videoUrl && !youtubeEmbed ? (
          <video
            src={ad.videoUrl}
            muted
            autoPlay
            loop
            playsInline
            preload="metadata"
            className="hidden sm:block h-12 w-20 rounded object-cover bg-black shrink-0"
          />
        ) : (
          <div className="hidden sm:flex w-10 h-10 rounded-lg bg-[#F1F5F9] border border-[#E5EAF1] items-center justify-center text-[#082B65] shrink-0">
            <Play className="w-4 h-4 fill-current" />
          </div>
        )}
        <div className="min-w-0 text-left">
          <p className="text-xs sm:text-sm font-bold text-[#082B65] truncate">
            {ad.headline?.trim() || ad.title || 'Iklan Video'}
          </p>
          {ad.bodyText?.trim() && (
            <p className="hidden sm:block text-xs text-[#64748B] truncate max-w-md">
              {ad.bodyText}
            </p>
          )}
        </div>
        {targetHref && (
          <span className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-1.5 rounded-md bg-[#082B65] text-white text-[11px] sm:text-xs font-semibold whitespace-nowrap shrink-0">
            <span>{effectiveLabel}</span>
            <ExternalLink className="w-3 h-3" />
          </span>
        )}
      </div>
    );

    if (targetHref && !isPreview) {
      return (
        <a
          href={targetHref}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center w-full min-w-0 hover:opacity-90 transition-opacity focus-visible:outline-2 focus-visible:outline-[#082B65] rounded"
        >
          {inner}
        </a>
      );
    }

    return inner;
  };

  return (
    <div className="h-full w-full flex items-center justify-between gap-2.5 sm:gap-4 bg-[#FFFFFF] text-[#182338]">
      <div className="flex items-center border-r border-[#E5EAF1] pr-2.5 sm:pr-4 shrink-0">
        <UnderHeaderAdIdentityLogo />
      </div>

      <div className="flex-1 min-w-0 flex items-center justify-center overflow-hidden px-1 sm:px-2">
        {ad.adType === 'poster'
          ? renderPosterCreative()
          : ad.adType === 'video'
            ? renderVideoCreative()
            : renderTextCreative()}
      </div>

      {onDismiss ? (
        <button
          type="button"
          onClick={onDismiss}
          className="w-7 h-7 sm:w-8 sm:h-8 rounded-full border border-[#E5EAF1] bg-[#FFFFFF] text-[#647486] hover:text-[#182338] hover:bg-[#F3F6FA] flex items-center justify-center shrink-0 transition-colors cursor-pointer"
          aria-label="Tutup iklan"
          title="Tutup iklan"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      ) : (
        <span
          aria-hidden="true"
          className="w-7 h-7 sm:w-8 sm:h-8 rounded-full border border-[#E5EAF1] bg-[#FFFFFF] text-[#94A3B8] flex items-center justify-center shrink-0"
        >
          <X className="w-3.5 h-3.5" />
        </span>
      )}
    </div>
  );
}

export function UnderHeaderAdPreview({
  ad,
}: {
  ad: Pick<
    AdItem,
    'title' | 'adType' | 'imageUrl' | 'videoUrl' | 'headline' | 'bodyText' | 'ctaLabel' | 'targetUrl'
  >;
}) {
  return (
    <div className="rounded-lg border border-[#E5EAF1] bg-[#FFFFFF] shadow-[0_6px_18px_rgba(8,43,101,0.08)] overflow-hidden">
      <div className="h-16 sm:h-20 px-3 sm:px-5 bg-[#FFFFFF]">
        <UnderHeaderAdBarContent ad={ad} isPreview />
      </div>
    </div>
  );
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
    const popupAds = ads
      .filter((a) => a.deliveryMode === 'popup_before_nav' && isAdWithinSchedule(a))
      .sort((a, b) => a.priority - b.priority);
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
        if (!isAdWithinSchedule(ad, new Date(now))) return false;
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

export function UnderHeaderAd() {
  const ctx = useContext(AdContext);
  const location = useLocation();
  const barRef = useRef<HTMLElement | null>(null);
  const [dismissedIds, setDismissedIds] = useState<string[]>(readDismissedUnderHeaderIds);
  const [revealed, setRevealed] = useState(false);

  const activeAd = useMemo(() => {
    if (!ctx) return null;
    return selectUnderHeaderAd(ctx.ads, location.pathname, dismissedIds);
  }, [ctx, location.pathname, dismissedIds]);

  const handleDismiss = useCallback((adId: string) => {
    setDismissedIds((prev) => {
      if (prev.includes(adId)) return prev;
      const next = [...prev, adId];
      saveDismissedUnderHeaderIds(next);
      return next;
    });
  }, []);

  useEffect(() => {
    if (!activeAd) {
      setRevealed(false);
      return;
    }

    let rafId = 0;

    const syncScrollReveal = () => {
      rafId = 0;
      const y = window.scrollY || window.pageYOffset || 0;
      const progress = Math.min(1, Math.max(0, y / 140));
      if (barRef.current) {
        barRef.current.style.transform = `translate3d(0, ${-((1 - progress) * 100)}%, 0)`;
      }
      const nextRevealed = y > 2;
      setRevealed((prev) => (prev === nextRevealed ? prev : nextRevealed));
    };

    const onScrollOrResize = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(syncScrollReveal);
    };

    syncScrollReveal();

    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
    };
  }, [activeAd, location.pathname]);

  if (!activeAd) return null;

  return (
    <aside
      ref={barRef}
      aria-label={activeAd.headline || activeAd.title || 'Under-Header Advertisement'}
      aria-hidden={!revealed}
      className={`fixed left-0 right-0 top-16 sm:top-20 z-30 h-16 sm:h-20 bg-[#FFFFFF] text-[#182338] border-b border-[#E5EAF1] shadow-[0_6px_18px_rgba(8,43,101,0.08)] overflow-hidden transition-opacity duration-150 will-change-transform ${
        revealed ? 'opacity-100 visible pointer-events-auto' : 'opacity-0 invisible pointer-events-none'
      }`}
    >
      <div className="max-w-7xl mx-auto h-full px-3 sm:px-6 lg:px-8 bg-[#FFFFFF]">
        <UnderHeaderAdBarContent ad={activeAd} onDismiss={() => handleDismiss(activeAd.id)} />
      </div>
    </aside>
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
    return ctx.ads
      .filter(
        (ad) =>
          ad.deliveryMode === placement &&
          isAdWithinSchedule(ad) &&
          (ad.placementPages.includes('all') || ad.placementPages.includes(activeKey))
      )
      .sort((a, b) => a.priority - b.priority);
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
