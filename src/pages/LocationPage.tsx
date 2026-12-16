import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import type { DocumentData, QueryDocumentSnapshot } from 'firebase/firestore';
import { ChevronRight, MapPin } from 'lucide-react';
import {
  DEFAULT_JOB_CATEGORIES,
  INDONESIAN_LOCATION_ENTRIES,
  POPULAR_LOCATION_SLUGS,
  SITE_CONFIG,
  doesClientJobMatchLocation,
  findClientCitySlug,
  findClientLocationBySlug,
  normalizeClientLocationBase,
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

export function LocationPage() {
  const { slug: rawSlug = '' } = useParams<{ slug: string }>();
  const locSlug = decodeURIComponent(rawSlug).trim().toLowerCase();
  const [searchParams, setSearchParams] = useSearchParams();
  const ssrData = useSsrData();

  const seededLocation = useMemo(() => findClientLocationBySlug(locSlug), [locSlug]);

  const initialLocation = useMemo<ClientLocationEntry | null>(() => {
    if (seededLocation) return seededLocation;
    if (ssrData?.locationData && ssrData.locationData.slug === locSlug) {
      return {
        slug: ssrData.locationData.slug,
        name: ssrData.locationData.name,
        displayName: ssrData.locationData.displayName,
        type: ssrData.locationData.type,
        provinceName: ssrData.locationData.provinceName,
        provinceSlug: ssrData.locationData.provinceSlug,
        aliases: [normalizeClientLocationBase(ssrData.locationData.name)].filter(Boolean),
      };
    }
    return null;
  }, [seededLocation, ssrData, locSlug]);

  const [resolvedLocation, setResolvedLocation] = useState<ClientLocationEntry | null>(
    initialLocation
  );
  const [resolvingDynamic, setResolvingDynamic] = useState(
    !initialLocation && !ssrData?.notFound
  );
  const [notFound, setNotFound] = useState(Boolean(ssrData?.notFound));

  useEffect(() => {
    if (initialLocation) {
      setResolvedLocation(initialLocation);
      setResolvingDynamic(false);
      setNotFound(false);
      return;
    }
    if (ssrData?.notFound) {
      setResolvedLocation(null);
      setResolvingDynamic(false);
      setNotFound(true);
      return;
    }

    let active = true;
    setResolvingDynamic(true);
    getPublicJobs({ pageSize: 120 })
      .then((res) => {
        if (!active) return;
        const match = res.jobs.find(
          (j) => findClientCitySlug(j.city || '', j.province || '')?.slug === locSlug
        );
        if (!match) {
          setResolvedLocation(null);
          setNotFound(true);
          return;
        }
        const cityMeta = findClientCitySlug(match.city || '', match.province || '');
        if (!cityMeta) {
          setResolvedLocation(null);
          setNotFound(true);
          return;
        }
        const provName = (match.province || cityMeta.name).trim();
        setResolvedLocation({
          slug: cityMeta.slug,
          name: cityMeta.name,
          displayName: cityMeta.name,
          type: 'city',
          provinceName: provName,
          provinceSlug: generateSlug(provName),
          aliases: [
            normalizeClientLocationBase(match.city || ''),
            normalizeClientLocationBase(cityMeta.name),
          ].filter(Boolean),
        });
        setNotFound(false);
      })
      .catch(() => {
        if (active) setNotFound(true);
      })
      .finally(() => {
        if (active) setResolvingDynamic(false);
      });

    return () => {
      active = false;
    };
  }, [initialLocation, locSlug, ssrData]);

  const hasFilterParams = useMemo(() => {
    return FILTER_QUERY_KEYS.some((key) => Boolean(searchParams.get(key)?.trim()));
  }, [searchParams]);

  const canUseSsrJobs = Boolean(
    resolvedLocation && !hasFilterParams && ssrData && Array.isArray(ssrData.jobs)
  );

  const buildBaseLocationFilters = useCallback(
    (loc: ClientLocationEntry | null, params: URLSearchParams): JobFilterParams => {
      const gajiNum = Number(params.get('gaji') || 0);
      const hariNum = Number(params.get('hari') || 0);
      return {
        query: params.get('q') || '',
        province:
          params.get('provinsi') ||
          (loc?.type === 'province' ? loc.provinceName : ''),
        city: params.get('kota') || (loc?.type === 'city' ? loc.name : ''),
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
    buildBaseLocationFilters(initialLocation, searchParams)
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

  const prevLocSlugRef = useRef<string>(locSlug);
  const skipInitialSkeletonRef = useRef<boolean>(canUseSsrJobs);

  useEffect(() => {
    if (prevLocSlugRef.current === locSlug && resolvedLocation) return;
    prevLocSlugRef.current = locSlug;
    if (!resolvedLocation) return;
    setCurrentPage(1);
    setCursorStack([null]);
    setFilters(buildBaseLocationFilters(resolvedLocation, searchParams));
  }, [locSlug, resolvedLocation, searchParams, buildBaseLocationFilters]);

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
      loc: ClientLocationEntry | null,
      silent = false
    ) => {
      if (!loc) return;
      if (!silent) setLoading(true);
      setError(null);
      try {
        const res = await getPublicJobs({
          pageSize: 12,
          cursor,
          filters: activeFilters,
        });
        const locationMatched = res.jobs.filter((j) =>
          activeFilters.province || activeFilters.city
            ? true
            : doesClientJobMatchLocation(j, loc)
        );
        setJobs(locationMatched);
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
    if (!resolvedLocation) return;
    const isSilent = skipInitialSkeletonRef.current;
    skipInitialSkeletonRef.current = false;
    loadJobs(1, null, filters, resolvedLocation, isSilent);
  }, [filters, resolvedLocation, loadJobs]);

  const handleFilterChange = (next: JobFilterParams) => {
    setCurrentPage(1);
    setCursorStack([null]);
    setFilters(next);
    const params = new URLSearchParams();
    if (next.query) params.set('q', next.query);
    if (
      next.province &&
      !(resolvedLocation?.type === 'province' && next.province === resolvedLocation.provinceName)
    ) {
      params.set('provinsi', next.province);
    }
    if (
      next.city &&
      !(resolvedLocation?.type === 'city' && next.city === resolvedLocation.name)
    ) {
      params.set('kota', next.city);
    }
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
    setFilters(
      resolvedLocation?.type === 'province'
        ? { province: resolvedLocation.provinceName }
        : resolvedLocation?.type === 'city'
          ? { city: resolvedLocation.name }
          : {}
    );
    setSearchParams({});
  };

  const handleNext = () => {
    const nextPage = currentPage + 1;
    const nextCursor = cursorStack[nextPage - 1] || null;
    setCurrentPage(nextPage);
    loadJobs(nextPage, nextCursor, filters, resolvedLocation);
  };

  const handlePrev = () => {
    if (currentPage <= 1) return;
    const prevPage = currentPage - 1;
    const prevCursor = cursorStack[prevPage - 1] || null;
    setCurrentPage(prevPage);
    loadJobs(prevPage, prevCursor, filters, resolvedLocation);
  };

  const groupedJobRows = useMemo(() => {
    if (jobs.length === 0) return [];
    const rows: Array<{
      id: string;
      title: string;
      items: JobPosting[];
      actionTo?: string;
      actionLabel?: string;
    }> = [];

    if (!filters.category) {
      const byCat = new Map<string, JobPosting[]>();
      for (const job of jobs) {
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
            title:
              rows.length === 0
                ? `Lowongan di ${resolvedLocation?.displayName || 'Lokasi Ini'}`
                : 'Bidang Pekerjaan Lainnya',
            items: misc.slice(i, i + 6),
          });
        }
      }
      return rows;
    }

    for (let i = 0; i < jobs.length; i += 6) {
      rows.push({
        id: `filtered-${i}`,
        title: i === 0 ? filters.category : `${filters.category} (Lainnya)`,
        items: jobs.slice(i, i + 6),
      });
    }
    return rows;
  }, [jobs, filters.category, resolvedLocation]);

  const relatedLocations = useMemo(() => {
    if (ssrData?.locationData?.relatedLocations && ssrData.locationData.relatedLocations.length > 0) {
      return ssrData.locationData.relatedLocations;
    }
    if (!resolvedLocation) return [];
    return INDONESIAN_LOCATION_ENTRIES.filter((entry) => {
      if (entry.slug === resolvedLocation.slug) return false;
      if (resolvedLocation.type === 'province') {
        return entry.type === 'city' && entry.provinceSlug === resolvedLocation.slug;
      }
      return (
        (entry.type === 'province' && entry.slug === resolvedLocation.provinceSlug) ||
        (entry.type === 'city' && entry.provinceSlug === resolvedLocation.provinceSlug)
      );
    })
      .slice(0, 12)
      .map((entry) => ({
        slug: entry.slug,
        displayName: entry.displayName,
        type: entry.type,
      }));
  }, [ssrData, resolvedLocation]);

  const popularLocations = useMemo(
    () =>
      POPULAR_LOCATION_SLUGS.map((slug) =>
        INDONESIAN_LOCATION_ENTRIES.find((entry) => entry.slug === slug)
      ).filter((entry): entry is ClientLocationEntry => Boolean(entry)),
    []
  );

  if (resolvingDynamic) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <LoadingSkeleton variant="jobs" label="Memuat informasi lowongan lokasi..." />
      </div>
    );
  }

  if (notFound || !resolvedLocation) {
    return <NotFoundPage />;
  }

  const canonicalPath = `/lokasi/${resolvedLocation.slug}`;
  const seoTitle = `Info Loker ${resolvedLocation.displayName} Terbaru 2026–2027 — CariKerjaan.web.id`;
  const seoDescription = `Temukan informasi lowongan kerja terbaru di ${resolvedLocation.displayName} melalui CariKerjaan.web.id. Jelajahi berbagai posisi pekerjaan berdasarkan pendidikan, pengalaman, dan jenis pekerjaan.`;

  const breadcrumbItems: Array<{ label: string; to?: string }> = [
    { label: 'Beranda', to: '/beranda' },
    { label: 'Lowongan Kerja', to: '/lowongan' },
  ];
  const schemaBreadcrumbs: Array<{ name: string; path: string }> = [
    { name: 'Beranda', path: '/beranda' },
    { name: 'Lowongan Kerja', path: '/lowongan' },
  ];
  if (
    resolvedLocation.type === 'city' &&
    resolvedLocation.provinceSlug &&
    resolvedLocation.provinceSlug !== resolvedLocation.slug
  ) {
    breadcrumbItems.push({
      label: resolvedLocation.provinceName,
      to: `/lokasi/${resolvedLocation.provinceSlug}`,
    });
    schemaBreadcrumbs.push({
      name: resolvedLocation.provinceName,
      path: `/lokasi/${resolvedLocation.provinceSlug}`,
    });
  }
  breadcrumbItems.push({ label: resolvedLocation.displayName });
  schemaBreadcrumbs.push({ name: resolvedLocation.displayName, path: canonicalPath });

  const structuredData = [
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: `Lowongan Kerja Terbaru di ${resolvedLocation.displayName}`,
      url: `${SITE_CONFIG.domain}${canonicalPath}`,
      description: seoDescription,
      inLanguage: 'id-ID',
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: schemaBreadcrumbs.map((item, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: item.name,
        item: `${SITE_CONFIG.domain}${item.path}`,
      })),
    },
  ];

  const shouldNoindex = hasFilterParams || (!loading && jobs.length === 0);

  return (
    <>
      <SeoHead
        title={seoTitle}
        description={seoDescription}
        keywords={[
          `loker ${resolvedLocation.displayName}`.toLowerCase(),
          `lowongan kerja ${resolvedLocation.displayName}`.toLowerCase(),
          `info loker ${resolvedLocation.displayName} terbaru`.toLowerCase(),
          `kerja di ${resolvedLocation.displayName}`.toLowerCase(),
          resolvedLocation.provinceName !== resolvedLocation.displayName
            ? `loker ${resolvedLocation.provinceName}`.toLowerCase()
            : '',
          'loker 2026',
          'loker 2027',
          'carikerjaan',
        ]
          .filter(Boolean)
          .join(', ')}
        canonicalPath={canonicalPath}
        noindex={shouldNoindex}
        structuredData={structuredData}
      />

      <section className="bg-[#F3F6FA] dark:bg-slate-900 border-b border-[#E5EAF1] dark:border-slate-800 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Breadcrumb items={breadcrumbItems} />
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FF8A00] mb-1.5">
            <MapPin className="w-4 h-4" />
            <span>
              {resolvedLocation.type === 'province'
                ? 'Direktori Loker Provinsi'
                : `Area ${resolvedLocation.provinceName}`}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#082B65] dark:text-white">
            Lowongan Kerja Terbaru di {resolvedLocation.displayName}
          </h1>
          <p className="text-sm text-[#687386] dark:text-slate-300 mt-1.5 mb-6 max-w-3xl leading-relaxed">
            Jelajahi peluang karir dan info loker terbaru di {resolvedLocation.displayName}
            {resolvedLocation.type === 'city' &&
            resolvedLocation.provinceName !== resolvedLocation.displayName
              ? ` (${resolvedLocation.provinceName})`
              : ''}{' '}
            untuk lulusan SMA/SMK, D3/S1, fresh graduate, hingga profesional. Semua lowongan terkurasi dan terhubung langsung ke kontak resmi perusahaan tanpa perantara.
          </p>
          <JobsCollapsibleFilter
            filters={filters}
            lockedProvince={
              resolvedLocation.type === 'province' ? resolvedLocation.provinceName : null
            }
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
            <p className="text-sm text-[#687386] dark:text-slate-400 tabular-nums">
              Menampilkan {jobs.length} lowongan aktif di {resolvedLocation.displayName}
            </p>
            <div className="flex items-center gap-2">
              <Link
                to="/lowongan"
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 text-xs font-semibold text-[#082B65] dark:text-slate-100 hover:bg-[#082B65] hover:text-white hover:border-[#082B65] dark:hover:bg-blue-600 transition-colors whitespace-nowrap"
              >
                <span>Semua Lowongan Indonesia</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                to="/kategori"
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 text-xs font-semibold text-[#082B65] dark:text-slate-100 hover:bg-[#082B65] hover:text-white hover:border-[#082B65] dark:hover:bg-blue-600 transition-colors whitespace-nowrap"
              >
                <span>Lihat Kategori</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {error ? (
            <ErrorState
              message={error}
              onRetry={() =>
                loadJobs(
                  currentPage,
                  cursorStack[currentPage - 1] || null,
                  filters,
                  resolvedLocation
                )
              }
            />
          ) : loading ? (
            <LoadingSkeleton
              variant="jobs"
              label={`Memuat lowongan kerja di ${resolvedLocation.displayName}...`}
            />
          ) : jobs.length === 0 ? (
            <EmptyState
              title={`Belum Ada Lowongan Aktif di ${resolvedLocation.displayName}`}
              description={`Saat ini belum ada lowongan aktif yang terdaftar untuk wilayah ${resolvedLocation.displayName}. Anda dapat melihat peluang kerja di provinsi terdekat atau seluruh Indonesia.`}
              actionLabel="Lihat Semua Lowongan"
              actionTo="/lowongan"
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

        {relatedLocations.length > 0 && (
          <div className="mt-12 pt-8 border-t border-[#E5EAF1] dark:border-slate-800">
            <h2 className="text-base font-bold text-[#082B65] dark:text-white mb-3">
              {resolvedLocation.type === 'province'
                ? `Kota & Kabupaten di ${resolvedLocation.provinceName}`
                : `Lokasi Terkait di ${resolvedLocation.provinceName}`}
            </h2>
            <div className="flex flex-wrap gap-2">
              {relatedLocations.map((rel) => (
                <Link
                  key={rel.slug}
                  to={`/lokasi/${rel.slug}`}
                  className="px-3 py-1.5 rounded-lg border border-[#E5EAF1] dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-900 text-xs font-medium text-[#182338] dark:text-slate-300 hover:border-[#082B65] hover:text-[#082B65] dark:hover:text-blue-300 transition-colors"
                >
                  Loker {rel.displayName}
                </Link>
              ))}
            </div>
          </div>
        )}

        <div className="mt-10 pt-8 border-t border-[#E5EAF1] dark:border-slate-800 grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div>
            <h2 className="text-base font-bold text-[#082B65] dark:text-white mb-3">
              Kategori Pekerjaan Populer
            </h2>
            <div className="flex flex-wrap gap-2">
              {(categoryItems.length > 0 ? categoryItems : DEFAULT_JOB_CATEGORIES)
                .slice(0, 10)
                .map((cat) => (
                  <Link
                    key={cat.slug}
                    to={`/kategori/${cat.slug}`}
                    className="px-3 py-1.5 rounded-full border border-[#E5EAF1] dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-medium text-[#182338] dark:text-slate-300 hover:border-[#082B65] hover:text-[#082B65] dark:hover:text-blue-300 transition-colors"
                  >
                    {cat.name}
                  </Link>
                ))}
            </div>
          </div>

          <div>
            <h2 className="text-base font-bold text-[#082B65] dark:text-white mb-3">
              Kota Populer Lainnya di Indonesia
            </h2>
            <div className="flex flex-wrap gap-2">
              {popularLocations.map((loc) => (
                <Link
                  key={loc.slug}
                  to={`/lokasi/${loc.slug}`}
                  className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
                    loc.slug === resolvedLocation.slug
                      ? 'bg-[#082B65] text-white border-[#082B65]'
                      : 'border-[#E5EAF1] dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-900 text-[#182338] dark:text-slate-300 hover:border-[#082B65] hover:text-[#082B65] dark:hover:text-blue-300'
                  }`}
                >
                  {loc.displayName}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <InlineAdSlot placement="inline_bottom" pageKey="jobs" />
    </>
  );
}
