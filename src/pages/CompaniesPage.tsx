import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Building2, Globe, MapPin, Search, ShieldCheck } from 'lucide-react';
import { INDONESIAN_PROVINCES, SITE_CONFIG } from '../config/site';
import { optimizeCloudinaryUrl } from '../config/cloudinary';
import { getCompanyBySlug, getPublicCompanies } from '../services/firestoreService';
import type { EmployerProfile, JobPosting } from '../types/models';
import { isSafeHttpUrl } from '../utils/format';
import { InlineAdSlot } from '../components/common/AdManager';
import { Breadcrumb } from '../components/common/Breadcrumb';
import { EmptyState } from '../components/common/EmptyState';
import { LoadingSkeleton, RealLoadingBar } from '../components/common/LoadingSkeleton';
import { SeoHead } from '../components/common/SeoHead';
import { StatusBadge } from '../components/common/StatusBadge';
import { CompanyCard } from '../components/jobs/CompanyCard';
import { JobCard } from '../components/jobs/JobCard';

export function CompaniesPage() {
  const [companies, setCompanies] = useState<EmployerProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [queryText, setQueryText] = useState('');
  const [province, setProvince] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    getPublicCompanies({ queryText, province, pageLimit: 60 })
      .then((res) => {
        if (active) setCompanies(res);
      })
      .catch(() => {
        if (active) setCompanies([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [queryText, province]);

  return (
    <>
      <SeoHead
        title="Daftar Perusahaan & Penerbit Lowongan"
        description="Telusuri profil perusahaan dan penerbit lowongan kerja resmi di seluruh Indonesia beserta ID CKWI dan status verifikasinya."
        canonicalPath="/perusahaan"
      />

      <section className="bg-[#F3F6FA] dark:bg-slate-900 border-b border-[#E5EAF1] dark:border-slate-800 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Breadcrumb items={[{ label: 'Beranda', to: '/beranda' }, { label: 'Perusahaan' }]} />
          <h1 className="text-2xl sm:text-3xl font-bold text-[#082B65] dark:text-white">
            Daftar Perusahaan
          </h1>
          <p className="text-sm text-[#687386] dark:text-slate-300 mt-1 mb-6">
            Periksa profil perusahaan, lokasi, ID CKWI, dan lowongan aktif yang tersedia.
          </p>

          <div className="bg-white dark:bg-slate-800 border border-[#E5EAF1] dark:border-slate-700 rounded-xl p-2.5 flex flex-col sm:flex-row gap-2">
            <div className="flex-1 flex items-center gap-2 px-3 py-2">
              <Search className="w-4 h-4 text-[#687386] dark:text-slate-400" />
              <input
                type="text"
                value={queryText}
                onChange={(e) => setQueryText(e.target.value)}
                placeholder="Cari nama perusahaan atau ID CKWI..."
                aria-label="Cari nama perusahaan atau ID CKWI"
                className="w-full text-sm text-[#182338] dark:text-white placeholder:text-[#687386] dark:placeholder:text-slate-400 bg-transparent focus:outline-none"
              />
            </div>
            <select
              value={province}
              onChange={(e) => setProvince(e.target.value)}
              aria-label="Filter wilayah provinsi"
              className="sm:w-56 px-3 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-sm bg-white dark:bg-slate-900 text-[#182338] dark:text-white"
            >
              <option value="">Semua Provinsi</option>
              {INDONESIAN_PROVINCES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      <RealLoadingBar active={loading} />
      <InlineAdSlot placement="inline_top" pageKey="companies" />

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {loading ? (
          <LoadingSkeleton rows={6} variant="cards" />
        ) : companies.length === 0 ? (
          <EmptyState
            title="Belum Ada Perusahaan Ditemukan"
            description="Belum ada profil perusahaan yang sesuai dengan filter wilayah atau kata kunci tersebut."
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {companies.map((c) => (
              <CompanyCard key={c.uid} company={c} />
            ))}
          </div>
        )}
      </section>

      <InlineAdSlot placement="inline_bottom" pageKey="companies" />
    </>
  );
}

export function CompanyDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [company, setCompany] = useState<EmployerProfile | null>(null);
  const [jobs, setJobs] = useState<JobPosting[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    if (!slug) {
      setLoading(false);
      return;
    }
    setLoading(true);
    getCompanyBySlug(slug)
      .then((res) => {
        if (!active) return;
        setCompany(res?.company || null);
        setJobs(res?.jobs || []);
      })
      .catch(() => {
        if (active) setCompany(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <LoadingSkeleton variant="detail" />
      </div>
    );
  }

  if (!company) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <SeoHead
          title="Perusahaan Tidak Ditemukan"
          description="Profil perusahaan yang Anda cari tidak tersedia."
          canonicalPath={`/perusahaan/${slug || ''}`}
          noindex
        />
        <EmptyState
          title="Perusahaan Tidak Ditemukan"
          description="Profil perusahaan ini mungkin tidak aktif atau alamat URL tidak valid."
          actionLabel="Kembali ke Daftar Perusahaan"
          actionTo="/perusahaan"
        />
      </div>
    );
  }

  const logoSrc = optimizeCloudinaryUrl(company.logoUrl, {
    width: 180,
    height: 180,
    crop: 'fit',
  });

  const socialLinks = [
    { label: 'Instagram', url: company.instagram },
    { label: 'TikTok', url: company.tiktok },
    { label: 'Facebook', url: company.facebook },
    { label: 'X / Twitter', url: company.twitter },
  ].filter((item) => isSafeHttpUrl(item.url));

  return (
    <>
      <SeoHead
        title={`${company.companyName} (${company.companyId})`}
        description={`Profil resmi ${company.companyName} di ${company.city}, ${company.province}. Cek status verifikasi dan daftar lowongan kerja aktif.`}
        canonicalPath={`/perusahaan/${company.slug}`}
        image={company.logoUrl || undefined}
        structuredData={{
          '@context': 'https://schema.org',
          '@type': 'Organization',
          name: company.companyName,
          identifier: company.companyId,
          url: `${SITE_CONFIG.domain}/perusahaan/${company.slug}`,
          logo: company.logoUrl,
          address: {
            '@type': 'PostalAddress',
            streetAddress: company.address,
            addressLocality: company.city,
            addressRegion: company.province,
            addressCountry: 'ID',
          },
        }}
      />

      <InlineAdSlot placement="inline_top" pageKey="companies" />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12 space-y-8">
        <Breadcrumb
          items={[
            { label: 'Beranda', to: '/beranda' },
            { label: 'Perusahaan', to: '/perusahaan' },
            { label: company.companyName },
          ]}
        />

        <div className="border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pb-6 border-b border-[#E5EAF1] dark:border-slate-800">
            <div className="flex items-start gap-4">
              {logoSrc ? (
                <img
                  src={logoSrc}
                  alt={`Logo ${company.companyName}`}
                  className="w-20 h-20 rounded-xl object-contain border border-[#E5EAF1] dark:border-slate-700 bg-white p-1.5 shrink-0"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="w-20 h-20 rounded-xl border border-[#E5EAF1] dark:border-slate-700 bg-[#F3F6FA] dark:bg-slate-800 flex items-center justify-center text-[#082B65] dark:text-blue-400">
                  <Building2 className="w-8 h-8" />
                </div>
              )}

              <div>
                <div className="flex items-center flex-wrap gap-2">
                  <h1 className="text-2xl sm:text-3xl font-bold text-[#082B65] dark:text-white">
                    {company.companyName}
                  </h1>
                  {company.verificationStatus === 'verified' && (
                    <ShieldCheck className="w-5 h-5 text-[#082B65] dark:text-blue-400" />
                  )}
                </div>
                <p className="text-sm font-mono text-[#687386] dark:text-slate-400 mt-1">
                  ID Perusahaan:{' '}
                  <span className="font-semibold text-[#182338] dark:text-white">{company.companyId}</span>
                </p>
                <div className="mt-2">
                  <StatusBadge status={company.verificationStatus} />
                </div>
              </div>
            </div>

            <Link
              to={`/laporan?companyId=${encodeURIComponent(company.companyId)}`}
              className="px-4 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-semibold text-[#687386] dark:text-slate-300 hover:text-[#B91C1C] hover:border-[#FECACA] self-start sm:self-center"
            >
              Laporkan Perusahaan Ini
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6">
            <div className="md:col-span-2 space-y-4">
              <h2 className="text-lg font-bold text-[#182338] dark:text-white">Tentang Perusahaan</h2>
              <p className="text-sm sm:text-base text-[#182338] dark:text-slate-200 whitespace-pre-line leading-relaxed">
                {company.description}
              </p>
            </div>

            <div className="space-y-4 bg-[#F3F6FA] dark:bg-slate-800/70 border border-[#E5EAF1] dark:border-slate-700 rounded-xl p-5 text-sm">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#082B65] dark:text-blue-400 mt-1 shrink-0" />
                <div>
                  <span className="text-xs text-[#687386] dark:text-slate-400 block">Lokasi</span>
                  <span className="font-medium text-[#182338] dark:text-white">
                    {company.district}, {company.city}, {company.province}
                  </span>
                  <p className="text-xs text-[#687386] dark:text-slate-400 mt-0.5">{company.address}</p>
                </div>
              </div>

              {isSafeHttpUrl(company.website) && (
                <div className="flex items-start gap-2.5">
                  <Globe className="w-4 h-4 text-[#082B65] dark:text-blue-400 mt-1 shrink-0" />
                  <div>
                    <span className="text-xs text-[#687386] dark:text-slate-400 block">Website Resmi</span>
                    <a
                      href={company.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm font-semibold text-[#082B65] dark:text-blue-400 hover:underline break-all"
                    >
                      {company.website}
                    </a>
                  </div>
                </div>
              )}

              {socialLinks.length > 0 && (
                <div className="pt-2 border-t border-[#E5EAF1] dark:border-slate-700">
                  <span className="text-xs text-[#687386] dark:text-slate-400 block mb-2">Media Sosial</span>
                  <div className="flex flex-wrap gap-2">
                    {socialLinks.map((soc) => (
                      <a
                        key={soc.label}
                        href={soc.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1 rounded-md bg-white dark:bg-slate-900 border border-[#E5EAF1] dark:border-slate-700 text-xs font-semibold text-[#082B65] dark:text-blue-300 hover:bg-[#082B65] hover:text-white transition-colors"
                      >
                        {soc.label}
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="text-xl font-bold text-[#082B65] dark:text-white">
            Lowongan Aktif ({jobs.length})
          </h2>
          {jobs.length === 0 ? (
            <EmptyState
              title="Belum Ada Lowongan Aktif"
              description="Perusahaan ini belum memiliki lowongan aktif yang sedang dibuka saat ini."
            />
          ) : (
            <div className="flex items-stretch gap-3 sm:gap-4 overflow-x-auto snap-x snap-mandatory scroll-smooth no-scrollbar pb-1 -mx-4 px-4 sm:mx-0 sm:px-0">
              {jobs.map((job) => (
                <JobCard key={job.id} job={job} layout="row" />
              ))}
            </div>
          )}
        </div>
      </div>

      <InlineAdSlot placement="inline_bottom" pageKey="companies" />
    </>
  );
}
