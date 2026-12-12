import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ExternalLink,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import { Breadcrumb } from '../components/common/Breadcrumb';
import { CariShopProductCard } from '../components/carishop/CariShopProductCard';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorState } from '../components/common/ErrorState';
import { LoadingSkeleton } from '../components/common/LoadingSkeleton';
import { SeoHead } from '../components/common/SeoHead';
import { SITE_CONFIG } from '../config/site';
import {
  getCarishopProductBySlug,
  getPublicCarishopCategories,
  getPublicCarishopProducts,
  recordCarishopClick,
} from '../services/firestoreService';
import { useSsrData } from '../ssr/SsrDataContext';
import type { CarishopCategory, CarishopProduct } from '../types/models';
import { formatRupiah, isSafeHttpUrl } from '../utils/format';

export function CariShopDetailPage() {
  const { slug = '' } = useParams<{ slug: string }>();
  const ssrData = useSsrData();
  const hasSsrResolution = Boolean(
    ssrData && (ssrData.carishopProduct || ssrData.notFound || ssrData.fetchFailed)
  );

  const [product, setProduct] = useState<CarishopProduct | null>(
    () => ssrData?.carishopProduct ?? null
  );
  const [categories, setCategories] = useState<CarishopCategory[]>(
    () => ssrData?.carishopCategories || []
  );
  const [relatedProducts, setRelatedProducts] = useState<CarishopProduct[]>(
    () => ssrData?.carishopRelated || []
  );
  const [loading, setLoading] = useState(!hasSsrResolution);
  const [notFound, setNotFound] = useState(() => Boolean(ssrData?.notFound));
  const [error, setError] = useState<string | null>(() =>
    ssrData?.fetchFailed ? 'Gagal memuat detail produk CariShop.' : null
  );
  const [imgError, setImgError] = useState(false);

  const loadDetail = useCallback(async (silent = false) => {
    if (!slug) {
      setLoading(false);
      setNotFound(true);
      return;
    }
    if (!silent) {
      setLoading(true);
    }
    setError(null);
    setImgError(false);
    try {
      const [found, cats, allPublished] = await Promise.all([
        getCarishopProductBySlug(slug),
        getPublicCarishopCategories(),
        getPublicCarishopProducts(24),
      ]);
      setCategories(cats);
      if (!found) {
        setProduct(null);
        setRelatedProducts([]);
        setNotFound(true);
      } else {
        setNotFound(false);
        setProduct(found);
        const sameCategory = allPublished.filter(
          (p) => p.id !== found.id && p.categoryId === found.categoryId
        );
        const others = allPublished.filter(
          (p) => p.id !== found.id && p.categoryId !== found.categoryId
        );
        setRelatedProducts([...sameCategory, ...others].slice(0, 5));
      }
    } catch (err) {
      if (!silent) {
        setError(
          err instanceof Error ? err.message : 'Gagal memuat detail produk CariShop.'
        );
      }
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    loadDetail(Boolean(ssrData?.carishopProduct));
  }, [loadDetail, ssrData]);

  const categoryNameMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const c of categories) {
      map.set(c.id, c.name);
    }
    return map;
  }, [categories]);

  if (loading && !product && !notFound) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <LoadingSkeleton rows={4} />
      </div>
    );
  }

  if (error && !product) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <SeoHead
          title="Produk Pilihan — CariShop TikTok Shop Picks"
          description="Produk kurasi pilihan di CariShop CariKerjaan.web.id."
          canonicalPath={`/carishop/${slug}`}
          ogImage={`${SITE_CONFIG.domain}/assets/aistudio/20261211_234749_87a942fb.png`}
          noindex={false}
        />
        <ErrorState message={error} onRetry={() => loadDetail(false)} />
      </div>
    );
  }

  if (notFound || !product) {
    return (
      <>
        <SeoHead
          title="Produk Tidak Ditemukan — CariShop"
          description="Produk yang Anda cari tidak tersedia atau telah disembunyikan."
          canonicalPath={`/carishop/${slug}`}
          ogImage={`${SITE_CONFIG.domain}/assets/aistudio/20261211_234749_87a942fb.png`}
          noindex
        />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <EmptyState
            title="Produk Tidak Ditemukan"
            description="Produk yang Anda cari mungkin sudah tidak tersedia atau tautannya telah diperbarui."
            actionLabel="Kembali ke CariShop"
            actionTo="/carishop"
          />
        </div>
      </>
    );
  }

  const categoryLabel =
    categoryNameMap.get(product.categoryId) || product.categoryName || 'Produk Pilihan';
  const hasValidPrice = typeof product.price === 'number' && product.price > 0;
  const hasDiscount =
    hasValidPrice &&
    typeof product.originalPrice === 'number' &&
    product.originalPrice > (product.price || 0);

  const safeTargetUrl = isSafeHttpUrl(product.affiliateUrl) ? product.affiliateUrl : '#';
  const safeImageUrl = !imgError && isSafeHttpUrl(product.imageUrl) ? product.imageUrl : '';

  const productSchema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description:
      product.description ||
      `${product.name} — Rekomendasi produk pilihan CariShop di CariKerjaan.web.id.`,
    url: `${SITE_CONFIG.domain}/carishop/${product.slug}`,
    ...(product.imageUrl ? { image: [product.imageUrl] } : {}),
    ...(categoryLabel ? { category: categoryLabel } : {}),
    ...(hasValidPrice
      ? {
          offers: {
            '@type': 'Offer',
            priceCurrency: 'IDR',
            price: product.price,
            availability: 'https://schema.org/InStock',
            url: `${SITE_CONFIG.domain}/carishop/${product.slug}`,
          },
        }
      : {}),
  };

  const breadcrumbSchema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Beranda', item: `${SITE_CONFIG.domain}/beranda` },
      { '@type': 'ListItem', position: 2, name: 'CariShop', item: `${SITE_CONFIG.domain}/carishop` },
      {
        '@type': 'ListItem',
        position: 3,
        name: product.name,
        item: `${SITE_CONFIG.domain}/carishop/${product.slug}`,
      },
    ],
  };

  return (
    <>
      <SeoHead
        title={`${product.name} — CariShop TikTok Shop Picks`}
        description={
          product.description?.slice(0, 160) ||
          `${product.name} — Pilihan produk menarik dari TikTok Shop di CariShop CariKerjaan.web.id.`
        }
        canonicalPath={`/carishop/${product.slug}`}
        ogImage={
          product.imageUrl ||
          `${SITE_CONFIG.domain}/assets/aistudio/20261211_234749_87a942fb.png`
        }
        structuredData={[productSchema, breadcrumbSchema]}
      />

      <div className="bg-white dark:bg-slate-950 border-b border-[#E5EAF1] dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 space-y-3">
          <div className="flex justify-center">
            <Link
              to="/carishop"
              aria-label="CariShop — TikTok Shop Picks"
              className="inline-flex items-center justify-center dark:bg-white dark:px-4 dark:py-2 dark:rounded-xl"
            >
              <img
                src="/assets/aistudio/20261211_234749_87a942fb.png"
                alt="CariShop — TikTok Shop Picks"
                className="h-20 sm:h-28 md:h-32 w-auto max-w-[90vw] object-contain mx-auto"
              />
            </Link>
          </div>
          <div className="flex items-center justify-between gap-3">
            <Link
              to="/carishop"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#082B65] dark:text-blue-300 hover:text-[#FF8A00] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Kembali ke Katalog CariShop</span>
            </Link>

            <Link
              to="/beranda"
              className="text-xs font-medium text-[#687386] dark:text-slate-400 hover:text-[#082B65] dark:hover:text-white"
            >
              CariKerjaan.web.id
            </Link>
          </div>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-12">
        <Breadcrumb
          items={[
            { label: 'Beranda', to: '/beranda' },
            { label: 'CariShop', to: '/carishop' },
            { label: product.name },
          ]}
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Product Image */}
          <div className="lg:col-span-5 border border-[#E5EAF1] dark:border-slate-800 rounded-2xl bg-[#F8FAFC] dark:bg-slate-900 overflow-hidden aspect-square flex items-center justify-center">
            {safeImageUrl ? (
              <img
                src={safeImageUrl}
                alt={product.name}
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="flex flex-col items-center justify-center text-[#94A3B8] dark:text-slate-500 gap-2 p-8">
                <ShoppingBag className="w-14 h-14 stroke-[1.4]" />
                <span className="text-sm font-medium">Foto Produk Belum Tersedia</span>
              </div>
            )}
          </div>

          {/* Product Information */}
          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-2.5">
              <div className="flex items-center gap-2.5 flex-wrap text-xs font-semibold">
                <span className="text-[#082B65] dark:text-blue-300">{categoryLabel}</span>
                {product.label?.trim() && (
                  <>
                    <span className="text-[#CBD5E1] dark:text-slate-700">·</span>
                    <span className="px-2.5 py-0.5 rounded bg-[#082B65] text-white">
                      {product.label.trim()}
                    </span>
                  </>
                )}
                {product.isFeatured && (
                  <>
                    <span className="text-[#CBD5E1] dark:text-slate-700">·</span>
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded bg-[#FFF7ED] dark:bg-amber-950/50 text-[#C2410C] dark:text-amber-300 border border-[#FED7AA] dark:border-amber-800">
                      <Sparkles className="w-3.5 h-3.5 text-[#FF8A00]" />
                      Produk Pilihan
                    </span>
                  </>
                )}
              </div>

              <h1 className="text-2xl sm:text-3xl font-bold text-[#082B65] dark:text-white leading-tight">
                {product.name}
              </h1>
            </div>

            {/* Pricing */}
            <div className="border-y border-[#E5EAF1] dark:border-slate-800 py-4">
              {hasValidPrice ? (
                <div className="flex flex-wrap items-baseline gap-3">
                  <span className="text-2xl sm:text-3xl font-bold text-[#082B65] dark:text-white tabular-nums">
                    {formatRupiah(product.price)}
                  </span>
                  {hasDiscount && (
                    <span className="text-base text-[#94A3B8] dark:text-slate-500 line-through tabular-nums">
                      {formatRupiah(product.originalPrice)}
                    </span>
                  )}
                </div>
              ) : (
                <p className="text-sm font-medium text-[#475569] dark:text-slate-300">
                  Harga terbaru dapat dilihat langsung pada halaman TikTok Shop produk ini.
                </p>
              )}
            </div>

            {/* Primary CTA */}
            <div className="space-y-3">
              <a
                href={safeTargetUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => recordCarishopClick(product.id)}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-xl bg-[#FF8A00] text-white text-sm sm:text-base font-bold hover:bg-[#E67C00] transition-colors shadow-sm"
              >
                <ShoppingBag className="w-5 h-5" />
                <span>Beli Sekarang di TikTok Shop</span>
                <ExternalLink className="w-4 h-4" />
              </a>
              <p className="text-xs text-[#687386] dark:text-slate-400">
                Tombol ini akan membuka tautan produk di tab baru sehingga Anda tetap dapat menjelajahi CariShop.
              </p>
            </div>

            {/* Description */}
            <div className="space-y-2 pt-2">
              <h2 className="text-base font-bold text-[#182338] dark:text-white">
                Deskripsi Produk
              </h2>
              {product.description ? (
                <p className="text-sm text-[#475569] dark:text-slate-300 leading-relaxed whitespace-pre-line">
                  {product.description}
                </p>
              ) : (
                <p className="text-sm text-[#687386] dark:text-slate-400">
                  Detail spesifikasi lengkap tersedia pada halaman resmi penjual di TikTok Shop.
                </p>
              )}
            </div>

            <div className="border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-[#F8FAFC] dark:bg-slate-900/60 p-4 text-xs text-[#687386] dark:text-slate-400 leading-relaxed">
              Tautan produk di atas merupakan tautan afiliasi rekomendasi CariShop. CariShop tidak berafiliasi secara resmi dengan TikTok, dan harga/stok mengikuti informasi penjual saat transaksi berlangsung.
            </div>
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <section className="space-y-5 pt-4 border-t border-[#E5EAF1] dark:border-slate-800">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-lg sm:text-xl font-bold text-[#082B65] dark:text-white">
                Produk Pilihan Lainnya
              </h2>
              <Link
                to="/carishop"
                className="text-xs sm:text-sm font-semibold text-[#FF8A00] hover:underline"
              >
                Lihat Semua Produk
              </Link>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3.5 sm:gap-5">
              {relatedProducts.map((item) => (
                <CariShopProductCard
                  key={item.id}
                  product={item}
                  categoryLabel={
                    categoryNameMap.get(item.categoryId) || item.categoryName || ''
                  }
                />
              ))}
            </div>
          </section>
        )}
      </main>
    </>
  );
}
