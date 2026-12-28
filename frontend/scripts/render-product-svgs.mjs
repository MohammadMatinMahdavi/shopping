/**
 * Renders the built-in pack art (PackShot.vue) into standalone SVG files that can be
 * stored in the database (MediaAsset) and served from /media/products/<slug>.svg.
 *
 * Usage: node scripts/render-product-svgs.mjs <output-dir>
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createSSRApp, h } from 'vue';
import { renderToString } from '@vue/server-renderer';
import { createServer } from 'vite';
import vue from '@vitejs/plugin-vue';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.resolve(process.argv[2] || path.join(root, '.product-svgs'));

// Base names match the product seed data (frontend/app/data/catalog.ts + PACKS keys).
const PRODUCTS = [
  ['chips-salt', 'چیپس سیب‌زمینی نمکی', 90],
  ['chips-vinegar', 'چیپس سرکه و نمک', 90],
  ['chips-paprika', 'چیپس فلفلی تند', 85],
  ['chips-cheese', 'چیپس پنیری', 85],
  ['cheese-puffs', 'پفک پنیری', 80],
  ['puffs-salt', 'پفک نمکی', 80],
  ['puffs-ketchup', 'پفک کچاپ', 80],
  ['puffs-chili', 'پفک فلفلی', 80],
  ['dark-chocolate', 'شکلات تلخ ۷۰٪', 100],
  ['milk-chocolate', 'شکلات شیری فندقی', 100],
  ['wafer', 'ویفر شکلاتی', 90],
  ['mixed-nuts', 'آجیل مخلوط', 250],
  ['peanuts', 'بادام زمینی نمکی', 200],
  ['orange-soda', 'نوشابه پرتقالی', 330],
  ['pomegranate-juice', 'آب انار طبیعی', 300],
  ['popcorn', 'پاپ‌کورن شکلاتی', 120],
  ['lavashak', 'لواشک آلو خانگی', 150],
];

const server = await createServer({
  root,
  configFile: false,
  logLevel: 'error',
  plugins: [vue()],
  server: { middlewareMode: true },
  appType: 'custom',
});

try {
  const { default: PackShot } = await server.ssrLoadModule('/app/components/PackShot.vue');
  fs.mkdirSync(outDir, { recursive: true });
  for (const [slug, name, weight] of PRODUCTS) {
    const app = createSSRApp({ render: () => h(PackShot, { slug, name, weight }) });
    let svg = await renderToString(app);
    svg = svg
      .replace('<svg ', '<svg width="440" height="440" ')
      .replace(/aria-label="[^"]*"/, `aria-label="${name}"`);
    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n${svg}\n`;
    fs.writeFileSync(path.join(outDir, `${slug}.svg`), xml, 'utf8');
    console.log('rendered', slug, xml.length);
  }
} finally {
  await server.close();
}
