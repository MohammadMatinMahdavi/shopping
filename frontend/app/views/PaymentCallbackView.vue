<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Clock,
  CreditCard,
  Home,
  LoaderCircle,
  Package,
  ReceiptText,
  RefreshCw,
  ShieldCheck,
  XCircle,
} from 'lucide-vue-next';
import BrandLogo from '../components/BrandLogo.vue';
import ProductVisual from '../components/ProductVisual.vue';
import { useShopStore } from '../stores/shop';
import { ApiError, fetchOrderPayment, processZarinpalCallback } from '../api';
import type { Payment, SavedOrder } from '../types';
import {
  faNumber,
  formatJalali,
  orderStatusLabel,
  paymentStatusLabel,
  toman,
} from '../lib/format';
import { trackPurchase } from '../lib/analytics';

type Phase = 'verifying' | 'paid' | 'canceled' | 'failed' | 'pending' | 'processing' | 'error';

const route = useRoute();
const router = useRouter();
const shop = useShopStore();

const phase = ref<Phase>('verifying');
const message = ref('');
const payment = ref<Payment | null>(null);
const orderId = ref<number | null>(null);
const orderStatus = ref<string>('');
const retrying = ref(false);
const retryError = ref('');
const authority = ref('');

const confetti = [
  { left: '6%', top: '10%', color: '#F25B2A', delay: '0.1s', dx: '-26px', spin: '260deg' },
  { left: '16%', top: '0%', color: '#FFC83D', delay: '0.3s', dx: '18px', spin: '-200deg' },
  { left: '27%', top: '6%', color: '#2F8F5B', delay: '0.05s', dx: '-14px', spin: '300deg' },
  { left: '40%', top: '0%', color: '#FF7F47', delay: '0.4s', dx: '20px', spin: '220deg' },
  { left: '55%', top: '6%', color: '#FFC83D', delay: '0.2s', dx: '-18px', spin: '-260deg' },
  { left: '68%', top: '0%', color: '#E23D5A', delay: '0.35s', dx: '16px', spin: '280deg' },
  { left: '80%', top: '8%', color: '#2F8F5B', delay: '0.22s', dx: '-12px', spin: '-220deg' },
  { left: '92%', top: '2%', color: '#F25B2A', delay: '0.45s', dx: '12px', spin: '240deg' },
];

const snapshot = computed<SavedOrder | null>(() => {
  if (orderId.value === null) return null;
  return shop.savedOrders.find((order) => order.orderId === orderId.value) ?? null;
});

function queryString(value: unknown): string {
  if (Array.isArray(value)) return typeof value[0] === 'string' ? value[0] : '';
  return typeof value === 'string' ? value : '';
}

const title = computed(() => {
  switch (phase.value) {
    case 'verifying':
      return 'در حال بررسی پرداخت…';
    case 'paid':
      return 'پرداخت با موفقیت تأیید شد!';
    case 'canceled':
      return 'پرداخت لغو شد';
    case 'failed':
      return 'پرداخت ناموفق بود';
    case 'pending':
      return 'نتیجهٔ پرداخت هنوز مشخص نیست';
    case 'processing':
      return 'پرداخت در حال پردازش است';
    default:
      return 'خطا در بررسی پرداخت';
  }
});

const subtitle = computed(() => {
  switch (phase.value) {
    case 'verifying':
      return 'لطفاً صفحه را نبند؛ در حال دریافت نتیجهٔ پرداخت از درگاه زرین‌پال هستیم.';
    case 'paid':
      return 'پرداختت با موفقیت تأیید شد و سفارش برای آماده‌سازی ارسال در جریان است. از خریدت ممنونیم!';
    case 'canceled':
      return 'پرداخت در درگاه زرین‌پال لغو شد. سفارشت ثبت شده و می‌توانی همین حالا دوباره پرداخت کنی.';
    case 'failed':
      return 'تراکنش از طرف درگاه تأیید نشد. سفارشت ثبت شده و موجودی رزرو است؛ می‌توانی دوباره تلاش کنی.';
    case 'pending':
      return 'هنوز پاسخ قطعی از درگاه نرسیده است. کمی بعد وضعیت را دوباره بررسی کن؛ مبلغی از حساب تو کم نمی‌شود.';
    case 'processing':
      return 'تراکنش تو در حال پردازش نهایی است. چند لحظه بعد وضعیت را دوباره بررسی کن.';
    default:
      return message.value || 'اطلاعات بازگشت از درگاه کامل نیست. لطفاً از بخش سفارش‌های من وضعیت را بررسی کن.';
  }
});

async function refreshPaymentStatus(showToast = true) {
  if (orderId.value === null) return;
  try {
    const result = await fetchOrderPayment(orderId.value);
    orderStatus.value = result.order_status;
    if (result.payment) {
      payment.value = result.payment;
      shop.applyGatewayResult(orderId.value, result.order_status === 'paid' ? 'paid' : result.payment.status, result.payment);
    }
    if (result.order_status === 'paid' || result.payment?.status === 'paid') {
      phase.value = 'paid';
      shop.clearPendingPayment();
    } else if (result.payment?.status === 'canceled') {
      phase.value = 'canceled';
    } else if (result.payment?.status === 'failed') {
      phase.value = 'failed';
    } else if (result.payment?.status === 'verifying' || result.payment?.status === 'verification_pending') {
      phase.value = 'processing';
    } else if (result.payment) {
      phase.value = 'pending';
    }
    if (showToast && result.order_status === 'paid') {
      shop.notify({ title: 'پرداخت سفارش تأیید شد', variant: 'success' });
    }
    return result;
  } catch {
    if (showToast) shop.notify({ title: 'بررسی وضعیت ناموفق بود', variant: 'error' });
    return null;
  }
}

async function verifyPayment() {
  phase.value = 'verifying';
  message.value = '';
  retryError.value = '';

  const pending = shop.restorePendingPayment();
  const auth = queryString(route.query.Authority) || queryString(route.query.authority);
  const status = queryString(route.query.Status) || queryString(route.query.status);
  authority.value = auth;

  if (pending) {
    orderId.value = pending.orderId;
    if (!auth || !pending.authority || pending.authority === auth) {
      // keep the pending order id; the authority is trusted only when it matches or is absent
      if (auth && pending.authority && pending.authority !== auth) orderId.value = null;
    }
  }

  if (!auth) {
    phase.value = 'error';
    message.value = 'پارامترهای بازگشت از درگاه یافت نشد. اگر مبلغی از حسابت کم شده، تا ۷۲ ساعت به‌صورت خودکار به حسابت برمی‌گردد.';
    return;
  }

  try {
    const result = await processZarinpalCallback(auth, status || 'NOK');
    const normalized = result.status;
    if (normalized === 'paid') {
      phase.value = 'paid';
    } else if (normalized === 'canceled') {
      phase.value = 'canceled';
    } else if (normalized === 'failed') {
      phase.value = 'failed';
    } else if (normalized === 'processing') {
      phase.value = 'processing';
    } else {
      phase.value = 'pending';
    }
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      phase.value = 'error';
      message.value = 'تراکنش در سامانه پیدا نشد. اگر مبلغی از حسابت کم شده باشد، طی ۷۲ ساعت آینده به‌صورت خودکار بازمی‌گردد.';
    } else if (error instanceof ApiError && error.status === 503) {
      phase.value = 'pending';
    } else if (error instanceof ApiError && error.message) {
      phase.value = 'failed';
      message.value = error.message;
    } else {
      phase.value = 'failed';
      message.value = 'ارتباط با سرور برقرار نشد. وضعیت پرداخت را از بخش سفارش‌های من بررسی کن.';
    }
  }

  // Fetch the payment details (needs the customer session) to show ref_id and patch local storage.
  if (orderId.value !== null) {
    const statusResult = await refreshPaymentStatus(false);
    if (statusResult) {
      orderStatus.value = statusResult.order_status;
      payment.value = statusResult.payment;
    }
  }

  if (phase.value === 'paid') {
    shop.clearPendingPayment();
    shop.notify({
      title: 'پرداخت با موفقیت انجام شد',
      description: payment.value?.ref_id ? `کد پیگیری: ${faNumber(payment.value.ref_id)}` : undefined,
      variant: 'success',
    });
  }
}

async function retryPayment() {
  if (orderId.value === null || retrying.value) return;
  if (!shop.user) {
    shop.openAuth('login');
    shop.notify({
      title: 'برای پرداخت دوباره وارد حساب شو',
      description: 'بعد از ورود، از بخش «سفارش‌های من» دکمهٔ پرداخت آنلاین را بزن.',
      variant: 'info',
    });
    return;
  }
  retrying.value = true;
  retryError.value = '';
  try {
    const result = await shop.payForOrder(orderId.value);
    if (!result.ok) {
      retryError.value = result.error ?? 'شروع پرداخت ناموفق بود.';
    }
  } finally {
    retrying.value = false;
  }
}

function goHome() {
  void router.push({ path: '/', hash: '#products' });
}

function openOrders() {
  void router.push('/');
  window.setTimeout(() => {
    if (shop.user) shop.openAccount('orders');
    else shop.openAuth('login');
  }, 250);
}

onMounted(() => {
  void verifyPayment();
});

// GA4 purchase: fired once per order id (deduplicated inside trackPurchase) after real verification.
watch(phase, (value) => {
  if (value !== 'paid') return;
  const id = orderId.value;
  const order = snapshot.value;
  if (!id || !order) return;
  trackPurchase(
    id,
    order.total,
    order.items.map((item) => ({
      productId: item.productId,
      name: item.name,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
    })),
  );
});
</script>

<template>
  <div class="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-cream-100 px-4 py-10 sm:px-6">
    <!-- ambient background -->
    <div class="pointer-events-none absolute inset-0" aria-hidden="true">
      <div class="absolute -top-28 right-[-8%] h-[420px] w-[420px] rounded-full bg-saffron-300/40 blur-[110px]"></div>
      <div class="absolute bottom-[-160px] left-[-8%] h-[440px] w-[440px] rounded-full bg-brand-200/50 blur-[120px]"></div>
      <div class="absolute right-8 top-24 hidden h-40 w-40 bg-dots opacity-50 lg:block"></div>
      <div class="absolute bottom-12 left-10 hidden h-32 w-32 bg-dots opacity-40 lg:block"></div>
    </div>

    <!-- confetti for paid -->
    <div v-if="phase === 'paid'" class="pointer-events-none fixed inset-0 z-10 overflow-hidden" aria-hidden="true">
      <span
        v-for="(piece, index) in confetti"
        :key="index"
        class="confetti-piece"
        :style="{
          left: piece.left,
          top: piece.top,
          backgroundColor: piece.color,
          animationDelay: piece.delay,
          '--dx': piece.dx,
          '--spin': piece.spin,
        }"
      ></span>
    </div>

    <div class="relative z-20 w-full max-w-2xl">
      <div class="flex items-center justify-between">
        <NuxtLink to="/" aria-label="بازگشت به پخش پرویز نیا">
          <BrandLogo :size="44" />
        </NuxtLink>
        <NuxtLink
          to="/"
          class="inline-flex items-center gap-1.5 rounded-full border border-ink-900/10 bg-cream-50/85 px-4 py-2 text-[13px] font-bold text-ink-700 backdrop-blur transition hover:border-ink-900/25 hover:text-ink-900"
        >
          <Home :size="14" />
          بازگشت به فروشگاه
        </NuxtLink>
      </div>

      <div class="relative mt-6 overflow-hidden rounded-[38px] border border-ink-900/[.06] bg-cream-50/90 shadow-lift backdrop-blur-xl">
        <div class="relative px-6 pb-8 pt-10 text-center sm:px-12 sm:pt-12">
          <!-- state icon -->
          <div class="relative mx-auto h-24 w-24">
            <template v-if="phase === 'verifying' || phase === 'processing'">
              <span class="absolute inset-0 animate-ping-soft rounded-full bg-brand-400/30"></span>
              <span class="relative grid h-24 w-24 place-items-center rounded-full bg-brand-50 text-brand-500 shadow-[inset_0_0_0_8px_rgba(255,255,255,.75)]">
                <LoaderCircle :size="44" :stroke-width="2.4" class="animate-spin" />
              </span>
            </template>
            <template v-else-if="phase === 'paid'">
              <span class="absolute inset-0 animate-ping-soft rounded-full bg-leaf-500/30"></span>
              <span class="relative grid h-24 w-24 animate-pop place-items-center rounded-full bg-leaf-100 text-leaf-600 shadow-[inset_0_0_0_8px_rgba(255,255,255,.75)]">
                <Check :size="46" :stroke-width="3" />
              </span>
            </template>
            <template v-else-if="phase === 'pending'">
              <span class="absolute inset-0 animate-ping-soft rounded-full bg-saffron-400/35"></span>
              <span class="relative grid h-24 w-24 place-items-center rounded-full bg-saffron-100 text-saffron-500 shadow-[inset_0_0_0_8px_rgba(255,255,255,.75)]">
                <Clock :size="42" :stroke-width="2.2" />
              </span>
            </template>
            <template v-else-if="phase === 'canceled'">
              <span class="relative grid h-24 w-24 animate-pop place-items-center rounded-full bg-cream-200 text-ink-500 shadow-[inset_0_0_0_8px_rgba(255,255,255,.75)]">
                <AlertTriangle :size="42" :stroke-width="2.2" />
              </span>
            </template>
            <template v-else-if="phase === 'failed'">
              <span class="relative grid h-24 w-24 animate-pop place-items-center rounded-full bg-berry-100 text-berry-500 shadow-[inset_0_0_0_8px_rgba(255,255,255,.75)]">
                <XCircle :size="44" :stroke-width="2.4" />
              </span>
            </template>
            <template v-else>
              <span class="relative grid h-24 w-24 place-items-center rounded-full bg-berry-100 text-berry-500 shadow-[inset_0_0_0_8px_rgba(255,255,255,.75)]">
                <AlertTriangle :size="42" :stroke-width="2.2" />
              </span>
            </template>
          </div>

          <h1 class="mt-6 text-[25px] font-extrabold leading-[1.5] text-ink-900 sm:text-[30px]">{{ title }}</h1>
          <p class="mx-auto mt-2.5 max-w-lg text-sm leading-8 text-ink-500">{{ subtitle }}</p>

          <!-- paid ref id -->
          <div
            v-if="phase === 'paid' && payment?.ref_id"
            class="mt-5 inline-flex flex-wrap items-center justify-center gap-2 rounded-2xl border border-dashed border-leaf-500/30 bg-leaf-100/70 px-5 py-3"
          >
            <ShieldCheck :size="18" class="text-leaf-600" />
            <span class="text-xs font-semibold text-leaf-700">کد پیگیری پرداخت (RefID):</span>
            <span dir="ltr" class="text-lg font-extrabold tracking-wide text-leaf-700">{{ faNumber(payment.ref_id) }}</span>
          </div>

          <!-- order + payment meta -->
          <div v-if="orderId !== null || payment" class="mt-6 grid gap-3 text-start sm:grid-cols-2">
            <div v-if="orderId !== null" class="flex items-center gap-3 rounded-2xl border border-ink-900/[.06] bg-cream-50 p-4 shadow-card">
              <span class="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-brand-50 text-brand-500">
                <ReceiptText :size="20" />
              </span>
              <div class="min-w-0">
                <p class="text-[10.5px] font-medium text-ink-400">شمارهٔ سفارش</p>
                <p class="mt-0.5 text-base font-extrabold text-ink-900" dir="ltr">#{{ faNumber(orderId) }}</p>
              </div>
            </div>
            <div v-if="payment" class="flex items-center gap-3 rounded-2xl border border-ink-900/[.06] bg-cream-50 p-4 shadow-card">
              <span
                class="grid h-11 w-11 shrink-0 place-items-center rounded-2xl"
                :class="payment.status === 'paid' ? 'bg-leaf-100 text-leaf-600' : 'bg-saffron-100 text-saffron-500'"
              >
                <CreditCard :size="20" />
              </span>
              <div class="min-w-0">
                <p class="text-[10.5px] font-medium text-ink-400">وضعیت پرداخت</p>
                <p class="mt-0.5 flex items-center gap-1.5 text-base font-extrabold text-ink-900">
                  <CheckCircle2 v-if="payment.status === 'paid'" :size="16" class="text-leaf-600" />
                  {{ paymentStatusLabel(payment.status) }}
                </p>
              </div>
            </div>
          </div>

          <!-- error detail -->
          <div
            v-if="message && (phase === 'failed' || phase === 'error')"
            class="mt-5 flex items-start gap-2.5 rounded-2xl bg-berry-100 p-4 text-start text-xs leading-6 text-berry-600"
            role="alert"
          >
            <AlertTriangle :size="17" class="mt-0.5 shrink-0" />
            <p class="font-semibold">{{ message }}</p>
          </div>

          <!-- order snapshot summary -->
          <div v-if="snapshot" class="mt-6 rounded-[28px] border border-ink-900/[.06] bg-cream-50 p-4 text-start sm:p-5">
            <div class="flex items-center justify-between gap-3">
              <h2 class="flex items-center gap-2 text-sm font-extrabold text-ink-900">
                <Package :size="16" class="text-brand-500" />
                خلاصهٔ سفارش
              </h2>
              <span class="text-[10.5px] text-ink-400">{{ formatJalali(snapshot.createdAt, true) }}</span>
            </div>

            <ul class="mt-4 space-y-3">
              <li
                v-for="(item, index) in snapshot.items"
                :key="`${item.productId}-${item.flavor ?? ''}-${index}`"
                class="flex items-center gap-3"
              >
                <span class="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-xl bg-cream-50 shadow-sm">
                  <ProductVisual :image-url="item.imageUrl" :name="item.name" :weight="item.weightGrams" class="w-[94%]" />
                </span>
                <span class="min-w-0 flex-1">
                  <span class="block truncate text-[12.5px] font-bold text-ink-800">
                    {{ item.name }}
                    <span v-if="item.flavor" class="text-[11px] font-medium text-brand-600">({{ item.flavor }})</span>
                  </span>
                  <span class="mt-0.5 block text-[10.5px] text-ink-400">
                    {{ faNumber(item.quantity) }} × {{ toman(item.unitPrice) }}
                  </span>
                </span>
                <span class="shrink-0 text-xs font-extrabold text-ink-800">{{ toman(item.lineTotal) }}</span>
              </li>
            </ul>

            <dl class="mt-4 space-y-2 border-t border-dashed border-ink-900/15 pt-4 text-xs">
              <div class="flex items-center justify-between text-ink-500">
                <dt>جمع کالاها</dt>
                <dd class="font-bold text-ink-800">{{ toman(snapshot.subtotal) }}</dd>
              </div>
              <div v-if="snapshot.discountTotal > 0" class="flex items-center justify-between text-leaf-600">
                <dt>تخفیف محصولات</dt>
                <dd class="font-bold">− {{ toman(snapshot.discountTotal) }}</dd>
              </div>
              <div class="flex items-center justify-between text-ink-500">
                <dt>هزینهٔ بسته‌بندی</dt>
                <dd class="font-bold text-ink-800">{{ toman(snapshot.shippingFee) }}</dd>
              </div>
              <div class="flex items-center justify-between text-ink-500">
                <dt>هزینهٔ ارسال</dt>
                <dd class="font-bold text-leaf-600">رایگان</dd>
              </div>
              <div class="flex items-end justify-between border-t border-dashed border-ink-900/15 pt-2.5">
                <dt class="text-[13px] font-bold text-ink-800">مبلغ نهایی سفارش</dt>
                <dd class="text-lg font-extrabold text-brand-600">{{ toman(snapshot.total) }}</dd>
              </div>
            </dl>
          </div>

          <!-- retry error -->
          <div
            v-if="retryError"
            class="mt-5 flex items-start gap-2.5 rounded-2xl bg-berry-100 p-4 text-start text-xs leading-6 text-berry-600"
            role="alert"
          >
            <AlertTriangle :size="17" class="mt-0.5 shrink-0" />
            <p class="font-semibold">{{ retryError }}</p>
          </div>

          <!-- actions -->
          <div class="mt-7 flex flex-col gap-2.5 sm:flex-row-reverse">
            <template v-if="phase === 'paid'">
              <button
                type="button"
                class="group flex flex-1 items-center justify-center gap-2 rounded-2xl bg-ink-900 py-4 text-sm font-extrabold text-cream-50 transition hover:bg-ink-800 active:scale-[.98]"
                @click="goHome"
              >
                ادامهٔ خرید
                <ArrowLeft :size="17" class="transition-transform group-hover:-translate-x-1" />
              </button>
              <button
                v-if="shop.user"
                type="button"
                class="flex flex-1 items-center justify-center gap-2 rounded-2xl border border-ink-900/10 bg-cream-50 py-4 text-sm font-bold text-ink-800 transition hover:border-ink-900/25 hover:bg-cream-50"
                @click="openOrders"
              >
                <Package :size="17" class="text-brand-500" />
                مشاهدهٔ سفارش‌های من
              </button>
            </template>

            <template v-else-if="phase === 'verifying'">
              <div class="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-cream-100 py-4 text-sm font-bold text-ink-500">
                <LoaderCircle :size="17" class="animate-spin" />
                در حال استعلام از درگاه…
              </div>
            </template>

            <template v-else-if="phase === 'processing' || phase === 'pending'">
              <button
                type="button"
                class="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-brand-500 py-4 text-sm font-extrabold text-white shadow-glow transition hover:bg-brand-600 active:scale-[.98]"
                @click="refreshPaymentStatus(true)"
              >
                <RefreshCw :size="17" />
                بررسی دوبارهٔ وضعیت
              </button>
              <button
                type="button"
                class="flex flex-1 items-center justify-center gap-2 rounded-2xl border border-ink-900/10 bg-cream-50 py-4 text-sm font-bold text-ink-800 transition hover:border-ink-900/25 hover:bg-cream-50"
                @click="goHome"
              >
                بازگشت به فروشگاه
              </button>
            </template>

            <template v-else-if="phase === 'canceled' || phase === 'failed'">
              <button
                v-if="orderId !== null"
                type="button"
                class="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-brand-500 py-4 text-sm font-extrabold text-white shadow-glow transition hover:bg-brand-600 active:scale-[.98] disabled:opacity-60"
                :disabled="retrying"
                @click="retryPayment"
              >
                <LoaderCircle v-if="retrying" :size="17" class="animate-spin" />
                <CreditCard v-else :size="17" />
                پرداخت دوباره
              </button>
              <button
                type="button"
                class="flex flex-1 items-center justify-center gap-2 rounded-2xl border border-ink-900/10 bg-cream-50 py-4 text-sm font-bold text-ink-800 transition hover:border-ink-900/25 hover:bg-cream-50"
                @click="openOrders"
              >
                <Package :size="17" class="text-brand-500" />
                سفارش‌های من
              </button>
            </template>

            <template v-else>
              <button
                type="button"
                class="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-ink-900 py-4 text-sm font-extrabold text-cream-50 transition hover:bg-ink-800 active:scale-[.98]"
                @click="goHome"
              >
                <Home :size="17" />
                بازگشت به فروشگاه
              </button>
              <button
                v-if="orderId !== null"
                type="button"
                class="flex flex-1 items-center justify-center gap-2 rounded-2xl border border-ink-900/10 bg-cream-50 py-4 text-sm font-bold text-ink-800 transition hover:border-ink-900/25 hover:bg-cream-50"
                @click="refreshPaymentStatus(true)"
              >
                <RefreshCw :size="17" class="text-brand-500" />
                بررسی وضعیت سفارش
              </button>
            </template>
          </div>

          <p class="mt-5 flex items-center justify-center gap-1.5 text-[11px] text-ink-400">
            <ShieldCheck :size="13" class="text-leaf-500" />
            پرداخت‌ها از طریق درگاه امن زرین‌پال پردازش می‌شوند.
          </p>
        </div>
      </div>

      <p class="mt-5 text-center text-[11px] leading-6 text-ink-400">
        در صورت کسر مبلغ و ناموفق بودن پرداخت، مبلغ حداکثر طی ۷۲ ساعت توسط بانک به‌صورت خودکار به حسابت بازمی‌گردد.
        <span v-if="orderStatus" class="sr-only">وضعیت سفارش: {{ orderStatusLabel(orderStatus) }}</span>
      </p>
    </div>
  </div>
</template>
