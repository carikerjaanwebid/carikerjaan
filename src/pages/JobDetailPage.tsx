import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Bookmark,
  Briefcase,
  Building2,
  Calendar,
  Clock,
  Copy,
  ExternalLink,
  Flag,
  FolderTree,
  GraduationCap,
  Mail,
  MapPin,
  MessageCircle,
  Share2,
  ShieldCheck,
  Users,
} from 'lucide-react';
import {
  DEFAULT_JOB_CATEGORIES,
  SITE_CONFIG,
  findClientCitySlug,
  normalizeCategoryKey,
} from '../config/site';
import { optimizeCloudinaryUrl } from '../config/cloudinary';
import { useAuth } from '../hooks/useAuth';
import {
  getJobBySlug,
  getRelatedJobs,
  isJobSavedByUser,
  recordJobView,
  toggleSaveJob,
} from '../services/firestoreService';
import type { ApplyMethod, JobPosting } from '../types/models';
import {
  buildClientJobPostingJsonLd,
  buildJobApplicationMailtoUrl,
  buildJobApplicationWhatsappUrl,
  buildJobDetailSeoDescription,
  buildJobDetailSeoTitle,
  formatIndonesianDate,
  formatSalaryRange,
  generateSlug,
  isSafeHttpUrl,
  isValidEmail,
  validateJobSeekerApplyEligibility,
} from '../utils/format';
import { InlineAdSlot } from '../components/common/AdManager';
import { Breadcrumb } from '../components/common/Breadcrumb';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorState } from '../components/common/ErrorState';
import { GoogleLogo } from '../components/common/GoogleLogo';
import { LoadingSkeleton } from '../components/common/LoadingSkeleton';
import { SeoHead } from '../components/common/SeoHead';
import { JobCard } from '../components/jobs/JobCard';
import { useSsrData } from '../ssr/SsrDataContext';

export function JobDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { firebaseUser, userAccount, jobSeekerProfile, isAdmin } = useAuth();
  const ssrData = useSsrData();
  const hasSsrResolution = Boolean(
    ssrData && (ssrData.job || ssrData.notFound || ssrData.fetchFailed)
  );

  const [job, setJob] = useState<JobPosting | null>(() => ssrData?.job ?? null);
  const [related, setRelated] = useState<JobPosting[]>(() => ssrData?.relatedJobs || []);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(!hasSsrResolution);
  const [notFound, setNotFound] = useState(() => Boolean(ssrData?.notFound));
  const [fetchError, setFetchError] = useState<string | null>(() =>
    ssrData?.fetchFailed ? 'Gagal memuat detail lowongan. Silakan muat ulang halaman.' : null
  );
  const [savingJob, setSavingJob] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    let active = true;
    async function loadDetail() {
      if (!slug) {
        setLoading(false);
        setNotFound(true);
        return;
      }
      if (!ssrData?.job && !ssrData?.notFound) {
        setLoading(true);
      }
      setFetchError(null);
      try {
        const found = await getJobBySlug(slug);
        if (!active) return;
        if (!found) {
          setJob(null);
          setRelated([]);
          setNotFound(true);
          return;
        }
        setNotFound(false);
        setJob(found);
        fetch(`/api/jobs/${found.id}/view`, { method: 'POST' }).catch(() => {});
        const rel = await getRelatedJobs(found.category, found.id);
        if (active) setRelated(rel);
      } catch (err) {
        if (!active) return;
        if (!ssrData?.job) {
          setFetchError(
            err instanceof Error
              ? err.message
              : 'Gagal memuat detail lowongan. Silakan coba lagi.'
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    loadDetail();
    return () => {
      active = false;
    };
  }, [slug, reloadTick, ssrData]);

  useEffect(() => {
    if (!job || !firebaseUser) {
      setSaved(false);
      return;
    }
    isJobSavedByUser(firebaseUser.uid, job.id)
      .then(setSaved)
      .catch(() => {});
    if (userAccount?.role === 'job_seeker') {
      recordJobView(firebaseUser.uid, job).catch(() => {});
    }
  }, [job, firebaseUser, userAccount]);

  const handleToggleSave = async () => {
    if (!job || savingJob) return;
    if (!firebaseUser) {
      navigate(`/login?redirect=${encodeURIComponent(`/lowongan/${job.slug}`)}`);
      return;
    }
    setSavingJob(true);
    try {
      const nextState = await toggleSaveJob(firebaseUser.uid, job);
      setSaved(nextState);
      setFeedback(nextState ? 'Lowongan disimpan ke daftar Anda.' : 'Lowongan dihapus dari daftar simpan.');
    } catch (err) {
      let friendly = 'Gagal memperbarui status simpan lowongan. Silakan coba lagi.';
      if (err instanceof Error && err.message) {
        try {
          const parsed = JSON.parse(err.message) as { error?: string };
          if (parsed?.error) {
            friendly = parsed.error.toLowerCase().includes('permission')
              ? 'Anda belum memiliki izin atau akun Anda sedang dibatasi untuk menyimpan lowongan.'
              : parsed.error;
          }
        } catch {
          friendly = err.message;
        }
      }
      setFeedback(friendly);
    } finally {
      setSavingJob(false);
    }
  };

  const handleShare = async () => {
    if (!job) return;
    const shareUrl = `${SITE_CONFIG.domain}/lowongan/${job.slug}`;
    if (navigator.share) {
      await navigator.share({
        title: job.title,
        text: `Lowongan ${job.position} di ${job.companyName}`,
        url: window.location.href,
      }).catch(() => {});
    } else if (navigator.clipboard) {
      await navigator.clipboard.writeText(shareUrl);
      setFeedback('Tautan lowongan disalin ke papan klip.');
    }
  };

  const resolveApplyMethod = (targetJob: JobPosting): ApplyMethod => {
    if (targetJob.applyMethod === 'email' && isValidEmail(targetJob.applyEmail)) {
      return 'email';
    }
    if (targetJob.applyMethod === 'link' && isSafeHttpUrl(targetJob.applyUrl)) {
      return 'link';
    }
    return 'whatsapp';
  };

  const handleApply = () => {
    if (!job) return;
    const method = resolveApplyMethod(job);
    const jobRedirectUrl = `/lowongan/${job.slug}`;

    if (!firebaseUser) {
      navigate(`/daftar?role=job_seeker&redirect=${encodeURIComponent(jobRedirectUrl)}`);
      return;
    }

    const eligibility = validateJobSeekerApplyEligibility(
      userAccount,
      jobSeekerProfile,
      isAdmin
    );
    if (!eligibility.eligible) {
      if (eligibility.code === 'PROFILE_INCOMPLETE') {
        if (!jobSeekerProfile || !userAccount?.profileCompleted) {
          navigate(`/onboarding/pencari-kerja?redirect=${encodeURIComponent(jobRedirectUrl)}`);
          return;
        }
        setFeedback(eligibility.reason);
        navigate('/dashboard/pencari-kerja?tab=edit_profil');
        return;
      }
      setFeedback(eligibility.reason);
      return;
    }

    if (!jobSeekerProfile) {
      navigate(`/onboarding/pencari-kerja?redirect=${encodeURIComponent(jobRedirectUrl)}`);
      return;
    }

    if (method === 'link') {
      if (!isSafeHttpUrl(job.applyUrl)) {
        setFeedback('Tautan lamaran tidak valid.');
        return;
      }
      window.open(job.applyUrl, '_blank', 'noopener,noreferrer');
      return;
    }

    if (method === 'email') {
      const targetEmail = (job.applyEmail || '').trim();
      const mailtoUrl = buildJobApplicationMailtoUrl({
        targetEmail,
        applicantName: jobSeekerProfile.fullName,
        applicantBirthDate: jobSeekerProfile.birthDate,
        applicantAddress: jobSeekerProfile.address,
        applicantEducation: jobSeekerProfile.education,
        positionName: job.position,
        companyName: job.companyName,
        companyId: job.companyId,
      });
      if (!mailtoUrl) {
        setFeedback('Alamat email tujuan lamaran tidak valid.');
        return;
      }
      setFeedback(`Membuka aplikasi email ke ${targetEmail}...`);
      window.location.href = mailtoUrl;
      return;
    }

    const whatsappUrl = buildJobApplicationWhatsappUrl({
      targetWhatsapp: job.whatsappNumber || '',
      applicantName: jobSeekerProfile.fullName,
      applicantBirthDate: jobSeekerProfile.birthDate,
      applicantAddress: jobSeekerProfile.address,
      applicantEducation: jobSeekerProfile.education,
      positionName: job.position,
      companyName: job.companyName,
      companyId: job.companyId,
    });
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
  };

  const handleCopyEmail = async (email: string) => {
    if (!email) return;
    await navigator.clipboard?.writeText(email).catch(() => {});
    setFeedback(`Alamat email ${email} disalin ke papan klip.`);
  };

  if (loading && !job && !notFound) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <LoadingSkeleton variant="detail" />
      </div>
    );
  }

  if (fetchError && !job) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <SeoHead
          title="Info Lowongan Kerja — CariKerjaan.web.id"
          description="Informasi lowongan kerja terbaru di CariKerjaan.web.id."
          canonicalPath={`/lowongan/${slug || ''}`}
          noindex={false}
        />
        <ErrorState
          message={fetchError}
          onRetry={() => setReloadTick((prev) => prev + 1)}
        />
      </div>
    );
  }

  if (notFound || !job) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <SeoHead
          title="Lowongan Tidak Ditemukan"
          description="Lowongan yang Anda cari tidak tersedia atau telah melewati batas waktu lamaran."
          canonicalPath={`/lowongan/${slug || ''}`}
          noindex
        />
        <EmptyState
          title="Lowongan Tidak Tersedia"
          description="Lowongan ini mungkin telah ditutup, kedaluwarsa, atau belum disetujui untuk publik."
          actionLabel="Cari Lowongan Lain"
          actionTo="/lowongan"
        />
      </div>
    );
  }

  const logoSrc = optimizeCloudinaryUrl(job.companyLogoUrl, {
    width: 160,
    height: 160,
    crop: 'fit',
  });

  const cleanDeadline = (job.deadline || '').trim().slice(0, 10);
  const jobPostingSchema = buildClientJobPostingJsonLd(
    {
      title: job.title,
      description: job.description,
      requirements: job.requirements,
      publishedAt: job.publishedAt,
      createdAt: job.createdAt,
      deadline: cleanDeadline,
      jobType: job.jobType,
      workSystem: job.workSystem,
      companyName: job.companyName,
      companyLogoUrl: job.companyLogoUrl,
      companySlug: job.companySlug,
      workAddress: job.workAddress,
      city: job.city,
      province: job.province,
      salaryMin: job.salaryMin,
      salaryMax: job.salaryMax,
      hideSalary: job.hideSalary,
    },
    SITE_CONFIG.domain
  );

  const provName = (job.province || '').trim();
  const provSlug = provName ? generateSlug(provName) : '';
  const cityMeta = findClientCitySlug(job.city || '', provName);

  const visibleBreadcrumbItems: Array<{ label: string; to?: string }> = [
    { label: 'Beranda', to: '/beranda' },
    { label: 'Lowongan Kerja', to: '/lowongan' },
  ];
  const schemaBreadcrumbRaw: Array<{ name: string; path: string }> = [
    { name: 'Beranda', path: '/beranda' },
    { name: 'Lowongan Kerja', path: '/lowongan' },
  ];

  if (provName && provSlug) {
    visibleBreadcrumbItems.push({ label: provName, to: `/lokasi/${provSlug}` });
    schemaBreadcrumbRaw.push({ name: provName, path: `/lokasi/${provSlug}` });
  }
  if (cityMeta && cityMeta.slug !== provSlug) {
    visibleBreadcrumbItems.push({ label: cityMeta.name, to: `/lokasi/${cityMeta.slug}` });
    schemaBreadcrumbRaw.push({ name: cityMeta.name, path: `/lokasi/${cityMeta.slug}` });
  }
  visibleBreadcrumbItems.push({ label: job.title });
  schemaBreadcrumbRaw.push({ name: job.title, path: `/lowongan/${job.slug}` });

  const breadcrumbSchema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: schemaBreadcrumbRaw.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: `${SITE_CONFIG.domain}${item.path}`,
    })),
  };

  const seoTitle = buildJobDetailSeoTitle(job);
  const seoDesc = buildJobDetailSeoDescription(job);

  return (
    <>
      <SeoHead
        title={seoTitle}
        description={seoDesc}
        keywords={[
          `loker ${job.city}`.trim(),
          `lowongan kerja ${job.position}`.trim(),
          `loker ${job.province}`.trim(),
          job.minEducation ? `loker lulusan ${job.minEducation}` : '',
          job.workSystem,
          job.companyName,
          'loker terbaru',
          'loker 2026',
          'loker 2027',
        ]
          .filter(Boolean)
          .join(', ')}
        canonicalPath={`/lowongan/${job.slug}`}
        ogType="article"
        image={job.companyLogoUrl || undefined}
        structuredData={[jobPostingSchema, breadcrumbSchema]}
      />

      <InlineAdSlot placement="inline_top" pageKey="job_detail" />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
        <Breadcrumb items={visibleBreadcrumbItems} />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 space-y-6">
            <div className="border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-6 sm:p-8">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-6 border-b border-[#E5EAF1] dark:border-slate-800">
                <div className="flex items-start gap-4">
                  {logoSrc ? (
                    <img
                      src={logoSrc}
                      alt={`Logo ${job.companyName}`}
                      className="w-16 h-16 rounded-xl object-contain border border-[#E5EAF1] dark:border-slate-700 bg-white p-1.5 shrink-0"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-xl border border-[#E5EAF1] dark:border-slate-700 bg-[#F3F6FA] dark:bg-slate-800 flex items-center justify-center text-[#082B65] dark:text-blue-400 shrink-0">
                      <Building2 className="w-7 h-7" />
                    </div>
                  )}
                  <div>
                    <h1 className="text-2xl sm:text-3xl font-bold text-[#082B65] dark:text-white leading-snug">
                      {job.title}
                    </h1>
                    <div className="mt-1.5 flex items-center flex-wrap gap-x-2 gap-y-1 text-sm">
                      <Link
                        to={`/perusahaan/${job.companySlug}`}
                        className="font-semibold text-[#182338] dark:text-slate-100 hover:text-[#082B65] dark:hover:text-blue-300 inline-flex items-center gap-1"
                      >
                        <span>{job.companyName}</span>
                        {job.companyVerified && (
                          <ShieldCheck className="w-4 h-4 text-[#082B65] dark:text-blue-400" />
                        )}
                      </Link>
                      <span className="text-[#687386] dark:text-slate-500" aria-hidden="true">·</span>
                      <span className="font-mono text-xs text-[#687386] dark:text-slate-400">{job.companyId}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={savingJob}
                    onClick={handleToggleSave}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border text-xs font-semibold transition-colors disabled:opacity-60 ${
                      saved
                        ? 'border-[#082B65] bg-[#082B65] text-white'
                        : 'border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 text-[#182338] dark:text-slate-200 hover:bg-[#F3F6FA] dark:hover:bg-slate-700'
                    }`}
                  >
                    <Bookmark className="w-4 h-4" />
                    <span>{savingJob ? 'Menyimpan...' : saved ? 'Tersimpan' : 'Simpan'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleShare}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-[#182338] dark:text-slate-200 hover:bg-[#F3F6FA] dark:hover:bg-slate-700"
                  >
                    <Share2 className="w-4 h-4" />
                    <span>Bagikan</span>
                  </button>
                </div>
              </div>

              {feedback && (
                <div className="mt-4 px-4 py-2.5 rounded-lg bg-[#F3F6FA] dark:bg-slate-800 border border-[#E5EAF1] dark:border-slate-700 text-xs font-medium text-[#082B65] dark:text-blue-300">
                  {feedback}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-6 border-b border-[#E5EAF1] dark:border-slate-800 text-sm">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#082B65] dark:text-blue-400 mt-1 shrink-0" />
                  <div>
                    <span className="text-xs text-[#687386] dark:text-slate-400 block">Lokasi Kerja</span>
                    <div className="font-semibold text-[#182338] dark:text-white flex flex-wrap items-center gap-x-1">
                      {job.district && <span>{job.district},</span>}
                      {cityMeta ? (
                        <Link
                          to={`/lokasi/${cityMeta.slug}`}
                          className="text-[#082B65] dark:text-blue-300 hover:underline"
                        >
                          {job.city}
                        </Link>
                      ) : (
                        <span>{job.city}</span>
                      )}
                      {provSlug ? (
                        <>
                          <span>,</span>
                          <Link
                            to={`/lokasi/${provSlug}`}
                            className="text-[#082B65] dark:text-blue-300 hover:underline"
                          >
                            {job.province}
                          </Link>
                        </>
                      ) : (
                        job.province && <span>, {job.province}</span>
                      )}
                    </div>
                    <p className="text-xs text-[#687386] dark:text-slate-400 mt-0.5">{job.workAddress}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Briefcase className="w-4 h-4 text-[#082B65] dark:text-blue-400 mt-1 shrink-0" />
                  <div>
                    <span className="text-xs text-[#687386] dark:text-slate-400 block">Jenis & Sistem Kerja</span>
                    <span className="font-semibold text-[#182338] dark:text-white">
                      {job.jobType} · {job.workSystem}
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <GraduationCap className="w-4 h-4 text-[#082B65] dark:text-blue-400 mt-1 shrink-0" />
                  <div>
                    <span className="text-xs text-[#687386] dark:text-slate-400 block">Pendidikan & Rentang Umur</span>
                    <span className="font-semibold text-[#182338] dark:text-white tabular-nums">
                      Min. {job.minEducation} · {job.minAge}–{job.maxAge} tahun
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Calendar className="w-4 h-4 text-[#082B65] dark:text-blue-400 mt-1 shrink-0" />
                  <div>
                    <span className="text-xs text-[#687386] dark:text-slate-400 block">Publikasi & Batas Lamaran</span>
                    <span className="font-semibold text-[#182338] dark:text-white tabular-nums">
                      {formatIndonesianDate(job.publishedAt || job.createdAt)} — s/d {formatIndonesianDate(job.deadline)}
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-[#082B65] dark:text-blue-400 mt-1 shrink-0" />
                  <div>
                    <span className="text-xs text-[#687386] dark:text-slate-400 block">Estimasi Gaji</span>
                    <span className="font-semibold text-[#082B65] dark:text-blue-300 tabular-nums">
                      {formatSalaryRange(job.salaryMin, job.salaryMax, job.hideSalary)}
                    </span>
                  </div>
                </div>

                {job.headcount && (
                  <div className="flex items-start gap-3">
                    <Users className="w-4 h-4 text-[#082B65] dark:text-blue-400 mt-1 shrink-0" />
                    <div>
                      <span className="text-xs text-[#687386] dark:text-slate-400 block">Kebutuhan Tenaga Kerja</span>
                      <span className="font-semibold text-[#182338] dark:text-white tabular-nums">
                        {job.headcount} orang
                      </span>
                    </div>
                  </div>
                )}

                {job.category && (
                  <div className="flex items-start gap-3">
                    <FolderTree className="w-4 h-4 text-[#082B65] dark:text-blue-400 mt-1 shrink-0" />
                    <div>
                      <span className="text-xs text-[#687386] dark:text-slate-400 block">Kategori Pekerjaan</span>
                      {(() => {
                        const matchedCat = DEFAULT_JOB_CATEGORIES.find(
                          (c) => normalizeCategoryKey(c.name) === normalizeCategoryKey(job.category)
                        );
                        const catSlug = matchedCat?.slug || generateSlug(job.category);
                        return (
                          <div className="font-semibold text-[#082B65] dark:text-blue-300 flex flex-wrap items-center gap-x-1.5">
                            <Link to={`/kategori/${catSlug}`} className="hover:underline">
                              {matchedCat?.name || job.category}
                            </Link>
                            {job.subcategory && (
                              <>
                                <span className="text-[#687386] dark:text-slate-500" aria-hidden="true">/</span>
                                <Link
                                  to={`/kategori/${catSlug}?sub=${encodeURIComponent(job.subcategory)}`}
                                  className="text-[#182338] dark:text-slate-200 hover:underline"
                                >
                                  {job.subcategory}
                                </Link>
                              </>
                            )}
                          </div>
                        );
                      })()}
                    </div>
                  </div>
                )}
              </div>

              <div className="pt-6 space-y-6">
                <div>
                  <h2 className="text-lg font-bold text-[#082B65] dark:text-white mb-2.5">
                    Deskripsi Pekerjaan
                  </h2>
                  <p className="text-sm sm:text-base text-[#182338] dark:text-slate-200 whitespace-pre-line leading-relaxed">
                    {job.description}
                  </p>
                </div>

                <div>
                  <h2 className="text-lg font-bold text-[#082B65] dark:text-white mb-2.5">
                    Persyaratan Pelamar
                  </h2>
                  <p className="text-sm sm:text-base text-[#182338] dark:text-slate-200 whitespace-pre-line leading-relaxed">
                    {job.requirements}
                  </p>
                </div>

                {job.experience && (
                  <div>
                    <h2 className="text-lg font-bold text-[#082B65] dark:text-white mb-1.5">
                      Pengalaman Kerja
                    </h2>
                    <p className="text-sm text-[#182338] dark:text-slate-200">{job.experience}</p>
                  </div>
                )}
              </div>
            </div>

            {related.length > 0 && (
              <div className="space-y-4">
                <h2 className="text-xl font-bold text-[#082B65] dark:text-white">Lowongan Terkait</h2>
                <div className="flex items-stretch gap-3 sm:gap-4 overflow-x-auto snap-x snap-mandatory scroll-smooth no-scrollbar pb-1 -mx-4 px-4 sm:mx-0 sm:px-0">
                  {related.map((relJob) => (
                    <JobCard key={relJob.id} job={relJob} layout="row" />
                  ))}
                </div>
              </div>
            )}
          </div>

          <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-24">
            <div className="border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-6 space-y-4">
              <h2 className="text-base font-bold text-[#082B65] dark:text-white">Lamar Pekerjaan Ini</h2>
              {(() => {
                const activeMethod = resolveApplyMethod(job);
                const applyEligibility = firebaseUser
                  ? validateJobSeekerApplyEligibility(userAccount, jobSeekerProfile, isAdmin)
                  : null;
                const canUseDirectCopy = Boolean(applyEligibility?.eligible);

                if (activeMethod === 'email') {
                  return (
                    <>
                      <p className="text-xs text-[#687386] dark:text-slate-300 leading-relaxed">
                        {canUseDirectCopy ? (
                          <>
                            Lamaran dikirim langsung ke email resmi perusahaan (
                            <span className="font-semibold text-[#182338] dark:text-white break-all">
                              {job.applyEmail}
                            </span>
                            ) dengan format biodata otomatis dari profil CariKerjaan.web.id Anda.
                          </>
                        ) : (
                          'Daftar dan lengkapi profil Pencari Kerja terlebih dahulu untuk mengirim lamaran ke email resmi perusahaan dengan biodata terstruktur.'
                        )}
                      </p>
                      <button
                        type="button"
                        onClick={handleApply}
                        className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#FF8A00] text-white text-sm font-semibold hover:bg-[#E67C00] transition-colors"
                      >
                        <Mail className="w-4 h-4" />
                        <span>Lamar Sekarang via Email</span>
                      </button>
                      {canUseDirectCopy && job.applyEmail && (
                        <button
                          type="button"
                          onClick={() => handleCopyEmail(job.applyEmail || '')}
                          className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-semibold text-[#082B65] dark:text-blue-300 hover:bg-[#F3F6FA] dark:hover:bg-slate-800 transition-colors"
                        >
                          <Copy className="w-3.5 h-3.5" />
                          <span>Salin Alamat Email</span>
                        </button>
                      )}
                    </>
                  );
                }
                if (activeMethod === 'link') {
                  return (
                    <>
                      <p className="text-xs text-[#687386] dark:text-slate-300 leading-relaxed">
                        Daftar dan lengkapi profil Pencari Kerja terlebih dahulu sebelum melanjutkan ke tautan formulir atau halaman rekrutmen resmi perusahaan.
                      </p>
                      <button
                        type="button"
                        onClick={handleApply}
                        className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#FF8A00] text-white text-sm font-semibold hover:bg-[#E67C00] transition-colors"
                      >
                        <ExternalLink className="w-4 h-4" />
                        <span>Lamar Sekarang via Link</span>
                      </button>
                    </>
                  );
                }
                return (
                  <>
                    <p className="text-xs text-[#687386] dark:text-slate-300 leading-relaxed">
                      Lamaran dikirim langsung ke WhatsApp resmi perusahaan dengan format biodata otomatis dari profil CariKerjaan.web.id Anda.
                    </p>
                    <button
                      type="button"
                      onClick={handleApply}
                      className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#FF8A00] text-white text-sm font-semibold hover:bg-[#E67C00] transition-colors"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>Lamar Sekarang via WhatsApp</span>
                    </button>
                  </>
                );
              })()}
              {!firebaseUser ? (
                <div className="space-y-2">
                  <Link
                    to={`/daftar?role=job_seeker&redirect=${encodeURIComponent(`/lowongan/${job.slug}`)}`}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F3F6FA] dark:bg-slate-800 text-xs font-semibold text-[#082B65] dark:text-white hover:bg-[#E5EAF1] dark:hover:bg-slate-700 transition-colors"
                  >
                    <GoogleLogo className="w-4 h-4" />
                    <span>Daftar Pelamar Baru</span>
                  </Link>
                  <Link
                    to={`/login?redirect=${encodeURIComponent(`/lowongan/${job.slug}`)}`}
                    className="block text-center text-xs font-semibold text-[#082B65] dark:text-blue-400 hover:underline"
                  >
                    Sudah punya akun? Masuk di sini
                  </Link>
                </div>
              ) : (
                userAccount?.role === 'job_seeker' &&
                (!jobSeekerProfile || !userAccount.profileCompleted) && (
                  <Link
                    to={`/onboarding/pencari-kerja?redirect=${encodeURIComponent(`/lowongan/${job.slug}`)}`}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-[#FDE68A] bg-[#FFFBEB] dark:bg-amber-950/40 dark:border-amber-800 text-xs font-semibold text-[#B45309] dark:text-amber-300 hover:bg-[#FEF3C7] transition-colors"
                  >
                    <span>Lengkapi Profil Pelamar untuk Melamar</span>
                  </Link>
                )
              )}
              <Link
                to={`/laporan?companyId=${encodeURIComponent(job.companyId)}&jobId=${encodeURIComponent(job.id)}`}
                className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-semibold text-[#687386] dark:text-slate-300 hover:text-[#B91C1C] hover:border-[#FECACA] transition-colors"
              >
                <Flag className="w-3.5 h-3.5" />
                <span>Laporkan Lowongan Bermasalah</span>
              </Link>
            </div>

            <div className="border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-[#F3F6FA] dark:bg-slate-900 p-5 space-y-3">
              <h3 className="text-sm font-bold text-[#182338] dark:text-white">Informasi Perusahaan</h3>
              <p className="text-sm font-semibold text-[#082B65] dark:text-blue-300">{job.companyName}</p>
              <p className="text-xs font-mono text-[#687386] dark:text-slate-400">ID: {job.companyId}</p>
              <p className="text-xs text-[#687386] dark:text-slate-400">
                Status Verifikasi:{' '}
                <strong className="text-[#182338] dark:text-white">
                  {job.companyVerified ? 'Terverifikasi' : 'Belum Terverifikasi'}
                </strong>
              </p>
              <Link
                to={`/perusahaan/${job.companySlug}`}
                className="inline-block text-xs font-semibold text-[#082B65] dark:text-blue-400 hover:text-[#FF8A00]"
              >
                Lihat Profil Perusahaan
              </Link>
            </div>
          </aside>
        </div>
      </div>

      <InlineAdSlot placement="inline_bottom" pageKey="job_detail" />
    </>
  );
}
