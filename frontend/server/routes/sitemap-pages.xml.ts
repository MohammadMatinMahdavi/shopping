import { escapeXml, publicSiteUrl, xmlResponse } from '~~/server/utils/feeds';

/** Static, indexable hub pages. No <lastmod>: these pages have no real modification timestamp. */
export default defineEventHandler((event) => {
  const siteUrl = publicSiteUrl();
  const urls = ['/', '/products', '/categories'];
  const entries = urls.map((path) => `  <url>\n    <loc>${escapeXml(`${siteUrl}${path}`)}</loc>\n  </url>`).join('\n');
  return xmlResponse(event, `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>`);
});
