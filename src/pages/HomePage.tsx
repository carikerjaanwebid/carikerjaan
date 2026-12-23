import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Briefcase,
  Building2,
  ChevronRight,
  GraduationCap,
  Laptop,
  MapPin,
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
import { EmptyState } from '../components/common/EmptyState';
import { GoogleLogo } from '../components/common/GoogleLogo';
import { LoadingSkeleton } from '../components/common/LoadingSkeleton';
import { SeoHead } from '../components/common/SeoHead';
import { CompanyCard } from '../components/jobs/CompanyCard';
import { HorizontalJobSection } from '../components/jobs/HorizontalJobSection';
import { SearchBar } from '../components/jobs/SearchBar';
import { doesJobMatchUserCity, useUserLocation } from '../hooks/useUserLocation';
import { useSsrData } from '../ssr/SsrDataContext';

const sectionActionBtnCls =
  'inline-flex items-center justify-center gap-1.5 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 text-xs sm:text-sm font-semibold text-[#082B65] dark:text-slate-100 hover:bg-[#082B65] hover:text-white hover:border-[#082B65] dark:hover:bg-blue-600 dark:hover:border-blue-600 transition-colors whitespace-nowrap shrink-0';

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
    <div className="rounded-xl border border-[#E5EAF1] dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-900/70 px-5 py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="flex items-start gap-3 min-w-0">
        <span className="w-9 h-9 rounded-lg bg-white dark:bg-slate-800 border border-[#E5EAF1] dark:border-slate-700 text-[#082B65] dark:text-[#FF8A00] flex items-center justify-center shrink-0">
          <Icon className="w-4 h-4" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h4 className="text-sm font-bold text-[#182338] dark:text-white">{title}</h4>
          <p className="text-xs sm:text-sm text-[#687386] dark:text-slate-400 mt-0.5 leading-relaxed">
            {description}
          </p>
        </div>
      </div>
      <Link to={actionTo} className={sectionActionBtnCls}>
        <span>{actionLabel}</span>
        <ChevronRight className="w-3.5 h-3.5" />
      </Link>
    </div>
  );
}

export function HomePage() {
  const navigate = useNavigate();
  const ssrData = useSsrData();
  const hasSsrHome = Boolean(ssrData && Array.isArray(ssrData.jobs));

  const [loading, setLoading] = useState(!hasSsrHome);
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
      // Single focused job fetch + categories + counts + verified employers + settings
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

  // Top 6 categories dynamically ordered by active (non-expired) job count
  const topSixCategories = useMemo(() => {
    return [...categories]
      .sort((a, b) => {
        const countDiff = getHomeCategoryCount(b) - getHomeCategoryCount(a);
        if (countDiff !== 0) return countDiff;
        return (a.order ?? 0) - (b.order ?? 0);
      })
      .slice(0, 6);
  }, [categories, categoryCounts]);

  // Deduplicated job pool prioritizing user's detected device location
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

  // Dynamic active counts per popular location from loaded active jobs
  const popularLocationTabs = useMemo(() => {
    return POPULAR_LOCATIONS.map((loc) => ({
      ...loc,
      count: allActiveJobs.filter((j) => doesClientJobMatchLocation(j, loc)).length,
    })).sort((a, b) => {
      if (b.count !== a.count) return b.count - a.count;
      return 0;
    });
  }, [allActiveJobs]);

  // Partition jobs across homepage sections without repeating the same card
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

    // Optional local priority row when device location is granted
    const localPriorityJobs = userCity
      ? takeUnique(
          allActiveJobs.filter((j) => doesJobMatchUserCity(j, userCity)),
          6
        )
      : [];

    // 1. Lowongan Terbaru
    const latestJobs = takeUnique(allActiveJobs, 6);

    // 2. Lowongan Berdasarkan Lokasi Populer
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

    // 3. Lowongan untuk Lulusan SMA/SMK
    const smaJobs = takeUnique(
      allActiveJobs.filter((j) => /sma|smk|smp|sederajat/i.test(j.minEducation || '')),
      6
    );

    // 4. Lowongan Kerja Online, WFH, dan Hybrid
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

    // 5. Rekomendasi Lowongan Lainnya
    const recommendedJobs = takeUnique(allActiveJobs, 8);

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
    <>
      <SeoHead
        title="CariKerjaan.web.id — Portal Lowongan Kerja Terbaru di Indonesia"
        description="Temukan lowongan kerja terbaru dari berbagai perusahaan di seluruh Indonesia. Cari loker SMA/SMK, fresh graduate, kerja online, WFH, hybrid, dan berbagai kategori karir."
        canonicalPath="/beranda"
        structuredData={[organizationLd, webSiteLd]}
      />

      {settings?.announcementBanner && (
        <div className="bg-[#082B65] text-white text-xs sm:text-sm py-2 px-4 text-center">
          <p className="max-w-7xl mx-auto font-medium">{settings.announcementBanner}</p>
        </div>
      )}

      {/* 1. Hero + Pencarian + Filter Lokasi + 6 Kategori Utama (compact) */}
      <section className="bg-white dark:bg-[#0B1220] border-b border-[#E5EAF1] dark:border-slate-800 transition-colors">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8 lg:py-10 text-center">
          <h1 className="font-hero text-[1.6rem] sm:text-4xl lg:text-[2.6rem] font-extrabold text-[#082B65] dark:text-white tracking-[-0.025em] leading-[1.15] max-w-3xl mx-auto">
            Temukan Peluang Kerja, Bangun{' '}
            <span className="text-[#FF8A00]">Masa Depan.</span>
          </h1>
          <p className="mt-1.5 sm:mt-2.5 text-xs sm:text-base font-medium text-[#526077] dark:text-slate-300 leading-relaxed max-w-2xl mx-auto">
            Temukan lowongan kerja terbaru dari berbagai perusahaan di seluruh Indonesia.
          </p>

          <div className="mt-3.5 sm:mt-5 max-w-3xl mx-auto text-left">
            <SearchBar
              onSearch={({ query, province }) => {
                const params = new URLSearchParams();
                if (query) params.set('q', query);
                if (province) params.set('provinsi', province);
                navigate(`/lowongan${params.toString() ? `?${params.toString()}` : ''}`);
              }}
            />

            {/* Quick Location Filter Hint (compact) */}
            <div className="mt-2 flex items-center justify-between gap-2 text-[11px] sm:text-xs text-[#687386] dark:text-slate-400 px-0.5">
              {userCity ? (
                <div className="inline-flex items-center gap-1 min-w-0">
                  <MapPin className="w-3 h-3 text-[#FF8A00] shrink-0" aria-hidden="true" />
                  <span className="truncate">
                    <strong className="text-[#082B65] dark:text-white">{userCity}</strong>
                  </span>
                  {userCitySlug && (
                    <Link
                      to={`/lokasi/${userCitySlug}`}
                      className="font-semibold text-[#082B65] dark:text-blue-400 hover:text-[#FF8A00] underline-offset-2 hover:underline ml-1 whitespace-nowrap"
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
                  className="inline-flex items-center gap-1 text-[#082B65] dark:text-slate-300 hover:text-[#FF8A00] dark:hover:text-[#FF8A00] font-medium transition-colors truncate"
                >
                  <MapPin className="w-3 h-3 text-[#FF8A00] shrink-0" aria-hidden="true" />
                  <span className="truncate">
                    {locLoading ? 'Mendeteksi...' : 'Gunakan lokasi saya'}
                  </span>
                </button>
              )}

              <Link
                to="/lowongan"
                className="font-semibold text-[#082B65] dark:text-blue-400 hover:text-[#FF8A00] transition-colors whitespace-nowrap shrink-0"
              >
                Filter Lengkap →
              </Link>
            </div>
          </div>

          {/* 5. Kategori Pekerjaan — 6 Kapsul Utama Dinamis (ringkas & hemat ruang) */}
          <div className="mt-3 sm:mt-4 max-w-4xl mx-auto">
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5 -mx-4 px-4 sm:mx-0 sm:px-0 sm:flex-wrap sm:justify-center sm:gap-1.5">
              {topSixCategories.map((cat) => {
                const count = getHomeCategoryCount(cat);
                return (
                  <Link
                    key={cat.id}
                    to={`/kategori/${cat.slug}`}
                    className="group inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-[#E5EAF1] dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800/90 text-[11px] sm:text-xs font-medium text-[#182338] dark:text-slate-100 hover:bg-[#082B65] hover:text-white hover:border-[#082B65] dark:hover:bg-[#FF8A00] dark:hover:border-[#FF8A00] dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
                  >
                    <span className="truncate max-w-[135px] sm:max-w-none">{cat.name}</span>
                    {count > 0 && (
                      <span className="text-[10px] sm:text-[11px] text-[#687386] dark:text-slate-400 group-hover:text-white/90 tabular-nums shrink-0">
                        {count}
                      </span>
                    )}
                  </Link>
                );
              })}

              <Link
                to="/kategori"
                className="inline-flex items-center gap-0.5 px-2.5 py-1 rounded-full border border-[#082B65]/25 dark:border-[#FF8A00]/50 bg-white dark:bg-slate-900 text-[11px] sm:text-xs font-semibold text-[#082B65] dark:text-[#FF8A00] hover:bg-[#FFF7ED] hover:border-[#FF8A00] hover:text-[#EA580C] dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
              >
                <span className="sm:hidden">Semua</span>
                <span className="hidden sm:inline">Lihat Semua Kategori</span>
                <ChevronRight className="w-3 h-3" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <InlineAdSlot placement="inline_top" pageKey="home" />

      {loading ? (
        <section className="bg-white dark:bg-[#0B1220] border-b border-[#E5EAF1] dark:border-slate-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-4">
            <h2 className="text-xl sm:text-2xl font-bold text-[#082B65] dark:text-white">
              Lowongan Terbaru
            </h2>
            <LoadingSkeleton variant="jobs" label="Memuat lowongan kerja terbaru..." />
          </div>
        </section>
      ) : allActiveJobs.length === 0 ? (
        <section className="bg-white dark:bg-[#0B1220] border-b border-[#E5EAF1] dark:border-slate-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <EmptyState
              title="Belum Ada Lowongan Tersedia"
              description="Saat ini belum ada lowongan aktif yang diterbitkan. Perusahaan dan UMKM dapat mendaftar untuk mempublikasikan lowongan baru."
              actionLabel="Pasang Lowongan Sekarang"
              actionTo="/daftar"
            />
          </div>
        </section>
      ) : (
        <>
          {/* Optional Prioritas Lokasi Perangkat */}
          {userCity && partitioned.localPriorityJobs.length > 0 && (
            <section className="bg-[#FFF9F2] dark:bg-slate-900/80 border-b border-[#E5EAF1] dark:border-slate-800 transition-colors">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
                <HorizontalJobSection
                  title={`Lowongan di ${userCity}`}
                  subtitle={`Diprioritaskan sesuai lokasi perangkat Anda di ${userCity}.`}
                  jobs={partitioned.localPriorityJobs}
                  actionTo={
                    userCitySlug
                      ? `/lokasi/${userCitySlug}`
                      : `/lowongan?kota=${encodeURIComponent(userCity)}`
                  }
                  actionLabel={`Loker ${userCity}`}
                />
              </div>
            </section>
          )}

          {/* 6. Lowongan Terbaru */}
          <section className="bg-white dark:bg-[#0B1220] border-b border-[#E5EAF1] dark:border-slate-800 transition-colors">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-11">
              <HorizontalJobSection
                title="Lowongan Terbaru"
                subtitle="Peluang kerja aktif terbaru dari perusahaan terpercaya di seluruh Indonesia."
                jobs={partitioned.latestJobs}
                actionTo="/lowongan"
                actionLabel="Semua Lowongan"
              />
            </div>
          </section>

          {/* 7. Lowongan Berdasarkan Lokasi Populer */}
          <section className="bg-[#F8FAFC] dark:bg-slate-900/60 border-b border-[#E5EAF1] dark:border-slate-800 transition-colors">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-11 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                <div>
                  <h2 className="text-lg sm:text-xl font-bold text-[#082B65] dark:text-white leading-snug">
                    Lowongan Berdasarkan Lokasi Populer
                  </h2>
                  <p className="text-xs sm:text-sm text-[#687386] dark:text-slate-400 mt-0.5">
                    Pilih kota atau kabupaten populer untuk melihat lowongan aktif di wilayah tersebut.
                  </p>
                </div>
                <Link
                  to={
                    partitioned.selectedLocEntry
                      ? `/lokasi/${partitioned.selectedLocEntry.slug}`
                      : '/lowongan'
                  }
                  className={sectionActionBtnCls}
                >
                  <span>
                    {partitioned.selectedLocEntry
                      ? `Semua di ${partitioned.selectedLocEntry.displayName}`
                      : 'Semua Lokasi'}
                  </span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 -mx-4 px-4 sm:mx-0 sm:px-0">
                <button
                  type="button"
                  onClick={() => setSelectedPopularLoc('all')}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 ${
                    selectedPopularLoc === 'all'
                      ? 'bg-[#082B65] text-white border-[#082B65] dark:bg-[#FF8A00] dark:border-[#FF8A00]'
                      : 'bg-white dark:bg-slate-800 text-[#182338] dark:text-slate-200 border-[#E5EAF1] dark:border-slate-700 hover:border-[#082B65]'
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
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
                        active
                          ? 'bg-[#082B65] text-white border-[#082B65] dark:bg-[#FF8A00] dark:border-[#FF8A00]'
                          : 'bg-white dark:bg-slate-800 text-[#182338] dark:text-slate-200 border-[#E5EAF1] dark:border-slate-700 hover:border-[#082B65]'
                      }`}
                    >
                      <span>{loc.displayName}</span>
                      {loc.count > 0 && (
                        <span
                          className={`text-[11px] tabular-nums ${
                            active ? 'text-white/90' : 'text-[#687386] dark:text-slate-400'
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
                <HorizontalJobSection jobs={partitioned.popularLocationJobs} />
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

          {/* 8. Lowongan untuk Lulusan SMA/SMK */}
          <section className="bg-white dark:bg-[#0B1220] border-b border-[#E5EAF1] dark:border-slate-800 transition-colors">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-11">
              {partitioned.smaJobs.length > 0 ? (
                <HorizontalJobSection
                  title="Lowongan untuk Lulusan SMA/SMK"
                  subtitle="Peluang kerja terbuka untuk lulusan SMA, SMK, maupun sederajat."
                  jobs={partitioned.smaJobs}
                  actionTo="/lowongan?pendidikan=SMA+%2F+SMK+%2F+Sederajat"
                  actionLabel="Lihat Semua"
                />
              ) : (
                <div className="space-y-4">
                  <h2 className="text-lg sm:text-xl font-bold text-[#082B65] dark:text-white leading-snug">
                    Lowongan untuk Lulusan SMA/SMK
                  </h2>
                  <SectionEmptyBox
                    icon={GraduationCap}
                    title="Belum Ada Lowongan Tambahan untuk Lulusan SMA/SMK"
                    description="Seluruh lowongan SMA/SMK yang tersedia telah ditampilkan di bagian atas atau dapat dicari langsung di halaman pencarian."
                    actionLabel="Cari Loker SMA/SMK"
                    actionTo="/lowongan?pendidikan=SMA+%2F+SMK+%2F+Sederajat"
                  />
                </div>
              )}
            </div>
          </section>

          {/* 9. Lowongan Kerja Online, WFH, dan Hybrid */}
          <section className="bg-[#F8FAFC] dark:bg-slate-900/60 border-b border-[#E5EAF1] dark:border-slate-800 transition-colors">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-11">
              {partitioned.remoteHybridJobs.length > 0 ? (
                <HorizontalJobSection
                  title="Lowongan Kerja Online, WFH, dan Hybrid"
                  subtitle="Peluang kerja jarak jauh, hybrid, part time, dan freelance fleksibel."
                  jobs={partitioned.remoteHybridJobs}
                  actionTo="/lowongan?sistem=WFH"
                  actionLabel="Lihat Semua"
                />
              ) : (
                <div className="space-y-4">
                  <h2 className="text-lg sm:text-xl font-bold text-[#082B65] dark:text-white leading-snug">
                    Lowongan Kerja Online, WFH, dan Hybrid
                  </h2>
                  <SectionEmptyBox
                    icon={Laptop}
                    title="Belum Ada Lowongan WFH atau Hybrid Tambahan"
                    description="Gunakan filter sistem kerja di halaman Lowongan untuk memeriksa peluang kerja jarak jauh, part time, atau freelance terbaru."
                    actionLabel="Filter WFH & Hybrid"
                    actionTo="/lowongan?sistem=WFH"
                  />
                </div>
              )}
            </div>
          </section>

          {/* 10. Rekomendasi Lowongan Lainnya */}
          {partitioned.recommendedJobs.length > 0 && (
            <section className="bg-white dark:bg-[#0B1220] border-b border-[#E5EAF1] dark:border-slate-800 transition-colors">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-11">
                <HorizontalJobSection
                  title="Rekomendasi Lowongan Lainnya"
                  subtitle="Pilihan lowongan aktif lainnya dari berbagai bidang dan wilayah di Indonesia."
                  jobs={partitioned.recommendedJobs}
                  actionTo="/lowongan"
                  actionLabel="Lihat Semua Loker"
                />
              </div>
            </section>
          )}
        </>
      )}

      {/* Informasi Perusahaan Penerbit Lowongan */}
      {companies.length > 0 && (
        <section className="bg-[#F8FAFC] dark:bg-slate-900/60 border-b border-[#E5EAF1] dark:border-slate-800 transition-colors">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-9 sm:py-12">
            <div className="flex items-end justify-between gap-4 mb-5 sm:mb-6">
              <div>
                <h2 className="text-lg sm:text-xl font-bold text-[#082B65] dark:text-white">
                  Perusahaan Penerbit Terverifikasi
                </h2>
                <p className="text-xs sm:text-sm text-[#687386] dark:text-slate-400 mt-0.5">
                  Perusahaan dan instansi resmi yang aktif membuka lowongan melalui CariKerjaan.web.id.
                </p>
              </div>
              <Link to="/perusahaan" className={sectionActionBtnCls}>
                <span>Semua Perusahaan</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {companies.map((company) => (
                <CompanyCard key={company.slug || company.uid} company={company} />
              ))}
            </div>
          </div>
        </section>
      )}

      <InlineAdSlot placement="inline_bottom" pageKey="home" />

      {/* 11. Banner Ajakan bagi Perusahaan & UMKM */}
      <section className="bg-[#082B65] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-9 sm:py-12 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#FF8A00] mb-1.5">
              <Building2 className="w-4 h-4" aria-hidden="true" />
              <span>Untuk Perusahaan & UMKM</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold leading-snug">
              Butuh Karyawan Baru? Pasang Lowongan Anda Sekarang
            </h2>
            <p className="mt-1.5 text-sm text-white/80 leading-relaxed">
              Terbitkan lowongan resmi dengan ID perusahaan CKWI unik, kelola pelamar secara terstruktur, dan jangkau ribuan pencari kerja aktif di seluruh Indonesia.
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <Link
              to="/daftar"
              className="inline-flex items-center gap-2.5 px-5 py-2.5 sm:py-3 rounded-lg bg-[#FF8A00] text-white text-sm font-semibold hover:bg-[#E67C00] transition-colors whitespace-nowrap"
            >
              <span className="w-5 h-5 rounded-full bg-white flex items-center justify-center shrink-0">
                <GoogleLogo className="w-3.5 h-3.5" />
              </span>
              <span>Daftar & Pasang Lowongan</span>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
