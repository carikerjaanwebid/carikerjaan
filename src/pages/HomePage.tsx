import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Building2,
  ChevronDown,
  ChevronRight,
  MapPin,
  Megaphone,
  Newspaper,
  Search,
  Send,
  ShieldCheck,
  UserCheck,
  X,
} from 'lucide-react';
import {
  DEFAULT_JOB_CATEGORIES,
  INDONESIAN_LOCATION_ENTRIES,
  POPULAR_LOCATION_SLUGS,
  SITE_CONFIG,
  normalizeCategoryKey,
  type ClientLocationEntry,
} from '../config/site';
import {
  getActiveCategories,
  getCategoryJobCounts,
  getPublishedAnnouncements,
  getPublishedArticles,
  getPublishedNews,
  getPublicCompanies,
  getPublicJobs,
  getSiteSettings,
} from '../services/firestoreService';
import type {
  AnnouncementItem,
  ArticleItem,
  CategoryItem,
  EmployerProfile,
  JobPosting,
  NewsItem,
  SiteSettings,
} from '../types/models';
import { formatIndonesianDate } from '../utils/format';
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
  'inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 text-xs sm:text-sm font-semibold text-[#082B65] dark:text-slate-100 hover:bg-[#082B65] hover:text-white hover:border-[#082B65] dark:hover:bg-blue-600 dark:hover:border-blue-600 transition-colors whitespace-nowrap shrink-0';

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

export function HomePage() {
  const navigate = useNavigate();
  const ssrData = useSsrData();
  const hasSsrHome = Boolean(ssrData && Array.isArray(ssrData.jobs));

  const [loading, setLoading] = useState(!hasSsrHome);
  const [jobs, setJobs] = useState<JobPosting[]>(() => ssrData?.jobs || []);
  const [companies, setCompanies] = useState<EmployerProfile[]>(() => ssrData?.companies || []);
  const [categories, setCategories] = useState<CategoryItem[]>(() =>
    ssrData?.categories && ssrData.categories.length > 0 ? ssrData.categories : FALLBACK_CATEGORIES
  );
  const [categoryCounts, setCategoryCounts] = useState<Record<string, number>>(
    () => ssrData?.categoryCounts || {}
  );
  const [categorySearch, setCategorySearch] = useState('');
  const [showAllCategories, setShowAllCategories] = useState(false);
  const [articles, setArticles] = useState<ArticleItem[]>(() => ssrData?.articles || []);
  const [newsList, setNewsList] = useState<NewsItem[]>(() => ssrData?.newsList || []);
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>(
    () => ssrData?.announcements || []
  );
  const [settings, setSettings] = useState<SiteSettings | null>(() => ssrData?.siteSettings ?? null);
  const { city: userCity, slug: userCitySlug } = useUserLocation();
  const [cityPriorityJobs, setCityPriorityJobs] = useState<JobPosting[]>([]);

  useEffect(() => {
    let active = true;
    async function loadHomeData() {
      const results = await Promise.allSettled([
        getPublicJobs({ pageSize: 36 }),
        getPublicCompanies({ verifiedOnly: true, pageLimit: 6 }),
        getActiveCategories(),
        getPublishedArticles(3),
        getPublishedAnnouncements(3),
        getSiteSettings(),
        getPublishedNews(4),
        getCategoryJobCounts(),
      ]);
      if (!active) return;
      if (results[0].status === 'fulfilled') setJobs(results[0].value.jobs);
      if (results[1].status === 'fulfilled') setCompanies(results[1].value);
      if (results[2].status === 'fulfilled' && results[2].value.length > 0) {
        setCategories(results[2].value);
      }
      if (results[3].status === 'fulfilled') setArticles(results[3].value);
      if (results[4].status === 'fulfilled') setAnnouncements(results[4].value);
      if (results[5].status === 'fulfilled') setSettings(results[5].value);
      if (results[6].status === 'fulfilled') setNewsList(results[6].value);
      if (results[7].status === 'fulfilled') setCategoryCounts(results[7].value.counts);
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
        if (active) setCityPriorityJobs(res.jobs);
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

  const sortedHomeCategories = useMemo(() => {
    return [...categories].sort((a, b) => {
      const countDiff = getHomeCategoryCount(b) - getHomeCategoryCount(a);
      if (countDiff !== 0) return countDiff;
      return (a.order ?? 0) - (b.order ?? 0);
    });
  }, [categories, categoryCounts]);

  const filteredHomeCategories = useMemo(() => {
    const q = categorySearch.trim().toLowerCase();
    if (!q) return sortedHomeCategories;
    return sortedHomeCategories.filter((cat) => {
      if (cat.name.toLowerCase().includes(q) || cat.slug.toLowerCase().includes(q)) {
        return true;
      }
      return (cat.subcategories || []).some((sub) => sub.toLowerCase().includes(q));
    });
  }, [sortedHomeCategories, categorySearch]);

  const isSearchingCategories = categorySearch.trim().length > 0;
  const visibleHomeCategories =
    isSearchingCategories || showAllCategories
      ? filteredHomeCategories
      : filteredHomeCategories.slice(0, 8);

  const prioritizedJobs = useMemo(() => {
    if (!userCity || jobs.length === 0) return jobs;
    const matchedIds = new Set<string>();
    const localFromExtra = cityPriorityJobs.filter((j) => {
      if (matchedIds.has(j.id)) return false;
      matchedIds.add(j.id);
      return true;
    });
    const localFromMain = jobs.filter((j) => {
      if (!doesJobMatchUserCity(j, userCity) || matchedIds.has(j.id)) return false;
      matchedIds.add(j.id);
      return true;
    });
    const others = jobs.filter((j) => !matchedIds.has(j.id));
    return [...localFromExtra, ...localFromMain, ...others];
  }, [jobs, cityPriorityJobs, userCity]);

  const localPriorityList = useMemo(() => {
    if (!userCity) return [];
    const seen = new Set<string>();
    const result: JobPosting[] = [];
    for (const j of cityPriorityJobs) {
      if (!seen.has(j.id)) {
        seen.add(j.id);
        result.push(j);
      }
    }
    for (const j of jobs) {
      if (!seen.has(j.id) && doesJobMatchUserCity(j, userCity)) {
        seen.add(j.id);
        result.push(j);
      }
    }
    return result.slice(0, 8);
  }, [jobs, cityPriorityJobs, userCity]);

  const jobSections = useMemo(() => {
    if (prioritizedJobs.length === 0) return [];

    const flexibleJobs = prioritizedJobs
      .filter(
        (j) =>
          j.workSystem === 'WFH' ||
          j.workSystem === 'Hybrid' ||
          j.jobType === 'Freelance' ||
          j.jobType === 'Part Time'
      )
      .slice(0, 8);

    const entryLevelJobs = prioritizedJobs
      .filter((j) => /sma|smk|smp/i.test(j.minEducation))
      .slice(0, 8);

    const hasThematicRows = flexibleJobs.length > 0 || entryLevelJobs.length > 0;
    const primaryCount =
      prioritizedJobs.length > 6
        ? 6
        : !hasThematicRows && prioritizedJobs.length >= 4
          ? Math.ceil(prioritizedJobs.length / 2)
          : prioritizedJobs.length;

    const sections: Array<{
      id: string;
      title: string;
      subtitle: string;
      items: JobPosting[];
      actionTo: string;
      actionLabel: string;
    }> = [];

    if (userCity && localPriorityList.length > 0) {
      sections.push({
        id: 'local-priority',
        title: `Lowongan di ${userCity}`,
        subtitle: `Prioritas loker sesuai lokasi perangkat Anda di ${userCity}.`,
        items: localPriorityList,
        actionTo: userCitySlug ? `/lokasi/${userCitySlug}` : `/lowongan?kota=${encodeURIComponent(userCity)}`,
        actionLabel: `Semua Loker ${userCity}`,
      });
    }

    sections.push({
      id: 'latest',
      title: 'Lowongan Terbaru',
      subtitle: 'Lowongan aktif terbaru yang telah melalui proses moderasi.',
      items: prioritizedJobs.slice(0, primaryCount),
      actionTo: '/lowongan',
      actionLabel: 'Semua Lowongan',
    });

    if (flexibleJobs.length > 0) {
      sections.push({
        id: 'flexible',
        title: 'Kerja Online, WFH & Fleksibel',
        subtitle: 'Peluang kerja remote, hybrid, part time, dan freelance.',
        items: flexibleJobs,
        actionTo: '/lowongan',
        actionLabel: 'Lihat Semua',
      });
    }

    if (entryLevelJobs.length > 0) {
      sections.push({
        id: 'entry-level',
        title: 'Lulusan SMA/SMK & Umum',
        subtitle: 'Lowongan kerja terbuka untuk lulusan SMA, SMK, maupun sederajat.',
        items: entryLevelJobs,
        actionTo: '/lowongan',
        actionLabel: 'Lihat Semua',
      });
    }

    const remainingJobs = prioritizedJobs.slice(primaryCount, primaryCount + 10);
    if (remainingJobs.length > 0) {
      sections.push({
        id: 'more-jobs',
        title: 'Peluang Karir Lainnya',
        subtitle: 'Pilihan lowongan kerja aktif lainnya dari berbagai bidang dan kota.',
        items: remainingJobs,
        actionTo: '/lowongan',
        actionLabel: 'Buka Semua Loker',
      });
    }

    return sections;
  }, [prioritizedJobs, localPriorityList, userCity, userCitySlug]);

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
        title="CariKerjaan.web.id — Info Loker Terbaru 2026–2027 di Indonesia"
        description="Temukan loker terbaru hari ini di seluruh Indonesia. Cari lowongan kerja SMA/SMK, fresh graduate, kerja online, WFH, dan berbagai posisi pekerjaan di CariKerjaan.web.id."
        canonicalPath="/beranda"
        structuredData={[organizationLd, webSiteLd]}
      />

      {settings?.announcementBanner && (
        <div className="bg-[#082B65] text-white text-xs sm:text-sm py-2.5 px-4 text-center">
          <p className="max-w-7xl mx-auto font-medium">{settings.announcementBanner}</p>
        </div>
      )}

      <section className="bg-white dark:bg-[#0B1220] border-b border-[#E5EAF1] dark:border-slate-800 transition-colors">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20 text-center">
          <h1 className="font-hero text-[2.125rem] sm:text-5xl lg:text-[3.375rem] font-extrabold text-[#082B65] dark:text-white tracking-[-0.025em] leading-[1.12] max-w-3xl mx-auto">
            Temukan Peluang Kerja, Bangun{' '}
            <span className="bg-gradient-to-r from-[#FF8A00] via-[#FF6B00] to-[#F59E0B] bg-clip-text text-transparent">
              Masa Depan.
            </span>
          </h1>
          <p className="mt-4 sm:mt-5 font-display text-base sm:text-[1.125rem] font-medium text-[#526077] dark:text-slate-300 leading-relaxed max-w-2xl mx-auto">
            Temukan lowongan kerja terbaru dari berbagai perusahaan di seluruh Indonesia.
          </p>

          <div className="mt-8 max-w-3xl mx-auto text-left">
            <SearchBar
              onSearch={({ query, province }) => {
                const params = new URLSearchParams();
                if (query) params.set('q', query);
                if (province) params.set('provinsi', province);
                navigate(`/lowongan${params.toString() ? `?${params.toString()}` : ''}`);
              }}
            />
          </div>
        </div>
      </section>

      <InlineAdSlot placement="inline_top" pageKey="home" />

      <section className="bg-white dark:bg-[#0B1220] border-b border-[#E5EAF1] dark:border-slate-800 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-14 space-y-10">
          {loading ? (
            <div className="space-y-4">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold text-[#082B65] dark:text-white">
                    Lowongan Terbaru
                  </h2>
                  <p className="text-sm text-[#687386] dark:text-slate-400 mt-1">
                    Daftar lowongan aktif yang telah melalui proses moderasi.
                  </p>
                </div>
                <Link to="/lowongan" className={sectionActionBtnCls}>
                  <span>Semua Lowongan</span>
                  <ChevronRight className="w-4 h-4" />
                </Link>
              </div>
              <LoadingSkeleton variant="jobs" label="Memuat lowongan kerja terbaru..." />
            </div>
          ) : jobs.length === 0 ? (
            <EmptyState
              title="Belum Ada Lowongan Tersedia"
              description="Saat ini belum ada lowongan aktif yang diterbitkan. Perusahaan dapat mendaftar dan mempublikasikan lowongan baru melalui portal penerbit."
              actionLabel="Pasang Lowongan Perusahaan"
              actionTo="/daftar"
            />
          ) : (
            <>
              {userCity && localPriorityList.length === 0 && (
                <div className="flex items-center gap-2.5 px-4 py-3 rounded-xl border border-[#E5EAF1] dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-900 text-xs sm:text-sm text-[#526077] dark:text-slate-300">
                  <MapPin className="w-4 h-4 text-[#FF8A00] shrink-0" />
                  <span>
                    Lokasi terdeteksi: <strong className="text-[#082B65] dark:text-white">{userCity}</strong>. Saat ini belum ada lowongan khusus di {userCity}, menampilkan lowongan terbaru lainnya.
                  </span>
                </div>
              )}
              {jobSections.map((section) => (
                <HorizontalJobSection
                  key={section.id}
                  title={section.title}
                  subtitle={section.subtitle}
                  jobs={section.items}
                  actionTo={section.actionTo}
                  actionLabel={section.actionLabel}
                />
              ))}
            </>
          )}
        </div>
      </section>

      <section className="bg-[#F3F6FA] dark:bg-slate-900 border-b border-[#E5EAF1] dark:border-slate-800 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-14">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="text-2xl font-bold text-[#082B65] dark:text-white">
                Kategori Pekerjaan
              </h2>
              <p className="text-sm text-[#687386] dark:text-slate-400 mt-1">
                Pilih atau cari dari {categories.length} bidang karir yang sesuai dengan keahlian Anda.
              </p>
            </div>
            <div className="flex items-center gap-3 flex-wrap">
              <div className="relative w-full sm:w-72">
                <Search
                  className="w-4 h-4 text-[#687386] dark:text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={categorySearch}
                  onChange={(e) => setCategorySearch(e.target.value)}
                  placeholder="Cari kategori atau bidang..."
                  aria-label="Cari kategori pekerjaan"
                  className="w-full pl-9 pr-8 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 text-xs sm:text-sm text-[#182338] dark:text-slate-100 placeholder:text-[#687386] dark:placeholder:text-slate-400 focus:outline-none focus:border-[#082B65] dark:focus:border-blue-400"
                />
                {categorySearch && (
                  <button
                    type="button"
                    onClick={() => setCategorySearch('')}
                    aria-label="Hapus pencarian kategori"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#687386] hover:text-[#182338] dark:text-slate-400 dark:hover:text-white"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <Link to="/kategori" className={sectionActionBtnCls}>
                <span>Semua Kategori</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {visibleHomeCategories.length === 0 ? (
            <p className="py-4 text-sm text-[#687386] dark:text-slate-400">
              Tidak ditemukan kategori yang cocok dengan "{categorySearch}".{' '}
              <button
                type="button"
                onClick={() => setCategorySearch('')}
                className="font-semibold text-[#082B65] dark:text-blue-400 hover:underline"
              >
                Reset pencarian
              </button>
            </p>
          ) : (
            <>
              <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
                {visibleHomeCategories.map((cat) => {
                  const count = getHomeCategoryCount(cat);
                  return (
                    <Link
                      key={cat.id}
                      to={`/kategori/${cat.slug}`}
                      className="group inline-flex items-center gap-1.5 min-h-[38px] sm:min-h-[36px] px-3.5 py-1.5 rounded-full border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800/90 text-xs sm:text-[13px] font-medium text-[#182338] dark:text-slate-100 hover:bg-[#082B65] hover:text-white hover:border-[#082B65] dark:hover:bg-blue-600 dark:hover:border-blue-600 transition-colors max-w-full"
                    >
                      <span className="truncate">{cat.name}</span>
                      <span className="text-[#687386] dark:text-slate-400 group-hover:text-white/90 tabular-nums shrink-0">
                        ({count})
                      </span>
                    </Link>
                  );
                })}
              </div>

              {!isSearchingCategories && filteredHomeCategories.length > 8 && (
                <div className="mt-5">
                  <button
                    type="button"
                    onClick={() => setShowAllCategories((prev) => !prev)}
                    aria-expanded={showAllCategories}
                    className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-4 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 text-xs sm:text-sm font-semibold text-[#082B65] dark:text-slate-100 hover:bg-[#082B65] hover:text-white hover:border-[#082B65] dark:hover:bg-blue-600 dark:hover:border-blue-600 transition-colors whitespace-nowrap"
                  >
                    <span>
                      {showAllCategories
                        ? 'Tampilkan Lebih Sedikit'
                        : `Lihat Semua ${filteredHomeCategories.length} Kategori`}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 transition-transform duration-200 ${
                        showAllCategories ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                </div>
              )}
            </>
          )}

          <div className="mt-8 pt-6 border-t border-[#E5EAF1] dark:border-slate-800">
            <div className="flex items-center justify-between gap-4 mb-3">
              <h3 className="text-sm font-bold text-[#082B65] dark:text-white">
                Cari Loker Berdasarkan Lokasi Populer
              </h3>
              <Link
                to="/lowongan"
                className="text-xs font-semibold text-[#082B65] dark:text-blue-400 hover:text-[#FF8A00] whitespace-nowrap"
              >
                Semua Lokasi
              </Link>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {POPULAR_LOCATION_SLUGS.map((locSlug) =>
                INDONESIAN_LOCATION_ENTRIES.find((entry) => entry.slug === locSlug)
              )
                .filter((entry): entry is ClientLocationEntry => Boolean(entry))
                .map((loc) => (
                  <Link
                    key={loc.slug}
                    to={`/lokasi/${loc.slug}`}
                    className="px-3 py-1.5 rounded-full border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800/90 text-xs font-medium text-[#182338] dark:text-slate-100 hover:bg-[#082B65] hover:text-white hover:border-[#082B65] dark:hover:bg-blue-600 dark:hover:border-blue-600 transition-colors"
                  >
                    Loker {loc.displayName}
                  </Link>
                ))}
            </div>
          </div>
        </div>
      </section>

      {newsList.length > 0 && (
        <section className="bg-white dark:bg-[#0B1220] border-b border-[#E5EAF1] dark:border-slate-800 transition-colors">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-14">
            <div className="flex items-end justify-between gap-4 mb-6 sm:mb-8">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FF8A00] mb-1">
                  <Newspaper className="w-4 h-4" />
                  <span>CariKabar</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-[#082B65] dark:text-white">
                  Berita & Kabar Terkini
                </h2>
              </div>
              <Link to="/carikabar" className={sectionActionBtnCls}>
                <span>Semua Berita</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:gap-5 items-stretch">
              {newsList.map((n) => (
                <article key={n.id} className="min-w-0 h-full">
                  <Link
                    to={`/carikabar/${n.slug}`}
                    className="group h-full border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 overflow-hidden flex flex-col hover:border-[#082B65] dark:hover:border-blue-500 transition-colors"
                  >
                    <div className="aspect-[16/10] w-full overflow-hidden bg-[#F3F6FA] dark:bg-slate-800 border-b border-[#E5EAF1] dark:border-slate-800 shrink-0">
                      {n.imageUrl ? (
                        <img
                          src={n.imageUrl}
                          alt={n.title}
                          className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#EFF4FB] to-[#E2EAF5] dark:from-slate-800 dark:to-slate-900 text-[#082B65]/40 dark:text-slate-500">
                          <Newspaper className="w-7 h-7 sm:w-9 sm:h-9" aria-hidden="true" />
                        </div>
                      )}
                    </div>
                    <div className="p-2.5 sm:p-4 flex flex-col flex-1 min-w-0">
                      {(n.categoryName || n.publishedAt || n.createdAt) && (
                        <p className="text-[11px] sm:text-xs text-[#687386] dark:text-slate-400 leading-snug truncate">
                          {n.categoryName && (
                            <span className="font-semibold text-[#082B65] dark:text-blue-300">
                              {n.categoryName}
                            </span>
                          )}
                          {n.categoryName && (n.publishedAt || n.createdAt) && (
                            <span aria-hidden="true"> · </span>
                          )}
                          {(n.publishedAt || n.createdAt) && (
                            <span>{formatIndonesianDate(n.publishedAt || n.createdAt)}</span>
                          )}
                        </p>
                      )}
                      <h3 className="text-[13px] sm:text-base font-bold text-[#182338] dark:text-white group-hover:text-[#082B65] dark:group-hover:text-blue-400 mt-1 sm:mt-1.5 leading-snug line-clamp-3">
                        {n.title}
                      </h3>
                      {n.summary && (
                        <p className="text-xs text-[#687386] dark:text-slate-400 mt-1.5 hidden sm:line-clamp-2">
                          {n.summary}
                        </p>
                      )}
                    </div>
                  </Link>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="bg-[#F3F6FA] dark:bg-slate-900 border-b border-[#E5EAF1] dark:border-slate-800 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="flex items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="text-2xl font-bold text-[#082B65] dark:text-white">
                Perusahaan Terverifikasi
              </h2>
              <p className="text-sm text-[#687386] dark:text-slate-400 mt-1">
                Profil instansi dan perusahaan yang telah diverifikasi identitasnya oleh tim kami.
              </p>
            </div>
            <Link to="/perusahaan" className={sectionActionBtnCls}>
              <span>Daftar Perusahaan</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          {loading ? (
            <LoadingSkeleton rows={3} variant="cards" />
          ) : companies.length === 0 ? (
            <EmptyState
              title="Belum Ada Perusahaan Terverifikasi"
              description="Perusahaan yang telah mendaftar dan lolos verifikasi administrator akan tampil di sini."
              actionLabel="Lihat Semua Perusahaan"
              actionTo="/perusahaan"
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {companies.map((company) => (
                <CompanyCard key={company.slug || company.uid} company={company} />
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="bg-white dark:bg-[#0B1220] border-b border-[#E5EAF1] dark:border-slate-800 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5">
              <h2 className="text-2xl font-bold text-[#082B65] dark:text-white">
                Cara Menggunakan CariKerjaan.web.id
              </h2>
              <p className="mt-2 text-sm text-[#687386] dark:text-slate-400 leading-relaxed">
                Dirancang agar pencari kerja dan penerbit lowongan dapat terhubung secara cepat, terstruktur, dan aman.
              </p>
            </div>
            <div className="lg:col-span-7 divide-y divide-[#E5EAF1] dark:divide-slate-800 border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900">
              <div className="p-5 flex items-start gap-4">
                <span className="w-10 h-10 rounded-xl bg-[#EFF6FF] dark:bg-slate-800 border border-[#BFDBFE]/60 dark:border-slate-700 text-[#082B65] dark:text-[#FF8A00] flex items-center justify-center shrink-0">
                  <Search className="w-5 h-5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-base font-bold text-[#182338] dark:text-white">
                    Cari Lowongan Sesuai Keahlian & Lokasi
                  </h3>
                  <p className="text-sm text-[#687386] dark:text-slate-400 mt-1 leading-relaxed">
                    Gunakan filter provinsi, kabupaten/kota, pendidikan, jenis pekerjaan, dan sistem kerja tanpa harus login terlebih dahulu.
                  </p>
                </div>
              </div>
              <div className="p-5 flex items-start gap-4">
                <span className="w-10 h-10 rounded-xl bg-[#EFF6FF] dark:bg-slate-800 border border-[#BFDBFE]/60 dark:border-slate-700 text-[#082B65] dark:text-[#FF8A00] flex items-center justify-center shrink-0">
                  <UserCheck className="w-5 h-5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-base font-bold text-[#182338] dark:text-white">
                    Daftar & Lengkapi Profil Kerja
                  </h3>
                  <p className="text-sm text-[#687386] dark:text-slate-400 mt-1 leading-relaxed">
                    Daftar dengan Google, lengkapi data diri dan foto formal, serta simpan CV secara privat tanpa biaya apa pun.
                  </p>
                </div>
              </div>
              <div className="p-5 flex items-start gap-4">
                <span className="w-10 h-10 rounded-xl bg-[#EFF6FF] dark:bg-slate-800 border border-[#BFDBFE]/60 dark:border-slate-700 text-[#082B65] dark:text-[#FF8A00] flex items-center justify-center shrink-0">
                  <Send className="w-5 h-5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-base font-bold text-[#182338] dark:text-white">
                    Lamar Langsung ke Perusahaan
                  </h3>
                  <p className="text-sm text-[#687386] dark:text-slate-400 mt-1 leading-relaxed">
                    Tekan Lamar Sekarang pada detail lowongan untuk mengirim lamaran terstruktur langsung menuju kontak WhatsApp, email, atau formulir resmi perusahaan.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[#082B65] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-14 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#FF8A00] mb-2">
              <Building2 className="w-4 h-4" />
              <span>Untuk Perusahaan & Penerbit Lowongan</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold leading-snug">
              Rekrut Talenta Terbaik di Seluruh Indonesia
            </h2>
            <p className="mt-2 text-sm sm:text-base text-white/80 leading-relaxed">
              Dapatkan ID perusahaan CKWI unik, kelola seluruh lowongan dalam satu dashboard terpusat, dan jangkau kandidat yang siap bekerja.
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <Link
              to="/daftar"
              className="inline-flex items-center gap-2.5 px-5 py-3 rounded-lg bg-[#FF8A00] text-white text-sm font-semibold hover:bg-[#E67C00] transition-colors whitespace-nowrap"
            >
              <span className="w-5 h-5 rounded-full bg-white flex items-center justify-center shrink-0">
                <GoogleLogo className="w-3.5 h-3.5" />
              </span>
              <span>Daftar & Pasang Lowongan</span>
            </Link>
          </div>
        </div>
      </section>

      <section className="bg-white dark:bg-[#0B1220] border-b border-[#E5EAF1] dark:border-slate-800 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-[#082B65] dark:text-white">
                Artikel Karir Terbaru
              </h2>
              <Link to="/artikel" className={sectionActionBtnCls}>
                <span>Semua Artikel</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>
            {articles.length === 0 ? (
              <div className="border border-[#E5EAF1] dark:border-slate-800 rounded-xl p-6 bg-[#F3F6FA] dark:bg-slate-900 text-sm text-[#687386] dark:text-slate-400">
                Belum ada artikel yang diterbitkan saat ini.
              </div>
            ) : (
              <div className="space-y-4">
                {articles.map((art) => (
                  <article
                    key={art.id}
                    className="border border-[#E5EAF1] dark:border-slate-800 rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-start gap-4 bg-white dark:bg-slate-900"
                  >
                    {art.thumbnailUrl && (
                      <img
                        src={art.thumbnailUrl}
                        alt={art.title}
                        className="w-full sm:w-44 h-auto object-contain rounded-none border border-[#E5EAF1] dark:border-slate-800 bg-[#F3F6FA] dark:bg-slate-800 shrink-0"
                        referrerPolicy="no-referrer"
                      />
                    )}
                    <div className="min-w-0">
                      <p className="text-xs text-[#687386] dark:text-slate-400">
                        {art.author} · {formatIndonesianDate(art.publishedAt || art.createdAt)}
                      </p>
                      <Link
                        to={`/artikel/${art.slug}`}
                        className="block text-base font-bold text-[#182338] dark:text-white hover:text-[#082B65] dark:hover:text-blue-400 mt-1"
                      >
                        {art.title}
                      </Link>
                      <p className="text-sm text-[#687386] dark:text-slate-400 mt-1 line-clamp-2">
                        {art.summary}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-5">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-[#082B65] dark:text-white">
                Pengumuman Terbaru
              </h2>
              <Link to="/pengumuman" className={sectionActionBtnCls}>
                <span>Semua Pengumuman</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>
            {announcements.length === 0 ? (
              <div className="border border-[#E5EAF1] dark:border-slate-800 rounded-xl p-6 bg-[#F3F6FA] dark:bg-slate-900 text-sm text-[#687386] dark:text-slate-400">
                Belum ada pengumuman resmi terbaru.
              </div>
            ) : (
              <div className="border border-[#E5EAF1] dark:border-slate-800 rounded-xl divide-y divide-[#E5EAF1] dark:divide-slate-800 bg-white dark:bg-slate-900">
                {announcements.map((ann) => (
                  <div key={ann.id} className="p-4">
                    <div className="flex items-center gap-2 text-xs text-[#687386] dark:text-slate-400">
                      <Megaphone className="w-3.5 h-3.5 text-[#FF8A00]" />
                      <span className="capitalize font-semibold text-[#082B65] dark:text-blue-300">
                        Prioritas {ann.priority}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{formatIndonesianDate(ann.publishedAt || ann.createdAt)}</span>
                    </div>
                    <Link
                      to={`/pengumuman/${ann.slug}`}
                      className="block text-sm font-bold text-[#182338] dark:text-white hover:text-[#082B65] dark:hover:text-blue-400 mt-1.5"
                    >
                      {ann.title}
                    </Link>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-6 border border-[#E5EAF1] dark:border-slate-800 rounded-xl p-5 bg-[#F3F6FA] dark:bg-slate-900">
              <div className="flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-[#082B65] dark:text-blue-400 shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-bold text-[#182338] dark:text-white">
                    Waspada Penipuan Rekrutmen
                  </h3>
                  <p className="text-xs text-[#687386] dark:text-slate-400 mt-1 leading-relaxed">
                    Jangan pernah membayar biaya administrasi atau transfer uang dalam proses rekrutmen. Laporkan lowongan mencurigakan secara langsung.
                  </p>
                  <Link
                    to="/laporan"
                    className="inline-block mt-2.5 text-xs font-semibold text-[#082B65] dark:text-blue-400 hover:text-[#FF8A00]"
                  >
                    Buka Halaman Pelaporan
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <InlineAdSlot placement="inline_bottom" pageKey="home" />
    </>
  );
}
