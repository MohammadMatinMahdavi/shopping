import { computed, ref, watch } from 'vue';
import { defineStore } from 'pinia';
import {
  ApiError,
  fetchMe,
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
  StartPaymentResponse,
  StoreSettings,
  ToastMessage,
  ToastVariant,
  User,
} from '../types';
import { faNumber, toman } from '../lib/format';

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
          (line as CartLine).quantity > 0,
      )
      .map((line) => ({ productId: line.productId, quantity: line.quantity }));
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
    min_order_amount: 0,
    support_phone: '',
  });
  const settingsLoaded = ref(false);

  /* ------------------------------- cart state ----------------------------- */
  const cart = ref<CartLine[]>(loadStoredCart());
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
  const savedOrders = ref<SavedOrder[]>(loadStoredOrders());
  const pendingPayment = ref<PendingPayment | null>(loadPendingPayment());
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
          product,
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
  const shippingFee = computed(
    () => quote.value?.shipping_fee ?? settings.value.shipping_fee ?? DEFAULT_SHIPPING_FEE,
  );
  const minOrderAmount = computed(
    () => quote.value?.min_order_amount ?? settings.value.min_order_amount ?? 0,
  );
  const total = computed(() => quote.value?.total ?? subtotal.value + shippingFee.value);
  const amountToMinOrder = computed(() => Math.max(0, minOrderAmount.value - subtotal.value));

  const myOrders = computed<SavedOrder[]>(() => {
    if (!user.value) return [];
    return savedOrders.value
      .filter((order) => order.userPhone === user.value?.phone)
      .slice()
      .sort((a, b) => b.orderId - a.orderId);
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

  function quantityInCart(productId: number): number {
    return cart.value.find((line) => line.productId === productId)?.quantity ?? 0;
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
      window.clearTimeout(timer);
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
    const timer = window.setTimeout(() => dismissToast(id), input.duration ?? 4200);
    toastTimers.set(id, timer);
  }

  /* -------------------------------- catalog ------------------------------- */
  function reconcileCart(list: Product[]) {
    let changed = false;
    const next: CartLine[] = [];
    for (const line of cart.value) {
      const product = list.find((p) => p.id === line.productId);
      if (!product || product.stock <= 0) {
        changed = true;
        continue;
      }
      const quantity = Math.min(line.quantity, product.stock);
      if (quantity !== line.quantity) changed = true;
      next.push({ productId: line.productId, quantity });
    }
    if (changed) {
      const removed = next.length < cart.value.length;
      cart.value = next;
      if (removed) {
        notify({
          title: 'سبد خرید به‌روزرسانی شد',
          description: 'برخی از محصولات دیگر موجود نیستند و از سبد حذف شدند.',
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
      title: `به اسنک‌شاپ خوش آمدی، ${data.user.name}!`,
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
  function addItem(productId: number, quantity = 1) {
    const product = products.value.find((p) => p.id === productId);
    if (!product) return;
    if (product.stock <= 0) {
      notify({ title: 'این محصول فعلاً ناموجود است', variant: 'warning' });
      return;
    }
    const current = quantityInCart(productId);
    if (current >= product.stock) {
      notify({
        title: 'به سقف موجودی رسیدی',
        description: `از «${product.name}» فقط ${faNumber(product.stock)} عدد در انبار موجود است.`,
        variant: 'warning',
      });
      return;
    }
    const next = Math.min(current + quantity, product.stock);
    if (next < current + quantity) {
      notify({
        title: 'موجودی محدود است',
        description: `حداکثر ${faNumber(product.stock)} عدد از این محصول می‌توانی انتخاب کنی.`,
        variant: 'info',
      });
    }
    if (current === 0) {
      cart.value = [...cart.value, { productId, quantity: next }];
    } else {
      cart.value = cart.value.map((line) => (line.productId === productId ? { ...line, quantity: next } : line));
    }
    notify({
      title: `«${product.name}» به سبد خرید اضافه شد`,
      variant: 'success',
      action: { label: 'مشاهده سبد', onClick: () => openCart() },
    });
  }

  function setQuantity(productId: number, quantity: number) {
    const product = products.value.find((p) => p.id === productId);
    if (!product) return;
    if (quantity <= 0) {
      removeItem(productId);
      return;
    }
    if (quantity > product.stock) {
      notify({
        title: 'به سقف موجودی رسیدی',
        description: `از «${product.name}» فقط ${faNumber(product.stock)} عدد موجود است.`,
        variant: 'warning',
      });
      quantity = product.stock;
    }
    cart.value = cart.value.map((line) => (line.productId === productId ? { ...line, quantity } : line));
  }

  function removeItem(productId: number) {
    const line = cart.value.find((item) => item.productId === productId);
    if (!line) return;
    const product = products.value.find((p) => p.id === productId);
    cart.value = cart.value.filter((item) => item.productId !== productId);
    notify({
      title: `«${product?.name ?? 'محصول'}» از سبد حذف شد`,
      variant: 'info',
      action: { label: 'بازگردانی', onClick: () => addItem(productId, line.quantity) },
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
    cart.value = cart.value.flatMap((line) => {
      if (line.productId !== productId) return [line];
      if (available <= 0) return [];
      return [{ ...line, quantity: Math.min(line.quantity, available) }];
    });
  }

  /* --------------------------------- quote -------------------------------- */
  const cartKey = computed(() => cart.value.map((line) => `${line.productId}:${line.quantity}`).join(','));

  let quoteTimer: number | undefined;
  let quoteSeq = 0;

  watch(
    [cartKey, quoteRetryTick],
    ([key]) => {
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
            cart.value.map((line) => ({ product_id: line.productId, quantity: line.quantity })),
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
      });
      return result;
    } catch {
      return null;
    }
  }

  async function syncMyOrders() {
    if (!user.value) return;
    const targets = savedOrders.value
      .filter((order) => order.userPhone === user.value?.phone && order.status !== 'paid')
      .slice(0, 8);
    for (const order of targets) {
      await refreshOrderStatus(order.orderId);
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
  async function bootstrap() {
    void loadSettings();
    void bootstrapAuth();
    await loadProducts();
  }

  /* ---------------------------------- UI ---------------------------------- */
  function openCart() {
    mobileMenuOpen.value = false;
    checkoutOpen.value = false;
    quickViewId.value = null;
    accountOpen.value = false;
    authOpen.value = false;
    cartOpen.value = true;
  }

  function closeCart() {
    cartOpen.value = false;
  }

  function openQuickView(productId: number) {
    mobileMenuOpen.value = false;
    cartOpen.value = false;
    quickViewId.value = productId;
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
  }

  function closeCheckout() {
    checkoutOpen.value = false;
  }

  /**
   * دکمهٔ «اتصال به درگاه پرداخت» در سبد خرید.
   * فعلاً به هیچ درگاهی متصل نیست؛ پس از اتصال، مبلغ نهایی سبد (total) به درگاه ارسال می‌شود.
   */
  function connectToGateway() {
    if (cart.value.length === 0) return;
    if (quoteError.value) {
      notify({ title: 'محاسبهٔ مبلغ ممکن نشد', description: quoteError.value, variant: 'warning' });
      return;
    }
    const payableAmount = total.value;
    // TODO: اتصال واقعی به درگاه پرداخت با مبلغ payableAmount
    void payableAmount;
    notify({
      title: 'درگاه پرداخت هنوز متصل نشده است',
      description: `مبلغ آماده برای پرداخت: ${toman(payableAmount)} — اتصال به درگاه به‌زودی فعال می‌شود.`,
      variant: 'info',
      duration: 5200,
    });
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
    connectToGateway,
    toggleMobileMenu,
    closeMobileMenu,
    setCategory,
    resetFilters,
  };
});
