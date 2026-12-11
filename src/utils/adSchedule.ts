import type { AdItem, AdPlacementPage } from '../types/models';

export const UNDER_HEADER_AD_LOGO = '/assets/aistudio/20261212_034609_e33871de.png';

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

export function isSuppressedUnderHeaderPath(pathname: string): boolean {
  return (
    pathname.startsWith('/admin') ||
    pathname.startsWith('/onboarding') ||
    pathname.startsWith('/dashboard') ||
    pathname === '/login' ||
    pathname === '/daftar'
  );
}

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

export function selectUnderHeaderAd(
  ads: AdItem[],
  pathname: string,
  dismissedIds: string[] = [],
  now: Date = new Date()
): AdItem | null {
  if (isSuppressedUnderHeaderPath(pathname)) return null;
  const pageKey = resolvePageKey(pathname);
  const dismissedSet = new Set(dismissedIds);

  const matching = ads
    .filter(
      (ad) =>
        ad.deliveryMode === 'under_header' &&
        !dismissedSet.has(ad.id) &&
        isAdWithinSchedule(ad, now) &&
        (ad.placementPages.includes('all') || ad.placementPages.includes(pageKey))
    )
    .sort((a, b) => a.priority - b.priority);

  return matching[0] ?? null;
}
