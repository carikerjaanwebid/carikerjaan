import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, ShoppingBag, Sparkles } from 'lucide-react';
import type { CarishopProduct } from '../../types/models';
import { formatRupiah, isSafeHttpUrl } from '../../utils/format';
import { recordCarishopClick } from '../../services/firestoreService';

interface CariShopProductCardProps {
  product: CarishopProduct;
  categoryLabel?: string;
}

export function CariShopProductCard({ product, categoryLabel }: CariShopProductCardProps) {
  const [imgError, setImgError] = useState(false);

  const hasValidPrice = typeof product.price === 'number' && product.price > 0;
  const hasDiscount =
    hasValidPrice &&
    typeof product.originalPrice === 'number' &&
    product.originalPrice > (product.price || 0);

  const safeTargetUrl = isSafeHttpUrl(product.affiliateUrl) ? product.affiliateUrl : '#';
  const safeImageUrl = !imgError && isSafeHttpUrl(product.imageUrl) ? product.imageUrl : '';

  const badgeText = product.label?.trim() || (product.isFeatured ? 'Produk Pilihan' : '');

  return (
    <article className="group flex flex-col border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 overflow-hidden hover:border-[#082B65]/40 dark:hover:border-blue-500/40 hover:shadow-md transition-all duration-200">
      <Link
        to={`/carishop/${product.slug}`}
        className="relative aspect-square w-full bg-[#F6F8FB] dark:bg-slate-800 overflow-hidden block"
      >
        {safeImageUrl ? (
          <img
            src={safeImageUrl}
            alt={product.name}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-[#94A3B8] dark:text-slate-500 gap-1.5 px-3 text-center">
            <ShoppingBag className="w-8 h-8 stroke-[1.5]" />
            <span className="text-[11px] font-medium">Foto Produk</span>
          </div>
        )}

        {badgeText && (
          <span
            className={`absolute top-2.5 left-2.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold shadow-sm ${
              product.isFeatured && !product.label?.trim()
                ? 'bg-[#FF8A00] text-white'
                : 'bg-[#082B65] text-white'
            }`}
          >
            {product.isFeatured && <Sparkles className="w-3 h-3 shrink-0" />}
            <span className="truncate max-w-[130px]">{badgeText}</span>
          </span>
        )}
      </Link>

      <div className="flex-1 flex flex-col justify-between p-3 sm:p-4 gap-3">
        <div className="space-y-1.5">
          {categoryLabel && (
            <p className="text-[11px] font-medium text-[#687386] dark:text-slate-400 truncate">
              {categoryLabel}
            </p>
          )}
          <Link to={`/carishop/${product.slug}`} className="block">
            <h3 className="text-sm font-semibold text-[#182338] dark:text-slate-100 leading-snug line-clamp-2 group-hover:text-[#082B65] dark:group-hover:text-blue-300 transition-colors">
              {product.name}
            </h3>
          </Link>

          {hasValidPrice ? (
            <div className="pt-0.5 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
              <span className="text-sm sm:text-base font-bold text-[#082B65] dark:text-white tabular-nums">
                {formatRupiah(product.price)}
              </span>
              {hasDiscount && (
                <span className="text-xs text-[#94A3B8] dark:text-slate-500 line-through tabular-nums">
                  {formatRupiah(product.originalPrice)}
                </span>
              )}
            </div>
          ) : (
            <p className="pt-0.5 text-xs text-[#687386] dark:text-slate-400">
              Lihat harga terbaru di TikTok Shop
            </p>
          )}
        </div>

        <a
          href={safeTargetUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => recordCarishopClick(product.id)}
          className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg bg-[#082B65] dark:bg-blue-700 text-white text-xs sm:text-sm font-semibold hover:bg-[#FF8A00] dark:hover:bg-[#FF8A00] transition-colors min-h-[40px]"
        >
          <span>Beli Sekarang</span>
          <ExternalLink className="w-3.5 h-3.5 shrink-0" />
        </a>
      </div>
    </article>
  );
}
