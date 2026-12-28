import { publicSiteUrl } from '~~/server/utils/feeds';

/**
 * robots.txt: private areas (admin panel, Flask-Admin, payment callbacks, API) are disallowed
 * and every public section is open. The sitemap index is advertised with the real origin.
 */
export default defineEventHandler((event) => {
  const siteUrl = publicSiteUrl();
  const lines = [
    'User-agent: *',
    'Allow: /',
    'Disallow: /panel',
    'Disallow: /admin',
    'Disallow: /payment/',
    'Disallow: /cart',
    'Disallow: /checkout',
    'Disallow: /api/',
    '',
    `Sitemap: ${siteUrl}/sitemap.xml`,
    '',
  ];
  setHeader(event, 'content-type', 'text/plain; charset=UTF-8');
  return lines.join('\n');
});
