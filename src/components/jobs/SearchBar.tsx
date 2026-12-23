import React, { useState } from 'react';
import { MapPin, Search } from 'lucide-react';
import { INDONESIAN_PROVINCES } from '../../config/site';

interface SearchBarProps {
  initialQuery?: string;
  initialProvince?: string;
  onSearch: (params: { query: string; province: string }) => void;
}

export function SearchBar({
  initialQuery = '',
  initialProvince = '',
  onSearch,
}: SearchBarProps) {
  const [query, setQuery] = useState(initialQuery);
  const [province, setProvince] = useState(initialProvince);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch({ query: query.trim(), province });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white dark:bg-slate-900 border border-[#E5EAF1] dark:border-slate-700 rounded-xl p-1.5 sm:p-2 flex flex-col md:flex-row items-stretch md:items-center gap-1.5 sm:gap-2 shadow-xs"
      role="search"
      aria-label="Pencarian lowongan pekerjaan"
    >
      <div className="flex-1 flex items-center gap-2 px-2.5 py-1.5 sm:px-3 sm:py-2">
        <Search className="w-4 h-4 sm:w-5 sm:h-5 text-[#687386] dark:text-slate-400 shrink-0" aria-hidden="true" />
        <label htmlFor="hero-search-query" className="sr-only">
          Kata kunci posisi atau perusahaan
        </label>
        <input
          id="hero-search-query"
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari posisi, lowongan, atau perusahaan"
          className="w-full text-sm text-[#182338] dark:text-white placeholder:text-[#687386] dark:placeholder:text-slate-400 focus:outline-none bg-transparent"
        />
      </div>

      <div className="hidden md:block w-px h-7 bg-[#E5EAF1] dark:bg-slate-700" aria-hidden="true" />

      <div className="md:w-56 flex items-center gap-2 px-2.5 py-1.5 sm:px-3 sm:py-2 border-t md:border-t-0 border-[#E5EAF1] dark:border-slate-700">
        <MapPin className="w-4 h-4 sm:w-5 sm:h-5 text-[#687386] dark:text-slate-400 shrink-0" aria-hidden="true" />
        <label htmlFor="hero-search-province" className="sr-only">
          Filter Provinsi
        </label>
        <select
          id="hero-search-province"
          value={province}
          onChange={(e) => setProvince(e.target.value)}
          className="w-full text-sm text-[#182338] dark:text-white focus:outline-none bg-transparent dark:bg-slate-900"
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
        className="px-5 py-2.5 sm:px-6 sm:py-3 rounded-lg bg-[#FF8A00] text-white text-sm font-semibold hover:bg-[#E67C00] transition-colors whitespace-nowrap shrink-0"
      >
        Cari Lowongan
      </button>
    </form>
  );
}
