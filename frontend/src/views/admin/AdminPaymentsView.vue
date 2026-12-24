<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import {
  ArrowLeft,
  CircleAlert,
  CreditCard,
  RefreshCw,
  Search,
  SearchX,
  ShieldCheck,
  Wallet,
  X,
} from 'lucide-vue-next';
import { useAdminStore } from '../../stores/admin';
import {
  ADMIN_NEEDS_REVIEW_STATUSES,
  type AdminPayment,
} from '../../lib/adminApi';
import StatusBadge from '../../components/admin/StatusBadge.vue';
import AdminPagination from '../../components/admin/AdminPagination.vue';
import { faNumber, formatJalali, paymentStatusLabel, toEnglishDigits, toman } from '../../lib/format';

const store = useAdminStore();

const PER_PAGE = 10;

type TabKey = 'all' | 'review' | 'paid' | 'failed' | 'canceled';

const tab = ref<TabKey>('all');
const statusFilter = ref('all');
const environmentFilter = ref('all');
const search = ref('');
const page = ref(1);

onMounted(() => {
  void store.loadPayments();
});

const needsReviewStatuses = ADMIN_NEEDS_REVIEW_STATUSES as readonly string[];

function isNeedsReview(payment: AdminPayment): boolean {
  return needsReviewStatuses.includes(payment.status);
}

const tomanAmount = (payment: AdminPayment) => Math.round(payment.amountRial / 10);

const totals = computed(() => {
  const all = store.payments;
  const paid = all.filter((p) => p.status === 'paid');
  const review = all.filter(isNeedsReview);
  const paidAmount = paid.reduce((sum, p) => sum + tomanAmount(p), 0);
  return {
    total: all.length,
    paidCount: paid.length,
    paidAmount,
    reviewCount: review.length,
    reviewAmount: review.reduce((sum, p) => sum + tomanAmount(p), 0),
    failedCount: all.filter((p) => p.status === 'failed').length,
    canceledCount: all.filter((p) => p.status === 'canceled').length,
    paidAmountRial: paid.reduce((sum, p) => sum + p.amountRial, 0),
  };
});

const statusOptions = computed(() => {
  const set = new Set<string>();
  store.payments.forEach((payment) => set.add(payment.status));
  return Array.from(set).sort((a, b) => paymentStatusLabel(a).localeCompare(paymentStatusLabel(b), 'fa'));
});

const envOptions = computed(() => {
  const set = new Set<string>();
  store.payments.forEach((payment) => set.add(payment.environment));
  return Array.from(set);
});

const tabs = computed<Array<{ key: TabKey; label: string; count: () => number }>>(() => [
  { key: 'all', label: 'همهٔ پرداخت‌ها', count: () => totals.value.total },
  { key: 'review', label: 'نیازمند بررسی', count: () => totals.value.reviewCount },
  { key: 'paid', label: 'پرداخت‌شده', count: () => totals.value.paidCount },
  { key: 'failed', label: 'ناموفق', count: () => totals.value.failedCount },
  { key: 'canceled', label: 'لغوشده', count: () => totals.value.canceledCount },
]);

const filtered = computed(() => {
  const q = toEnglishDigits(search.value.trim()).toLowerCase();
  return store.payments.filter((payment) => {
    if (tab.value === 'review' && !isNeedsReview(payment)) return false;
    if (tab.value === 'paid' && payment.status !== 'paid') return false;
    if (tab.value === 'failed' && payment.status !== 'failed') return false;
    if (tab.value === 'canceled' && payment.status !== 'canceled') return false;
    if (statusFilter.value !== 'all' && payment.status !== statusFilter.value) return false;
    if (environmentFilter.value !== 'all' && payment.environment !== environmentFilter.value) return false;
    if (q) {
      const haystack = `${payment.id} ${payment.orderId} ${payment.authority ?? ''} ${payment.refId ?? ''} ${payment.status}`.toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });
});

const pageCount = computed(() => Math.max(1, Math.ceil(filtered.value.length / PER_PAGE)));
const paged = computed(() => filtered.value.slice((page.value - 1) * PER_PAGE, page.value * PER_PAGE));

watch([search, tab, statusFilter, environmentFilter], () => {
  page.value = 1;
});

watch(pageCount, (count) => {
  if (page.value > count) page.value = count;
});

const hasFilters = computed(
  () => !!search.value.trim() || tab.value !== 'all' || statusFilter.value !== 'all' || environmentFilter.value !== 'all',
);

function resetFilters() {
  search.value = '';
  tab.value = 'all';
  statusFilter.value = 'all';
  environmentFilter.value = 'all';
}

function refresh() {
  void store.loadPayments(true);
}

function shortCode(value: string | null, head = 10, tail = 6): string {
  if (!value) return '—';
  if (value.length <= head + tail + 1) return value;
  return `${value.slice(0, head)}…${value.slice(-tail)}`;
}
</script>

<template>
  <div class="space-y-5">
    <!-- header -->
    <section class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h2 class="text-[22px] font-extrabold text-ink-900">پرداخت‌ها</h2>
        <p class="mt-1.5 text-[12.5px] text-ink-500">
          گزارش تراکنش‌های درگاه زرین‌پال؛ این بخش فقط‌خواندنی است.
        </p>
      </div>
      <button type="button" class="adm-btn adm-btn-ghost self-start sm:self-auto" :disabled="store.paymentsLoading" @click="refresh">
        <RefreshCw :size="15" :class="store.paymentsLoading ? 'animate-spin' : ''" />
        به‌روزرسانی پرداخت‌ها
      </button>
    </section>

    <!-- summary cards -->
    <section class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <article class="adm-card adm-card-hover p-5">
        <div class="flex items-center justify-between">
          <span class="adm-kpi-icon bg-gradient-to-br from-leaf-500 to-leaf-700 text-white shadow-[0_16px_28px_-14px_rgba(47,143,91,.7)]">
            <Wallet :size="21" />
          </span>
          <span class="adm-badge adm-badge-success">{{ faNumber(totals.paidCount) }} موفق</span>
        </div>
        <p class="mt-4 text-[11.5px] font-semibold text-ink-500">مجموع پرداخت‌های موفق</p>
        <p class="mt-1.5 text-[21px] font-extrabold tracking-tight text-ink-900 tabular-nums">{{ toman(totals.paidAmount) }}</p>
        <p class="mt-1.5 text-[10.5px] text-ink-400">
          معادل {{ faNumber(totals.paidAmountRial) }} ریال در تراکنش‌های تأییدشده
        </p>
      </article>

      <article class="adm-card adm-card-hover p-5">
        <div class="flex items-center justify-between">
          <span class="adm-kpi-icon bg-gradient-to-br from-saffron-400 to-brand-500 text-white shadow-[0_16px_28px_-14px_rgba(242,91,42,.7)]">
            <CircleAlert :size="21" />
          </span>
          <span
            class="adm-badge"
            :class="totals.reviewCount > 0 ? 'adm-badge-warning' : 'adm-badge-neutral'"
          >
            {{ totals.reviewCount > 0 ? 'نیازمند پیگیری' : 'بدون مورد' }}
          </span>
        </div>
        <p class="mt-4 text-[11.5px] font-semibold text-ink-500">تراکنش‌های نیازمند بررسی</p>
        <p class="mt-1.5 text-[21px] font-extrabold tracking-tight tabular-nums" :class="totals.reviewCount > 0 ? 'text-[#a36a00]' : 'text-ink-900'">
          {{ faNumber(totals.reviewCount) }}
        </p>
        <p class="mt-1.5 text-[10.5px] text-ink-400">
          {{ totals.reviewCount > 0 ? `مجموع مبالغ در انتظار: ${toman(totals.reviewAmount)}` : 'همهٔ تراکنش‌ها وضعیت نهایی دارند.' }}
        </p>
      </article>

      <article class="adm-card adm-card-hover p-5">
        <div class="flex items-center justify-between">
          <span class="adm-kpi-icon bg-gradient-to-br from-ink-700 to-ink-950 text-saffron-300 shadow-[0_16px_28px_-14px_rgba(23,17,13,.6)]">
            <CreditCard :size="21" />
          </span>
          <span class="adm-badge adm-badge-neutral">{{ faNumber(store.payments.length) }} تراکنش</span>
        </div>
        <p class="mt-4 text-[11.5px] font-semibold text-ink-500">کل تراکنش‌ها</p>
        <p class="mt-1.5 text-[21px] font-extrabold tracking-tight text-ink-900 tabular-nums">{{ faNumber(totals.total) }}</p>
        <p class="mt-1.5 flex items-center gap-1.5 text-[10.5px] text-ink-400">
          <ShieldCheck :size="12" class="text-leaf-500" />
          داده‌ها مستقیماً از پنل مدیریت سرور خوانده می‌شوند.
        </p>
      </article>

      <article class="adm-card adm-card-hover p-5">
        <div class="flex items-center justify-between">
          <span class="adm-kpi-icon bg-gradient-to-br from-berry-400 to-berry-600 text-white shadow-[0_16px_28px_-14px_rgba(226,61,90,.65)]">
            <X :size="21" />
          </span>
          <span class="adm-badge" :class="totals.failedCount > 0 ? 'adm-badge-danger' : 'adm-badge-neutral'">
            {{ faNumber(totals.failedCount) }} ناموفق
          </span>
        </div>
        <p class="mt-4 text-[11.5px] font-semibold text-ink-500">تراکنش‌های ناموفق / لغوشده</p>
        <p class="mt-1.5 text-[21px] font-extrabold tracking-tight text-ink-900 tabular-nums">
          {{ faNumber(totals.failedCount + totals.canceledCount) }}
        </p>
        <p class="mt-1.5 text-[10.5px] text-ink-400">
          {{ faNumber(totals.canceledCount) }} لغوشده توسط کاربر • {{ faNumber(totals.failedCount) }} ناموفق
        </p>
      </article>
    </section>

    <!-- error -->
    <div
      v-if="store.paymentsError"
      class="flex flex-wrap items-center gap-3 rounded-[22px] border border-berry-200 bg-berry-50 p-4 text-[12.5px] font-semibold text-berry-700"
      role="alert"
    >
      <CircleAlert :size="18" class="shrink-0" />
      <span class="flex-1">{{ store.paymentsError }}</span>
      <button type="button" class="adm-btn adm-btn-ghost adm-btn-sm" @click="refresh">تلاش دوباره</button>
    </div>

    <!-- review banner -->
    <section
      v-if="totals.reviewCount > 0"
      class="flex flex-wrap items-center gap-3 rounded-[24px] border border-saffron-300/60 bg-gradient-to-l from-saffron-100/80 via-cream-50 to-white p-4"
    >
      <span class="relative grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-white text-saffron-600 shadow-card">
        <CircleAlert :size="20" />
        <span class="absolute -right-0.5 -top-0.5 flex h-3 w-3">
          <span class="adm-ping text-saffron-400"></span>
          <span class="relative inline-block h-3 w-3 rounded-full bg-saffron-400 ring-2 ring-white"></span>
        </span>
      </span>
      <p class="min-w-0 flex-1 text-[12px] leading-6 text-ink-600">
        <b class="block text-[13px] font-extrabold text-ink-900">
          {{ faNumber(totals.reviewCount) }} تراکنش هنوز وضعیت نهایی ندارند
        </b>
        وضعیت‌های «ایجادشده»، «در حال تأیید»، «در انتظار تأیید مجدد» و «نامشخص» نیاز به بررسی دارند؛ سفارش‌های مربوطه را در بخش سفارش‌ها پیگیری کن.
      </p>
      <button type="button" class="adm-btn adm-btn-ghost adm-btn-sm" @click="tab = 'review'; statusFilter = 'all'; environmentFilter = 'all'">
        نمایش تراکنش‌های نیازمند بررسی
        <ArrowLeft :size="14" />
      </button>
    </section>

    <!-- filters -->
    <section class="adm-card p-4 sm:p-5">
      <div class="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div class="adm-input-icon flex-1">
          <Search :size="16" />
          <input
            v-model="search"
            type="search"
            class="adm-input"
            placeholder="جستجو با شناسهٔ پرداخت، شمارهٔ سفارش، Authority یا Ref ID…"
            aria-label="جستجوی پرداخت‌ها"
          />
        </div>

        <div class="flex flex-wrap items-center gap-2.5">
          <div class="adm-input-icon min-w-[160px]">
            <CreditCard :size="15" />
            <select v-model="statusFilter" class="adm-select" aria-label="فیلتر وضعیت پرداخت">
              <option value="all">همهٔ وضعیت‌ها</option>
              <option v-for="status in statusOptions" :key="status" :value="status">
                {{ paymentStatusLabel(status) }}
              </option>
            </select>
          </div>

          <div class="adm-input-icon min-w-[140px]">
            <ShieldCheck :size="15" />
            <select v-model="environmentFilter" class="adm-select" aria-label="فیلتر محیط پرداخت">
              <option value="all">همهٔ محیط‌ها</option>
              <option v-for="env in envOptions" :key="env" :value="env">
                {{ env === 'sandbox' ? 'آزمایشی (Sandbox)' : env === 'live' ? 'عملیاتی (Live)' : env }}
              </option>
            </select>
          </div>
        </div>
      </div>

      <div class="mt-4 flex flex-wrap items-center gap-2">
        <button
          v-for="item in tabs"
          :key="item.key"
          type="button"
          class="adm-chip"
          :class="{ 'is-active': tab === item.key }"
          @click="tab = item.key"
        >
          {{ item.label }}
          <span class="adm-chip-count">{{ faNumber(item.count()) }}</span>
        </button>

        <button
          v-if="hasFilters"
          type="button"
          class="ms-auto inline-flex items-center gap-1.5 text-[11.5px] font-bold text-brand-600 transition hover:text-brand-700"
          @click="resetFilters"
        >
          <X :size="14" />
          پاک کردن فیلترها
        </button>
      </div>
    </section>

    <!-- table -->
    <section class="adm-card overflow-hidden">
      <div v-if="store.paymentsLoading && !store.paymentsLoaded" class="space-y-3 p-5">
        <div v-for="n in 6" :key="n" class="adm-skeleton h-[58px] w-full rounded-2xl"></div>
      </div>

      <div v-else-if="store.paymentsLoaded && filtered.length === 0" class="flex flex-col items-center px-5 py-14 text-center">
        <span class="grid h-16 w-16 place-items-center rounded-[22px] bg-cream-100 text-ink-400">
          <SearchX v-if="hasFilters" :size="28" />
          <CreditCard v-else :size="28" />
        </span>
        <h3 class="mt-4 text-[15px] font-extrabold text-ink-900">
          {{ hasFilters ? 'پرداختی با این فیلترها پیدا نشد' : 'هنوز تراکنشی ثبت نشده است' }}
        </h3>
        <p class="mt-1.5 max-w-sm text-[12px] leading-6 text-ink-500">
          {{
            hasFilters
              ? 'فیلترها یا عبارت جستجو را تغییر بده تا تراکنش‌های بیشتری نمایش داده شوند.'
              : 'به‌محض پرداخت اولین سفارش از طریق درگاه زرین‌پال، تراکنش آن اینجا نمایش داده می‌شود.'
          }}
        </p>
        <button v-if="hasFilters" type="button" class="adm-btn adm-btn-ghost mt-5" @click="resetFilters">
          <X :size="15" />
          پاک کردن فیلترها
        </button>
      </div>

      <template v-else>
        <div class="adm-table-wrap m-4 sm:m-5">
          <table class="adm-table">
            <thead>
              <tr>
                <th>پرداخت</th>
                <th>سفارش</th>
                <th>مبلغ (تومان)</th>
                <th>وضعیت</th>
                <th>محیط</th>
                <th>Authority / Ref ID</th>
                <th>زمان ثبت</th>
                <th>زمان تأیید</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="payment in paged" :key="payment.id" :class="isNeedsReview(payment) ? '!bg-saffron-50/40' : ''">
                <td>
                  <span class="adm-code rounded-lg bg-cream-100 px-2 py-1 text-[12px] font-extrabold text-ink-900">
                    #{{ payment.id }}
                  </span>
                </td>
                <td>
                  <RouterLink
                    :to="`/panel/orders/${payment.orderId}`"
                    class="adm-code inline-flex items-center rounded-lg px-2 py-1 text-[12px] font-extrabold text-brand-600 transition hover:bg-brand-50"
                  >
                    #{{ payment.orderId }}
                  </RouterLink>
                </td>
                <td>
                  <p class="font-extrabold tabular-nums text-ink-900">{{ toman(tomanAmount(payment)) }}</p>
                  <p class="mt-0.5 text-[10px] tabular-nums text-ink-400">{{ faNumber(payment.amountRial) }} ریال</p>
                </td>
                <td>
                  <div class="flex flex-col items-start gap-1">
                    <StatusBadge kind="payment" :value="payment.status" />
                    <span v-if="isNeedsReview(payment)" class="text-[10px] font-bold text-[#a36a00]">نیازمند بررسی</span>
                  </div>
                </td>
                <td><StatusBadge kind="env" :value="payment.environment" /></td>
                <td class="min-w-[190px]">
                  <div class="space-y-1">
                    <p class="flex items-center gap-1.5 text-[10.5px] text-ink-500">
                      <span class="w-14 shrink-0 font-semibold text-ink-400">Authority</span>
                      <span
                        class="adm-code truncate rounded-lg bg-cream-100 px-1.5 py-0.5 font-semibold text-ink-700"
                        :title="payment.authority ?? undefined"
                        dir="ltr"
                      >
                        {{ shortCode(payment.authority) }}
                      </span>
                    </p>
                    <p class="flex items-center gap-1.5 text-[10.5px] text-ink-500">
                      <span class="w-14 shrink-0 font-semibold text-ink-400">Ref ID</span>
                      <span
                        v-if="payment.refId"
                        class="adm-code truncate rounded-lg bg-leaf-50 px-1.5 py-0.5 font-bold text-leaf-700"
                        :title="payment.refId"
                        dir="ltr"
                      >
                        {{ payment.refId }}
                      </span>
                      <span v-else class="text-ink-300">—</span>
                    </p>
                  </div>
                </td>
                <td class="whitespace-nowrap text-[11px] text-ink-600">{{ formatJalali(payment.createdAt, true) }}</td>
                <td class="whitespace-nowrap text-[11px] text-ink-600">
                  <span v-if="payment.verifiedAt" class="inline-flex items-center gap-1.5 font-semibold text-leaf-700">
                    <ShieldCheck :size="13" />
                    {{ formatJalali(payment.verifiedAt, true) }}
                  </span>
                  <span v-else class="text-ink-300">—</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <AdminPagination
          :page="page"
          :page-count="pageCount"
          :total="filtered.length"
          :per-page="PER_PAGE"
          @update:page="page = $event"
        />
      </template>
    </section>

    <p class="flex items-center justify-end gap-1.5 px-1 text-[11px] text-ink-400">
      <ShieldCheck :size="13" class="text-leaf-500" />
      مبالغ تراکنش‌ها در سرور به ریال ذخیره می‌شوند و اینجا به تومان نمایش داده شده‌اند.
    </p>
  </div>
</template>
