import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Search, X } from 'lucide-react';

export interface TableColumn<T> {
  key: string;
  header: string;
  align?: 'left' | 'right';
  render: (row: T) => React.ReactNode;
}

interface ResponsiveCollectionProps<T> {
  rows: T[];
  keyExtractor: (row: T) => string;
  columns: TableColumn<T>[];
  renderMobileCard: (row: T) => React.ReactNode;
  emptyText: string;
  searchPlaceholder?: string;
  getSearchableText?: (row: T) => string;
  filterOptions?: Array<{ value: string; label: string }>;
  getFilterValue?: (row: T) => string;
  pageSize?: number;
  headerExtra?: React.ReactNode;
}

export function ResponsiveCollection<T>({
  rows,
  keyExtractor,
  columns,
  renderMobileCard,
  emptyText,
  searchPlaceholder = 'Cari data...',
  getSearchableText,
  filterOptions,
  getFilterValue,
  pageSize = 15,
  headerExtra,
}: ResponsiveCollectionProps<T>) {
  const [queryText, setQueryText] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    return rows.filter((row) => {
      if (activeFilter !== 'all' && getFilterValue) {
        if (getFilterValue(row) !== activeFilter) return false;
      }
      if (q && getSearchableText) {
        return getSearchableText(row).toLowerCase().includes(q);
      }
      return true;
    });
  }, [rows, queryText, activeFilter, getFilterValue, getSearchableText]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginatedRows = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  return (
    <div className="space-y-3">
      {(getSearchableText || (filterOptions && filterOptions.length > 0) || headerExtra) && (
        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 bg-white border border-[#E5EAF1] rounded-xl p-3">
          {getSearchableText && (
            <div className="relative flex-1 min-w-0">
              <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={queryText}
                onChange={(e) => {
                  setQueryText(e.target.value);
                  setPage(1);
                }}
                placeholder={searchPlaceholder}
                className="w-full min-h-10 pl-9 pr-8 rounded-lg border border-[#E5EAF1] bg-[#F8FAFC] text-sm text-[#182338] focus:outline-none focus:bg-white focus:border-[#2563EB]"
              />
              {queryText && (
                <button
                  type="button"
                  onClick={() => {
                    setQueryText('');
                    setPage(1);
                  }}
                  aria-label="Hapus pencarian"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#64748B]"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}

          {filterOptions && filterOptions.length > 0 && (
            <select
              value={activeFilter}
              onChange={(e) => {
                setActiveFilter(e.target.value);
                setPage(1);
              }}
              aria-label="Filter status"
              className="min-h-10 px-3 rounded-lg border border-[#E5EAF1] bg-[#F8FAFC] text-xs font-semibold text-[#182338] focus:outline-none focus:border-[#2563EB]"
            >
              <option value="all">Semua ({rows.length})</option>
              {filterOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          )}

          {headerExtra}
        </div>
      )}

      {paginatedRows.length === 0 ? (
        <div className="border border-[#E5EAF1] rounded-xl bg-white p-8 text-center text-sm text-[#64748B]">
          {emptyText}
        </div>
      ) : (
        <>
          <div className="lg:hidden space-y-2.5">
            {paginatedRows.map((row) => (
              <div
                key={keyExtractor(row)}
                className="border border-[#E5EAF1] rounded-xl bg-white p-4 space-y-3"
              >
                {renderMobileCard(row)}
              </div>
            ))}
          </div>

          <div className="hidden lg:block border border-[#E5EAF1] rounded-xl bg-white overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#F8FAFC] border-b border-[#E5EAF1]">
                    {columns.map((col) => (
                      <th
                        key={col.key}
                        className={`px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-[#64748B] ${
                          col.align === 'right' ? 'text-right' : 'text-left'
                        }`}
                      >
                        {col.header}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5EAF1] text-sm">
                  {paginatedRows.map((row) => (
                    <tr key={keyExtractor(row)} className="hover:bg-[#F8FAFC]/80">
                      {columns.map((col) => (
                        <td
                          key={col.key}
                          className={`px-4 py-3.5 align-top ${
                            col.align === 'right' ? 'text-right' : 'text-left'
                          }`}
                        >
                          {col.render(row)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {filtered.length > pageSize && (
        <div className="flex items-center justify-between gap-3 px-1 pt-1">
          <p className="text-xs text-[#64748B] tabular-nums">
            Halaman {safePage} dari {totalPages} · {filtered.length} data
          </p>
          <div className="inline-flex items-center gap-1.5">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="min-w-10 min-h-10 rounded-lg border border-[#E5EAF1] bg-white flex items-center justify-center text-[#182338] disabled:opacity-40"
              aria-label="Halaman sebelumnya"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="min-w-10 min-h-10 rounded-lg border border-[#E5EAF1] bg-white flex items-center justify-center text-[#182338] disabled:opacity-40"
              aria-label="Halaman berikutnya"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
