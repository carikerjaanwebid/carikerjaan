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

export function LoadingSkeleton({
  rows = 3,
  variant = 'cards',
}: {
  rows?: number;
  variant?: 'cards' | 'table' | 'detail';
  label?: string;
}) {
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
