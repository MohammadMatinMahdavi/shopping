import { FEED_CHUNK_SIZE, escapeXml, fetchFeedProducts, publicSiteUrl, uniqueCategories, xmlResponse } from '~~/server/utils/feeds';

/**
 * Sitemap index at /sitemap.xml.
 * Every child sitemap is generated live from backend data; large catalogs are split into
 * 45,000-URL chunks (?page=N) so each file stays within the sitemap protocol limits.
 * No <lastmod> is emitted because the backend does not expose reliable modification timestamps yet.
 */
export default defineEventHandler(async (event) => {
  const siteUrl = publicSiteUrl();
  const products = await fetchFeedProducts();
  const categories = uniqueCategories(products);

  const sitemaps: string[] = [`${siteUrl}/sitemap-pages.xml`];

  if (products.length > 0) {
    const chunks = Math.ceil(products.length / FEED_CHUNK_SIZE);
    for (let page = 1; page <= chunks; page += 1) {
      sitemaps.push(page === 1 ? `${siteUrl}/sitemap-products.xml` : `${siteUrl}/sitemap-products.xml?page=${page}`);
    }
  }
  if (categories.length > 0) {
    sitemaps.push(`${siteUrl}/sitemap-categories.xml`);
  }

  const entries = sitemaps.map((loc) => `  <sitemap>\n    <loc>${escapeXml(loc)}</loc>\n  </sitemap>`).join('\n');
  return xmlResponse(
    event,
    `<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</sitemapindex>`,
  );
});
