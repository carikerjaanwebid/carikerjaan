import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Download,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  FolderPlus,
  MousePointerClick,
  Plus,
  RefreshCw,
  ShoppingBag,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { DashboardStatistic, DataTable } from './AdminComponents';
import { ConfirmationDialog } from '../common/ConfirmationDialog';
import { ImageUploadField } from '../common/FileUploadField';
import { LoadingSkeleton, RealLoadingBar } from '../common/LoadingSkeleton';
import {
  adminDeleteCarishopCategory,
  adminDeleteCarishopProduct,
  adminFetchCarishopData,
  adminFetchCarishopMetadata,
  adminSaveCarishopCategory,
  adminSaveCarishopProduct,
  adminSeedCarishopCategories,
  adminToggleCarishopProductFeatured,
  adminToggleCarishopProductPublish,
} from '../../services/firestoreService';
import type { CarishopCategory, CarishopProduct } from '../../types/models';
import { formatIndonesianDate, formatRupiah, generateSlug, isSafeHttpUrl } from '../../utils/format';

export type CariShopAdminView = 'products' | 'form' | 'categories';

interface CariShopAdminPanelProps {
  view: CariShopAdminView;
  onChangeView: (next: CariShopAdminView) => void;
  adminUid: string;
  adminEmail: string;
  onToast: (msg: string) => void;
}

const inputCls =
  'w-full px-3.5 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 text-[#182338] dark:text-slate-100 text-sm focus:outline-none focus:border-[#082B65] dark:focus:border-blue-400';

const labelCls = 'block text-xs font-semibold text-[#182338] dark:text-slate-200 mb-1';

interface ProductFormState {
  id?: string;
  name: string;
  slug: string;
  affiliateUrl: string;
  imageUrl: string;
  description: string;
  price: string;
  originalPrice: string;
  categoryId: string;
  label: string;
  isFeatured: boolean;
  isPublished: boolean;
}

const EMPTY_PRODUCT_FORM: ProductFormState = {
  name: '',
  slug: '',
  affiliateUrl: '',
  imageUrl: '',
  description: '',
  price: '',
  originalPrice: '',
  categoryId: '',
  label: '',
  isFeatured: false,
  isPublished: true,
};

export function CariShopAdminPanel({
  view,
  onChangeView,
  adminUid,
  adminEmail,
  onToast,
}: CariShopAdminPanelProps) {
  const [categories, setCategories] = useState<CarishopCategory[]>([]);
  const [products, setProducts] = useState<CarishopProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [fetchingMeta, setFetchingMeta] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fetchInfo, setFetchInfo] = useState<{
    type: 'success' | 'warning';
    text: string;
  } | null>(null);

  const [productForm, setProductForm] = useState<ProductFormState>(EMPTY_PRODUCT_FORM);
  const [categoryForm, setCategoryForm] = useState<{
    id?: string;
    name: string;
    slug: string;
    sortOrder: number;
  }>({
    name: '',
    slug: '',
    sortOrder: 1,
  });

  const [confirmTarget, setConfirmTarget] = useState<{
    title: string;
    description: string;
    onConfirm: () => Promise<void>;
  } | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await adminFetchCarishopData();
      setCategories(data.categories);
      setProducts(data.products);
      setProductForm((prev) => {
        if (prev.categoryId || data.categories.length === 0) return prev;
        return { ...prev, categoryId: data.categories[0].id };
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat data CariShop.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const categoryMap = useMemo(() => {
    const map = new Map<string, CarishopCategory>();
    for (const c of categories) {
      map.set(c.id, c);
    }
    return map;
  }, [categories]);

  const productCountByCategory = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of products) {
      counts.set(p.categoryId, (counts.get(p.categoryId) || 0) + 1);
    }
    return counts;
  }, [products]);

  const stats = useMemo(() => {
    const totalClicks = products.reduce((sum, p) => sum + (p.clickCount || 0), 0);
    const publishedCount = products.filter((p) => p.isPublished).length;
    const topProduct =
      products.length > 0
        ? [...products].sort((a, b) => (b.clickCount || 0) - (a.clickCount || 0))[0]
        : null;
    return {
      totalProducts: products.length,
      publishedCount,
      hiddenCount: products.length - publishedCount,
      totalClicks,
      topProduct,
    };
  }, [products]);

  const handleFetchMetadata = async () => {
    setError(null);
    setFetchInfo(null);
    const url = productForm.affiliateUrl.trim();
    if (!isSafeHttpUrl(url)) {
      setError('Masukkan tautan produk TikTok Shop yang valid (diawali https:// atau http://).');
      return;
    }

    setFetchingMeta(true);
    try {
      const meta = await adminFetchCarishopMetadata(url);
      if (!meta.ok) {
        setFetchInfo({
          type: 'warning',
          text:
            meta.warning ||
            meta.error ||
            'Metadata tidak dapat diambil otomatis. Silakan isi data produk secara manual.',
        });
        return;
      }

      setProductForm((prev) => ({
        ...prev,
        name: meta.name || prev.name,
        slug: !prev.id && meta.name ? generateSlug(meta.name) : prev.slug,
        imageUrl: meta.imageUrl || prev.imageUrl,
        description: meta.description || prev.description,
        price: meta.price ? String(meta.price) : prev.price,
        originalPrice: meta.originalPrice ? String(meta.originalPrice) : prev.originalPrice,
      }));

      setFetchInfo({
        type: meta.warning ? 'warning' : 'success',
        text:
          meta.warning ||
          'Data produk berhasil diambil. Periksa pratinjau di bawah sebelum menyimpan.',
      });
    } catch (err) {
      setFetchInfo({
        type: 'warning',
        text:
          err instanceof Error
            ? `${err.message} Anda tetap dapat mengisi detail produk dan mengunggah foto secara manual.`
            : 'Gagal mengambil data produk otomatis. Silakan lengkapi secara manual.',
      });
    } finally {
      setFetchingMeta(false);
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (productForm.name.trim().length < 2) {
      setError('Nama produk minimal 2 karakter.');
      return;
    }
    if (!isSafeHttpUrl(productForm.affiliateUrl.trim())) {
      setError('Tautan produk TikTok Shop wajib diisi dengan URL valid (https:// atau http://).');
      return;
    }
    if (!productForm.categoryId) {
      setError('Pilih kategori produk terlebih dahulu (tambahkan di menu Kategori Produk jika kosong).');
      return;
    }
    if (productForm.imageUrl.trim() && !isSafeHttpUrl(productForm.imageUrl.trim())) {
      setError('URL foto produk harus diawali https:// atau http://.');
      return;
    }

    const numericPrice = productForm.price.trim() ? Number(productForm.price.trim()) : undefined;
    const numericOriginal = productForm.originalPrice.trim()
      ? Number(productForm.originalPrice.trim())
      : undefined;

    if (numericPrice !== undefined && (!Number.isFinite(numericPrice) || numericPrice <= 0)) {
      setError('Harga produk harus berupa angka positif yang valid (atau kosongkan jika tidak ditampilkan).');
      return;
    }
    if (
      numericOriginal !== undefined &&
      (!Number.isFinite(numericOriginal) || numericOriginal <= 0)
    ) {
      setError('Harga sebelum diskon harus berupa angka positif yang valid.');
      return;
    }

    const chosenCat = categoryMap.get(productForm.categoryId);

    setSaving(true);
    try {
      await adminSaveCarishopProduct({
        adminUid,
        adminEmail,
        product: {
          id: productForm.id,
          name: productForm.name,
          slug: productForm.slug || undefined,
          affiliateUrl: productForm.affiliateUrl,
          imageUrl: productForm.imageUrl,
          description: productForm.description,
          price: numericPrice,
          originalPrice: numericOriginal,
          categoryId: productForm.categoryId,
          categoryName: chosenCat?.name || '',
          label: productForm.label,
          isFeatured: productForm.isFeatured,
          isPublished: productForm.isPublished,
        },
      });
      onToast(
        productForm.id
          ? 'Produk CariShop berhasil diperbarui.'
          : 'Produk CariShop baru berhasil disimpan.'
      );
      setProductForm({
        ...EMPTY_PRODUCT_FORM,
        categoryId: categories[0]?.id || '',
      });
      setFetchInfo(null);
      await loadData();
      onChangeView('products');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan produk CariShop.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (categoryForm.name.trim().length < 2) {
      setError('Nama kategori minimal 2 karakter.');
      return;
    }

    setSaving(true);
    try {
      await adminSaveCarishopCategory({
        adminUid,
        adminEmail,
        category: categoryForm,
      });
      onToast(
        categoryForm.id
          ? 'Kategori CariShop berhasil diperbarui.'
          : 'Kategori CariShop baru berhasil ditambahkan.'
      );
      setCategoryForm({
        name: '',
        slug: '',
        sortOrder: categories.length + 1,
      });
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan kategori CariShop.');
    } finally {
      setSaving(false);
    }
  };

  const startEditProduct = (product: CarishopProduct) => {
    setError(null);
    setFetchInfo(null);
    setProductForm({
      id: product.id,
      name: product.name,
      slug: product.slug,
      affiliateUrl: product.affiliateUrl,
      imageUrl: product.imageUrl || '',
      description: product.description || '',
      price: product.price ? String(product.price) : '',
      originalPrice: product.originalPrice ? String(product.originalPrice) : '',
      categoryId: product.categoryId,
      label: product.label || '',
      isFeatured: product.isFeatured,
      isPublished: product.isPublished,
    });
    onChangeView('form');
  };

  return (
    <div className="space-y-6">
      {/* Sub-navigation bar for CariShop admin views */}
      <div className="flex flex-wrap items-center justify-between gap-3 border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-3">
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => onChangeView('products')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
              view === 'products'
                ? 'bg-[#082B65] dark:bg-blue-700 text-white'
                : 'bg-[#F3F6FA] dark:bg-slate-800 text-[#182338] dark:text-slate-200 hover:bg-[#E5EAF1] dark:hover:bg-slate-700'
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Kelola Produk ({products.length})</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setError(null);
              setFetchInfo(null);
              if (!productForm.id) {
                setProductForm({
                  ...EMPTY_PRODUCT_FORM,
                  categoryId: categories[0]?.id || '',
                });
              }
              onChangeView('form');
            }}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
              view === 'form'
                ? 'bg-[#082B65] dark:bg-blue-700 text-white'
                : 'bg-[#F3F6FA] dark:bg-slate-800 text-[#182338] dark:text-slate-200 hover:bg-[#E5EAF1] dark:hover:bg-slate-700'
            }`}
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{productForm.id ? 'Edit Produk' : 'Tambah Produk'}</span>
          </button>

          <button
            type="button"
            onClick={() => onChangeView('categories')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
              view === 'categories'
                ? 'bg-[#082B65] dark:bg-blue-700 text-white'
                : 'bg-[#F3F6FA] dark:bg-slate-800 text-[#182338] dark:text-slate-200 hover:bg-[#E5EAF1] dark:hover:bg-slate-700'
            }`}
          >
            <FolderPlus className="w-3.5 h-3.5" />
            <span>Kategori Produk ({categories.length})</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to="/carishop"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-semibold text-[#082B65] dark:text-blue-300 hover:bg-[#F3F6FA] dark:hover:bg-slate-800"
          >
            <span>Lihat Halaman CariShop</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
          <button
            type="button"
            onClick={loadData}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-semibold text-[#687386] dark:text-slate-300 hover:text-[#182338]"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Muat Ulang</span>
          </button>
        </div>
      </div>

      <RealLoadingBar active={loading || saving || fetchingMeta} />

      {error && (
        <div className="border border-[#FECACA] dark:border-red-900 bg-[#FEF2F2] dark:bg-red-950/40 text-[#B91C1C] dark:text-red-300 rounded-lg px-4 py-3 text-sm font-medium">
          {error}
        </div>
      )}

      {loading ? (
        <LoadingSkeleton rows={4} />
      ) : view === 'products' ? (
        <div className="space-y-6">
          {/* Analytics Summary */}
          <div className="space-y-2.5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <DashboardStatistic
                label="Total Produk CariShop"
                value={stats.totalProducts}
                subtext={`${stats.publishedCount} tampil · ${stats.hiddenCount} disembunyikan`}
              />
              <DashboardStatistic
                label="Total Klik Tombol Beli"
                value={stats.totalClicks}
                subtext="Klik keluar menuju tautan produk"
              />
              <DashboardStatistic
                label="Produk Paling Banyak Diklik"
                value={
                  stats.topProduct ? `${stats.topProduct.clickCount} klik` : 'Belum ada klik'
                }
                subtext={
                  stats.topProduct
                    ? stats.topProduct.name.slice(0, 46)
                    : 'Tambahkan produk untuk mulai melacak'
                }
              />
            </div>
            <p className="text-xs text-[#687386] dark:text-slate-400 flex items-center gap-1.5">
              <MousePointerClick className="w-3.5 h-3.5 shrink-0 text-[#FF8A00]" />
              <span>
                Catatan: Statistik di atas mencatat klik pada tombol &quot;Beli Sekarang&quot; menuju TikTok Shop, bukan data transaksi pembelian atau komisi yang terjadi di platform eksternal.
              </span>
            </p>
          </div>

          {/* Product List Table */}
          <DataTable
            rows={products}
            keyExtractor={(row) => row.id}
            emptyText="Belum ada produk CariShop. Klik 'Tambah Produk' untuk menambahkan rekomendasi pertama."
            columns={[
              {
                key: 'product',
                header: 'Produk',
                render: (row) => (
                  <div className="flex items-start gap-3 min-w-[220px]">
                    {isSafeHttpUrl(row.imageUrl) ? (
                      <img
                        src={row.imageUrl}
                        alt={row.name}
                        referrerPolicy="no-referrer"
                        className="w-12 h-12 rounded-lg object-cover border border-[#E5EAF1] dark:border-slate-700 shrink-0 bg-[#F8FAFC]"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F3F6FA] dark:bg-slate-800 flex items-center justify-center shrink-0 text-[#94A3B8]">
                        <ShoppingBag className="w-5 h-5" />
                      </div>
                    )}
                    <div className="min-w-0 space-y-0.5">
                      <p className="font-semibold text-[#182338] dark:text-white line-clamp-2">
                        {row.name}
                      </p>
                      <div className="flex items-center gap-2 flex-wrap text-xs text-[#687386] dark:text-slate-400">
                        {row.label && (
                          <span className="px-1.5 py-0.5 rounded bg-[#F3F6FA] dark:bg-slate-800 text-[#082B65] dark:text-blue-300 font-medium">
                            {row.label}
                          </span>
                        )}
                        {row.isPublished && (
                          <Link
                            to={`/carishop/${row.slug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[#082B65] dark:text-blue-400 hover:underline"
                          >
                            Buka Halaman
                          </Link>
                        )}
                      </div>
                    </div>
                  </div>
                ),
              },
              {
                key: 'category',
                header: 'Kategori',
                render: (row) => (
                  <span className="text-xs font-medium text-[#182338] dark:text-slate-200 whitespace-nowrap">
                    {categoryMap.get(row.categoryId)?.name || row.categoryName || '-'}
                  </span>
                ),
              },
              {
                key: 'price',
                header: 'Harga',
                render: (row) =>
                  row.price ? (
                    <div className="whitespace-nowrap tabular-nums">
                      <p className="font-semibold text-[#082B65] dark:text-white">
                        {formatRupiah(row.price)}
                      </p>
                      {row.originalPrice && row.originalPrice > row.price && (
                        <p className="text-xs text-[#94A3B8] line-through">
                          {formatRupiah(row.originalPrice)}
                        </p>
                      )}
                    </div>
                  ) : (
                    <span className="text-xs text-[#94A3B8]">Tidak dicantumkan</span>
                  ),
              },
              {
                key: 'status',
                header: 'Status & Pilihan',
                render: (row) => (
                  <div className="space-y-1">
                    <span
                      className={`inline-block px-2 py-0.5 rounded text-xs font-semibold ${
                        row.isPublished
                          ? 'bg-[#DCFCE7] dark:bg-emerald-950/60 text-[#15803D] dark:text-emerald-300'
                          : 'bg-[#F1F5F9] dark:bg-slate-800 text-[#64748B] dark:text-slate-400'
                      }`}
                    >
                      {row.isPublished ? 'Tampil' : 'Disembunyikan'}
                    </span>
                    {row.isFeatured && (
                      <div>
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#FFF7ED] dark:bg-amber-950/50 text-[#C2410C] dark:text-amber-300 text-xs font-semibold">
                          <Sparkles className="w-3 h-3" />
                          Pilihan
                        </span>
                      </div>
                    )}
                  </div>
                ),
              },
              {
                key: 'clicks',
                header: 'Klik',
                align: 'right',
                render: (row) => (
                  <span className="font-bold text-[#082B65] dark:text-white tabular-nums">
                    {row.clickCount || 0}
                  </span>
                ),
              },
              {
                key: 'created',
                header: 'Ditambahkan',
                render: (row) => (
                  <span className="text-xs text-[#687386] dark:text-slate-400 whitespace-nowrap">
                    {row.createdAt ? formatIndonesianDate(row.createdAt) : '-'}
                  </span>
                ),
              },
              {
                key: 'actions',
                header: 'Aksi',
                align: 'right',
                render: (row) => (
                  <div className="flex items-center justify-end gap-1.5 flex-wrap">
                    <button
                      type="button"
                      onClick={() => startEditProduct(row)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-semibold text-[#082B65] dark:text-blue-300 hover:bg-[#F3F6FA] dark:hover:bg-slate-800"
                      title="Edit Produk"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>

                    <button
                      type="button"
                      disabled={saving}
                      onClick={async () => {
                        setSaving(true);
                        try {
                          await adminToggleCarishopProductPublish({
                            adminUid,
                            adminEmail,
                            product: row,
                          });
                          onToast(
                            row.isPublished
                              ? `Produk "${row.name}" disembunyikan.`
                              : `Produk "${row.name}" dipublikasikan ke CariShop.`
                          );
                          await loadData();
                        } catch (err) {
                          setError(err instanceof Error ? err.message : 'Gagal mengubah status.');
                        } finally {
                          setSaving(false);
                        }
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-semibold text-[#182338] dark:text-slate-200 hover:bg-[#F3F6FA] dark:hover:bg-slate-800"
                      title={row.isPublished ? 'Sembunyikan' : 'Publikasikan'}
                    >
                      {row.isPublished ? (
                        <>
                          <EyeOff className="w-3.5 h-3.5" />
                          <span>Sembunyikan</span>
                        </>
                      ) : (
                        <>
                          <Eye className="w-3.5 h-3.5" />
                          <span>Tampilkan</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      disabled={saving}
                      onClick={async () => {
                        setSaving(true);
                        try {
                          await adminToggleCarishopProductFeatured({
                            adminUid,
                            adminEmail,
                            product: row,
                          });
                          onToast(
                            row.isFeatured
                              ? `Produk "${row.name}" dihapus dari Produk Pilihan.`
                              : `Produk "${row.name}" ditandai sebagai Produk Pilihan.`
                          );
                          await loadData();
                        } catch (err) {
                          setError(err instanceof Error ? err.message : 'Gagal memperbarui unggulan.');
                        } finally {
                          setSaving(false);
                        }
                      }}
                      className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-semibold ${
                        row.isFeatured
                          ? 'border-[#FF8A00] bg-[#FFF7ED] dark:bg-amber-950/50 text-[#C2410C] dark:text-amber-300'
                          : 'border-[#E5EAF1] dark:border-slate-700 text-[#687386] dark:text-slate-300 hover:bg-[#F3F6FA] dark:hover:bg-slate-800'
                      }`}
                      title="Tandai Produk Pilihan"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>{row.isFeatured ? 'Pilihan' : 'Unggulkan'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setConfirmTarget({
                          title: 'Hapus Produk CariShop?',
                          description: `Produk "${row.name}" akan dihapus permanen dari katalog CariShop.`,
                          onConfirm: async () => {
                            setConfirmTarget(null);
                            setSaving(true);
                            try {
                              await adminDeleteCarishopProduct({
                                adminUid,
                                adminEmail,
                                product: row,
                              });
                              onToast(`Produk "${row.name}" berhasil dihapus.`);
                              await loadData();
                            } catch (err) {
                              setError(
                                err instanceof Error ? err.message : 'Gagal menghapus produk.'
                              );
                            } finally {
                              setSaving(false);
                            }
                          },
                        })
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#FECACA] dark:border-red-900 text-xs font-semibold text-[#B91C1C] dark:text-red-400 hover:bg-[#FEF2F2] dark:hover:bg-red-950/40"
                      title="Hapus Produk"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ),
              },
            ]}
          />
        </div>
      ) : view === 'form' ? (
        <form
          onSubmit={handleSaveProduct}
          className="border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-6"
        >
          <div className="flex items-center justify-between gap-3 border-b border-[#E5EAF1] dark:border-slate-800 pb-4">
            <div>
              <h2 className="text-lg font-bold text-[#082B65] dark:text-white">
                {productForm.id ? 'Edit Produk CariShop' : 'Tambah Produk CariShop'}
              </h2>
              <p className="text-xs text-[#687386] dark:text-slate-400 mt-0.5">
                Tempelkan tautan produk TikTok Shop lalu gunakan &quot;Ambil Data Produk&quot;, atau lengkapi detail secara manual.
              </p>
            </div>
            {productForm.id && (
              <button
                type="button"
                onClick={() => {
                  setProductForm({
                    ...EMPTY_PRODUCT_FORM,
                    categoryId: categories[0]?.id || '',
                  });
                  setFetchInfo(null);
                  onChangeView('products');
                }}
                className="px-3 py-1.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-semibold"
              >
                Batal Edit
              </button>
            )}
          </div>

          {/* Link & Auto-Fetch Bar */}
          <div className="border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-[#F8FAFC] dark:bg-slate-800/50 p-4 space-y-3">
            <label className={labelCls}>
              Tautan Produk TikTok Shop *
            </label>
            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="url"
                required
                value={productForm.affiliateUrl}
                onChange={(e) =>
                  setProductForm({ ...productForm, affiliateUrl: e.target.value })
                }
                placeholder="https://vt.tokopedia.com/t/... atau https://www.tiktok.com/..."
                className={`${inputCls} flex-1`}
              />
              <button
                type="button"
                disabled={fetchingMeta || !productForm.affiliateUrl.trim()}
                onClick={handleFetchMetadata}
                className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-[#FF8A00] text-white text-xs sm:text-sm font-semibold hover:bg-[#E67C00] transition-colors disabled:opacity-60 shrink-0"
              >
                <Download className="w-4 h-4" />
                <span>{fetchingMeta ? 'Mengambil Data...' : 'Ambil Data Produk'}</span>
              </button>
            </div>
            <p className="text-[11px] text-[#687386] dark:text-slate-400">
              Fitur ini mengambil metadata publik (judul, foto, deskripsi, dan harga bila tersedia secara publik) secara aman. Jika tautan dibatasi oleh sistem sumber, lengkapi data dan unggah foto secara manual.
            </p>
            {fetchInfo && (
              <div
                className={`rounded-lg px-3.5 py-2.5 text-xs font-medium border ${
                  fetchInfo.type === 'success'
                    ? 'bg-[#F0FDF4] dark:bg-emerald-950/40 border-[#BBF7D0] dark:border-emerald-800 text-[#15803D] dark:text-emerald-300'
                    : 'bg-[#FFF7ED] dark:bg-amber-950/40 border-[#FED7AA] dark:border-amber-800 text-[#C2410C] dark:text-amber-300'
                }`}
              >
                {fetchInfo.text}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Form Inputs */}
            <div className="lg:col-span-2 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className={labelCls}>Nama Produk *</label>
                  <input
                    type="text"
                    required
                    value={productForm.name}
                    onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                    placeholder="Contoh: Tas Kerja Minimalis Anti Air"
                    className={inputCls}
                  />
                </div>

                <div>
                  <label className={labelCls}>Kategori Produk *</label>
                  {categories.length === 0 ? (
                    <div className="p-3 rounded-lg border border-[#FED7AA] bg-[#FFF7ED] dark:bg-amber-950/40 dark:border-amber-800 text-xs text-[#C2410C] dark:text-amber-300 space-y-2">
                      <p>Belum ada kategori CariShop.</p>
                      <button
                        type="button"
                        onClick={() => onChangeView('categories')}
                        className="font-bold underline"
                      >
                        Buat Kategori Terlebih Dahulu
                      </button>
                    </div>
                  ) : (
                    <select
                      required
                      value={productForm.categoryId}
                      onChange={(e) =>
                        setProductForm({ ...productForm, categoryId: e.target.value })
                      }
                      className={inputCls}
                    >
                      <option value="">-- Pilih Kategori --</option>
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                <div>
                  <label className={labelCls}>Label Promo (Opsional)</label>
                  <input
                    type="text"
                    maxLength={60}
                    value={productForm.label}
                    onChange={(e) => setProductForm({ ...productForm, label: e.target.value })}
                    placeholder="Contoh: Best Seller, Promo, Favorit"
                    className={inputCls}
                  />
                </div>

                <div>
                  <label className={labelCls}>Harga Produk (Rp, Opsional)</label>
                  <input
                    type="number"
                    min={1}
                    max={1000000000}
                    value={productForm.price}
                    onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                    placeholder="Contoh: 129000"
                    className={`${inputCls} tabular-nums`}
                  />
                </div>

                <div>
                  <label className={labelCls}>Harga Sebelum Diskon (Rp, Opsional)</label>
                  <input
                    type="number"
                    min={1}
                    max={1000000000}
                    value={productForm.originalPrice}
                    onChange={(e) =>
                      setProductForm({ ...productForm, originalPrice: e.target.value })
                    }
                    placeholder="Contoh: 189000"
                    className={`${inputCls} tabular-nums`}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className={labelCls}>URL Slug (Opsional)</label>
                  <input
                    type="text"
                    value={productForm.slug}
                    onChange={(e) => setProductForm({ ...productForm, slug: e.target.value })}
                    placeholder="otomatis-dari-nama-produk"
                    className={`${inputCls} font-mono text-xs`}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className={labelCls}>Deskripsi Produk (Opsional)</label>
                  <textarea
                    rows={4}
                    maxLength={5000}
                    value={productForm.description}
                    onChange={(e) =>
                      setProductForm({ ...productForm, description: e.target.value })
                    }
                    placeholder="Tuliskan keunggulan singkat, bahan, ukuran, atau catatan penting produk..."
                    className={inputCls}
                  />
                </div>
              </div>

              <div className="space-y-4 pt-2 border-t border-[#E5EAF1] dark:border-slate-800">
                <ImageUploadField
                  label="Unggah Foto Produk ke Cloudinary (Opsional)"
                  helperText="Unggah foto produk rasio 1:1 (JPG/PNG/WebP), atau tempel URL foto hasil fetch di bawah."
                  valueUrl={productForm.imageUrl}
                  squareCrop
                  subFolder="carishop"
                  onUploaded={(res) =>
                    setProductForm((prev) => ({ ...prev, imageUrl: res.secureUrl }))
                  }
                />

                <div>
                  <label className={labelCls}>Atau URL Foto Produk (Opsional)</label>
                  <input
                    type="url"
                    value={productForm.imageUrl}
                    onChange={(e) =>
                      setProductForm({ ...productForm, imageUrl: e.target.value })
                    }
                    placeholder="https://..."
                    className={inputCls}
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-5 pt-2">
                <label className="inline-flex items-center gap-2 text-sm font-medium text-[#182338] dark:text-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={productForm.isPublished}
                    onChange={(e) =>
                      setProductForm({ ...productForm, isPublished: e.target.checked })
                    }
                    className="rounded border-[#CBD5E1] text-[#082B65]"
                  />
                  <span>Tampilkan produk di halaman /carishop</span>
                </label>

                <label className="inline-flex items-center gap-2 text-sm font-medium text-[#182338] dark:text-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={productForm.isFeatured}
                    onChange={(e) =>
                      setProductForm({ ...productForm, isFeatured: e.target.checked })
                    }
                    className="rounded border-[#CBD5E1] text-[#FF8A00]"
                  />
                  <span>Tandai sebagai Produk Pilihan</span>
                </label>
              </div>
            </div>

            {/* Live Card Preview */}
            <div className="space-y-2.5">
              <p className="text-xs font-semibold text-[#687386] dark:text-slate-400 uppercase tracking-wider">
                Pratinjau Kartu Produk
              </p>
              <div className="border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 overflow-hidden max-w-[260px]">
                <div className="relative aspect-square bg-[#F6F8FB] dark:bg-slate-800 overflow-hidden">
                  {isSafeHttpUrl(productForm.imageUrl) ? (
                    <img
                      src={productForm.imageUrl}
                      alt="Pratinjau produk"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-[#94A3B8] gap-1.5">
                      <ShoppingBag className="w-8 h-8" />
                      <span className="text-xs">Belum ada foto</span>
                    </div>
                  )}
                  {(productForm.label.trim() || productForm.isFeatured) && (
                    <span
                      className={`absolute top-2.5 left-2.5 inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold ${
                        productForm.isFeatured && !productForm.label.trim()
                          ? 'bg-[#FF8A00] text-white'
                          : 'bg-[#082B65] text-white'
                      }`}
                    >
                      {productForm.isFeatured && <Sparkles className="w-3 h-3" />}
                      <span>{productForm.label.trim() || 'Produk Pilihan'}</span>
                    </span>
                  )}
                </div>
                <div className="p-3.5 space-y-2">
                  <p className="text-[11px] text-[#687386] dark:text-slate-400">
                    {categoryMap.get(productForm.categoryId)?.name || 'Kategori'}
                  </p>
                  <p className="text-sm font-semibold text-[#182338] dark:text-white line-clamp-2">
                    {productForm.name.trim() || 'Nama Produk Akan Tampil di Sini'}
                  </p>
                  {Number(productForm.price) > 0 ? (
                    <div className="flex items-baseline gap-2 tabular-nums">
                      <span className="text-sm font-bold text-[#082B65] dark:text-white">
                        {formatRupiah(Number(productForm.price))}
                      </span>
                      {Number(productForm.originalPrice) > Number(productForm.price) && (
                        <span className="text-xs text-[#94A3B8] line-through">
                          {formatRupiah(Number(productForm.originalPrice))}
                        </span>
                      )}
                    </div>
                  ) : (
                    <p className="text-xs text-[#687386]">Lihat harga terbaru di TikTok Shop</p>
                  )}
                  <div className="pt-1">
                    <span className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#082B65] text-white text-xs font-semibold">
                      Beli Sekarang
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 pt-4 border-t border-[#E5EAF1] dark:border-slate-800">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-[#082B65] text-white text-sm font-semibold hover:bg-[#06204C] disabled:opacity-60"
            >
              <Plus className="w-4 h-4" />
              <span>
                {saving
                  ? 'Menyimpan...'
                  : productForm.id
                    ? 'Simpan Perubahan Produk'
                    : 'Simpan Produk CariShop'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => onChangeView('products')}
              className="px-4 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-sm font-semibold text-[#687386] dark:text-slate-300"
            >
              Kembali ke Daftar
            </button>
          </div>
        </form>
      ) : (
        <div className="space-y-6">
          <form
            onSubmit={handleSaveCategory}
            className="border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-5 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-[#082B65] dark:text-white">
                  {categoryForm.id ? 'Edit Kategori Produk' : 'Tambah Kategori Produk'}
                </h2>
                <p className="text-xs text-[#687386] dark:text-slate-400">
                  Kategori di sini akan tampil otomatis di navigasi halaman publik /carishop.
                </p>
              </div>
              {categories.length < 7 && (
                <button
                  type="button"
                  disabled={saving}
                  onClick={async () => {
                    setSaving(true);
                    setError(null);
                    try {
                      const added = await adminSeedCarishopCategories({
                        adminUid,
                        adminEmail,
                        existingCategories: categories,
                      });
                      onToast(
                        added > 0
                          ? `${added} kategori bawaan berhasil ditambahkan ke Firestore.`
                          : 'Semua kategori bawaan sudah tersedia.'
                      );
                      await loadData();
                    } catch (err) {
                      setError(
                        err instanceof Error ? err.message : 'Gagal memuat kategori bawaan.'
                      );
                    } finally {
                      setSaving(false);
                    }
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 text-xs font-semibold text-[#082B65] dark:text-blue-300 hover:bg-[#F3F6FA]"
                >
                  <FolderPlus className="w-3.5 h-3.5" />
                  <span>Tambahkan Kategori Rekomendasi</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
              <div className="sm:col-span-2">
                <label className={labelCls}>Nama Kategori *</label>
                <input
                  type="text"
                  required
                  value={categoryForm.name}
                  onChange={(e) =>
                    setCategoryForm({
                      ...categoryForm,
                      name: e.target.value,
                      slug: categoryForm.id ? categoryForm.slug : generateSlug(e.target.value),
                    })
                  }
                  placeholder="Contoh: Fashion Pria"
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Slug</label>
                <input
                  type="text"
                  value={categoryForm.slug}
                  onChange={(e) => setCategoryForm({ ...categoryForm, slug: e.target.value })}
                  placeholder="fashion-pria"
                  className={`${inputCls} font-mono text-xs`}
                />
              </div>
              <div>
                <label className={labelCls}>Urutan Tampil</label>
                <input
                  type="number"
                  min={0}
                  max={1000}
                  value={categoryForm.sortOrder}
                  onChange={(e) =>
                    setCategoryForm({ ...categoryForm, sortOrder: Number(e.target.value) })
                  }
                  className={`${inputCls} tabular-nums`}
                />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2 rounded-lg bg-[#082B65] text-white text-xs font-semibold hover:bg-[#06204C] disabled:opacity-60"
              >
                {categoryForm.id ? 'Simpan Perubahan' : 'Tambah Kategori'}
              </button>
              {categoryForm.id && (
                <button
                  type="button"
                  onClick={() =>
                    setCategoryForm({ name: '', slug: '', sortOrder: categories.length + 1 })
                  }
                  className="px-3.5 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-semibold"
                >
                  Batal
                </button>
              )}
            </div>
          </form>

          <DataTable
            rows={categories}
            keyExtractor={(row) => row.id}
            emptyText="Belum ada kategori CariShop. Tambahkan secara manual atau klik tombol Tambahkan Kategori Rekomendasi di atas."
            columns={[
              {
                key: 'sortOrder',
                header: 'Urutan',
                render: (row) => (
                  <span className="font-mono text-xs tabular-nums">{row.sortOrder}</span>
                ),
              },
              {
                key: 'name',
                header: 'Nama Kategori',
                render: (row) => (
                  <span className="font-semibold text-[#182338] dark:text-white">{row.name}</span>
                ),
              },
              {
                key: 'slug',
                header: 'Slug',
                render: (row) => (
                  <span className="font-mono text-xs text-[#687386] dark:text-slate-400">
                    {row.slug}
                  </span>
                ),
              },
              {
                key: 'count',
                header: 'Jumlah Produk',
                align: 'right',
                render: (row) => (
                  <span className="tabular-nums font-semibold">
                    {productCountByCategory.get(row.id) || 0}
                  </span>
                ),
              },
              {
                key: 'actions',
                header: 'Aksi',
                align: 'right',
                render: (row) => (
                  <div className="flex items-center justify-end gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        setCategoryForm({
                          id: row.id,
                          name: row.name,
                          slug: row.slug,
                          sortOrder: row.sortOrder,
                        })
                      }
                      className="px-2.5 py-1 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-semibold text-[#082B65] dark:text-blue-300"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setConfirmTarget({
                          title: 'Hapus Kategori CariShop?',
                          description: `Kategori "${row.name}" akan dihapus permanen. Kategori yang masih digunakan produk tidak akan dihapus.`,
                          onConfirm: async () => {
                            setConfirmTarget(null);
                            setSaving(true);
                            setError(null);
                            try {
                              await adminDeleteCarishopCategory({
                                adminUid,
                                adminEmail,
                                category: row,
                              });
                              onToast(`Kategori "${row.name}" dihapus.`);
                              await loadData();
                            } catch (err) {
                              setError(
                                err instanceof Error ? err.message : 'Gagal menghapus kategori.'
                              );
                            } finally {
                              setSaving(false);
                            }
                          },
                        })
                      }
                      className="px-2.5 py-1 rounded-lg border border-[#FECACA] dark:border-red-900 text-xs font-semibold text-[#B91C1C] dark:text-red-400"
                    >
                      Hapus
                    </button>
                  </div>
                ),
              },
            ]}
          />
        </div>
      )}

      <ConfirmationDialog
        open={Boolean(confirmTarget)}
        title={confirmTarget?.title || ''}
        description={confirmTarget?.description || ''}
        confirmLabel="Ya, Hapus"
        destructive
        onCancel={() => setConfirmTarget(null)}
        onConfirm={() => {
          confirmTarget?.onConfirm();
        }}
      />
    </div>
  );
}
