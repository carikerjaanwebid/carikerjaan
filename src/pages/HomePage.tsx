import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  Megaphone,
  Newspaper,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  DEFAULT_JOB_CATEGORIES,
  SITE_CONFIG,
  normalizeCategoryKey,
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
import { CategoryIcon } from '../components/common/CategoryIcon';
import { EmptyState } from '../components/common/EmptyState';
import { GoogleLogo } from '../components/common/GoogleLogo';
import { LoadingSkeleton } from '../components/common/LoadingSkeleton';
import { SeoHead } from '../components/common/SeoHead';
import { CompanyCard } from '../components/jobs/CompanyCard';
import { JobCard } from '../components/jobs/JobCard';
import { SearchBar } from '../components/jobs/SearchBar';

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
  const [loading, setLoading] = useState(true);
  const [jobs, setJobs] = useState<JobPosting[]>([]);
  const [companies, setCompanies] = useState<EmployerProfile[]>([]);
  const [categories, setCategories] = useState<CategoryItem[]>(FALLBACK_CATEGORIES);
  const [categoryCounts, setCategoryCounts] = useState<Record<string, number>>({});
  const [categorySearch, setCategorySearch] = useState('');
  const [showAllCategories, setShowAllCategories] = useState(false);
  const [articles, setArticles] = useState<ArticleItem[]>([]);
  const [newsList, setNewsList] = useState<NewsItem[]>([]);
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>([]);
  const [settings, setSettings] = useState<SiteSettings | null>(null);

  useEffect(() => {
    let active = true;
    async function loadHomeData() {
      const results = await Promise.allSettled([
        getPublicJobs({ pageSize: 6 }),
        getPublicCompanies({ verifiedOnly: true, pageLimit: 6 }),
        getActiveCategories(),
        getPublishedArticles(3),
        getPublishedAnnouncements(3),
        getSiteSettings(),
        getPublishedNews(3),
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

  const filteredHomeCategories = useMemo(() => {
    const q = categorySearch.trim().toLowerCase();
    if (!q) return categories;
    return categories.filter((cat) => {
      if (cat.name.toLowerCase().includes(q) || cat.slug.toLowerCase().includes(q)) {
        return true;
      }
      return (cat.subcategories || []).some((sub) => sub.toLowerCase().includes(q));
    });
  }, [categories, categorySearch]);

  const visibleHomeCategories =
    categorySearch.trim() || showAllCategories
      ? filteredHomeCategories
      : filteredHomeCategories.slice(0, 15);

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

  return (
    <>
      <SeoHead
        title="CariKerjaan.web.id — Info Loker Terbaru & Lowongan Kerja Indonesia"
        description="Cari loker terbaru 2026–2027 di seluruh Indonesia: kerjaan online WFH, loker lulusan SMA/SMK, fresh graduate, dan profesional. Lamar langsung tanpa perantara."
        canonicalPath="/beranda"
        structuredData={organizationLd}
      />

      {settings?.announcementBanner && (
        <div className="bg-[#082B65] text-white text-xs sm:text-sm py-2.5 px-4 text-center">
          <p className="max-w-7xl mx-auto font-medium">{settings.announcementBanner}</p>
        </div>
      )}

      <section className="bg-white dark:bg-[#0B1220] border-b border-[#E5EAF1] dark:border-slate-800 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-8 md:pt-12 md:pb-0 lg:pt-14">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 md:gap-8 items-center">
            <div className="md:col-span-7 lg:col-span-8 md:col-start-1 md:row-start-1 md:self-end">
              <p className="text-xs font-semibold text-[#FF8A00] mb-2.5 sm:mb-3">
                Portal Karir Indonesia · {SITE_CONFIG.location}
              </p>
              <h1 className="font-serif text-[2rem] sm:text-4xl lg:text-[3.25rem] font-bold text-[#082B65] dark:text-white tracking-normal leading-[1.15] max-w-2xl">
                Temukan Peluang Kerja, Bangun Masa Depan.
              </h1>
              <p className="mt-3 sm:mt-4 text-base sm:text-lg text-[#687386] dark:text-slate-300 leading-relaxed max-w-2xl">
                Jelajahi berbagai peluang pekerjaan dari perusahaan dan penerbit lowongan di seluruh Indonesia melalui CariKerjaan.web.id secara transparan dan langsung terhubung ke tim rekrutmen.
              </p>
            </div>

            <div className="hidden md:flex md:col-span-5 lg:col-span-4 md:col-start-8 lg:col-start-9 md:row-start-1 md:row-span-2 justify-end self-end">
              <div className="relative w-full max-w-[330px] lg:max-w-[360px] overflow-hidden">
                <img
                  src="/assets/aistudio/file_000000007af48207907fdba170b3c31b_e51bede6.png"
                  alt="Pendiri CariKerjaan.web.id mempresentasikan peluang karir"
                  className="w-full h-auto block select-none"
                  loading="eager"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-[23%] bg-gradient-to-t from-white via-white/80 dark:from-[#0B1220] dark:via-[#0B1220]/80 to-transparent"
                />
              </div>
            </div>

            <div className="md:col-span-7 lg:col-span-8 md:col-start-1 md:row-start-2 md:self-start md:pb-12 lg:pb-14">
              <SearchBar
                onSearch={({ query, province }) => {
                  const params = new URLSearchParams();
                  if (query) params.set('q', query);
                  if (province) params.set('provinsi', province);
                  navigate(`/lowongan${params.toString() ? `?${params.toString()}` : ''}`);
                }}
              />

              <div className="mt-5 flex items-center flex-wrap gap-x-6 gap-y-2 text-xs text-[#687386] dark:text-slate-400">
                <span>Akses publik tanpa login</span>
                <span aria-hidden="true">·</span>
                <span>Moderasi lowongan manual</span>
                <span aria-hidden="true">·</span>
                <span>ID Perusahaan CKWI terdata</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <InlineAdSlot placement="inline_top" pageKey="home" />

      <section className="bg-white dark:bg-[#0B1220] border-b border-[#E5EAF1] dark:border-slate-800 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="flex items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="text-2xl font-bold text-[#082B65] dark:text-white">
                Lowongan Terbaru
              </h2>
              <p className="text-sm text-[#687386] dark:text-slate-400 mt-1">
                Daftar lowongan aktif yang telah melalui proses moderasi.
              </p>
            </div>
            <Link
              to="/lowongan"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#082B65] dark:text-blue-400 hover:text-[#FF8A00] whitespace-nowrap"
            >
              <span>Jelajahi Semua</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {loading ? (
            <LoadingSkeleton rows={3} variant="cards" label="Memuat lowongan kerja terbaru..." />
          ) : jobs.length === 0 ? (
            <EmptyState
              title="Belum Ada Lowongan Tersedia"
              description="Saat ini belum ada lowongan aktif yang diterbitkan. Perusahaan dapat mendaftar dan mempublikasikan lowongan baru melalui portal penerbit."
              actionLabel="Pasang Lowongan Perusahaan"
              actionTo="/daftar"
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {jobs.map((job) => (
                <JobCard key={job.id} job={job} />
              ))}
            </div>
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
              <Link
                to="/kategori"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#082B65] dark:text-blue-400 hover:text-[#FF8A00] whitespace-nowrap"
              >
                <span>Semua Kategori</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {visibleHomeCategories.length === 0 ? (
            <p className="py-6 text-sm text-[#687386] dark:text-slate-400">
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
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8">
              {visibleHomeCategories.map((cat) => {
                const normKey = normalizeCategoryKey(cat.name);
                const count =
                  categoryCounts[normKey] ??
                  categoryCounts[cat.slug.toLowerCase()] ??
                  categoryCounts[cat.name.toLowerCase()] ??
                  0;
                return (
                  <Link
                    key={cat.id}
                    to={`/kategori/${cat.slug}`}
                    className="group py-3 border-b border-[#E5EAF1] dark:border-slate-800 hover:border-[#082B65] dark:hover:border-blue-400 transition-colors flex items-center justify-between gap-3"
                  >
                    <span className="inline-flex items-center gap-2.5 min-w-0">
                      <CategoryIcon
                        iconName={cat.iconName}
                        className="w-4 h-4 text-[#082B65] dark:text-blue-400 group-hover:text-[#FF8A00] transition-colors shrink-0"
                      />
                      <span className="text-sm font-medium text-[#182338] dark:text-slate-100 group-hover:text-[#082B65] dark:group-hover:text-blue-300 transition-colors truncate">
                        {cat.name}
                      </span>
                    </span>
                    <span className="text-xs text-[#687386] dark:text-slate-400 tabular-nums whitespace-nowrap shrink-0">
                      {count} lowongan
                    </span>
                  </Link>
                );
              })}
            </div>
          )}

          {!categorySearch.trim() && filteredHomeCategories.length > 15 && (
            <div className="mt-6 flex items-center justify-between flex-wrap gap-3">
              <button
                type="button"
                onClick={() => setShowAllCategories((prev) => !prev)}
                className="text-sm font-semibold text-[#082B65] dark:text-blue-400 hover:text-[#FF8A00] transition-colors"
              >
                {showAllCategories
                  ? 'Tampilkan lebih ringkas'
                  : `Tampilkan semua ${filteredHomeCategories.length} kategori`}
              </button>
              <Link
                to="/kategori"
                className="text-xs font-medium text-[#687386] dark:text-slate-400 hover:text-[#082B65] dark:hover:text-white transition-colors"
              >
                Buka direktori kategori & subkategori →
              </Link>
            </div>
          )}
        </div>
      </section>

      {newsList.length > 0 && (
        <section className="bg-white dark:bg-[#0B1220] border-b border-[#E5EAF1] dark:border-slate-800 transition-colors">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
            <div className="flex items-end justify-between gap-4 mb-8">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FF8A00] mb-1">
                  <Newspaper className="w-4 h-4" />
                  <span>CariKabar</span>
                </div>
                <h2 className="text-2xl font-bold text-[#082B65] dark:text-white">
                  Berita & Kabar Terkini
                </h2>
              </div>
              <Link
                to="/carikabar"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#082B65] dark:text-blue-400 hover:text-[#FF8A00] whitespace-nowrap"
              >
                <span>Semua Berita</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {newsList.map((n) => (
                <article
                  key={n.id}
                  className={`border border-[#E5EAF1] dark:border-slate-800 ${
                    n.imageUrl ? 'rounded-t-none rounded-b-xl' : 'rounded-xl'
                  } bg-white dark:bg-slate-900 overflow-hidden flex flex-col justify-between`}
                >
                  <div>
                    {n.imageUrl && (
                      <Link
                        to={`/carikabar/${n.slug}`}
                        className="block rounded-none bg-[#F3F6FA] dark:bg-slate-800 border-b border-[#E5EAF1] dark:border-slate-800"
                      >
                        <img
                          src={n.imageUrl}
                          alt={n.title}
                          className="w-full h-auto object-contain rounded-none"
                          referrerPolicy="no-referrer"
                        />
                      </Link>
                    )}
                    <div className="p-4">
                      <p className="text-xs text-[#687386] dark:text-slate-400">
                        <span className="font-semibold text-[#082B65] dark:text-blue-300">
                          {n.categoryName}
                        </span>{' '}
                        · {formatIndonesianDate(n.publishedAt || n.createdAt)}
                      </p>
                      <Link
                        to={`/carikabar/${n.slug}`}
                        className="block text-base font-bold text-[#182338] dark:text-white hover:text-[#082B65] dark:hover:text-blue-400 mt-1.5 leading-snug"
                      >
                        {n.title}
                      </Link>
                      <p className="text-xs text-[#687386] dark:text-slate-400 mt-1.5 line-clamp-2">
                        {n.summary}
                      </p>
                    </div>
                  </div>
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
            <Link
              to="/perusahaan"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#082B65] dark:text-blue-400 hover:text-[#FF8A00] whitespace-nowrap"
            >
              <span>Daftar Perusahaan</span>
              <ArrowRight className="w-4 h-4" />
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
                <CompanyCard key={company.uid} company={company} />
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
              <div className="p-5 flex gap-4">
                <span className="text-sm font-mono font-bold text-[#FF8A00] shrink-0">01.</span>
                <div>
                  <h3 className="text-base font-bold text-[#182338] dark:text-white">
                    Cari Lowongan Sesuai Keahlian & Lokasi
                  </h3>
                  <p className="text-sm text-[#687386] dark:text-slate-400 mt-1 leading-relaxed">
                    Gunakan filter provinsi, kabupaten/kota, pendidikan, jenis pekerjaan, dan sistem kerja tanpa harus login terlebih dahulu.
                  </p>
                </div>
              </div>
              <div className="p-5 flex gap-4">
                <span className="text-sm font-mono font-bold text-[#FF8A00] shrink-0">02.</span>
                <div>
                  <h3 className="text-base font-bold text-[#182338] dark:text-white">
                    Daftar & Lengkapi Profil Kerja
                  </h3>
                  <p className="text-sm text-[#687386] dark:text-slate-400 mt-1 leading-relaxed">
                    Daftar dengan Google, lengkapi data diri dan foto formal, serta simpan CV secara privat tanpa biaya apa pun.
                  </p>
                </div>
              </div>
              <div className="p-5 flex gap-4">
                <span className="text-sm font-mono font-bold text-[#FF8A00] shrink-0">03.</span>
                <div>
                  <h3 className="text-base font-bold text-[#182338] dark:text-white">
                    Lamar Langsung ke WhatsApp Perusahaan
                  </h3>
                  <p className="text-sm text-[#687386] dark:text-slate-400 mt-1 leading-relaxed">
                    Tekan Lamar Sekarang pada detail lowongan untuk membuka pesan lamaran terstruktur langsung menuju kontak WhatsApp perusahaan.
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
              <Link
                to="/artikel"
                className="text-sm font-semibold text-[#082B65] dark:text-blue-400 hover:text-[#FF8A00]"
              >
                Semua Artikel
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
              <Link
                to="/pengumuman"
                className="text-sm font-semibold text-[#082B65] dark:text-blue-400 hover:text-[#FF8A00]"
              >
                Semua Pengumuman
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
