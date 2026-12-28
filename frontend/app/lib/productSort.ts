import type { Product, SortKey } from '~/types';

export const SORT_OPTIONS: Array<{ value: SortKey; label: string }> = [
  { value: 'featured', label: 'پیشنهاد پخش پرویز نیا' },
  { value: 'discount', label: 'بیشترین تخفیف' },
  { value: 'price-asc', label: 'ارزان‌ترین' },
  { value: 'price-desc', label: 'گران‌ترین' },
  { value: 'stock', label: 'بیشترین موجودی' },
];

export function isSortKey(value: unknown): value is SortKey {
  return typeof value === 'string' && SORT_OPTIONS.some((option) => option.value === value);
}

/** Deterministic product ordering shared by the storefront grid and SEO landing pages. */
export function sortProducts(list: Product[], sort: SortKey): Product[] {
  const sorted = [...list];
  switch (sort) {
    case 'price-asc':
      sorted.sort((a, b) => a.effective_price - b.effective_price || a.id - b.id);
      break;
    case 'price-desc':
      sorted.sort((a, b) => b.effective_price - a.effective_price || a.id - b.id);
      break;
    case 'stock':
      sorted.sort((a, b) => b.stock - a.stock || a.id - b.id);
      break;
    case 'discount':
      sorted.sort(
        (a, b) => b.discount_percent - a.discount_percent || a.effective_price - b.effective_price || a.id - b.id,
      );
      break;
    default:
      break;
  }
  return sorted;
}

/** Related products: same category first, then other in-stock products (never the current one). */
export function relatedProducts(products: Product[], current: Product, limit = 4): Product[] {
  const others = products.filter((product) => product.id !== current.id);
  const sameCategory = others.filter((product) => product.category && product.category === current.category);
  const rest = others
    .filter((product) => !sameCategory.includes(product))
    .sort((a, b) => b.discount_percent - a.discount_percent || b.stock - a.stock || a.id - b.id);
  return [...sameCategory, ...rest].slice(0, limit);
}
