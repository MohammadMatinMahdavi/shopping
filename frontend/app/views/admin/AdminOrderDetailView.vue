<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import {
  AlertCircle,
  ArrowRight,
  Box,
  CheckCircle2,
  CircleAlert,
  Clock,
  CreditCard,
  LoaderCircle,
  MapPin,
  PackageCheck,
  Phone,
  ReceiptText,
  RefreshCw,
  ShieldCheck,
  Truck,
  User,
  Wallet,
} from 'lucide-vue-next';
import { useAdminStore } from '../../stores/admin';
import {
  AdminError,
  adminFetchOrderDetails,
  type AdminAlert,
  type AdminOrderDetails,
} from '../../lib/adminApi';
import StatusBadge from '../../components/admin/StatusBadge.vue';
import { faNumber, formatJalali, toman } from '../../lib/format';

const route = useRoute();
const store = useAdminStore();

const orderId = computed<number>(() => {
  const raw = route.params.id;
  const value = Array.isArray(raw) ? raw[0] : raw;
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
});

const details = ref<AdminOrderDetails | null>(null);
const loading = ref(true);
const loadError = ref('');
const notFound = ref(false);

const trackingCode = ref('');
const actionBusy = ref<'processing' | 'shipped' | null>(null);
const actionError = ref('');

const pageAlerts = ref<AdminAlert[]>([]);

const paid = computed(() => details.value?.status === 'paid');
const shippingMode = computed<'processing' | 'shipped' | null>(() => details.value?.shippingAction ?? null);
const canStartProcessing = computed(() => shippingMode.value === 'processing');
const canShip = computed(() => shippingMode.value === 'shipped');

const itemsTotal = computed(() => {
  if (!details.value) return 0;
  return details.value.items.reduce((sum, item) => sum + (item.lineTotal ?? 0), 0);
});

const summaryRows = computed(() => {
  const d = details.value;
  if (!d) return [];
  return [
    { label: 'جمع کالاها', value: d.subtotal ?? itemsTotal.value, icon: Box },
    { label: 'تخفیف', value: -(d.discountTotal ?? 0), icon: ReceiptText, negative: true },
    { label: 'هزینهٔ بسته‌بندی', value: d.shippingFee ?? 0, icon: Truck },
  ];
});

function load() {
  if (!orderId.value) {
    notFound.value = true;
    loading.value = false;
    return;
  }
  loading.value = true;
  loadError.value = '';
  notFound.value = false;
  actionError.value = '';
  pageAlerts.value = [];
  details.value = null;
  trackingCode.value = '';

  adminFetchOrderDetails(orderId.value)
    .then((data) => {
      details.value = data;
      trackingCode.value = data.trackingCode ?? '';
      pageAlerts.value = data.flashes;
    })
    .catch((error: unknown) => {
      if (error instanceof AdminError) {
        if (error.kind === 'notfound') notFound.value = true;
        else if (error.kind === 'auth') return;
        else loadError.value = error.message;
      } else {
        loadError.value = 'دریافت جزئیات سفارش ناموفق بود.';
      }
    })
    .finally(() => {
      loading.value = false;
    });
}

onMounted(load);

watch(orderId, (id) => {
  if (id) load();
});

async function confirmOrder() {
  const d = details.value;
  if (!d || actionBusy.value) return;
  actionBusy.value = 'processing';
  actionError.value = '';
  try {
    const result = await store.updateShipping(d.id, { mode: 'processing', csrfToken: d.shippingCsrf });
    details.value = result.details;
    pageAlerts.value = result.details.flashes;
    if (result.ok) {
      store.notify({
        title: `سفارش #${d.id} تایید شد`,
        description: 'سفارش تایید شد منتظر تحویل باشید؛ وضعیت جدید همین حالا برای مشتری نمایش داده می‌شود.',
        variant: 'success',
      });
    } else {
      actionError.value = result.message;
      store.notify({ title: 'تغییر وضعیت ناموفق بود', description: result.message, variant: 'error' });
    }
  } catch (error) {
    if (error instanceof AdminError && error.kind === 'auth') return;
    actionError.value = error instanceof AdminError ? error.message : 'خطای غیرمنتظره‌ای رخ داد.';
    store.notify({ title: 'تغییر وضعیت ناموفق بود', description: actionError.value, variant: 'error' });
  } finally {
    actionBusy.value = null;
  }
}

async function shipOrder() {
  const d = details.value;
  if (!d || actionBusy.value) return;
  actionError.value = '';
  const code = trackingCode.value.trim();
  if (code.length < 3) {
    actionError.value = 'کد رهگیری را وارد کن (حداقل ۳ کاراکتر).';
    return;
  }
  if (code.length > 100) {
    actionError.value = 'کد رهگیری نباید بیشتر از ۱۰۰ کاراکتر باشد.';
    return;
  }
  actionBusy.value = 'shipped';
  try {
    const result = await store.updateShipping(d.id, { mode: 'shipped', trackingCode: code, csrfToken: d.shippingCsrf });
    details.value = result.details;
    pageAlerts.value = result.details.flashes;
    if (result.ok) {
      trackingCode.value = result.details.trackingCode ?? code;
      store.notify({
        title: `ارسال سفارش #${d.id} ثبت شد`,
        description: 'کد رهگیری ثبت و وضعیت سفارش به «ارسال‌شده» تغییر کرد.',
        variant: 'success',
      });
    } else {
      actionError.value = result.message;
      store.notify({ title: 'ثبت ارسال ناموفق بود', description: result.message, variant: 'error' });
    }
  } catch (error) {
    if (error instanceof AdminError && error.kind === 'auth') return;
    actionError.value = error instanceof AdminError ? error.message : 'خطای غیرمنتظره‌ای رخ داد.';
    store.notify({ title: 'ثبت ارسال ناموفق بود', description: actionError.value, variant: 'error' });
  } finally {
    actionBusy.value = null;
  }
}

function refresh() {
  load();
}
</script>

<template>
  <div class="min-w-0 space-y-5 overflow-x-clip">
    <!-- ============================== top bar ============================== -->
    <section class="flex flex-wrap items-center justify-between gap-3">
      <div class="flex items-center gap-3">
        <NuxtLink
          to="/panel/orders"
          class="grid h-11 w-11 place-items-center rounded-2xl bg-white text-ink-700 shadow-card ring-1 ring-ink-900/[.06] transition hover:text-brand-600 active:scale-95"
          aria-label="بازگشت به سفارش‌ها"
        >
          <ArrowRight :size="19" />
        </NuxtLink>
        <div>
          <p class="text-[10.5px] font-semibold text-ink-400">
            <NuxtLink to="/panel/orders" class="transition hover:text-brand-600">سفارش‌ها</NuxtLink>
            <span class="mx-1">/</span>
            جزئیات سفارش
          </p>
          <h2 class="mt-0.5 flex items-center gap-2.5 text-[21px] font-extrabold text-ink-900">
            سفارش
            <span class="adm-code text-[19px] font-extrabold text-brand-600">#{{ orderId }}</span>
          </h2>
        </div>
      </div>
      <button type="button" class="adm-btn adm-btn-ghost w-full sm:w-auto" :disabled="loading" @click="refresh">
        <RefreshCw :size="15" :class="loading ? 'animate-spin' : ''" />
        بارگذاری مجدد
      </button>
    </section>

    <!-- ============================== loading ============================== -->
    <section v-if="loading" class="grid min-w-0 gap-5 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
      <div class="min-w-0 space-y-5">
        <div class="adm-card space-y-4 p-6">
          <div class="adm-skeleton h-6 w-40"></div>
          <div class="adm-skeleton h-16 w-full rounded-2xl"></div>
          <div class="adm-skeleton h-16 w-full rounded-2xl"></div>
          <div class="adm-skeleton h-16 w-full rounded-2xl"></div>
        </div>
      </div>
      <div class="adm-card min-w-0 space-y-4 p-6">
        <div class="adm-skeleton h-8 w-32"></div>
        <div class="adm-skeleton h-5 w-full"></div>
        <div class="adm-skeleton h-5 w-2/3"></div>
        <div class="adm-skeleton h-11 w-full rounded-2xl"></div>
      </div>
    </section>

    <!-- ============================== error ============================== -->
    <section v-else-if="notFound || loadError" class="adm-card flex flex-col items-center px-5 py-16 text-center">
      <span class="grid h-16 w-16 place-items-center rounded-[22px] bg-berry-100 text-berry-600">
        <CircleAlert :size="28" />
      </span>
      <h3 class="mt-4 text-[16px] font-extrabold text-ink-900">
        {{ notFound ? 'سفارش مورد نظر پیدا نشد' : 'دریافت جزئیات سفارش ناموفق بود' }}
      </h3>
      <p class="mt-1.5 max-w-md text-[12px] leading-6 text-ink-500">
        {{ notFound ? 'ممکن است شناسهٔ سفارش اشتباه باشد یا این سفارش حذف شده باشد.' : loadError }}
      </p>
      <div class="mt-5 flex items-center gap-2">
        <NuxtLink to="/panel/orders" class="adm-btn adm-btn-primary">
          <ArrowRight :size="15" />
          بازگشت به سفارش‌ها
        </NuxtLink>
        <button v-if="!notFound" type="button" class="adm-btn adm-btn-ghost" @click="refresh">تلاش دوباره</button>
      </div>
    </section>

    <!-- ============================== content ============================== -->
    <template v-else-if="details">
      <!-- status hero -->
      <section class="adm-card-dark relative overflow-hidden p-5 sm:p-6">
        <div class="pointer-events-none absolute inset-0" aria-hidden="true">
          <div class="adm-grid-lines absolute inset-0 opacity-50"></div>
          <div class="adm-grain absolute inset-0"></div>
          <div class="adm-blob absolute -left-16 -top-20 h-60 w-60 rounded-full bg-brand-500/30 blur-[80px]"></div>
          <div class="adm-blob absolute -bottom-24 right-10 h-60 w-60 rounded-full bg-saffron-400/20 blur-[90px]" style="animation-delay: -8s"></div>
        </div>
        <div class="relative z-10 flex flex-wrap items-center justify-between gap-4">
          <div class="flex flex-wrap items-center gap-3">
            <span class="grid h-12 w-12 place-items-center rounded-2xl bg-white/10 text-saffron-300 backdrop-blur">
              <ReceiptText :size="22" />
            </span>
            <div>
              <p class="text-[11px] font-semibold text-cream-100/50">وضعیت فعلی سفارش</p>
              <div class="mt-1.5 flex flex-wrap items-center gap-2">
                <StatusBadge kind="order" :value="details.status" />
                <StatusBadge kind="shipping" :value="details.shippingStatus" />
                <span v-if="details.trackingCode" class="adm-badge adm-badge-dark">
                  کد رهگیری: <span class="adm-code">{{ details.trackingCode }}</span>
                </span>
              </div>
            </div>
          </div>
          <div class="text-left">
            <p class="text-[11px] font-semibold text-cream-100/50">مبلغ نهایی سفارش</p>
            <p class="mt-1 text-[22px] font-extrabold tabular-nums text-cream-50">
              {{ details.total !== null ? toman(details.total) : '—' }}
            </p>
          </div>
        </div>
      </section>

      <!-- alerts -->
      <div
        v-if="details.shippingNotice && details.shippingNotice.type !== 'success'"
        class="flex items-start gap-3 rounded-[22px] border border-saffron-300/70 bg-saffron-50 p-4 text-[12.5px] font-semibold leading-6 text-[#7a5200]"
        role="status"
      >
        <AlertCircle :size="18" class="mt-0.5 shrink-0" />
        <span class="flex-1">{{ details.shippingNotice.text }}</span>
      </div>
      <div
        v-for="(alert, index) in pageAlerts.filter((a) => a.type === 'success' || a.type === 'info')"
        :key="`flash-${index}`"
        class="flex items-start gap-3 rounded-[22px] border border-leaf-200 bg-leaf-50 p-4 text-[12.5px] font-semibold leading-6 text-leaf-700"
      >
        <CheckCircle2 :size="18" class="mt-0.5 shrink-0" />
        <span class="flex-1">{{ alert.text }}</span>
      </div>
      <div
        v-if="actionError"
        class="flex items-start gap-3 rounded-[22px] border border-berry-200 bg-berry-50 p-4 text-[12.5px] font-semibold leading-6 text-berry-700"
        role="alert"
      >
        <CircleAlert :size="18" class="mt-0.5 shrink-0" />
        <span class="flex-1">{{ actionError }}</span>
      </div>

      <div class="grid min-w-0 items-start gap-5 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        <!-- ============================ main column ============================ -->
        <div class="min-w-0 space-y-5">
          <!-- items -->
          <section class="adm-card min-w-0 overflow-hidden">
            <header class="flex items-center gap-2.5 px-5 pb-4 pt-5 sm:px-6">
              <span class="grid h-9 w-9 place-items-center rounded-xl bg-brand-50 text-brand-600">
                <Box :size="17" />
              </span>
              <div>
                <h3 class="text-[14.5px] font-extrabold text-ink-900">اقلام سفارش</h3>
                <p class="mt-0.5 text-[11px] text-ink-500">{{ faNumber(details.items.length) }} قلم کالا در این سفارش</p>
              </div>
            </header>

            <div class="adm-table-wrap mx-4 mb-4 hidden sm:mx-5 lg:block">
              <table class="adm-table">
                <thead>
                  <tr>
                    <th>محصول</th>
                    <th>تعداد</th>
                    <th>قیمت پایه واحد</th>
                    <th>تخفیف</th>
                    <th>قیمت واحد</th>
                    <th>جمع ردیف</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(item, index) in details.items" :key="`${item.productId ?? 'x'}-${index}`">
                    <td class="min-w-[170px]">
                      <p class="font-bold text-ink-900">{{ item.productName }}</p>
                      <p v-if="item.flavor" class="mt-0.5 text-[11px] font-bold text-brand-600">طعم: {{ item.flavor }}</p>
                      <p v-if="item.productId" class="adm-code mt-0.5 text-[10.5px] text-ink-400">#{{ item.productId }}</p>
                    </td>
                    <td>
                      <span class="rounded-full bg-cream-100 px-2.5 py-1 text-[11px] font-extrabold tabular-nums text-ink-700">
                        {{ faNumber(item.quantity) }} عدد
                      </span>
                    </td>
                    <td class="tabular-nums text-ink-500">
                      {{ item.baseUnitPrice !== null ? toman(item.baseUnitPrice) : '—' }}
                    </td>
                    <td>
                      <span v-if="item.discountPercent > 0" class="adm-badge adm-badge-brand">
                        {{ faNumber(item.discountPercent) }}٪
                      </span>
                      <span v-else class="text-[11px] text-ink-300">—</span>
                    </td>
                    <td class="font-bold tabular-nums text-ink-800">
                      {{ item.unitPrice !== null ? toman(item.unitPrice) : '—' }}
                    </td>
                    <td class="font-extrabold tabular-nums text-ink-900">
                      {{ item.lineTotal !== null ? toman(item.lineTotal) : '—' }}
                    </td>
                  </tr>
                  <tr v-if="details.items.length === 0">
                    <td colspan="6" class="!py-8 text-center text-[12px] font-semibold text-ink-400">
                      قلمی برای این سفارش ثبت نشده است.
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <!-- mobile / tablet item cards -->
            <div class="space-y-3 px-4 pb-4 sm:px-5 lg:hidden">
              <article
                v-for="(item, index) in details.items"
                :key="`m-${item.productId ?? 'x'}-${index}`"
                class="min-w-0 rounded-2xl border border-ink-900/[.07] bg-cream-50/60 p-3.5"
              >
                <div class="flex items-start justify-between gap-3">
                  <div class="min-w-0 flex-1">
                    <p class="break-words text-[13px] font-extrabold leading-6 text-ink-900">{{ item.productName }}</p>
                    <div class="mt-1 flex flex-wrap items-center gap-1.5">
                      <span
                        v-if="item.flavor"
                        class="inline-flex items-center rounded-full bg-brand-50 px-2 py-0.5 text-[10.5px] font-bold text-brand-700"
                      >
                        طعم: {{ item.flavor }}
                      </span>
                      <span v-if="item.productId" class="adm-code text-[10px] text-ink-400">#{{ item.productId }}</span>
                    </div>
                  </div>
                  <span class="shrink-0 rounded-full bg-cream-200/80 px-2.5 py-1 text-[11px] font-extrabold tabular-nums text-ink-700">
                    {{ faNumber(item.quantity) }} عدد
                  </span>
                </div>
                <dl class="mt-3 grid grid-cols-2 gap-2 text-[11px]">
                  <div class="min-w-0 rounded-xl bg-white px-3 py-2">
                    <dt class="text-ink-400">قیمت واحد</dt>
                    <dd class="mt-0.5 break-words font-extrabold tabular-nums text-ink-800">
                      {{ item.unitPrice !== null ? toman(item.unitPrice) : '—' }}
                    </dd>
                  </div>
                  <div class="min-w-0 rounded-xl bg-white px-3 py-2">
                    <dt class="text-ink-400">جمع ردیف</dt>
                    <dd class="mt-0.5 break-words font-extrabold tabular-nums text-ink-900">
                      {{ item.lineTotal !== null ? toman(item.lineTotal) : '—' }}
                    </dd>
                  </div>
                  <div v-if="item.discountPercent > 0" class="min-w-0 rounded-xl bg-brand-50/60 px-3 py-2">
                    <dt class="text-ink-400">قیمت پایه / تخفیف</dt>
                    <dd class="mt-0.5 break-words font-bold tabular-nums text-ink-700">
                      {{ item.baseUnitPrice !== null ? toman(item.baseUnitPrice) : '—' }}
                      <span class="adm-badge adm-badge-brand ms-1">{{ faNumber(item.discountPercent) }}٪</span>
                    </dd>
                  </div>
                </dl>
              </article>
              <p v-if="details.items.length === 0" class="py-6 text-center text-[12px] font-semibold text-ink-400">
                قلمی برای این سفارش ثبت نشده است.
              </p>
            </div>
          </section>

          <!-- payments -->
          <section class="adm-card overflow-hidden">
            <header class="flex items-center gap-2.5 px-5 pb-4 pt-5 sm:px-6">
              <span class="grid h-9 w-9 place-items-center rounded-xl bg-saffron-100 text-[#a36a00]">
                <CreditCard :size="17" />
              </span>
              <div>
                <h3 class="text-[14.5px] font-extrabold text-ink-900">تراکنش‌های پرداخت</h3>
                <p class="mt-0.5 text-[11px] text-ink-500">سابقهٔ پرداخت‌های زرین‌پال برای این سفارش</p>
              </div>
            </header>

            <div class="adm-table-wrap mx-4 mb-4 hidden sm:mx-5 lg:block">
              <table class="adm-table">
                <thead>
                  <tr>
                    <th>شناسه</th>
                    <th>وضعیت</th>
                    <th>مبلغ</th>
                    <th>محیط</th>
                    <th>Authority</th>
                    <th>Ref ID</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="payment in details.payments" :key="payment.id">
                    <td><span class="adm-code font-bold text-ink-900">#{{ payment.id }}</span></td>
                    <td><StatusBadge kind="payment" :value="payment.status" /></td>
                    <td class="font-extrabold tabular-nums text-ink-900">{{ toman(Math.round(payment.amountRial / 10)) }}</td>
                    <td><StatusBadge kind="env" :value="payment.environment" /></td>
                    <td>
                      <span v-if="payment.authority" class="adm-code max-w-[150px] truncate rounded-lg bg-cream-100 px-2 py-1 text-[10.5px] text-ink-600">
                        {{ payment.authority }}
                      </span>
                      <span v-else class="text-[11px] text-ink-300">—</span>
                    </td>
                    <td>
                      <span v-if="payment.refId" class="adm-code rounded-lg bg-leaf-50 px-2 py-1 font-bold text-leaf-700">
                        {{ payment.refId }}
                      </span>
                      <span v-else class="text-[11px] text-ink-300">—</span>
                    </td>
                  </tr>
                  <tr v-if="details.payments.length === 0">
                    <td colspan="6" class="!py-8 text-center text-[12px] font-semibold text-ink-400">
                      تراکنشی برای این سفارش ثبت نشده است.
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <!-- mobile / tablet payment cards -->
            <div class="space-y-3 px-4 pb-4 sm:px-5 lg:hidden">
              <article
                v-for="payment in details.payments"
                :key="`m-pay-${payment.id}`"
                class="min-w-0 rounded-2xl border border-ink-900/[.07] bg-cream-50/60 p-3.5"
              >
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <span class="adm-code text-[12px] font-extrabold text-ink-900">#{{ payment.id }}</span>
                  <div class="flex flex-wrap items-center gap-1.5">
                    <StatusBadge kind="payment" :value="payment.status" />
                    <StatusBadge kind="env" :value="payment.environment" />
                  </div>
                </div>
                <dl class="mt-3 grid grid-cols-2 gap-2 text-[11px]">
                  <div class="min-w-0 rounded-xl bg-white px-3 py-2">
                    <dt class="text-ink-400">مبلغ</dt>
                    <dd class="mt-0.5 break-words font-extrabold tabular-nums text-ink-900">
                      {{ toman(Math.round(payment.amountRial / 10)) }}
                    </dd>
                  </div>
                  <div class="min-w-0 rounded-xl bg-white px-3 py-2">
                    <dt class="text-ink-400">Ref ID</dt>
                    <dd class="mt-0.5 min-w-0 break-all">
                      <span
                        v-if="payment.refId"
                        class="adm-code inline-block max-w-full truncate rounded-lg bg-leaf-50 px-2 py-1 font-bold text-leaf-700"
                      >
                        {{ payment.refId }}
                      </span>
                      <span v-else class="text-ink-300">—</span>
                    </dd>
                  </div>
                  <div v-if="payment.authority" class="col-span-2 min-w-0 rounded-xl bg-white px-3 py-2">
                    <dt class="text-ink-400">Authority</dt>
                    <dd class="mt-1 min-w-0">
                      <span class="adm-code inline-block max-w-full truncate rounded-lg bg-cream-100 px-2 py-1 text-[10.5px] text-ink-600">
                        {{ payment.authority }}
                      </span>
                    </dd>
                  </div>
                </dl>
              </article>
              <p v-if="details.payments.length === 0" class="py-6 text-center text-[12px] font-semibold text-ink-400">
                تراکنشی برای این سفارش ثبت نشده است.
              </p>
            </div>
          </section>

          <!-- shipping timeline -->
          <section class="adm-card p-5 sm:p-6">
            <header class="flex items-center gap-2.5">
              <span class="grid h-9 w-9 place-items-center rounded-xl bg-leaf-100/70 text-leaf-700">
                <Truck :size="17" />
              </span>
              <div>
                <h3 class="text-[14.5px] font-extrabold text-ink-900">روند ارسال</h3>
                <p class="mt-0.5 text-[11px] text-ink-500">مراحل پردازش و ارسال سفارش</p>
              </div>
            </header>

            <ol class="mt-6 grid gap-3 sm:grid-cols-4">
              <li class="relative rounded-2xl border border-ink-900/[.06] bg-cream-50/60 p-3.5">
                <span class="grid h-8 w-8 place-items-center rounded-xl bg-leaf-500 text-white shadow-[0_10px_18px_-8px_rgba(47,143,91,.8)]">
                  <Wallet :size="15" />
                </span>
                <p class="mt-2.5 text-[12px] font-extrabold text-ink-900">ثبت سفارش</p>
                <p class="mt-0.5 text-[10.5px] leading-5 text-ink-500">سفارش در سیستم ثبت شده است.</p>
              </li>
              <li class="relative rounded-2xl border border-ink-900/[.06] bg-cream-50/60 p-3.5">
                <span
                  class="grid h-8 w-8 place-items-center rounded-xl"
                  :class="paid ? 'bg-leaf-500 text-white shadow-[0_10px_18px_-8px_rgba(47,143,91,.8)]' : 'bg-cream-200 text-ink-400'"
                >
                  <ShieldCheck :size="15" />
                </span>
                <p class="mt-2.5 text-[12px] font-extrabold text-ink-900">پرداخت</p>
                <p class="mt-0.5 text-[10.5px] leading-5 text-ink-500">
                  {{ paid ? 'پرداخت با موفقیت تأیید شده است.' : 'در انتظار پرداخت مشتری.' }}
                </p>
              </li>
              <li class="relative rounded-2xl border border-ink-900/[.06] bg-cream-50/60 p-3.5">
                <span
                  class="grid h-8 w-8 place-items-center rounded-xl"
                  :class="
                    details.shippingStatus === 'processing' || details.shippingStatus === 'shipped'
                      ? 'bg-sky-500 text-white shadow-[0_10px_18px_-8px_rgba(56,132,255,.8)]'
                      : 'bg-cream-200 text-ink-400'
                  "
                >
                  <PackageCheck :size="15" />
                </span>
                <p class="mt-2.5 text-[12px] font-extrabold text-ink-900">تأیید سفارش</p>
                <p class="mt-0.5 text-[10.5px] leading-5 text-ink-500">
                  {{
                    details.shippingStatus === 'processing'
                      ? 'سفارش تایید شد منتظر تحویل باشید.'
                      : details.shippingStatus === 'shipped'
                        ? 'تأیید و آماده‌سازی تکمیل شده است.'
                        : 'در انتظار تایید فروشگاه.'
                  }}
                </p>
              </li>
              <li class="relative rounded-2xl border border-ink-900/[.06] bg-cream-50/60 p-3.5">
                <span
                  class="grid h-8 w-8 place-items-center rounded-xl"
                  :class="
                    details.shippingStatus === 'shipped'
                      ? 'bg-brand-500 text-white shadow-[0_10px_18px_-8px_rgba(242,91,42,.8)]'
                      : 'bg-cream-200 text-ink-400'
                  "
                >
                  <Truck :size="15" />
                </span>
                <p class="mt-2.5 text-[12px] font-extrabold text-ink-900">ارسال</p>
                <p class="mt-0.5 text-[10.5px] leading-5 text-ink-500">
                  {{
                    details.shippingStatus === 'shipped'
                      ? `ارسال‌شده در ${formatJalali(details.shippedAt, true)}`
                      : 'در انتظار تحویل به پست.'
                  }}
                </p>
              </li>
            </ol>
          </section>
        </div>

        <!-- ============================ side column ============================ -->
        <aside class="min-w-0 space-y-5">
          <!-- shipping actions -->
          <section class="adm-card min-w-0 p-5 sm:p-6">
            <header class="flex items-center gap-2.5">
              <span class="grid h-9 w-9 place-items-center rounded-xl bg-brand-50 text-brand-600">
                <Truck :size="17" />
              </span>
              <div>
                <h3 class="text-[14.5px] font-extrabold text-ink-900">تأیید و ارسال سفارش</h3>
                <p class="mt-0.5 text-[11px] text-ink-500">سفارش را تایید کن و سپس کد رهگیری را ثبت کن.</p>
              </div>
            </header>

            <div class="mt-5">
              <!-- can start processing -->
              <template v-if="canStartProcessing">
                <div class="rounded-2xl border border-sky-200 bg-sky-50 p-3.5 text-[11.5px] leading-6 text-sky-800">
                  <p class="flex items-center gap-2 font-extrabold">
                    <Clock :size="14" />
                    سفارش در انتظار برای تایید است
                  </p>
                  <p class="mt-1 text-sky-700/80">
                    با زدن دکمهٔ زیر، سفارش تایید می‌شود و وضعیت برای مشتری به «سفارش تایید شد منتظر تحویل باشید» تغییر می‌کند.
                  </p>
                </div>
                <button
                  type="button"
                  class="adm-btn adm-btn-confirm adm-btn-lg mt-3 w-full"
                  :disabled="actionBusy !== null"
                  :aria-busy="actionBusy === 'processing'"
                  @click="confirmOrder"
                >
                  <LoaderCircle v-if="actionBusy === 'processing'" :size="20" class="animate-spin" />
                  <PackageCheck v-else :size="20" />
                  {{ actionBusy === 'processing' ? 'در حال تأیید…' : 'تأیید سفارش' }}
                </button>
              </template>

              <!-- can ship -->
              <template v-else-if="canShip">
                <div class="rounded-2xl border border-brand-200 bg-brand-50/70 p-3.5 text-[11.5px] leading-6 text-[#8a3415]">
                  <p class="flex items-center gap-2 font-extrabold">
                    <Truck :size="14" />
                    سفارش تایید شد منتظر تحویل باشید — ثبت ارسال
                  </p>
                  <p class="mt-1 text-[#8a3415]/80">پس از تحویل مرسوله به پست یا پیک، کد رهگیری را وارد کن تا سفارش «ارسال‌شده» شود.</p>
                </div>

                <form class="mt-3 space-y-3" novalidate @submit.prevent="shipOrder">
                  <div>
                    <label class="adm-label" for="tracking-code">کد رهگیری مرسوله</label>
                    <input
                      id="tracking-code"
                      v-model="trackingCode"
                      type="text"
                      class="adm-input"
                      :class="{ 'is-invalid': !!actionError && canShip }"
                      placeholder="مثلاً: 12345678901234567890"
                      dir="ltr"
                      maxlength="100"
                      :disabled="actionBusy !== null"
                    />
                    <p class="adm-hint">حداکثر ۱۰۰ کاراکتر؛ کد رهگیری فقط در پنل مدیریت نمایش داده می‌شود.</p>
                  </div>
                  <button type="submit" class="adm-btn adm-btn-success adm-btn-lg w-full" :disabled="actionBusy !== null">
                    <LoaderCircle v-if="actionBusy === 'shipped'" :size="18" class="animate-spin" />
                    <CheckCircle2 v-else :size="17" />
                    {{ actionBusy === 'shipped' ? 'در حال ثبت ارسال…' : 'ثبت ارسال سفارش' }}
                  </button>
                </form>
              </template>

              <!-- shipped / no action -->
              <template v-else>
                <div
                  class="rounded-2xl border p-3.5 text-[11.5px] leading-6"
                  :class="
                    details.shippingStatus === 'shipped'
                      ? 'border-leaf-200 bg-leaf-50 text-leaf-700'
                      : 'border-ink-900/[.08] bg-cream-50 text-ink-600'
                  "
                >
                  <p class="flex items-center gap-2 font-extrabold">
                    <CheckCircle2 v-if="details.shippingStatus === 'shipped'" :size="14" />
                    <Clock v-else :size="14" />
                    {{
                      details.shippingStatus === 'shipped'
                        ? 'این سفارش ارسال شده است'
                        : paid
                          ? 'امکان تغییر وضعیت ارسال وجود ندارد'
                          : 'این سفارش هنوز پرداخت نشده است'
                    }}
                  </p>
                  <p class="mt-1.5 leading-6 opacity-80">
                    {{
                      details.shippingStatus === 'shipped'
                        ? `کد رهگیری: ${details.trackingCode || '—'} • زمان ارسال: ${formatJalali(details.shippedAt, true)}`
                        : paid
                          ? 'وضعیت فعلی سفارش اجازهٔ عملیات ارسال را نمی‌دهد.'
                          : 'پس از تأیید پرداخت مشتری، امکان تأیید سفارش و ثبت ارسال فعال می‌شود.'
                    }}
                  </p>
                </div>
                <div v-if="details.shippingStatus === 'shipped' && details.trackingCode" class="mt-3 flex items-center justify-between gap-2 rounded-2xl bg-cream-50 px-3.5 py-3">
                  <span class="text-[11px] font-semibold text-ink-500">کد رهگیری ثبت‌شده</span>
                  <span class="adm-code rounded-lg bg-white px-2.5 py-1 text-[12px] font-extrabold text-ink-900 shadow-sm">
                    {{ details.trackingCode }}
                  </span>
                </div>
              </template>
            </div>
          </section>

          <!-- recipient -->
          <section class="adm-card min-w-0 p-5 sm:p-6">
            <header class="flex items-center gap-2.5">
              <span class="grid h-9 w-9 place-items-center rounded-xl bg-cream-100 text-ink-700">
                <User :size="17" />
              </span>
              <div>
                <h3 class="text-[14.5px] font-extrabold text-ink-900">اطلاعات گیرنده</h3>
                <p class="mt-0.5 text-[11px] text-ink-500">مشخصات تحویل‌گیرندهٔ سفارش</p>
              </div>
            </header>

            <dl class="mt-5 space-y-3.5">
              <div class="flex items-start gap-3">
                <span class="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-cream-100 text-ink-500"><User :size="14" /></span>
                <div class="min-w-0">
                  <dt class="text-[10.5px] font-semibold text-ink-400">نام گیرنده</dt>
                  <dd class="mt-0.5 text-[12.5px] font-extrabold text-ink-900">{{ details.recipientName || '—' }}</dd>
                </div>
              </div>
              <div class="flex items-start gap-3">
                <span class="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-cream-100 text-ink-500"><Phone :size="14" /></span>
                <div class="min-w-0">
                  <dt class="text-[10.5px] font-semibold text-ink-400">شماره تماس</dt>
                  <dd class="adm-code mt-0.5 text-[12.5px] font-extrabold text-ink-900" dir="ltr">{{ details.recipientPhone || '—' }}</dd>
                </div>
              </div>
              <div class="flex items-start gap-3">
                <span class="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-cream-100 text-ink-500"><MapPin :size="14" /></span>
                <div class="min-w-0">
                  <dt class="text-[10.5px] font-semibold text-ink-400">نشانی تحویل</dt>
                  <dd class="mt-0.5 text-[12px] leading-6 text-ink-700">{{ details.shippingAddress || '—' }}</dd>
                </div>
              </div>
              <div v-if="details.userId" class="flex items-center justify-between gap-2 rounded-2xl bg-cream-50 px-3.5 py-2.5">
                <span class="text-[11px] font-semibold text-ink-500">شناسهٔ کاربر ثبت‌کننده</span>
                <span class="adm-code rounded-lg bg-white px-2 py-1 text-[11px] font-extrabold text-ink-800 shadow-sm">#{{ details.userId }}</span>
              </div>
            </dl>
          </section>

          <!-- financial summary -->
          <section class="adm-card min-w-0 p-5 sm:p-6">
            <header class="flex items-center gap-2.5">
              <span class="grid h-9 w-9 place-items-center rounded-xl bg-leaf-100/70 text-leaf-700">
                <ReceiptText :size="17" />
              </span>
              <div>
                <h3 class="text-[14.5px] font-extrabold text-ink-900">خلاصهٔ مالی</h3>
                <p class="mt-0.5 text-[11px] text-ink-500">مبالغ به تومان محاسبه شده‌اند.</p>
              </div>
            </header>

            <dl class="mt-5 space-y-2.5">
              <div v-for="row in summaryRows" :key="row.label" class="flex items-center justify-between gap-2 text-[12px]">
                <dt class="flex items-center gap-2 font-semibold text-ink-500">
                  <component :is="row.icon" :size="14" class="text-ink-400" />
                  {{ row.label }}
                </dt>
                <dd class="font-extrabold tabular-nums" :class="row.negative ? 'text-leaf-700' : 'text-ink-800'">
                  {{ row.value === 0 && row.negative ? '—' : toman(row.value) }}
                </dd>
              </div>
              <div class="adm-divider my-1"></div>
              <div class="flex items-center justify-between gap-2 rounded-2xl bg-ink-900 px-4 py-3.5 text-cream-50">
                <dt class="text-[12px] font-bold">مبلغ نهایی</dt>
                <dd class="text-[15px] font-extrabold tabular-nums">
                  {{ details.total !== null ? toman(details.total) : '—' }}
                </dd>
              </div>
            </dl>
          </section>
        </aside>
      </div>
    </template>
  </div>
</template>
