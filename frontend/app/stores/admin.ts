import { computed, ref } from 'vue';
import { defineStore } from 'pinia';
import {
  ADMIN_NEEDS_REVIEW_STATUSES,
  AdminError,
  adminFetchOrders,
  adminFetchPayments,
  adminFetchProducts,
  adminFetchSettings,
  adminFetchUsers,
  adminLogin,
  adminLogout,
  adminSaveProduct,
  adminSaveSettings,
  adminUpdateShipping,
  isAdminAuthed,
  loadAdminToken,
  type AdminOrder,
  type AdminPayment,
  type AdminProduct,
  type AdminSettings,
  type AdminUser,
  type ProductSaveInput,
  type SaveResult,
  type SettingsSaveInput,
} from '../lib/adminApi';
import { localDayKey, parseBackendDate, paymentStatusLabel, toPersianDigits } from '../lib/format';

const DAY_LABELS = ['یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنجشنبه', 'جمعه', 'شنبه'];

export type AdminToastVariant = 'success' | 'error' | 'info' | 'warning';

export interface AdminToast {
  id: number;
  title: string;
  description?: string;
  variant: AdminToastVariant;
}

function isAuthError(error: unknown): boolean {
  return error instanceof AdminError && (error.kind === 'auth' || error.status === 401);
}

export const useAdminStore = defineStore('admin', () => {
  loadAdminToken();
  const authed = ref<boolean>(isAdminAuthed());
  const loginBusy = ref(false);

  const products = ref<AdminProduct[]>([]);
  const productsLoading = ref(false);
  const productsError = ref<string | null>(null);
  const productsLoaded = ref(false);

  const orders = ref<AdminOrder[]>([]);
  const ordersLoading = ref(false);
  const ordersError = ref<string | null>(null);
  const ordersLoaded = ref(false);

  const payments = ref<AdminPayment[]>([]);
  const paymentsLoading = ref(false);
  const paymentsError = ref<string | null>(null);
  const paymentsLoaded = ref(false);

  const users = ref<AdminUser[]>([]);
  const usersLoading = ref(false);
  const usersError = ref<string | null>(null);
  const usersLoaded = ref(false);

  const settings = ref<AdminSettings | null>(null);
  const settingsLoading = ref(false);
  const settingsError = ref<string | null>(null);
  const settingsLoaded = ref(false);

  const lastSync = ref<Date | null>(null);

  /* --------------------------------- toasts --------------------------------- */
  const toasts = ref<AdminToast[]>([]);
  let toastSeq = 0;
  const toastTimers = new Map<number, number>();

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
    variant?: AdminToastVariant;
    duration?: number;
  }) {
    const id = ++toastSeq;
    const toast: AdminToast = {
      id,
      title: input.title,
      description: input.description,
      variant: input.variant ?? 'success',
    };
    toasts.value = [...toasts.value.slice(-3), toast];
    const timer = window.setTimeout(() => dismissToast(id), input.duration ?? 4200);
    toastTimers.set(id, timer);
  }

  function markSynced() {
    lastSync.value = new Date();
  }

  function resetData() {
    toasts.value = [];
    toastTimers.forEach((timer) => window.clearTimeout(timer));
    toastTimers.clear();
    products.value = [];
    orders.value = [];
    payments.value = [];
    users.value = [];
    settings.value = null;
    productsLoaded.value = false;
    ordersLoaded.value = false;
    paymentsLoaded.value = false;
    usersLoaded.value = false;
    settingsLoaded.value = false;
    productsError.value = null;
    ordersError.value = null;
    paymentsError.value = null;
    usersError.value = null;
    settingsError.value = null;
    lastSync.value = null;
  }

  function handleAuthFailure(error: unknown) {
    if (isAuthError(error)) {
      adminLogout();
      authed.value = false;
      resetData();
      return true;
    }
    return false;
  }

  /* ---------------------------------- auth --------------------------------- */

  async function login(password: string): Promise<void> {
    if (loginBusy.value) return;
    loginBusy.value = true;
    try {
      await adminLogin(password);
      authed.value = true;
      resetData();
    } finally {
      loginBusy.value = false;
    }
  }

  function logout() {
    adminLogout();
    authed.value = false;
    resetData();
  }

  /* --------------------------------- loaders -------------------------------- */

  async function loadProducts(force = false): Promise<void> {
    if (productsLoading.value) return;
    if (productsLoaded.value && !force) return;
    productsLoading.value = true;
    productsError.value = null;
    try {
      products.value = await adminFetchProducts();
      productsLoaded.value = true;
      markSynced();
    } catch (error) {
      if (handleAuthFailure(error)) return;
      productsError.value = error instanceof AdminError ? error.message : 'خطا در دریافت محصولات';
    } finally {
      productsLoading.value = false;
    }
  }

  async function loadOrders(force = false): Promise<void> {
    if (ordersLoading.value) return;
    if (ordersLoaded.value && !force) return;
    ordersLoading.value = true;
    ordersError.value = null;
    try {
      orders.value = await adminFetchOrders();
      ordersLoaded.value = true;
      markSynced();
    } catch (error) {
      if (handleAuthFailure(error)) return;
      ordersError.value = error instanceof AdminError ? error.message : 'خطا در دریافت سفارش‌ها';
    } finally {
      ordersLoading.value = false;
    }
  }

  async function loadPayments(force = false): Promise<void> {
    if (paymentsLoading.value) return;
    if (paymentsLoaded.value && !force) return;
    paymentsLoading.value = true;
    paymentsError.value = null;
    try {
      payments.value = await adminFetchPayments();
      paymentsLoaded.value = true;
      markSynced();
    } catch (error) {
      if (handleAuthFailure(error)) return;
      paymentsError.value = error instanceof AdminError ? error.message : 'خطا در دریافت پرداخت‌ها';
    } finally {
      paymentsLoading.value = false;
    }
  }

  async function loadUsers(force = false): Promise<void> {
    if (usersLoading.value) return;
    if (usersLoaded.value && !force) return;
    usersLoading.value = true;
    usersError.value = null;
    try {
      users.value = await adminFetchUsers();
      usersLoaded.value = true;
      markSynced();
    } catch (error) {
      if (handleAuthFailure(error)) return;
      usersError.value = error instanceof AdminError ? error.message : 'خطا در دریافت کاربران';
    } finally {
      usersLoading.value = false;
    }
  }

  async function loadSettings(force = false): Promise<void> {
    if (settingsLoading.value) return;
    if (settingsLoaded.value && !force) return;
    settingsLoading.value = true;
    settingsError.value = null;
    try {
      settings.value = await adminFetchSettings();
      settingsLoaded.value = true;
      markSynced();
    } catch (error) {
      if (handleAuthFailure(error)) return;
      settingsError.value = error instanceof AdminError ? error.message : 'خطا در دریافت تنظیمات';
    } finally {
      settingsLoading.value = false;
    }
  }

  async function refreshAll(): Promise<void> {
    await Promise.allSettled([
      loadProducts(true),
      loadOrders(true),
      loadPayments(true),
      loadUsers(true),
      loadSettings(true),
    ]);
  }

  async function ensureDashboard(): Promise<void> {
    await Promise.allSettled([
      loadProducts(),
      loadOrders(),
      loadPayments(),
      loadUsers(),
      loadSettings(),
    ]);
  }

  /* --------------------------------- getters -------------------------------- */

  const paidOrders = computed(() => orders.value.filter((order) => order.status === 'paid'));
  const pendingOrders = computed(() => orders.value.filter((order) => order.status !== 'paid'));

  const kpis = computed(() => {
    const paid = paidOrders.value;
    const revenue = paid.reduce((sum, order) => sum + order.total, 0);
    const lowStock = products.value.filter(
      (product) => product.isActive && product.stock > 0 && product.stock <= product.lowStockThreshold,
    );
    const outOfStock = products.value.filter((product) => product.stock <= 0);
    const needsReview = payments.value.filter((payment) =>
      (ADMIN_NEEDS_REVIEW_STATUSES as readonly string[]).includes(payment.status),
    );
    const paidPayments = payments.value.filter((payment) => payment.status === 'paid');
    return {
      revenue,
      paidOrdersCount: paid.length,
      totalOrdersCount: orders.value.length,
      pendingOrdersCount: pendingOrders.value.length,
      averageOrderValue: paid.length > 0 ? Math.round(revenue / paid.length) : 0,
      conversionRate: orders.value.length > 0 ? Math.round((paid.length / orders.value.length) * 100) : 0,
      paidPaymentsCount: paidPayments.length,
      needsReviewCount: needsReview.length,
      unshippedPaidCount: paid.filter((order) => order.shippingStatus !== 'shipped').length,
      processingCount: paid.filter((order) => order.shippingStatus === 'processing').length,
      shippedCount: paid.filter((order) => order.shippingStatus === 'shipped').length,
      productsCount: products.value.length,
      activeProductsCount: products.value.filter((product) => product.isActive).length,
      lowStockCount: lowStock.length,
      outOfStockCount: outOfStock.length,
      usersCount: users.value.length,
      revenueRial: paidPayments.reduce((sum, payment) => sum + payment.amountRial, 0),
    };
  });

  const needsReviewPayments = computed(() =>
    payments.value.filter((payment) =>
      (ADMIN_NEEDS_REVIEW_STATUSES as readonly string[]).includes(payment.status),
    ),
  );

  const lowStockProducts = computed(() =>
    products.value
      .filter((product) => product.isActive && product.stock <= product.lowStockThreshold)
      .slice()
      .sort((a, b) => a.stock - b.stock)
      .slice(0, 6),
  );

  const recentOrders = computed(() => orders.value.slice(0, 6));

  const revenueByDay = computed(() => {
    const days: Array<{ key: string; label: string; weekday: string; value: number; count: number }> = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const buckets = new Map<string, { value: number; count: number }>();
    for (let i = 6; i >= 0; i -= 1) {
      const date = new Date(today);
      date.setDate(today.getDate() - i);
      const key = localDayKey(date);
      buckets.set(key, { value: 0, count: 0 });
      days.push({
        key,
        label: toPersianDigits(date.getDate()),
        weekday: DAY_LABELS[date.getDay()] ?? '',
        value: 0,
        count: 0,
      });
    }
    for (const payment of payments.value) {
      if (payment.status !== 'paid') continue;
      const date = parseBackendDate(payment.createdAt);
      if (!date) continue;
      const bucket = buckets.get(localDayKey(date));
      if (!bucket) continue;
      bucket.value += Math.round(payment.amountRial / 10);
      bucket.count += 1;
    }
    return days.map((day) => {
      const bucket = buckets.get(day.key);
      return { ...day, value: bucket?.value ?? 0, count: bucket?.count ?? 0 };
    });
  });

  const maxDailyRevenue = computed(() => {
    const max = Math.max(...revenueByDay.value.map((day) => day.value), 0);
    return max > 0 ? max : 1;
  });

  const paymentStatusBreakdown = computed(() => {
    const map = new Map<string, { count: number; amountRial: number }>();
    for (const payment of payments.value) {
      const entry = map.get(payment.status) ?? { count: 0, amountRial: 0 };
      entry.count += 1;
      entry.amountRial += payment.amountRial;
      map.set(payment.status, entry);
    }
    const total = payments.value.length || 1;
    return Array.from(map, ([status, value]) => ({
      status,
      label: paymentStatusLabel(status),
      count: value.count,
      amountToman: Math.round(value.amountRial / 10),
      share: Math.round((value.count / total) * 100),
    })).sort((a, b) => b.count - a.count);
  });

  const orderStatusBreakdown = computed(() => {
    const total = orders.value.length || 1;
    const paid = paidOrders.value.length;
    return [
      { key: 'paid', label: 'پرداخت‌شده', count: paid, share: Math.round((paid / total) * 100) },
      {
        key: 'pending',
        label: 'در انتظار پرداخت',
        count: pendingOrders.value.length,
        share: Math.round((pendingOrders.value.length / total) * 100),
      },
    ];
  });

  const shippingBreakdown = computed(() => {
    const paid = paidOrders.value;
    const total = paid.length || 1;
    const count = (status: string) => paid.filter((order) => order.shippingStatus === status).length;
    return [
      { key: 'unfulfilled', label: 'در انتظار برای تایید', count: count('unfulfilled'), share: Math.round((count('unfulfilled') / total) * 100) },
      { key: 'processing', label: 'تاییدشده – منتظر تحویل', count: count('processing'), share: Math.round((count('processing') / total) * 100) },
      { key: 'shipped', label: 'ارسال‌شده', count: count('shipped'), share: Math.round((count('shipped') / total) * 100) },
    ];
  });

  const categoryBreakdown = computed(() => {
    const map = new Map<string, { count: number; stock: number }>();
    for (const product of products.value) {
      const name = product.category || 'بدون دسته‌بندی';
      const entry = map.get(name) ?? { count: 0, stock: 0 };
      entry.count += 1;
      entry.stock += product.stock;
      map.set(name, entry);
    }
    const total = products.value.length || 1;
    return Array.from(map, ([name, value]) => ({
      name,
      count: value.count,
      stock: value.stock,
      share: Math.round((value.count / total) * 100),
    })).sort((a, b) => b.count - a.count);
  });

  function ordersForUser(userId: number): AdminOrder[] {
    return orders.value.filter((order) => order.userId === userId);
  }

  /* -------------------------------- mutations ------------------------------- */

  async function saveProduct(
    id: number | null,
    input: ProductSaveInput,
    upload: File | null,
  ): Promise<SaveResult> {
    try {
      const result = await adminSaveProduct(id, input, upload);
      if (result.ok) {
        await loadProducts(true);
      }
      return result;
    } catch (error) {
      handleAuthFailure(error);
      throw error;
    }
  }

  async function saveSettings(input: SettingsSaveInput): Promise<SaveResult> {
    try {
      const result = await adminSaveSettings(input);
      if (result.ok) {
        await loadSettings(true);
      }
      return result;
    } catch (error) {
      handleAuthFailure(error);
      throw error;
    }
  }

  async function updateShipping(
    orderId: number,
    payload: Parameters<typeof adminUpdateShipping>[1],
  ): Promise<{ ok: boolean; message: string; details: Awaited<ReturnType<typeof adminUpdateShipping>>['details'] }> {
    try {
      const result = await adminUpdateShipping(orderId, payload);
      if (result.ok) {
        orders.value = orders.value.map((order) =>
          order.id === orderId
            ? {
                ...order,
                status: result.details.status,
                shippingStatus: result.details.shippingStatus,
                trackingCode: result.details.trackingCode,
                shippedAt: result.details.shippedAt,
              }
            : order,
        );
      }
      return result;
    } catch (error) {
      handleAuthFailure(error);
      throw error;
    }
  }

  return {
    // state
    authed,
    loginBusy,
    products,
    productsLoading,
    productsError,
    productsLoaded,
    orders,
    ordersLoading,
    ordersError,
    ordersLoaded,
    payments,
    paymentsLoading,
    paymentsError,
    paymentsLoaded,
    users,
    usersLoading,
    usersError,
    usersLoaded,
    settings,
    settingsLoading,
    settingsError,
    settingsLoaded,
    lastSync,
    toasts,
    // getters
    paidOrders,
    pendingOrders,
    kpis,
    needsReviewPayments,
    lowStockProducts,
    recentOrders,
    revenueByDay,
    maxDailyRevenue,
    paymentStatusBreakdown,
    orderStatusBreakdown,
    shippingBreakdown,
    categoryBreakdown,
    // actions
    notify,
    dismissToast,
    login,
    logout,
    loadProducts,
    loadOrders,
    loadPayments,
    loadUsers,
    loadSettings,
    refreshAll,
    ensureDashboard,
    ordersForUser,
    saveProduct,
    saveSettings,
    updateShipping,
  };
});
