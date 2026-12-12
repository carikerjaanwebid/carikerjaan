import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Megaphone } from 'lucide-react';
import { SITE_CONFIG } from '../config/site';
import {
  getAnnouncementBySlug,
  getPublishedAnnouncements,
} from '../services/firestoreService';
import type { AnnouncementItem } from '../types/models';
import { formatIndonesianDate, sanitizeRichHtml } from '../utils/format';
import { InlineAdSlot } from '../components/common/AdManager';
import { Breadcrumb } from '../components/common/Breadcrumb';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorState } from '../components/common/ErrorState';
import { LoadingSkeleton } from '../components/common/LoadingSkeleton';
import { SeoHead } from '../components/common/SeoHead';
import { useSsrData } from '../ssr/SsrDataContext';

export function AnnouncementsPage() {
  const ssrData = useSsrData();
  const hasSsrAnnouncements = Boolean(ssrData && Array.isArray(ssrData.announcements));

  const [items, setItems] = useState<AnnouncementItem[]>(() => ssrData?.announcements || []);
  const [loading, setLoading] = useState(!hasSsrAnnouncements);

  useEffect(() => {
    let active = true;
    getPublishedAnnouncements(30)
      .then((res) => {
        if (active) setItems(res);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const announcementsSchema = [
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'Pengumuman Resmi CariKerjaan.web.id',
      url: `${SITE_CONFIG.domain}/pengumuman`,
      description: 'Informasi dan pengumuman resmi terbaru dari pengelola CariKerjaan.web.id.',
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Beranda', item: `${SITE_CONFIG.domain}/beranda` },
        { '@type': 'ListItem', position: 2, name: 'Pengumuman', item: `${SITE_CONFIG.domain}/pengumuman` },
      ],
    },
  ];

  return (
    <>
      <SeoHead
        title="Pengumuman Resmi"
        description="Informasi dan pengumuman resmi terbaru dari pengelola CariKerjaan.web.id."
        canonicalPath="/pengumuman"
        structuredData={announcementsSchema}
      />

      <section className="bg-[#F3F6FA] dark:bg-slate-900 border-b border-[#E5EAF1] dark:border-slate-800 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Breadcrumb items={[{ label: 'Beranda', to: '/beranda' }, { label: 'Pengumuman' }]} />
          <h1 className="text-2xl sm:text-3xl font-bold text-[#082B65] dark:text-white">
            Pengumuman Resmi
          </h1>
          <p className="text-sm text-[#687386] dark:text-slate-400 mt-1">
            Pemberitahuan penting terkait operasional layanan, pembaruan sistem, dan informasi rekrutmen.
          </p>
        </div>
      </section>

      <InlineAdSlot placement="inline_top" pageKey="announcements" />

      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {loading ? (
          <LoadingSkeleton rows={3} variant="cards" label="Memuat pengumuman resmi..." />
        ) : items.length === 0 ? (
          <EmptyState
            title="Belum Ada Pengumuman"
            description="Pengumuman resmi yang diterbitkan administrator akan tampil di sini."
          />
        ) : (
          <div className="space-y-4">
            {items.map((item) => (
              <article
                key={item.id}
                className="border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-start gap-5"
              >
                {item.imageUrl && (
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    className="w-full sm:w-52 h-auto object-contain rounded-lg border border-[#E5EAF1] dark:border-slate-800 bg-[#F3F6FA] dark:bg-slate-800 shrink-0"
                    referrerPolicy="no-referrer"
                  />
                )}
                <div className="flex-1">
                  <div className="flex items-center gap-2 text-xs text-[#687386] dark:text-slate-400">
                    <Megaphone className="w-3.5 h-3.5 text-[#FF8A00]" />
                    <span className="capitalize font-semibold text-[#082B65] dark:text-blue-300">
                      Prioritas {item.priority}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{formatIndonesianDate(item.publishedAt || item.createdAt)}</span>
                  </div>
                  <Link
                    to={`/pengumuman/${item.slug}`}
                    className="block text-lg font-bold text-[#182338] dark:text-white hover:text-[#082B65] dark:hover:text-blue-400 mt-1.5"
                  >
                    {item.title}
                  </Link>
                  <Link
                    to={`/pengumuman/${item.slug}`}
                    className="inline-block mt-3 text-sm font-semibold text-[#082B65] dark:text-blue-400 hover:text-[#FF8A00]"
                  >
                    Baca Pengumuman
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <InlineAdSlot placement="inline_bottom" pageKey="announcements" />
    </>
  );
}

export function AnnouncementDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const ssrData = useSsrData();
  const hasSsrResolution = Boolean(
    ssrData && (ssrData.announcement || ssrData.notFound || ssrData.fetchFailed)
  );

  const [item, setItem] = useState<AnnouncementItem | null>(() => ssrData?.announcement ?? null);
  const [loading, setLoading] = useState(!hasSsrResolution);
  const [notFound, setNotFound] = useState(() => Boolean(ssrData?.notFound));
  const [fetchError, setFetchError] = useState<string | null>(() =>
    ssrData?.fetchFailed ? 'Gagal memuat pengumuman. Silakan coba lagi.' : null
  );
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    let active = true;
    if (!slug) {
      setLoading(false);
      setNotFound(true);
      return;
    }
    if (!ssrData?.announcement && !ssrData?.notFound) {
      setLoading(true);
    }
    setFetchError(null);
    getAnnouncementBySlug(slug)
      .then((found) => {
        if (!active) return;
        if (!found) {
          setItem(null);
          setNotFound(true);
        } else {
          setNotFound(false);
          setItem(found);
        }
      })
      .catch((err) => {
        if (!active) return;
        if (!ssrData?.announcement) {
          setFetchError(
            err instanceof Error ? err.message : 'Gagal memuat pengumuman. Silakan coba lagi.'
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug, reloadTick, ssrData]);

  if (loading && !item && !notFound) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <LoadingSkeleton variant="detail" label="Memuat pengumuman..." />
      </div>
    );
  }

  if (fetchError && !item) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <SeoHead
          title="Pengumuman Resmi — CariKerjaan.web.id"
          description="Pengumuman resmi CariKerjaan.web.id."
          canonicalPath={`/pengumuman/${slug || ''}`}
          noindex={false}
        />
        <ErrorState
          message={fetchError}
          onRetry={() => setReloadTick((prev) => prev + 1)}
        />
      </div>
    );
  }

  if (notFound || !item) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <SeoHead
          title="Pengumuman Tidak Ditemukan"
          description="Pengumuman tidak tersedia."
          canonicalPath={`/pengumuman/${slug || ''}`}
          noindex
        />
        <EmptyState
          title="Pengumuman Tidak Ditemukan"
          description="Pengumuman yang Anda cari tidak tersedia atau telah berakhir."
          actionLabel="Lihat Semua Pengumuman"
          actionTo="/pengumuman"
        />
      </div>
    );
  }

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Beranda', item: `${SITE_CONFIG.domain}/beranda` },
      { '@type': 'ListItem', position: 2, name: 'Pengumuman', item: `${SITE_CONFIG.domain}/pengumuman` },
      {
        '@type': 'ListItem',
        position: 3,
        name: item.title,
        item: `${SITE_CONFIG.domain}/pengumuman/${item.slug}`,
      },
    ],
  };

  return (
    <>
      <SeoHead
        title={item.title}
        description={`Pengumuman resmi CariKerjaan.web.id: ${item.title}`}
        canonicalPath={`/pengumuman/${item.slug}`}
        ogType="article"
        ogImage={item.imageUrl || undefined}
        structuredData={breadcrumbSchema}
      />

      <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
        <Breadcrumb
          items={[
            { label: 'Beranda', to: '/beranda' },
            { label: 'Pengumuman', to: '/pengumuman' },
            { label: item.title },
          ]}
        />

        <header className="pb-6 border-b border-[#E5EAF1] dark:border-slate-800">
          <p className="text-xs font-semibold text-[#FF8A00] capitalize">
            Prioritas {item.priority} · {formatIndonesianDate(item.publishedAt || item.createdAt)}
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#082B65] dark:text-white mt-2">
            {item.title}
          </h1>
        </header>

        {item.imageUrl && (
          <div className="my-6 rounded-xl overflow-hidden border border-[#E5EAF1] dark:border-slate-800 bg-[#F3F6FA] dark:bg-slate-900">
            <img
              src={item.imageUrl}
              alt={item.title}
              className="w-full h-auto object-contain mx-auto"
              referrerPolicy="no-referrer"
            />
          </div>
        )}

        <div
          className="mt-6 prose-editorial"
          dangerouslySetInnerHTML={{ __html: sanitizeRichHtml(item.content) }}
        />
      </article>
    </>
  );
}
