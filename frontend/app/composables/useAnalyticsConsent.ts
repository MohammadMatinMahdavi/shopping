import type { ConsentValue } from '~/lib/analytics';
import { setAnalyticsConsent, trackPageView } from '~/lib/analytics';

/**
 * Reactive analytics consent state shared by the consent banner and the GA4 plugin.
 * When no GA4 measurement ID is configured the banner stays hidden.
 */
export function useAnalyticsConsent() {
  const config = useRuntimeConfig();
  const router = useRouter();
  const consent = useState<ConsentValue>('analytics-consent', () => 'unset');
  const enabled = computed(() => Boolean(config.public.ga4Id));

  function accept() {
    setAnalyticsConsent('granted');
    consent.value = 'granted';
    trackPageView(router.currentRoute.value.fullPath);
  }

  function decline() {
    setAnalyticsConsent('denied');
    consent.value = 'denied';
  }

  return { consent, enabled, accept, decline };
}
