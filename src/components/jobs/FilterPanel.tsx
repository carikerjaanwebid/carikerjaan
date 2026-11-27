import { Filter, RotateCcw } from 'lucide-react';
import {
  EDUCATION_LEVELS,
  INDONESIAN_PROVINCES,
  JOB_TYPES,
  WORK_SYSTEMS,
} from '../../config/site';
import type { JobFilterParams, JobType, WorkSystem } from '../../types/models';

interface FilterPanelProps {
  filters: JobFilterParams;
  categories: string[];
  onChange: (next: JobFilterParams) => void;
  onReset: () => void;
}

export function FilterPanel({
  filters,
  categories,
  onChange,
  onReset,
}: FilterPanelProps) {
  const updateField = <K extends keyof JobFilterParams>(
    key: K,
    value: JobFilterParams[K]
  ) => {
    onChange({ ...filters, [key]: value });
  };

  return (
    <aside className="bg-white border border-[#E5EAF1] rounded-xl p-5 space-y-5">
      <div className="flex items-center justify-between pb-3 border-b border-[#E5EAF1]">
        <div className="flex items-center gap-2 text-sm font-bold text-[#082B65]">
          <Filter className="w-4 h-4" />
          <span>Filter Lowongan</span>
        </div>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#FF8A00] hover:text-[#E67C00] whitespace-nowrap"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset Filter
        </button>
      </div>

      <div className="space-y-4">
        <div>
          <label htmlFor="filter-province" className="block text-xs font-semibold text-[#182338] mb-1.5">
            Provinsi
          </label>
          <select
            id="filter-province"
            value={filters.province || ''}
            onChange={(e) => updateField('province', e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-[#E5EAF1] text-sm text-[#182338] bg-white focus:outline-none focus:border-[#082B65]"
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
          <label htmlFor="filter-city" className="block text-xs font-semibold text-[#182338] mb-1.5">
            Kabupaten / Kota
          </label>
          <input
            id="filter-city"
            type="text"
            value={filters.city || ''}
            onChange={(e) => updateField('city', e.target.value)}
            placeholder="Contoh: Indramayu, Bandung"
            className="w-full px-3 py-2 rounded-lg border border-[#E5EAF1] text-sm text-[#182338] focus:outline-none focus:border-[#082B65]"
          />
        </div>

        <div>
          <label htmlFor="filter-category" className="block text-xs font-semibold text-[#182338] mb-1.5">
            Kategori Pekerjaan
          </label>
          <select
            id="filter-category"
            value={filters.category || ''}
            onChange={(e) => updateField('category', e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-[#E5EAF1] text-sm text-[#182338] bg-white focus:outline-none focus:border-[#082B65]"
          >
            <option value="">Semua Kategori</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="filter-education" className="block text-xs font-semibold text-[#182338] mb-1.5">
            Pendidikan Minimal
          </label>
          <select
            id="filter-education"
            value={filters.education || ''}
            onChange={(e) => updateField('education', e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-[#E5EAF1] text-sm text-[#182338] bg-white focus:outline-none focus:border-[#082B65]"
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
          <label htmlFor="filter-jobType" className="block text-xs font-semibold text-[#182338] mb-1.5">
            Jenis Pekerjaan
          </label>
          <select
            id="filter-jobType"
            value={filters.jobType || ''}
            onChange={(e) => updateField('jobType', e.target.value as JobType | '')}
            className="w-full px-3 py-2 rounded-lg border border-[#E5EAF1] text-sm text-[#182338] bg-white focus:outline-none focus:border-[#082B65]"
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
          <label htmlFor="filter-workSystem" className="block text-xs font-semibold text-[#182338] mb-1.5">
            Sistem Kerja
          </label>
          <select
            id="filter-workSystem"
            value={filters.workSystem || ''}
            onChange={(e) => updateField('workSystem', e.target.value as WorkSystem | '')}
            className="w-full px-3 py-2 rounded-lg border border-[#E5EAF1] text-sm text-[#182338] bg-white focus:outline-none focus:border-[#082B65]"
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
          <label htmlFor="filter-salary" className="block text-xs font-semibold text-[#182338] mb-1.5">
            Gaji Minimal (IDR)
          </label>
          <select
            id="filter-salary"
            value={filters.minSalary || 0}
            onChange={(e) => updateField('minSalary', Number(e.target.value))}
            className="w-full px-3 py-2 rounded-lg border border-[#E5EAF1] text-sm text-[#182338] bg-white focus:outline-none focus:border-[#082B65]"
          >
            <option value={0}>Semua Kisaran Gaji</option>
            <option value={2500000}>Minimal Rp 2.500.000</option>
            <option value={4000000}>Minimal Rp 4.000.000</option>
            <option value={6000000}>Minimal Rp 6.000.000</option>
            <option value={10000000}>Minimal Rp 10.000.000</option>
          </select>
        </div>

        <div>
          <label htmlFor="filter-date" className="block text-xs font-semibold text-[#182338] mb-1.5">
            Tanggal Publikasi
          </label>
          <select
            id="filter-date"
            value={filters.publishedWithinDays || 0}
            onChange={(e) => updateField('publishedWithinDays', Number(e.target.value))}
            className="w-full px-3 py-2 rounded-lg border border-[#E5EAF1] text-sm text-[#182338] bg-white focus:outline-none focus:border-[#082B65]"
          >
            <option value={0}>Kapan Saja</option>
            <option value={1}>24 Jam Terakhir</option>
            <option value={7}>7 Hari Terakhir</option>
            <option value={30}>30 Hari Terakhir</option>
          </select>
        </div>
      </div>
    </aside>
  );
}
