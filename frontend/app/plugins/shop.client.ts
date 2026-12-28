import { useShopStore } from '~/stores/shop';

/**
 * Client-only bootstrap that runs once AFTER hydration has finished:
 * restores cart/orders from localStorage, reconciles them with the SSR catalog and
 * resumes the customer session.
 *
 * Restoring before hydration would make the first client render differ from the SSR HTML
 * (cart steppers, badge counts, account menu) for returning visitors and cause hydration
 * mismatches. `app:mounted` is still too early because the storefront layout awaits the
 * catalog, so the reliable hydration boundary is `app:suspense:resolve` (with
 * `page:finish` as a fallback for pages rendered outside the layout suspense).
 */
export default defineNuxtPlugin((nuxtApp) => {
  const shop = useShopStore();
  let booted = false;

  const boot = () => {
    if (booted) return;
    booted = true;
    shop.restoreClientState();
    void shop.bootstrapAuth();
  };

  if (nuxtApp.isHydrating) {
    nuxtApp.hooks.hookOnce('app:suspense:resolve', boot);
    nuxtApp.hooks.hookOnce('page:finish', boot);
  } else {
    boot();
  }
});
