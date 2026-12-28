import type { Product, StoreSettings } from '~/types';
import { useShopStore } from '~/stores/shop';

export const DEFAULT_SETTINGS: StoreSettings = {
  shipping_fee: 30000,
  packaging_fee: 30000,
  free_shipping: true,
  min_order_amount: 0,
  support_phone: '',
  announcement_text: '',
  announcement_enabled: false,
};

export interface CatalogPayload {
  ok: boolean;
  products: Product[];
  settings: StoreSettings;
  error: string | null;
}

/**
 * Fetches the product catalog and store settings on the server during SSR and reuses the
 * payload on the client (no duplicate request, no empty HTML). Every storefront page that
 * renders products awaits this composable, which also hydrates the Pinia shop store.
 */
export async function useCatalog() {
  const shop = useShopStore();
  const config = useRuntimeConfig();

  const { data, refresh, error: asyncError, pending } = await useAsyncData<CatalogPayload>(
    'catalog',
    async () => {
      const serverBase = String(config.backendUrl || '').replace(/\/+$/, '');
      const baseURL = import.meta.server && serverBase ? serverBase : undefined;
      try {
        const [productsRes, settingsRes] = await Promise.all([
          $fetch<{ products: Product[] }>('/api/v1/products', { baseURL, timeout: 8000 }),
          $fetch<StoreSettings>('/api/v1/settings', { baseURL, timeout: 8000 }).catch(() => ({ ...DEFAULT_SETTINGS })),
        ]);
        return {
          ok: true,
          products: Array.isArray(productsRes.products) ? productsRes.products : [],
          settings: { ...DEFAULT_SETTINGS, ...settingsRes },
          error: null,
        } satisfies CatalogPayload;
      } catch {
        return {
          ok: false,
          products: [],
          settings: { ...DEFAULT_SETTINGS },
          error: 'ارتباط با سرور برقرار نشد. لطفاً از فعال بودن بک‌اند مطمئن شوید.',
        } satisfies CatalogPayload;
      }
    },
    {
      default: () => ({ ok: false, products: [], settings: { ...DEFAULT_SETTINGS }, error: null }),
    },
  );

  function apply(payload: CatalogPayload | null) {
    if (!payload) return;
    shop.hydrateCatalog(payload.products, payload.settings, payload.ok ? null : (payload.error ?? 'خطا در دریافت محصولات'));
  }

  apply(data.value);
  watch(data, apply);

  if (asyncError.value && !data.value?.error) {
    shop.hydrateCatalog([], { ...DEFAULT_SETTINGS }, 'خطا در دریافت محصولات');
  }

  return {
    data,
    refresh,
    pending,
    products: computed(() => data.value?.products ?? []),
    settings: computed(() => data.value?.settings ?? DEFAULT_SETTINGS),
    ok: computed(() => data.value?.ok ?? false),
  };
}
