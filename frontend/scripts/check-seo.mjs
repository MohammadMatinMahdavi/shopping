#!/usr/bin/env node
/**
 * Lightweight SEO smoke test for a running Snack Shop (Nuxt) server.
 * Usage: node scripts/check-seo.mjs [baseUrl]   (default http://localhost:3000)
 */
const base = (process.argv[2] || process.env.SEO_BASE_URL || 'http://localhost:3000').replace(/\/+$/, '');

// Category slugs are spaces-to-hyphens of the live database category names (see app/lib/urls.ts).
const CATEGORY = encodeURIComponent('چیپس-و-سیب‌زمینی');
const cases = [
  { path: '/', kind: 'html', expect: 200, robots: 'index, follow', canonical: '/' },
  { path: '/products', kind: 'html', expect: 200, robots: 'index, follow', canonical: '/products' },
  { path: '/products/bani-pof-cheese-puffs', kind: 'html', expect: 200, robots: 'index, follow', canonical: '/products/bani-pof-cheese-puffs' },
  { path: '/products/choco-stick', kind: 'html', expect: 200, robots: 'index, follow', canonical: '/products/choco-stick' },
  { path: '/products/1', expect: 301, location: '/products/bani-pof-cheese-puffs' },
  { path: '/products/bani-pof-cheese-puffs/', expect: 301, location: '/products/bani-pof-cheese-puffs' },
  { path: '/products/does-not-exist', expect: 404 },
  { path: '/categories', kind: 'html', expect: 200, robots: 'index, follow', canonical: '/categories' },
  { path: `/categories/${CATEGORY}`, kind: 'html', expect: 200, robots: 'index, follow', canonical: `/categories/${CATEGORY}` },
  { path: '/categories/nope', expect: 404 },
  { path: '/this/does/not/exist', kind: 'html', expect: 404, robots: 'noindex' },
  { path: '/panel', kind: 'html', expect: 200, robots: 'noindex' },
  { path: '/panel/login', kind: 'html', expect: 200, robots: 'noindex' },
  { path: '/payment/callback', kind: 'html', expect: 200, robots: 'noindex' },
  { path: '/sitemap.xml', kind: 'xml', expect: 200 },
  { path: '/sitemap-pages.xml', kind: 'xml', expect: 200 },
  { path: '/sitemap-products.xml', kind: 'xml', expect: 200 },
  { path: '/sitemap-categories.xml', kind: 'xml', expect: 200 },
  { path: '/robots.txt', kind: 'text', expect: 200 },
  { path: '/feed/google-merchant.xml', kind: 'xml', expect: 200 },
];

const decode = (s) =>
  s
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x27;/g, "'");

let failures = 0;
function check(label, ok, detail = '') {
  if (!ok) failures += 1;
  console.log(`  ${ok ? 'PASS' : 'FAIL'} ${label}${detail ? ` — ${detail}` : ''}`);
}

for (const test of cases) {
  const res = await fetch(base + test.path, { redirect: 'manual', headers: { accept: 'text/html' } }).catch((error) => {
    console.log(`\n${test.path}\n  FAIL request error — ${error.message}`);
    failures += 1;
    return null;
  });
  if (!res) continue;
  console.log(`\n${test.path} -> ${res.status}`);
  check(`status ${test.expect}`, res.status === test.expect, `got ${res.status}`);
  if (test.location) {
    const location = res.headers.get('location') || '';
    check(`redirect to ${test.location}`, location.endsWith(test.location), location);
  }

  const body = await res.text();

  if (test.kind === 'html') {
    const title = /<title>([\s\S]*?)<\/title>/i.exec(body);
    const titleText = title ? decode(title[1]).trim() : '';
    check('unique non-empty <title>', titleText.length > 5 && titleText.length < 90, titleText);
    if (test.robots === 'index, follow') {
      const desc = /<meta[^>]+name="description"[^>]+content="([^"]*)"/i.exec(body);
      check('meta description', !!desc && decode(desc[1]).length >= 50, desc ? `${decode(desc[1]).length} chars` : 'missing');
    }
    if (test.canonical) {
      const link = /<link[^>]+rel="canonical"[^>]+href="([^"]*)"/i.exec(body);
      const href = link ? decode(link[1]) : '';
      check(`canonical ends with ${test.canonical}`, href.endsWith(test.canonical), href);
    } else {
      check('no canonical on non-indexable page', !/rel="canonical"/i.test(body));
    }
    if (test.robots) {
      const metas = [...body.matchAll(/<meta[^>]+name="robots"[^>]+content="([^"]*)"/gi)].map((m) => m[1]);
      check(`robots contains "${test.robots}"`, metas.some((m) => m.includes(test.robots)), metas.join(' | ') || 'missing');
    }
    const h1s = [...body.matchAll(/<h1[\s>][\s\S]*?<\/h1>/gi)];
    check('exactly one <h1>', h1s.length === 1, `count=${h1s.length}`);
    const blocks = [...body.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)];
    const types = [];
    let jsonOk = true;
    for (const block of blocks) {
      try {
        const parsed = JSON.parse(block[1]);
        types.push(...(parsed['@graph'] || [parsed]).map((n) => n['@type']));
      } catch {
        jsonOk = false;
      }
    }
    check('JSON-LD valid', jsonOk && (blocks.length === 0 || types.length > 0), types.join(', ') || 'none');
    if (test.expect === 200 && test.robots === 'index, follow') {
      check('has og:title + og:url', /property="og:title"/i.test(body) && /property="og:url"/i.test(body));
      check('has lang=fa dir=rtl', /<html[^>]+lang="fa"[^>]+dir="rtl"/i.test(body) || /<html[^>]+dir="rtl"[^>]+lang="fa"/i.test(body));
    }
  } else if (test.kind === 'xml') {
    check('content-type xml', (res.headers.get('content-type') || '').includes('xml'), res.headers.get('content-type') || '');
    check('well-formed urlset/sitemapindex/rss', /<(urlset|sitemapindex|rss)\b/.test(body));
  }

  if (test.path === '/sitemap-products.xml') {
    const locs = [...body.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => decode(m[1]));
    check('sitemap has 24 product URLs', locs.length === 24, `count=${locs.length}`);
    check('all product URLs are absolute & unique', new Set(locs).size === locs.length && locs.every((l) => /^https?:\/\//.test(l)));
  }
  if (test.path === '/sitemap.xml') {
    check('index references product sitemap', body.includes('/sitemap-products.xml'));
  }
  if (test.path === '/robots.txt') {
    check('disallows /panel', /Disallow: \/panel/.test(body));
    check('disallows /api/', /Disallow: \/api\//.test(body));
    check('references sitemap', /Sitemap: https?:\/\/.+\/sitemap\.xml/.test(body));
  }
}

console.log(`\n${failures === 0 ? 'ALL CHECKS PASSED' : `${failures} CHECK(S) FAILED`}`);
process.exitCode = failures === 0 ? 0 : 1;
