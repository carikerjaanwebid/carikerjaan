import React, { useState, type RefObject } from 'react';
import { MapPin, Search } from 'lucide-react';
import { INDONESIAN_PROVINCES } from '../../config/site';

interface SearchBarProps {
  initialQuery?: string;
  initialProvince?: string;
  query?: string;
  province?: string;
  onQueryChange?: (value: string) => void;
  onProvinceChange?: (value: string) => void;
  inputRef?: RefObject<HTMLInputElement | null>;
  onSearch: (params: { query: string; province: string }) => void;
}

export function SearchBar({
  initialQuery = '',
  initialProvince = '',
  query: controlledQuery,
  province: controlledProvince,
  onQueryChange,
  onProvinceChange,
  inputRef,
  onSearch,
}: SearchBarProps) {
  const [internalQuery, setInternalQuery] = useState(initialQuery);
  const [internalProvince, setInternalProvince] = useState(initialProvince);

  const query = controlledQuery !== undefined ? controlledQuery : internalQuery;
  const province = controlledProvince !== undefined ? controlledProvince : internalProvince;

  const setQuery = (val: string) => {
    if (onQueryChange) {
      onQueryChange(val);
    } else {
      setInternalQuery(val);
    }
  };

  const setProvince = (val: string) => {
    if (onProvinceChange) {
      onProvinceChange(val);
    } else {
      setInternalProvince(val);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch({ query: query.trim(), province });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-700 rounded-2xl p-2 flex flex-col md:flex-row items-stretch md:items-center gap-2 shadow-[0_10px_30px_-10px_rgba(15,23,42,0.08)] dark:shadow-none focus-within:border-[#1D4ED8]/60 transition-colors"
      role="search"
      aria-label="Pencarian lowongan pekerjaan"
    >
      <div className="flex-1 flex items-center gap-2.5 px-3 py-2.5 min-h-[46px]">
        <Search className="w-5 h-5 text-[#1D4ED8] dark:text-blue-400 shrink-0" aria-hidden="true" />
        <label htmlFor="hero-search-query" className="sr-only">
          Kata kunci posisi atau perusahaan
        </label>
        <input
          ref={inputRef}
          id="hero-search-query"
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari posisi, lowongan, atau perusahaan..."
          className="w-full text-[15px] text-[#0F172A] dark:text-white placeholder:text-[#64748B] dark:placeholder:text-slate-400 focus:outline-none bg-transparent"
        />
      </div>

      <div className="hidden md:block w-px h-8 bg-[#E5E7EB] dark:bg-slate-700" aria-hidden="true" />

      <div className="md:w-60 flex items-center gap-2.5 px-3 py-2.5 min-h-[46px] border-t md:border-t-0 border-[#E5E7EB] dark:border-slate-700">
        <MapPin className="w-5 h-5 text-[#64748B] dark:text-slate-400 shrink-0" aria-hidden="true" />
        <label htmlFor="hero-search-province" className="sr-only">
          Filter Provinsi
        </label>
        <select
          id="hero-search-province"
          value={province}
          onChange={(e) => setProvince(e.target.value)}
          className="w-full text-sm font-medium text-[#0F172A] dark:text-white focus:outline-none bg-transparent dark:bg-slate-900 cursor-pointer"
        >
          <option value="">Semua Provinsi</option>
          {INDONESIAN_PROVINCES.map((prov) => (
            <option key={prov} value={prov}>
              {prov}
            </option>
          ))}
        </select>
      </div>

      <button
        type="submit"
        className="min-h-[46px] px-6 py-2.5 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-sm font-semibold shadow-sm transition-colors whitespace-nowrap shrink-0"
      >
        Cari Lowongan
      </button>
    </form>
  );
}
