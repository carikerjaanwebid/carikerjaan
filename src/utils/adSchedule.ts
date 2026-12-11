import type { AdDeliveryMode, AdItem, AdPlacementPage } from '../types/models';

export const SCROLL_DISPLAY_IDENTITY_LOGO = '/assets/aistudio/20261212_034609_e33871de.png';
export const UNDER_HEADER_AD_LOGO = SCROLL_DISPLAY_IDENTITY_LOGO;

export const SCROLL_DISPLAY_LABEL = 'Iklan — Scroll ke bawah untuk melanjutkan';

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

export function isScrollDisplayMode(mode: AdDeliveryMode): boolean {
  return mode === 'scroll_display' || mode === 'under_header';
}

export function isSuppressedScrollDisplayPath(pathname: string): boolean {
  return (
    pathname.startsWith('/admin') ||
    pathname.startsWith('/onboarding') ||
    pathname.startsWith('/dashboard') ||
    pathname === '/login' ||
    pathname === '/daftar'
  );
}

export const isSuppressedUnderHeaderPath = isSuppressedScrollDisplayPath;

export function isAdWithinSchedule(
  ad: Pick<AdItem, 'isActive' | 'startAt' | 'endAt'>,
  now: Date = new Date()
): boolean {
  if (!ad.isActive) return false;
  const nowMs = now.getTime();

  if (ad.startAt && ad.startAt.trim()) {
    const startMs = Date.parse(ad.startAt.trim());
    if (!Number.isNaN(startMs) && nowMs < startMs) {
      return false;
    }
  }

  if (ad.endAt && ad.endAt.trim()) {
    const endMs = Date.parse(ad.endAt.trim());
    if (!Number.isNaN(endMs) && nowMs > endMs) {
      return false;
    }
  }

  return true;
}

export function isValidAdScheduleRange(startAt?: string, endAt?: string): boolean {
  const start = (startAt || '').trim();
  const end = (endAt || '').trim();
  if (!start || !end) return true;
  const startMs = Date.parse(start);
  const endMs = Date.parse(end);
  if (Number.isNaN(startMs) || Number.isNaN(endMs)) return true;
  return endMs >= startMs;
}

export function sanitizeAdBackgroundColor(raw?: string): string {
  const value = (raw || '').trim();
  if (/^#[0-9A-Fa-f]{6}$/.test(value)) {
    return value.toUpperCase();
  }
  return '#F3F6FA';
}

export function isDarkHexColor(hex: string): boolean {
  const clean = sanitizeAdBackgroundColor(hex).slice(1);
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance < 0.55;
}

export function selectScrollDisplayAd(
  ads: AdItem[],
  pathname: string,
  dismissedIds: string[] = [],
  now: Date = new Date()
): AdItem | null {
  if (isSuppressedScrollDisplayPath(pathname)) return null;
  const pageKey = resolvePageKey(pathname);
  const dismissedSet = new Set(dismissedIds);

  const matching = ads
    .filter(
      (ad) =>
        isScrollDisplayMode(ad.deliveryMode) &&
        !dismissedSet.has(ad.id) &&
        isAdWithinSchedule(ad, now) &&
        (ad.placementPages.includes('all') || ad.placementPages.includes(pageKey))
    )
    .sort((a, b) => a.priority - b.priority);

  return matching[0] ?? null;
}

export const selectUnderHeaderAd = selectScrollDisplayAd;

export function selectInArticleScrollAd(
  ads: AdItem[],
  pageKey: AdPlacementPage,
  dismissedIds: string[] = [],
  now: Date = new Date()
): AdItem | null {
  const dismissedSet = new Set(dismissedIds);
  const matching = ads
    .filter(
      (ad) =>
        isScrollDisplayMode(ad.deliveryMode) &&
        !dismissedSet.has(ad.id) &&
        isAdWithinSchedule(ad, now) &&
        (ad.placementPages.includes('all') || ad.placementPages.includes(pageKey))
    )
    .sort((a, b) => a.priority - b.priority);

  return matching[0] ?? null;
}

export function splitHtmlAtParagraph(
  html: string,
  afterParagraphIndex: number = 2
): { before: string; after: string } | null {
  if (!html || !html.trim()) return null;
  const regex = /<\/p>/gi;
  const splitOffsets: number[] = [];
  let match: RegExpExecArray | null;
  while ((match = regex.exec(html)) !== null) {
    splitOffsets.push(match.index + match[0].length);
  }
  if (splitOffsets.length < 2) return null;

  const targetCount = splitOffsets.length >= 3 ? Math.max(1, afterParagraphIndex) : 1;
  const clampedIndex = Math.min(targetCount - 1, splitOffsets.length - 2);
  const splitPos = splitOffsets[clampedIndex];
  const before = html.slice(0, splitPos).trim();
  const after = html.slice(splitPos).trim();
  if (!before || !after) return null;
  return { before, after };
}
