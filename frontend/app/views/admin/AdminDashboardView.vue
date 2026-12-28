<script setup lang="ts">
import { computed, onMounted } from 'vue';
import {
  ArrowLeft,
  ArrowUpRight,
  BadgeDollarSign,
  Boxes,
  CircleAlert,
  CircleDollarSign,
  CreditCard,
  PackageX,
  ReceiptText,
  RefreshCw,
  ShoppingBag,
  Sparkles,
  TrendingUp,
  Truck,
  Users,
  Wallet,
} from 'lucide-vue-next';
import { useAdminStore } from '../../stores/admin';
import ProductVisual from '../../components/ProductVisual.vue';
import StatusBadge from '../../components/admin/StatusBadge.vue';
import { faNumber, formatJalali, toman } from '../../lib/format';

const store = useAdminStore();

onMounted(() => {
  void store.ensureDashboard();
});

const loading = computed(
  () =>
    (!store.productsLoaded && store.productsLoading) ||
    (!store.ordersLoaded && store.ordersLoading) ||
    (!store.paymentsLoaded && store.paymentsLoading) ||
    (!store.usersLoaded && store.usersLoading),
);

const hasAnyError = computed(
  () => !!(store.productsError || store.ordersError || store.paymentsError || store.usersError),
);

const errorText = computed(
  () => store.ordersError || store.productsError || store.paymentsError || store.usersError || '',
);

const kpiCards = computed(() => {
  const k = store.kpis;
  return [
    {
      key: 'revenue',
      label: 'درآمد پرداخت‌شده',
      value: toman(k.revenue),
      hint: `${faNumber(k.paidOrdersCount)} سفارش موفق`,
      icon: Wallet,
      tone: 'from-brand-500 to-berry-500',
      soft: 'bg-brand-50 text-brand-600',
      accent: 'text-brand-600',
    },
    {
      key: 'orders',
      label: 'کل سفارش‌ها',
      value: faNumber(k.totalOrdersCount),
      hint: `${faNumber(k.pendingOrdersCount)} در انتظار پرداخت`,
      icon: ShoppingBag,
      tone: 'from-ink-800 to-ink-950',
      soft: 'bg-cream-100 text-ink-800',
      accent: 'text-ink-800',
    },
    {
      key: 'average',
      label: 'میانگین ارزش سفارش',
      value: toman(k.averageOrderValue),
      hint: `نرخ تبدیل ${faNumber(k.conversionRate)}٪`,
      icon: TrendingUp,
      tone: 'from-leaf-500 to-leaf-700',
      soft: 'bg-leaf-100/70 text-leaf-700',
      accent: 'text-leaf-700',
    },
    {
      key: 'review',
      label: 'پرداخت نیازمند بررسی',
      value: faNumber(k.needsReviewCount),
      hint: k.needsReviewCount > 0 ? 'نیازمند پیگیری دستی' : 'همه‌چیز مرتب است',
      icon: CreditCard,
      tone: 'from-saffron-400 to-brand-500',
      soft: 'bg-saffron-100 text-[#a36a00]',
      accent: k.needsReviewCount > 0 ? 'text-[#a36a00]' : 'text-leaf-700',
    },
  ];
});

const donutColors = ['#f25b2a', '#f5b01a', '#2f8f5b', '#e23d5a', '#6b34b8', '#2554a8', '#8b7b6d'];

const donutStyle = computed(() => {
  const rows = store.paymentStatusBreakdown;
  const total = rows.reduce((sum, row) => sum + row.count, 0);
  if (total === 0) return { background: 'conic-gradient(#ece3d6 0% 100%)' };
  let cursor = 0;
  const stops: string[] = [];
  rows.forEach((row, index) => {
    const start = cursor;
    cursor += (row.count / total) * 100;
    stops.push(`${donutColors[index % donutColors.length]} ${start.toFixed(2)}% ${cursor.toFixed(2)}%`);
  });
  return { background: `conic-gradient(${stops.join(', ')})` };
});

const lowStockCount = computed(() => store.lowStockProducts.length);

function refresh() {
  void store.refreshAll();
}
</script>

<template>
  <div class="space-y-6">
    <!-- ============================== hero ============================== -->
    <section class="adm-card-dark adm-rise relative overflow-hidden p-6 sm:p-8">
      <div class="pointer-events-none absolute inset-0" aria-hidden="true">
        <div class="adm-grid-lines absolute inset-0 opacity-60"></div>
        <div class="adm-grain absolute inset-0"></div>
        <div class="adm-blob absolute -left-20 -top-24 h-72 w-72 rounded-full bg-brand-500/30 blur-[90px]"></div>
        <div class="adm-blob absolute -bottom-28 right-10 h-72 w-72 rounded-full bg-saffron-400/20 blur-[100px]" style="animation-delay: -7s"></div>
        <Sparkles class="absolute left-[8%] top-8 h-5 w-5 text-saffron-300/70" />
        <Sparkles class="absolute bottom-10 left-[42%] hidden h-4 w-4 text-brand-300/70 sm:block" />
      </div>

      <div class="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <span class="inline-flex items-center gap-2 rounded-full bg-white/[.08] px-3.5 py-1.5 text-[11px] font-bold text-saffron-200 backdrop-blur">
            <Sparkles :size="13" />
            نمای کلی فروشگاه
          </span>
          <h2 class="mt-4 font-display text-[30px] leading-tight text-cream-50 sm:text-[36px]">
            سلام مدیر! اوضاع فروشگاه چطوره؟
          </h2>
          <p class="mt-2 max-w-xl text-[12.5px] leading-7 text-cream-100/55">
            خلاصه‌ای از فروش، سفارش‌ها و وضعیت پرداخت‌ها را یک‌جا ببین و سریع تصمیم بگیر.
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            class="inline-flex items-center gap-2 rounded-2xl bg-white/[.08] px-4 py-2.5 text-[12px] font-bold text-cream-50 backdrop-blur transition hover:bg-white/[.16] active:scale-95"
            :disabled="store.ordersLoading || store.productsLoading"
            @click="refresh"
          >
            <RefreshCw :size="15" :class="store.ordersLoading || store.productsLoading ? 'animate-spin' : ''" />
            به‌روزرسانی داده‌ها
          </button>
          <NuxtLink
            to="/panel/orders"
            class="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-l from-brand-500 to-brand-400 px-4 py-2.5 text-[12px] font-bold text-white shadow-[0_16px_30px_-12px_rgba(242,91,42,.9)] transition hover:brightness-110 active:scale-95"
          >
            <Truck :size="15" />
            سفارش‌های در انتظار تأیید و ارسال
            <span class="rounded-full bg-white/20 px-2 py-0.5 text-[10.5px] font-extrabold">
              {{ faNumber(store.kpis.unshippedPaidCount) }}
            </span>
          </NuxtLink>
        </div>
      </div>
    </section>

    <!-- error -->
    <div
      v-if="hasAnyError"
      class="flex flex-wrap items-center gap-3 rounded-[22px] border border-berry-200 bg-berry-50 p-4 text-[12.5px] font-semibold text-berry-700"
      role="alert"
    >
      <CircleAlert :size="18" class="shrink-0" />
      <span class="flex-1">دریافت بخشی از اطلاعات ناموفق بود: {{ errorText }}</span>
      <button type="button" class="adm-btn adm-btn-ghost adm-btn-sm" @click="refresh">
        <RefreshCw :size="14" />
        تلاش دوباره
      </button>
    </div>

    <!-- ============================== KPI cards ============================== -->
    <section class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <template v-if="loading && store.kpis.totalOrdersCount === 0">
        <div v-for="n in 4" :key="n" class="adm-card p-5">
          <div class="adm-skeleton h-11 w-11 rounded-2xl"></div>
          <div class="adm-skeleton mt-4 h-3.5 w-24"></div>
          <div class="adm-skeleton mt-3 h-7 w-36"></div>
          <div class="adm-skeleton mt-3 h-3 w-28"></div>
        </div>
      </template>

      <template v-else>
        <article
          v-for="(card, index) in kpiCards"
          :key="card.key"
          class="adm-card adm-card-hover adm-rise relative overflow-hidden p-5"
          :style="{ animationDelay: `${index * 0.06}s` }"
        >
          <span class="pointer-events-none absolute -right-8 -top-10 h-28 w-28 rounded-full opacity-[.08]" :class="`bg-gradient-to-br ${card.tone}`"></span>
          <div class="flex items-start justify-between gap-3">
            <span
              class="adm-kpi-icon bg-gradient-to-br text-white shadow-[0_16px_28px_-14px_rgba(27,20,16,.5)]"
              :class="card.tone"
            >
              <component :is="card.icon" :size="21" />
            </span>
            <span v-if="card.key === 'review' && store.kpis.needsReviewCount > 0" class="relative flex h-2.5 w-2.5">
              <span class="adm-ping text-saffron-400"></span>
              <span class="relative inline-flex h-2.5 w-2.5 rounded-full bg-saffron-400"></span>
            </span>
            <ArrowUpRight v-else :size="17" class="text-ink-300" />
          </div>
          <p class="mt-4 text-[11.5px] font-semibold text-ink-500">{{ card.label }}</p>
          <p class="mt-1.5 text-[22px] font-extrabold leading-tight tracking-tight text-ink-900 tabular-nums">
            {{ card.value }}
          </p>
          <p class="mt-2 flex items-center gap-1.5 text-[11px] font-semibold" :class="card.accent">
            <span class="inline-block h-1.5 w-1.5 rounded-full bg-current"></span>
            {{ card.hint }}
          </p>
        </article>
      </template>
    </section>

    <!-- ============================== charts row ============================== -->
    <section class="grid gap-5 xl:grid-cols-[1.55fr_1fr]">
      <!-- revenue chart -->
      <article class="adm-card adm-rise p-5 sm:p-6" style="animation-delay: 0.1s">
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 class="flex items-center gap-2 text-[15px] font-extrabold text-ink-900">
              <span class="grid h-9 w-9 place-items-center rounded-xl bg-brand-50 text-brand-600">
                <BadgeDollarSign :size="17" />
              </span>
              درآمد ۷ روز اخیر
            </h3>
            <p class="mt-1.5 text-[11.5px] text-ink-500">مجموع پرداخت‌های موفق به تفکیک روز (به تومان)</p>
          </div>
          <div class="rounded-2xl bg-cream-100/80 px-3.5 py-2 text-left">
            <p class="text-[10px] font-semibold text-ink-400">مجموع این هفته</p>
            <p class="mt-0.5 text-[14px] font-extrabold tabular-nums text-ink-900">
              {{ toman(store.revenueByDay.reduce((sum, day) => sum + day.value, 0)) }}
            </p>
          </div>
        </div>

        <div class="mt-7 flex h-[220px] items-stretch gap-2 sm:gap-4">
          <div
            v-for="day in store.revenueByDay"
            :key="day.key"
            class="group flex flex-1 flex-col items-center justify-end gap-2"
          >
            <span
              class="text-[10.5px] font-extrabold tabular-nums transition"
              :class="day.value > 0 ? 'text-ink-700' : 'text-ink-300'"
            >
              {{ day.value > 0 ? faNumber(day.value) : '۰' }}
            </span>
            <div class="relative flex w-full flex-1 items-end justify-center">
              <div class="relative flex h-full w-full max-w-[46px] items-end overflow-hidden rounded-t-2xl rounded-b-lg bg-cream-100/70">
                <div
                  class="w-full rounded-t-2xl rounded-b-lg bg-gradient-to-t from-brand-600 via-brand-500 to-saffron-400 transition-all duration-700 ease-out group-hover:brightness-110"
                  :class="day.value > 0 ? 'shadow-[0_-8px_18px_-6px_rgba(242,91,42,.55)]' : ''"
                  :style="{
                    height: day.value > 0 ? `${Math.max(8, Math.round((day.value / store.maxDailyRevenue) * 100))}%` : '4px',
                    opacity: day.value > 0 ? 1 : 0.35,
                  }"
                  :title="`${day.weekday} — ${toman(day.value)} (${faNumber(day.count)} پرداخت)`"
                ></div>
              </div>
            </div>
            <div class="text-center leading-tight">
              <p class="text-[10.5px] font-bold text-ink-600">{{ day.weekday }}</p>
              <p class="mt-0.5 text-[10px] text-ink-400">{{ day.label }}</p>
            </div>
          </div>
        </div>
      </article>

      <!-- payment donut -->
      <article class="adm-card adm-rise p-5 sm:p-6" style="animation-delay: 0.16s">
        <div class="flex items-start justify-between gap-3">
          <div>
            <h3 class="flex items-center gap-2 text-[15px] font-extrabold text-ink-900">
              <span class="grid h-9 w-9 place-items-center rounded-xl bg-saffron-100 text-[#a36a00]">
                <CircleDollarSign :size="17" />
              </span>
              وضعیت پرداخت‌ها
            </h3>
            <p class="mt-1.5 text-[11.5px] text-ink-500">توزیع تراکنش‌ها بر اساس وضعیت</p>
          </div>
        </div>

        <div v-if="store.paymentStatusBreakdown.length > 0" class="mt-5 flex flex-col items-center gap-6 sm:flex-row sm:items-center">
          <div class="adm-donut h-[150px] w-[150px] shrink-0 shadow-[0_18px_36px_-22px_rgba(27,20,16,.45)]" :style="donutStyle">
            <div class="adm-donut-center">
              <p class="text-[22px] font-extrabold leading-none tabular-nums text-ink-900">{{ faNumber(store.payments.length) }}</p>
              <p class="mt-1 text-[10px] font-semibold text-ink-400">تراکنش</p>
            </div>
          </div>
          <ul class="w-full min-w-0 flex-1 space-y-2.5">
            <li
              v-for="(row, index) in store.paymentStatusBreakdown.slice(0, 6)"
              :key="row.status"
              class="flex items-center gap-2.5 text-[11.5px]"
            >
              <span class="h-2.5 w-2.5 shrink-0 rounded-full" :style="{ background: donutColors[index % donutColors.length] }"></span>
              <span class="min-w-0 flex-1 truncate font-semibold text-ink-700">{{ row.label }}</span>
              <span class="font-extrabold tabular-nums text-ink-900">{{ faNumber(row.count) }}</span>
              <span class="w-9 text-left text-[10.5px] tabular-nums text-ink-400">{{ faNumber(row.share) }}٪</span>
            </li>
          </ul>
        </div>
        <div v-else class="mt-5 grid place-items-center rounded-2xl bg-cream-50 py-10 text-center">
          <ReceiptText :size="26" class="text-ink-300" />
          <p class="mt-2 text-[12px] font-semibold text-ink-500">هنوز پرداختی ثبت نشده است.</p>
        </div>
      </article>
    </section>

    <!-- ============================== breakdowns ============================== -->
    <section class="grid gap-5 lg:grid-cols-3">
      <!-- order status -->
      <article class="adm-card p-5 sm:p-6">
        <h3 class="flex items-center gap-2 text-[14px] font-extrabold text-ink-900">
          <span class="grid h-9 w-9 place-items-center rounded-xl bg-cream-100 text-ink-700">
            <ShoppingBag :size="17" />
          </span>
          وضعیت سفارش‌ها
        </h3>
        <div class="mt-5 space-y-4">
          <div v-for="row in store.orderStatusBreakdown" :key="row.key">
            <div class="mb-1.5 flex items-center justify-between text-[11.5px]">
              <span class="font-semibold text-ink-600">{{ row.label }}</span>
              <span class="font-extrabold text-ink-900">
                {{ faNumber(row.count) }}
                <span class="ms-1 text-[10.5px] font-semibold text-ink-400">({{ faNumber(row.share) }}٪)</span>
              </span>
            </div>
            <div class="adm-progress">
              <span
                :style="{ width: `${row.share}%` }"
                :class="row.key === 'paid' ? '' : '!bg-gradient-to-l !from-ink-400 !to-ink-300'"
              ></span>
            </div>
          </div>
        </div>
        <div class="adm-divider my-5"></div>
        <div class="space-y-3">
          <div v-for="row in store.shippingBreakdown" :key="row.key">
            <div class="mb-1.5 flex items-center justify-between text-[11.5px]">
              <span class="flex items-center gap-2 font-semibold text-ink-600">
                <Truck :size="13" class="text-ink-400" />
                {{ row.label }}
              </span>
              <span class="font-extrabold text-ink-900">{{ faNumber(row.count) }}</span>
            </div>
            <div class="adm-progress">
              <span
                :style="{ width: `${row.share}%` }"
                :class="
                  row.key === 'shipped'
                    ? '!bg-gradient-to-l !from-leaf-600 !to-leaf-400'
                    : row.key === 'processing'
                      ? '!bg-gradient-to-l !from-sky-500 !to-sky-300'
                      : '!bg-gradient-to-l !from-saffron-500 !to-saffron-300'
                "
              ></span>
            </div>
          </div>
        </div>
      </article>

      <!-- categories -->
      <article class="adm-card p-5 sm:p-6">
        <h3 class="flex items-center gap-2 text-[14px] font-extrabold text-ink-900">
          <span class="grid h-9 w-9 place-items-center rounded-xl bg-leaf-100/70 text-leaf-700">
            <Boxes :size="17" />
          </span>
          دسته‌بندی محصولات
        </h3>
        <p class="mt-1.5 text-[11.5px] text-ink-500">
          {{ faNumber(store.kpis.productsCount) }} محصول •
          {{ faNumber(store.kpis.activeProductsCount) }} فعال
        </p>
        <ul v-if="store.categoryBreakdown.length > 0" class="adm-scroll-light mt-4 max-h-[292px] space-y-2 overflow-y-auto pe-1">
          <li
            v-for="cat in store.categoryBreakdown"
            :key="cat.name"
            class="flex items-center gap-3 rounded-2xl border border-ink-900/[.05] bg-cream-50/60 px-3.5 py-2.5"
          >
            <span class="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white text-[11px] font-extrabold text-brand-600 shadow-sm">
              {{ faNumber(cat.count) }}
            </span>
            <div class="min-w-0 flex-1">
              <p class="truncate text-[12px] font-bold text-ink-800">{{ cat.name }}</p>
              <p class="mt-0.5 text-[10.5px] text-ink-400">
                {{ faNumber(cat.stock) }} عدد موجودی • {{ faNumber(cat.share) }}٪ از کاتالوگ
              </p>
            </div>
          </li>
        </ul>
        <p v-else class="mt-5 rounded-2xl bg-cream-50 py-8 text-center text-[12px] font-semibold text-ink-500">
          محصولی ثبت نشده است.
        </p>
      </article>

      <!-- low stock -->
      <article class="adm-card p-5 sm:p-6">
        <div class="flex items-start justify-between gap-2">
          <h3 class="flex items-center gap-2 text-[14px] font-extrabold text-ink-900">
            <span class="grid h-9 w-9 place-items-center rounded-xl bg-berry-100/70 text-berry-600">
              <PackageX :size="17" />
            </span>
            هشدار موجودی
          </h3>
          <span
            class="rounded-full px-2.5 py-1 text-[10.5px] font-extrabold"
            :class="lowStockCount > 0 ? 'bg-berry-100 text-berry-600' : 'bg-leaf-100 text-leaf-700'"
          >
            {{ faNumber(lowStockCount) }} مورد
          </span>
        </div>
        <p class="mt-1.5 text-[11.5px] text-ink-500">
          محصولات فعالی که موجودی‌شان به آستانهٔ هشدار رسیده یا تمام شده.
        </p>

        <ul v-if="store.lowStockProducts.length > 0" class="mt-4 space-y-2.5">
          <li
            v-for="product in store.lowStockProducts"
            :key="product.id"
            class="flex items-center gap-3 rounded-2xl border border-ink-900/[.05] bg-cream-50/60 p-2.5"
          >
            <div class="adm-thumb bg-white">
              <ProductVisual :image-url="product.imageUrl" :name="product.name" :weight="product.weightGrams" />
            </div>
            <div class="min-w-0 flex-1">
              <p class="truncate text-[12px] font-bold text-ink-800">{{ product.name }}</p>
              <p class="mt-0.5 text-[10.5px] text-ink-400">
                آستانه: {{ faNumber(product.lowStockThreshold) }} عدد
              </p>
            </div>
            <span
              class="rounded-full px-2.5 py-1 text-[10.5px] font-extrabold tabular-nums"
              :class="product.stock <= 0 ? 'bg-berry-100 text-berry-600' : 'bg-saffron-100 text-[#a36a00]'"
            >
              {{ product.stock <= 0 ? 'ناموجود' : `${faNumber(product.stock)} عدد` }}
            </span>
          </li>
        </ul>
        <div v-else class="mt-5 flex flex-col items-center rounded-2xl bg-leaf-50/60 py-8 text-center">
          <span class="grid h-11 w-11 place-items-center rounded-2xl bg-leaf-100 text-leaf-700">
            <Boxes :size="20" />
          </span>
          <p class="mt-2.5 text-[12px] font-bold text-leaf-700">همهٔ محصولات موجودی کافی دارند.</p>
        </div>
      </article>
    </section>

    <!-- ============================== recent orders / review ============================== -->
    <section class="grid gap-5 xl:grid-cols-[1.5fr_1fr]">
      <!-- recent orders -->
      <article class="adm-card overflow-hidden">
        <div class="flex flex-wrap items-center justify-between gap-3 px-5 pb-4 pt-5 sm:px-6">
          <div>
            <h3 class="flex items-center gap-2 text-[14.5px] font-extrabold text-ink-900">
              <span class="grid h-9 w-9 place-items-center rounded-xl bg-cream-100 text-ink-700">
                <ReceiptText :size="17" />
              </span>
              آخرین سفارش‌ها
            </h3>
            <p class="mt-1.5 text-[11.5px] text-ink-500">جدیدترین سفارش‌های ثبت‌شده در فروشگاه</p>
          </div>
          <NuxtLink to="/panel/orders" class="adm-btn adm-btn-ghost adm-btn-sm">
            همهٔ سفارش‌ها
            <ArrowLeft :size="14" />
          </NuxtLink>
        </div>

        <div class="adm-table-wrap mx-4 mb-4 sm:mx-5">
          <table class="adm-table">
            <thead>
              <tr>
                <th>سفارش</th>
                <th>گیرنده</th>
                <th>مبلغ</th>
                <th>پرداخت</th>
                <th>وضعیت سفارش</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="order in store.recentOrders" :key="order.id">
                <td>
                  <span class="adm-code font-bold text-ink-900">#{{ order.id }}</span>
                </td>
                <td>
                  <p class="font-bold text-ink-800">{{ order.recipientName || '—' }}</p>
                  <p class="adm-code mt-0.5 text-ink-400">{{ order.recipientPhone }}</p>
                </td>
                <td class="font-extrabold tabular-nums text-ink-900">{{ toman(order.total) }}</td>
                <td><StatusBadge kind="order" :value="order.status" /></td>
                <td><StatusBadge kind="shipping" :value="order.shippingStatus" /></td>
                <td class="text-left">
                  <NuxtLink
                    :to="`/panel/orders/${order.id}`"
                    class="grid h-8 w-8 place-items-center rounded-xl bg-cream-100 text-ink-600 transition hover:bg-ink-900 hover:text-cream-50"
                    aria-label="مشاهدهٔ جزئیات سفارش"
                  >
                    <ArrowLeft :size="15" />
                  </NuxtLink>
                </td>
              </tr>
              <tr v-if="store.recentOrders.length === 0">
                <td colspan="6" class="!py-10 text-center text-[12px] font-semibold text-ink-400">
                  هنوز سفارشی ثبت نشده است.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </article>

      <!-- needs review payments -->
      <article class="adm-card overflow-hidden">
        <div class="flex items-start justify-between gap-3 px-5 pb-4 pt-5 sm:px-6">
          <div>
            <h3 class="flex items-center gap-2 text-[14.5px] font-extrabold text-ink-900">
              <span class="grid h-9 w-9 place-items-center rounded-xl bg-saffron-100 text-[#a36a00]">
                <CircleAlert :size="17" />
              </span>
              پرداخت‌های نیازمند بررسی
            </h3>
            <p class="mt-1.5 text-[11.5px] text-ink-500">تراکنش‌هایی که وضعیت نهایی ندارند.</p>
          </div>
        </div>

        <ul v-if="store.needsReviewPayments.length > 0" class="space-y-2.5 px-4 pb-4 sm:px-5">
          <li
            v-for="payment in store.needsReviewPayments.slice(0, 5)"
            :key="payment.id"
            class="rounded-2xl border border-saffron-300/50 bg-saffron-50/50 p-3.5"
          >
            <div class="flex items-center justify-between gap-2">
              <span class="text-[12px] font-extrabold text-ink-900">پرداخت #{{ payment.id }}</span>
              <StatusBadge kind="payment" :value="payment.status" />
            </div>
            <div class="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <span class="text-ink-500">
                سفارش <b class="adm-code font-bold text-ink-700">#{{ payment.orderId }}</b>
              </span>
              <span class="font-extrabold tabular-nums text-ink-900">{{ toman(Math.round(payment.amountRial / 10)) }}</span>
            </div>
            <p class="mt-1.5 text-[10.5px] text-ink-400">{{ formatJalali(payment.createdAt, true) }}</p>
          </li>
        </ul>
        <div v-else class="mx-4 mb-4 flex flex-col items-center rounded-2xl bg-leaf-50/60 px-4 py-9 text-center sm:mx-5">
          <span class="grid h-11 w-11 place-items-center rounded-2xl bg-leaf-100 text-leaf-700">
            <BadgeDollarSign :size="20" />
          </span>
          <p class="mt-2.5 text-[12px] font-bold text-leaf-700">پرداخت معلقی وجود ندارد.</p>
          <p class="mt-1 text-[11px] text-ink-500">همهٔ تراکنش‌ها وضعیت مشخصی دارند.</p>
        </div>

        <div class="border-t border-ink-900/[.06] px-5 py-4 sm:px-6">
          <div class="flex items-center justify-between text-[11.5px]">
            <span class="flex items-center gap-2 font-semibold text-ink-500">
              <Users :size="14" class="text-ink-400" />
              کاربران ثبت‌نام‌شده
            </span>
            <span class="font-extrabold text-ink-900">{{ faNumber(store.kpis.usersCount) }} نفر</span>
          </div>
          <div class="mt-3 flex items-center justify-between text-[11.5px]">
            <span class="flex items-center gap-2 font-semibold text-ink-500">
              <CreditCard :size="14" class="text-ink-400" />
              تراکنش‌های موفق
            </span>
            <span class="font-extrabold text-ink-900">{{ faNumber(store.kpis.paidPaymentsCount) }} مورد</span>
          </div>
        </div>
      </article>
    </section>
  </div>
</template>
