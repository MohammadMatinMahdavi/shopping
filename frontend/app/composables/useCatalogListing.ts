import type { Product, SortKey } from '~/types';
import { SORT_OPTIONS, isSortKey, sortProducts } from '~/lib/productSort';

/**
 * Shared listing controls (sort + page) driven by URL query parameters.
 * Plain Nuxt routing replaces the query so every state is shareable; canonical/robots
 * handling stays in the page that owns the listing.
 */
export function useCatalogListing(defaultSort: SortKey = 'featured') {
  const route = useRoute();
  const router = useRouter();

  const sort = computed<SortKey>(() => (isSortKey(route.query.sort) ? route.query.sort : defaultSort));

  const page = computed<number>(() => {
    const raw = Array.isArray(route.query.page) ? route.query.page[0] : route.query.page;
    const parsed = Number(raw);
    return Number.isInteger(parsed) && parsed > 0 ? parsed : 1;
  });

  function setSort(value: string) {
    const next: Record<string, string> = {};
    for (const [key, val] of Object.entries(route.query)) {
      if (typeof val === 'string' && key !== 'sort' && key !== 'page') next[key] = val;
    }
    if (isSortKey(value) && value !== defaultSort) next.sort = value;
    void router.replace({ query: next });
  }

  function pagePath(path: string, pageNumber: number) {
    return pageNumber > 1 ? `${path}?page=${pageNumber}` : path;
  }

  return { sort, page, setSort, pagePath, options: SORT_OPTIONS };
}

/** Slices a sorted product list for the current page (1-based). */
export function paginateProducts(list: Product[], page: number, perPage: number) {
  const totalPages = Math.max(1, Math.ceil(list.length / perPage));
  const current = Math.min(Math.max(1, page), totalPages);
  const offset = (current - 1) * perPage;
  return {
    items: list.slice(offset, offset + perPage),
    current,
    totalPages,
  };
}

/** Shared, stable sort of a product list from the `sort` query value. */
export function useSortedProducts(products: Ref<Product[]>, sort: Ref<SortKey>) {
  return computed(() => sortProducts(products.value, sort.value));
}
