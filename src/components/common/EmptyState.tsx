import { Link } from 'react-router-dom';
import { Briefcase } from 'lucide-react';

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  actionTo?: string;
  onAction?: () => void;
}

export function EmptyState({
  title,
  description,
  actionLabel,
  actionTo,
  onAction,
}: EmptyStateProps) {
  return (
    <div className="border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-[#F3F6FA] dark:bg-slate-900 p-10 text-center max-w-xl mx-auto">
      <div className="w-12 h-12 rounded-xl bg-white dark:bg-slate-800 border border-[#E5EAF1] dark:border-slate-700 text-[#082B65] dark:text-sky-300 flex items-center justify-center mx-auto mb-4">
        <Briefcase className="w-6 h-6" />
      </div>
      <h3 className="text-base font-bold text-[#182338] dark:text-slate-100 mb-1.5">{title}</h3>
      <p className="text-sm text-[#687386] dark:text-slate-400 leading-relaxed mb-5">{description}</p>
      {actionLabel && actionTo && (
        <Link
          to={actionTo}
          className="inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-[#082B65] dark:bg-sky-600 text-white text-sm font-semibold hover:bg-[#06204C] dark:hover:bg-sky-500 transition-colors"
        >
          {actionLabel}
        </Link>
      )}
      {actionLabel && onAction && !actionTo && (
        <button
          type="button"
          onClick={onAction}
          className="inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-[#082B65] dark:bg-sky-600 text-white text-sm font-semibold hover:bg-[#06204C] dark:hover:bg-sky-500 transition-colors"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
