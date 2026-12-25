import { Link } from 'react-router-dom';
import { Building2, MapPin, ShieldCheck } from 'lucide-react';
import { optimizeCloudinaryUrl } from '../../config/cloudinary';
import type { EmployerProfile } from '../../types/models';

export function CompanyCard({
  company,
  activeJobCount,
}: {
  company: EmployerProfile;
  activeJobCount?: number;
}) {
  const logoSrc = optimizeCloudinaryUrl(company.logoUrl, {
    width: 128,
    height: 128,
    crop: 'fit',
  });

  return (
    <article className="border border-[#E5E7EB] dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900 p-5 hover:border-[#1D4ED8]/50 dark:hover:border-blue-500/50 hover:shadow-[0_10px_24px_-12px_rgba(29,78,216,0.14)] transition-all flex flex-col justify-between gap-4">
      <div>
        <div className="flex items-start gap-3.5">
          {logoSrc ? (
            <img
              src={logoSrc}
              alt={`Logo ${company.companyName}`}
              loading="lazy"
              className="w-12 h-12 rounded-xl object-contain border border-[#E5E7EB] dark:border-slate-700 bg-white p-1 shrink-0"
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className="w-12 h-12 rounded-xl border border-[#DBEAFE] dark:border-slate-700 bg-[#EFF6FF] dark:bg-slate-800 flex items-center justify-center text-[#1D4ED8] dark:text-blue-400 shrink-0">
              <Building2 className="w-5 h-5" />
            </div>
          )}

          <div className="min-w-0 flex-1">
            <Link
              to={`/perusahaan/${company.slug}`}
              className="flex items-center gap-1.5 text-base font-bold text-[#0F172A] dark:text-white hover:text-[#1D4ED8] dark:hover:text-blue-300 transition-colors"
            >
              <span className="truncate">{company.companyName}</span>
              {company.verificationStatus === 'verified' && (
                <ShieldCheck
                  className="w-4 h-4 text-[#1D4ED8] dark:text-blue-400 shrink-0"
                  aria-label="Perusahaan terverifikasi"
                />
              )}
            </Link>
            <p className="text-[11px] font-mono font-semibold text-[#1D4ED8] dark:text-blue-300 mt-0.5 tabular-nums">
              {company.companyId}
            </p>
          </div>
        </div>

        <p className="mt-3 text-sm text-[#64748B] dark:text-slate-300 line-clamp-2 leading-relaxed">
          {company.description}
        </p>
      </div>

      <div className="pt-3 border-t border-[#E5E7EB] dark:border-slate-800 flex items-center justify-between gap-2 text-xs text-[#64748B] dark:text-slate-400">
        <span className="flex items-center gap-1 truncate">
          <MapPin className="w-3.5 h-3.5 text-[#1D4ED8] dark:text-blue-400 shrink-0" />
          <span className="truncate">
            {company.city}, {company.province}
          </span>
        </span>
        {typeof activeJobCount === 'number' && (
          <span className="font-semibold text-[#059669] dark:text-emerald-400 whitespace-nowrap tabular-nums">
            {activeJobCount} lowongan aktif
          </span>
        )}
      </div>
    </article>
  );
}
