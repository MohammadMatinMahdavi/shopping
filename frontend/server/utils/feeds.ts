/**
 * Server-only helpers for sitemaps, robots.txt and the product feed.
 * Data always comes live from the existing Flask API, so newly added products and
 * categories are reflected automatically without a redeploy.
 */

export interface FeedProduct {
  id: number;
  name: string;
  description: string | null;
  price: number;
  discount_percent: number;
  effective_price: number;
  stock: number;
  category: string | null;
  weight_grams: number | null;
  image_url: string | null;
  slug?: string | null;
  brand?: string | null;
  updated_at?: string | null;
}

export const FEED_CHUNK_SIZE = 45000;

export function backendBaseUrl(): string {
  const config = useRuntimeConfig();
  return String(config.backendUrl || 'http://127.0.0.1:5000').replace(/\/+$/, '');
}

export function publicSiteUrl(): string {
  const config = useRuntimeConfig();
  return String(config.public.siteUrl || 'http://localhost:3000').replace(/\/+$/, '');
}

/** Fetches the public product list from the Flask API. Returns an empty list if the backend is unreachable. */
export async function fetchFeedProducts(): Promise<FeedProduct[]> {
  try {
    const data = await $fetch<{ products: FeedProduct[] }>(`${backendBaseUrl()}/api/v1/products`, {
      timeout: 8000,
      retry: 0,
    });
    return Array.isArray(data?.products) ? data.products : [];
  } catch {
    return [];
  }
}

export function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/** Mirror of the frontend slug rules (kept dependency-free for Nitro). */
export function feedProductSlug(product: Pick<FeedProduct, 'id' | 'image_url' | 'slug'>): string {
  const explicit = product.slug?.trim();
  if (explicit) return explicit;
  const match = /\/products\/([\w-]+)\.(?:svg|png|jpe?g|webp|avif)/i.exec(product.image_url ?? '');
  return match?.[1] ?? `p-${product.id}`;
}

export function feedCategorySlug(name: string): string {
  return name.trim().replace(/\s+/g, '-').replace(/-+/g, '-').toLowerCase();
}

export function feedProductUrl(siteUrl: string, product: Pick<FeedProduct, 'id' | 'image_url' | 'slug'>): string {
  return `${siteUrl}/products/${encodeURIComponent(feedProductSlug(product))}`;
}

export function feedCategoryUrl(siteUrl: string, name: string): string {
  return `${siteUrl}/categories/${encodeURIComponent(feedCategorySlug(name))}`;
}

export function uniqueCategories(products: FeedProduct[]): string[] {
  const names: string[] = [];
  for (const product of products) {
    const name = product.category?.trim();
    if (name && !names.includes(name)) names.push(name);
  }
  return names;
}

/** Absolute URL for any real product image stored in the database (`/media/...`, `/uploads/...`, http). */
export function feedProductImage(siteUrl: string, product: Pick<FeedProduct, 'image_url'>): string | null {
  const url = product.image_url?.trim();
  if (!url) return null;
  if (/^https?:\/\//i.test(url)) return url;
  if (url.startsWith('/')) return `${siteUrl}${url}`;
  return null;
}

export function xmlResponse(event: Parameters<typeof setHeader>[0], body: string): string {
  setHeader(event, 'content-type', 'application/xml; charset=UTF-8');
  return `<?xml version="1.0" encoding="UTF-8"?>\n${body}`;
}
