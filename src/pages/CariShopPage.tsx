import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowUpDown,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { CariShopProductCard } from '../components/carishop/CariShopProductCard';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorState } from '../components/common/ErrorState';
import { SeoHead } from '../components/common/SeoHead';
import { SITE_CONFIG } from '../config/site';
import {
  getPublicCarishopCategories,
  getPublicCarishopProducts,
} from '../services/firestoreService';
import { useSsrData } from '../ssr/SsrDataContext';
import type { CarishopCategory, CarishopProduct } from '../types/models';

type SortOption = 'terbaru' | 'harga_terendah' | 'unggulan';

export function CariShopPage() {
  const ssrData = useSsrData();
  const hasSsrCarishop = Boolean(ssrData && Array.isArray(ssrData.carishopProducts));

  const [categories, setCategories] = useState<CarishopCategory[]>(
    () => ssrData?.carishopCategories || []
  );
  const [products, setProducts] = useState<CarishopProduct[]>(
    () => ssrData?.carishopProducts || []
  );
  const [loading, setLoading] = useState(!hasSsrCarishop);
  const [error, setError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('all');
  const [sortBy, setSortBy] = useState<SortOption>('terbaru');
  const [onlyFeatured, setOnlyFeatured] = useState(false);

  const loadStorefrontData = useCallback(async (silent = false) => {
    if (!silent) {
      setLoading(true);
    }
    setError(null);
    try {
      const [cats, prods] = await Promise.all([
        getPublicCarishopCategories(),
        getPublicCarishopProducts(200),
      ]);
      setCategories(cats);
      setProducts(prods);
    } catch (err) {
      if (!silent) {
        setError(
          err instanceof Error
            ? err.message
            : 'Gagal memuat daftar produk CariShop. Silakan coba lagi.'
        );
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStorefrontData(hasSsrCarishop);
  }, [loadStorefrontData, hasSsrCarishop]);

  const categoryNameMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const c of categories) {
      map.set(c.id, c.name);
    }
    return map;
  }, [categories]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = products.filter((item) => {
      if (selectedCategoryId !== 'all' && item.categoryId !== selectedCategoryId) {
        return false;
      }
      if (onlyFeatured && !item.isFeatured) {
        return false;
      }
      if (q) {
        const hay = `${item.name} ${item.label || ''} ${item.categoryName || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'unggulan') {
      return [...list].sort((a, b) => {
        if (a.isFeatured !== b.isFeatured) return a.isFeatured ? -1 : 1;
        return (b.createdAt || '').localeCompare(a.createdAt || '');
      });
    }

    if (sortBy === 'harga_terendah') {
      return [...list].sort((a, b) => {
        const priceA = typeof a.price === 'number' && a.price > 0 ? a.price : Number.POSITIVE_INFINITY;
        const priceB = typeof b.price === 'number' && b.price > 0 ? b.price : Number.POSITIVE_INFINITY;
        if (priceA !== priceB) return priceA - priceB;
        return (b.createdAt || '').localeCompare(a.createdAt || '');
      });
    }

    return [...list].sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
  }, [products, searchQuery, selectedCategoryId, onlyFeatured, sortBy]);

  const featuredProducts = useMemo(
    () => products.filter((p) => p.isFeatured),
    [products]
  );

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategoryId('all');
    setOnlyFeatured(false);
    setSortBy('terbaru');
  };

  const carishopSchema = [
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'CariShop — TikTok Shop Picks',
      url: `${SITE_CONFIG.domain}/carishop`,
      description:
        'Temukan Produk Menarik Pilihan Kami. Berbagai pilihan produk menarik dari TikTok Shop, dikurasi oleh CariKerjaan.web.id.',
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Beranda', item: `${SITE_CONFIG.domain}/beranda` },
        { '@type': 'ListItem', position: 2, name: 'CariShop', item: `${SITE_CONFIG.domain}/carishop` },
      ],
    },
  ];

  return (
    <>
      <SeoHead
        title="CariShop — TikTok Shop Picks & Produk Pilihan"
        description="Temukan Produk Menarik Pilihan Kami. Berbagai pilihan produk menarik dari TikTok Shop, dikurasi untuk kamu di CariKerjaan.web.id."
        canonicalPath="/carishop"
        ogImage={`${SITE_CONFIG.domain}/assets/aistudio/20261211_234749_87a942fb.png`}
        structuredData={carishopSchema}
      />

      {/* Dedicated CariShop Top Storefront Header */}
      <div className="bg-white dark:bg-slate-950 border-b border-[#E5EAF1] dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-5 flex flex-col gap-4">
          {/* Top Centered Brand Logo */}
          <div className="flex flex-col items-center text-center">
            <Link
              to="/carishop"
              aria-label="CariShop — TikTok Shop Picks"
              className="inline-flex items-center justify-center dark:bg-white dark:px-4 dark:py-2 dark:rounded-xl"
            >
              <img
                src="/assets/aistudio/20261211_234749_87a942fb.png"
                alt="CariShop — TikTok Shop Picks"
                className="h-24 sm:h-32 md:h-36 w-auto max-w-[90vw] object-contain mx-auto"
              />
            </Link>
            <p className="text-xs sm:text-sm text-[#687386] dark:text-slate-400 mt-1.5">
              Temukan Produk Menarik Pilihan Kami.
            </p>
          </div>

          {/* Search & Back to CariKerjaan Row */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
            <div className="relative flex-1 sm:max-w-md">
              <Search className="w-4 h-4 text-[#687386] dark:text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari nama produk..."
                aria-label="Cari nama produk di CariShop"
                className="w-full pl-9 pr-8 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-900 text-sm text-[#182338] dark:text-slate-100 placeholder:text-[#94A3B8] focus:outline-none focus:border-[#082B65] dark:focus:border-blue-400"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Hapus kata kunci pencarian"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#687386] hover:text-[#182338] dark:hover:text-white"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <Link
              to="/beranda"
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-[#082B65] dark:text-slate-200 hover:bg-[#F3F6FA] dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Kembali ke CariKerjaan</span>
            </Link>
          </div>

          {/* Dynamic Firestore Category Navigation */}
          <nav
            aria-label="Kategori produk CariShop"
            className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
          >
            <button
              type="button"
              onClick={() => setSelectedCategoryId('all')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors shrink-0 ${
                selectedCategoryId === 'all'
                  ? 'bg-[#082B65] dark:bg-blue-700 text-white'
                  : 'bg-[#F3F6FA] dark:bg-slate-900 text-[#475569] dark:text-slate-300 hover:text-[#082B65] dark:hover:text-white'
              }`}
            >
              Semua Produk
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategoryId(cat.id)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors shrink-0 ${
                  selectedCategoryId === cat.id
                    ? 'bg-[#082B65] dark:bg-blue-700 text-white'
                    : 'bg-[#F3F6FA] dark:bg-slate-900 text-[#475569] dark:text-slate-300 hover:text-[#082B65] dark:hover:text-white'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#F7F9FC] via-white to-[#FFF7ED] dark:from-slate-900 dark:via-slate-950 dark:to-slate-900 border-b border-[#E5EAF1] dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#FF8A00]">
              CariShop · TikTok Shop Picks
            </p>
            <h1 className="text-2xl sm:text-4xl font-bold text-[#082B65] dark:text-white tracking-tight leading-tight">
              Temukan Produk <span className="text-[#FF8A00]">Favoritmu.</span>
            </h1>
            <p className="text-sm sm:text-base text-[#475569] dark:text-slate-300 leading-relaxed">
              Berbagai pilihan produk menarik dari TikTok Shop, dikurasi untuk kamu.
            </p>
          </div>
        </div>
      </section>

      {/* Main Catalog Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
        {/* Filter & Sort Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#E5EAF1] dark:border-slate-800">
          <div className="flex items-center gap-3 flex-wrap">
            <p className="text-sm font-semibold text-[#182338] dark:text-slate-200 tabular-nums">
              {loading
                ? 'Memuat katalog produk...'
                : `${filteredProducts.length} produk ditampilkan`}
            </p>
            {featuredProducts.length > 0 && (
              <button
                type="button"
                onClick={() => setOnlyFeatured((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                  onlyFeatured
                    ? 'bg-[#FFF7ED] dark:bg-amber-950/50 border-[#FF8A00] text-[#C2410C] dark:text-amber-300'
                    : 'bg-white dark:bg-slate-900 border-[#E5EAF1] dark:border-slate-700 text-[#475569] dark:text-slate-300 hover:border-[#082B65]/40'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 text-[#FF8A00]" />
                <span>Produk Unggulan ({featuredProducts.length})</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <ArrowUpDown className="w-4 h-4 text-[#687386] dark:text-slate-400 shrink-0" />
            <label htmlFor="carishop-sort" className="text-xs font-medium text-[#687386] dark:text-slate-400">
              Urutkan:
            </label>
            <select
              id="carishop-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="px-3 py-1.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm font-medium text-[#182338] dark:text-slate-100 focus:outline-none focus:border-[#082B65]"
            >
              <option value="terbaru">Produk Terbaru</option>
              <option value="harga_terendah">Harga Terendah</option>
              <option value="unggulan">Produk Unggulan</option>
            </select>
          </div>
        </div>

        {/* Error / Loading / Empty / Product Grid */}
        {error ? (
          <ErrorState message={error} onRetry={loadStorefrontData} />
        ) : loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3.5 sm:gap-5">
            {Array.from({ length: 10 }).map((_, idx) => (
              <div
                key={idx}
                className="border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 overflow-hidden animate-pulse"
              >
                <div className="aspect-square bg-[#E5EAF1] dark:bg-slate-800" />
                <div className="p-3 sm:p-4 space-y-2.5">
                  <div className="h-3 w-1/3 bg-[#E5EAF1] dark:bg-slate-800 rounded" />
                  <div className="h-4 w-5/6 bg-[#E5EAF1] dark:bg-slate-800 rounded" />
                  <div className="h-4 w-1/2 bg-[#E5EAF1] dark:bg-slate-800 rounded" />
                  <div className="h-9 w-full bg-[#E5EAF1] dark:bg-slate-800 rounded-lg mt-2" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <EmptyState
            title="Belum ada produk yang cocok"
            description={
              products.length === 0
                ? 'Katalog CariShop sedang dikurasi oleh tim kami. Silakan kembali beberapa saat lagi.'
                : 'Tidak ditemukan produk sesuai kata kunci atau kategori yang dipilih.'
            }
            actionLabel={products.length > 0 ? 'Reset Filter Produk' : 'Kembali ke Beranda'}
            onAction={products.length > 0 ? resetFilters : undefined}
          />
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3.5 sm:gap-5">
            {filteredProducts.map((product) => (
              <CariShopProductCard
                key={product.id}
                product={product}
                categoryLabel={
                  categoryNameMap.get(product.categoryId) || product.categoryName || ''
                }
              />
            ))}
          </div>
        )}

        {/* Affiliate & Independence Notice */}
        <aside className="border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-[#F8FAFC] dark:bg-slate-900/70 p-4 sm:p-5 text-xs text-[#687386] dark:text-slate-400 leading-relaxed">
          <p className="font-semibold text-[#182338] dark:text-slate-200 mb-1">
            Informasi Katalog & Tautan Produk
          </p>
          <p>
            CariShop merupakan fitur kurasi rekomendasi produk pilihan dari CariKerjaan.web.id dan bukan bagian atau layanan resmi dari TikTok. Beberapa tautan produk mengarah ke halaman TikTok Shop melalui tautan afiliasi. Harga, ketersediaan stok, dan promo akhir mengikuti halaman resmi penjual di TikTok Shop saat pembelian dilakukan.
          </p>
        </aside>
      </main>
    </>
  );
}
