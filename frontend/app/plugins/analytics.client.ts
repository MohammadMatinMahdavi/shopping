import { getStoredConsent, initAnalytics, trackPageView } from '~/lib/analytics';

/**
 * Boots GA4 only when a real measurement ID is provided through NUXT_PUBLIC_GA4_ID.
 * Page views are sent manually so SPA navigations are measured exactly once.
 * Reactive consent state is applied only after hydration so the consent banner's SSR
 * markup matches the first client render for returning visitors.
 */
export default defineNuxtPlugin((nuxtApp) => {
  const config = useRuntimeConfig();
  const id = String(config.public.ga4Id || '').trim();
  if (!id) return;

  const consent = useState<'granted' | 'denied' | 'unset'>('analytics-consent', () => 'unset');
  const stored = getStoredConsent();
  initAnalytics(id, stored);

  const router = useRouter();
  let lastPath = '';

  function send(path: string) {
    if (!path || path === lastPath) return;
    lastPath = path;
    trackPageView(path);
  }

  const applyConsent = () => {
    consent.value = stored;
    if (stored === 'granted') send(router.currentRoute.value.fullPath);
  };

  if (nuxtApp.isHydrating) {
    nuxtApp.hooks.hookOnce('app:suspense:resolve', applyConsent);
  } else {
    applyConsent();
  }

  router.afterEach((to, from) => {
    if (to.fullPath === from.fullPath) return;
    send(to.fullPath);
  });
});
