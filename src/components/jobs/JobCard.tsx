import { Link } from 'react-router-dom';
import { Clock, MapPin, ShieldCheck } from 'lucide-react';
import { optimizeCloudinaryUrl } from '../../config/cloudinary';
import { useRealtimeNow } from '../../hooks/useRealtimeNow';
import type { JobPosting } from '../../types/models';
import {
  formatIndonesianDate,
  formatRelativeUploadTime,
  formatSalaryRange,
} from '../../utils/format';

const INITIAL_BG_PALETTES = [
  'bg-[#EFF6FF] text-[#1D4ED8] border-[#DBEAFE] dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-900/60',
  'bg-[#ECFDF5] text-[#059669] border-[#D1FAE5] dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-900/60',
  'bg-[#EEF2FF] text-[#4338CA] border-[#E0E7FF] dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-900/60',
  'bg-[#F1F5F9] text-[#334155] border-[#E2E8F0] dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700',
];

function getCompanyInitials(companyName: string): string {
  const words = String(companyName || '')
    .replace(/\b(pt|cv|ud|tbk|persero)\.?\b/gi, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return 'CK';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

function getInitialsPaletteClass(seed: string): string {
  let sum = 0;
  for (let i = 0; i < seed.length; i += 1) {
    sum += seed.charCodeAt(i);
  }
  return INITIAL_BG_PALETTES[sum % INITIAL_BG_PALETTES.length];
}

export function JobCard({
  job,
  layout = 'grid',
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
  const hasCkwiId = Boolean(job.companyId && String(job.companyId).trim());
  const initials = getCompanyInitials(job.companyName);
  const initialsPalette = getInitialsPaletteClass(job.companyName || job.id);

  const widthClass =
    layout === 'row'
      ? 'w-[248px] sm:w-[276px] lg:w-[296px] shrink-0 snap-start'
      : 'w-full';

  return (
    <Link
      to={`/lowongan/${job.slug}`}
      aria-label={`${job.title} di ${job.companyName}`}
      className={`group ${widthClass} bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-800 rounded-xl sm:rounded-2xl p-3 sm:p-4 hover:border-[#1D4ED8]/50 dark:hover:border-blue-500/60 hover:shadow-[0_10px_24px_-12px_rgba(29,78,216,0.16)] active:scale-[0.99] transition-all flex flex-col justify-between gap-2.5 sm:gap-3 focus-visible:outline-2 focus-visible:outline-[#1D4ED8]`}
    >
      <div className="space-y-2">
        {/* a. Header kartu: logo/inisial + nama perusahaan + badge CKWI */}
        <div className="flex items-center gap-2.5">
          {logoSrc ? (
            <img
              src={logoSrc}
              alt={`Logo ${job.companyName}`}
              loading="lazy"
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl object-contain border border-[#E5E7EB] dark:border-slate-700 bg-white p-0.5 sm:p-1 shrink-0"
              referrerPolicy="no-referrer"
            />
          ) : (
            <div
              className={`w-9 h-9 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl border flex items-center justify-center text-xs sm:text-sm font-bold tracking-tight shrink-0 ${initialsPalette}`}
              aria-hidden="true"
            >
              {initials}
            </div>
          )}

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1 min-w-0">
              <span className="truncate text-xs font-semibold text-[#334155] dark:text-slate-200">
                {job.companyName}
              </span>
              {job.companyVerified && (
                <ShieldCheck
                  className="w-3.5 h-3.5 text-[#1D4ED8] dark:text-blue-400 shrink-0"
                  aria-label="Perusahaan terverifikasi"
                />
              )}
            </div>
            <div className="mt-0.5 flex items-center gap-1.5 flex-wrap">
              {hasCkwiId && (
                <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-[#EFF6FF] dark:bg-blue-950/60 border border-[#DBEAFE] dark:border-blue-900 text-[9.5px] font-bold tracking-wide text-[#1D4ED8] dark:text-blue-300 leading-none">
                  CKWI
                </span>
              )}
              {relativeUploadTime && (
                <span
                  className="inline-flex items-center gap-1 text-[10.5px] text-[#64748B] dark:text-slate-400 tabular-nums"
                  title={uploadIso ? `Diunggah pada ${formatIndonesianDate(uploadIso)}` : undefined}
                  suppressHydrationWarning
                >
                  <Clock className="w-3 h-3 shrink-0" aria-hidden="true" />
                  <span>{relativeUploadTime}</span>
                </span>
              )}
            </div>
          </div>
        </div>

        {/* b. Judul posisi tegas dan tebal */}
        <h3 className="text-[14px] sm:text-[15px] font-bold text-[#0F172A] dark:text-white group-hover:text-[#1D4ED8] dark:group-hover:text-blue-400 transition-colors line-clamp-2 leading-snug">
          {job.title}
        </h3>

        {/* c. Lokasi & sistem kerja */}
        <p className="flex items-center gap-1.5 text-[11.5px] sm:text-xs text-[#64748B] dark:text-slate-400">
          <MapPin className="w-3.5 h-3.5 text-[#1D4ED8] dark:text-blue-400 shrink-0" aria-hidden="true" />
          <span className="truncate">
            {job.city}, {job.province} · {job.workSystem}
          </span>
        </p>

        {/* d. Badge/pill atribut kecil (tipe kerja, pendidikan, kategori) */}
        <div className="flex items-center flex-wrap gap-1">
          <span className="px-2 py-0.5 rounded-full bg-[#EFF6FF] dark:bg-blue-950/50 text-[#1D4ED8] dark:text-blue-300 text-[10.5px] font-semibold">
            {job.jobType}
          </span>
          <span className="px-2 py-0.5 rounded-full bg-[#F1F5F9] dark:bg-slate-800 text-[#475569] dark:text-slate-300 text-[10.5px] font-medium">
            {job.minEducation}
          </span>
          {job.category && (
            <span className="px-2 py-0.5 rounded-full bg-[#F8FAFC] dark:bg-slate-800/70 border border-[#E5E7EB] dark:border-slate-700 text-[#64748B] dark:text-slate-400 text-[10.5px] font-medium truncate max-w-[145px]">
              {job.category}
            </span>
          )}
        </div>
      </div>

      {/* e. Footer kartu: estimasi gaji hijau zamrud, batas, & tombol Lihat Detail */}
      <div className="pt-2.5 border-t border-[#E5E7EB] dark:border-slate-800 flex items-center justify-between gap-2.5">
        <div className="min-w-0">
          <p className="text-xs sm:text-[13px] font-bold text-[#059669] dark:text-emerald-400 tabular-nums truncate">
            {formatSalaryRange(job.salaryMin, job.salaryMax, job.hideSalary)}
          </p>
          <p className="text-[10.5px] text-[#64748B] dark:text-slate-400 tabular-nums truncate mt-0.5">
            Batas {formatIndonesianDate(job.deadline)}
          </p>
        </div>
        <span className="inline-flex items-center justify-center min-h-[30px] px-3 py-1 rounded-lg bg-[#1D4ED8] group-hover:bg-[#1E40AF] text-white text-[11.5px] font-semibold transition-colors whitespace-nowrap shrink-0">
          Lihat Detail
        </span>
      </div>
    </Link>
  );
}
