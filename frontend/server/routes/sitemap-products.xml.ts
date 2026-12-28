import { FEED_CHUNK_SIZE, escapeXml, feedProductUrl, fetchFeedProducts, publicSiteUrl, xmlResponse } from '~~/server/utils/feeds';

/**
 * Live product sitemap (including out-of-stock products: their pages stay valid and indexable
 * with the correct availability). Supports ?page=N when the catalog exceeds one sitemap file.
 */
export default defineEventHandler(async (event) => {
  const siteUrl = publicSiteUrl();
  const query = getQuery(event);
  const page = Math.max(1, Number.parseInt(String(query.page ?? '1'), 10) || 1);
  const products = await fetchFeedProducts();
  const chunk = products.slice((page - 1) * FEED_CHUNK_SIZE, page * FEED_CHUNK_SIZE);

  const entries = chunk
    .map((product) => {
      const loc = feedProductUrl(siteUrl, product);
      // Only emit a timestamp when the backend provides a real, parseable modification date.
      const stamp = product.updated_at ? new Date(product.updated_at) : null;
      const lastmod = stamp && !Number.isNaN(stamp.getTime()) ? `\n    <lastmod>${stamp.toISOString()}</lastmod>` : '';
      return `  <url>\n    <loc>${escapeXml(loc)}</loc>${lastmod}\n  </url>`;
    })
    .join('\n');

  return xmlResponse(event, `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>`);
});
