import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Megaphone } from 'lucide-react';
import {
  getAnnouncementBySlug,
  getPublishedAnnouncements,
} from '../services/firestoreService';
import type { AnnouncementItem } from '../types/models';
import { formatIndonesianDate, sanitizeRichHtml } from '../utils/format';
import { Breadcrumb } from '../components/common/Breadcrumb';
import { EmptyState } from '../components/common/EmptyState';
import { LoadingSkeleton } from '../components/common/LoadingSkeleton';
import { SeoHead } from '../components/common/SeoHead';

export function AnnouncementsPage() {
  const [items, setItems] = useState<AnnouncementItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getPublishedAnnouncements(30)
      .then(setItems)
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <SeoHead
        title="Pengumuman Resmi"
        description="Informasi dan pengumuman resmi terbaru dari pengelola CariKerjaan.web.id."
        canonicalPath="/pengumuman"
      />

      <section className="bg-[#F3F6FA] border-b border-[#E5EAF1] py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Breadcrumb items={[{ label: 'Beranda', to: '/beranda' }, { label: 'Pengumuman' }]} />
          <h1 className="text-2xl sm:text-3xl font-bold text-[#082B65]">Pengumuman Resmi</h1>
          <p className="text-sm text-[#687386] mt-1">
            Pemberitahuan penting terkait operasional layanan, pembaruan sistem, dan informasi rekrutmen.
          </p>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {loading ? (
          <LoadingSkeleton rows={3} variant="cards" />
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
                className="border border-[#E5EAF1] rounded-xl bg-white p-5 sm:p-6 flex flex-col sm:flex-row gap-5"
              >
                {item.imageUrl && (
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    className="w-full sm:w-44 h-28 object-cover rounded-lg border border-[#E5EAF1] shrink-0"
                    referrerPolicy="no-referrer"
                  />
                )}
                <div className="flex-1">
                  <div className="flex items-center gap-2 text-xs text-[#687386]">
                    <Megaphone className="w-3.5 h-3.5 text-[#FF8A00]" />
                    <span className="capitalize font-semibold text-[#082B65]">
                      Prioritas {item.priority}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{formatIndonesianDate(item.publishedAt || item.createdAt)}</span>
                  </div>
                  <Link
                    to={`/pengumuman/${item.slug}`}
                    className="block text-lg font-bold text-[#182338] hover:text-[#082B65] mt-1.5"
                  >
                    {item.title}
                  </Link>
                  <Link
                    to={`/pengumuman/${item.slug}`}
                    className="inline-block mt-3 text-sm font-semibold text-[#082B65] hover:text-[#FF8A00]"
                  >
                    Baca Pengumuman
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </>
  );
}

export function AnnouncementDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [item, setItem] = useState<AnnouncementItem | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) {
      setLoading(false);
      return;
    }
    getAnnouncementBySlug(slug)
      .then(setItem)
      .catch(() => setItem(null))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <LoadingSkeleton variant="detail" />
      </div>
    );
  }

  if (!item) {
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

  return (
    <>
      <SeoHead
        title={item.title}
        description={`Pengumuman resmi CariKerjaan.web.id: ${item.title}`}
        canonicalPath={`/pengumuman/${item.slug}`}
      />

      <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
        <Breadcrumb
          items={[
            { label: 'Beranda', to: '/beranda' },
            { label: 'Pengumuman', to: '/pengumuman' },
            { label: item.title },
          ]}
        />

        <header className="pb-6 border-b border-[#E5EAF1]">
          <p className="text-xs font-semibold text-[#FF8A00] capitalize">
            Prioritas {item.priority} · {formatIndonesianDate(item.publishedAt || item.createdAt)}
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#082B65] mt-2">
            {item.title}
          </h1>
        </header>

        {item.imageUrl && (
          <div className="my-6 rounded-xl overflow-hidden border border-[#E5EAF1]">
            <img
              src={item.imageUrl}
              alt={item.title}
              className="w-full max-h-[420px] object-cover"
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
