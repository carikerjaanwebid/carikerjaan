import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  Globe,
  MapPin,
  MessageCircle,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { SITE_CONFIG } from '../config/site';
import { Breadcrumb } from '../components/common/Breadcrumb';
import { SeoHead } from '../components/common/SeoHead';

const FOUNDER_WHATSAPP_URL =
  'https://wa.me/6282379474173?text=' +
  encodeURIComponent(
    'Halo Logis Denis Prabowo, saya ingin menghubungi terkait kerja sama dengan carikerjaan.web.id.'
  );

export function FounderPage() {
  const founderSchema = [
    {
      '@context': 'https://schema.org',
      '@type': 'ProfilePage',
      url: `${SITE_CONFIG.domain}/founder`,
      name: 'Profil Founder CariKerjaan.web.id — Logis Denis Prabowo',
      mainEntity: {
        '@type': 'Person',
        name: 'Logis Denis Prabowo',
        birthDate: '2008-02-08',
        birthPlace: {
          '@type': 'Place',
          name: 'Indramayu, Jawa Barat, Indonesia',
        },
        jobTitle: 'Founder & Pengembang',
        worksFor: {
          '@type': 'Organization',
          name: 'CariKerjaan.web.id',
          url: SITE_CONFIG.domain,
        },
        url: `${SITE_CONFIG.domain}/founder`,
        image: `${SITE_CONFIG.domain}/assets/aistudio/file_000000007af48207907fdba170b3c31b_e51bede6.png`,
        sameAs: [SITE_CONFIG.domain, FOUNDER_WHATSAPP_URL],
      },
    },
  ];

  return (
    <>
      <SeoHead
        title="Founder CariKerjaan.web.id — Logis Denis Prabowo"
        description="Profil resmi Logis Denis Prabowo (Indramayu, 08 Februari 2008), Founder dan pengembang platform portal lowongan kerja Indonesia carikerjaan.web.id. Hubungi kerja sama via WhatsApp."
        keywords="Logis Denis Prabowo, founder carikerjaan.web.id, pendiri carikerjaan, pembuat carikerjaan, kerja sama carikerjaan, Indramayu"
        canonicalPath="/founder"
        ogImage={`${SITE_CONFIG.domain}/assets/aistudio/file_000000007af48207907fdba170b3c31b_e51bede6.png`}
        structuredData={founderSchema}
      />

      <section className="bg-[#F3F6FA] dark:bg-slate-900 border-b border-[#E5EAF1] dark:border-slate-800 py-10 transition-colors">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <Breadcrumb items={[{ label: 'Beranda', to: '/beranda' }, { label: 'Founder' }]} />
          <p className="text-xs font-semibold text-[#FF8A00] mb-1">
            Profil Pendiri & Pengembang Platform
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold text-[#082B65] dark:text-white">
            Logis Denis Prabowo
          </h1>
          <p className="text-base text-[#687386] dark:text-slate-300 mt-2 max-w-2xl leading-relaxed">
            Founder dan pengembang di balik portal lowongan kerja serta berita ketenagakerjaan Indonesia{' '}
            <strong className="text-[#182338] dark:text-white">carikerjaan.web.id</strong>.
          </p>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          <div className="md:col-span-5">
            <div className="border border-[#E5EAF1] dark:border-slate-800 rounded-2xl bg-[#F3F6FA] dark:bg-slate-900 overflow-hidden">
              <img
                src="/assets/aistudio/file_000000007af48207907fdba170b3c31b_e51bede6.png"
                alt="Logis Denis Prabowo — Founder carikerjaan.web.id"
                className="w-full h-auto object-contain block"
              />
            </div>
          </div>

          <div className="md:col-span-7 space-y-6">
            <div className="border border-[#E5EAF1] dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900 p-6 sm:p-8 space-y-5">
              <h2 className="text-xl font-bold text-[#082B65] dark:text-white">
                Identitas & Kontak Kerja Sama
              </h2>

              <dl className="divide-y divide-[#E5EAF1] dark:divide-slate-800 text-sm">
                <div className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <dt className="text-[#687386] dark:text-slate-400 inline-flex items-center gap-2 font-medium">
                    <UserCheck className="w-4 h-4 text-[#082B65] dark:text-blue-400 shrink-0" />
                    <span>Nama</span>
                  </dt>
                  <dd className="font-bold text-[#182338] dark:text-white">
                    Logis Denis Prabowo
                  </dd>
                </div>

                <div className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <dt className="text-[#687386] dark:text-slate-400 inline-flex items-center gap-2 font-medium">
                    <Calendar className="w-4 h-4 text-[#082B65] dark:text-blue-400 shrink-0" />
                    <span>Tempat, Tanggal Lahir</span>
                  </dt>
                  <dd className="font-semibold text-[#182338] dark:text-white">
                    Indramayu, 08 Februari 2008
                  </dd>
                </div>

                <div className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <dt className="text-[#687386] dark:text-slate-400 inline-flex items-center gap-2 font-medium">
                    <Globe className="w-4 h-4 text-[#082B65] dark:text-blue-400 shrink-0" />
                    <span>Founder</span>
                  </dt>
                  <dd className="font-semibold text-[#082B65] dark:text-blue-400">
                    <Link to="/beranda" className="hover:underline">
                      carikerjaan.web.id
                    </Link>
                  </dd>
                </div>

                <div className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <dt className="text-[#687386] dark:text-slate-400 inline-flex items-center gap-2 font-medium">
                    <MapPin className="w-4 h-4 text-[#082B65] dark:text-blue-400 shrink-0" />
                    <span>Asal Daerah</span>
                  </dt>
                  <dd className="font-semibold text-[#182338] dark:text-white">
                    Indramayu, Jawa Barat, Indonesia
                  </dd>
                </div>

                <div className="pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <dt className="text-[#687386] dark:text-slate-400 font-medium">
                      Kerja Sama
                    </dt>
                    <dd className="text-base font-bold text-[#182338] dark:text-white tabular-nums mt-0.5">
                      082379474173
                    </dd>
                  </div>
                  <a
                    href={FOUNDER_WHATSAPP_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-sm font-semibold transition-colors whitespace-nowrap"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>WhatsApp</span>
                  </a>
                </div>
              </dl>
            </div>

            <div className="border border-[#E5EAF1] dark:border-slate-800 rounded-2xl bg-[#F3F6FA] dark:bg-slate-900 p-6 space-y-3">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#082B65] dark:text-blue-400">
                <ShieldCheck className="w-4 h-4 text-[#FF8A00]" />
                <span>Misi Membangun carikerjaan.web.id</span>
              </div>
              <p className="text-sm text-[#182338] dark:text-slate-200 leading-relaxed">
                <strong>carikerjaan.web.id</strong> dibangun oleh Logis Denis Prabowo untuk menghadirkan akses informasi lowongan kerja Indonesia yang transparan, aman dari penipuan rekrutmen, terverifikasi melalui ID perusahaan CKWI, serta terintegrasi langsung dengan portal berita ketenagakerjaan <strong>CariKabar</strong>.
              </p>
              <div className="pt-2 flex flex-wrap gap-3">
                <Link
                  to="/lowongan"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#082B65] text-white text-xs font-semibold hover:bg-[#06204C] transition-colors"
                >
                  <span>Jelajahi Lowongan</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <Link
                  to="/tentang-kami"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-[#182338] dark:text-slate-200 hover:border-[#082B65]/40 transition-colors"
                >
                  <span>Tentang Platform</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
