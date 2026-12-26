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
import { ArrowRight, ExternalLink, Megaphone, X } from 'lucide-react';
import { getActiveAds } from '../../services/firestoreService';
import type { AdItem, AdPlacementPage } from '../../types/models';
import {
  SCROLL_DISPLAY_IDENTITY_LOGO,
  SCROLL_DISPLAY_LABEL,
  isAdWithinSchedule,
  isDarkHexColor,
  resolvePageKey,
  sanitizeAdBackgroundColor,
  selectInArticleScrollAd,
  selectScrollDisplayAd,
} from '../../utils/adSchedule';
import { isSafeHttpUrl } from '../../utils/format';

export {
  SCROLL_DISPLAY_IDENTITY_LOGO,
  SCROLL_DISPLAY_LABEL,
  isAdWithinSchedule,
  resolvePageKey,
  selectInArticleScrollAd,
  selectScrollDisplayAd,
};

const SCROLL_DISPLAY_DISMISSED_KEY = 'ck_scroll_display_dismissed_ids';

function readDismissedScrollIds(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.sessionStorage.getItem(SCROLL_DISPLAY_DISMISSED_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

function saveDismissedScrollIds(ids: string[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(SCROLL_DISPLAY_DISMISSED_KEY, JSON.stringify(ids));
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

export function ScrollDisplayIdentityLogo({ compact = false }: { compact?: boolean }) {
  return (
    <div
      className={`relative overflow-hidden mx-auto shrink-0 aspect-[2864/835] ${
        compact ? 'w-36 sm:w-44' : 'w-44 sm:w-56'
      }`}
    >
      <img
        src={SCROLL_DISPLAY_IDENTITY_LOGO}
        alt="Advertisement CariKerjaan.web.id"
        className="block max-w-none w-[113.97%] h-auto -ml-[6.98%] -mt-[38.41%] select-none pointer-events-none"
      />
    </div>
  );
}

export function ScrollDisplayTopSurface({
  ad,
  onDismiss,
  isPreview = false,
}: {
  ad: Pick<
    AdItem,
    | 'title'
    | 'adType'
    | 'imageUrl'
    | 'videoUrl'
    | 'headline'
    | 'bodyText'
    | 'ctaLabel'
    | 'targetUrl'
    | 'backgroundColor'
  >;
  onDismiss?: () => void;
  isPreview?: boolean;
}) {
  const containerRef = useRef<HTMLElement | null>(null);
  const bgHex = sanitizeAdBackgroundColor(ad.backgroundColor);
  const darkBg = isDarkHexColor(bgHex);
  const hasTarget = isSafeHttpUrl(ad.targetUrl);
  const youtubeEmbed = ad.videoUrl ? getYoutubeEmbedUrl(ad.videoUrl) : null;
  const hasCopy = Boolean(ad.headline?.trim() || ad.bodyText?.trim());
  const ctaText = (ad.ctaLabel || '').trim() || 'Kunjungi Sekarang';

  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.style.backgroundColor = bgHex;
    }
  }, [bgHex]);

  const labelCls = darkBg
    ? 'text-[11px] sm:text-xs font-medium tracking-wide text-slate-200'
    : 'text-[11px] sm:text-xs font-medium tracking-wide text-[#526077]';

  const closeBtnCls = darkBg
    ? 'w-11 h-11 sm:w-9 sm:h-9 rounded-full border border-white/25 bg-black/35 text-white hover:bg-black/55 flex items-center justify-center shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-white'
    : 'w-11 h-11 sm:w-9 sm:h-9 rounded-full border border-[#CBD5E1] bg-white/95 text-[#182338] hover:bg-white shadow-xs flex items-center justify-center shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#082B65]';

  const headingCls = darkBg
    ? 'text-base sm:text-lg font-bold text-white'
    : 'text-base sm:text-lg font-bold text-[#082B65]';

  const bodyCls = darkBg ? 'text-xs sm:text-sm text-slate-200' : 'text-xs sm:text-sm text-[#526077]';

  const renderPoster = () => {
    const inner = (
      <div className="w-full flex flex-col items-center justify-center gap-3">
        {ad.imageUrl ? (
          <img
            src={ad.imageUrl}
            alt={ad.headline || ad.title || 'Materi Advertisement Scroll Display'}
            className={`w-full h-auto object-contain mx-auto rounded-lg ${
              isPreview ? 'max-h-52' : 'max-h-[54vh] sm:max-h-[340px] lg:max-h-[400px]'
            }`}
            referrerPolicy="no-referrer"
          />
        ) : (
          <div
            className={`w-full max-w-2xl py-10 px-4 rounded-xl border border-dashed text-center text-xs ${
              darkBg
                ? 'border-white/30 text-slate-200 bg-white/5'
                : 'border-[#CBD5E1] text-[#64748B] bg-white/70'
            }`}
          >
            Materi gambar iklan belum diunggah
          </div>
        )}

        {hasCopy && (
          <div className="text-center max-w-2xl space-y-1.5 px-2">
            {ad.headline?.trim() && <p className={headingCls}>{ad.headline}</p>}
            {ad.bodyText?.trim() && <p className={bodyCls}>{ad.bodyText}</p>}
            {hasTarget && ad.ctaLabel?.trim() && (
              <span className="mt-1 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#FF8A00] text-white text-xs font-semibold">
                <span>{ad.ctaLabel}</span>
                <ExternalLink className="w-3.5 h-3.5" />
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
          aria-label={ad.headline || ad.title || 'Buka tautan iklan'}
          className="block w-full hover:opacity-95 transition-opacity focus-visible:outline-2 focus-visible:outline-[#FF8A00] rounded-lg"
        >
          {inner}
        </a>
      );
    }

    return inner;
  };

  const renderVideo = () => (
    <div className="w-full max-w-2xl mx-auto space-y-3">
      {ad.videoUrl ? (
        youtubeEmbed ? (
          <div className="aspect-video w-full rounded-xl overflow-hidden bg-black">
            <iframe
              src={youtubeEmbed}
              title={ad.headline || ad.title || 'Video Iklan'}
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
            className="w-full max-h-[340px] rounded-xl bg-black mx-auto"
          />
        )
      ) : (
        <div className="py-10 px-4 rounded-xl border border-dashed border-[#CBD5E1] text-center text-xs text-[#64748B] bg-white/70">
          URL Video iklan belum diisi
        </div>
      )}

      {(hasCopy || hasTarget) && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-1">
          <div className="text-center sm:text-left">
            <p className={headingCls}>{ad.headline?.trim() || ad.title || 'Video Sponsor'}</p>
            {ad.bodyText?.trim() && <p className={bodyCls}>{ad.bodyText}</p>}
          </div>
          {hasTarget && !isPreview && (
            <a
              href={ad.targetUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#FF8A00] text-white text-xs font-semibold hover:bg-[#E67C00] whitespace-nowrap shrink-0"
            >
              <span>{ctaText}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
        </div>
      )}
    </div>
  );

  const renderText = () => {
    const inner = (
      <div className="w-full max-w-3xl mx-auto text-center space-y-2.5 py-6 sm:py-8 px-4">
        <p className={headingCls}>{ad.headline?.trim() || ad.title || 'Promosi Sponsor'}</p>
        {ad.bodyText?.trim() && <p className={`${bodyCls} max-w-2xl mx-auto`}>{ad.bodyText}</p>}
        {hasTarget && (
          <div className="pt-1">
            <span className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-[#FF8A00] text-white text-xs font-semibold">
              <span>{ctaText}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </span>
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
          className="block w-full hover:opacity-95 transition-opacity focus-visible:outline-2 focus-visible:outline-[#FF8A00] rounded-lg"
        >
          {inner}
        </a>
      );
    }

    return inner;
  };

  return (
    <section
      ref={containerRef}
      aria-label={ad.headline || ad.title || 'Advertisement Scroll Display'}
      className={`w-full border-b border-[#E5EAF1] bg-[#F3F6FA] ${
        isPreview ? 'min-h-[260px]' : 'min-h-[54vh] sm:min-h-[280px] lg:min-h-[320px]'
      } flex flex-col justify-between`}
    >
      <div className="max-w-7xl mx-auto w-full px-3 sm:px-6 lg:px-8 pt-2.5 pb-1 flex items-center justify-between gap-2">
        <span className="w-11 sm:w-9 shrink-0" aria-hidden="true" />
        <p className={`${labelCls} text-center`}>{SCROLL_DISPLAY_LABEL}</p>
        {onDismiss ? (
          <button
            type="button"
            onClick={onDismiss}
            className={closeBtnCls}
            aria-label="Tutup tampilan iklan"
            title="Tutup iklan"
          >
            <X className="w-4 h-4" />
          </button>
        ) : (
          <span aria-hidden="true" className={closeBtnCls}>
            <X className="w-4 h-4" />
          </span>
        )}
      </div>

      <div className="max-w-7xl mx-auto w-full px-3 sm:px-6 lg:px-8 pb-5 sm:pb-7 pt-2 flex-1 flex items-center justify-center">
        {ad.adType === 'poster'
          ? renderPoster()
          : ad.adType === 'video'
            ? renderVideo()
            : renderText()}
      </div>
    </section>
  );
}

export function AdIdentityStrip() {
  return (
    <div
      aria-label="Identitas Advertisement CariKerjaan.web.id"
      className="w-full bg-[#FFFFFF] border-b border-[#E5EAF1] py-2 sm:py-2.5 px-4"
    >
      <div className="max-w-7xl mx-auto flex items-center justify-center bg-[#FFFFFF]">
        <ScrollDisplayIdentityLogo />
      </div>
    </div>
  );
}

export function ScrollDisplayAdPreview({
  ad,
}: {
  ad: Pick<
    AdItem,
    | 'title'
    | 'adType'
    | 'imageUrl'
    | 'videoUrl'
    | 'headline'
    | 'bodyText'
    | 'ctaLabel'
    | 'targetUrl'
    | 'backgroundColor'
  >;
}) {
  return (
    <div className="rounded-xl border border-[#E5EAF1] overflow-hidden shadow-xs">
      <ScrollDisplayTopSurface ad={ad} isPreview />
      <div className="bg-[#082B65] text-white text-[11px] font-semibold px-4 py-2 text-center">
        Header Website (Sticky Navigasi CariKerjaan.web.id)
      </div>
      <AdIdentityStrip />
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
  activeTopScrollAd: AdItem | null;
  dismissTopScrollAd: (adId: string) => void;
  refreshAds: () => Promise<void>;
}

const AdContext = createContext<AdContextValue | null>(null);

export function useAds() {
  return useContext(AdContext);
}

export function AdProvider({ children }: { children: React.ReactNode }) {
  const [ads, setAds] = useState<AdItem[]>([]);
  const [dismissedScrollIds, setDismissedScrollIds] = useState<string[]>(readDismissedScrollIds);
  const [popupAd, setPopupAd] = useState<AdItem | null>(null);
  const [pendingPath, setPendingPath] = useState<string | null>(null);
  const [lastShownMap, setLastShownMap] = useState<Record<string, number>>({});
  const [allowTopScrollInsert, setAllowTopScrollInsert] = useState<boolean>(true);
  const location = useLocation();
  const navigate = useNavigate();

  const refreshAds = useCallback(async () => {
    try {
      const list = await getActiveAds();
      if (typeof window !== 'undefined' && (window.scrollY || window.pageYOffset || 0) > 40) {
        setAllowTopScrollInsert(false);
      } else {
        setAllowTopScrollInsert(true);
      }
      setAds(list);
    } catch {
      setAds([]);
    }
  }, []);

  useEffect(() => {
    refreshAds();
  }, [refreshAds]);

  useEffect(() => {
    if (allowTopScrollInsert) return;
    const handleTopReturn = () => {
      if ((window.scrollY || window.pageYOffset || 0) <= 24) {
        setAllowTopScrollInsert(true);
      }
    };
    window.addEventListener('scroll', handleTopReturn, { passive: true });
    return () => window.removeEventListener('scroll', handleTopReturn);
  }, [allowTopScrollInsert]);

  useEffect(() => {
    setAllowTopScrollInsert(true);
  }, [location.pathname]);

  const dismissTopScrollAd = useCallback((adId: string) => {
    setDismissedScrollIds((prev) => {
      if (prev.includes(adId)) return prev;
      const next = [...prev, adId];
      saveDismissedScrollIds(next);
      return next;
    });
  }, []);

  const activeTopScrollAd = useMemo(() => {
    if (!allowTopScrollInsert) return null;
    return selectScrollDisplayAd(ads, location.pathname, dismissedScrollIds);
  }, [ads, location.pathname, dismissedScrollIds, allowTopScrollInsert]);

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
      if (
        !rawHref ||
        rawHref.startsWith('#') ||
        rawHref.startsWith('mailto:') ||
        rawHref.startsWith('tel:')
      ) {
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
    <AdContext.Provider
      value={{ ads, activeTopScrollAd, dismissTopScrollAd, refreshAds }}
    >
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

export function TopScrollDisplayAd() {
  const ctx = useContext(AdContext);
  const adWrapRef = useRef<HTMLDivElement | null>(null);
  const spacerRef = useRef<HTMLDivElement | null>(null);
  const activeAd = ctx?.activeTopScrollAd || null;

  useEffect(() => {
    if (!activeAd) return;
    const adEl = adWrapRef.current;
    const spacerEl = spacerRef.current;
    if (!adEl || !spacerEl) return;

    const syncHeight = () => {
      const nextHeight = Math.ceil(adEl.getBoundingClientRect().height);
      spacerEl.style.height = `${nextHeight}px`;
    };

    syncHeight();

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(syncHeight);
      observer.observe(adEl);
    }

    const onImageLoad = () => syncHeight();
    adEl.addEventListener('load', onImageLoad, true);
    window.addEventListener('resize', syncHeight);

    return () => {
      observer?.disconnect();
      adEl.removeEventListener('load', onImageLoad, true);
      window.removeEventListener('resize', syncHeight);
    };
  }, [activeAd?.id, activeAd?.imageUrl, activeAd?.videoUrl, activeAd?.adType]);

  if (!activeAd) return null;

  return (
    <>
      <div
        ref={adWrapRef}
        className="fixed top-0 inset-x-0 z-0 w-full pointer-events-auto"
      >
        <ScrollDisplayTopSurface
          ad={activeAd}
          onDismiss={() => ctx!.dismissTopScrollAd(activeAd.id)}
        />
      </div>
      <div
        ref={spacerRef}
        aria-hidden="true"
        className="w-full min-h-[54vh] sm:min-h-[280px] lg:min-h-[320px] pointer-events-none shrink-0"
      />
    </>
  );
}

export function HeaderAdIdentityBar() {
  const ctx = useContext(AdContext);
  if (!ctx?.activeTopScrollAd) return null;

  return <AdIdentityStrip />;
}

export function InArticleScrollAd({
  pageKey,
}: {
  pageKey: AdPlacementPage;
}) {
  const ctx = useContext(AdContext);
  const bgRef = useRef<HTMLDivElement | null>(null);

  const ad = useMemo(() => {
    if (!ctx) return null;
    return selectInArticleScrollAd(ctx.ads, pageKey);
  }, [ctx, pageKey]);

  const bgHex = ad?.backgroundColor ? sanitizeAdBackgroundColor(ad.backgroundColor) : '#F8FAFC';

  useEffect(() => {
    if (bgRef.current) {
      bgRef.current.style.backgroundColor = bgHex;
    }
  }, [bgHex]);

  if (!ad) return null;

  const hasTarget = isSafeHttpUrl(ad.targetUrl);
  const darkBg = isDarkHexColor(bgHex);

  return (
    <aside
      aria-label={ad.headline || ad.title || 'Iklan Konten Artikel'}
      className="my-8 rounded-xl border border-[#E5EAF1] dark:border-slate-700 overflow-hidden bg-white"
    >
      <div className="bg-[#FFFFFF] border-b border-[#E5EAF1] px-4 py-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <p className="text-[11px] sm:text-xs font-medium text-[#526077] text-center sm:text-left">
          {SCROLL_DISPLAY_LABEL}
        </p>
        <div className="flex justify-center sm:justify-end bg-[#FFFFFF]">
          <ScrollDisplayIdentityLogo compact />
        </div>
      </div>

      <div ref={bgRef} className="p-4 sm:p-5 bg-[#F8FAFC]">
        {ad.adType === 'poster' && ad.imageUrl ? (
          hasTarget ? (
            <a
              href={ad.targetUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="block group"
            >
              <img
                src={ad.imageUrl}
                alt={ad.headline || ad.title}
                className="w-full h-auto max-h-[380px] object-contain mx-auto rounded-lg"
                referrerPolicy="no-referrer"
              />
              {(ad.headline?.trim() || ad.ctaLabel?.trim()) && (
                <div className="mt-3 text-center space-y-1">
                  {ad.headline?.trim() && (
                    <p className={`text-sm font-bold ${darkBg ? 'text-white' : 'text-[#082B65]'}`}>
                      {ad.headline}
                    </p>
                  )}
                  {ad.ctaLabel?.trim() && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#FF8A00]">
                      <span>{ad.ctaLabel}</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </span>
                  )}
                </div>
              )}
            </a>
          ) : (
            <img
              src={ad.imageUrl}
              alt={ad.headline || ad.title}
              className="w-full h-auto max-h-[380px] object-contain mx-auto rounded-lg"
              referrerPolicy="no-referrer"
            />
          )
        ) : (
          <AdContentRenderer ad={ad} />
        )}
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
