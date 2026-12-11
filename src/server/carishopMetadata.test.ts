import test from 'node:test';
import assert from 'node:assert/strict';
import { extractMetadataFromHtml } from './carishopMetadata.ts';
import { buildCarishopProductJsonLd, resolveStaticRouteSeo } from './seo.ts';

test('extractMetadataFromHtml parses OpenGraph and JSON-LD product metadata safely', () => {
  const sampleHtml = `
    <html>
      <head>
        <title>Tas Ransel Kerja Minimalis | TikTok Shop</title>
        <meta property="og:title" content="Tas Ransel Kerja Anti Air" />
        <meta property="og:description" content="Tas laptop muat 15 inci dengan bahan tahan air." />
        <meta property="og:image" content="https://cdn.example.com/bag.jpg" />
        <meta property="product:price:amount" content="149000" />
        <script type="application/ld+json">
          {"@type":"Product","offers":{"price":149000,"highPrice":210000}}
        </script>
      </head>
    </html>
  `;
  const result = extractMetadataFromHtml(sampleHtml, 'https://shop.example.com/item/123');
  assert.equal(result.name, 'Tas Ransel Kerja Anti Air');
  assert.equal(result.imageUrl, 'https://cdn.example.com/bag.jpg');
  assert.equal(result.price, 149000);
  assert.equal(result.originalPrice, 210000);
});

test('extractMetadataFromHtml rejects unsafe javascript or data image URLs', () => {
  const unsafeHtml = `
    <html>
      <head>
        <meta property="og:title" content="Produk Uji" />
        <meta property="og:image" content="javascript:alert(1)" />
      </head>
    </html>
  `;
  const result = extractMetadataFromHtml(unsafeHtml, 'https://shop.example.com/item/123');
  assert.equal(result.name, 'Produk Uji');
  assert.equal(result.imageUrl, undefined);
});

test('resolveStaticRouteSeo and buildCarishopProductJsonLd return indexable CariShop SEO', () => {
  const seo = resolveStaticRouteSeo('/carishop');
  assert.equal(seo.noindex, false);
  assert.ok(seo.title.includes('CariShop'));
  assert.equal(seo.canonicalPath, '/carishop');

  const ld = buildCarishopProductJsonLd({
    name: 'Headset Bluetooth Kerja',
    slug: 'headset-bluetooth-kerja',
    affiliateUrl: 'https://vt.tokopedia.com/t/example',
    price: 199000,
    categoryName: 'Elektronik',
  });
  assert.equal(ld['@type'], 'Product');
  assert.equal((ld.offers as Record<string, unknown>).priceCurrency, 'IDR');
});
