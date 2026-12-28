<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import {
  CircleAlert,
  Crown,
  Phone,
  RefreshCw,
  Search,
  SearchX,
  ShoppingBag,
  UserRound,
  Users,
  Wallet,
  X,
} from 'lucide-vue-next';
import { useAdminStore } from '../../stores/admin';
import AdminPagination from '../../components/admin/AdminPagination.vue';
import { faNumber, formatJalali, toEnglishDigits, toman } from '../../lib/format';

const store = useAdminStore();

const PER_PAGE = 10;

const search = ref('');
const sort = ref<'newest' | 'orders' | 'spent' | 'name'>('newest');
const page = ref(1);

onMounted(() => {
  void store.loadUsers();
  void store.loadOrders();
});

interface UserRow {
  id: number;
  name: string;
  phone: string;
  createdAt: string | null;
  ordersCount: number;
  paidCount: number;
  spent: number;
  lastOrderId: number | null;
}

const rows = computed<UserRow[]>(() =>
  store.users.map((user) => {
    const orders = store.ordersForUser(user.id);
    const paid = orders.filter((order) => order.status === 'paid');
    return {
      id: user.id,
      name: user.name,
      phone: user.phone,
      createdAt: user.createdAt,
      ordersCount: orders.length,
      paidCount: paid.length,
      spent: paid.reduce((sum, order) => sum + order.total, 0),
      lastOrderId: orders[0]?.id ?? null,
    };
  }),
);

const stats = computed(() => {
  const withOrders = rows.value.filter((row) => row.ordersCount > 0).length;
  const totalSpent = rows.value.reduce((sum, row) => sum + row.spent, 0);
  const top = rows.value.slice().sort((a, b) => b.spent - a.spent)[0] ?? null;
  return {
    total: rows.value.length,
    withOrders,
    totalSpent,
    top,
  };
});

const filtered = computed(() => {
  const q = toEnglishDigits(search.value.trim()).toLowerCase();
  const list = rows.value.filter((row) => {
    if (!q) return true;
    return `${row.id} ${row.name} ${row.phone}`.toLowerCase().includes(q);
  });
  const sorted = list.slice();
  switch (sort.value) {
    case 'orders':
      sorted.sort((a, b) => b.ordersCount - a.ordersCount || b.id - a.id);
      break;
    case 'spent':
      sorted.sort((a, b) => b.spent - a.spent || b.id - a.id);
      break;
    case 'name':
      sorted.sort((a, b) => a.name.localeCompare(b.name, 'fa'));
      break;
    default:
      sorted.sort((a, b) => b.id - a.id);
  }
  return sorted;
});

const pageCount = computed(() => Math.max(1, Math.ceil(filtered.value.length / PER_PAGE)));
const paged = computed(() => filtered.value.slice((page.value - 1) * PER_PAGE, page.value * PER_PAGE));

watch([search, sort], () => {
  page.value = 1;
});

watch(pageCount, (count) => {
  if (page.value > count) page.value = count;
});

const hasFilters = computed(() => !!search.value.trim() || sort.value !== 'newest');

function resetFilters() {
  search.value = '';
  sort.value = 'newest';
}

function refresh() {
  void store.loadUsers(true);
  void store.loadOrders(true);
}

function initials(name: string): string {
  const clean = name.trim();
  if (!clean) return '؟';
  const parts = clean.split(/\s+/);
  if (parts.length >= 2) return `${parts[0]?.[0] ?? ''}${parts[1]?.[0] ?? ''}`;
  return clean.slice(0, 2);
}

const avatarTones = [
  'from-brand-400 to-brand-600',
  'from-saffron-300 to-brand-400',
  'from-leaf-400 to-leaf-600',
  'from-berry-400 to-berry-600',
  'from-ink-600 to-ink-900',
];

function tone(id: number): string {
  return avatarTones[id % avatarTones.length] ?? avatarTones[0] ?? '';
}
</script>

<template>
  <div class="space-y-5">
    <!-- header -->
    <section class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h2 class="text-[22px] font-extrabold text-ink-900">کاربران</h2>
        <p class="mt-1.5 text-[12.5px] text-ink-500">
          {{ faNumber(stats.total) }} کاربر ثبت‌نام‌شده •
          {{ faNumber(stats.withOrders) }} کاربر دارای سفارش
        </p>
      </div>
      <button
        type="button"
        class="adm-btn adm-btn-ghost self-start sm:self-auto"
        :disabled="store.usersLoading || store.ordersLoading"
        @click="refresh"
      >
        <RefreshCw :size="15" :class="store.usersLoading || store.ordersLoading ? 'animate-spin' : ''" />
        به‌روزرسانی کاربران
      </button>
    </section>

    <!-- stat cards -->
    <section class="grid gap-4 sm:grid-cols-3">
      <article class="adm-card adm-card-hover flex items-center gap-4 p-5">
        <span class="adm-kpi-icon bg-gradient-to-br from-ink-700 to-ink-950 text-saffron-300 shadow-[0_16px_28px_-14px_rgba(23,17,13,.6)]">
          <Users :size="21" />
        </span>
        <div class="min-w-0">
          <p class="text-[11.5px] font-semibold text-ink-500">کل کاربران</p>
          <p class="mt-0.5 text-[21px] font-extrabold tabular-nums text-ink-900">{{ faNumber(stats.total) }}</p>
        </div>
      </article>

      <article class="adm-card adm-card-hover flex items-center gap-4 p-5">
        <span class="adm-kpi-icon bg-gradient-to-br from-leaf-500 to-leaf-700 text-white shadow-[0_16px_28px_-14px_rgba(47,143,91,.7)]">
          <Wallet :size="21" />
        </span>
        <div class="min-w-0">
          <p class="text-[11.5px] font-semibold text-ink-500">مجموع خرید کاربران</p>
          <p class="mt-0.5 text-[18px] font-extrabold tabular-nums text-ink-900">{{ toman(stats.totalSpent) }}</p>
        </div>
      </article>

      <article class="adm-card adm-card-hover flex items-center gap-4 p-5">
        <span class="adm-kpi-icon bg-gradient-to-br from-saffron-400 to-brand-500 text-white shadow-[0_16px_28px_-14px_rgba(242,91,42,.7)]">
          <Crown :size="21" />
        </span>
        <div class="min-w-0">
          <p class="text-[11.5px] font-semibold text-ink-500">بیشترین خرید</p>
          <p class="mt-0.5 truncate text-[14px] font-extrabold text-ink-900">
            {{ stats.top ? stats.top.name : '—' }}
          </p>
          <p v-if="stats.top" class="mt-0.5 text-[10.5px] tabular-nums text-ink-400">{{ toman(stats.top.spent) }}</p>
        </div>
      </article>
    </section>

    <!-- error -->
    <div
      v-if="store.usersError || store.ordersError"
      class="flex flex-wrap items-center gap-3 rounded-[22px] border border-berry-200 bg-berry-50 p-4 text-[12.5px] font-semibold text-berry-700"
      role="alert"
    >
      <CircleAlert :size="18" class="shrink-0" />
      <span class="flex-1">{{ store.usersError || store.ordersError }}</span>
      <button type="button" class="adm-btn adm-btn-ghost adm-btn-sm" @click="refresh">تلاش دوباره</button>
    </div>

    <!-- filters -->
    <section class="adm-card p-4 sm:p-5">
      <div class="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div class="adm-input-icon flex-1">
          <Search :size="16" />
          <input
            v-model="search"
            type="search"
            class="adm-input"
            placeholder="جستجو با نام، شماره تماس یا شناسهٔ کاربر…"
            aria-label="جستجوی کاربران"
          />
        </div>

        <div class="adm-input-icon min-w-[180px]">
          <UserRound :size="15" />
          <select v-model="sort" class="adm-select" aria-label="مرتب‌سازی کاربران">
            <option value="newest">جدیدترین کاربران</option>
            <option value="orders">بیشترین سفارش</option>
            <option value="spent">بیشترین خرید</option>
            <option value="name">نام (الف تا ی)</option>
          </select>
        </div>

        <button
          v-if="hasFilters"
          type="button"
          class="adm-btn adm-btn-ghost adm-btn-sm self-start sm:self-auto"
          @click="resetFilters"
        >
          <X :size="14" />
          پاک کردن
        </button>
      </div>
    </section>

    <!-- table -->
    <section class="adm-card overflow-hidden">
      <div v-if="store.usersLoading && !store.usersLoaded" class="space-y-3 p-5">
        <div v-for="n in 6" :key="n" class="adm-skeleton h-[58px] w-full rounded-2xl"></div>
      </div>

      <div v-else-if="store.usersLoaded && filtered.length === 0" class="flex flex-col items-center px-5 py-14 text-center">
        <span class="grid h-16 w-16 place-items-center rounded-[22px] bg-cream-100 text-ink-400">
          <SearchX v-if="hasFilters" :size="28" />
          <Users v-else :size="28" />
        </span>
        <h3 class="mt-4 text-[15px] font-extrabold text-ink-900">
          {{ hasFilters ? 'کاربری با این مشخصات پیدا نشد' : 'هنوز کاربری ثبت‌نام نکرده است' }}
        </h3>
        <p class="mt-1.5 max-w-sm text-[12px] leading-6 text-ink-500">
          {{
            hasFilters
              ? 'عبارت جستجو را تغییر بده تا کاربران بیشتری نمایش داده شوند.'
              : 'به‌محض ثبت‌نام اولین مشتری در فروشگاه، اطلاعات او اینجا نمایش داده می‌شود.'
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
                <th>کاربر</th>
                <th>شماره تماس</th>
                <th>تاریخ عضویت</th>
                <th>سفارش‌ها</th>
                <th>خرید موفق</th>
                <th>آخرین سفارش</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="user in paged" :key="user.id">
                <td class="min-w-[190px]">
                  <div class="flex items-center gap-3">
                    <span
                      class="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-gradient-to-br text-[12px] font-extrabold text-white shadow-[0_10px_18px_-10px_rgba(27,20,16,.55)]"
                      :class="tone(user.id)"
                    >
                      {{ initials(user.name) }}
                    </span>
                    <div class="min-w-0">
                      <p class="truncate text-[12.5px] font-extrabold text-ink-900">{{ user.name }}</p>
                      <p class="adm-code mt-0.5 text-[10.5px] text-ink-400">#{{ user.id }}</p>
                    </div>
                  </div>
                </td>
                <td>
                  <span class="inline-flex items-center gap-1.5 rounded-lg bg-cream-100 px-2.5 py-1.5 text-[11.5px] font-bold text-ink-700" dir="ltr">
                    <Phone :size="13" class="text-ink-400" />
                    {{ user.phone || '—' }}
                  </span>
                </td>
                <td class="whitespace-nowrap text-[11.5px] text-ink-600">{{ formatJalali(user.createdAt) }}</td>
                <td>
                  <span
                    class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-extrabold"
                    :class="user.ordersCount > 0 ? 'bg-brand-50 text-brand-700' : 'bg-cream-100 text-ink-400'"
                  >
                    <ShoppingBag :size="12" />
                    {{ faNumber(user.ordersCount) }} سفارش
                  </span>
                </td>
                <td>
                  <p class="font-extrabold tabular-nums text-ink-900">{{ toman(user.spent) }}</p>
                  <p class="mt-0.5 text-[10.5px] text-ink-400">{{ faNumber(user.paidCount) }} پرداخت موفق</p>
                </td>
                <td>
                  <NuxtLink
                    v-if="user.lastOrderId"
                    :to="`/panel/orders/${user.lastOrderId}`"
                    class="adm-code inline-flex items-center rounded-lg bg-cream-100 px-2 py-1 text-[11.5px] font-extrabold text-brand-600 transition hover:bg-brand-50"
                  >
                    #{{ user.lastOrderId }}
                  </NuxtLink>
                  <span v-else class="text-[11px] text-ink-300">—</span>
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
      <UserRound :size="13" />
      اطلاعات کاربران فقط‌خواندنی است و از طریق فروشگاه قابل مدیریت نمی‌شود.
    </p>
  </div>
</template>
