import { computed, ref, watch } from 'vue';
import { defineStore } from 'pinia';
import {
  ApiError,
  fetchMe,
  fetchMyOrders,
  fetchOrderPayment,
  fetchProducts,
  fetchQuote,
  fetchSettings,
  loginUser,
  logoutUser,
  registerUser,
  startPayment,
  submitOrder,
} from '../api';
import type {
  CartLine,
  CategoryInfo,
  CreateOrderPayload,
  OrderPaymentResponse,
  OrderResponse,
  Payment,
  PendingPayment,
  Product,
  Quote,
  SavedOrder,
  SavedOrderItem,
  ServerOrder,
  StartPaymentResponse,
  StoreSettings,
  ToastMessage,
  ToastVariant,
  User,
} from '../types';
import { faNumber, toman } from '../lib/format';
import { cartLineKey } from '../lib/cart';
import { trackAddToCart, trackBeginCheckout, trackSelectItem, trackEvent } from '../lib/analytics';

const CART_STORAGE_KEY = 'snack-shop:cart:v1';
const ORDERS_STORAGE_KEY = 'snack-shop:orders:v1';
const PENDING_PAYMENT_KEY = 'snack-shop:pending-payment:v1';
const DEFAULT_SHIPPING_FEE = 30000;

export type AuthMode = 'login' | 'register';

export type PaymentState =
  | 'idle'
  | 'starting'
  | 'redirecting'
  | 'failed'
  | 'paid'
  | 'canceled'
  | 'pending'
  | 'processing';

function loadStoredCart(): CartLine[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (line): line is CartLine =>
          !!line &&
          typeof line === 'object' &&
          Number.isInteger((line as CartLine).productId) &&
          Number.isInteger((line as CartLine).quantity) &&
          (line as CartLine).quantity > 0 &&
          ((line as CartLine).flavor === null ||
            (line as CartLine).flavor === undefined ||
            typeof (line as CartLine).flavor === 'string'),
      )
      .map((line) => ({
        productId: line.productId,
        flavor: typeof line.flavor === 'string' && line.flavor ? line.flavor : null,
        quantity: line.quantity,
      }));
  } catch {
    return [];
  }
}

function loadStoredOrders(): SavedOrder[] {
  try {
    const raw = localStorage.getItem(ORDERS_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (order): order is SavedOrder =>
        !!order &&
        typeof order === 'object' &&
        Number.isInteger((order as SavedOrder).orderId) &&
        typeof (order as SavedOrder).userPhone === 'string' &&
        Array.isArray((order as SavedOrder).items),
    );
  } catch {
    return [];
  }
}

export function loadPendingPayment(): PendingPayment | null {
  try {
    const raw = localStorage.getItem(PENDING_PAYMENT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PendingPayment;
    if (!parsed || !Number.isInteger(parsed.orderId)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export const useShopStore = defineStore('shop', () => {
  /* ----------------------------- catalog state ---------------------------- */
  const products = ref<Product[]>([]);
  const productsLoading = ref(true);
  const productsError = ref<string | null>(null);
  const query = ref('');
  const category = ref('all');
  const categoryScrollTick = ref(0);
  const settings = ref<StoreSettings>({
    shipping_fee: DEFAULT_SHIPPING_FEE,
    packaging_fee: DEFAULT_SHIPPING_FEE,
    free_shipping: true,
    min_order_amount: 0,
    support_phone: '',
    announcement_text: '',
    announcement_enabled: false,
  });
  const settingsLoaded = ref(false);

  /* ------------------------------- cart state ----------------------------- */
  // localStorage is restored in a client-only plugin (restoreClientState) so SSR HTML
  // never depends on browser storage and hydration cannot overwrite the visitor's cart.
  const cart = ref<CartLine[]>([]);
  // Flipped on once the visitor's localStorage state has been restored on the client.
  let storageReady = false;
  const quote = ref<Quote | null>(null);
  const quoteLoading = ref(false);
  const quoteError = ref<string | null>(null);
  const quoteRetryTick = ref(0);

  /* ------------------------------- auth state ----------------------------- */
  const user = ref<User | null>(null);
  const authChecked = ref(false);
  const authOpen = ref(false);
  const authMode = ref<AuthMode>('login');
  const accountOpen = ref(false);
  const accountTab = ref<'orders' | 'track'>('orders');

  /* ------------------------------ orders/pay ------------------------------ */
  const savedOrders = ref<SavedOrder[]>([]);
  /** Authoritative orders of the signed-in customer, fetched from the backend. */
  const serverOrders = ref<ServerOrder[]>([]);
  const ordersSyncing = ref(false);
  const ordersLoaded = ref(false);
  const pendingPayment = ref<PendingPayment | null>(null);
  const lastOrder = ref<OrderResponse | null>(null);
  const paymentState = ref<PaymentState>('idle');
  const paymentError = ref<string | null>(null);
  const paymentDetails = ref<Payment | null>(null);
  const paymentUrl = ref<string | null>(null);

  /* ------------------------------- UI state ------------------------------- */
  const cartOpen = ref(false);
  const quickViewId = ref<number | null>(null);
  const checkoutOpen = ref(false);
  const mobileMenuOpen = ref(false);
  const toasts = ref<ToastMessage[]>([]);
  let toastSeq = 0;
  const toastTimers = new Map<number, number>();
  let redirectTimer: number | undefined;

  /* -------------------------------- getters ------------------------------- */
  const categories = computed<CategoryInfo[]>(() => {
    const map = new Map<string, number>();
    for (const product of products.value) {
      if (!product.category) continue;
      map.set(product.category, (map.get(product.category) ?? 0) + 1);
    }
    return Array.from(map, ([name, count]) => ({ name, count }));
  });

  const quickViewProduct = computed<Product | null>(
    () => products.value.find((p) => p.id === quickViewId.value) ?? null,
  );

  const cartCount = computed(() => cart.value.reduce((sum, line) => sum + line.quantity, 0));

  const cartLines = computed(() =>
    cart.value.flatMap((line) => {
      const product = products.value.find((p) => p.id === line.productId);
      if (!product) return [];
      return [
        {
          key: cartLineKey(line.productId, line.flavor),
          product,
          flavor: line.flavor,
          quantity: line.quantity,
          unitPrice: product.effective_price,
          lineTotal: product.effective_price * line.quantity,
        },
      ];
    }),
  );

  const subtotal = computed(() => cartLines.value.reduce((sum, line) => sum + line.lineTotal, 0));
  const originalSubtotal = computed(() =>
    cartLines.value.reduce((sum, line) => sum + line.product.price * line.quantity, 0),
  );
  const discountTotal = computed(() => Math.max(0, originalSubtotal.value - subtotal.value));
  /** Packaging fee (kept under the legacy `shippingFee` name for compatibility); shipping is always free. */
  const packagingFee = computed(
    () =>
      quote.value?.packaging_fee ??
      quote.value?.shipping_fee ??
      settings.value.packaging_fee ??
      settings.value.shipping_fee ??
      DEFAULT_SHIPPING_FEE,
  );
  const shippingFee = packagingFee;
  const freeShipping = computed(() => quote.value?.free_shipping ?? settings.value.free_shipping ?? true);
  const minOrderAmount = computed(
    () => quote.value?.min_order_amount ?? settings.value.min_order_amount ?? 0,
  );
  const total = computed(() => quote.value?.total ?? subtotal.value + packagingFee.value);
  const amountToMinOrder = computed(() => Math.max(0, minOrderAmount.value - subtotal.value));

  function mapServerOrder(order: ServerOrder, phone: string): SavedOrder {
    return {
      orderId: order.id,
      total: order.total,
      subtotal: order.subtotal,
      discountTotal: order.discount_total ?? 0,
      shippingFee: order.packaging_fee ?? order.shipping_fee ?? 0,
      createdAt: order.created_at ?? order.paid_at ?? new Date().toISOString(),
      recipientName: order.recipient_name,
      recipientPhone: order.recipient_phone,
      userPhone: phone,
      status: order.status,
      items: (order.items ?? []).map((item) => ({
        productId: item.product_id ?? 0,
        name: item.name,
        flavor: item.flavor ?? null,
        quantity: item.quantity,
        unitPrice: item.unit_price,
        lineTotal: item.line_total,
        imageUrl: item.image_url,
        weightGrams: item.weight_grams,
      })),
      paymentId: order.payment_id ?? undefined,
      authority: order.authority ?? undefined,
      paymentStatus: order.payment_status ?? undefined,
      refId: order.ref_id ?? undefined,
      shippingStatus: order.shipping_status,
      trackingCode: order.tracking_code,
      shippedAt: order.shipped_at,
      paidAt: order.paid_at,
    };
  }

  /**
   * Customer order history: backend orders are authoritative for status/payment/fulfilment,
   * while local snapshots fill in orders that have not reached the server list yet.
   */
  const myOrders = computed<SavedOrder[]>(() => {
    const current = user.value;
    if (!current) return [];
    const map = new Map<number, SavedOrder>();
    for (const order of savedOrders.value) {
      if (order.userPhone === current.phone) map.set(order.orderId, order);
    }
    for (const remote of serverOrders.value) {
      const local = map.get(remote.id);
      const mapped = mapServerOrder(remote, current.phone);
      map.set(
        remote.id,
        local
          ? {
              ...local,
              ...mapped,
              // keep the local creation date if the backend has no payment timestamp yet
              createdAt: remote.created_at ?? remote.paid_at ?? local.createdAt,
              items: mapped.items.length > 0 ? mapped.items : local.items,
            }
          : mapped,
      );
    }
    return Array.from(map.values()).sort((a, b) => b.orderId - a.orderId);
  });

  const hasOverlay = computed(
    () =>
      cartOpen.value ||
      checkoutOpen.value ||
      mobileMenuOpen.value ||
      quickViewId.value !== null ||
      lastOrder.value !== null ||
      authOpen.value ||
      accountOpen.value,
  );

  function quantityInCart(productId: number, flavor?: string | null): number {
    if (flavor !== undefined) {
      const key = cartLineKey(productId, flavor);
      return cart.value.find((line) => cartLineKey(line.productId, line.flavor) === key)?.quantity ?? 0;
    }
    return cart.value.filter((line) => line.productId === productId).reduce((sum, line) => sum + line.quantity, 0);
  }

  function stockState(product: Product): 'in' | 'low' | 'out' {
    if (product.stock <= 0) return 'out';
    if (product.stock <= 8) return 'low';
    return 'in';
  }

  /* -------------------------------- toasts -------------------------------- */
  function dismissToast(id: number) {
    toasts.value = toasts.value.filter((toast) => toast.id !== id);
    const timer = toastTimers.get(id);
    if (timer) {
      if (import.meta.client) window.clearTimeout(timer);
      toastTimers.delete(id);
    }
  }

  function notify(input: {
    title: string;
    description?: string;
    variant?: ToastVariant;
    action?: ToastMessage['action'];
    duration?: number;
  }) {
    const id = ++toastSeq;
    const toast: ToastMessage = {
      id,
      title: input.title,
      description: input.description,
      variant: input.variant ?? 'success',
      action: input.action,
    };
    toasts.value = [...toasts.value.slice(-2), toast];
    if (import.meta.client) {
      const timer = window.setTimeout(() => dismissToast(id), input.duration ?? 4200);
      toastTimers.set(id, timer);
    }
  }

  /* -------------------------------- catalog ------------------------------- */
  /** Applies catalog data fetched during SSR (or a later refresh) to the store. */
  function hydrateCatalog(list: Product[], nextSettings: StoreSettings, error: string | null = null) {
    products.value = list;
    productsError.value = error;
    productsLoading.value = false;
    if (nextSettings) {
      settings.value = { ...settings.value, ...nextSettings };
      settingsLoaded.value = true;
    }
    reconcileCart(list);
  }

  /**
   * Client-only: loads the pending-payment marker from localStorage.
   * The gateway callback page calls this before client state is restored (after hydration),
   * so the returning order can be matched without re-rendering cart UI during hydration.
   */
  function restorePendingPayment(): PendingPayment | null {
    if (!import.meta.client) return pendingPayment.value;
    if (!pendingPayment.value) pendingPayment.value = loadPendingPayment();
    return pendingPayment.value;
  }

  /** Client-only: loads cart, saved orders and pending payment from localStorage. */
  function restoreClientState() {
    if (!import.meta.client) return;
    // Pinia hydrates SSR state (with an empty cart) while the app starts; localStorage must stay
    // untouched until the visitor's own browser state has been read, otherwise the persistence
    // watchers below would overwrite the saved cart with the empty server state.
    const storedCart = loadStoredCart();
    const storedOrders = loadStoredOrders();
    if (!pendingPayment.value) pendingPayment.value = loadPendingPayment();
    storageReady = true;
    cart.value = storedCart;
    savedOrders.value = storedOrders;
    reconcileCart(products.value);
  }
  function reconcileCart(list: Product[]) {
    let changed = false;
    const seenPerProduct = new Map<number, number>();
    const seenKeys = new Set<string>();
    const next: CartLine[] = [];
    for (const line of cart.value) {
      const product = list.find((p) => p.id === line.productId);
      if (!product || product.stock <= 0) {
        changed = true;
        continue;
      }
      const flavors = product.flavors ?? [];
      const flavor = flavors.length > 0 ? (line.flavor && flavors.includes(line.flavor) ? line.flavor : null) : null;
      if (flavors.length > 0 && !flavor) {
        changed = true;
        continue;
      }
      const key = cartLineKey(line.productId, flavor);
      if (seenKeys.has(key)) {
        changed = true;
        continue;
      }
      const already = seenPerProduct.get(line.productId) ?? 0;
      const quantity = Math.min(line.quantity, Math.max(0, product.stock - already));
      if (quantity <= 0) {
        changed = true;
        continue;
      }
      if (quantity !== line.quantity || flavor !== line.flavor) changed = true;
      seenKeys.add(key);
      seenPerProduct.set(line.productId, already + quantity);
      next.push({ productId: line.productId, flavor, quantity });
    }
    if (changed) {
      const removed = next.length < cart.value.length;
      cart.value = next;
      if (removed) {
        notify({
          title: 'سبد خرید به‌روزرسانی شد',
          description: 'برخی از محصولات یا طعم‌های انتخابی دیگر در دسترس نیستند و از سبد حذف شدند.',
          variant: 'info',
        });
      }
    }
  }

  async function loadProducts(silent = false) {
    if (!silent) productsLoading.value = true;
    productsError.value = null;
    try {
      const list = await fetchProducts();
      products.value = list;
      reconcileCart(list);
    } catch (error) {
      if ((error as Error).name === 'AbortError') return;
      productsError.value = error instanceof ApiError ? error.message : 'خطا در دریافت محصولات';
    } finally {
      productsLoading.value = false;
    }
  }

  async function loadSettings() {
    try {
      settings.value = await fetchSettings();
      settingsLoaded.value = true;
    } catch {
      /* keep defaults when settings endpoint is unreachable */
    }
  }

  /* ---------------------------------- auth -------------------------------- */
  async function bootstrapAuth() {
    try {
      const data = await fetchMe();
      user.value = data.user;
      void syncMyOrders();
    } catch {
      user.value = null;
    } finally {
      authChecked.value = true;
    }
  }

  function openAuth(mode: AuthMode = 'login') {
    authMode.value = mode;
    mobileMenuOpen.value = false;
    accountOpen.value = false;
    authOpen.value = true;
  }

  function closeAuth() {
    authOpen.value = false;
  }

  async function login(payload: { phone: string; password: string }): Promise<User> {
    const data = await loginUser(payload);
    user.value = data.user;
    authChecked.value = true;
    authOpen.value = false;
    notify({ title: `خوش برگشتی، ${data.user.name}!`, description: 'حسابت با موفقیت وارد شد.', variant: 'success' });
    void syncMyOrders();
    return data.user;
  }

  async function register(payload: { name: string; phone: string; password: string }): Promise<User> {
    const data = await registerUser(payload);
    user.value = data.user;
    authChecked.value = true;
    authOpen.value = false;
    notify({
      title: `به پخش پرویز نیا خوش آمدی، ${data.user.name}!`,
      description: 'حساب تو ساخته شد و آمادهٔ خرید هستی.',
      variant: 'success',
    });
    return data.user;
  }

  async function logout() {
    try {
      await logoutUser();
    } catch {
      /* clearing local state still logs the customer out on this device */
    }
    user.value = null;
    serverOrders.value = [];
    ordersLoaded.value = false;
    accountOpen.value = false;
    notify({ title: 'از حساب کاربری خارج شدی', variant: 'info' });
  }

  function openAccount(tab: 'orders' | 'track' = 'orders') {
    if (!user.value) {
      openAuth('login');
      return;
    }
    accountTab.value = tab;
    accountOpen.value = true;
    mobileMenuOpen.value = false;
    cartOpen.value = false;
    void syncMyOrders();
  }

  function closeAccount() {
    accountOpen.value = false;
  }

  /* --------------------------------- cart --------------------------------- */
  function normalizeFlavor(product: Product, flavor: string | null | undefined): string | null | undefined {
    const flavors = product.flavors ?? [];
    const cleaned = flavor?.trim() || null;
    if (flavors.length === 0) return null;
    if (!cleaned || !flavors.includes(cleaned)) return undefined;
    return cleaned;
  }

  function addItem(productId: number, quantity = 1, flavor: string | null = null) {
    const product = products.value.find((p) => p.id === productId);
    if (!product) return;
    if (product.stock <= 0) {
      notify({ title: 'این محصول فعلاً ناموجود است', variant: 'warning' });
      return;
    }
    const resolvedFlavor = normalizeFlavor(product, flavor);
    if (resolvedFlavor === undefined) {
      notify({
        title: 'انتخاب طعم الزامی است',
        description: `برای «${product.name}» یکی از طعم‌های موجود را انتخاب کن.`,
        variant: 'warning',
      });
      return;
    }
    const currentTotal = quantityInCart(productId);
    const key = cartLineKey(productId, resolvedFlavor);
    const currentLine = cart.value.find((line) => cartLineKey(line.productId, line.flavor) === key)?.quantity ?? 0;
    if (currentTotal >= product.stock) {
      notify({
        title: 'به سقف موجودی رسیدی',
        description: `از «${product.name}» فقط ${faNumber(product.stock)} عدد در انبار موجود است.`,
        variant: 'warning',
      });
      return;
    }
    const nextLine = Math.min(currentLine + quantity, product.stock - (currentTotal - currentLine));
    if (nextLine < currentLine + quantity) {
      notify({
        title: 'موجودی محدود است',
        description: `حداکثر ${faNumber(product.stock)} عدد از این محصول می‌توانی انتخاب کنی.`,
        variant: 'info',
      });
    }
    if (currentLine === 0) {
      cart.value = [...cart.value, { productId, flavor: resolvedFlavor, quantity: nextLine }];
    } else {
      cart.value = cart.value.map((line) =>
        cartLineKey(line.productId, line.flavor) === key ? { ...line, quantity: nextLine } : line,
      );
    }
    const label = resolvedFlavor ? `«${product.name}» (${resolvedFlavor})` : `«${product.name}»`;
    notify({
      title: `${label} به سبد خرید اضافه شد`,
      variant: 'success',
      action: { label: 'مشاهده سبد', onClick: () => openCart() },
    });
    trackAddToCart(product, nextLine - currentLine);
  }

  function setQuantity(productId: number, quantity: number, flavor: string | null = null) {
    const product = products.value.find((p) => p.id === productId);
    if (!product) return;
    const key = cartLineKey(productId, flavor);
    const line = cart.value.find((item) => cartLineKey(item.productId, item.flavor) === key);
    if (!line) return;
    if (quantity <= 0) {
      removeItem(productId, flavor);
      return;
    }
    const otherTotal = cart.value
      .filter((item) => item.productId === productId && cartLineKey(item.productId, item.flavor) !== key)
      .reduce((sum, item) => sum + item.quantity, 0);
    const maxForLine = Math.max(0, product.stock - otherTotal);
    if (quantity > maxForLine) {
      notify({
        title: 'به سقف موجودی رسیدی',
        description: `از «${product.name}» فقط ${faNumber(product.stock)} عدد موجود است.`,
        variant: 'warning',
      });
      quantity = maxForLine;
    }
    if (quantity <= 0) {
      removeItem(productId, flavor);
      return;
    }
    cart.value = cart.value.map((item) =>
      cartLineKey(item.productId, item.flavor) === key ? { ...item, quantity } : item,
    );
  }

  function removeItem(productId: number, flavor: string | null = null) {
    const key = cartLineKey(productId, flavor);
    const line = cart.value.find((item) => cartLineKey(item.productId, item.flavor) === key);
    if (!line) return;
    const product = products.value.find((p) => p.id === productId);
    cart.value = cart.value.filter((item) => cartLineKey(item.productId, item.flavor) !== key);
    const label = line.flavor ? `«${product?.name ?? 'محصول'}» (${line.flavor})` : `«${product?.name ?? 'محصول'}»`;
    notify({
      title: `${label} از سبد حذف شد`,
      variant: 'info',
      action: { label: 'بازگردانی', onClick: () => addItem(productId, line.quantity, line.flavor) },
    });
  }

  function clearCart() {
    cart.value = [];
  }

  function clampProductInCart(productId: number, available: number) {
    const product = products.value.find((p) => p.id === productId);
    notify({
      title: 'موجودی به‌روزرسانی شد',
      description: `از «${product?.name ?? 'این محصول'}» فقط ${faNumber(available)} عدد در انبار موجود است.`,
      variant: 'warning',
    });
    let remaining = Math.max(0, available);
    cart.value = cart.value.flatMap((line) => {
      if (line.productId !== productId) return [line];
      if (remaining <= 0) return [];
      const quantity = Math.min(line.quantity, remaining);
      remaining -= quantity;
      return [{ ...line, quantity }];
    });
  }

  /* --------------------------------- quote -------------------------------- */
  const cartKey = computed(() =>
    cart.value.map((line) => `${cartLineKey(line.productId, line.flavor)}:${line.quantity}`).join(','),
  );

  let quoteTimer: number | undefined;
  let quoteSeq = 0;

  watch(
    [cartKey, quoteRetryTick],
    ([key]) => {
      if (!import.meta.client) return;
      window.clearTimeout(quoteTimer);
      const seq = ++quoteSeq;
      if (!key) {
        quote.value = null;
        quoteError.value = null;
        quoteLoading.value = false;
        return;
      }
      quoteLoading.value = true;
      quoteError.value = null;
      quoteTimer = window.setTimeout(async () => {
        try {
          const result = await fetchQuote(
            cart.value.map((line) => ({
              product_id: line.productId,
              flavor: line.flavor,
              quantity: line.quantity,
            })),
          );
          if (seq !== quoteSeq) return;
          quote.value = result;
        } catch (error) {
          if (seq !== quoteSeq) return;
          if (error instanceof ApiError) {
            if (
              error.status === 409 &&
              typeof error.data.available_stock === 'number' &&
              typeof error.data.product_id === 'number'
            ) {
              clampProductInCart(error.data.product_id, error.data.available_stock);
              return;
            }
            if (error.status === 400 && typeof error.data.min_order_amount === 'number') {
              const remaining = Math.max(
                0,
                error.data.min_order_amount - (typeof error.data.subtotal === 'number' ? error.data.subtotal : subtotal.value),
              );
              quoteError.value = `حداقل مبلغ خرید کالاها ${toman(error.data.min_order_amount)} است؛ ${toman(remaining)} دیگر به سبدت اضافه کن.`;
              return;
            }
            quoteError.value = error.message;
            if (error.status === 404) void loadProducts(true);
          } else {
            quoteError.value = 'خطا در محاسبهٔ مبلغ سبد خرید';
          }
        } finally {
          if (seq === quoteSeq) quoteLoading.value = false;
        }
      }, 180);
    },
    { immediate: true },
  );

  watch(cartKey, (key) => {
    if (!key) quote.value = null;
  });

  function retryQuote() {
    quoteRetryTick.value += 1;
  }

  /* ------------------------------- persistence ---------------------------- */
  watch(
    cart,
    (value) => {
      if (!import.meta.client || !storageReady) return;
      try {
        localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(value));
      } catch {
        /* storage can be unavailable (private mode); the cart still works in memory */
      }
    },
    { deep: true },
  );

  watch(
    savedOrders,
    (value) => {
      if (!import.meta.client || !storageReady) return;
      try {
        localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(value));
      } catch {
        /* ignore */
      }
    },
    { deep: true },
  );

  watch(
    pendingPayment,
    (value) => {
      if (!import.meta.client || !storageReady) return;
      try {
        if (value) localStorage.setItem(PENDING_PAYMENT_KEY, JSON.stringify(value));
        else localStorage.removeItem(PENDING_PAYMENT_KEY);
      } catch {
        /* ignore */
      }
    },
    { deep: true },
  );

  function patchSavedOrder(orderId: number, patch: Partial<SavedOrder>) {
    savedOrders.value = savedOrders.value.map((order) =>
      order.orderId === orderId ? { ...order, ...patch } : order,
    );
  }

  function upsertSavedOrder(order: SavedOrder) {
    const exists = savedOrders.value.some((item) => item.orderId === order.orderId);
    savedOrders.value = exists
      ? savedOrders.value.map((item) => (item.orderId === order.orderId ? { ...item, ...order } : item))
      : [order, ...savedOrders.value];
  }

  function buildSnapshot(payload: CreateOrderPayload, order: OrderResponse): SavedOrder {
    const items: SavedOrderItem[] = payload.items.flatMap((line) => {
      const product = products.value.find((p) => p.id === line.product_id);
      if (!product) return [];
      const unit = product.effective_price;
      return [
        {
          productId: product.id,
          name: product.name,
          flavor: line.flavor ?? null,
          quantity: line.quantity,
          unitPrice: unit,
          lineTotal: unit * line.quantity,
          imageUrl: product.image_url,
          weightGrams: product.weight_grams,
        },
      ];
    });
    return {
      orderId: order.order_id,
      total: order.total,
      subtotal: order.subtotal,
      discountTotal: order.discount_total ?? 0,
      shippingFee: order.shipping_fee ?? shippingFee.value,
      createdAt: new Date().toISOString(),
      recipientName: payload.recipient_name,
      recipientPhone: payload.recipient_phone,
      userPhone: user.value?.phone ?? payload.recipient_phone,
      status: order.status,
      shippingStatus: order.shipping_status ?? 'unfulfilled',
      items,
      paymentStatus: 'created',
    };
  }

  function setPending(payment: StartPaymentResponse) {
    pendingPayment.value = {
      orderId: payment.order_id,
      paymentId: payment.payment_id,
      authority: payment.authority,
      paymentUrl: payment.payment_url,
      amountRial: payment.amount_rial,
      startedAt: new Date().toISOString(),
    };
  }

  function clearPendingPayment() {
    pendingPayment.value = null;
  }

  /* --------------------------------- orders ------------------------------- */
  /**
   * Creates the order (throws on failure so the checkout form can map field errors),
   * then kicks off the Zarinpal payment and redirects the browser to the gateway.
   */
  async function submitOrderAndPay(payload: CreateOrderPayload): Promise<void> {
    const order = await submitOrder(payload);
    const snapshot = buildSnapshot(payload, order);
    upsertSavedOrder(snapshot);

    lastOrder.value = order;
    paymentDetails.value = null;
    paymentError.value = null;
    paymentUrl.value = null;
    paymentState.value = 'starting';
    checkoutOpen.value = false;
    clearCart();
    void loadProducts(true);

    await beginPayment(order);
  }

  async function beginPayment(order: OrderResponse, attempt = 0): Promise<void> {
    window.clearTimeout(redirectTimer);
    paymentError.value = null;
    paymentState.value = 'starting';

    try {
      const payment = await startPayment(order.order_id);
      applyStartedPayment(payment);
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.status === 401) {
          user.value = null;
          paymentState.value = 'failed';
          paymentError.value = 'برای پرداخت باید دوباره وارد حساب کاربری شوی.';
          return;
        }
        if (error.status === 409 && error.data.status === 'pending') {
          // There is already a pending attempt; try to resume it with its gateway URL.
          const resumed = await resumePendingAttempt(order, attempt);
          if (resumed) return;
          paymentState.value = 'failed';
          paymentError.value = 'یک پرداخت در حال انجام برای این سفارش وجود دارد؛ کمی بعد دوباره تلاش کن.';
          return;
        }
        if (error.status === 409 && /قبلاً پرداخت/.test(error.message)) {
          await markOrderAsPaid(order.order_id);
          return;
        }
        paymentState.value = 'failed';
        paymentError.value = error.message;
        patchSavedOrder(order.order_id, { paymentStatus: error.data.status ?? 'failed' });
        if (error.status >= 500) void refreshOrderStatus(order.order_id);
        return;
      }
      paymentState.value = 'failed';
      paymentError.value = 'ارتباط با درگاه پرداخت برقرار نشد. لطفاً دوباره تلاش کن.';
    }
  }

  async function resumePendingAttempt(order: OrderResponse, attempt: number): Promise<boolean> {
    try {
      const status = await fetchOrderPayment(order.order_id);
      if (status.order_status === 'paid' || status.payment?.status === 'paid') {
        paymentDetails.value = status.payment ?? null;
        paymentState.value = 'paid';
        patchSavedOrder(order.order_id, {
          status: 'paid',
          paymentStatus: 'paid',
          refId: status.payment?.ref_id,
        });
        return true;
      }
      if (
        status.payment &&
        status.payment.status === 'pending' &&
        status.payment.authority &&
        status.payment.environment
      ) {
        const url =
          status.payment.payment_url ??
          `${status.payment.environment === 'live' ? 'https://payment.zarinpal.com' : 'https://sandbox.zarinpal.com'}/pg/StartPay/${status.payment.authority}`;
        applyStartedPayment({
          payment_id: status.payment.id,
          order_id: order.order_id,
          status: 'pending',
          amount_rial: status.payment.amount_rial,
          environment: status.payment.environment,
          authority: status.payment.authority,
          payment_url: url,
        });
        return true;
      }
      if (attempt === 0 && status.payment && ['created', 'request_unknown'].includes(status.payment.status)) {
        // Give the backend a brief moment, then retry creating a fresh attempt once.
        await new Promise((resolve) => window.setTimeout(resolve, 1200));
        await beginPayment(order, attempt + 1);
        return true;
      }
      return false;
    } catch {
      return false;
    }
  }

  function applyStartedPayment(payment: StartPaymentResponse) {
    paymentUrl.value = payment.payment_url;
    paymentDetails.value = {
      id: payment.payment_id,
      order_id: payment.order_id,
      status: payment.status,
      amount_rial: payment.amount_rial,
      environment: payment.environment,
      authority: payment.authority,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      payment_url: payment.payment_url,
    };
    setPending(payment);
    patchSavedOrder(payment.order_id, {
      paymentId: payment.payment_id,
      authority: payment.authority,
      paymentStatus: payment.status,
    });
    paymentState.value = 'redirecting';
    window.clearTimeout(redirectTimer);
    redirectTimer = window.setTimeout(() => {
      window.location.assign(payment.payment_url);
    }, 650);
  }

  async function markOrderAsPaid(orderId: number) {
    const status = await refreshOrderStatus(orderId);
    paymentDetails.value = status?.payment ?? null;
    paymentState.value = status?.order_status === 'paid' ? 'paid' : 'processing';
    paymentError.value = null;
  }

  async function retryPayment() {
    if (!lastOrder.value) return;
    await beginPayment(lastOrder.value);
  }

  /** Starts (or resumes) payment for an existing order, e.g. from order history. */
  async function payForOrder(orderId: number): Promise<{ ok: boolean; error?: string }> {
    const snapshot = savedOrders.value.find((order) => order.orderId === orderId);
    if (!user.value) {
      openAuth('login');
      return { ok: false, error: 'ابتدا وارد حساب کاربری شو' };
    }
    const order: OrderResponse = {
      order_id: orderId,
      status: snapshot?.status ?? 'pending',
      shipping_status: 'unfulfilled',
      subtotal: snapshot?.subtotal ?? 0,
      discount_total: snapshot?.discountTotal ?? 0,
      shipping_fee: snapshot?.shippingFee ?? shippingFee.value,
      total: snapshot?.total ?? 0,
    };
    lastOrder.value = order;
    accountOpen.value = false;
    paymentDetails.value = null;
    await beginPayment(order);
    return paymentState.value === 'failed' ? { ok: false, error: paymentError.value ?? undefined } : { ok: true };
  }

  async function refreshOrderStatus(orderId: number): Promise<OrderPaymentResponse | null> {
    try {
      const result = await fetchOrderPayment(orderId);
      const payment = result.payment;
      patchSavedOrder(orderId, {
        status: result.order_status,
        paymentStatus: payment?.status,
        paymentId: payment?.id,
        authority: payment?.authority ?? undefined,
        refId: payment?.ref_id,
        ...(result.shipping_status ? { shippingStatus: result.shipping_status } : {}),
        ...(result.tracking_code !== undefined ? { trackingCode: result.tracking_code } : {}),
        ...(result.shipped_at !== undefined ? { shippedAt: result.shipped_at } : {}),
      });
      serverOrders.value = serverOrders.value.map((order) =>
        order.id === orderId
          ? {
              ...order,
              status: result.order_status,
              payment_status: payment?.status ?? order.payment_status,
              ref_id: payment?.ref_id ?? order.ref_id,
              shipping_status: result.shipping_status ?? order.shipping_status,
              tracking_code: result.tracking_code !== undefined ? result.tracking_code : order.tracking_code,
              shipped_at: result.shipped_at !== undefined ? result.shipped_at : order.shipped_at,
            }
          : order,
      );
      return result;
    } catch {
      return null;
    }
  }

  /** Pulls the signed-in customer's orders (with fulfilment status) from the backend. */
  async function syncMyOrders(): Promise<void> {
    if (!user.value || !import.meta.client) return;
    if (ordersSyncing.value) return;
    ordersSyncing.value = true;
    try {
      const list = await fetchMyOrders();
      if (!user.value) return;
      serverOrders.value = list;
      ordersLoaded.value = true;
      const byId = new Map(list.map((order) => [order.id, order]));
      savedOrders.value = savedOrders.value.map((order) => {
        const remote = byId.get(order.orderId);
        if (!remote) return order;
        return {
          ...order,
          status: remote.status,
          paymentStatus: remote.payment_status ?? order.paymentStatus,
          paymentId: remote.payment_id ?? order.paymentId,
          authority: remote.authority ?? order.authority,
          refId: remote.ref_id ?? order.refId,
          shippingStatus: remote.shipping_status,
          trackingCode: remote.tracking_code,
          shippedAt: remote.shipped_at,
          paidAt: remote.paid_at,
        };
      });
    } catch {
      /* keep the local snapshot when the API is unreachable */
    } finally {
      ordersSyncing.value = false;
    }
  }

  function closePaymentModal() {
    window.clearTimeout(redirectTimer);
    lastOrder.value = null;
    paymentState.value = 'idle';
    paymentError.value = null;
    paymentDetails.value = null;
    paymentUrl.value = null;
  }

  /** Used by the callback page to reflect the gateway result on the saved order. */
  function applyGatewayResult(orderId: number | null, status: string, payment?: Payment | null) {
    if (orderId === null) return;
    const normalized: PaymentState =
      status === 'paid'
        ? 'paid'
        : status === 'canceled'
          ? 'canceled'
          : status === 'failed'
            ? 'failed'
            : status === 'processing'
              ? 'processing'
              : 'pending';
    patchSavedOrder(orderId, {
      ...(normalized === 'paid' ? { status: 'paid' } : {}),
      paymentStatus: payment?.status ?? (normalized === 'pending' ? 'pending' : normalized),
      ...(payment?.id ? { paymentId: payment.id } : {}),
      ...(payment?.ref_id ? { refId: payment.ref_id } : {}),
      ...(payment?.authority ? { authority: payment.authority } : {}),
    });
  }

  /* --------------------------------- bootstrap ---------------------------- */
  /** Catalog data arrives through SSR (`useCatalog`); this refreshes only the customer session. */
  async function bootstrap() {
    await bootstrapAuth();
  }

  /* ---------------------------------- UI ---------------------------------- */
  function openCart() {
    mobileMenuOpen.value = false;
    checkoutOpen.value = false;
    quickViewId.value = null;
    accountOpen.value = false;
    authOpen.value = false;
    cartOpen.value = true;
    if (cartLines.value.length > 0) {
      trackEvent('view_cart', {
        currency: 'IRR',
        value: Math.round(total.value * 10),
      });
    }
  }

  function closeCart() {
    cartOpen.value = false;
  }

  function openQuickView(productId: number) {
    mobileMenuOpen.value = false;
    cartOpen.value = false;
    quickViewId.value = productId;
    const product = products.value.find((p) => p.id === productId);
    if (product) trackSelectItem(product, 'storefront-grid');
  }

  function closeQuickView() {
    quickViewId.value = null;
  }

  function openCheckout() {
    if (cart.value.length === 0) return;
    cartOpen.value = false;
    quickViewId.value = null;
    mobileMenuOpen.value = false;
    accountOpen.value = false;
    checkoutOpen.value = true;
    trackBeginCheckout(
      cartLines.value.map((line) => ({ product: line.product, quantity: line.quantity })),
      total.value,
    );
  }

  function closeCheckout() {
    checkoutOpen.value = false;
  }

  function toggleMobileMenu() {
    mobileMenuOpen.value = !mobileMenuOpen.value;
  }

  function closeMobileMenu() {
    mobileMenuOpen.value = false;
  }

  function setCategory(name: string) {
    category.value = name;
    categoryScrollTick.value += 1;
  }

  function resetFilters() {
    query.value = '';
    category.value = 'all';
    categoryScrollTick.value += 1;
  }

  return {
    // state
    products,
    productsLoading,
    productsError,
    query,
    category,
    categoryScrollTick,
    settings,
    settingsLoaded,
    cart,
    quote,
    quoteLoading,
    quoteError,
    user,
    authChecked,
    authOpen,
    authMode,
    accountOpen,
    accountTab,
    savedOrders,
    serverOrders,
    ordersSyncing,
    ordersLoaded,
    pendingPayment,
    lastOrder,
    paymentState,
    paymentError,
    paymentDetails,
    paymentUrl,
    cartOpen,
    quickViewId,
    checkoutOpen,
    mobileMenuOpen,
    toasts,
    // getters
    categories,
    quickViewProduct,
    cartCount,
    cartLines,
    subtotal,
    originalSubtotal,
    discountTotal,
    shippingFee,
    packagingFee,
    freeShipping,
    minOrderAmount,
    amountToMinOrder,
    total,
    myOrders,
    hasOverlay,
    // actions
    quantityInCart,
    stockState,
    notify,
    dismissToast,
    loadProducts,
    loadSettings,
    hydrateCatalog,
    restorePendingPayment,
    restoreClientState,
    bootstrap,
    bootstrapAuth,
    openAuth,
    closeAuth,
    login,
    register,
    logout,
    openAccount,
    closeAccount,
    addItem,
    setQuantity,
    removeItem,
    clearCart,
    clampProductInCart,
    retryQuote,
    submitOrderAndPay,
    retryPayment,
    payForOrder,
    refreshOrderStatus,
    syncMyOrders,
    closePaymentModal,
    applyGatewayResult,
    patchSavedOrder,
    clearPendingPayment,
    upsertSavedOrder,
    openCart,
    closeCart,
    openQuickView,
    closeQuickView,
    openCheckout,
    closeCheckout,
    toggleMobileMenu,
    closeMobileMenu,
    setCategory,
    resetFilters,
  };
});
