import { AlertCircle, RotateCcw } from 'lucide-react';

export function ErrorState({
  title = 'Gagal Memuat Data',
  message,
  onRetry,
}: {
  title?: string;
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div className="border border-[#FECACA] dark:border-red-900/60 rounded-xl bg-[#FEF2F2] dark:bg-red-950/30 p-6 text-center max-w-xl mx-auto">
      <div className="w-10 h-10 rounded-lg bg-white dark:bg-slate-900 border border-[#FECACA] dark:border-red-800/60 text-[#B91C1C] dark:text-red-400 flex items-center justify-center mx-auto mb-3">
        <AlertCircle className="w-5 h-5" />
      </div>
      <h3 className="text-base font-bold text-[#991B1B] dark:text-red-300 mb-1">{title}</h3>
      <p className="text-sm text-[#7F1D1D] dark:text-red-200/80 mb-4">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#B91C1C] text-white text-sm font-semibold hover:bg-[#991B1B] transition-colors"
        >
          <RotateCcw className="w-4 h-4" />
          Coba Lagi
        </button>
      )}
    </div>
  );
}
