import { useEffect } from 'react';
import { SITE_CONFIG } from '../../config/site';

interface SeoHeadProps {
  title: string;
  description: string;
  keywords?: string;
  canonicalPath: string;
  ogType?: 'website' | 'article';
  ogImage?: string;
  image?: string;
  noindex?: boolean;
  structuredData?: Record<string, unknown> | Array<Record<string, unknown>>;
}

const DEFAULT_CLIENT_KEYWORDS =
  'loker, info loker, kerja, cari kerja, kerjaan online, kerja online, loker 2026, loker 2027, loker terbaru, loker lulusan smk, loker lulusan sma, loker 18 tahun, loker fresh graduate, loker wfh, lowongan kerja indonesia, carikerjaan';

function upsertMeta(selector: string, attrName: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export function SeoHead({
  title,
  description,
  keywords = DEFAULT_CLIENT_KEYWORDS,
  canonicalPath,
  ogType = 'website',
  ogImage,
  image,
  noindex = false,
  structuredData,
}: SeoHeadProps) {
  const resolvedOgImage = ogImage || image || `${SITE_CONFIG.domain}${SITE_CONFIG.logoHorizontal}`;

  useEffect(() => {
    const fullTitle = title.includes(SITE_CONFIG.name)
      ? title
      : `${title} — ${SITE_CONFIG.name}`;
    document.title = fullTitle;

    const canonicalUrl = `${SITE_CONFIG.domain}${canonicalPath.startsWith('/') ? canonicalPath : `/${canonicalPath}`}`;
    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', canonicalUrl);

    upsertMeta('meta[name="description"]', 'name', 'description', description);
    upsertMeta('meta[name="keywords"]', 'name', 'keywords', keywords);
    upsertMeta(
      'meta[name="robots"]',
      'name',
      'robots',
      noindex ? 'noindex, nofollow' : 'index, follow'
    );
    upsertMeta('meta[property="og:locale"]', 'property', 'og:locale', 'id_ID');
    upsertMeta('meta[property="og:title"]', 'property', 'og:title', fullTitle);
    upsertMeta('meta[property="og:description"]', 'property', 'og:description', description);
    upsertMeta('meta[property="og:type"]', 'property', 'og:type', ogType);
    upsertMeta('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
    upsertMeta('meta[property="og:image"]', 'property', 'og:image', resolvedOgImage);
    upsertMeta('meta[property="og:image:secure_url"]', 'property', 'og:image:secure_url', resolvedOgImage);
    upsertMeta('meta[property="og:image:alt"]', 'property', 'og:image:alt', fullTitle);
    upsertMeta('meta[name="twitter:title"]', 'name', 'twitter:title', fullTitle);
    upsertMeta('meta[name="twitter:description"]', 'name', 'twitter:description', description);
    upsertMeta('meta[name="twitter:image"]', 'name', 'twitter:image', resolvedOgImage);

    const existingSsrJsonLd = document.getElementById('ckwi-ssr-jsonld');
    if (existingSsrJsonLd) {
      existingSsrJsonLd.remove();
    }
    const existingJsonLd = document.getElementById('ckwi-dynamic-jsonld');
    if (existingJsonLd) {
      existingJsonLd.remove();
    }
    if (structuredData) {
      const script = document.createElement('script');
      script.id = 'ckwi-dynamic-jsonld';
      script.type = 'application/ld+json';
      script.textContent = JSON.stringify(structuredData);
      document.head.appendChild(script);
    }
  }, [title, description, keywords, canonicalPath, ogType, resolvedOgImage, noindex, structuredData]);

  return null;
}
