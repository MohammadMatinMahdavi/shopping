import type { Product } from '~/types';
import { getImageSlug } from '~/data/catalog';

/** Normalizes the configured origin (no trailing slash). */
export function siteOrigin(siteUrl: string): string {
  return (siteUrl || '').replace(/\/+$/, '');
}

/** Builds an absolute URL from the configured origin and an already-encoded path. */
export function absoluteUrl(siteUrl: string, path: string): string {
  const origin = siteOrigin(siteUrl);
  if (/^https?:\/\//i.test(path)) return path;
  return `${origin}${path.startsWith('/') ? path : `/${path}`}`;
}

/**
 * Stable, human-readable product slug.
 * - Uploaded photos / unknown art fall back to an id-based slug that never changes.
 * - Seeded product photos expose their ASCII slug (e.g. «traditional-chips»).
 */
export function getProductSlug(product: Pick<Product, 'id' | 'image_url' | 'slug'>): string {
  const explicit = product.slug?.trim();
  if (explicit) return explicit;
  const artSlug = getImageSlug(product.image_url);
  return artSlug || `p-${product.id}`;
}

export function productPath(product: Pick<Product, 'id' | 'image_url' | 'slug'>): string {
  return `/products/${encodeURIComponent(getProductSlug(product))}`;
}

/** Dedicated SEO title: uses the backend override when present, otherwise a natural default. */
export function productSeoTitle(product: Product): string {
  const custom = product.seo_title?.trim();
  if (custom) return custom;
  return `خرید ${product.name} | قیمت و مشخصات`;
}

/** Dedicated meta description; never longer than ~160 characters. */
export function productSeoDescription(product: Product, description: string): string {
  const custom = product.seo_description?.trim();
  const base = (custom || description || '').replace(/\s+/g, ' ').trim();
  const price = `${product.effective_price.toLocaleString('fa-IR')} تومان`;
  const suffix = product.stock > 0 ? ` قیمت: ${price} | ارسال سریع از پخش پرویز نیا.` : ' | فعلاً ناموجود در پخش پرویز نیا.';
  const full = `${base}${suffix}`;
  if (full.length <= 160) return full;
  return `${full.slice(0, 157).trimEnd()}…`;
}

/** Persian category names are used as readable, deterministic slugs: «چیپس و پفک» → «چیپس-و-پفک». */
export function categorySlug(name: string): string {
  return name.trim().replace(/\s+/g, '-').replace(/-+/g, '-').toLowerCase();
}

export function categoryPath(name: string): string {
  return `/categories/${encodeURIComponent(categorySlug(name))}`;
}

export function findCategoryBySlug(categories: Array<{ name: string }>, slug: string): string | null {
  const decoded = (() => {
    try {
      return decodeURIComponent(slug);
    } catch {
      return slug;
    }
  })();
  const exact = categories.find((cat) => cat.name === decoded);
  if (exact) return exact.name;
  const normalized = decoded.trim().replace(/\s+/g, '-').toLowerCase();
  return categories.find((cat) => categorySlug(cat.name) === normalized)?.name ?? null;
}

export function findProductBySlug(products: Product[], slug: string): Product | null {
  const decoded = (() => {
    try {
      return decodeURIComponent(slug);
    } catch {
      return slug;
    }
  })();
  const bySlug = products.find((product) => getProductSlug(product) === decoded);
  if (bySlug) return bySlug;
  // Legacy / numeric / id-based URLs keep working and are redirected to the canonical slug.
  const numeric = /^(?:p-)?(\d+)$/i.exec(decoded);
  if (numeric) {
    const id = Number(numeric[1]);
    return products.find((product) => product.id === id) ?? null;
  }
  return null;
}

/** True when the accessed slug differs from the canonical one (caller should 301-redirect). */
export function needsCanonicalSlugRedirect(product: Product, slug: string): boolean {
  return decodeURIComponentSafe(slug) !== getProductSlug(product);
}

export function decodeURIComponentSafe(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}
