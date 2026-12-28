<script setup lang="ts">
import { computed } from 'vue';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  Clock,
  CreditCard,
  ExternalLink,
  LoaderCircle,
  RefreshCw,
  ShieldCheck,
  X,
  XCircle,
} from 'lucide-vue-next';
import { useShopStore } from '../stores/shop';
import { useEscape } from '../composables/useEscape';
import { faNumber, toman } from '../lib/format';

const shop = useShopStore();
const order = computed(() => shop.lastOrder);

const busy = computed(
  () => shop.paymentState === 'starting' || shop.paymentState === 'redirecting',
);

useEscape(
  () => order.value !== null,
  () => {
    if (!busy.value) shop.closePaymentModal();
  },
);

const confetti = [
  { left: '7%', color: '#F25B2A', delay: '0.15s', dx: '-22px', spin: '260deg' },
  { left: '19%', color: '#FFC83D', delay: '0.35s', dx: '16px', spin: '-200deg' },
  { left: '32%', color: '#2F8F5B', delay: '0.05s', dx: '-12px', spin: '300deg' },
  { left: '48%', color: '#FF7F47', delay: '0.45s', dx: '18px', spin: '220deg' },
  { left: '63%', color: '#FFC83D', delay: '0.2s', dx: '-16px', spin: '-260deg' },
  { left: '78%', color: '#E23D5A', delay: '0.4s', dx: '14px', spin: '280deg' },
  { left: '91%', color: '#2F8F5B', delay: '0.25s', dx: '-10px', spin: '-220deg' },
];

const title = computed(() => {
  switch (shop.paymentState) {
    case 'starting':
      return 'در حال اتصال به درگاه پرداخت';
    case 'redirecting':
      return 'انتقال به درگاه امن زرین‌پال';
    case 'paid':
      return 'پرداخت با موفقیت انجام شد!';
    case 'canceled':
      return 'پرداخت لغو شد';
    case 'pending':
    case 'processing':
      return 'پرداخت در حال بررسی است';
    case 'failed':
      return 'پرداخت ناموفق بود';
    default:
      return 'سفارش ثبت شد';
  }
});

const subtitle = computed(() => {
  switch (shop.paymentState) {
    case 'starting':
      return 'یک لحظه صبر کن؛ در حال ساخت تراکنش امن برای سفارشت هستیم.';
    case 'redirecting':
      return 'تا چند لحظهٔ دیگر به‌صورت خودکار به صفحهٔ پرداخت زرین‌پال منتقل می‌شوی.';
    case 'paid':
      return 'از خریدت ممنونیم! پرداختت با موفقیت تأیید شد و سفارش برای آماده‌سازی ارسال می‌شود.';
    case 'canceled':
      return 'پرداخت در درگاه لغو شد. سفارشت ثبت شده و هر زمان بخواهی می‌توانی دوباره پرداخت کنی.';
    case 'pending':
    case 'processing':
      return 'نتیجهٔ پرداخت هنوز از درگاه دریافت نشده. چند لحظه بعد وضعیت را دوباره بررسی کن.';
    case 'failed':
      return 'نگران نباش؛ سفارشت ثبت شده و موجودی رزرو است. می‌توانی دوباره تلاش کنی.';
    default:
      return '';
  }
});

function retry() {
  if (busy.value) return;
  void shop.retryPayment();
}

function goToGateway() {
  if (shop.paymentUrl) window.location.assign(shop.paymentUrl);
}
</script>

<template>
  <Teleport to="body">
    <div
      v-if="order"
      class="fixed inset-0 z-[85] flex items-end justify-center sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="پرداخت سفارش"
    >
      <div
        class="scrim absolute inset-0 animate-fade-in backdrop-blur-sm"
        @click="!busy && shop.closePaymentModal()"
      ></div>

      <div
        class="no-scrollbar relative max-h-[94vh] w-full animate-sheet-up overflow-y-auto rounded-t-[36px] bg-cream-50 shadow-lift sm:max-w-lg sm:animate-scale-in sm:rounded-[40px]"
      >
        <!-- celebration layer for paid state -->
        <div
          v-if="shop.paymentState === 'paid'"
          class="pointer-events-none absolute inset-0 overflow-hidden rounded-t-[36px] sm:rounded-[40px]"
          aria-hidden="true"
        >
          <span
            v-for="(piece, index) in confetti"
            :key="index"
            class="confetti-piece"
            :style="{
              left: piece.left,
              backgroundColor: piece.color,
              animationDelay: piece.delay,
              '--dx': piece.dx,
              '--spin': piece.spin,
            }"
          ></span>
          <span class="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-saffron-300/40 blur-2xl"></span>
          <span class="absolute -left-10 top-24 h-40 w-40 rounded-full bg-brand-200/40 blur-2xl"></span>
        </div>

        <button
          v-if="!busy"
          type="button"
          class="absolute left-4 top-4 z-20 grid h-10 w-10 place-items-center rounded-full bg-cream-50/90 text-ink-700 shadow-card backdrop-blur transition hover:rotate-90 hover:bg-cream-100 hover:text-ink-900"
          aria-label="بستن پنجرهٔ پرداخت"
          @click="shop.closePaymentModal()"
        >
          <X :size="19" />
        </button>

        <div class="relative p-6 pt-10 text-center sm:p-10 sm:pt-12">
          <!-- state icon -->
          <div class="relative mx-auto h-24 w-24">
            <template v-if="shop.paymentState === 'paid'">
              <span class="absolute inset-0 animate-ping-soft rounded-full bg-leaf-500/30"></span>
              <span
                class="relative grid h-24 w-24 animate-pop place-items-center rounded-full bg-leaf-100 text-leaf-600 shadow-[inset_0_0_0_8px_rgba(255,255,255,.65)]"
              >
                <Check :size="46" :stroke-width="3" />
              </span>
            </template>
            <template v-else-if="shop.paymentState === 'failed'">
              <span class="relative grid h-24 w-24 animate-pop place-items-center rounded-full bg-berry-100 text-berry-500 shadow-[inset_0_0_0_8px_rgba(255,255,255,.65)]">
                <XCircle :size="44" :stroke-width="2.4" />
              </span>
            </template>
            <template v-else-if="shop.paymentState === 'canceled'">
              <span class="relative grid h-24 w-24 animate-pop place-items-center rounded-full bg-cream-200 text-ink-500 shadow-[inset_0_0_0_8px_rgba(255,255,255,.65)]">
                <AlertTriangle :size="42" :stroke-width="2.2" />
              </span>
            </template>
            <template v-else-if="shop.paymentState === 'pending' || shop.paymentState === 'processing'">
              <span class="absolute inset-0 animate-ping-soft rounded-full bg-saffron-400/35"></span>
              <span class="relative grid h-24 w-24 place-items-center rounded-full bg-saffron-100 text-saffron-500 shadow-[inset_0_0_0_8px_rgba(255,255,255,.65)]">
                <Clock :size="42" :stroke-width="2.2" />
              </span>
            </template>
            <template v-else>
              <span class="absolute inset-0 animate-ping-soft rounded-full bg-brand-400/30"></span>
              <span class="relative grid h-24 w-24 place-items-center rounded-full bg-brand-50 text-brand-500 shadow-[inset_0_0_0_8px_rgba(255,255,255,.65)]">
                <LoaderCircle :size="44" :stroke-width="2.4" class="animate-spin" />
              </span>
            </template>
          </div>

          <h2 class="mt-6 text-[23px] font-extrabold text-ink-900 sm:text-[27px]">{{ title }}</h2>
          <p class="mx-auto mt-2 max-w-sm text-sm leading-7 text-ink-500">{{ subtitle }}</p>

          <!-- error detail -->
          <div
            v-if="shop.paymentState === 'failed' && shop.paymentError"
            class="mt-5 flex items-start gap-2.5 rounded-2xl bg-berry-100 p-4 text-start text-xs leading-6 text-berry-600"
            role="alert"
          >
            <AlertTriangle :size="17" class="mt-0.5 shrink-0" />
            <p class="font-semibold">{{ shop.paymentError }}</p>
          </div>

          <!-- order chip -->
          <div class="mt-5 flex flex-wrap items-center justify-center gap-2.5">
            <span
              class="inline-flex items-center gap-2 rounded-2xl border border-dashed border-ink-900/15 bg-cream-50 px-5 py-2.5 shadow-sm"
            >
              <span class="text-xs font-medium text-ink-500">شمارهٔ سفارش</span>
              <span dir="ltr" class="text-xl font-extrabold text-brand-600">#{{ faNumber(order.order_id) }}</span>
            </span>
            <span
              v-if="shop.paymentDetails?.ref_id"
              class="inline-flex items-center gap-1.5 rounded-full bg-leaf-100 px-4 py-2.5 text-xs font-bold text-leaf-700"
            >
              <ShieldCheck :size="14" />
              کد پیگیری: <span dir="ltr">{{ faNumber(shop.paymentDetails.ref_id) }}</span>
            </span>
          </div>

          <!-- receipt -->
          <dl class="mt-6 space-y-3 rounded-3xl border border-ink-900/[.06] bg-cream-50 p-5 text-start text-sm shadow-card ring-1 ring-ink-900/[.03]">
            <div class="flex items-center justify-between text-ink-600">
              <dt>جمع کالاها</dt>
              <dd class="font-bold text-ink-900">{{ toman(order.subtotal) }}</dd>
            </div>
            <div v-if="order.discount_total > 0" class="flex items-center justify-between text-leaf-600">
              <dt>تخفیف محصولات</dt>
              <dd class="font-bold">− {{ toman(order.discount_total) }}</dd>
            </div>
            <div class="flex items-center justify-between text-ink-600">
              <dt>هزینهٔ بسته‌بندی</dt>
              <dd class="font-bold text-ink-900">{{ toman(order.packaging_fee ?? order.shipping_fee) }}</dd>
            </div>
            <div class="flex items-center justify-between text-ink-600">
              <dt>هزینهٔ ارسال</dt>
              <dd class="font-bold text-leaf-600">رایگان</dd>
            </div>
            <div class="flex items-end justify-between border-t border-dashed border-ink-900/15 pt-3">
              <dt class="font-bold text-ink-800">مبلغ قابل پرداخت</dt>
              <dd class="text-xl font-extrabold text-brand-600">{{ toman(order.total) }}</dd>
            </div>
          </dl>

          <!-- redirecting manual link -->
          <div
            v-if="shop.paymentState === 'redirecting'"
            class="mt-5 rounded-2xl border border-brand-100 bg-brand-50/70 p-4 text-xs leading-6 text-ink-600"
          >
            <p class="font-bold text-ink-800">اگر به‌صورت خودکار منتقل نشدی، روی دکمهٔ زیر بزن:</p>
            <button
              v-if="shop.paymentUrl"
              type="button"
              class="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-brand-500 py-3.5 text-sm font-extrabold text-white shadow-glow transition hover:bg-brand-600 active:scale-[.98]"
              @click="goToGateway"
            >
              <ExternalLink :size="16" />
              رفتن به درگاه پرداخت زرین‌پال
            </button>
          </div>

          <div
            v-if="shop.paymentState === 'starting' || shop.paymentState === 'redirecting'"
            class="mt-5 flex items-center justify-center gap-2 text-[11px] font-medium text-ink-500"
          >
            <ShieldCheck :size="14" class="text-leaf-500" />
            اتصال امن به درگاه رسمی زرین‌پال
          </div>

          <!-- actions -->
          <div v-if="!busy" class="mt-6 space-y-3">
            <template v-if="shop.paymentState === 'failed' || shop.paymentState === 'canceled' || shop.paymentState === 'pending' || shop.paymentState === 'processing'">
              <button
                type="button"
                class="flex w-full items-center justify-center gap-2 rounded-2xl bg-brand-500 py-4 text-base font-extrabold text-white shadow-glow transition hover:bg-brand-600 active:scale-[.98]"
                @click="retry"
              >
                <RefreshCw v-if="shop.paymentState === 'pending' || shop.paymentState === 'processing'" :size="18" />
                <CreditCard v-else :size="18" />
                {{ shop.paymentState === 'pending' || shop.paymentState === 'processing' ? 'بررسی دوبارهٔ وضعیت پرداخت' : 'تلاش دوباره برای پرداخت' }}
              </button>
              <button
                type="button"
                class="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-ink-900/10 bg-cream-50 py-3.5 text-sm font-bold text-ink-800 transition hover:bg-cream-100"
                @click="shop.closePaymentModal()"
              >
                بستن؛ بعداً از «سفارش‌های من» پرداخت می‌کنم
              </button>
            </template>
            <template v-else-if="shop.paymentState === 'paid'">
              <button
                type="button"
                class="group flex w-full items-center justify-center gap-2 rounded-2xl bg-ink-900 py-4 text-base font-bold text-cream-50 transition hover:bg-ink-800 active:scale-[.98]"
                @click="shop.closePaymentModal()"
              >
                بازگشت به فروشگاه
                <ArrowLeft :size="18" class="transition-transform group-hover:-translate-x-1" />
              </button>
            </template>
          </div>

          <div
            v-if="shop.paymentState === 'paid'"
            class="mt-4 flex gap-2.5 rounded-2xl bg-leaf-100/70 p-4 text-start text-xs leading-6 text-leaf-700"
          >
            <ShieldCheck :size="17" class="mt-0.5 shrink-0 text-leaf-600" />
            <p>سفارش تو در صف آماده‌سازی قرار گرفت. وضعیت ارسال را می‌توانی از بخش «سفارش‌های من» پیگیری کنی.</p>
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>
