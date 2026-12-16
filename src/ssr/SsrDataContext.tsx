import React, { createContext, useContext, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import type {
  AnnouncementItem,
  ArticleItem,
  CarishopCategory,
  CarishopProduct,
  CategoryItem,
  EmployerProfile,
  JobPosting,
  NewsCategoryItem,
  NewsItem,
  SiteSettings,
} from '../types/models';

export interface SsrRouteData {
  path: string;
  matchedRoute: boolean;
  notFound?: boolean;
  fetchFailed?: boolean;
  siteSettings?: SiteSettings | null;
  // Home / listing / detail payloads
  jobs?: JobPosting[];
  relatedJobs?: JobPosting[];
  job?: JobPosting | null;
  companies?: EmployerProfile[];
  company?: EmployerProfile | null;
  articles?: ArticleItem[];
  article?: ArticleItem | null;
  newsList?: NewsItem[];
  newsCategories?: NewsCategoryItem[];
  newsItem?: NewsItem | null;
  announcements?: AnnouncementItem[];
  announcement?: AnnouncementItem | null;
  carishopProducts?: CarishopProduct[];
  carishopCategories?: CarishopCategory[];
  carishopProduct?: CarishopProduct | null;
  carishopRelated?: CarishopProduct[];
  categories?: CategoryItem[];
  category?: CategoryItem | null;
  categoryCounts?: Record<string, number>;
  totalActiveJobs?: number;
  locationProvince?: string | null;
  locationData?: {
    slug: string;
    name: string;
    displayName: string;
    type: 'province' | 'city';
    provinceName: string;
    provinceSlug: string;
    relatedLocations?: Array<{
      slug: string;
      displayName: string;
      type: 'province' | 'city';
    }>;
  } | null;
}

declare global {
  interface Window {
    __CKWI_SSR_DATA__?: SsrRouteData | null;
  }
}

export function normalizeSsrPath(pathname: string): string {
  const clean = (pathname.split('?')[0] || '/').replace(/\/+$/, '') || '/';
  return clean === '/' ? '/beranda' : clean;
}

export function readInitialWindowSsrData(): SsrRouteData | null {
  if (typeof window === 'undefined') return null;
  return window.__CKWI_SSR_DATA__ || null;
}

interface SsrContextValue {
  data: SsrRouteData | null;
}

const SsrDataContext = createContext<SsrContextValue>({ data: null });

export function SsrDataProvider({
  initialData,
  children,
}: {
  initialData?: SsrRouteData | null;
  children: React.ReactNode;
}) {
  const { pathname } = useLocation();
  const [activeData, setActiveData] = useState<SsrRouteData | null>(() => {
    if (initialData !== undefined) return initialData;
    return readInitialWindowSsrData();
  });

  useEffect(() => {
    if (!activeData) return;
    if (normalizeSsrPath(pathname) !== normalizeSsrPath(activeData.path)) {
      setActiveData(null);
      if (typeof window !== 'undefined') {
        window.__CKWI_SSR_DATA__ = null;
      }
    }
  }, [pathname, activeData]);

  return (
    <SsrDataContext.Provider value={{ data: activeData }}>
      {children}
    </SsrDataContext.Provider>
  );
}

export function useSsrData(): SsrRouteData | null {
  const { pathname } = useLocation();
  const { data } = useContext(SsrDataContext);
  if (!data) return null;
  if (normalizeSsrPath(pathname) !== normalizeSsrPath(data.path)) {
    return null;
  }
  return data;
}
