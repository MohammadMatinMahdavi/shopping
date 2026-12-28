<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import {
  ArrowLeft,
  CircleAlert,
  Eye,
  LoaderCircle,
  PackageCheck,
  RefreshCw,
  Search,
  SearchX,
  ShoppingBag,
  Truck,
  X,
} from 'lucide-vue-next';
import { useAdminStore } from '../../stores/admin';
import { AdminError, type AdminOrder } from '../../lib/adminApi';
import StatusBadge from '../../components/admin/StatusBadge.vue';
import AdminPagination from '../../components/admin/AdminPagination.vue';
import { faNumber, toEnglishDigits, toman } from '../../lib/format';

const store = useAdminStore();

const PER_PAGE = 10;

const search = ref('');
const statusTab = ref<'all' | 'paid' | 'pending'>('all');
const shippingFilter = ref<'all' | 'unfulfilled' | 'processing' | 'shipped'>('all');
const page = ref(1);
const busyOrderId = ref<number | null>(null);

onMounted(() => {
  void store.loadOrders();
});

const stats = computed(() => {
  const all = store.orders;
  const paid = all.filter((order) => order.status === 'paid');
  return {
    total: all.length,
    paid: paid.length,
    pending: all.length - paid.length,
    unfulfilled: paid.filter((order) => order.shippingStatus === 'unfulfilled').length,
    processing: paid.filter((order) => order.shippingStatus === 'processing').length,
    shipped: paid.filter((order) => order.shippingStatus === 'shipped').length,
  };
});

const filtered = computed(() => {
  const q = toEnglishDigits(search.value.trim()).toLowerCase();
  return store.orders.filter((order) => {
    if (statusTab.value !== 'all' && order.status !== statusTab.value) return false;
    if (shippingFilter.value !== 'all' && order.shippingStatus !== shippingFilter.value) return false;
    if (q) {
      const haystack = `${order.id} ${order.recipientName} ${order.recipientPhone} ${order.trackingCode ?? ''}`.toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });
});

const pageCount = computed(() => Math.max(1, Math.ceil(filtered.value.length / PER_PAGE)));
const paged = computed(() => filtered.value.slice((page.value - 1) * PER_PAGE, page.value * PER_PAGE));

watch([search, statusTab, shippingFilter], () => {
  page.value = 1;
});

watch(pageCount, (count) => {
  if (page.value > count) page.value = count;
});

const statusTabs: Array<{ key: typeof statusTab.value; label: string; count: () => number }> = [
  { key: 'all', label: 'همهٔ سفارش‌ها', count: () => stats.value.total },
  { key: 'paid', label: 'پرداخت‌شده', count: () => stats.value.paid },
  { key: 'pending', label: 'در انتظار پرداخت', count: () => stats.value.pending },
];

const hasFilters = computed(
  () => !!search.value.trim() || statusTab.value !== 'all' || shippingFilter.value !== 'all',
);

function resetFilters() {
  search.value = '';
  statusTab.value = 'all';
  shippingFilter.value = 'all';
}

function refresh() {
  void store.loadOrders(true);
}

function canStartProcessing(order: AdminOrder): boolean {
  return order.status === 'paid' && order.shippingStatus === 'unfulfilled';
}

async function startProcessing(order: AdminOrder) {
  if (busyOrderId.value !== null) return;
  busyOrderId.value = order.id;
  try {
    const result = await store.updateShipping(order.id, { mode: 'processing' });
    if (result.ok) {
      store.notify({
        title: `سفارش #${order.id} تایید شد`,
        description: 'سفارش تایید شد منتظر تحویل باشید؛ وضعیت جدید برای مشتری نمایش داده می‌شود.',
        variant: 'success',
      });
    } else {
      store.notify({
        title: 'تغییر وضعیت ناموفق بود',
        description: result.message,
        variant: 'error',
      });
    }
  } catch (error) {
    if (error instanceof AdminError && error.kind === 'auth') return;
    store.notify({
      title: 'تغییر وضعیت ناموفق بود',
      description: error instanceof AdminError ? error.message : 'خطای غیرمنتظره‌ای رخ داد.',
      variant: 'error',
    });
  } finally {
    busyOrderId.value = null;
  }
}
</script>

<template>
  <div class="space-y-5">
    <!-- header -->
    <section class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h2 class="text-[22px] font-extrabold text-ink-900">سفارش‌ها</h2>
        <p class="mt-1.5 text-[12.5px] text-ink-500">
          {{ faNumber(stats.total) }} سفارش ثبت‌شده •
          {{ faNumber(stats.unfulfilled) }} در انتظار برای تایید •
          {{ faNumber(stats.processing) }} تاییدشده – منتظر تحویل •
          {{ faNumber(stats.shipped) }} ارسال‌شده
        </p>
      </div>
      <button type="button" class="adm-btn adm-btn-ghost self-start sm:self-auto" :disabled="store.ordersLoading" @click="refresh">
        <RefreshCw :size="15" :class="store.ordersLoading ? 'animate-spin' : ''" />
        به‌روزرسانی سفارش‌ها
      </button>
    </section>

    <!-- error -->
    <div
      v-if="store.ordersError"
      class="flex flex-wrap items-center gap-3 rounded-[22px] border border-berry-200 bg-berry-50 p-4 text-[12.5px] font-semibold text-berry-700"
      role="alert"
    >
      <CircleAlert :size="18" class="shrink-0" />
      <span class="flex-1">{{ store.ordersError }}</span>
      <button type="button" class="adm-btn adm-btn-ghost adm-btn-sm" @click="refresh">تلاش دوباره</button>
    </div>

    <!-- attention strip -->
    <section
      v-if="stats.unfulfilled > 0"
      class="flex flex-wrap items-center gap-3 rounded-[24px] border border-saffron-300/60 bg-gradient-to-l from-saffron-100/80 via-cream-50 to-white p-4"
    >
      <span class="relative grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-white text-saffron-600 shadow-card">
        <Truck :size="20" />
        <span class="absolute -right-0.5 -top-0.5 flex h-3 w-3">
          <span class="adm-ping text-saffron-400"></span>
          <span class="relative inline-block h-3 w-3 rounded-full bg-saffron-400 ring-2 ring-white"></span>
        </span>
      </span>
      <p class="min-w-0 flex-1 text-[12px] leading-6 text-ink-600">
        <b class="block text-[13px] font-extrabold text-ink-900">
          {{ faNumber(stats.unfulfilled) }} سفارش پرداخت‌شده در انتظار برای تایید است
        </b>
        برای شروع، روی دکمهٔ «تأیید سفارش» در ردیف سفارش بزن یا وارد جزئیات شو.
      </p>
      <button
        type="button"
        class="adm-btn adm-btn-ghost adm-btn-sm"
        @click="statusTab = 'paid'; shippingFilter = 'unfulfilled'"
      >
        نمایش سفارش‌های در انتظار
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
            placeholder="جستجو با شناسهٔ سفارش، نام گیرنده، شماره تماس یا کد رهگیری…"
            aria-label="جستجوی سفارش‌ها"
          />
        </div>

        <div class="adm-input-icon min-w-[190px]">
          <Truck :size="15" />
          <select v-model="shippingFilter" class="adm-select" aria-label="فیلتر وضعیت تأیید و ارسال">
            <option value="all">همهٔ وضعیت‌های سفارش</option>
            <option value="unfulfilled">در انتظار برای تایید</option>
            <option value="processing">تاییدشده – منتظر تحویل</option>
            <option value="shipped">ارسال‌شده</option>
          </select>
        </div>
      </div>

      <div class="mt-4 flex flex-wrap items-center gap-2">
        <button
          v-for="tab in statusTabs"
          :key="tab.key"
          type="button"
          class="adm-chip"
          :class="{ 'is-active': statusTab === tab.key }"
          @click="statusTab = tab.key"
        >
          {{ tab.label }}
          <span class="adm-chip-count">{{ faNumber(tab.count()) }}</span>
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
      <div v-if="store.ordersLoading && !store.ordersLoaded" class="space-y-3 p-5">
        <div v-for="n in 6" :key="n" class="adm-skeleton h-[58px] w-full rounded-2xl"></div>
      </div>

      <div v-else-if="store.ordersLoaded && filtered.length === 0" class="flex flex-col items-center px-5 py-14 text-center">
        <span class="grid h-16 w-16 place-items-center rounded-[22px] bg-cream-100 text-ink-400">
          <SearchX v-if="hasFilters" :size="28" />
          <ShoppingBag v-else :size="28" />
        </span>
        <h3 class="mt-4 text-[15px] font-extrabold text-ink-900">
          {{ hasFilters ? 'سفارشی با این فیلترها پیدا نشد' : 'هنوز سفارشی ثبت نشده است' }}
        </h3>
        <p class="mt-1.5 max-w-sm text-[12px] leading-6 text-ink-500">
          {{
            hasFilters
              ? 'فیلتر وضعیت یا عبارت جستجو را تغییر بده تا سفارش‌های بیشتری نمایش داده شوند.'
              : 'به‌محض ثبت اولین سفارش در فروشگاه، اینجا نمایش داده می‌شود.'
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
                <th>سفارش</th>
                <th>گیرنده</th>
                <th>مبلغ کل</th>
                <th>پرداخت</th>
                <th>تأیید و ارسال</th>
                <th>کد رهگیری</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="order in paged" :key="order.id">
                <td>
                  <NuxtLink
                    :to="`/panel/orders/${order.id}`"
                    class="adm-code inline-flex items-center rounded-lg bg-cream-100 px-2 py-1 text-[12px] font-extrabold text-ink-900 transition hover:bg-brand-50 hover:text-brand-700"
                  >
                    #{{ order.id }}
                  </NuxtLink>
                </td>
                <td class="min-w-[150px]">
                  <p class="font-bold text-ink-800">{{ order.recipientName || '—' }}</p>
                  <p class="adm-code mt-0.5 text-ink-400">{{ order.recipientPhone || '—' }}</p>
                </td>
                <td>
                  <p class="font-extrabold tabular-nums text-ink-900">{{ toman(order.total) }}</p>
                  <p v-if="order.discountTotal > 0" class="mt-0.5 text-[10.5px] font-semibold text-leaf-700">
                    تخفیف: {{ toman(order.discountTotal) }}
                  </p>
                </td>
                <td><StatusBadge kind="order" :value="order.status" /></td>
                <td>
                  <div class="flex flex-col items-start gap-1.5">
                    <StatusBadge kind="shipping" :value="order.shippingStatus" />
                    <button
                      v-if="canStartProcessing(order)"
                      type="button"
                      class="adm-btn adm-btn-confirm adm-btn-sm"
                      :disabled="busyOrderId !== null"
                      :aria-busy="busyOrderId === order.id"
                      @click="startProcessing(order)"
                    >
                      <LoaderCircle v-if="busyOrderId === order.id" :size="15" class="animate-spin" />
                      <PackageCheck v-else :size="15" />
                      {{ busyOrderId === order.id ? 'در حال تأیید…' : 'تأیید سفارش' }}
                    </button>
                  </div>
                </td>
                <td>
                  <span v-if="order.trackingCode" class="adm-code rounded-lg bg-leaf-50 px-2 py-1 font-bold text-leaf-700">
                    {{ order.trackingCode }}
                  </span>
                  <span v-else class="text-[11px] text-ink-300">—</span>
                </td>
                <td class="text-left">
                  <NuxtLink
                    :to="`/panel/orders/${order.id}`"
                    class="adm-btn adm-btn-ghost adm-btn-sm"
                    :aria-label="`مشاهدهٔ جزئیات سفارش ${order.id}`"
                  >
                    <Eye :size="14" />
                    جزئیات
                  </NuxtLink>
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
  </div>
</template>
