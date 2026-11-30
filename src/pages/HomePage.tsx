import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Briefcase,
  Building2,
  Calculator,
  Code2,
  Factory,
  FileText,
  HeartHandshake,
  Megaphone,
  PenTool,
  ShieldCheck,
  TrendingUp,
  Truck,
} from 'lucide-react';
import { DEFAULT_JOB_CATEGORIES, SITE_CONFIG } from '../config/site';
import {
  getActiveCategories,
  getPublishedAnnouncements,
  getPublishedArticles,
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
  SiteSettings,
} from '../types/models';
import { formatIndonesianDate } from '../utils/format';
import { EmptyState } from '../components/common/EmptyState';
import { LoadingSkeleton } from '../components/common/LoadingSkeleton';
import { SeoHead } from '../components/common/SeoHead';
import { CompanyCard } from '../components/jobs/CompanyCard';
import { JobCard } from '../components/jobs/JobCard';
import { SearchBar } from '../components/jobs/SearchBar';

const CATEGORY_ICONS: Record<string, typeof Briefcase> = {
  FileText,
  Code2,
  TrendingUp,
  Calculator,
  Factory,
  Truck,
  PenTool,
  HeartHandshake,
  Briefcase,
};

const FALLBACK_CATEGORIES: CategoryItem[] = DEFAULT_JOB_CATEGORIES.map((c, idx) => ({
  id: c.slug,
  name: c.name,
  slug: c.slug,
  iconName: c.iconName,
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
  const [articles, setArticles] = useState<ArticleItem[]>([]);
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
      setLoading(false);
    }
    loadHomeData();
    return () => {
      active = false;
    };
  }, []);

  const organizationLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: SITE_CONFIG.name,
    url: SITE_CONFIG.domain,
    logo: `${SITE_CONFIG.domain}${SITE_CONFIG.logoHorizontal}`,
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
        title="CariKerjaan.web.id — Temukan Pekerjaan Impianmu Sekarang!"
        description="Jelajahi berbagai peluang pekerjaan terverifikasi dari perusahaan dan penerbit lowongan terpercaya di seluruh Indonesia."
        canonicalPath="/beranda"
        structuredData={organizationLd}
      />

      {settings?.announcementBanner && (
        <div className="bg-[#082B65] text-white text-xs sm:text-sm py-2.5 px-4 text-center">
          <p className="max-w-7xl mx-auto font-medium">{settings.announcementBanner}</p>
        </div>
      )}

      <section className="bg-white border-b border-[#E5EAF1]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-8 md:pt-12 md:pb-0 lg:pt-14">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 md:gap-8 items-center">
            <div className="md:col-span-7 lg:col-span-8 md:col-start-1 md:row-start-1 md:self-end">
              <p className="text-xs font-semibold text-[#FF8A00] mb-2.5 sm:mb-3">
                Portal Karir Indonesia · {SITE_CONFIG.location}
              </p>
              <h1 className="font-serif text-[2rem] sm:text-4xl lg:text-[3.25rem] font-bold text-[#082B65] tracking-normal leading-[1.15] max-w-2xl">
                Temukan Peluang Kerja, Bangun Masa Depan.
              </h1>
              <p className="mt-3 sm:mt-4 text-base sm:text-lg text-[#687386] leading-relaxed max-w-2xl">
                Jelajahi berbagai peluang pekerjaan dari perusahaan dan penerbit lowongan di seluruh Indonesia melalui CariKerjaan.web.id secara transparan dan langsung terhubung ke tim rekrutmen.
              </p>
            </div>

            <div className="md:col-span-5 lg:col-span-4 md:col-start-8 lg:col-start-9 md:row-start-1 md:row-span-2 flex justify-center md:justify-end md:self-end">
              <div className="relative w-[205px] sm:w-[240px] md:w-full md:max-w-[330px] lg:max-w-[360px] overflow-hidden">
                <img
                  src="/assets/aistudio/file_000000007af48207907fdba170b3c31b_e51bede6.png"
                  alt="Pendiri CariKerjaan.web.id mempresentasikan peluang karir"
                  className="w-full h-auto block select-none"
                  loading="eager"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-[23%] bg-gradient-to-t from-white via-white/80 to-transparent"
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

              <div className="mt-5 flex items-center flex-wrap gap-x-6 gap-y-2 text-xs text-[#687386]">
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

      <section className="bg-[#F3F6FA] border-b border-[#E5EAF1]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-14">
          <div className="flex items-end justify-between gap-4 mb-7">
            <div>
              <h2 className="text-2xl font-bold text-[#082B65]">Kategori Pekerjaan Populer</h2>
              <p className="text-sm text-[#687386] mt-1">
                Pilih bidang karir yang sesuai dengan keahlian dan minat Anda.
              </p>
            </div>
            <Link
              to="/lowongan"
              className="hidden sm:inline-flex items-center gap-1.5 text-sm font-semibold text-[#082B65] hover:text-[#FF8A00] whitespace-nowrap"
            >
              <span>Semua Lowongan</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {categories.slice(0, 8).map((cat) => {
              const Icon = CATEGORY_ICONS[cat.iconName] || Briefcase;
              return (
                <Link
                  key={cat.id}
                  to={`/lowongan?kategori=${encodeURIComponent(cat.name)}`}
                  className="bg-white border border-[#E5EAF1] rounded-xl p-4 hover:border-[#082B65]/40 transition-colors flex items-center gap-3.5"
                >
                  <div className="w-10 h-10 rounded-lg bg-[#F3F6FA] text-[#082B65] flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-sm font-semibold text-[#182338] line-clamp-2">
                    {cat.name}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section className="bg-white border-b border-[#E5EAF1]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="flex items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="text-2xl font-bold text-[#082B65]">Lowongan Terbaru</h2>
              <p className="text-sm text-[#687386] mt-1">
                Daftar lowongan aktif yang telah melalui proses moderasi.
              </p>
            </div>
            <Link
              to="/lowongan"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#082B65] hover:text-[#FF8A00] whitespace-nowrap"
            >
              <span>Jelajahi Semua</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {loading ? (
            <LoadingSkeleton rows={3} variant="cards" />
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

      <section className="bg-[#F3F6FA] border-b border-[#E5EAF1]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="flex items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="text-2xl font-bold text-[#082B65]">Perusahaan Terverifikasi</h2>
              <p className="text-sm text-[#687386] mt-1">
                Profil instansi dan perusahaan yang telah diverifikasi identitasnya oleh tim kami.
              </p>
            </div>
            <Link
              to="/perusahaan"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#082B65] hover:text-[#FF8A00] whitespace-nowrap"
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

      <section className="bg-white border-b border-[#E5EAF1]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5">
              <h2 className="text-2xl font-bold text-[#082B65]">
                Cara Menggunakan CariKerjaan.web.id
              </h2>
              <p className="mt-2 text-sm text-[#687386] leading-relaxed">
                Dirancang agar pencari kerja dan penerbit lowongan dapat terhubung secara cepat, terstruktur, dan aman.
              </p>
            </div>
            <div className="lg:col-span-7 divide-y divide-[#E5EAF1] border border-[#E5EAF1] rounded-xl bg-white">
              <div className="p-5 flex gap-4">
                <span className="text-sm font-mono font-bold text-[#FF8A00] shrink-0">01.</span>
                <div>
                  <h3 className="text-base font-bold text-[#182338]">
                    Cari Lowongan Sesuai Keahlian & Lokasi
                  </h3>
                  <p className="text-sm text-[#687386] mt-1 leading-relaxed">
                    Gunakan filter provinsi, kabupaten/kota, pendidikan, jenis pekerjaan, dan sistem kerja tanpa harus login terlebih dahulu.
                  </p>
                </div>
              </div>
              <div className="p-5 flex gap-4">
                <span className="text-sm font-mono font-bold text-[#FF8A00] shrink-0">02.</span>
                <div>
                  <h3 className="text-base font-bold text-[#182338]">
                    Lengkapi Profil Pencari Kerja
                  </h3>
                  <p className="text-sm text-[#687386] mt-1 leading-relaxed">
                    Daftar dengan Google sebagai Pencari Kerja, lengkapi data diri dan foto formal, serta simpan CV secara privat jika diperlukan.
                  </p>
                </div>
              </div>
              <div className="p-5 flex gap-4">
                <span className="text-sm font-mono font-bold text-[#FF8A00] shrink-0">03.</span>
                <div>
                  <h3 className="text-base font-bold text-[#182338]">
                    Lamar Langsung ke WhatsApp Perusahaan
                  </h3>
                  <p className="text-sm text-[#687386] mt-1 leading-relaxed">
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
              className="px-6 py-3 rounded-lg bg-[#FF8A00] text-white text-sm font-semibold hover:bg-[#E67C00] transition-colors whitespace-nowrap"
            >
              Pasang Lowongan Sekarang
            </Link>
          </div>
        </div>
      </section>

      <section className="bg-white border-b border-[#E5EAF1]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-[#082B65]">Artikel Karir Terbaru</h2>
              <Link
                to="/artikel"
                className="text-sm font-semibold text-[#082B65] hover:text-[#FF8A00]"
              >
                Semua Artikel
              </Link>
            </div>
            {articles.length === 0 ? (
              <div className="border border-[#E5EAF1] rounded-xl p-6 bg-[#F3F6FA] text-sm text-[#687386]">
                Belum ada artikel yang diterbitkan saat ini.
              </div>
            ) : (
              <div className="space-y-4">
                {articles.map((art) => (
                  <article
                    key={art.id}
                    className="border border-[#E5EAF1] rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row gap-4 bg-white"
                  >
                    {art.thumbnailUrl && (
                      <img
                        src={art.thumbnailUrl}
                        alt={art.title}
                        className="w-full sm:w-36 h-24 object-cover rounded-lg border border-[#E5EAF1] shrink-0"
                        referrerPolicy="no-referrer"
                      />
                    )}
                    <div className="min-w-0">
                      <p className="text-xs text-[#687386]">
                        {art.author} · {formatIndonesianDate(art.publishedAt || art.createdAt)}
                      </p>
                      <Link
                        to={`/artikel/${art.slug}`}
                        className="block text-base font-bold text-[#182338] hover:text-[#082B65] mt-1"
                      >
                        {art.title}
                      </Link>
                      <p className="text-sm text-[#687386] mt-1 line-clamp-2">{art.summary}</p>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-5">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-[#082B65]">Pengumuman Terbaru</h2>
              <Link
                to="/pengumuman"
                className="text-sm font-semibold text-[#082B65] hover:text-[#FF8A00]"
              >
                Semua Pengumuman
              </Link>
            </div>
            {announcements.length === 0 ? (
              <div className="border border-[#E5EAF1] rounded-xl p-6 bg-[#F3F6FA] text-sm text-[#687386]">
                Belum ada pengumuman resmi terbaru.
              </div>
            ) : (
              <div className="border border-[#E5EAF1] rounded-xl divide-y divide-[#E5EAF1] bg-white">
                {announcements.map((ann) => (
                  <div key={ann.id} className="p-4">
                    <div className="flex items-center gap-2 text-xs text-[#687386]">
                      <Megaphone className="w-3.5 h-3.5 text-[#FF8A00]" />
                      <span className="capitalize font-semibold text-[#082B65]">
                        Prioritas {ann.priority}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{formatIndonesianDate(ann.publishedAt || ann.createdAt)}</span>
                    </div>
                    <Link
                      to={`/pengumuman/${ann.slug}`}
                      className="block text-sm font-bold text-[#182338] hover:text-[#082B65] mt-1.5"
                    >
                      {ann.title}
                    </Link>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-6 border border-[#E5EAF1] rounded-xl p-5 bg-[#F3F6FA]">
              <div className="flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-[#082B65] shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-bold text-[#182338]">
                    Waspada Penipuan Rekrutmen
                  </h3>
                  <p className="text-xs text-[#687386] mt-1 leading-relaxed">
                    Jangan pernah membayar biaya administrasi atau transfer uang dalam proses rekrutmen. Laporkan lowongan mencurigakan secara langsung.
                  </p>
                  <Link
                    to="/laporan"
                    className="inline-block mt-2.5 text-xs font-semibold text-[#082B65] hover:text-[#FF8A00]"
                  >
                    Buka Halaman Pelaporan
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
