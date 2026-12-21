import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import type { DocumentData, QueryDocumentSnapshot } from 'firebase/firestore';
import { ChevronRight, MapPin } from 'lucide-react';
import {
  INDONESIAN_LOCATION_ENTRIES,
  INDONESIAN_PROVINCES,
  POPULAR_LOCATION_SLUGS,
  SITE_CONFIG,
  type ClientLocationEntry,
} from '../config/site';
import { getActiveCategories, getPublicJobs } from '../services/firestoreService';
import type {
  CategoryItem,
  JobFilterParams,
  JobPosting,
  JobType,
  WorkSystem,
} from '../types/models';
import { generateSlug } from '../utils/format';
import { InlineAdSlot } from '../components/common/AdManager';
import { Breadcrumb } from '../components/common/Breadcrumb';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorState } from '../components/common/ErrorState';
import { LoadingSkeleton, RealLoadingBar } from '../components/common/LoadingSkeleton';
import { Pagination } from '../components/common/Pagination';
import { SeoHead } from '../components/common/SeoHead';
import { HorizontalJobSection } from '../components/jobs/HorizontalJobSection';
import { JobsCollapsibleFilter } from '../components/jobs/JobsCollapsibleFilter';
import { doesJobMatchUserCity, useUserLocation } from '../hooks/useUserLocation';
import { useSsrData } from '../ssr/SsrDataContext';
import { NotFoundPage } from './StaticAndLegalPages';

const FILTER_QUERY_KEYS = [
  'q',
  'provinsi',
  'kategori',
  'sub',
  'kota',
  'pendidikan',
  'tipe',
  'sistem',
  'gaji',
  'hari',
  'page',
];

export function JobsPage() {
  const { slug: locationSlug } = useParams<{ slug?: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const ssrData = useSsrData();
  const { city: userCity } = useUserLocation();

  const matchedLocationProvince = useMemo(() => {
    if (!locationSlug) return null;
    const normalized = decodeURIComponent(locationSlug).toLowerCase();
    return INDONESIAN_PROVINCES.find((p) => generateSlug(p) === normalized) || null;
  }, [locationSlug]);

  const isInvalidLocationSlug = Boolean(locationSlug && !matchedLocationProvince);

  const hasFilterParams = useMemo(() => {
    return FILTER_QUERY_KEYS.some((key) => Boolean(searchParams.get(key)?.trim()));
  }, [searchParams]);

  const canUseSsrJobs = Boolean(
    !isInvalidLocationSlug &&
      !hasFilterParams &&
      ssrData &&
      Array.isArray(ssrData.jobs)
  );

  const parseFiltersFromSearchParams = useCallback(
    (params: URLSearchParams, routeProvince: string | null): JobFilterParams => {
      const gajiNum = Number(params.get('gaji') || 0);
      const hariNum = Number(params.get('hari') || 0);
      return {
        query: params.get('q') || '',
        province: params.get('provinsi') || routeProvince || '',
        city: params.get('kota') || '',
        category: params.get('kategori') || '',
        subcategory: params.get('sub') || '',
        education: params.get('pendidikan') || '',
        jobType: (params.get('tipe') as JobType | '') || '',
        workSystem: (params.get('sistem') as WorkSystem | '') || '',
        minSalary: Number.isFinite(gajiNum) && gajiNum > 0 ? gajiNum : 0,
        publishedWithinDays: Number.isFinite(hariNum) && hariNum > 0 ? hariNum : 0,
      };
    },
    []
  );

  const [filters, setFilters] = useState<JobFilterParams>(() =>
    parseFiltersFromSearchParams(searchParams, matchedLocationProvince)
  );

  const [categoryItems, setCategoryItems] = useState<CategoryItem[]>(
    () => ssrData?.categories || []
  );
  const [categories, setCategories] = useState<string[]>(() =>
    ssrData?.categories ? ssrData.categories.map((c) => c.name) : []
  );
  const [jobs, setJobs] = useState<JobPosting[]>(() => (canUseSsrJobs ? ssrData?.jobs || [] : []));
  const [loading, setLoading] = useState(!canUseSsrJobs);
  const [error, setError] = useState<string | null>(null);
  const [cursorStack, setCursorStack] = useState<Array<QueryDocumentSnapshot<DocumentData> | null>>([
    null,
  ]);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);

  const prevLocationSlugRef = useRef<string | undefined>(locationSlug);
  const skipInitialSkeletonRef = useRef<boolean>(canUseSsrJobs);

  useEffect(() => {
    if (prevLocationSlugRef.current === locationSlug) return;
    prevLocationSlugRef.current = locationSlug;
    if (isInvalidLocationSlug) return;
    setCurrentPage(1);
    setCursorStack([null]);
    setFilters(parseFiltersFromSearchParams(searchParams, matchedLocationProvince));
  }, [
    locationSlug,
    matchedLocationProvince,
    isInvalidLocationSlug,
    searchParams,
    parseFiltersFromSearchParams,
  ]);

  useEffect(() => {
    getActiveCategories()
      .then((list) => {
        setCategoryItems(list);
        setCategories(list.map((c) => c.name));
      })
      .catch(() => {});
  }, []);

  const loadJobs = useCallback(
    async (
      pageIdx: number,
      cursor: QueryDocumentSnapshot<DocumentData> | null,
      activeFilters: JobFilterParams,
      silent = false
    ) => {
      if (!silent) {
        setLoading(true);
      }
      setError(null);
      try {
        const res = await getPublicJobs({
          pageSize: 12,
          cursor,
          filters: activeFilters,
        });
        setJobs(res.jobs);
        setHasMore(res.hasMore);
        if (res.lastCursor) {
          const nextCursor = res.lastCursor;
          setCursorStack((prev) => (prev.length === pageIdx ? [...prev, nextCursor] : prev));
        }
      } catch (err) {
        if (!silent) {
          setError(err instanceof Error ? err.message : 'Gagal memuat daftar lowongan.');
        }
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    if (isInvalidLocationSlug) return;
    const isSilent = skipInitialSkeletonRef.current;
    skipInitialSkeletonRef.current = false;
    loadJobs(1, null, filters, isSilent);
  }, [filters, isInvalidLocationSlug, loadJobs]);

  const handleFilterChange = (next: JobFilterParams) => {
    setCurrentPage(1);
    setCursorStack([null]);
    setFilters(next);
    const params = new URLSearchParams();
    if (next.query) params.set('q', next.query);
    if (next.province && next.province !== matchedLocationProvince) {
      params.set('provinsi', next.province);
    }
    if (next.city) params.set('kota', next.city);
    if (next.category) params.set('kategori', next.category);
    if (next.subcategory) params.set('sub', next.subcategory);
    if (next.education) params.set('pendidikan', next.education);
    if (next.jobType) params.set('tipe', next.jobType);
    if (next.workSystem) params.set('sistem', next.workSystem);
    if (next.minSalary && next.minSalary > 0) params.set('gaji', String(next.minSalary));
    if (next.publishedWithinDays && next.publishedWithinDays > 0) {
      params.set('hari', String(next.publishedWithinDays));
    }
    setSearchParams(params);
  };

  const handleReset = () => {
    setCurrentPage(1);
    setCursorStack([null]);
    setFilters(matchedLocationProvince ? { province: matchedLocationProvince } : {});
    setSearchParams({});
  };

  const handleNext = () => {
    const nextPage = currentPage + 1;
    const nextCursor = cursorStack[nextPage - 1] || null;
    setCurrentPage(nextPage);
    loadJobs(nextPage, nextCursor, filters);
  };

  const handlePrev = () => {
    if (currentPage <= 1) return;
    const prevPage = currentPage - 1;
    const prevCursor = cursorStack[prevPage - 1] || null;
    setCurrentPage(prevPage);
    loadJobs(prevPage, prevCursor, filters);
  };

  const shouldPrioritizeUserCity = Boolean(
    userCity && !matchedLocationProvince && !filters.province && !filters.city
  );

  const groupedJobRows = useMemo(() => {
    if (jobs.length === 0) return [];
    const rows: Array<{
      id: string;
      title: string;
      items: JobPosting[];
      actionTo?: string;
      actionLabel?: string;
    }> = [];

    let pool = jobs;
    if (shouldPrioritizeUserCity && userCity) {
      const localMatches = jobs.filter((j) => doesJobMatchUserCity(j, userCity));
      if (localMatches.length > 0) {
        const localIds = new Set(localMatches.map((j) => j.id));
        rows.push({
          id: 'user-city-priority',
          title: `Prioritas di ${userCity}`,
          items: localMatches.slice(0, 6),
        });
        pool = jobs.filter((j) => !localIds.has(j.id));
      }
    }

    if (pool.length === 0) return rows;

    if (!filters.category) {
      const byCat = new Map<string, JobPosting[]>();
      for (const job of pool) {
        const key = job.category || 'Lainnya';
        const list = byCat.get(key) || [];
        list.push(job);
        byCat.set(key, list);
      }

      const misc: JobPosting[] = [];
      for (const [catName, list] of byCat.entries()) {
        if (list.length >= 2) {
          for (let i = 0; i < list.length; i += 6) {
            rows.push({
              id: `cat-${catName}-${i}`,
              title: i === 0 ? catName : `${catName} (Lanjutan)`,
              items: list.slice(i, i + 6),
              actionTo: `/kategori/${generateSlug(catName)}`,
              actionLabel: 'Lihat Kategori',
            });
          }
        } else {
          misc.push(...list);
        }
      }

      if (misc.length > 0) {
        for (let i = 0; i < misc.length; i += 6) {
          rows.push({
            id: `misc-${i}`,
            title: rows.length === 0 ? 'Lowongan Tersedia' : 'Bidang Pekerjaan Lainnya',
            items: misc.slice(i, i + 6),
          });
        }
      }
      return rows;
    }

    for (let i = 0; i < pool.length; i += 6) {
      rows.push({
        id: `filtered-${i}`,
        title: i === 0 ? filters.category : `${filters.category} (Lainnya)`,
        items: pool.slice(i, i + 6),
      });
    }
    return rows;
  }, [jobs, filters.category, shouldPrioritizeUserCity, userCity]);

  if (isInvalidLocationSlug) {
    return <NotFoundPage />;
  }

  const canonicalPath = matchedLocationProvince
    ? `/lokasi/${generateSlug(matchedLocationProvince)}`
    : '/lowongan';

  const seoTitle = matchedLocationProvince
    ? `Info Loker ${matchedLocationProvince} Terbaru 2026–2027 — CariKerjaan.web.id`
    : 'Info Loker Terbaru 2026–2027 SMA/SMK, S1 & Kerja Online — CariKerjaan.web.id';

  const seoDescription = matchedLocationProvince
    ? `Temukan informasi lowongan kerja terbaru di ${matchedLocationProvince} melalui CariKerjaan.web.id. Jelajahi berbagai posisi pekerjaan berdasarkan pendidikan, pengalaman, dan jenis pekerjaan.`
    : 'Daftar lowongan kerja terbaru di Indonesia untuk lulusan SMA/SMK, D3/S1, usia minimal 18 tahun, part time, hingga kerja online WFH dari perusahaan terkurasi.';

  const structuredData = [
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: matchedLocationProvince
        ? `Lowongan Kerja di ${matchedLocationProvince}`
        : 'Daftar Lowongan Kerja Terbaru Indonesia',
      url: `${SITE_CONFIG.domain}${canonicalPath}`,
      description: seoDescription,
      inLanguage: 'id-ID',
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: matchedLocationProvince
        ? [
            {
              '@type': 'ListItem',
              position: 1,
              name: 'Beranda',
              item: `${SITE_CONFIG.domain}/beranda`,
            },
            {
              '@type': 'ListItem',
              position: 2,
              name: 'Lowongan Kerja',
              item: `${SITE_CONFIG.domain}/lowongan`,
            },
            {
              '@type': 'ListItem',
              position: 3,
              name: matchedLocationProvince,
              item: `${SITE_CONFIG.domain}${canonicalPath}`,
            },
          ]
        : [
            {
              '@type': 'ListItem',
              position: 1,
              name: 'Beranda',
              item: `${SITE_CONFIG.domain}/beranda`,
            },
            {
              '@type': 'ListItem',
              position: 2,
              name: 'Lowongan Kerja',
              item: `${SITE_CONFIG.domain}/lowongan`,
            },
          ],
    },
  ];

  return (
    <>
      <SeoHead
        title={seoTitle}
        description={seoDescription}
        keywords={
          matchedLocationProvince
            ? `loker ${matchedLocationProvince}, lowongan kerja ${matchedLocationProvince}, loker terbaru ${matchedLocationProvince}, kerja di ${matchedLocationProvince}, carikerjaan`
            : undefined
        }
        canonicalPath={canonicalPath}
        noindex={hasFilterParams}
        structuredData={structuredData}
      />

      <section className="bg-[#F3F6FA] dark:bg-slate-900 border-b border-[#E5EAF1] dark:border-slate-800 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Breadcrumb
            items={
              matchedLocationProvince
                ? [
                    { label: 'Beranda', to: '/beranda' },
                    { label: 'Lowongan Kerja', to: '/lowongan' },
                    { label: matchedLocationProvince },
                  ]
                : [{ label: 'Beranda', to: '/beranda' }, { label: 'Lowongan Kerja' }]
            }
          />
          <h1 className="text-2xl sm:text-3xl font-bold text-[#082B65] dark:text-white">
            {matchedLocationProvince
              ? `Lowongan Kerja di ${matchedLocationProvince}`
              : 'Cari Lowongan Pekerjaan'}
          </h1>
          <p className="text-sm text-[#687386] dark:text-slate-300 mt-1 mb-6">
            {matchedLocationProvince
              ? `Temukan peluang karir aktif di ${matchedLocationProvince} dari perusahaan resmi dan terkurasi.`
              : 'Gunakan kata kunci dan filter di bawah untuk menyaring peluang kerja yang paling sesuai.'}
          </p>
          <JobsCollapsibleFilter
            filters={filters}
            lockedProvince={matchedLocationProvince}
            categories={categories}
            categoryItems={categoryItems}
            onApplyFilters={handleFilterChange}
            onResetFilters={handleReset}
          />
        </div>
      </section>

      <RealLoadingBar active={loading} />
      <InlineAdSlot placement="inline_top" pageKey="jobs" />

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <div className="space-y-6">
          <div className="flex items-center justify-between flex-wrap gap-2">
              <p className="text-sm text-[#687386] dark:text-slate-400 tabular-nums flex items-center gap-2 flex-wrap">
                <span>Menampilkan {jobs.length} lowongan aktif terverifikasi moderasi</span>
                {shouldPrioritizeUserCity && userCity && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FFF7ED] dark:bg-amber-950/40 border border-[#FF8A00]/40 text-xs font-semibold text-[#EA580C] dark:text-amber-300">
                    <MapPin className="w-3 h-3 shrink-0" />
                    Prioritas: {userCity}
                  </span>
                )}
              </p>
              <Link
                to="/kategori"
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 text-xs font-semibold text-[#082B65] dark:text-slate-100 hover:bg-[#082B65] hover:text-white hover:border-[#082B65] dark:hover:bg-blue-600 dark:hover:border-blue-600 transition-colors whitespace-nowrap"
              >
                <span>Lihat 40 Kategori</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {error ? (
              <ErrorState
                message={error}
                onRetry={() => loadJobs(currentPage, cursorStack[currentPage - 1] || null, filters)}
              />
            ) : loading ? (
              <LoadingSkeleton variant="jobs" label="Memuat daftar lowongan pekerjaan..." />
            ) : jobs.length === 0 ? (
              <EmptyState
                title="Lowongan Tidak Ditemukan"
                description="Tidak ada lowongan aktif yang cocok dengan kriteria pencarian saat ini. Coba ubah atau atur ulang filter."
                actionLabel="Reset Semua Filter"
                onAction={handleReset}
              />
            ) : (
              <>
                <div className="space-y-8">
                  {groupedJobRows.map((row) => (
                    <HorizontalJobSection
                      key={row.id}
                      title={row.title}
                      jobs={row.items}
                      actionTo={row.actionTo}
                      actionLabel={row.actionLabel}
                    />
                  ))}
                </div>
                <Pagination
                  currentPage={currentPage}
                  hasPrev={currentPage > 1}
                  hasNext={hasMore}
                  onPrev={handlePrev}
                  onNext={handleNext}
                  loading={loading}
                />
            </>
          )}
        </div>

        <div className="mt-12 pt-8 border-t border-[#E5EAF1] dark:border-slate-800 space-y-6">
          <div>
            <h2 className="text-base font-bold text-[#082B65] dark:text-white mb-3">
              Jelajahi Lowongan Berdasarkan Kota & Kabupaten Populer
            </h2>
            <div className="flex flex-wrap gap-2">
              {POPULAR_LOCATION_SLUGS.map((locSlug) =>
                INDONESIAN_LOCATION_ENTRIES.find((entry) => entry.slug === locSlug)
              )
                .filter((entry): entry is ClientLocationEntry => Boolean(entry))
                .map((loc) => (
                  <Link
                    key={loc.slug}
                    to={`/lokasi/${loc.slug}`}
                    className="px-3 py-1.5 rounded-lg border border-[#E5EAF1] dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-900 text-xs font-medium text-[#182338] dark:text-slate-300 hover:border-[#082B65] hover:text-[#082B65] dark:hover:text-blue-300 transition-colors"
                  >
                    Loker {loc.displayName}
                  </Link>
                ))}
            </div>
          </div>

          <div>
            <h2 className="text-base font-bold text-[#082B65] dark:text-white mb-3">
              Jelajahi Lowongan Berdasarkan Provinsi
            </h2>
            <div className="flex flex-wrap gap-2">
              {INDONESIAN_PROVINCES.map((prov) => {
                const provSlug = generateSlug(prov);
                const isCurrent = matchedLocationProvince === prov;
                return (
                  <Link
                    key={prov}
                    to={`/lokasi/${provSlug}`}
                    className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
                      isCurrent
                        ? 'bg-[#082B65] text-white border-[#082B65]'
                        : 'border-[#E5EAF1] dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-900 text-[#182338] dark:text-slate-300 hover:border-[#082B65] hover:text-[#082B65] dark:hover:text-blue-300'
                    }`}
                  >
                    {prov}
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <InlineAdSlot placement="inline_bottom" pageKey="jobs" />
    </>
  );
}
