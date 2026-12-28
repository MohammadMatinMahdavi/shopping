/**
 * One canonical URL shape: no trailing slash (except the root) and no duplicate slashes.
 * Non-canonical variants permanently redirect (301) before any page is rendered.
 *
 * Product and category detail URLs with a single trailing slash are handed to their page,
 * which resolves the slug and the slash together — a URL that is both a legacy slug and has
 * a trailing slash therefore redirects in one hop instead of two.
 */
export default defineNuxtRouteMiddleware((to) => {
  const rawPath = to.path;
  if (rawPath === '/') return;
  if (/^\/(?:products|categories)\/[^/]+\/$/.test(rawPath)) return;

  const normalized = rawPath.replace(/\/{2,}/g, '/').replace(/\/+$/, '');
  if (normalized !== rawPath) {
    return navigateTo(
      { path: normalized || '/', query: to.query, hash: to.hash },
      { redirectCode: 301, replace: true },
    );
  }
});
