import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Box,
  Briefcase,
  Building2,
  CheckCircle2,
  GraduationCap,
  Laptop,
  MapPin,
  MessageCircle,
  Sparkles,
} from 'lucide-react';
import {
  DEFAULT_JOB_CATEGORIES,
  INDONESIAN_LOCATION_ENTRIES,
  POPULAR_LOCATION_SLUGS,
  SITE_CONFIG,
  doesClientJobMatchLocation,
  normalizeCategoryKey,
  type ClientLocationEntry,
} from '../config/site';
import {
  getActiveCategories,
  getCategoryJobCounts,
  getPublicCompanies,
  getPublicJobs,
  getSiteSettings,
} from '../services/firestoreService';
import type {
  CategoryItem,
  EmployerProfile,
  JobPosting,
  SiteSettings,
} from '../types/models';
import { isJobExpired } from '../utils/format';
import { InlineAdSlot } from '../components/common/AdManager';
import { GoogleLogo } from '../components/common/GoogleLogo';
import { LoadingSkeleton } from '../components/common/LoadingSkeleton';
import { SeoHead } from '../components/common/SeoHead';
import { CompanyCard } from '../components/jobs/CompanyCard';
import { JobCard } from '../components/jobs/JobCard';
import { SearchBar } from '../components/jobs/SearchBar';
import { doesJobMatchUserCity, useUserLocation } from '../hooks/useUserLocation';
import { useSsrData } from '../ssr/SsrDataContext';

const sectionActionBtnCls =
  'inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm font-semibold text-[#1D4ED8] dark:text-blue-400 hover:bg-[#1D4ED8] hover:text-white hover:border-[#1D4ED8] dark:hover:bg-[#1D4ED8] dark:hover:text-white transition-colors whitespace-nowrap shrink-0';

const FREQUENT_KEYWORDS = [
  'Fresh Graduate',
  'Part Time',
  'Admin',
  'Akuntansi',
  'Sales',
  'Remote',
];

const POPULAR_LOCATION_PILLS: Array<{ label: string; to: string }> = [
  { label: 'Indramayu', to: '/lokasi/indramayu' },
  { label: 'Cirebon', to: '/lokasi/cirebon' },
  { label: 'Bandung', to: '/lokasi/bandung' },
  { label: 'Bekasi', to: '/lokasi/bekasi' },
  { label: 'Jakarta', to: '/lokasi/jakarta' },
  { label: 'Karawang', to: '/lokasi/karawang' },
  { label: 'Tangerang', to: '/lokasi/tangerang' },
  { label: 'Semarang', to: '/lokasi/semarang' },
  { label: 'Surabaya', to: '/lokasi/surabaya' },
  { label: 'Yogyakarta', to: '/lokasi/yogyakarta' },
  { label: 'Remote', to: '/lowongan?sistem=WFH' },
];

const FALLBACK_CATEGORIES: CategoryItem[] = DEFAULT_JOB_CATEGORIES.map((c, idx) => ({
  id: c.slug,
  name: c.name,
  slug: c.slug,
  iconName: c.iconName,
  subcategories: [...c.subcategories],
  isActive: true,
  order: idx + 1,
  createdAt: '',
  updatedAt: '',
}));

const POPULAR_LOCATIONS: ClientLocationEntry[] = POPULAR_LOCATION_SLUGS.map((locSlug) =>
  INDONESIAN_LOCATION_ENTRIES.find((entry) => entry.slug === locSlug)
)
  .filter((entry): entry is ClientLocationEntry => Boolean(entry))
  .slice(0, 10);

function SectionHeader({
  title,
  subtitle,
  actionTo,
  actionLabel = 'Lihat Semua',
}: {
  title: string;
  subtitle?: string;
  actionTo?: string;
  actionLabel?: string;
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
      <div className="min-w-0">
        <h2 className="text-lg sm:text-xl font-bold text-[#0F172A] dark:text-white tracking-tight leading-snug">
          {title}
        </h2>
        {subtitle && (
          <p className="text-xs sm:text-sm text-[#64748B] dark:text-slate-400 mt-1">
            {subtitle}
          </p>
        )}
      </div>
      {actionTo && (
        <Link to={actionTo} className={sectionActionBtnCls}>
          <span>{actionLabel}</span>
        </Link>
      )}
    </div>
  );
}

function SectionEmptyBox({
  icon: Icon,
  title,
  description,
  actionLabel,
  actionTo,
}: {
  icon: typeof Briefcase;
  title: string;
  description: string;
  actionLabel: string;
  actionTo: string;
}) {
  return (
    <div className="rounded-2xl border border-[#E5E7EB] dark:border-slate-800 bg-white dark:bg-slate-900 px-5 py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="flex items-start gap-3 min-w-0">
        <span className="w-10 h-10 rounded-xl bg-[#EFF6FF] dark:bg-blue-950/60 border border-[#DBEAFE] dark:border-blue-900 text-[#1D4ED8] dark:text-blue-400 flex items-center justify-center shrink-0">
          <Icon className="w-5 h-5" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h4 className="text-sm font-bold text-[#0F172A] dark:text-white">{title}</h4>
          <p className="text-xs sm:text-sm text-[#64748B] dark:text-slate-400 mt-0.5 leading-relaxed">
            {description}
          </p>
        </div>
      </div>
      <Link to={actionTo} className={sectionActionBtnCls}>
        <span>{actionLabel}</span>
      </Link>
    </div>
  );
}

function FriendlyHomeEmptyState() {
  return (
    <div className="bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-800 rounded-2xl p-6 sm:p-10 text-center max-w-3xl mx-auto shadow-[0_8px_30px_-16px_rgba(15,23,42,0.08)]">
      <div className="w-14 h-14 rounded-2xl bg-[#EFF6FF] dark:bg-blue-950/60 border border-[#DBEAFE] dark:border-blue-900 text-[#1D4ED8] dark:text-blue-400 flex items-center justify-center mx-auto mb-4">
        <Briefcase className="w-7 h-7" aria-hidden="true" />
      </div>
      <h2 className="text-xl sm:text-2xl font-bold text-[#0F172A] dark:text-white">
        Belum Ada Lowongan Tersedia
      </h2>
      <p className="mt-2 text-sm sm:text-[15px] text-[#64748B] dark:text-slate-400 max-w-xl mx-auto leading-relaxed">
        Saat ini lowongan terbaru sedang diperbarui. Gabung grup WhatsApp agar langsung mendapat info loker baru, atau terbitkan lowongan resmi untuk perusahaan Anda.
      </p>

      <div className="mt-6 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
        <Link
          to="/daftar"
          className="inline-flex items-center justify-center gap-2 min-h-[46px] px-6 py-2.5 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-sm font-semibold shadow-sm transition-colors"
        >
          <Building2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Pasang Lowongan Sekarang</span>
        </Link>
        <a
          href={SITE_CONFIG.whatsappGroupUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 min-h-[46px] px-6 py-2.5 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-sm font-semibold shadow-sm transition-colors"
        >
          <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Gabung Grup WhatsApp Loker</span>
        </a>
      </div>

      <div className="mt-6 pt-5 border-t border-[#E5E7EB] dark:border-slate-800 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs sm:text-sm text-[#64748B] dark:text-slate-400">
        <Link
          to="/caricv"
          className="inline-flex items-center justify-center px-3.5 py-1.5 rounded-lg border border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-[#1D4ED8] dark:text-blue-400 hover:bg-[#EFF6FF] dark:hover:bg-slate-700 transition-colors"
        >
          Buat CV di CariCV
        </Link>
        <Link
          to="/cariai"
          className="font-semibold text-[#1D4ED8] dark:text-blue-400 hover:underline inline-flex items-center gap-1"
        >
          <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Tanya CariAI</span>
        </Link>
        <Link
          to="/kategori"
          className="font-semibold text-[#475569] dark:text-slate-300 hover:text-[#1D4ED8] hover:underline"
        >
          Jelajahi Semua Kategori
        </Link>
      </div>
    </div>
  );
}

export function HomePage() {
  const navigate = useNavigate();
  const ssrData = useSsrData();
  const hasSsrHome = Boolean(ssrData && Array.isArray(ssrData.jobs));
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const [loading, setLoading] = useState(!hasSsrHome);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchProvince, setSearchProvince] = useState('');
  const [jobs, setJobs] = useState<JobPosting[]>(() =>
    (ssrData?.jobs || []).filter((j) => !isJobExpired(j.deadline))
  );
  const [companies, setCompanies] = useState<EmployerProfile[]>(() => ssrData?.companies || []);
  const [categories, setCategories] = useState<CategoryItem[]>(() =>
    ssrData?.categories && ssrData.categories.length > 0 ? ssrData.categories : FALLBACK_CATEGORIES
  );
  const [categoryCounts, setCategoryCounts] = useState<Record<string, number>>(
    () => ssrData?.categoryCounts || {}
  );
  const [settings, setSettings] = useState<SiteSettings | null>(() => ssrData?.siteSettings ?? null);
  const { city: userCity, slug: userCitySlug, detectLocation, loading: locLoading } = useUserLocation();
  const [cityPriorityJobs, setCityPriorityJobs] = useState<JobPosting[]>([]);
  const [selectedPopularLoc, setSelectedPopularLoc] = useState<string>('all');

  useEffect(() => {
    let active = true;
    async function loadHomeData() {
      const results = await Promise.allSettled([
        getPublicJobs({ pageSize: 48 }),
        getPublicCompanies({ verifiedOnly: true, pageLimit: 6 }),
        getActiveCategories(),
        getSiteSettings(),
        getCategoryJobCounts(),
      ]);
      if (!active) return;
      if (results[0].status === 'fulfilled') {
        setJobs(results[0].value.jobs.filter((j) => !isJobExpired(j.deadline)));
      }
      if (results[1].status === 'fulfilled') {
        setCompanies(results[1].value);
      }
      if (results[2].status === 'fulfilled' && results[2].value.length > 0) {
        setCategories(results[2].value);
      }
      if (results[3].status === 'fulfilled') {
        setSettings(results[3].value);
      }
      if (results[4].status === 'fulfilled') {
        setCategoryCounts(results[4].value.counts);
      }
      setLoading(false);
    }
    loadHomeData();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!userCity) {
      setCityPriorityJobs([]);
      return;
    }
    let active = true;
    getPublicJobs({ pageSize: 12, filters: { city: userCity } })
      .then((res) => {
        if (active) setCityPriorityJobs(res.jobs.filter((j) => !isJobExpired(j.deadline)));
      })
      .catch(() => {
        if (active) setCityPriorityJobs([]);
      });
    return () => {
      active = false;
    };
  }, [userCity]);

  const getHomeCategoryCount = (cat: CategoryItem) => {
    const normKey = normalizeCategoryKey(cat.name);
    return (
      categoryCounts[normKey] ??
      categoryCounts[cat.slug.toLowerCase()] ??
      categoryCounts[cat.name.toLowerCase()] ??
      0
    );
  };

  const topSixCategories = useMemo(() => {
    return [...categories]
      .sort((a, b) => {
        const countDiff = getHomeCategoryCount(b) - getHomeCategoryCount(a);
        if (countDiff !== 0) return countDiff;
        return (a.order ?? 0) - (b.order ?? 0);
      })
      .slice(0, 6);
  }, [categories, categoryCounts]);

  const allActiveJobs = useMemo(() => {
    const seen = new Set<string>();
    const combined: JobPosting[] = [];
    for (const j of cityPriorityJobs) {
      if (!isJobExpired(j.deadline) && !seen.has(j.id)) {
        seen.add(j.id);
        combined.push(j);
      }
    }
    for (const j of jobs) {
      if (!isJobExpired(j.deadline) && !seen.has(j.id)) {
        seen.add(j.id);
        combined.push(j);
      }
    }
    return combined;
  }, [jobs, cityPriorityJobs]);

  const popularLocationTabs = useMemo(() => {
    return POPULAR_LOCATIONS.map((loc) => ({
      ...loc,
      count: allActiveJobs.filter((j) => doesClientJobMatchLocation(j, loc)).length,
    })).sort((a, b) => {
      if (b.count !== a.count) return b.count - a.count;
      return 0;
    });
  }, [allActiveJobs]);

  const partitioned = useMemo(() => {
    const usedIds = new Set<string>();
    const takeUnique = (candidates: JobPosting[], max: number) => {
      const out: JobPosting[] = [];
      for (const job of candidates) {
        if (usedIds.has(job.id)) continue;
        usedIds.add(job.id);
        out.push(job);
        if (out.length >= max) break;
      }
      return out;
    };

    const localPriorityJobs = userCity
      ? takeUnique(
          allActiveJobs.filter((j) => doesJobMatchUserCity(j, userCity)),
          6
        )
      : [];

    const latestJobs = takeUnique(allActiveJobs, 6);

    const selectedLocEntry =
      selectedPopularLoc === 'all'
        ? null
        : POPULAR_LOCATIONS.find((l) => l.slug === selectedPopularLoc) || null;

    const locationSectionCandidates = selectedLocEntry
      ? allActiveJobs.filter((j) => doesClientJobMatchLocation(j, selectedLocEntry))
      : allActiveJobs.filter((j) =>
          POPULAR_LOCATIONS.some((loc) => doesClientJobMatchLocation(j, loc))
        );

    const popularLocationJobs = selectedLocEntry
      ? locationSectionCandidates.slice(0, 6)
      : takeUnique(locationSectionCandidates, 6);

    if (selectedLocEntry) {
      for (const j of popularLocationJobs) usedIds.add(j.id);
    }

    const smaJobs = takeUnique(
      allActiveJobs.filter((j) => /sma|smk|smp|sederajat/i.test(j.minEducation || '')),
      6
    );

    const remoteHybridJobs = takeUnique(
      allActiveJobs.filter(
        (j) =>
          j.workSystem === 'WFH' ||
          j.workSystem === 'Hybrid' ||
          j.jobType === 'Freelance' ||
          j.jobType === 'Part Time'
      ),
      6
    );

    const recommendedJobs = takeUnique(allActiveJobs, 9);

    return {
      localPriorityJobs,
      latestJobs,
      popularLocationJobs,
      smaJobs,
      remoteHybridJobs,
      recommendedJobs,
      selectedLocEntry,
    };
  }, [allActiveJobs, userCity, selectedPopularLoc]);

  const handleKeywordChipClick = (keyword: string) => {
    setSearchQuery(keyword);
    searchInputRef.current?.focus();
  };

  const organizationLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: SITE_CONFIG.name,
    url: SITE_CONFIG.domain,
    logo: `${SITE_CONFIG.domain}/favicon-192x192.png`,
    email: SITE_CONFIG.email,
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Indramayu',
      addressRegion: 'Jawa Barat',
      addressCountry: 'ID',
    },
  };

  const webSiteLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_CONFIG.name,
    url: SITE_CONFIG.domain,
    inLanguage: 'id-ID',
    potentialAction: {
      '@type': 'SearchAction',
      target: `${SITE_CONFIG.domain}/lowongan?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  };

  return (
    <div className="bg-[#F8FAFC] dark:bg-[#0B1220] transition-colors">
      <SeoHead
        title="CariKerjaan.web.id — Portal Lowongan Kerja Terbaru di Indonesia"
        description="Temukan lowongan kerja terbaru dari berbagai perusahaan di seluruh Indonesia. Cari loker SMA/SMK, fresh graduate, kerja online, WFH, hybrid, dan berbagai kategori karir."
        canonicalPath="/beranda"
        structuredData={[organizationLd, webSiteLd]}
      />

      {settings?.announcementBanner && (
        <div className="bg-[#1D4ED8] text-white text-xs sm:text-sm py-2.5 px-4 text-center">
          <p className="max-w-7xl mx-auto font-medium">{settings.announcementBanner}</p>
        </div>
      )}

      {/* 1. Hero Section & Kotak Pencarian Terpadu */}
      <section className="bg-white dark:bg-[#0F172A] border-b border-[#E5E7EB] dark:border-slate-800 transition-colors">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-14 text-center">
          <h1 className="text-[1.75rem] sm:text-4xl lg:text-[2.75rem] font-extrabold text-[#0F172A] dark:text-white tracking-[-0.025em] leading-[1.15] max-w-3xl mx-auto">
            Temukan Peluang Kerja, Bangun{' '}
            <span className="text-[#1D4ED8] dark:text-blue-400">Masa Depan</span>
          </h1>
          <p className="mt-2.5 sm:mt-3.5 text-sm sm:text-base text-[#64748B] dark:text-slate-300 leading-relaxed max-w-2xl mx-auto">
            Temukan lowongan kerja terbaru dari berbagai perusahaan dan UMKM terverifikasi di seluruh Indonesia.
          </p>

          <div className="mt-6 sm:mt-8 max-w-3xl mx-auto text-left">
            <SearchBar
              query={searchQuery}
              province={searchProvince}
              onQueryChange={setSearchQuery}
              onProvinceChange={setSearchProvince}
              inputRef={searchInputRef}
              onSearch={({ query, province }) => {
                const params = new URLSearchParams();
                if (query) params.set('q', query);
                if (province) params.set('provinsi', province);
                navigate(`/lowongan${params.toString() ? `?${params.toString()}` : ''}`);
              }}
            />

            {/* Tombol Gunakan Lokasi Saya & Filter Lengkap */}
            <div className="mt-3 flex items-center justify-between gap-3 text-xs text-[#64748B] dark:text-slate-400 px-1">
              {userCity ? (
                <div className="inline-flex items-center gap-1.5 min-w-0">
                  <MapPin className="w-3.5 h-3.5 text-[#1D4ED8] dark:text-blue-400 shrink-0" aria-hidden="true" />
                  <span className="truncate">
                    Lokasi: <strong className="text-[#0F172A] dark:text-white">{userCity}</strong>
                  </span>
                  {userCitySlug && (
                    <Link
                      to={`/lokasi/${userCitySlug}`}
                      className="font-semibold text-[#1D4ED8] dark:text-blue-400 hover:underline ml-1 whitespace-nowrap"
                    >
                      Lihat loker
                    </Link>
                  )}
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => void detectLocation()}
                  disabled={locLoading}
                  className="inline-flex items-center gap-1.5 text-[#334155] dark:text-slate-300 hover:text-[#1D4ED8] dark:hover:text-blue-400 font-semibold transition-colors truncate"
                >
                  <MapPin className="w-3.5 h-3.5 text-[#1D4ED8] dark:text-blue-400 shrink-0" aria-hidden="true" />
                  <span className="truncate">
                    {locLoading ? 'Mendeteksi lokasi...' : 'Gunakan lokasi saya'}
                  </span>
                </button>
              )}

              <Link
                to="/lowongan"
                className="inline-flex items-center justify-center px-3 py-1.5 rounded-lg border border-[#E5E7EB] dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 hover:border-[#1D4ED8] hover:text-[#1D4ED8] dark:hover:text-blue-400 font-semibold text-[#334155] dark:text-slate-200 transition-colors whitespace-nowrap shrink-0"
              >
                Filter Lengkap
              </Link>
            </div>

            {/* Baris Chip: Paling sering dicari */}
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              <span className="text-xs font-medium text-[#64748B] dark:text-slate-400">
                Paling sering dicari:
              </span>
              {FREQUENT_KEYWORDS.map((keyword) => {
                const isSelected = searchQuery.trim().toLowerCase() === keyword.toLowerCase();
                return (
                  <button
                    key={keyword}
                    type="button"
                    onClick={() => handleKeywordChipClick(keyword)}
                    className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors whitespace-nowrap ${
                      isSelected
                        ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                        : 'bg-[#F8FAFC] dark:bg-slate-800 text-[#334155] dark:text-slate-200 border-[#E5E7EB] dark:border-slate-700 hover:border-[#1D4ED8] hover:text-[#1D4ED8] dark:hover:text-blue-400'
                    }`}
                  >
                    {keyword}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 2. Baris Tab Kategori Horizontal */}
      <section className="bg-white dark:bg-[#0B1220] border-b border-[#E5E7EB] dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
            {topSixCategories.map((cat) => {
              const count = getHomeCategoryCount(cat);
              return (
                <Link
                  key={cat.id}
                  to={`/kategori/${cat.slug}`}
                  className="group inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#E5E7EB] dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800/80 text-xs sm:text-[13px] font-medium text-[#334155] dark:text-slate-100 hover:bg-[#1D4ED8] hover:text-white hover:border-[#1D4ED8] dark:hover:bg-[#1D4ED8] dark:hover:border-[#1D4ED8] transition-colors whitespace-nowrap shrink-0"
                >
                  <span>{cat.name}</span>
                  {count > 0 && (
                    <span className="text-[11px] text-[#64748B] dark:text-slate-400 group-hover:text-white/90 tabular-nums">
                      ({count})
                    </span>
                  )}
                </Link>
              );
            })}

            <Link
              to="/kategori"
              className="inline-flex items-center justify-center px-3.5 py-2 rounded-full border border-[#1D4ED8]/30 dark:border-blue-500/40 bg-[#EFF6FF] dark:bg-blue-950/40 text-xs sm:text-[13px] font-semibold text-[#1D4ED8] dark:text-blue-400 hover:bg-[#1D4ED8] hover:text-white hover:border-[#1D4ED8] transition-colors whitespace-nowrap shrink-0"
            >
              <span>Lihat Semua Kategori</span>
            </Link>
          </div>
        </div>
      </section>

      <InlineAdSlot placement="inline_top" pageKey="home" />

      {/* 3. Grid Kartu Lowongan (Inti Gaya Loker.id) */}
      {loading ? (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-4">
          <SectionHeader title="Lowongan Terbaru" />
          <LoadingSkeleton variant="jobs" label="Memuat lowongan kerja terbaru..." />
        </section>
      ) : allActiveJobs.length === 0 ? (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          <FriendlyHomeEmptyState />
        </section>
      ) : (
        <>
          {userCity && partitioned.localPriorityJobs.length > 0 && (
            <section className="border-b border-[#E5E7EB] dark:border-slate-800 bg-[#EFF6FF]/60 dark:bg-slate-900/70">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-5">
                <SectionHeader
                  title={`Lowongan di ${userCity}`}
                  subtitle={`Diprioritaskan sesuai lokasi perangkat Anda di ${userCity}.`}
                  actionTo={
                    userCitySlug
                      ? `/lokasi/${userCitySlug}`
                      : `/lowongan?kota=${encodeURIComponent(userCity)}`
                  }
                  actionLabel={`Loker ${userCity}`}
                />
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
                  {partitioned.localPriorityJobs.map((job) => (
                    <JobCard key={job.id} job={job} layout="grid" />
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* Lowongan Terbaru */}
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-9 sm:py-12 space-y-5">
            <SectionHeader
              title="Lowongan Terbaru"
              subtitle="Peluang kerja aktif terbaru dari perusahaan terpercaya di seluruh Indonesia."
              actionTo="/lowongan"
              actionLabel="Semua Lowongan"
            />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
              {partitioned.latestJobs.map((job) => (
                <JobCard key={job.id} job={job} layout="grid" />
              ))}
            </div>
          </section>

          {/* Lowongan Berdasarkan Lokasi Populer (Tab Interaktif) */}
          <section className="border-y border-[#E5E7EB] dark:border-slate-800 bg-white dark:bg-[#0F172A]/60">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-9 sm:py-12 space-y-5">
              <SectionHeader
                title="Lowongan Berdasarkan Lokasi Populer"
                subtitle="Pilih kota atau kabupaten populer untuk melihat lowongan aktif di wilayah tersebut."
                actionTo={
                  partitioned.selectedLocEntry
                    ? `/lokasi/${partitioned.selectedLocEntry.slug}`
                    : '/lowongan'
                }
                actionLabel={
                  partitioned.selectedLocEntry
                    ? `Semua di ${partitioned.selectedLocEntry.displayName}`
                    : 'Semua Lokasi'
                }
              />

              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 -mx-4 px-4 sm:mx-0 sm:px-0">
                <button
                  type="button"
                  onClick={() => setSelectedPopularLoc('all')}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 ${
                    selectedPopularLoc === 'all'
                      ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                      : 'bg-[#F8FAFC] dark:bg-slate-800 text-[#334155] dark:text-slate-200 border-[#E5E7EB] dark:border-slate-700 hover:border-[#1D4ED8] hover:text-[#1D4ED8]'
                  }`}
                >
                  Semua Populer
                </button>
                {popularLocationTabs.map((loc) => {
                  const active = selectedPopularLoc === loc.slug;
                  return (
                    <button
                      key={loc.slug}
                      type="button"
                      onClick={() => setSelectedPopularLoc(loc.slug)}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
                        active
                          ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                          : 'bg-[#F8FAFC] dark:bg-slate-800 text-[#334155] dark:text-slate-200 border-[#E5E7EB] dark:border-slate-700 hover:border-[#1D4ED8] hover:text-[#1D4ED8]'
                      }`}
                    >
                      <span>{loc.displayName}</span>
                      {loc.count > 0 && (
                        <span
                          className={`text-[11px] tabular-nums ${
                            active ? 'text-white/90' : 'text-[#64748B] dark:text-slate-400'
                          }`}
                        >
                          {loc.count}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {partitioned.popularLocationJobs.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
                  {partitioned.popularLocationJobs.map((job) => (
                    <JobCard key={job.id} job={job} layout="grid" />
                  ))}
                </div>
              ) : (
                <SectionEmptyBox
                  icon={MapPin}
                  title={
                    partitioned.selectedLocEntry
                      ? `Belum Ada Lowongan Baru di ${partitioned.selectedLocEntry.displayName}`
                      : 'Belum Ada Lowongan Lainnya di Lokasi Populer'
                  }
                  description="Coba pilih kota populer lain atau telusuri seluruh daftar lowongan kerja aktif."
                  actionLabel={
                    partitioned.selectedLocEntry
                      ? `Cek Halaman ${partitioned.selectedLocEntry.displayName}`
                      : 'Jelajahi Semua'
                  }
                  actionTo={
                    partitioned.selectedLocEntry
                      ? `/lokasi/${partitioned.selectedLocEntry.slug}`
                      : '/lowongan'
                  }
                />
              )}
            </div>
          </section>

          {/* Lowongan untuk Lulusan SMA/SMK */}
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-9 sm:py-12 space-y-5">
            <SectionHeader
              title="Lowongan untuk Lulusan SMA/SMK"
              subtitle="Peluang kerja terbuka untuk lulusan SMA, SMK, maupun sederajat."
              actionTo="/lowongan?pendidikan=SMA+%2F+SMK+%2F+Sederajat"
              actionLabel="Lihat Semua"
            />
            {partitioned.smaJobs.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
                {partitioned.smaJobs.map((job) => (
                  <JobCard key={job.id} job={job} layout="grid" />
                ))}
              </div>
            ) : (
              <SectionEmptyBox
                icon={GraduationCap}
                title="Belum Ada Lowongan Tambahan untuk Lulusan SMA/SMK"
                description="Seluruh lowongan SMA/SMK yang tersedia telah ditampilkan di bagian atas atau dapat dicari langsung di halaman pencarian."
                actionLabel="Cari Loker SMA/SMK"
                actionTo="/lowongan?pendidikan=SMA+%2F+SMK+%2F+Sederajat"
              />
            )}
          </section>

          {/* Lowongan Kerja Online, WFH, dan Hybrid */}
          <section className="border-y border-[#E5E7EB] dark:border-slate-800 bg-white dark:bg-[#0F172A]/60">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-9 sm:py-12 space-y-5">
              <SectionHeader
                title="Lowongan Kerja Online, WFH, dan Hybrid"
                subtitle="Peluang kerja jarak jauh, hybrid, part time, dan freelance fleksibel."
                actionTo="/lowongan?sistem=WFH"
                actionLabel="Lihat Semua"
              />
              {partitioned.remoteHybridJobs.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
                  {partitioned.remoteHybridJobs.map((job) => (
                    <JobCard key={job.id} job={job} layout="grid" />
                  ))}
                </div>
              ) : (
                <SectionEmptyBox
                  icon={Laptop}
                  title="Belum Ada Lowongan WFH atau Hybrid Tambahan"
                  description="Gunakan filter sistem kerja di halaman Lowongan untuk memeriksa peluang kerja jarak jauh, part time, atau freelance terbaru."
                  actionLabel="Filter WFH & Hybrid"
                  actionTo="/lowongan?sistem=WFH"
                />
              )}
            </div>
          </section>

          {/* Rekomendasi Lowongan Lainnya */}
          {partitioned.recommendedJobs.length > 0 && (
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-9 sm:py-12 space-y-5">
              <SectionHeader
                title="Rekomendasi Lowongan Lainnya"
                subtitle="Pilihan lowongan aktif lainnya dari berbagai bidang dan wilayah di Indonesia."
                actionTo="/lowongan"
                actionLabel="Lihat Semua Loker"
              />
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
                {partitioned.recommendedJobs.map((job) => (
                  <JobCard key={job.id} job={job} layout="grid" />
                ))}
              </div>
            </section>
          )}
        </>
      )}

      {/* 4. Blok Grid Kapsul Lokasi Populer */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <div className="bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-800 rounded-2xl p-5 sm:p-7 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-[#0F172A] dark:text-white">
                Lokasi Populer
              </h2>
              <p className="text-xs sm:text-sm text-[#64748B] dark:text-slate-400 mt-0.5">
                Telusuri lowongan kerja aktif berdasarkan kota dan sistem kerja favorit.
              </p>
            </div>
            <Link
              to="/lowongan"
              className={sectionActionBtnCls}
            >
              Semua Lokasi
            </Link>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
            {POPULAR_LOCATION_PILLS.map((loc) => (
              <Link
                key={loc.label}
                to={loc.to}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#E5E7EB] dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 text-xs sm:text-sm font-medium text-[#334155] dark:text-slate-100 hover:border-[#1D4ED8] hover:bg-[#EFF6FF] hover:text-[#1D4ED8] dark:hover:bg-blue-950/50 dark:hover:text-blue-300 transition-colors"
              >
                {loc.label === 'Remote' ? (
                  <Laptop className="w-3.5 h-3.5 text-[#059669] shrink-0" aria-hidden="true" />
                ) : (
                  <MapPin className="w-3.5 h-3.5 text-[#1D4ED8] dark:text-blue-400 shrink-0" aria-hidden="true" />
                )}
                <span>{loc.label}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Perusahaan Penerbit Terverifikasi */}
      {companies.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-11 space-y-5">
          <SectionHeader
            title="Perusahaan Penerbit Terverifikasi"
            subtitle="Perusahaan dan instansi resmi yang aktif membuka lowongan melalui CariKerjaan.web.id."
            actionTo="/perusahaan"
            actionLabel="Semua Perusahaan"
          />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {companies.map((company) => (
              <CompanyCard key={company.slug || company.uid} company={company} />
            ))}
          </div>
        </section>
      )}

      <InlineAdSlot placement="inline_bottom" pageKey="home" />

      {/* 5. Banner Untuk Perusahaan & UMKM (ID perusahaan CKWI) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-16 sm:pb-20">
        <div className="rounded-2xl bg-[#0F172A] text-white p-6 sm:p-10 lg:p-11 border border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-7">
          <div className="max-w-2xl space-y-3.5">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-blue-300">
              <Building2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Untuk Perusahaan & UMKM</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold leading-tight tracking-tight">
              Butuh Karyawan Baru? Pasang Lowongan Anda Sekarang
            </h2>
            <p className="text-sm sm:text-[15px] text-slate-300 leading-relaxed">
              Terbitkan lowongan resmi dengan ID perusahaan CKWI unik dan jangkau pencari kerja aktif di seluruh Indonesia.
            </p>
            <ul className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1 text-xs sm:text-sm text-slate-200">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0" aria-hidden="true" />
                <span>ID perusahaan CKWI unik</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0" aria-hidden="true" />
                <span>Kelola pelamar rapi</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0" aria-hidden="true" />
                <span>Jangkauan nasional</span>
              </li>
            </ul>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
            <Link
              to="/daftar"
              className="inline-flex items-center justify-center gap-2.5 min-h-[46px] px-6 py-2.5 rounded-xl bg-white text-[#0F172A] hover:bg-slate-100 text-sm font-bold transition-colors whitespace-nowrap"
            >
              <GoogleLogo className="w-4 h-4 shrink-0" />
              <span>Daftar & Pasang Lowongan</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Tombol Mengambang Bulat: Lorong Loker 3D (Pojok Kanan Bawah) */}
      <Link
        to="/lorong-3d"
        aria-label="Masuk Lorong Loker 3D"
        title="Masuk Lorong Loker 3D"
        className="group fixed bottom-5 right-5 sm:bottom-6 sm:right-6 z-40 inline-flex items-center justify-center w-14 h-14 rounded-full bg-[#1D4ED8] hover:bg-[#1E40AF] text-white border-2 border-white dark:border-slate-800 shadow-[0_8px_24px_-4px_rgba(15,23,42,0.35)] transition-transform active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
      >
        <span className="flex flex-col items-center justify-center leading-none gap-0.5">
          <Box className="w-5 h-5" aria-hidden="true" />
          <span className="text-[10px] font-extrabold tracking-tight">3D</span>
        </span>
        <span
          aria-hidden="true"
          className="pointer-events-none hidden sm:block absolute right-16 whitespace-nowrap px-3 py-1.5 rounded-lg bg-[#0F172A] text-white text-xs font-semibold shadow-md opacity-0 translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all"
        >
          Lorong Loker 3D
        </span>
      </Link>
    </div>
  );
}
