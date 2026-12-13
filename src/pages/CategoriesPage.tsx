import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import type { DocumentData, QueryDocumentSnapshot } from 'firebase/firestore';
import { ArrowLeft, ArrowRight, Search, X } from 'lucide-react';
import {
  DEFAULT_JOB_CATEGORIES,
  SITE_CONFIG,
  normalizeCategoryKey,
} from '../config/site';
import {
  getActiveCategories,
  getCategoryBySlug,
  getCategoryJobCounts,
  getPublicJobs,
} from '../services/firestoreService';
import type { CategoryItem, JobFilterParams, JobPosting } from '../types/models';
import { generateSlug } from '../utils/format';
import { InlineAdSlot } from '../components/common/AdManager';
import { Breadcrumb } from '../components/common/Breadcrumb';
import { CategoryIcon } from '../components/common/CategoryIcon';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorState } from '../components/common/ErrorState';
import { LoadingSkeleton, RealLoadingBar } from '../components/common/LoadingSkeleton';
import { Pagination } from '../components/common/Pagination';
import { SeoHead } from '../components/common/SeoHead';
import { FilterPanel } from '../components/jobs/FilterPanel';
import { JobCard } from '../components/jobs/JobCard';
import { SearchBar } from '../components/jobs/SearchBar';
import { useSsrData } from '../ssr/SsrDataContext';

const FALLBACK_CATEGORIES: CategoryItem[] = DEFAULT_JOB_CATEGORIES.map((c, idx) => ({
  id: c.slug,
  name: c.name,
  slug: c.slug,
  iconName: c.iconName,
  subcategories: [...c.subcategories],
  isActive: true,
  order: idx + 1,
  createdAt: '',
  updatedAt: '',
}));

function lookupCategoryCount(
  counts: Record<string, number>,
  cat: Pick<CategoryItem, 'name' | 'slug'>
): number {
  const norm = normalizeCategoryKey(cat.name);
  return counts[norm] ?? counts[cat.slug.toLowerCase()] ?? counts[cat.name.toLowerCase()] ?? 0;
}

export function CategoriesPage() {
  const ssrData = useSsrData();
  const hasSsrCategories = Boolean(ssrData && Array.isArray(ssrData.categories));

  const [categories, setCategories] = useState<CategoryItem[]>(() =>
    ssrData?.categories && ssrData.categories.length > 0 ? ssrData.categories : FALLBACK_CATEGORIES
  );
  const [jobCounts, setJobCounts] = useState<Record<string, number>>(
    () => ssrData?.categoryCounts || {}
  );
  const [totalActiveJobs, setTotalActiveJobs] = useState(() => ssrData?.totalActiveJobs || 0);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(!hasSsrCategories);

  useEffect(() => {
    let active = true;
    Promise.all([getActiveCategories(), getCategoryJobCounts()])
      .then(([cats, countResult]) => {
        if (!active) return;
        if (cats.length > 0) setCategories(cats);
        setJobCounts(countResult.counts);
        setTotalActiveJobs(countResult.totalActiveJobs);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredCategories = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return categories;
    return categories.filter((cat) => {
      if (cat.name.toLowerCase().includes(q) || cat.slug.toLowerCase().includes(q)) {
        return true;
      }
      return (cat.subcategories || []).some((sub) => sub.toLowerCase().includes(q));
    });
  }, [categories, searchTerm]);

  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Kategori Pekerjaan Indonesia — CariKerjaan.web.id',
    url: `${SITE_CONFIG.domain}/kategori`,
    description:
      'Direktori lengkap 40+ kategori dan subkategori pekerjaan profesional di Indonesia beserta jumlah lowongan aktif.',
  };

  return (
    <>
      <SeoHead
        title="Semua Kategori Pekerjaan Indonesia — CariKerjaan.web.id"
        description="Telusuri 40 kategori pekerjaan profesional di Indonesia lengkap dengan subkategori dan jumlah lowongan aktif terbaru."
        canonicalPath="/kategori"
        structuredData={structuredData}
      />

      <section className="bg-[#F3F6FA] dark:bg-slate-900 border-b border-[#E5EAF1] dark:border-slate-800 py-8 lg:py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Breadcrumb
            items={[
              { label: 'Beranda', to: '/beranda' },
              { label: 'Kategori Pekerjaan' },
            ]}
          />
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-[#082B65] dark:text-white">
                Direktori Kategori Pekerjaan
              </h1>
              <p className="text-sm text-[#687386] dark:text-slate-300 mt-1.5 max-w-2xl">
                Temukan lowongan berdasarkan {categories.length} bidang pekerjaan utama dan subkategori profesi di seluruh Indonesia.
              </p>
            </div>
            <p className="text-xs font-semibold text-[#082B65] dark:text-blue-300 tabular-nums">
              {totalActiveJobs} lowongan aktif tersedia
            </p>
          </div>

          <div className="mt-6 max-w-xl relative">
            <Search
              className="w-4 h-4 text-[#687386] dark:text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Cari kategori atau subkategori (misal: IT, Akuntansi, Barista, Admin)..."
              aria-label="Cari kategori pekerjaan"
              className="w-full pl-10 pr-10 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-[#182338] dark:text-slate-100 placeholder:text-[#687386] dark:placeholder:text-slate-400 focus:outline-none focus:border-[#082B65] dark:focus:border-blue-400"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                aria-label="Hapus pencarian kategori"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#687386] hover:text-[#182338] dark:text-slate-400 dark:hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </section>

      <RealLoadingBar active={loading} />
      <InlineAdSlot placement="inline_top" pageKey="jobs" />

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-12">
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#E5EAF1] dark:border-slate-800 mb-2">
          <p className="text-xs text-[#687386] dark:text-slate-400 tabular-nums">
            Menampilkan {filteredCategories.length} dari {categories.length} kategori pekerjaan
          </p>
          <Link
            to="/lowongan"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#082B65] dark:text-blue-400 hover:text-[#FF8A00]"
          >
            <span>Lihat Semua Lowongan</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {filteredCategories.length === 0 ? (
          <EmptyState
            title="Kategori Tidak Ditemukan"
            description={`Tidak ada kategori atau subkategori yang cocok dengan kata kunci "${searchTerm}".`}
            actionLabel="Tampilkan Semua Kategori"
            onAction={() => setSearchTerm('')}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8">
            {filteredCategories.map((cat) => {
              const count = lookupCategoryCount(jobCounts, cat);
              const subs = cat.subcategories || [];
              return (
                <div
                  key={cat.id}
                  className="py-4 border-b border-[#E5EAF1] dark:border-slate-800 flex flex-col justify-between gap-2"
                >
                  <Link
                    to={`/kategori/${cat.slug}`}
                    className="group flex items-center justify-between gap-3"
                  >
                    <span className="inline-flex items-center gap-2.5 min-w-0">
                      <CategoryIcon
                        iconName={cat.iconName}
                        className="w-4 h-4 text-[#082B65] dark:text-blue-400 group-hover:text-[#FF8A00] transition-colors shrink-0"
                      />
                      <span className="text-sm font-semibold text-[#182338] dark:text-slate-100 group-hover:text-[#082B65] dark:group-hover:text-blue-300 transition-colors truncate">
                        {cat.name}
                      </span>
                    </span>
                    <span className="text-xs font-medium text-[#687386] dark:text-slate-400 tabular-nums whitespace-nowrap shrink-0">
                      {count} lowongan
                    </span>
                  </Link>

                  {subs.length > 0 && (
                    <div className="pl-6.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#687386] dark:text-slate-400">
                      {subs.slice(0, 4).map((sub, idx) => (
                        <span key={sub} className="inline-flex items-center gap-2">
                          <Link
                            to={`/kategori/${cat.slug}?sub=${encodeURIComponent(sub)}`}
                            className="hover:text-[#082B65] dark:hover:text-blue-300 hover:underline transition-colors"
                          >
                            {sub}
                          </Link>
                          {idx < Math.min(subs.length, 4) - 1 && (
                            <span aria-hidden="true" className="text-[#CBD5E1] dark:text-slate-700">
                              ·
                            </span>
                          )}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </>
  );
}

export function CategoryDetailPage() {
  const { slug = '' } = useParams<{ slug: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const ssrData = useSsrData();

  const hasFilterParams = useMemo(() => {
    return ['q', 'provinsi', 'sub', 'kota', 'pendidikan', 'tipe', 'sistem', 'gaji', 'hari', 'page'].some(
      (k) => Boolean(searchParams.get(k)?.trim())
    );
  }, [searchParams]);

  const initialCategory = useMemo(() => {
    if (ssrData?.category) return ssrData.category;
    if (ssrData?.notFound) return null;
    const matched = FALLBACK_CATEGORIES.find((c) => c.slug === slug);
    return matched || null;
  }, [ssrData, slug]);

  const [category, setCategory] = useState<CategoryItem | null>(initialCategory);
  const [allCategories, setAllCategories] = useState<CategoryItem[]>(() =>
    ssrData?.categories && ssrData.categories.length > 0 ? ssrData.categories : FALLBACK_CATEGORIES
  );
  const [catLoading, setCatLoading] = useState(
    () => !ssrData?.category && !ssrData?.notFound
  );
  const [catFetchError, setCatFetchError] = useState<string | null>(null);
  const [catNotFound, setCatNotFound] = useState(() => Boolean(ssrData?.notFound));

  const [filters, setFilters] = useState<JobFilterParams>(() => ({
    query: searchParams.get('q') || '',
    province: searchParams.get('provinsi') || '',
    category: initialCategory?.name || '',
    subcategory: searchParams.get('sub') || '',
  }));

  const hasSsrCatJobs = Boolean(!hasFilterParams && ssrData && Array.isArray(ssrData.jobs));
  const [jobs, setJobs] = useState<JobPosting[]>(() => (hasSsrCatJobs ? ssrData?.jobs || [] : []));
  const [loadingJobs, setLoadingJobs] = useState(!hasSsrCatJobs);
  const [error, setError] = useState<string | null>(null);
  const [cursorStack, setCursorStack] = useState<Array<QueryDocumentSnapshot<DocumentData> | null>>([null]);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);

  useEffect(() => {
    let active = true;
    if (!ssrData?.category && !ssrData?.notFound) {
      setCatLoading(true);
    }
    setCatFetchError(null);
    Promise.all([getCategoryBySlug(slug), getActiveCategories()])
      .then(([found, cats]) => {
        if (!active) return;
        if (cats.length > 0) setAllCategories(cats);
        if (!found) {
          setCategory(null);
          setCatNotFound(true);
        } else {
          setCatNotFound(false);
          setCategory(found);
          setFilters((prev) => ({
            ...prev,
            category: found.name,
          }));
        }
      })
      .catch((err) => {
        if (!active) return;
        if (!ssrData?.category) {
          setCatFetchError(
            err instanceof Error ? err.message : 'Gagal memuat informasi kategori.'
          );
        }
      })
      .finally(() => {
        if (active) setCatLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug, ssrData]);

  useEffect(() => {
    const urlSub = searchParams.get('sub') || '';
    const urlQ = searchParams.get('q') || '';
    const urlProv = searchParams.get('provinsi') || '';
    setFilters((prev) => {
      if (
        prev.subcategory === urlSub &&
        prev.query === urlQ &&
        prev.province === urlProv
      ) {
        return prev;
      }
      return {
        ...prev,
        query: urlQ,
        province: urlProv,
        subcategory: urlSub,
      };
    });
  }, [searchParams]);

  const loadJobs = useCallback(
    async (
      pageIdx: number,
      cursor: QueryDocumentSnapshot<DocumentData> | null,
      activeFilters: JobFilterParams
    ) => {
      if (!activeFilters.category) {
        setJobs([]);
        setLoadingJobs(false);
        return;
      }
      setLoadingJobs(true);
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
        setError(err instanceof Error ? err.message : 'Gagal memuat daftar lowongan kategori.');
      } finally {
        setLoadingJobs(false);
      }
    },
    []
  );

  useEffect(() => {
    if (!category) return;
    loadJobs(1, null, { ...filters, category: category.name });
  }, [category, filters, loadJobs]);

  const handleFilterChange = (next: JobFilterParams) => {
    setCurrentPage(1);
    setCursorStack([null]);
    const enforced: JobFilterParams = {
      ...next,
      category: next.category || category?.name || '',
    };
    setFilters(enforced);
    const params = new URLSearchParams();
    if (enforced.query) params.set('q', enforced.query);
    if (enforced.province) params.set('provinsi', enforced.province);
    if (enforced.subcategory) params.set('sub', enforced.subcategory);
    setSearchParams(params);
  };

  const handleSelectSubcategory = (subName: string) => {
    const nextSub = filters.subcategory === subName ? '' : subName;
    handleFilterChange({ ...filters, subcategory: nextSub });
  };

  const handleReset = () => {
    setCurrentPage(1);
    setCursorStack([null]);
    setFilters({ category: category?.name || '', subcategory: '' });
    setSearchParams({});
  };

  if (catFetchError && !category) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <SeoHead
          title="Kategori Pekerjaan — CariKerjaan.web.id"
          description="Informasi lowongan berdasarkan kategori pekerjaan di CariKerjaan.web.id."
          canonicalPath={`/kategori/${slug}`}
          noindex={false}
        />
        <ErrorState
          message={catFetchError}
          onRetry={() => window.location.reload()}
        />
      </div>
    );
  }

  if ((!catLoading && !category) || catNotFound) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <SeoHead
          title="Kategori Pekerjaan Tidak Ditemukan"
          description="Kategori pekerjaan yang Anda cari tidak tersedia atau sudah dinonaktifkan."
          canonicalPath={`/kategori/${slug}`}
          noindex
        />
        <EmptyState
          title="Kategori Pekerjaan Tidak Ditemukan"
          description="Kategori yang Anda tuju tidak tersedia atau sudah dinonaktifkan."
          actionLabel="Lihat Semua Kategori"
          actionTo="/kategori"
        />
      </div>
    );
  }

  const activeCategoryName = category?.name || 'Kategori Pekerjaan';
  const activeSubcategories = category?.subcategories || [];

  const structuredData = [
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: `Lowongan Kerja ${activeCategoryName}`,
      url: `${SITE_CONFIG.domain}/kategori/${category?.slug || slug}`,
      description: `Daftar lowongan kerja terbaru bidang ${activeCategoryName} di Indonesia dari perusahaan resmi dan terkurasi.`,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Beranda',
          item: `${SITE_CONFIG.domain}/beranda`,
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: 'Kategori Pekerjaan',
          item: `${SITE_CONFIG.domain}/kategori`,
        },
        {
          '@type': 'ListItem',
          position: 3,
          name: activeCategoryName,
          item: `${SITE_CONFIG.domain}/kategori/${category?.slug || slug}`,
        },
      ],
    },
  ];

  return (
    <>
      <SeoHead
        title={`Lowongan Kerja ${activeCategoryName} Terbaru`}
        description={`Temukan lowongan kerja bidang ${activeCategoryName}${
          activeSubcategories.length > 0
            ? ` (${activeSubcategories.slice(0, 3).join(', ')})`
            : ''
        } terbaru di seluruh Indonesia melalui CariKerjaan.web.id.`}
        canonicalPath={`/kategori/${category?.slug || generateSlug(activeCategoryName)}`}
        noindex={hasFilterParams}
        structuredData={structuredData}
      />

      <section className="bg-[#F3F6FA] dark:bg-slate-900 border-b border-[#E5EAF1] dark:border-slate-800 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Breadcrumb
            items={[
              { label: 'Beranda', to: '/beranda' },
              { label: 'Kategori', to: '/kategori' },
              { label: activeCategoryName },
            ]}
          />

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-5">
            <div className="flex items-start gap-3">
              <CategoryIcon
                iconName={category?.iconName}
                className="w-7 h-7 text-[#082B65] dark:text-blue-400 mt-1 shrink-0"
              />
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold text-[#082B65] dark:text-white">
                  Lowongan {activeCategoryName}
                </h1>
                <p className="text-sm text-[#687386] dark:text-slate-300 mt-1">
                  Jelajahi peluang karir aktif bidang {activeCategoryName} dari perusahaan resmi di seluruh Indonesia.
                </p>
              </div>
            </div>
            <Link
              to="/kategori"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#082B65] dark:text-blue-400 hover:text-[#FF8A00] whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Semua Kategori</span>
            </Link>
          </div>

          {activeSubcategories.length > 0 && (
            <div className="mb-6 flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-[#E5EAF1] dark:border-slate-800 pb-3">
              <span className="text-xs font-semibold text-[#687386] dark:text-slate-400">
                Subkategori:
              </span>
              <button
                type="button"
                onClick={() => handleSelectSubcategory('')}
                className={`text-xs font-semibold pb-0.5 border-b-2 transition-colors ${
                  !filters.subcategory
                    ? 'border-[#FF8A00] text-[#082B65] dark:text-white'
                    : 'border-transparent text-[#687386] dark:text-slate-400 hover:text-[#082B65] dark:hover:text-white'
                }`}
              >
                Semua
              </button>
              {activeSubcategories.map((sub) => {
                const activeSub = filters.subcategory?.toLowerCase() === sub.toLowerCase();
                return (
                  <button
                    key={sub}
                    type="button"
                    onClick={() => handleSelectSubcategory(sub)}
                    className={`text-xs font-medium pb-0.5 border-b-2 transition-colors ${
                      activeSub
                        ? 'border-[#FF8A00] text-[#082B65] dark:text-white font-semibold'
                        : 'border-transparent text-[#687386] dark:text-slate-400 hover:text-[#082B65] dark:hover:text-white'
                    }`}
                  >
                    {sub}
                  </button>
                );
              })}
            </div>
          )}

          <SearchBar
            initialQuery={filters.query || ''}
            initialProvince={filters.province || ''}
            onSearch={({ query, province }) =>
              handleFilterChange({ ...filters, query, province })
            }
          />
        </div>
      </section>

      <RealLoadingBar active={loadingJobs || catLoading} />
      <InlineAdSlot placement="inline_top" pageKey="jobs" />

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-3">
            <FilterPanel
              filters={filters}
              categories={allCategories.map((c) => c.name)}
              categoryItems={allCategories}
              onChange={handleFilterChange}
              onReset={handleReset}
            />
          </div>

          <div className="lg:col-span-9 space-y-6">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <p className="text-sm text-[#687386] dark:text-slate-400 tabular-nums">
                Menampilkan {jobs.length} lowongan aktif untuk{' '}
                <span className="font-semibold text-[#182338] dark:text-white">
                  {activeCategoryName}
                </span>
                {filters.subcategory ? ` (${filters.subcategory})` : ''}
              </p>
            </div>

            {error ? (
              <ErrorState
                message={error}
                onRetry={() =>
                  loadJobs(currentPage, cursorStack[currentPage - 1] || null, {
                    ...filters,
                    category: activeCategoryName,
                  })
                }
              />
            ) : loadingJobs ? (
              <LoadingSkeleton variant="jobs" label={`Memuat lowongan ${activeCategoryName}...`} />
            ) : jobs.length === 0 ? (
              <EmptyState
                title={`Belum Ada Lowongan ${activeCategoryName}`}
                description={
                  filters.subcategory
                    ? `Belum ada lowongan aktif untuk subkategori "${filters.subcategory}". Coba tampilkan semua subkategori atau cari di kategori lainnya.`
                    : `Saat ini belum ada lowongan aktif pada kategori ${activeCategoryName}. Coba lihat semua lowongan atau pilih kategori lain.`
                }
                actionLabel={filters.subcategory ? 'Tampilkan Semua Subkategori' : 'Lihat Semua Lowongan'}
                onAction={filters.subcategory ? handleReset : undefined}
                actionTo={filters.subcategory ? undefined : '/lowongan'}
              />
            ) : (
              <>
                <div className="space-y-6">
                  {Array.from({ length: Math.ceil(jobs.length / 6) }, (_, rowIdx) => (
                    <div
                      key={rowIdx}
                      className="flex items-stretch gap-3 sm:gap-4 overflow-x-auto snap-x snap-mandatory scroll-smooth no-scrollbar pb-1 -mx-4 px-4 sm:mx-0 sm:px-0"
                    >
                      {jobs.slice(rowIdx * 6, rowIdx * 6 + 6).map((job) => (
                        <JobCard key={job.id} job={job} layout="row" />
                      ))}
                    </div>
                  ))}
                </div>
                <Pagination
                  currentPage={currentPage}
                  hasPrev={currentPage > 1}
                  hasNext={hasMore}
                  onPrev={() => {
                    if (currentPage <= 1) return;
                    const prevPage = currentPage - 1;
                    setCurrentPage(prevPage);
                    loadJobs(prevPage, cursorStack[prevPage - 1] || null, {
                      ...filters,
                      category: activeCategoryName,
                    });
                  }}
                  onNext={() => {
                    const nextPage = currentPage + 1;
                    setCurrentPage(nextPage);
                    loadJobs(nextPage, cursorStack[nextPage - 1] || null, {
                      ...filters,
                      category: activeCategoryName,
                    });
                  }}
                  loading={loadingJobs}
                />
              </>
            )}
          </div>
        </div>
      </section>

      <InlineAdSlot placement="inline_bottom" pageKey="jobs" />
    </>
  );
}
