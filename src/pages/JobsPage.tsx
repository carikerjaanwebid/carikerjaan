import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import type { DocumentData, QueryDocumentSnapshot } from 'firebase/firestore';
import { getActiveCategories, getPublicJobs } from '../services/firestoreService';
import type { CategoryItem, JobFilterParams, JobPosting } from '../types/models';
import { InlineAdSlot } from '../components/common/AdManager';
import { Breadcrumb } from '../components/common/Breadcrumb';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorState } from '../components/common/ErrorState';
import { LoadingSkeleton, RealLoadingBar } from '../components/common/LoadingSkeleton';
import { Pagination } from '../components/common/Pagination';
import { SeoHead } from '../components/common/SeoHead';
import { FilterPanel } from '../components/jobs/FilterPanel';
import { JobCard } from '../components/jobs/JobCard';
import { SearchBar } from '../components/jobs/SearchBar';

export function JobsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [filters, setFilters] = useState<JobFilterParams>(() => ({
    query: searchParams.get('q') || '',
    province: searchParams.get('provinsi') || '',
    category: searchParams.get('kategori') || '',
    subcategory: searchParams.get('sub') || '',
  }));
  const [categories, setCategories] = useState<string[]>([]);
  const [categoryItems, setCategoryItems] = useState<CategoryItem[]>([]);
  const [jobs, setJobs] = useState<JobPosting[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cursorStack, setCursorStack] = useState<Array<QueryDocumentSnapshot<DocumentData> | null>>([null]);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);

  useEffect(() => {
    getActiveCategories()
      .then((list) => {
        setCategoryItems(list);
        setCategories(list.map((c) => c.name));
      })
      .catch(() => {});
  }, []);

  const loadJobs = useCallback(
    async (pageIdx: number, cursor: QueryDocumentSnapshot<DocumentData> | null, activeFilters: JobFilterParams) => {
      setLoading(true);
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
        setError(err instanceof Error ? err.message : 'Gagal memuat daftar lowongan.');
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    loadJobs(1, null, filters);
  }, [filters, loadJobs]);

  const handleFilterChange = (next: JobFilterParams) => {
    setCurrentPage(1);
    setCursorStack([null]);
    setFilters(next);
    const params = new URLSearchParams();
    if (next.query) params.set('q', next.query);
    if (next.province) params.set('provinsi', next.province);
    if (next.category) params.set('kategori', next.category);
    if (next.subcategory) params.set('sub', next.subcategory);
    setSearchParams(params);
  };

  const handleReset = () => {
    setCurrentPage(1);
    setCursorStack([null]);
    setFilters({});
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

  return (
    <>
      <SeoHead
        title="Cari Lowongan Kerja Terbaru di Indonesia"
        description="Temukan ribuan lowongan pekerjaan terbaru di seluruh Indonesia berdasarkan lokasi, pendidikan, gaji, sistem kerja, dan kategori."
        canonicalPath="/lowongan"
      />

      <section className="bg-[#F3F6FA] dark:bg-slate-900 border-b border-[#E5EAF1] dark:border-slate-800 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Breadcrumb items={[{ label: 'Beranda', to: '/beranda' }, { label: 'Lowongan Kerja' }]} />
          <h1 className="text-2xl sm:text-3xl font-bold text-[#082B65] dark:text-white">
            Cari Lowongan Pekerjaan
          </h1>
          <p className="text-sm text-[#687386] dark:text-slate-300 mt-1 mb-6">
            Gunakan kata kunci dan filter di bawah untuk menyaring peluang kerja yang paling sesuai.
          </p>
          <SearchBar
            initialQuery={filters.query || ''}
            initialProvince={filters.province || ''}
            onSearch={({ query, province }) =>
              handleFilterChange({ ...filters, query, province })
            }
          />
        </div>
      </section>

      <RealLoadingBar active={loading} />
      <InlineAdSlot placement="inline_top" pageKey="jobs" />

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-3">
            <FilterPanel
              filters={filters}
              categories={categories}
              categoryItems={categoryItems}
              onChange={handleFilterChange}
              onReset={handleReset}
            />
          </div>

          <div className="lg:col-span-9 space-y-6">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <p className="text-sm text-[#687386] dark:text-slate-400 tabular-nums">
                Menampilkan {jobs.length} lowongan aktif terverifikasi moderasi
              </p>
              <Link
                to="/kategori"
                className="text-xs font-semibold text-[#082B65] dark:text-blue-400 hover:text-[#FF8A00]"
              >
                Jelajahi Semua 40 Kategori →
              </Link>
            </div>

            {error ? (
              <ErrorState
                message={error}
                onRetry={() => loadJobs(currentPage, cursorStack[currentPage - 1] || null, filters)}
              />
            ) : loading ? (
              <LoadingSkeleton rows={6} variant="cards" />
            ) : jobs.length === 0 ? (
              <EmptyState
                title="Lowongan Tidak Ditemukan"
                description="Tidak ada lowongan aktif yang cocok dengan kriteria pencarian saat ini. Coba ubah atau atur ulang filter."
                actionLabel="Reset Semua Filter"
                onAction={handleReset}
              />
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {jobs.map((job) => (
                    <JobCard key={job.id} job={job} />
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
        </div>
      </section>

      <InlineAdSlot placement="inline_bottom" pageKey="jobs" />
    </>
  );
}
