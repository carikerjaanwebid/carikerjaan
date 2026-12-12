import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { SITE_CONFIG } from '../config/site';
import { getArticleBySlug, getPublishedArticles } from '../services/firestoreService';
import type { ArticleItem } from '../types/models';
import { formatIndonesianDate, sanitizeRichHtml } from '../utils/format';
import { splitHtmlAtParagraph } from '../utils/adSchedule';
import { InArticleScrollAd, InlineAdSlot } from '../components/common/AdManager';
import { Breadcrumb } from '../components/common/Breadcrumb';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorState } from '../components/common/ErrorState';
import { LoadingSkeleton } from '../components/common/LoadingSkeleton';
import { SeoHead } from '../components/common/SeoHead';
import { useSsrData } from '../ssr/SsrDataContext';

export function ArticlesPage() {
  const ssrData = useSsrData();
  const hasSsrArticles = Boolean(ssrData && Array.isArray(ssrData.articles));

  const [articles, setArticles] = useState<ArticleItem[]>(() => ssrData?.articles || []);
  const [loading, setLoading] = useState(!hasSsrArticles);

  useEffect(() => {
    let active = true;
    getPublishedArticles(30)
      .then((res) => {
        if (active) setArticles(res);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const articlesSchema = [
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'Artikel & Panduan Karir CariKerjaan.web.id',
      url: `${SITE_CONFIG.domain}/artikel`,
      description:
        'Kumpulan artikel karir, panduan melamar kerja, persiapan wawancara, dan tips profesional dari CariKerjaan.web.id.',
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Beranda', item: `${SITE_CONFIG.domain}/beranda` },
        { '@type': 'ListItem', position: 2, name: 'Artikel', item: `${SITE_CONFIG.domain}/artikel` },
      ],
    },
  ];

  return (
    <>
      <SeoHead
        title="Artikel & Panduan Karir"
        description="Kumpulan artikel karir, panduan melamar kerja, persiapan wawancara, dan tips profesional dari CariKerjaan.web.id."
        canonicalPath="/artikel"
        structuredData={articlesSchema}
      />

      <section className="bg-[#F3F6FA] dark:bg-slate-900 border-b border-[#E5EAF1] dark:border-slate-800 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Breadcrumb items={[{ label: 'Beranda', to: '/beranda' }, { label: 'Artikel' }]} />
          <h1 className="text-2xl sm:text-3xl font-bold text-[#082B65] dark:text-white">
            Artikel & Panduan Karir
          </h1>
          <p className="text-sm text-[#687386] dark:text-slate-400 mt-1">
            Wawasan seputar dunia kerja, penyusunan lamaran, dan pengembangan profesional.
          </p>
        </div>
      </section>

      <InlineAdSlot placement="inline_top" pageKey="articles" />

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {loading ? (
          <LoadingSkeleton rows={3} variant="cards" label="Memuat artikel karir..." />
        ) : articles.length === 0 ? (
          <EmptyState
            title="Belum Ada Artikel Diterbitkan"
            description="Artikel panduan karir yang diterbitkan melalui CMS admin akan muncul di halaman ini."
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {articles.map((art) => (
              <article
                key={art.id}
                className={`border border-[#E5EAF1] dark:border-slate-800 ${
                  art.thumbnailUrl ? 'rounded-t-none rounded-b-xl' : 'rounded-xl'
                } bg-white dark:bg-slate-900 overflow-hidden flex flex-col justify-between`}
              >
                <div>
                  {art.thumbnailUrl && (
                    <Link
                      to={`/artikel/${art.slug}`}
                      className="block rounded-none bg-[#F3F6FA] dark:bg-slate-800 border-b border-[#E5EAF1] dark:border-slate-800"
                    >
                      <img
                        src={art.thumbnailUrl}
                        alt={art.title}
                        className="w-full h-auto object-contain rounded-none"
                        referrerPolicy="no-referrer"
                      />
                    </Link>
                  )}
                  <div className="p-5">
                    <p className="text-xs text-[#687386] dark:text-slate-400">
                      {art.author} · {formatIndonesianDate(art.publishedAt || art.createdAt)}
                    </p>
                    <Link
                      to={`/artikel/${art.slug}`}
                      className="block text-lg font-bold text-[#182338] dark:text-white hover:text-[#082B65] dark:hover:text-blue-400 mt-2 leading-snug"
                    >
                      {art.title}
                    </Link>
                    <p className="text-sm text-[#687386] dark:text-slate-400 mt-2 line-clamp-3 leading-relaxed">
                      {art.summary}
                    </p>
                  </div>
                </div>
                <div className="px-5 pb-5">
                  <Link
                    to={`/artikel/${art.slug}`}
                    className="text-sm font-semibold text-[#082B65] dark:text-blue-400 hover:text-[#FF8A00]"
                  >
                    Baca Selengkapnya
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <InlineAdSlot placement="inline_bottom" pageKey="articles" />
    </>
  );
}

export function ArticleDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const ssrData = useSsrData();
  const hasSsrResolution = Boolean(
    ssrData && (ssrData.article || ssrData.notFound || ssrData.fetchFailed)
  );

  const [article, setArticle] = useState<ArticleItem | null>(() => ssrData?.article ?? null);
  const [loading, setLoading] = useState(!hasSsrResolution);
  const [notFound, setNotFound] = useState(() => Boolean(ssrData?.notFound));
  const [fetchError, setFetchError] = useState<string | null>(() =>
    ssrData?.fetchFailed ? 'Gagal memuat artikel. Silakan coba lagi.' : null
  );
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    let active = true;
    if (!slug) {
      setLoading(false);
      setNotFound(true);
      return;
    }
    if (!ssrData?.article && !ssrData?.notFound) {
      setLoading(true);
    }
    setFetchError(null);
    getArticleBySlug(slug)
      .then((found) => {
        if (!active) return;
        if (!found) {
          setArticle(null);
          setNotFound(true);
        } else {
          setNotFound(false);
          setArticle(found);
        }
      })
      .catch((err) => {
        if (!active) return;
        if (!ssrData?.article) {
          setFetchError(
            err instanceof Error ? err.message : 'Gagal memuat artikel. Silakan coba lagi.'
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

  if (loading && !article && !notFound) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <LoadingSkeleton variant="detail" label="Memuat artikel..." />
      </div>
    );
  }

  if (fetchError && !article) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <SeoHead
          title="Artikel Karir — CariKerjaan.web.id"
          description="Artikel karir dan panduan melamar kerja di CariKerjaan.web.id."
          canonicalPath={`/artikel/${slug || ''}`}
          noindex={false}
        />
        <ErrorState
          message={fetchError}
          onRetry={() => setReloadTick((prev) => prev + 1)}
        />
      </div>
    );
  }

  if (notFound || !article) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <SeoHead
          title="Artikel Tidak Ditemukan"
          description="Artikel yang Anda cari tidak tersedia."
          canonicalPath={`/artikel/${slug || ''}`}
          noindex
        />
        <EmptyState
          title="Artikel Tidak Ditemukan"
          description="Artikel tersebut mungkin belum diterbitkan atau sudah dihapus."
          actionLabel="Lihat Daftar Artikel"
          actionTo="/artikel"
        />
      </div>
    );
  }

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.metaTitle || article.title,
    description: article.metaDescription || article.summary,
    ...(article.thumbnailUrl ? { image: article.thumbnailUrl } : {}),
    datePublished: article.publishedAt || article.createdAt,
    dateModified: article.updatedAt || article.publishedAt || article.createdAt,
    author: {
      '@type': 'Person',
      name: article.author,
    },
    publisher: {
      '@type': 'Organization',
      name: SITE_CONFIG.name,
      logo: {
        '@type': 'ImageObject',
        url: `${SITE_CONFIG.domain}/favicon-192x192.png`,
      },
    },
    mainEntityOfPage: `${SITE_CONFIG.domain}/artikel/${article.slug}`,
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Beranda', item: `${SITE_CONFIG.domain}/beranda` },
      { '@type': 'ListItem', position: 2, name: 'Artikel', item: `${SITE_CONFIG.domain}/artikel` },
      {
        '@type': 'ListItem',
        position: 3,
        name: article.title,
        item: `${SITE_CONFIG.domain}/artikel/${article.slug}`,
      },
    ],
  };

  return (
    <>
      <SeoHead
        title={article.metaTitle || article.title}
        description={article.metaDescription || article.summary}
        keywords={article.keywords}
        canonicalPath={`/artikel/${article.slug}`}
        ogType="article"
        ogImage={article.thumbnailUrl || `${SITE_CONFIG.domain}${SITE_CONFIG.logoHorizontal}`}
        structuredData={[articleSchema, breadcrumbSchema]}
      />

      <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
        <Breadcrumb
          items={[
            { label: 'Beranda', to: '/beranda' },
            { label: 'Artikel', to: '/artikel' },
            { label: article.title },
          ]}
        />

        <header className="space-y-3 pb-6 border-b border-[#E5EAF1] dark:border-slate-800">
          <p className="text-xs text-[#687386] dark:text-slate-400">
            {article.author} · {formatIndonesianDate(article.publishedAt || article.createdAt)}
          </p>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-[#082B65] dark:text-white leading-tight">
            {article.title}
          </h1>
          <p className="text-base text-[#687386] dark:text-slate-300 leading-relaxed">
            {article.summary}
          </p>
        </header>

        {article.thumbnailUrl && (
          <div className="my-6 rounded-none overflow-hidden border border-[#E5EAF1] dark:border-slate-800 bg-[#F3F6FA] dark:bg-slate-900">
            <img
              src={article.thumbnailUrl}
              alt={article.title}
              className="w-full h-auto object-contain mx-auto rounded-none"
              referrerPolicy="no-referrer"
            />
          </div>
        )}

        {(() => {
          const cleanHtml = sanitizeRichHtml(article.content);
          const parts = splitHtmlAtParagraph(cleanHtml, 2);
          if (!parts) {
            return (
              <>
                <div
                  className="mt-6 prose-editorial"
                  dangerouslySetInnerHTML={{ __html: cleanHtml }}
                />
                <InArticleScrollAd pageKey="articles" />
              </>
            );
          }
          return (
            <>
              <div
                className="mt-6 prose-editorial"
                dangerouslySetInnerHTML={{ __html: parts.before }}
              />
              <InArticleScrollAd pageKey="articles" />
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
