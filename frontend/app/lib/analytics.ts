import type { Product } from '~/types';

/**
 * Lightweight, consent-aware GA4 measurement layer.
 * Nothing is loaded until a real measurement ID is configured via NUXT_PUBLIC_GA4_ID
 * and the visitor accepts analytics storage.
 */

export type ConsentValue = 'granted' | 'denied' | 'unset';

const CONSENT_KEY = 'snack-shop:analytics-consent';
const PURCHASE_KEY_PREFIX = 'snack-shop:ga4-purchase:';
const CLIENT_ID_KEY = 'snack-shop:ga-client-id';

let measurementId = '';
let initialised = false;

type Gtag = (...args: unknown[]) => void;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: Gtag;
  }
}

function ensureGtag(): void {
  if (!import.meta.client) return;
  window.dataLayer = window.dataLayer || [];
  if (!window.gtag) {
    window.gtag = function gtag() {
      // GA4 expects the `arguments` object here.
      // eslint-disable-next-line prefer-rest-params
      window.dataLayer!.push(arguments);
    };
  }
}

function gtag(...args: unknown[]): void {
  if (!import.meta.client) return;
  ensureGtag();
  window.gtag!(...args);
}

export function getStoredConsent(): ConsentValue {
  if (!import.meta.client) return 'unset';
  try {
    const value = window.localStorage.getItem(CONSENT_KEY);
    return value === 'granted' || value === 'denied' ? value : 'unset';
  } catch {
    return 'unset';
  }
}

export function storeConsent(value: Exclude<ConsentValue, 'unset'>): void {
  if (!import.meta.client) return;
  try {
    window.localStorage.setItem(CONSENT_KEY, value);
  } catch {
    /* storage unavailable: consent simply lasts for this page view */
  }
}

function consentState(): 'granted' | 'denied' {
  return getStoredConsent() === 'granted' ? 'granted' : 'denied';
}

/** Returns a stable per-browser client id so events can be deduplicated without cookies. */
function clientId(): string {
  if (!import.meta.client) return '';
  try {
    const existing = window.localStorage.getItem(CLIENT_ID_KEY);
    if (existing) return existing;
    const generated = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
    window.localStorage.setItem(CLIENT_ID_KEY, generated);
    return generated;
  } catch {
    return '';
  }
}

export function initAnalytics(id: string, initialConsent: ConsentValue): void {
  if (!import.meta.client || !id || initialised) return;
  measurementId = id;
  initialised = true;
  ensureGtag();

  gtag('consent', 'default', {
    analytics_storage: initialConsent === 'granted' ? 'granted' : 'denied',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
  });
  gtag('set', 'client_id', clientId());

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
  document.head.appendChild(script);

  gtag('js', new Date());
  gtag('config', id, {
    send_page_view: false,
    currency: 'IRR',
  });
}

export function setAnalyticsConsent(value: 'granted' | 'denied'): void {
  storeConsent(value);
  if (!import.meta.client || !initialised) return;
  gtag('consent', 'update', {
    analytics_storage: value,
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
  });
}

export function analyticsReady(): boolean {
  return import.meta.client && initialised && !!measurementId && getStoredConsent() === 'granted';
}

export function trackEvent(name: string, params: Record<string, unknown> = {}): void {
  if (!analyticsReady()) return;
  gtag('event', name, params);
}

export function trackPageView(path: string): void {
  if (!analyticsReady()) return;
  const location = `${window.location.origin}${path}`;
  gtag('event', 'page_view', {
    page_path: path,
    page_location: location,
    page_title: document.title,
  });
}

/* ----------------------------- e-commerce helpers ---------------------------- */

/** Toman → Rial (×10) so GA4 revenue matches IRR payment amounts. */
export function toRial(toman: number): number {
  return Math.round(toman * 10);
}

function itemParams(product: Product, quantity = 1) {
  return {
    item_id: String(product.id),
    item_name: product.name,
    ...(product.category ? { item_category: product.category } : {}),
    price: toRial(product.effective_price),
    quantity,
  };
}

export function trackViewItem(product: Product): void {
  trackEvent('view_item', {
    currency: 'IRR',
    value: toRial(product.effective_price),
    items: [itemParams(product)],
  });
}

export function trackSelectItem(product: Product, listName: string): void {
  trackEvent('select_item', {
    item_list_name: listName,
    items: [itemParams(product)],
  });
}

export function trackAddToCart(product: Product, quantity: number): void {
  trackEvent('add_to_cart', {
    currency: 'IRR',
    value: toRial(product.effective_price * quantity),
    items: [itemParams(product, quantity)],
  });
}

export function trackBeginCheckout(items: Array<{ product: Product; quantity: number }>, total: number): void {
  trackEvent('begin_checkout', {
    currency: 'IRR',
    value: toRial(total),
    items: items.map(({ product, quantity }) => itemParams(product, quantity)),
  });
}

export interface PurchaseItem {
  productId: number;
  name: string;
  quantity: number;
  unitPrice: number;
}

/** Fires `purchase` at most once per order id on this browser. */
export function trackPurchase(orderId: number, total: number, items: PurchaseItem[]): void {
  if (!analyticsReady() || !orderId) return;
  const key = `${PURCHASE_KEY_PREFIX}${orderId}`;
  try {
    if (window.localStorage.getItem(key)) return;
    window.localStorage.setItem(key, new Date().toISOString());
  } catch {
    /* if storage is unavailable we simply skip dedupe */
  }
  trackEvent('purchase', {
    transaction_id: `SNK-${orderId}`,
    currency: 'IRR',
    value: toRial(total),
    items: items.map((item) => ({
      item_id: String(item.productId),
      item_name: item.name,
      price: toRial(item.unitPrice),
      quantity: item.quantity,
    })),
  });
}
