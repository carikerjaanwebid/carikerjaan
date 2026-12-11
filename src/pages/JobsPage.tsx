import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import type { DocumentData, QueryDocumentSnapshot } from 'firebase/firestore';
import { ChevronRight } from 'lucide-react';
import { getActiveCategories, getPublicJobs } from '../services/firestoreService';
import type { CategoryItem, JobFilterParams, JobPosting } from '../types/models';
import { generateSlug } from '../utils/format';
import { InlineAdSlot } from '../components/common/AdManager';
import { Breadcrumb } from '../components/common/Breadcrumb';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorState } from '../components/common/ErrorState';
import { LoadingSkeleton, RealLoadingBar } from '../components/common/LoadingSkeleton';
import { Pagination } from '../components/common/Pagination';
import { SeoHead } from '../components/common/SeoHead';
import { FilterPanel } from '../components/jobs/FilterPanel';
import { HorizontalJobSection } from '../components/jobs/HorizontalJobSection';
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
            title: rows.length === 0 ? 'Lowongan Tersedia' : 'Bidang Pekerjaan Lainnya',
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
  }, [jobs, filters.category]);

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
        </div>
      </section>

      <InlineAdSlot placement="inline_bottom" pageKey="jobs" />
    </>
  );
}
