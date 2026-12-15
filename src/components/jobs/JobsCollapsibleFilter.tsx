import React, { useEffect, useMemo, useRef, useState } from 'react';
import { RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react';
import {
  DEFAULT_JOB_CATEGORIES,
  EDUCATION_LEVELS,
  INDONESIAN_PROVINCES,
  JOB_TYPES,
  WORK_SYSTEMS,
  normalizeCategoryKey,
} from '../../config/site';
import type { CategoryItem, JobFilterParams, JobType, WorkSystem } from '../../types/models';

interface JobsCollapsibleFilterProps {
  filters: JobFilterParams;
  lockedProvince?: string | null;
  categories: string[];
  categoryItems?: CategoryItem[];
  onApplyFilters: (next: JobFilterParams) => void;
  onResetFilters: () => void;
}

const fieldCls =
  'w-full px-3 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs sm:text-sm text-[#182338] dark:text-slate-100 bg-white dark:bg-slate-800 focus:outline-none focus:border-[#082B65] dark:focus:border-blue-400';

const labelCls = 'block text-xs font-semibold text-[#182338] dark:text-slate-200 mb-1';

const SALARY_LABELS: Record<number, string> = {
  2500000: 'Min. Rp 2,5 Jt',
  4000000: 'Min. Rp 4 Jt',
  6000000: 'Min. Rp 6 Jt',
  10000000: 'Min. Rp 10 Jt',
};

const PUBLISHED_LABELS: Record<number, string> = {
  1: '24 Jam Terakhir',
  7: '7 Hari Terakhir',
  30: '30 Hari Terakhir',
};

export function JobsCollapsibleFilter({
  filters,
  lockedProvince,
  categories,
  categoryItems,
  onApplyFilters,
  onResetFilters,
}: JobsCollapsibleFilterProps) {
  const [queryInput, setQueryInput] = useState(filters.query || '');
  const [isOpen, setIsOpen] = useState(false);
  const [draftFilters, setDraftFilters] = useState<JobFilterParams>(filters);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setQueryInput(filters.query || '');
  }, [filters.query]);

  useEffect(() => {
    if (!isOpen) {
      setDraftFilters(filters);
    }
  }, [filters, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };
    const handleClickOutside = (e: MouseEvent) => {
      // Only handle desktop click-outside; mobile uses dedicated backdrop overlay
      if (typeof window !== 'undefined' && window.innerWidth < 768) return;
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const categoryOptions = useMemo(() => {
    if (categories.length > 0) return categories;
    return DEFAULT_JOB_CATEGORIES.map((c) => c.name);
  }, [categories]);

  const activeCategoryObj = draftFilters.category
    ? (categoryItems || []).find(
        (c) => normalizeCategoryKey(c.name) === normalizeCategoryKey(draftFilters.category || '')
      ) ||
      DEFAULT_JOB_CATEGORIES.find(
        (c) => normalizeCategoryKey(c.name) === normalizeCategoryKey(draftFilters.category || '')
      )
    : undefined;
  const activeSubcategories = activeCategoryObj?.subcategories || [];

  const activeChips = useMemo(() => {
    const chips: Array<{ key: keyof JobFilterParams; label: string }> = [];
    if (filters.province && filters.province !== lockedProvince) {
      chips.push({ key: 'province', label: `Provinsi: ${filters.province}` });
    }
    if (filters.city?.trim()) {
      chips.push({ key: 'city', label: `Lokasi: ${filters.city.trim()}` });
    }
    if (filters.category) {
      chips.push({ key: 'category', label: `Kategori: ${filters.category}` });
    }
    if (filters.subcategory) {
      chips.push({ key: 'subcategory', label: `Subkategori: ${filters.subcategory}` });
    }
    if (filters.education) {
      chips.push({ key: 'education', label: `Pendidikan: ${filters.education}` });
    }
    if (filters.jobType) {
      chips.push({ key: 'jobType', label: `Jenis: ${filters.jobType}` });
    }
    if (filters.workSystem) {
      chips.push({ key: 'workSystem', label: `Sistem: ${filters.workSystem}` });
    }
    if (filters.minSalary && filters.minSalary > 0) {
      chips.push({
        key: 'minSalary',
        label: `Gaji: ${SALARY_LABELS[filters.minSalary] || `Min. Rp ${filters.minSalary.toLocaleString('id-ID')}`}`,
      });
    }
    if (filters.publishedWithinDays && filters.publishedWithinDays > 0) {
      chips.push({
        key: 'publishedWithinDays',
        label: `Publikasi: ${PUBLISHED_LABELS[filters.publishedWithinDays] || `${filters.publishedWithinDays} hari`}`,
      });
    }
    return chips;
  }, [filters, lockedProvince]);

  const activeFilterCount = activeChips.length;

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onApplyFilters({
      ...filters,
      query: queryInput.trim(),
    });
  };

  const handleToggleOpen = () => {
    if (!isOpen) {
      setDraftFilters({ ...filters, query: queryInput.trim() });
    }
    setIsOpen((prev) => !prev);
  };

  const updateDraft = <K extends keyof JobFilterParams>(
    key: K,
    value: JobFilterParams[K]
  ) => {
    setDraftFilters((prev) => ({ ...prev, [key]: value }));
  };

  const handleApplyDrawer = () => {
    onApplyFilters({
      ...draftFilters,
      query: queryInput.trim(),
    });
    setIsOpen(false);
  };

  const handleResetInsideDrawer = () => {
    const emptyState: JobFilterParams = {
      query: '',
      province: lockedProvince || '',
      city: '',
      category: '',
      subcategory: '',
      education: '',
      jobType: '',
      workSystem: '',
      minSalary: 0,
      publishedWithinDays: 0,
    };
    setQueryInput('');
    setDraftFilters(emptyState);
    onResetFilters();
  };

  const handleRemoveSingleFilter = (key: keyof JobFilterParams) => {
    const next: JobFilterParams = { ...filters };
    if (key === 'category') {
      next.category = '';
      next.subcategory = '';
    } else if (key === 'province') {
      next.province = lockedProvince || '';
    } else if (key === 'minSalary' || key === 'publishedWithinDays') {
      next[key] = 0;
    } else {
      next[key] = '';
    }
    onApplyFilters(next);
  };

  return (
    <div ref={containerRef} className="relative space-y-3">
      {/* Main Search + Filter Toggle Bar */}
      <form
        onSubmit={handleSearchSubmit}
        role="search"
        aria-label="Pencarian dan filter lowongan pekerjaan"
        className="bg-white dark:bg-slate-900 border border-[#E5EAF1] dark:border-slate-700 rounded-xl p-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-2 shadow-xs"
      >
        <div className="flex-1 flex items-center gap-2.5 px-3 min-h-[44px]">
          <Search
            className="w-4 h-4 sm:w-5 sm:h-5 text-[#687386] dark:text-slate-400 shrink-0"
            aria-hidden="true"
          />
          <label htmlFor="jobs-search-query" className="sr-only">
            Cari posisi atau nama perusahaan
          </label>
          <input
            id="jobs-search-query"
            type="text"
            value={queryInput}
            onChange={(e) => setQueryInput(e.target.value)}
            placeholder="Cari posisi, lowongan, atau nama perusahaan"
            className="w-full text-sm text-[#182338] dark:text-white placeholder:text-[#687386] dark:placeholder:text-slate-400 focus:outline-none bg-transparent"
          />
          {queryInput && (
            <button
              type="button"
              onClick={() => {
                setQueryInput('');
                if (filters.query) {
                  onApplyFilters({ ...filters, query: '' });
                }
              }}
              aria-label="Hapus kata kunci pencarian"
              className="p-1 text-[#687386] hover:text-[#182338] dark:text-slate-400 dark:hover:text-white shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="submit"
            className="flex-1 sm:flex-initial min-h-[44px] px-5 py-2.5 rounded-lg bg-[#FF8A00] text-white text-xs sm:text-sm font-semibold hover:bg-[#E67C00] transition-colors whitespace-nowrap"
          >
            Cari Lowongan
          </button>

          <button
            type="button"
            onClick={handleToggleOpen}
            aria-expanded={isOpen}
            aria-controls="jobs-filter-panel"
            className={`inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-lg border text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
              isOpen || activeFilterCount > 0
                ? 'bg-[#082B65] dark:bg-blue-700 border-[#082B65] dark:border-blue-700 text-white'
                : 'bg-[#F8FAFC] dark:bg-slate-800 border-[#E5EAF1] dark:border-slate-700 text-[#082B65] dark:text-slate-100 hover:bg-[#F3F6FA] dark:hover:bg-slate-700'
            }`}
          >
            <SlidersHorizontal className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="tabular-nums">
              {activeFilterCount > 0 ? `Filter (${activeFilterCount})` : 'Filter'}
            </span>
          </button>
        </div>
      </form>

      {/* Active Filter Chips */}
      {activeChips.length > 0 && (
        <div
          className="flex flex-wrap items-center gap-2"
          aria-label="Filter aktif"
        >
          {activeChips.map((chip) => (
            <span
              key={chip.key}
              className="inline-flex items-center gap-1.5 pl-3 pr-1.5 py-1 rounded-full border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium text-[#182338] dark:text-slate-100 max-w-full"
            >
              <span className="truncate">{chip.label}</span>
              <button
                type="button"
                onClick={() => handleRemoveSingleFilter(chip.key)}
                aria-label={`Hapus filter ${chip.label}`}
                className="w-5 h-5 rounded-full inline-flex items-center justify-center text-[#687386] dark:text-slate-400 hover:bg-[#F3F6FA] dark:hover:bg-slate-700 hover:text-[#182338] dark:hover:text-white transition-colors shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </span>
          ))}
          {activeChips.length > 1 && (
            <button
              type="button"
              onClick={onResetFilters}
              className="text-xs font-semibold text-[#FF8A00] hover:text-[#E67C00] px-2 py-1 whitespace-nowrap"
            >
              Reset semua
            </button>
          )}
        </div>
      )}

      {/* Mobile Bottom Sheet Backdrop */}
      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          aria-hidden="true"
          className="md:hidden fixed inset-0 z-40 bg-black/50 backdrop-blur-[2px]"
        />
      )}

      {/* Collapsible Filter Panel: Bottom Sheet on Mobile, Popover on Desktop */}
      {isOpen && (
        <div
          id="jobs-filter-panel"
          role="dialog"
          aria-modal="true"
          aria-label="Panel filter lowongan"
          className="fixed inset-x-0 bottom-0 z-50 max-h-[82dvh] rounded-t-3xl bg-white dark:bg-slate-900 border-t border-[#E5EAF1] dark:border-slate-700 shadow-2xl flex flex-col md:inset-auto md:absolute md:right-0 md:top-full md:mt-2 md:w-[620px] lg:w-[680px] md:max-h-[75vh] md:rounded-2xl md:border md:shadow-xl overflow-hidden"
        >
          {/* Mobile Drag Handle */}
          <div className="md:hidden pt-2.5 pb-1 flex justify-center shrink-0">
            <span className="w-10 h-1 rounded-full bg-[#CBD5E1] dark:bg-slate-700" aria-hidden="true" />
          </div>

          {/* Panel Header */}
          <div className="px-4 sm:px-5 py-3 border-b border-[#E5EAF1] dark:border-slate-800 flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-[#082B65] dark:text-blue-400" />
              <h2 className="text-sm sm:text-base font-bold text-[#082B65] dark:text-white">
                Filter Lowongan
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Tutup panel filter"
              className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-[#687386] dark:text-slate-300 hover:bg-[#F3F6FA] dark:hover:bg-slate-800 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Filter Form Fields */}
          <div className="p-4 sm:p-5 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="jobs-filter-province" className={labelCls}>
                Provinsi
              </label>
              <select
                id="jobs-filter-province"
                value={draftFilters.province || ''}
                onChange={(e) => updateDraft('province', e.target.value)}
                className={fieldCls}
              >
                <option value="">Semua Provinsi</option>
                {INDONESIAN_PROVINCES.map((prov) => (
                  <option key={prov} value={prov}>
                    {prov}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="jobs-filter-city" className={labelCls}>
                Kabupaten / Kota
              </label>
              <input
                id="jobs-filter-city"
                type="text"
                value={draftFilters.city || ''}
                onChange={(e) => updateDraft('city', e.target.value)}
                placeholder="Contoh: Indramayu, Bandung"
                className={fieldCls}
              />
            </div>

            <div>
              <label htmlFor="jobs-filter-category" className={labelCls}>
                Kategori Pekerjaan
              </label>
              <select
                id="jobs-filter-category"
                value={draftFilters.category || ''}
                onChange={(e) =>
                  setDraftFilters((prev) => ({
                    ...prev,
                    category: e.target.value,
                    subcategory: '',
                  }))
                }
                className={fieldCls}
              >
                <option value="">Semua Kategori</option>
                {categoryOptions.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {activeSubcategories.length > 0 && (
              <div>
                <label htmlFor="jobs-filter-subcategory" className={labelCls}>
                  Subkategori Pekerjaan
                </label>
                <select
                  id="jobs-filter-subcategory"
                  value={draftFilters.subcategory || ''}
                  onChange={(e) => updateDraft('subcategory', e.target.value)}
                  className={fieldCls}
                >
                  <option value="">Semua Subkategori</option>
                  {activeSubcategories.map((sub) => (
                    <option key={sub} value={sub}>
                      {sub}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label htmlFor="jobs-filter-education" className={labelCls}>
                Pendidikan Minimal
              </label>
              <select
                id="jobs-filter-education"
                value={draftFilters.education || ''}
                onChange={(e) => updateDraft('education', e.target.value)}
                className={fieldCls}
              >
                <option value="">Semua Pendidikan</option>
                {EDUCATION_LEVELS.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="jobs-filter-jobType" className={labelCls}>
                Jenis Pekerjaan
              </label>
              <select
                id="jobs-filter-jobType"
                value={draftFilters.jobType || ''}
                onChange={(e) => updateDraft('jobType', e.target.value as JobType | '')}
                className={fieldCls}
              >
                <option value="">Semua Jenis</option>
                {JOB_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="jobs-filter-workSystem" className={labelCls}>
                Sistem Kerja
              </label>
              <select
                id="jobs-filter-workSystem"
                value={draftFilters.workSystem || ''}
                onChange={(e) => updateDraft('workSystem', e.target.value as WorkSystem | '')}
                className={fieldCls}
              >
                <option value="">Semua Sistem</option>
                {WORK_SYSTEMS.map((ws) => (
                  <option key={ws} value={ws}>
                    {ws}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="jobs-filter-salary" className={labelCls}>
                Gaji Minimal (IDR)
              </label>
              <select
                id="jobs-filter-salary"
                value={draftFilters.minSalary || 0}
                onChange={(e) => updateDraft('minSalary', Number(e.target.value))}
                className={fieldCls}
              >
                <option value={0}>Semua Kisaran Gaji</option>
                <option value={2500000}>Minimal Rp 2.500.000</option>
                <option value={4000000}>Minimal Rp 4.000.000</option>
                <option value={6000000}>Minimal Rp 6.000.000</option>
                <option value={10000000}>Minimal Rp 10.000.000</option>
              </select>
            </div>

            <div>
              <label htmlFor="jobs-filter-date" className={labelCls}>
                Tanggal Publikasi
              </label>
              <select
                id="jobs-filter-date"
                value={draftFilters.publishedWithinDays || 0}
                onChange={(e) => updateDraft('publishedWithinDays', Number(e.target.value))}
                className={fieldCls}
              >
                <option value={0}>Kapan Saja</option>
                <option value={1}>24 Jam Terakhir</option>
                <option value={7}>7 Hari Terakhir</option>
                <option value={30}>30 Hari Terakhir</option>
              </select>
            </div>
          </div>

          {/* Sticky Footer Actions: Reset & Terapkan Filter */}
          <div className="px-4 sm:px-5 py-3 border-t border-[#E5EAF1] dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-900 flex items-center justify-between gap-3 shrink-0">
            <button
              type="button"
              onClick={handleResetInsideDrawer}
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 text-xs sm:text-sm font-semibold text-[#182338] dark:text-slate-200 hover:bg-[#F3F6FA] dark:hover:bg-slate-700 transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>

            <button
              type="button"
              onClick={handleApplyDrawer}
              className="flex-1 sm:flex-initial min-h-[44px] px-6 py-2 rounded-lg bg-[#082B65] dark:bg-blue-700 text-white text-xs sm:text-sm font-semibold hover:bg-[#06204C] dark:hover:bg-blue-600 transition-colors whitespace-nowrap"
            >
              Terapkan Filter
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
