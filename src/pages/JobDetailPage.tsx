import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Bookmark,
  Briefcase,
  Building2,
  Calendar,
  Clock,
  Flag,
  GraduationCap,
  MapPin,
  MessageCircle,
  Share2,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { SITE_CONFIG } from '../config/site';
import { optimizeCloudinaryUrl } from '../config/cloudinary';
import { useAuth } from '../hooks/useAuth';
import {
  getJobBySlug,
  getRelatedJobs,
  isJobSavedByUser,
  recordJobView,
  toggleSaveJob,
} from '../services/firestoreService';
import type { JobPosting } from '../types/models';
import {
  buildJobApplicationWhatsappUrl,
  formatIndonesianDate,
  formatSalaryRange,
} from '../utils/format';
import { Breadcrumb } from '../components/common/Breadcrumb';
import { EmptyState } from '../components/common/EmptyState';
import { LoadingSkeleton } from '../components/common/LoadingSkeleton';
import { SeoHead } from '../components/common/SeoHead';
import { JobCard } from '../components/jobs/JobCard';

export function JobDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { firebaseUser, userAccount, jobSeekerProfile } = useAuth();

  const [job, setJob] = useState<JobPosting | null>(null);
  const [related, setRelated] = useState<JobPosting[]>([]);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function loadDetail() {
      if (!slug) {
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        const found = await getJobBySlug(slug);
        if (!active) return;
        setJob(found);
        if (found) {
          fetch(`/api/jobs/${found.id}/view`, { method: 'POST' }).catch(() => {});
          const rel = await getRelatedJobs(found.category, found.id);
          if (active) setRelated(rel);
        }
      } catch {
        if (active) setJob(null);
      } finally {
        if (active) setLoading(false);
      }
    }
    loadDetail();
    return () => {
      active = false;
    };
  }, [slug]);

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
    if (!job) return;
    if (!firebaseUser) {
      navigate(`/login?redirect=${encodeURIComponent(`/lowongan/${job.slug}`)}`);
      return;
    }
    try {
      const nextState = await toggleSaveJob(firebaseUser.uid, job);
      setSaved(nextState);
      setFeedback(nextState ? 'Lowongan disimpan ke daftar Anda.' : 'Lowongan dihapus dari daftar simpan.');
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Gagal memperbarui status simpan.');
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

  const handleApplyWhatsapp = () => {
    if (!job) return;
    if (!firebaseUser) {
      navigate(`/login?redirect=${encodeURIComponent(`/lowongan/${job.slug}`)}`);
      return;
    }
    if (userAccount?.role === 'employer') {
      setFeedback('Akun Penerbit Lowongan tidak dapat melamar pekerjaan. Gunakan akun Pencari Kerja.');
      return;
    }
    if (!jobSeekerProfile) {
      navigate(`/onboarding/pencari-kerja?redirect=${encodeURIComponent(`/lowongan/${job.slug}`)}`);
      return;
    }

    const whatsappUrl = buildJobApplicationWhatsappUrl({
      targetWhatsapp: job.whatsappNumber,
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

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <LoadingSkeleton variant="detail" />
      </div>
    );
  }

  if (!job) {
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

  const jobPostingSchema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'JobPosting',
    title: job.title,
    description: `${job.description}\n\nPersyaratan:\n${job.requirements}`,
    datePosted: (job.publishedAt || job.createdAt).slice(0, 10),
    validThrough: `${job.deadline}T23:59:59+07:00`,
    employmentType: job.jobType.toUpperCase().replace(/\s+/g, '_'),
    hiringOrganization: {
      '@type': 'Organization',
      name: job.companyName,
      logo: job.companyLogoUrl || undefined,
      sameAs: `${SITE_CONFIG.domain}/perusahaan/${job.companySlug}`,
    },
    jobLocation: {
      '@type': 'Place',
      address: {
        '@type': 'PostalAddress',
        streetAddress: job.workAddress,
        addressLocality: job.city,
        addressRegion: job.province,
        addressCountry: 'ID',
      },
    },
    ...(job.workSystem === 'WFH' ? { jobLocationType: 'TELECOMMUTE' } : {}),
    ...(!job.hideSalary && (job.salaryMin || job.salaryMax)
      ? {
          baseSalary: {
            '@type': 'MonetaryAmount',
            currency: 'IDR',
            value: {
              '@type': 'QuantitativeValue',
              minValue: job.salaryMin || job.salaryMax,
              maxValue: job.salaryMax || job.salaryMin,
              unitText: 'MONTH',
            },
          },
        }
      : {}),
  };

  return (
    <>
      <SeoHead
        title={`${job.title} di ${job.companyName}`}
        description={`Lowongan ${job.position} di ${job.companyName}, ${job.city}, ${job.province}. Pendidikan minimal ${job.minEducation}. Batas lamaran ${formatIndonesianDate(job.deadline)}.`}
        canonicalPath={`/lowongan/${job.slug}`}
        structuredData={jobPostingSchema}
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
        <Breadcrumb
          items={[
            { label: 'Beranda', to: '/beranda' },
            { label: 'Lowongan', to: '/lowongan' },
            { label: job.title },
          ]}
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 space-y-6">
            <div className="border border-[#E5EAF1] rounded-xl bg-white p-6 sm:p-8">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-6 border-b border-[#E5EAF1]">
                <div className="flex items-start gap-4">
                  {logoSrc ? (
                    <img
                      src={logoSrc}
                      alt={`Logo ${job.companyName}`}
                      className="w-16 h-16 rounded-xl object-contain border border-[#E5EAF1] bg-white p-1.5 shrink-0"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-xl border border-[#E5EAF1] bg-[#F3F6FA] flex items-center justify-center text-[#082B65] shrink-0">
                      <Building2 className="w-7 h-7" />
                    </div>
                  )}
                  <div>
                    <h1 className="text-2xl sm:text-3xl font-bold text-[#082B65] leading-snug">
                      {job.title}
                    </h1>
                    <div className="mt-1.5 flex items-center flex-wrap gap-x-2 gap-y-1 text-sm">
                      <Link
                        to={`/perusahaan/${job.companySlug}`}
                        className="font-semibold text-[#182338] hover:text-[#082B65] inline-flex items-center gap-1"
                      >
                        <span>{job.companyName}</span>
                        {job.companyVerified && (
                          <ShieldCheck className="w-4 h-4 text-[#082B65]" />
                        )}
                      </Link>
                      <span className="text-[#687386]" aria-hidden="true">·</span>
                      <span className="font-mono text-xs text-[#687386]">{job.companyId}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={handleToggleSave}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border text-xs font-semibold transition-colors ${
                      saved
                        ? 'border-[#082B65] bg-[#082B65] text-white'
                        : 'border-[#E5EAF1] bg-white text-[#182338] hover:bg-[#F3F6FA]'
                    }`}
                  >
                    <Bookmark className="w-4 h-4" />
                    <span>{saved ? 'Tersimpan' : 'Simpan'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleShare}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E5EAF1] bg-white text-xs font-semibold text-[#182338] hover:bg-[#F3F6FA]"
                  >
                    <Share2 className="w-4 h-4" />
                    <span>Bagikan</span>
                  </button>
                </div>
              </div>

              {feedback && (
                <div className="mt-4 px-4 py-2.5 rounded-lg bg-[#F3F6FA] border border-[#E5EAF1] text-xs font-medium text-[#082B65]">
                  {feedback}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-6 border-b border-[#E5EAF1] text-sm">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#082B65] mt-1 shrink-0" />
                  <div>
                    <span className="text-xs text-[#687386] block">Lokasi Kerja</span>
                    <span className="font-semibold text-[#182338]">
                      {job.district}, {job.city}, {job.province}
                    </span>
                    <p className="text-xs text-[#687386] mt-0.5">{job.workAddress}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Briefcase className="w-4 h-4 text-[#082B65] mt-1 shrink-0" />
                  <div>
                    <span className="text-xs text-[#687386] block">Jenis & Sistem Kerja</span>
                    <span className="font-semibold text-[#182338]">
                      {job.jobType} · {job.workSystem}
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <GraduationCap className="w-4 h-4 text-[#082B65] mt-1 shrink-0" />
                  <div>
                    <span className="text-xs text-[#687386] block">Pendidikan & Rentang Umur</span>
                    <span className="font-semibold text-[#182338] tabular-nums">
                      Min. {job.minEducation} · {job.minAge}–{job.maxAge} tahun
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Calendar className="w-4 h-4 text-[#082B65] mt-1 shrink-0" />
                  <div>
                    <span className="text-xs text-[#687386] block">Publikasi & Batas Lamaran</span>
                    <span className="font-semibold text-[#182338] tabular-nums">
                      {formatIndonesianDate(job.publishedAt || job.createdAt)} — s/d {formatIndonesianDate(job.deadline)}
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-[#082B65] mt-1 shrink-0" />
                  <div>
                    <span className="text-xs text-[#687386] block">Estimasi Gaji</span>
                    <span className="font-semibold text-[#082B65] tabular-nums">
                      {formatSalaryRange(job.salaryMin, job.salaryMax, job.hideSalary)}
                    </span>
                  </div>
                </div>

                {job.headcount && (
                  <div className="flex items-start gap-3">
                    <Users className="w-4 h-4 text-[#082B65] mt-1 shrink-0" />
                    <div>
                      <span className="text-xs text-[#687386] block">Kebutuhan Tenaga Kerja</span>
                      <span className="font-semibold text-[#182338] tabular-nums">
                        {job.headcount} orang
                      </span>
                    </div>
                  </div>
                )}
              </div>

              <div className="pt-6 space-y-6">
                <div>
                  <h2 className="text-lg font-bold text-[#082B65] mb-2.5">Deskripsi Pekerjaan</h2>
                  <p className="text-sm sm:text-base text-[#182338] whitespace-pre-line leading-relaxed">
                    {job.description}
                  </p>
                </div>

                <div>
                  <h2 className="text-lg font-bold text-[#082B65] mb-2.5">Persyaratan Pelamar</h2>
                  <p className="text-sm sm:text-base text-[#182338] whitespace-pre-line leading-relaxed">
                    {job.requirements}
                  </p>
                </div>

                {job.experience && (
                  <div>
                    <h2 className="text-lg font-bold text-[#082B65] mb-1.5">Pengalaman Kerja</h2>
                    <p className="text-sm text-[#182338]">{job.experience}</p>
                  </div>
                )}
              </div>
            </div>

            {related.length > 0 && (
              <div className="space-y-4">
                <h2 className="text-xl font-bold text-[#082B65]">Lowongan Terkait</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {related.map((relJob) => (
                    <JobCard key={relJob.id} job={relJob} />
                  ))}
                </div>
              </div>
            )}
          </div>

          <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-24">
            <div className="border border-[#E5EAF1] rounded-xl bg-white p-6 space-y-4">
              <h2 className="text-base font-bold text-[#082B65]">Lamar Pekerjaan Ini</h2>
              <p className="text-xs text-[#687386] leading-relaxed">
                Lamaran dikirim langsung ke WhatsApp resmi perusahaan dengan format biodata otomatis dari profil CariKerjaan.web.id Anda.
              </p>
              <button
                type="button"
                onClick={handleApplyWhatsapp}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#FF8A00] text-white text-sm font-semibold hover:bg-[#E67C00] transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Lamar Sekarang via WhatsApp</span>
              </button>
              <Link
                to={`/laporan?companyId=${encodeURIComponent(job.companyId)}&jobId=${encodeURIComponent(job.id)}`}
                className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg border border-[#E5EAF1] text-xs font-semibold text-[#687386] hover:text-[#B91C1C] hover:border-[#FECACA] transition-colors"
              >
                <Flag className="w-3.5 h-3.5" />
                <span>Laporkan Lowongan Bermasalah</span>
              </Link>
            </div>

            <div className="border border-[#E5EAF1] rounded-xl bg-[#F3F6FA] p-5 space-y-3">
              <h3 className="text-sm font-bold text-[#182338]">Informasi Perusahaan</h3>
              <p className="text-sm font-semibold text-[#082B65]">{job.companyName}</p>
              <p className="text-xs font-mono text-[#687386]">ID: {job.companyId}</p>
              <p className="text-xs text-[#687386]">
                Status Verifikasi:{' '}
                <strong className="text-[#182338]">
                  {job.companyVerified ? 'Terverifikasi' : 'Belum Terverifikasi'}
                </strong>
              </p>
              <Link
                to={`/perusahaan/${job.companySlug}`}
                className="inline-block text-xs font-semibold text-[#082B65] hover:text-[#FF8A00]"
              >
                Lihat Profil Perusahaan
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
