import { Link } from 'react-router-dom';
import { Building2, ChevronRight, Clock, MapPin, ShieldCheck } from 'lucide-react';
import { optimizeCloudinaryUrl } from '../../config/cloudinary';
import { useRealtimeNow } from '../../hooks/useRealtimeNow';
import type { JobPosting } from '../../types/models';
import {
  formatIndonesianDate,
  formatRelativeUploadTime,
  formatSalaryRange,
} from '../../utils/format';

export function JobCard({
  job,
  layout = 'row',
}: {
  job: JobPosting;
  layout?: 'row' | 'grid';
}) {
  const nowMs = useRealtimeNow();
  const logoSrc = optimizeCloudinaryUrl(job.companyLogoUrl, {
    width: 96,
    height: 96,
    crop: 'fit',
  });
  const uploadIso = job.publishedAt || job.createdAt;
  const relativeUploadTime =
    job.status === 'approved'
      ? formatRelativeUploadTime(job.publishedAt, job.createdAt, new Date(nowMs))
      : '';

  const widthClass =
    layout === 'row'
      ? 'w-[248px] sm:w-[276px] lg:w-[292px] shrink-0 snap-start'
      : 'w-full';

  return (
    <Link
      to={`/lowongan/${job.slug}`}
      aria-label={`${job.title} di ${job.companyName}`}
      className={`group ${widthClass} border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-3.5 sm:p-4 hover:border-[#082B65]/50 dark:hover:border-blue-500/50 hover:shadow-sm active:scale-[0.99] transition-all flex flex-col justify-between gap-3 focus-visible:outline-2 focus-visible:outline-[#082B65]`}
    >
      <div>
        <div className="flex items-start gap-2.5 sm:gap-3">
          {logoSrc ? (
            <img
              src={logoSrc}
              alt={`Logo ${job.companyName}`}
              loading="lazy"
              className="w-10 h-10 rounded-lg object-contain border border-[#E5EAF1] dark:border-slate-700 bg-white p-1 shrink-0"
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className="w-10 h-10 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F3F6FA] dark:bg-slate-800 flex items-center justify-center text-[#082B65] dark:text-blue-400 shrink-0">
              <Building2 className="w-4 h-4" />
            </div>
          )}

          <div className="min-w-0 flex-1">
            <h3 className="text-sm sm:text-[15px] font-bold text-[#182338] dark:text-white group-hover:text-[#082B65] dark:group-hover:text-blue-300 transition-colors line-clamp-2 leading-snug">
              {job.title}
            </h3>
            <div className="mt-0.5 flex items-center gap-1 text-xs text-[#687386] dark:text-slate-400">
              <span className="truncate font-medium text-[#182338] dark:text-slate-200">
                {job.companyName}
              </span>
              {job.companyVerified && (
                <ShieldCheck
                  className="w-3.5 h-3.5 text-[#082B65] dark:text-blue-400 shrink-0"
                  aria-label="Perusahaan terverifikasi"
                />
              )}
            </div>
          </div>
        </div>

        <div className="mt-3 space-y-1 text-xs text-[#687386] dark:text-slate-400">
          <p className="flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-[#082B65] dark:text-blue-400 shrink-0" aria-hidden="true" />
            <span className="truncate">
              {job.city}, {job.province}
            </span>
          </p>
          <p className="text-xs text-[#182338] dark:text-slate-200 font-semibold tabular-nums truncate">
            {formatSalaryRange(job.salaryMin, job.salaryMax, job.hideSalary)}
          </p>
        </div>

        <div className="mt-2.5 flex items-center flex-wrap gap-x-1.5 gap-y-1 text-[11px] text-[#687386] dark:text-slate-400">
          <span className="font-medium text-[#082B65] dark:text-blue-300 bg-[#F3F6FA] dark:bg-slate-800 px-2 py-0.5 rounded-md">
            {job.jobType}
          </span>
          <span className="font-medium text-[#687386] dark:text-slate-300 bg-[#F3F6FA] dark:bg-slate-800 px-2 py-0.5 rounded-md">
            {job.workSystem}
          </span>
          <span className="truncate">Min. {job.minEducation}</span>
        </div>

        {relativeUploadTime && (
          <p
            className="mt-2 flex items-center gap-1 text-[11px] font-medium text-[#082B65] dark:text-blue-400 tabular-nums"
            title={uploadIso ? `Diunggah pada ${formatIndonesianDate(uploadIso)}` : undefined}
          >
            <Clock className="w-3 h-3 shrink-0" aria-hidden="true" />
            <span suppressHydrationWarning>Diunggah {relativeUploadTime}</span>
          </p>
        )}
      </div>

      <div className="pt-2.5 border-t border-[#E5EAF1] dark:border-slate-800 flex items-center justify-between gap-2 text-[11px] text-[#687386] dark:text-slate-400">
        <span className="tabular-nums truncate">
          Batas: {formatIndonesianDate(job.deadline)}
        </span>
        <ChevronRight
          className="w-4 h-4 text-[#687386] dark:text-slate-400 group-hover:text-[#FF8A00] group-hover:translate-x-0.5 transition-all shrink-0"
          aria-hidden="true"
        />
      </div>
    </Link>
  );
}
