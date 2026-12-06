export function RealLoadingBar({
  label = 'Memuat data...',
  active = true,
}: {
  label?: string;
  active?: boolean;
}) {
  if (!active) return null;

  return (
    <div className="border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-4 space-y-2.5">
      <div className="flex items-center justify-between text-xs font-medium text-[#082B65] dark:text-blue-300">
        <span>{label}</span>
        <span className="text-[#687386] dark:text-slate-400">Menghubungkan ke database...</span>
      </div>
      <div className="w-full h-2 rounded-full bg-[#F3F6FA] dark:bg-slate-800 overflow-hidden">
        <div className="h-full w-2/3 rounded-full bg-[#082B65] dark:bg-blue-500 animate-pulse" />
      </div>
    </div>
  );
}

export function LoadingSkeleton({
  rows = 3,
  variant = 'cards',
  label,
}: {
  rows?: number;
  variant?: 'cards' | 'table' | 'detail';
  label?: string;
}) {
  if (variant === 'detail') {
    return (
      <div className="space-y-6">
        <RealLoadingBar label={label || 'Memuat rincian halaman...'} />
        <div className="animate-pulse space-y-5">
          <div className="h-8 bg-[#F3F6FA] dark:bg-slate-800 rounded w-2/3" />
          <div className="h-4 bg-[#F3F6FA] dark:bg-slate-800 rounded w-1/3" />
          <div className="h-48 bg-[#F3F6FA] dark:bg-slate-800 rounded-xl" />
          <div className="h-32 bg-[#F3F6FA] dark:bg-slate-800 rounded-xl" />
        </div>
      </div>
    );
  }

  if (variant === 'table') {
    return (
      <div className="space-y-4">
        <RealLoadingBar label={label || 'Mengambil data tabel...'} />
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
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {label && <RealLoadingBar label={label} />}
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
    </div>
  );
}
