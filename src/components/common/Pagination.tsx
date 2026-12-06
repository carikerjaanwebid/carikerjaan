import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationProps {
  currentPage: number;
  hasPrev: boolean;
  hasNext: boolean;
  onPrev: () => void;
  onNext: () => void;
  loading?: boolean;
}

export function Pagination({
  currentPage,
  hasPrev,
  hasNext,
  onPrev,
  onNext,
  loading = false,
}: PaginationProps) {
  if (!hasPrev && !hasNext && currentPage <= 1) return null;

  return (
    <div className="flex items-center justify-between pt-6 border-t border-[#E5EAF1] dark:border-slate-800">
      <span className="text-sm text-[#687386] dark:text-slate-400 tabular-nums">
        Halaman {currentPage}
      </span>
      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={!hasPrev || loading}
          onClick={onPrev}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-sm font-medium text-[#182338] dark:text-slate-200 hover:bg-[#F3F6FA] dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          Sebelumnya
        </button>
        <button
          type="button"
          disabled={!hasNext || loading}
          onClick={onNext}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-sm font-medium text-[#182338] dark:text-slate-200 hover:bg-[#F3F6FA] dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          Berikutnya
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
