import dns from 'node:dns/promises';
import net from 'node:net';

export interface CarishopFetchedMetadata {
  ok: boolean;
  resolvedUrl: string;
  name?: string;
  imageUrl?: string;
  description?: string;
  price?: number;
  originalPrice?: number;
  warning?: string;
}

function isPrivateOrBlockedIpv4(ip: string): boolean {
  const parts = ip.split('.').map(Number);
  if (parts.length !== 4 || parts.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) {
    return true;
  }
  const [a, b] = parts;
  if (a === 0 || a === 10 || a === 127) return true;
  if (a === 169 && b === 254) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 168) return true;
  if (a === 100 && b >= 64 && b <= 127) return true;
  if (a >= 224) return true;
  return false;
}

function isPrivateOrBlockedIp(ip: string): boolean {
  const normalized = ip.trim().toLowerCase();
  const ver = net.isIP(normalized);
  if (ver === 4) {
    return isPrivateOrBlockedIpv4(normalized);
  }
  if (ver === 6) {
    if (normalized === '::' || normalized === '::1') return true;
    if (normalized.startsWith('::ffff:')) {
      return isPrivateOrBlockedIpv4(normalized.slice('::ffff:'.length));
    }
    if (normalized.startsWith('fe80:') || normalized.startsWith('fc') || normalized.startsWith('fd')) {
      return true;
    }
    return false;
  }
  return true;
}

async function assertSafeExternalUrl(rawUrl: string): Promise<URL> {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    throw new Error('URL produk tidak valid.');
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('URL harus menggunakan protokol http:// atau https://.');
  }
  if (parsed.username || parsed.password) {
    throw new Error('URL tidak boleh menyertakan kredensial.');
  }
  const host = parsed.hostname.toLowerCase();
  if (
    !host ||
    host === 'localhost' ||
    host.endsWith('.localhost') ||
    host.endsWith('.local') ||
    host.endsWith('.internal')
  ) {
    throw new Error('Host tujuan tidak diizinkan.');
  }
  if (net.isIP(host) !== 0) {
    if (isPrivateOrBlockedIp(host)) {
      throw new Error('Alamat IP tujuan tidak diizinkan.');
    }
    return parsed;
  }

  let records: Array<{ address: string; family: number }>;
  try {
    records = await dns.lookup(host, { all: true });
  } catch {
    throw new Error('Domain tautan produk tidak dapat ditemukan.');
  }
  if (!records || records.length === 0) {
    throw new Error('Domain tautan produk tidak dapat ditemukan.');
  }
  for (const rec of records) {
    if (isPrivateOrBlockedIp(rec.address)) {
      throw new Error('Tujuan jaringan privat tidak diizinkan.');
    }
  }
  return parsed;
}

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&#(\d+);/g, (_m, dec) => {
      const code = Number(dec);
      return Number.isFinite(code) && code > 0 && code < 0x10ffff
        ? String.fromCodePoint(code)
        : '';
    })
    .replace(/&#x([0-9a-f]+);/gi, (_m, hex) => {
      const code = parseInt(hex, 16);
      return Number.isFinite(code) && code > 0 && code < 0x10ffff
        ? String.fromCodePoint(code)
        : '';
    });
}

function parseAttributes(tag: string): Record<string, string> {
  const attrs: Record<string, string> = {};
  const attrRegex = /([a-zA-Z0-9_:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/g;
  let match: RegExpExecArray | null;
  while ((match = attrRegex.exec(tag)) !== null) {
    const key = match[1].toLowerCase();
    const val = match[2] ?? match[3] ?? match[4] ?? '';
    attrs[key] = decodeHtmlEntities(val.trim());
  }
  return attrs;
}

function parsePositivePrice(raw: unknown): number | undefined {
  if (typeof raw === 'number' && Number.isFinite(raw) && raw > 0) {
    return Math.round(raw);
  }
  if (typeof raw !== 'string') return undefined;
  const cleaned = raw.trim();
  if (!cleaned) return undefined;
  // Normalize IDR/decimal formats carefully: e.g. "125000.00" -> 125000, "Rp 125.000" -> 125000
  if (/^\d+(?:\.\d{1,2})?$/.test(cleaned)) {
    const val = Math.round(Number(cleaned));
    return val > 0 ? val : undefined;
  }
  const digits = cleaned.replace(/[^\d]/g, '');
  if (!digits) return undefined;
  const val = Number(digits);
  return Number.isFinite(val) && val > 0 && val <= 1_000_000_000 ? val : undefined;
}

function sanitizeImageCandidate(raw: string | undefined, baseUrl: string): string | undefined {
  if (!raw) return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  try {
    const resolved = new URL(trimmed, baseUrl);
    if (resolved.protocol !== 'http:' && resolved.protocol !== 'https:') return undefined;
    return resolved.toString();
  } catch {
    return undefined;
  }
}

export function extractMetadataFromHtml(
  html: string,
  resolvedUrl: string
): Omit<CarishopFetchedMetadata, 'ok' | 'warning'> {
  const metaMap = new Map<string, string>();
  const metaTags = html.match(/<meta\b[^>]*>/gi) || [];
  for (const tag of metaTags) {
    const attrs = parseAttributes(tag);
    const key = (attrs.property || attrs.name || attrs.itemprop || '').toLowerCase();
    const content = attrs.content;
    if (key && content && !metaMap.has(key)) {
      metaMap.set(key, content);
    }
  }

  const titleMatch = html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);
  const rawPageTitle = titleMatch ? decodeHtmlEntities(titleMatch[1].replace(/\s+/g, ' ').trim()) : '';

  let name =
    metaMap.get('og:title') ||
    metaMap.get('twitter:title') ||
    metaMap.get('title') ||
    rawPageTitle ||
    undefined;

  let description =
    metaMap.get('og:description') ||
    metaMap.get('twitter:description') ||
    metaMap.get('description') ||
    undefined;

  let imageUrl = sanitizeImageCandidate(
    metaMap.get('og:image:secure_url') ||
      metaMap.get('og:image') ||
      metaMap.get('twitter:image') ||
      metaMap.get('image'),
    resolvedUrl
  );

  let price = parsePositivePrice(
    metaMap.get('product:price:amount') ||
      metaMap.get('og:price:amount') ||
      metaMap.get('price')
  );
  let originalPrice = parsePositivePrice(
    metaMap.get('product:original_price:amount') ||
      metaMap.get('product:retail_price:amount')
  );

  // Also inspect JSON-LD Product blocks if available
  const jsonLdMatches = html.matchAll(
    /<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi
  );
  for (const m of jsonLdMatches) {
    const rawJson = (m[1] || '').trim();
    if (!rawJson || rawJson.length > 200_000) continue;
    try {
      const parsed = JSON.parse(rawJson) as unknown;
      const items = Array.isArray(parsed) ? parsed : [parsed];
      for (const item of items) {
        if (!item || typeof item !== 'object') continue;
        const obj = item as Record<string, unknown>;
        const itemType = String(obj['@type'] || '').toLowerCase();
        if (!itemType.includes('product')) continue;
        if (!name && typeof obj.name === 'string') name = obj.name.trim();
        if (!description && typeof obj.description === 'string') {
          description = obj.description.trim();
        }
        if (!imageUrl) {
          const imgVal = Array.isArray(obj.image) ? obj.image[0] : obj.image;
          if (typeof imgVal === 'string') {
            imageUrl = sanitizeImageCandidate(imgVal, resolvedUrl);
          }
        }
        const offersRaw = obj.offers;
        const offer = (Array.isArray(offersRaw) ? offersRaw[0] : offersRaw) as
          | Record<string, unknown>
          | undefined;
        if (offer && typeof offer === 'object') {
          if (!price) {
            price = parsePositivePrice(offer.price ?? offer.lowPrice);
          }
          if (!originalPrice) {
            originalPrice = parsePositivePrice(offer.highPrice);
          }
        }
      }
    } catch {
      // Ignore malformed JSON-LD blocks
    }
  }

  // Clean generic marketplace suffixes from title if present
  if (name) {
    name = name
      .replace(/\s*\|\s*TikTok.*$/i, '')
      .replace(/\s*-\s*Tokopedia.*$/i, '')
      .trim();
    if (name.length < 2) name = undefined;
  }

  if (price && originalPrice && originalPrice <= price) {
    originalPrice = undefined;
  }

  return {
    resolvedUrl,
    name: name ? name.slice(0, 200) : undefined,
    imageUrl,
    description: description ? description.slice(0, 2000) : undefined,
    price,
    originalPrice,
  };
}

export async function fetchExternalProductMetadata(
  inputUrl: string
): Promise<CarishopFetchedMetadata> {
  let currentUrl = await assertSafeExternalUrl(inputUrl);
  let lastStatus = 0;

  for (let hop = 0; hop <= 6; hop += 1) {
    const resp = await fetch(currentUrl.toString(), {
      method: 'GET',
      redirect: 'manual',
      signal: AbortSignal.timeout(8000),
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
        Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'id-ID,id;q=0.9,en-US;q=0.8,en;q=0.7',
      },
    });
    lastStatus = resp.status;

    if (resp.status >= 300 && resp.status < 400) {
      const location = resp.headers.get('location');
      if (!location) {
        break;
      }
      const nextRaw = new URL(location, currentUrl).toString();
      currentUrl = await assertSafeExternalUrl(nextRaw);
      continue;
    }

    const contentType = (resp.headers.get('content-type') || '').toLowerCase();
    if (!contentType.includes('text/html') && !contentType.includes('application/xhtml')) {
      return {
        ok: false,
        resolvedUrl: currentUrl.toString(),
        warning:
          'Tautan tidak mengembalikan halaman HTML produk. Silakan lengkapi data produk secara manual.',
      };
    }

    // Read up to ~1.5 MB safely
    const reader = resp.body?.getReader();
    let html = '';
    if (reader) {
      const decoder = new TextDecoder('utf-8');
      let totalBytes = 0;
      while (totalBytes < 1_500_000) {
        const { done, value } = await reader.read();
        if (done) break;
        if (value) {
          totalBytes += value.byteLength;
          html += decoder.decode(value, { stream: true });
        }
      }
      html += decoder.decode();
      await reader.cancel().catch(() => {});
    } else {
      html = (await resp.text()).slice(0, 1_500_000);
    }

    const extracted = extractMetadataFromHtml(html, currentUrl.toString());
    const looksLikeChallenge =
      lastStatus === 403 ||
      lastStatus === 429 ||
      /captcha|robot check|verify to continue|security check|access denied/i.test(
        `${extracted.name || ''} ${html.slice(0, 8000)}`
      );

    if (!extracted.name && !extracted.imageUrl && !extracted.description) {
      return {
        ok: false,
        resolvedUrl: currentUrl.toString(),
        warning: looksLikeChallenge
          ? 'Halaman sumber membatasi pembacaan otomatis (proteksi bot / CAPTCHA). Silakan isi detail produk secara manual atau unggah gambar langsung.'
          : 'Metadata produk publik tidak ditemukan dari tautan tersebut. Silakan lengkapi detail produk secara manual.',
      };
    }

    const missingPriceNote =
      extracted.price === undefined
        ? ' Harga tidak tercantum di metadata publik — Anda dapat mengisinya secara manual jika diperlukan.'
        : '';

    return {
      ok: true,
      ...extracted,
      warning: looksLikeChallenge
        ? 'Sebagian data dibatasi halaman sumber. Periksa pratinjau dan lengkapi kolom yang kosong.'
        : missingPriceNote
          ? `Data produk berhasil diambil sebagian.${missingPriceNote}`
          : undefined,
    };
  }

  return {
    ok: false,
    resolvedUrl: currentUrl.toString(),
    warning:
      'Terlalu banyak pengalihan URL saat membaca tautan. Silakan gunakan URL produk akhir atau isi data secara manual.',
  };
}
