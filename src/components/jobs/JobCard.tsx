import { Link } from 'react-router-dom';
import { Building2, Clock, MapPin, ShieldCheck } from 'lucide-react';
import { optimizeCloudinaryUrl } from '../../config/cloudinary';
import { useRealtimeNow } from '../../hooks/useRealtimeNow';
import type { JobPosting } from '../../types/models';
import {
  formatIndonesianDate,
  formatRelativeUploadTime,
  formatSalaryRange,
} from '../../utils/format';

export function JobCard({ job }: { job: JobPosting }) {
  const nowMs = useRealtimeNow();
  const logoSrc = optimizeCloudinaryUrl(job.companyLogoUrl, {
    width: 120,
    height: 120,
    crop: 'fit',
  });
  const uploadIso = job.publishedAt || job.createdAt;
  const relativeUploadTime =
    job.status === 'approved'
      ? formatRelativeUploadTime(job.publishedAt, job.createdAt, new Date(nowMs))
      : '';

  return (
    <article className="border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-5 hover:border-[#082B65]/40 dark:hover:border-blue-500/40 transition-colors flex flex-col justify-between gap-4">
      <div>
        <div className="flex items-start gap-3.5">
          {logoSrc ? (
            <img
              src={logoSrc}
              alt={`Logo ${job.companyName}`}
              className="w-12 h-12 rounded-lg object-contain border border-[#E5EAF1] dark:border-slate-700 bg-white p-1 shrink-0"
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className="w-12 h-12 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F3F6FA] dark:bg-slate-800 flex items-center justify-center text-[#082B65] dark:text-blue-400 shrink-0">
              <Building2 className="w-5 h-5" />
            </div>
          )}

          <div className="min-w-0 flex-1">
            <Link
              to={`/lowongan/${job.slug}`}
              className="block text-base font-bold text-[#182338] dark:text-white hover:text-[#082B65] dark:hover:text-blue-300 transition-colors line-clamp-2 leading-snug"
            >
              {job.title}
            </Link>
            <div className="mt-1 flex items-center gap-1.5 text-sm text-[#687386] dark:text-slate-400">
              <span className="truncate font-medium text-[#182338] dark:text-slate-200">{job.companyName}</span>
              {job.companyVerified && (
                <ShieldCheck
                  className="w-4 h-4 text-[#082B65] dark:text-blue-400 shrink-0"
                  aria-label="Perusahaan terverifikasi"
                />
              )}
            </div>
          </div>
        </div>

        <div className="mt-4 space-y-1.5 text-xs text-[#687386] dark:text-slate-400">
          <p className="flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-[#082B65] dark:text-blue-400 shrink-0" aria-hidden="true" />
            <span className="truncate">
              {job.city}, {job.province}
            </span>
          </p>
          <p className="text-[#182338] dark:text-slate-200 font-medium tabular-nums">
            {formatSalaryRange(job.salaryMin, job.salaryMax, job.hideSalary)}
          </p>
        </div>

        <div className="mt-3 flex items-center flex-wrap gap-x-2 gap-y-1 text-xs text-[#687386] dark:text-slate-400">
          <span>{job.jobType}</span>
          <span aria-hidden="true">·</span>
          <span>{job.workSystem}</span>
          <span aria-hidden="true">·</span>
          <span>Min. {job.minEducation}</span>
        </div>

        {relativeUploadTime && (
          <p
            className="mt-2.5 flex items-center gap-1.5 text-xs font-medium text-[#082B65] dark:text-blue-400 tabular-nums"
            title={uploadIso ? `Diunggah pada ${formatIndonesianDate(uploadIso)}` : undefined}
          >
            <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span suppressHydrationWarning>Diunggah {relativeUploadTime}</span>
          </p>
        )}
      </div>

      <div className="pt-3 border-t border-[#E5EAF1] dark:border-slate-800 flex items-center justify-between gap-2 text-xs">
        <span className="text-[#687386] dark:text-slate-400 tabular-nums">
          Batas: {formatIndonesianDate(job.deadline)}
        </span>
        <Link
          to={`/lowongan/${job.slug}`}
          className="font-semibold text-[#082B65] dark:text-blue-400 hover:text-[#FF8A00] transition-colors whitespace-nowrap"
        >
          Lihat Detail
        </Link>
      </div>
    </article>
  );
}
