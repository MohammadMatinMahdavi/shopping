import type { Product, StoreSettings } from '~/types';
import { isUploadedImage } from '~/data/catalog';
import { absoluteUrl, siteOrigin, productPath, categoryPath } from '~/lib/urls';

export interface BreadcrumbItem {
  name: string;
  path?: string;
}

const SITE_NAME = 'پخش پرویز نیا';

/**
 * Real image URL for a product, or null when only placeholder art exists.
 * Uploaded product photos (`/uploads/...` or absolute URLs) are used; the built-in gallery
 * art is rendered inline as SVG on the page and is not a standalone image file, so it is
 * never advertised in structured data, Open Graph or the product feed.
 */
export function productImageUrl(product: Pick<Product, 'image_url'>, siteUrl: string): string | null {
  const url = product.image_url?.trim();
  if (!url || !isUploadedImage(url)) return null;
  if (/^https?:\/\//i.test(url)) return url;
  if (url.startsWith('/')) return absoluteUrl(siteUrl, url);
  return null;
}

export const BRAND_INSTAGRAM_URL = 'https://instagram.com/Pakhsh_parviznia';
export const BRAND_ADDRESS = {
  streetAddress: 'قم، جاده کوه سفید، کوچه ۲۳، نبش کوچه ۳',
  addressLocality: 'قم',
  addressRegion: 'قم',
  addressCountry: 'IR',
};
export const BRAND_LOGO_PATH = '/media/brand/logo.jpg';

export function organizationSchema(siteUrl: string, settings?: Partial<StoreSettings> | null) {
  const origin = siteOrigin(siteUrl);
  const sameAs: string[] = [BRAND_INSTAGRAM_URL];
  const logoUrl = absoluteUrl(origin, BRAND_LOGO_PATH);
  const node: Record<string, unknown> = {
    '@type': ['Organization', 'Store'],
    '@id': `${origin}/#organization`,
    name: SITE_NAME,
    alternateName: 'Pakhsh Parviz Nia',
    url: `${origin}/`,
    logo: {
      '@type': 'ImageObject',
      url: logoUrl,
      width: 1080,
      height: 555,
      caption: SITE_NAME,
    },
    image: [logoUrl, absoluteUrl(origin, '/media/brand/badge.jpg')],
    address: {
      '@type': 'PostalAddress',
      ...BRAND_ADDRESS,
    },
    areaServed: 'IR',
    currenciesAccepted: 'IRR',
    paymentAccepted: 'Online payment (Zarinpal)',
    sameAs,
  };
  const phone = settings?.support_phone?.trim() || '09124521230';
  if (phone) {
    node.telephone = phone;
    node.contactPoint = [
      {
        '@type': 'ContactPoint',
        telephone: phone,
        contactType: 'customer service',
        areaServed: 'IR',
        availableLanguage: ['fa'],
      },
    ];
  }
  return node;
}

export function websiteSchema(siteUrl: string) {
  const origin = siteOrigin(siteUrl);
  return {
    '@type': 'WebSite',
    '@id': `${origin}/#website`,
    name: SITE_NAME,
    alternateName: 'Snack Shop',
    url: `${origin}/`,
    inLanguage: 'fa-IR',
    publisher: { '@id': `${origin}/#organization` },
  };
}

export function breadcrumbSchema(items: BreadcrumbItem[], siteUrl: string) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      ...(item.path ? { item: absoluteUrl(siteUrl, item.path) } : {}),
    })),
  };
}

export function productSchema(
  product: Product,
  options: { siteUrl: string; description: string; imageUrl: string | null },
) {
  const { siteUrl, description, imageUrl } = options;
  const origin = siteOrigin(siteUrl);
  const url = absoluteUrl(origin, productPath(product));
  const inStock = product.stock > 0;

  const node: Record<string, unknown> = {
    '@type': 'Product',
    '@id': `${url}#product`,
    name: product.name,
    description,
    sku: `SNK-${product.id}`,
    url,
    ...(imageUrl ? { image: [imageUrl] } : {}),
    ...(product.category ? { category: product.category } : {}),
    ...(product.brand?.trim() ? { brand: { '@type': 'Brand', name: product.brand.trim() } } : {}),
    ...(product.weight_grams
      ? { weight: { '@type': 'QuantitativeValue', value: product.weight_grams, unitCode: 'GRM' } }
      : {}),
    offers: {
      '@type': 'Offer',
      url,
      price: product.effective_price * 10, // Prices are stored in Toman; Schema.org/Google expect IRR (Rial).
      priceCurrency: 'IRR',
      availability: inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      itemCondition: 'https://schema.org/NewCondition',
      seller: { '@id': `${origin}/#organization` },
    },
  };
  if (product.updated_at) {
    node.dateModified = product.updated_at;
  }
  return node;
}

export function itemListSchema(
  products: Product[],
  options: { siteUrl: string; name: string; description?: string; listId: string },
) {
  const { siteUrl, name, description, listId } = options;
  const origin = siteOrigin(siteUrl);
  return {
    '@type': 'ItemList',
    '@id': `${origin}${listId}#itemlist`,
    name,
    ...(description ? { description } : {}),
    numberOfItems: products.length,
    itemListOrder: 'https://schema.org/ItemListOrderAscending',
    itemListElement: products.map((product, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      url: absoluteUrl(origin, productPath(product)),
      name: product.name,
    })),
  };
}

export function collectionPageSchema(options: {
  siteUrl: string;
  path: string;
  name: string;
  description: string;
}) {
  const { siteUrl, path, name, description } = options;
  const origin = siteOrigin(siteUrl);
  const url = absoluteUrl(origin, path);
  return {
    '@type': 'CollectionPage',
    '@id': `${url}#collection`,
    url,
    name,
    description,
    inLanguage: 'fa-IR',
    isPartOf: { '@id': `${origin}/#website` },
  };
}

export function categoryPathFor(name: string): string {
  return categoryPath(name);
}
