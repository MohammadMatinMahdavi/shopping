import tailwindcss from '@tailwindcss/vite';
import type { NitroConfig } from 'nitropack/types';

const backend = process.env.NUXT_BACKEND_URL || 'http://127.0.0.1:5000';

/**
 * Server options are typed explicitly against NitroConfig because Nuxt 4.3.1's generated
 * tsconfig.node.json does not always apply nitro-server's type augmentation to nuxt.config.
 */
const serverConfig = {
  nitro: {
    compressPublicAssets: { gzip: true, brotli: true },
  },
  routeRules: {
    // Reverse-proxy the existing Flask API and uploaded images behind the Nuxt origin.
    // The `/admin/**` proxy lives in `server/routes/admin/[...path].ts` so it can strip the
    // Basic-Auth challenge header from 401 responses (see that file for details).
    // API responses (live prices, stock, quotes, orders) must never be cached by browsers or CDNs.
    '/api/**': { proxy: `${backend}/api/**`, headers: { 'cache-control': 'no-store' } },
    '/admin/**': { headers: { 'cache-control': 'no-store' } },
    '/uploads/**': {
      proxy: `${backend}/uploads/**`,
      headers: { 'cache-control': 'public, max-age=86400, stale-while-revalidate=604800' },
    },
    // Database-backed media assets (brand visuals + product images) are content-addressed and immutable.
    '/media/**': {
      proxy: `${backend}/media/**`,
      headers: { 'cache-control': 'public, max-age=31536000, immutable' },
    },

    // Fingerprinted build assets can be cached forever.
    '/_nuxt/**': { headers: { 'cache-control': 'public, max-age=31536000, immutable' } },
    '/logo.svg': { headers: { 'cache-control': 'public, max-age=604800' } },
    '/favicon.svg': { headers: { 'cache-control': 'public, max-age=604800' } },

    // Storefront documents: always revalidate in the browser; CDNs may keep a short copy
    // (2 minutes + stale-while-revalidate) so prices and stock never stay stale for long.
    '/products/**': { headers: { 'cache-control': 'public, max-age=0, s-maxage=120, stale-while-revalidate=300' } },
    '/categories/**': { headers: { 'cache-control': 'public, max-age=0, s-maxage=120, stale-while-revalidate=300' } },
    '/': { headers: { 'cache-control': 'public, max-age=0, s-maxage=120, stale-while-revalidate=300' } },

    '/sitemap.xml': { headers: { 'cache-control': 'public, max-age=600, stale-while-revalidate=3600' } },
    '/sitemap-*.xml': { headers: { 'cache-control': 'public, max-age=600, stale-while-revalidate=3600' } },
    '/robots.txt': { headers: { 'cache-control': 'public, max-age=3600' } },
    '/feed/google-merchant.xml': { headers: { 'cache-control': 'public, max-age=600, stale-while-revalidate=3600' } },

    // Private areas must never be indexed.
    '/panel/**': { headers: { 'x-robots-tag': 'noindex, nofollow' } },
    '/payment/**': { headers: { 'x-robots-tag': 'noindex, nofollow' } },
  },
} satisfies { nitro: { compressPublicAssets: { gzip: boolean; brotli: boolean } }; routeRules: NonNullable<NitroConfig['routeRules']> };

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: false },

  modules: ['@pinia/nuxt'],

  css: [
    '@fontsource/vazirmatn/400.css',
    '@fontsource/vazirmatn/500.css',
    '@fontsource/vazirmatn/600.css',
    '@fontsource/vazirmatn/700.css',
    '@fontsource/vazirmatn/800.css',
    '@fontsource/vazirmatn/900.css',
    '@fontsource/lalezar/400.css',
    '~/assets/css/style.css',
  ],

  vite: {
    plugins: [tailwindcss()],
  },

  app: {
    head: {
      htmlAttrs: { lang: 'fa', dir: 'rtl' },
      charset: 'utf-8',
      viewport: 'width=device-width, initial-scale=1',
      meta: [{ key: 'theme-color', name: 'theme-color', content: '#FAF5EC' }],
      link: [{ rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
      title: 'پخش پرویز نیا | فروشگاه آنلاین چیپس، پفک، شکلات و غلات صبحانه',
      script: [
        {
          key: 'snack-shop-theme',
          tagPosition: 'head',
          innerHTML:
            "(function(){try{var t=window.localStorage.getItem('snack-shop:theme');if(t!=='dark'){t='light';}document.documentElement.setAttribute('data-theme',t);}catch(e){document.documentElement.setAttribute('data-theme','light');}})();",
        },
      ],
    },
  },

  runtimeConfig: {
    // Server-only: internal address of the Flask API used during SSR and sitemap generation.
    backendUrl: backend,
    public: {
      // Set NUXT_PUBLIC_SITE_URL to the production origin (e.g. https://snackshop.ir) before deploying.
      siteUrl: process.env.NUXT_PUBLIC_SITE_URL || 'http://localhost:3000',
      // Optional: leave empty to disable analytics until real measurement / verification IDs exist.
      ga4Id: process.env.NUXT_PUBLIC_GA4_ID || '',
      gscVerification: process.env.NUXT_PUBLIC_GSC_VERIFICATION || '',
    },
  },

  // Cast at the merge point only: `serverConfig` itself is fully type-checked above.
  nitro: serverConfig.nitro as never,
  routeRules: serverConfig.routeRules as never,
});
