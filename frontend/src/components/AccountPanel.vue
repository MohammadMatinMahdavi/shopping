<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import {
  AlertCircle,
  ArrowLeft,
  BadgeCheck,
  CheckCircle2,
  Clock,
  CreditCard,
  LoaderCircle,
  LogOut,
  Package,
  RefreshCw,
  Search,
  ShieldCheck,
  X,
} from 'lucide-vue-next';
import ProductVisual from './ProductVisual.vue';
import { useShopStore } from '../stores/shop';
import { useEscape } from '../composables/useEscape';
import { ApiError, fetchOrderPayment } from '../api';
import type { OrderPaymentResponse, SavedOrder } from '../types';
import {
  faNumber,
  formatJalali,
  orderStatusLabel,
  paymentStatusLabel,
  toman,
  toEnglishDigits,
} from '../lib/format';
import { scrollToId } from '../lib/scroll';

const shop = useShopStore();

const busyOrderId = ref<number | null>(null);
const refreshingId = ref<number | null>(null);

const trackInput = ref('');
const trackBusy = ref(false);
const trackError = ref('');
const tracked = ref<OrderPaymentResponse | null>(null);
const trackPayBusy = ref(false);

useEscape(
  () => shop.accountOpen,
  () => shop.closeAccount(),
);

watch(
  () => shop.accountOpen,
  (open) => {
    if (!open) {
      trackInput.value = '';
      trackError.value = '';
      tracked.value = null;
      busyOrderId.value = null;
      refreshingId.value = null;
      return;
    }
    void shop.syncMyOrders();
  },
);

const initials = computed(() => {
  const name = shop.user?.name?.trim() ?? '';
  return name ? name.charAt(0) : 'ک';
});

type Tone = 'success' | 'warn' | 'danger' | 'neutral' | 'brand';

function paymentTone(status: string | undefined): Tone {
  if (status === 'paid') return 'success';
  if (status === 'failed') return 'danger';
  if (status === 'canceled') return 'neutral';
  if (status === 'verifying' || status === 'verification_pending' || status === 'processing') return 'brand';
  if (status === 'pending' || status === 'created' || status === 'request_unknown') return 'warn';
  return 'neutral';
}

function orderTone(order: SavedOrder): Tone {
  return order.status === 'paid' ? 'success' : 'warn';
}

const toneClass: Record<Tone, string> = {
  success: 'bg-leaf-100 text-leaf-700',
  warn: 'bg-saffron-100 text-[#8a5a00]',
  danger: 'bg-berry-100 text-berry-600',
  neutral: 'bg-cream-200 text-ink-600',
  brand: 'bg-brand-50 text-brand-600',
};

function itemsSummary(order: SavedOrder): string {
  if (order.items.length === 0) return 'اقلام سفارش';
  const names = order.items.slice(0, 2).map((item) => `${item.name} ×${faNumber(item.quantity)}`);
  const rest = order.items.length - 2;
  return rest > 0 ? `${names.join('، ')} و ${faNumber(rest)} قلم دیگر` : names.join('، ');
}

async function payOrder(orderId: number) {
  if (busyOrderId.value !== null || trackPayBusy.value) return;
  busyOrderId.value = orderId;
  try {
    const result = await shop.payForOrder(orderId);
    if (!result.ok && result.error) {
      shop.notify({ title: 'شروع پرداخت ناموفق بود', description: result.error, variant: 'error' });
    }
  } finally {
    busyOrderId.value = null;
  }
}

async function refreshOrder(order: SavedOrder) {
  if (refreshingId.value !== null) return;
  refreshingId.value = order.orderId;
  try {
    const result = await shop.refreshOrderStatus(order.orderId);
    if (!result) {
      shop.notify({ title: 'بررسی وضعیت ناموفق بود', variant: 'error' });
      return;
    }
    const status = result.payment ? paymentStatusLabel(result.payment.status) : orderStatusLabel(result.order_status);
    shop.notify({
      title: `وضعیت سفارش #${faNumber(order.orderId)}: ${status}`,
      variant: result.order_status === 'paid' ? 'success' : 'info',
    });
    if (tracked.value?.order_id === order.orderId) {
      tracked.value = result;
    }
  } finally {
    refreshingId.value = null;
  }
}

async function trackOrder() {
  trackError.value = '';
  const digits = toEnglishDigits(trackInput.value).replace(/\D/g, '');
  const id = Number(digits);
  if (!digits || !Number.isInteger(id) || id <= 0) {
    trackError.value = 'شمارهٔ سفارش را درست وارد کن (فقط عدد مثبت).';
    return;
  }
  trackBusy.value = true;
  try {
    tracked.value = await fetchOrderPayment(id);
  } catch (error) {
    tracked.value = null;
    if (error instanceof ApiError) {
      if (error.status === 403) trackError.value = 'این سفارش متعلق به حساب تو نیست.';
      else if (error.status === 401) {
        trackError.value = 'برای پیگیری سفارش ابتدا وارد حساب کاربری شو.';
        shop.openAuth('login');
      } else trackError.value = error.message;
    } else {
      trackError.value = 'خطا در دریافت وضعیت سفارش.';
    }
  } finally {
    trackBusy.value = false;
  }
}

async function payTracked(orderId: number) {
  if (trackPayBusy.value) return;
  trackPayBusy.value = true;
  try {
    const result = await shop.payForOrder(orderId);
    if (!result.ok && result.error) {
      shop.notify({ title: 'شروع پرداخت ناموفق بود', description: result.error, variant: 'error' });
    }
  } finally {
    trackPayBusy.value = false;
  }
}

function browse() {
  shop.closeAccount();
  window.setTimeout(() => scrollToId('products'), 80);
}

function switchTab(tab: 'orders' | 'track') {
  shop.accountTab = tab;
}

async function logout() {
  await shop.logout();
}

const trackedPayment = computed(() => tracked.value?.payment ?? null);
const trackedUnpaid = computed(
  () => !!tracked.value && tracked.value.order_status !== 'paid',
);
</script>

<template>
  <Teleport to="body">
    <div
      v-if="shop.accountOpen && shop.user"
      class="fixed inset-0 z-[78]"
      role="dialog"
      aria-modal="true"
      aria-label="حساب کاربری من"
    >
      <div class="absolute inset-0 animate-fade-in bg-ink-950/55 backdrop-blur-sm" @click="shop.closeAccount()"></div>

      <aside
        class="absolute inset-y-0 right-0 flex w-full max-w-md animate-drawer-in-right flex-col rounded-l-[34px] bg-cream-50 shadow-lift"
      >
        <!-- profile header -->
        <div class="relative overflow-hidden rounded-tl-[34px] bg-ink-900 px-5 pb-6 pt-5 text-cream-50 sm:px-6">
          <div class="pointer-events-none absolute inset-0 bg-dots-light opacity-30" aria-hidden="true"></div>
          <div class="pointer-events-none absolute -left-12 -top-16 h-48 w-48 rounded-full bg-brand-500/30 blur-3xl" aria-hidden="true"></div>

          <div class="relative flex items-center justify-between">
            <span class="text-[11px] font-bold text-cream-100/60">حساب کاربری من</span>
            <button
              type="button"
              class="grid h-9 w-9 place-items-center rounded-full bg-white/10 text-cream-50 transition hover:rotate-90 hover:bg-white/20"
              aria-label="بستن حساب کاربری"
              @click="shop.closeAccount()"
            >
              <X :size="18" />
            </button>
          </div>

          <div class="relative mt-4 flex items-center gap-3.5">
            <span class="relative grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-brand-400 to-brand-600 text-xl font-extrabold text-white shadow-glow">
              {{ initials }}
              <span class="absolute -bottom-1 -left-1 grid h-6 w-6 place-items-center rounded-full border-2 border-ink-900 bg-leaf-500 text-white">
                <BadgeCheck :size="13" stroke-width="3" />
              </span>
            </span>
            <div class="min-w-0 flex-1">
              <h2 class="truncate text-lg font-extrabold">{{ shop.user.name }}</h2>
              <p class="mt-0.5 text-xs text-cream-100/60" dir="ltr">{{ shop.user.phone }}</p>
            </div>
            <button
              type="button"
              class="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-2 text-[11px] font-bold text-cream-100/85 transition hover:bg-berry-500 hover:text-white"
              @click="logout"
            >
              <LogOut :size="14" />
              خروج
            </button>
          </div>

          <!-- tabs -->
          <div class="relative mt-5 grid grid-cols-2 gap-1 rounded-2xl bg-white/[.08] p-1" role="tablist">
            <button
              type="button"
              role="tab"
              :aria-selected="shop.accountTab === 'orders'"
              class="inline-flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold transition"
              :class="shop.accountTab === 'orders' ? 'bg-white text-ink-900 shadow-card' : 'text-cream-100/70 hover:text-white'"
              @click="switchTab('orders')"
            >
              <Package :size="14" />
              سفارش‌های من
              <span
                v-if="shop.myOrders.length"
                class="rounded-full px-1.5 py-0.5 text-[10px] font-extrabold"
                :class="shop.accountTab === 'orders' ? 'bg-brand-50 text-brand-600' : 'bg-white/15 text-white'"
              >
                {{ faNumber(shop.myOrders.length) }}
              </span>
            </button>
            <button
              type="button"
              role="tab"
              :aria-selected="shop.accountTab === 'track'"
              class="inline-flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold transition"
              :class="shop.accountTab === 'track' ? 'bg-white text-ink-900 shadow-card' : 'text-cream-100/70 hover:text-white'"
              @click="switchTab('track')"
            >
              <Search :size="14" />
              پیگیری سفارش
            </button>
          </div>
        </div>

        <!-- orders tab -->
        <div v-if="shop.accountTab === 'orders'" class="flex-1 overflow-y-auto px-4 py-4 sm:px-5">
          <!-- empty -->
          <div v-if="shop.myOrders.length === 0" class="flex flex-col items-center px-6 py-12 text-center">
            <span class="grid h-20 w-20 place-items-center rounded-full bg-white text-brand-400 shadow-card">
              <Package :size="34" :stroke-width="1.6" />
            </span>
            <h3 class="mt-5 text-base font-extrabold text-ink-900">هنوز سفارشی نداری!</h3>
            <p class="mt-2 max-w-[250px] text-xs leading-6 text-ink-500">
              اولین سفارشت رو ثبت کن تا اینجا قابل پیگیری و پرداخت باشه.
            </p>
            <button
              type="button"
              class="group mt-5 inline-flex items-center gap-2 rounded-full bg-ink-900 py-2.5 pe-2.5 ps-5 text-xs font-bold text-cream-50 transition hover:bg-ink-800 active:scale-95"
              @click="browse"
            >
              دیدن محصولات
              <span class="grid h-8 w-8 place-items-center rounded-full bg-brand-500 text-white transition-transform group-hover:-translate-x-1">
                <ArrowLeft :size="15" />
              </span>
            </button>
          </div>

          <div v-else class="space-y-3">
            <article
              v-for="order in shop.myOrders"
              :key="order.orderId"
              class="rounded-[26px] border border-ink-900/[.05] bg-white p-4 shadow-card"
            >
              <div class="flex items-start justify-between gap-3">
                <div>
                  <span class="text-[10.5px] text-ink-400">شمارهٔ سفارش</span>
                  <p class="text-base font-extrabold text-ink-900">
                    #<span dir="ltr">{{ faNumber(order.orderId) }}</span>
                  </p>
                </div>
                <div class="flex flex-col items-end gap-1.5">
                  <span
                    class="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10.5px] font-extrabold"
                    :class="toneClass[paymentTone(order.paymentStatus)]"
                  >
                    <CheckCircle2 v-if="order.paymentStatus === 'paid'" :size="12" :stroke-width="3" />
                    <Clock v-else :size="12" />
                    {{ order.paymentStatus ? paymentStatusLabel(order.paymentStatus) : orderStatusLabel(order.status) }}
                  </span>
                  <span class="text-[10.5px] text-ink-400">{{ formatJalali(order.createdAt, true) }}</span>
                </div>
              </div>

              <div class="mt-3 flex items-center gap-3 rounded-2xl bg-cream-50 p-2.5">
                <div class="flex -space-x-2 space-x-reverse">
                  <span
                    v-for="item in order.items.slice(0, 3)"
                    :key="item.productId"
                    class="grid h-10 w-10 place-items-center overflow-hidden rounded-xl border-2 border-white bg-cream-200 text-[9px] font-bold text-ink-500"
                  >
                    <ProductVisual
                      :image-url="item.imageUrl"
                      :name="item.name"
                      :weight="item.weightGrams"
                      class="w-[96%]"
                    />
                  </span>
                </div>
                <p class="min-w-0 flex-1 text-[11.5px] leading-6 text-ink-600">{{ itemsSummary(order) }}</p>
              </div>

              <div class="mt-3 flex flex-wrap items-center justify-between gap-2">
                <div class="flex flex-col leading-tight">
                  <span class="text-[10px] text-ink-400">مبلغ سفارش</span>
                  <span class="text-sm font-extrabold text-ink-900">{{ toman(order.total) }}</span>
                </div>
                <div class="flex flex-wrap items-center gap-1.5">
                  <span
                    v-if="order.status === 'paid' && order.paymentStatus === 'paid'"
                    class="inline-flex items-center gap-1 rounded-full bg-leaf-100 px-2.5 py-1.5 text-[10.5px] font-bold text-leaf-700"
                  >
                    <ShieldCheck :size="12" />
                    پرداخت موفق
                  </span>
                  <span
                    v-if="order.refId"
                    class="rounded-full bg-cream-100 px-2.5 py-1.5 text-[10.5px] font-bold text-ink-600"
                  >
                    کد پیگیری: <span dir="ltr">{{ faNumber(order.refId) }}</span>
                  </span>
                  <button
                    type="button"
                    class="inline-flex items-center gap-1 rounded-full border border-ink-900/10 bg-white px-3 py-1.5 text-[11px] font-bold text-ink-700 transition hover:border-ink-900/25 disabled:opacity-50"
                    :disabled="refreshingId === order.orderId"
                    @click="refreshOrder(order)"
                  >
                    <RefreshCw :size="12" :class="refreshingId === order.orderId ? 'animate-spin' : ''" />
                    بررسی وضعیت
                  </button>
                  <button
                    v-if="order.status !== 'paid'"
                    type="button"
                    class="inline-flex items-center gap-1.5 rounded-full bg-brand-500 px-4 py-1.5 text-[11px] font-extrabold text-white shadow-glow transition hover:bg-brand-600 active:scale-95 disabled:opacity-60"
                    :disabled="busyOrderId === order.orderId"
                    @click="payOrder(order.orderId)"
                  >
                    <LoaderCircle v-if="busyOrderId === order.orderId" :size="13" class="animate-spin" />
                    <CreditCard v-else :size="13" />
                    پرداخت آنلاین
                  </button>
                </div>
              </div>
            </article>
          </div>
        </div>

        <!-- track tab -->
        <div v-else class="flex-1 overflow-y-auto px-4 py-5 sm:px-5">
          <div class="rounded-[26px] border border-ink-900/[.05] bg-white p-4 shadow-card">
            <h3 class="text-sm font-extrabold text-ink-900">پیگیری سفارش با شماره</h3>
            <p class="mt-1.5 text-[11.5px] leading-6 text-ink-500">
              شمارهٔ سفارش رو وارد کن تا آخرین وضعیت پرداخت و ارسالش رو ببینی.
            </p>
            <form class="mt-4 flex gap-2" novalidate @submit.prevent="trackOrder">
              <div class="relative flex-1">
                <Search :size="16" class="pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 text-ink-400" />
                <input
                  v-model="trackInput"
                  type="text"
                  inputmode="numeric"
                  placeholder="مثلاً ۱۲"
                  aria-label="شمارهٔ سفارش"
                  class="w-full rounded-2xl border border-ink-900/10 bg-cream-50/70 py-3.5 pe-4 ps-10 text-sm font-bold text-ink-900 outline-none transition placeholder:font-normal placeholder:text-ink-300 focus:border-brand-400 focus:bg-white focus:ring-4 focus:ring-brand-100/70"
                />
              </div>
              <button
                type="submit"
                :disabled="trackBusy"
                class="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-2xl bg-ink-900 px-5 text-sm font-bold text-cream-50 transition hover:bg-ink-800 active:scale-95 disabled:opacity-60"
              >
                <LoaderCircle v-if="trackBusy" :size="16" class="animate-spin" />
                پیگیری
              </button>
            </form>
            <p v-if="trackError" class="mt-3 flex items-start gap-2 rounded-xl bg-berry-100 p-3 text-[11.5px] font-medium leading-6 text-berry-600" role="alert">
              <AlertCircle :size="15" class="mt-0.5 shrink-0" />
              {{ trackError }}
            </p>
          </div>

          <!-- tracked result -->
          <div v-if="tracked" class="mt-4 rounded-[26px] border border-ink-900/[.05] bg-white p-4 shadow-card">
            <div class="flex items-start justify-between gap-3">
              <div>
                <span class="text-[10.5px] text-ink-400">سفارش</span>
                <p class="text-base font-extrabold text-ink-900">#<span dir="ltr">{{ faNumber(tracked.order_id) }}</span></p>
              </div>
              <span
                class="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-extrabold"
                :class="
                  tracked.order_status === 'paid'
                    ? 'bg-leaf-100 text-leaf-700'
                    : 'bg-saffron-100 text-[#8a5a00]'
                "
              >
                <CheckCircle2 v-if="tracked.order_status === 'paid'" :size="13" :stroke-width="3" />
                <Clock v-else :size="13" />
                {{ orderStatusLabel(tracked.order_status) }}
              </span>
            </div>

            <dl v-if="trackedPayment" class="mt-4 space-y-2.5 rounded-2xl bg-cream-50 p-3.5 text-xs">
              <div class="flex items-center justify-between text-ink-500">
                <dt>وضعیت پرداخت</dt>
                <dd>
                  <span class="rounded-full px-2.5 py-1 text-[10.5px] font-extrabold" :class="toneClass[paymentTone(trackedPayment.status)]">
                    {{ paymentStatusLabel(trackedPayment.status) }}
                  </span>
                </dd>
              </div>
              <div class="flex items-center justify-between text-ink-500">
                <dt>مبلغ پرداخت</dt>
                <dd class="font-bold text-ink-900">{{ toman(Math.round(trackedPayment.amount_rial / 10)) }}</dd>
              </div>
              <div v-if="trackedPayment.ref_id" class="flex items-center justify-between text-ink-500">
                <dt>کد پیگیری (RefID)</dt>
                <dd class="font-extrabold text-leaf-700" dir="ltr">{{ faNumber(trackedPayment.ref_id) }}</dd>
              </div>
              <div class="flex items-center justify-between text-ink-500">
                <dt>تاریخ ایجاد</dt>
                <dd class="font-medium text-ink-700">{{ formatJalali(trackedPayment.created_at, true) }}</dd>
              </div>
              <div v-if="trackedPayment.verified_at" class="flex items-center justify-between text-ink-500">
                <dt>زمان تأیید</dt>
                <dd class="font-medium text-ink-700">{{ formatJalali(trackedPayment.verified_at, true) }}</dd>
              </div>
              <div v-if="trackedPayment.authority" class="flex items-center justify-between gap-3 text-ink-500">
                <dt class="shrink-0">Authority</dt>
                <dd class="truncate font-mono text-[10.5px] text-ink-600" dir="ltr">{{ trackedPayment.authority }}</dd>
              </div>
            </dl>
            <p v-else class="mt-4 rounded-2xl bg-cream-50 p-3.5 text-[11.5px] leading-6 text-ink-500">
              هنوز پرداختی برای این سفارش ثبت نشده است.
            </p>

            <button
              v-if="trackedUnpaid"
              type="button"
              class="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-brand-500 py-3.5 text-sm font-extrabold text-white shadow-glow transition hover:bg-brand-600 active:scale-[.98] disabled:opacity-60"
              :disabled="trackPayBusy"
              @click="payTracked(tracked.order_id)"
            >
              <LoaderCircle v-if="trackPayBusy" :size="16" class="animate-spin" />
              <CreditCard v-else :size="16" />
              پرداخت آنلاین این سفارش
            </button>
          </div>

          <div class="mt-4 flex gap-2.5 rounded-2xl bg-saffron-100/70 p-3.5 text-[11.5px] leading-6 text-ink-600">
            <ShieldCheck :size="16" class="mt-0.5 shrink-0 text-leaf-600" />
            <p>
              فقط سفارش‌هایی که با حساب کاربری خودت ثبت شده‌اند قابل پیگیری هستند. برای مشاهدهٔ لیست کامل، سربرگ
              «سفارش‌های من» را ببین.
            </p>
          </div>
        </div>
      </aside>
    </div>
  </Teleport>
</template>
