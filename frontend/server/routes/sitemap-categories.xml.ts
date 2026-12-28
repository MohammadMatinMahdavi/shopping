import { escapeXml, feedCategoryUrl, fetchFeedProducts, publicSiteUrl, uniqueCategories, xmlResponse } from '~~/server/utils/feeds';

/** Live category sitemap built from the categories that actually have products. */
export default defineEventHandler(async (event) => {
  const siteUrl = publicSiteUrl();
  const categories = uniqueCategories(await fetchFeedProducts());
  const entries = categories
    .map((name) => `  <url>\n    <loc>${escapeXml(feedCategoryUrl(siteUrl, name))}</loc>\n  </url>`)
    .join('\n');
  return xmlResponse(event, `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>`);
});
