export function RealLoadingBar({
  active = true,
}: {
  label?: string;
  active?: boolean;
}) {
  if (!active) return null;

  return (
    <div className="w-full h-0.5 bg-[#E5EAF1] dark:bg-slate-800 overflow-hidden" aria-hidden="true">
      <div className="h-full w-1/3 bg-[#082B65] dark:bg-sky-400 animate-pulse" />
    </div>
  );
}

export const JOB_LOADING_GIF_URL =
  '/assets/aistudio/e03f9c26-434b-4e43-b5c1-cb8176cf2a51_60ef957b.gif';

export function LoadingSkeleton({
  rows = 3,
  variant = 'cards',
  label,
}: {
  rows?: number;
  variant?: 'cards' | 'jobs' | 'table' | 'detail';
  label?: string;
}) {
  if (variant === 'jobs') {
    const statusText = label || 'Memuat lowongan pekerjaan...';
    return (
      <div
        role="status"
        aria-live="polite"
        className="border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 px-6 py-10 sm:py-12 flex flex-col items-center justify-center text-center min-h-[240px]"
      >
        <div className="bg-white rounded-xl p-2 dark:border dark:border-slate-700/80">
          <img
            src={JOB_LOADING_GIF_URL}
            alt={statusText}
            referrerPolicy="no-referrer"
            className="w-36 h-36 sm:w-44 sm:h-44 object-contain mx-auto"
          />
        </div>
        <p className="mt-3 text-sm font-medium text-[#687386] dark:text-slate-300">
          {statusText}
        </p>
      </div>
    );
  }

  if (variant === 'detail') {
    return (
      <div className="animate-pulse space-y-5">
        <div className="h-8 bg-[#F3F6FA] dark:bg-slate-800 rounded w-2/3" />
        <div className="h-4 bg-[#F3F6FA] dark:bg-slate-800 rounded w-1/3" />
        <div className="h-48 bg-[#F3F6FA] dark:bg-slate-800 rounded-xl" />
        <div className="h-32 bg-[#F3F6FA] dark:bg-slate-800 rounded-xl" />
      </div>
    );
  }

  if (variant === 'table') {
    return (
      <div className="animate-pulse border border-[#E5EAF1] dark:border-slate-800 rounded-xl overflow-hidden bg-white dark:bg-slate-900">
        <div className="h-10 bg-[#F3F6FA] dark:bg-slate-800 border-b border-[#E5EAF1] dark:border-slate-800" />
        {Array.from({ length: rows }).map((_, i) => (
          <div
            key={i}
            className="h-12 border-b border-[#E5EAF1] dark:border-slate-800 px-4 flex items-center gap-4"
          >
            <div className="h-3.5 bg-[#F3F6FA] dark:bg-slate-800 rounded w-1/4" />
            <div className="h-3.5 bg-[#F3F6FA] dark:bg-slate-800 rounded w-1/3" />
            <div className="h-3.5 bg-[#F3F6FA] dark:bg-slate-800 rounded w-1/5" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="animate-pulse border border-[#E5EAF1] dark:border-slate-800 rounded-xl p-5 bg-white dark:bg-slate-900 space-y-4"
        >
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-lg bg-[#F3F6FA] dark:bg-slate-800" />
            <div className="space-y-2 flex-1">
              <div className="h-4 bg-[#F3F6FA] dark:bg-slate-800 rounded w-3/4" />
              <div className="h-3 bg-[#F3F6FA] dark:bg-slate-800 rounded w-1/2" />
            </div>
          </div>
          <div className="h-3 bg-[#F3F6FA] dark:bg-slate-800 rounded w-full" />
          <div className="h-3 bg-[#F3F6FA] dark:bg-slate-800 rounded w-2/3" />
        </div>
      ))}
    </div>
  );
}
