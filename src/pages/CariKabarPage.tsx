import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Check, Copy, Newspaper, Share2, Tag } from 'lucide-react';
import { SITE_CONFIG } from '../config/site';
import {
  getActiveNewsCategories,
  getNewsBySlug,
  getPublishedNews,
} from '../services/firestoreService';
import type { NewsCategoryItem, NewsItem } from '../types/models';
import { formatIndonesianDate, sanitizeRichHtml } from '../utils/format';
import { splitHtmlAtParagraph } from '../utils/adSchedule';
import { InArticleScrollAd } from '../components/common/AdManager';
import { Breadcrumb } from '../components/common/Breadcrumb';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorState } from '../components/common/ErrorState';
import { LoadingSkeleton } from '../components/common/LoadingSkeleton';
import { SeoHead } from '../components/common/SeoHead';
import { useSsrData } from '../ssr/SsrDataContext';

export function CariKabarPage() {
  const ssrData = useSsrData();
  const hasSsrNews = Boolean(ssrData && Array.isArray(ssrData.newsList));

  const [newsList, setNewsList] = useState<NewsItem[]>(() => ssrData?.newsList || []);
  const [categories, setCategories] = useState<NewsCategoryItem[]>(
    () => ssrData?.newsCategories || []
  );
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(!hasSsrNews);

  useEffect(() => {
    let active = true;
    Promise.all([
      getPublishedNews(50).catch(() => null),
      getActiveNewsCategories().catch(() => null),
    ])
      .then(([newsData, catData]) => {
        if (!active) return;
        if (newsData) setNewsList(newsData);
        if (catData) setCategories(catData);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredNews = useMemo(() => {
    return newsList.filter((item) => {
      if (selectedCategory !== 'all' && item.categoryId !== selectedCategory) {
        return false;
      }
      if (searchQuery.trim()) {
        const needle = searchQuery.toLowerCase();
        const hay = `${item.title} ${item.summary} ${item.categoryName} ${item.author}`.toLowerCase();
        if (!hay.includes(needle)) return false;
      }
      return true;
    });
  }, [newsList, selectedCategory, searchQuery]);

  const cariKabarSchema = [
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'CariKabar — Portal Berita Indonesia',
      url: `${SITE_CONFIG.domain}/carikabar`,
      description:
        'Baca berita terbaru, kabar ketenagakerjaan, ekonomi, dan informasi pilihan di portal berita CariKabar CariKerjaan.web.id.',
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Beranda', item: `${SITE_CONFIG.domain}/beranda` },
        { '@type': 'ListItem', position: 2, name: 'CariKabar', item: `${SITE_CONFIG.domain}/carikabar` },
      ],
    },
  ];

  return (
    <>
      <SeoHead
        title="CariKabar — Berita Terkini, Dunia Kerja & Informasi Indonesia"
        description="Baca berita terbaru, kabar ketenagakerjaan, ekonomi, dan informasi pilihan di portal berita CariKabar CariKerjaan.web.id."
        keywords="carikabar, berita terbaru, berita indonesia, kabar kerja, informasi terkini, carikerjaan"
        canonicalPath="/carikabar"
        structuredData={cariKabarSchema}
      />

      <section className="bg-[#F3F6FA] dark:bg-slate-900 border-b border-[#E5EAF1] dark:border-slate-800 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <Breadcrumb items={[{ label: 'Beranda', to: '/beranda' }, { label: 'CariKabar' }]} />
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#FF8A00] mb-1">
                <Newspaper className="w-4 h-4" />
                <span>Portal Berita Resmi CariKerjaan.web.id</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold text-[#082B65] dark:text-white">
                CariKabar — Berita & Informasi Terkini
              </h1>
              <p className="text-sm text-[#687386] dark:text-slate-400 mt-1">
                Kabar terbaru seputar dunia kerja, ekonomi, pendidikan, teknologi, dan informasi publik Indonesia.
              </p>
            </div>
            <div className="w-full md:w-72">
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari berita CariKabar..."
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-[#182338] dark:text-slate-100"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                selectedCategory === 'all'
                  ? 'bg-[#082B65] text-white'
                  : 'bg-white dark:bg-slate-800 border border-[#E5EAF1] dark:border-slate-700 text-[#182338] dark:text-slate-300 hover:border-[#082B65]/40'
              }`}
            >
              Semua Kategori
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                  selectedCategory === cat.id
                    ? 'bg-[#082B65] text-white'
                    : 'bg-white dark:bg-slate-800 border border-[#E5EAF1] dark:border-slate-700 text-[#182338] dark:text-slate-300 hover:border-[#082B65]/40'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {loading ? (
          <LoadingSkeleton rows={3} variant="cards" label="Memuat berita CariKabar..." />
        ) : filteredNews.length === 0 ? (
          <EmptyState
            title="Belum Ada Berita di Kategori Ini"
            description="Berita yang diterbitkan oleh administrator melalui CMS CariKabar akan muncul di sini."
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredNews.map((item) => (
              <article
                key={item.id}
                className={`border border-[#E5EAF1] dark:border-slate-800 ${
                  item.imageUrl ? 'rounded-t-none rounded-b-xl' : 'rounded-xl'
                } bg-white dark:bg-slate-900 overflow-hidden flex flex-col justify-between`}
              >
                <div>
                  {item.imageUrl && (
                    <Link
                      to={`/carikabar/${item.slug}`}
                      className="block rounded-none bg-[#F3F6FA] dark:bg-slate-800 border-b border-[#E5EAF1] dark:border-slate-800"
                    >
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        className="w-full h-auto object-contain rounded-none"
                        referrerPolicy="no-referrer"
                      />
                    </Link>
                  )}
                  <div className="p-5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-[#F3F6FA] dark:bg-slate-800 text-[#082B65] dark:text-blue-300 font-semibold">
                        <Tag className="w-3 h-3" />
                        {item.categoryName}
                      </span>
                      <span className="text-[#687386] dark:text-slate-400">
                        {formatIndonesianDate(item.publishedAt || item.createdAt)}
                      </span>
                    </div>
                    <Link
                      to={`/carikabar/${item.slug}`}
                      className="block text-lg font-bold text-[#182338] dark:text-white hover:text-[#082B65] dark:hover:text-blue-400 mt-2.5 leading-snug"
                    >
                      {item.title}
                    </Link>
                    <p className="text-sm text-[#687386] dark:text-slate-400 mt-2 line-clamp-3 leading-relaxed">
                      {item.summary}
                    </p>
                  </div>
                </div>
                <div className="px-5 pb-5 flex items-center justify-between text-xs">
                  <span className="text-[#687386] dark:text-slate-400">{item.author}</span>
                  <Link
                    to={`/carikabar/${item.slug}`}
                    className="text-sm font-semibold text-[#082B65] dark:text-blue-400 hover:text-[#FF8A00]"
                  >
                    Baca Berita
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

export function CariKabarDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const ssrData = useSsrData();
  const hasSsrResolution = Boolean(
    ssrData && (ssrData.newsItem || ssrData.notFound || ssrData.fetchFailed)
  );

  const [newsItem, setNewsItem] = useState<NewsItem | null>(() => ssrData?.newsItem ?? null);
  const [loading, setLoading] = useState(!hasSsrResolution);
  const [notFound, setNotFound] = useState(() => Boolean(ssrData?.notFound));
  const [fetchError, setFetchError] = useState<string | null>(() =>
    ssrData?.fetchFailed ? 'Gagal memuat berita CariKabar. Silakan coba lagi.' : null
  );
  const [reloadTick, setReloadTick] = useState(0);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    if (!slug) {
      setLoading(false);
      setNotFound(true);
      return;
    }
    if (!ssrData?.newsItem && !ssrData?.notFound) {
      setLoading(true);
    }
    setFetchError(null);
    getNewsBySlug(slug)
      .then((found) => {
        if (!active) return;
        if (!found) {
          setNewsItem(null);
          setNotFound(true);
        } else {
          setNotFound(false);
          setNewsItem(found);
        }
      })
      .catch((err) => {
        if (!active) return;
        if (!ssrData?.newsItem) {
          setFetchError(
            err instanceof Error ? err.message : 'Gagal memuat berita CariKabar. Silakan coba lagi.'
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

  if (loading && !newsItem && !notFound) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <LoadingSkeleton variant="detail" label="Memuat berita CariKabar..." />
      </div>
    );
  }

  if (fetchError && !newsItem) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <SeoHead
          title="Berita CariKabar — CariKerjaan.web.id"
          description="Berita terbaru dan informasi dunia kerja di CariKabar CariKerjaan.web.id."
          canonicalPath={`/carikabar/${slug || ''}`}
          noindex={false}
        />
        <ErrorState
          message={fetchError}
          onRetry={() => setReloadTick((prev) => prev + 1)}
        />
      </div>
    );
  }

  if (notFound || !newsItem) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <SeoHead
          title="Berita Tidak Ditemukan"
          description="Berita CariKabar yang Anda cari tidak tersedia."
          canonicalPath={`/carikabar/${slug || ''}`}
          noindex
        />
        <EmptyState
          title="Berita Tidak Ditemukan"
          description="Berita tersebut mungkin belum diterbitkan atau alamat URL berubah."
          actionLabel="Kembali ke CariKabar"
          actionTo="/carikabar"
        />
      </div>
    );
  }

  const shareUrl = `${SITE_CONFIG.domain}/carikabar/${newsItem.slug}`;
  const whatsappShareUrl = `https://wa.me/?text=${encodeURIComponent(`${newsItem.title}\n\nBaca selengkapnya di CariKabar:\n${shareUrl}`)}`;

  const newsSchema = {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    headline: newsItem.metaTitle || newsItem.title,
    description: newsItem.metaDescription || newsItem.summary,
    articleSection: newsItem.categoryName,
    ...(newsItem.imageUrl ? { image: [newsItem.imageUrl] } : {}),
    datePublished: newsItem.publishedAt || newsItem.createdAt,
    dateModified: newsItem.updatedAt || newsItem.publishedAt || newsItem.createdAt,
    author: {
      '@type': 'Person',
      name: newsItem.author,
    },
    publisher: {
      '@type': 'Organization',
      name: SITE_CONFIG.name,
      logo: {
        '@type': 'ImageObject',
        url: `${SITE_CONFIG.domain}/favicon-192x192.png`,
      },
    },
    mainEntityOfPage: shareUrl,
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Beranda', item: `${SITE_CONFIG.domain}/beranda` },
      { '@type': 'ListItem', position: 2, name: 'CariKabar', item: `${SITE_CONFIG.domain}/carikabar` },
      {
        '@type': 'ListItem',
        position: 3,
        name: newsItem.title,
        item: shareUrl,
      },
    ],
  };

  const handleCopy = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(shareUrl).then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
      });
    }
  };

  return (
    <>
      <SeoHead
        title={newsItem.metaTitle || newsItem.title}
        description={newsItem.metaDescription || newsItem.summary}
        keywords={
          newsItem.keywords ||
          `${newsItem.title}, ${newsItem.categoryName}, carikabar, carikerjaan`
        }
        canonicalPath={`/carikabar/${newsItem.slug}`}
        ogType="article"
        ogImage={newsItem.imageUrl || `${SITE_CONFIG.domain}${SITE_CONFIG.logoHorizontal}`}
        structuredData={[newsSchema, breadcrumbSchema]}
      />

      <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
        <Breadcrumb
          items={[
            { label: 'Beranda', to: '/beranda' },
            { label: 'CariKabar', to: '/carikabar' },
            { label: newsItem.title },
          ]}
        />

        <header className="space-y-3 pb-6 border-b border-[#E5EAF1] dark:border-slate-800">
          <div className="flex items-center gap-2 flex-wrap text-xs">
            <span className="px-2.5 py-1 rounded-md bg-[#F3F6FA] dark:bg-slate-800 text-[#082B65] dark:text-blue-300 font-semibold">
              {newsItem.categoryName}
            </span>
            <span className="text-[#687386] dark:text-slate-400">
              {newsItem.author} · {formatIndonesianDate(newsItem.publishedAt || newsItem.createdAt)}
            </span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-[#082B65] dark:text-white leading-tight">
            {newsItem.title}
          </h1>
          <p className="text-base text-[#687386] dark:text-slate-300 leading-relaxed">
            {newsItem.summary}
          </p>

          <div className="flex items-center gap-2.5 flex-wrap pt-2">
            <a
              href={whatsappShareUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#15803D] text-white text-xs font-semibold hover:opacity-90"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>Bagikan ke WhatsApp</span>
            </a>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-[#182338] dark:text-slate-200 hover:bg-[#F3F6FA] dark:hover:bg-slate-700"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-[#15803D]" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Tautan Tersalin' : 'Salin URL Berita'}</span>
            </button>
          </div>
        </header>

        {newsItem.imageUrl && (
          <div className="my-6 rounded-none overflow-hidden border border-[#E5EAF1] dark:border-slate-800 bg-[#F3F6FA] dark:bg-slate-900">
            <img
              src={newsItem.imageUrl}
              alt={newsItem.title}
              className="w-full h-auto object-contain mx-auto rounded-none"
              referrerPolicy="no-referrer"
            />
          </div>
        )}

        {(() => {
          const cleanHtml = sanitizeRichHtml(newsItem.content);
          const parts = splitHtmlAtParagraph(cleanHtml, 2);
          if (!parts) {
            return (
              <>
                <div
                  className="mt-6 prose-editorial"
                  dangerouslySetInnerHTML={{ __html: cleanHtml }}
                />
                <InArticleScrollAd pageKey="carikabar" />
              </>
            );
          }
          return (
            <>
              <div
                className="mt-6 prose-editorial"
                dangerouslySetInnerHTML={{ __html: parts.before }}
              />
              <InArticleScrollAd pageKey="carikabar" />
              <div
                className="prose-editorial"
                dangerouslySetInnerHTML={{ __html: parts.after }}
              />
            </>
          );
        })()}
      </article>
    </>
  );
}
