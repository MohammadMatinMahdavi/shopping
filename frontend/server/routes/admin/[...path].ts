/**
 * Reverse-proxy Flask-Admin behind the Nuxt origin.
 *
 * Flask-Admin answers a failed Basic Auth with a `WWW-Authenticate: Basic` challenge. When
 * that header reaches a `fetch()` call, browsers can show a native login dialog and leave
 * the request hanging, so the admin panel would never receive the 401 to show its inline
 * error. The challenge header is stripped here and the Admin UI gets a clean 401 instead.
 *
 * Flask-Admin answers form POSTs with a 302 redirect and stores the success/error flash message in
 * the session cookie (`Set-Cookie`) attached to that redirect. The proxy must pass that redirect
 * through untouched (`redirect: 'manual'`) so the browser stores the cookie and follows the
 * redirect itself; otherwise the flash is consumed server-side and the panel never sees it.
 */
export default defineEventHandler((event) => {
  const config = useRuntimeConfig(event);
  const backend = String(config.backendUrl || 'http://127.0.0.1:5000').replace(/\/+$/, '');

  return proxyRequest(event, `${backend}${event.path}`, {
    fetchOptions: { redirect: 'manual' },
    onResponse: (proxyEvent) => {
      removeResponseHeader(proxyEvent, 'www-authenticate');
      setResponseHeader(proxyEvent, 'cache-control', 'no-store');
    },
  });
});
