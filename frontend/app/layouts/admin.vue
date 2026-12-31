<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import {
  Bell,
  CalendarDays,
  ChevronLeft,
  Cookie,
  CreditCard,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  PlusCircle,
  RefreshCw,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Store,
  Users,
  X,
} from 'lucide-vue-next';
import '~/assets/css/admin.css';
import { isAdminAuthed, loadAdminToken } from '~/lib/adminApi';
import { useAdminStore } from '~/stores/admin';
import AdminToasts from '~/components/admin/AdminToasts.vue';

const route = useRoute();
const router = useRouter();
const store = useAdminStore();

const mobileOpen = ref(false);
const refreshing = ref(false);

// Pages stay thin; the shared admin shell derives the heading from the current path.
const title = computed(() => {
  const path = route.path.replace(/\/+$/, '') || '/panel';
  if (path === '/panel') return 'داشبورد';
  if (path === '/panel/products') return 'محصولات';
  if (path === '/panel/products/new') return 'افزودن محصول';
  if (path === '/panel/orders') return 'سفارش‌ها';
  if (path === '/panel/payments') return 'پرداخت‌ها';
  if (path === '/panel/users') return 'کاربران';
  if (path === '/panel/settings') return 'تنظیمات فروشگاه';
  if (/^\/panel\/products\/\d+\/edit$/.test(path)) return 'ویرایش محصول';
  if (/^\/panel\/orders\/\d+$/.test(path)) return 'جزئیات سفارش';
  return 'پنل مدیریت';
});

useHead(() => ({
  title: `${title.value} | پنل مدیریت پخش پرویز نیا`,
  meta: [{ name: 'robots', content: 'noindex, nofollow' }],
}));

const todayLabel = computed(() =>
  new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(new Date()),
);

const lastSyncLabel = computed(() => {
  if (!store.lastSync) return '—';
  return new Intl.DateTimeFormat('fa-IR', { hour: '2-digit', minute: '2-digit' }).format(store.lastSync);
});

interface NavItem {
  label: string;
  to: string;
  icon: typeof LayoutDashboard;
  match: (path: string) => boolean;
  badge?: () => number;
  alert?: boolean;
  accent?: boolean;
}

const navGroups = computed<Array<{ title: string; items: NavItem[] }>>(() => [
  {
    title: 'میز کار',
    items: [
      {
        label: 'داشبورد',
        to: '/panel',
        icon: LayoutDashboard,
        match: (path) => path === '/panel',
      },
      {
        label: 'سفارش‌ها',
        to: '/panel/orders',
        icon: ShoppingBag,
        match: (path) => path === '/panel/orders' || /^\/panel\/orders\/\d+$/.test(path),
        badge: () => store.kpis.unshippedPaidCount,
        alert: true,
      },
    ],
  },
  {
    title: 'کاتالوگ',
    items: [
      {
        label: 'محصولات',
        to: '/panel/products',
        icon: Package,
        match: (path) => path === '/panel/products' || /^\/panel\/products\/\d+\/edit$/.test(path),
      },
      {
        label: 'افزودن محصول',
        to: '/panel/products/new',
        icon: PlusCircle,
        match: (path) => path === '/panel/products/new',
      },
    ],
  },
  {
    title: 'مالی و پرداخت',
    items: [
      {
        label: 'پرداخت‌ها',
        to: '/panel/payments',
        icon: CreditCard,
        match: (path) => path.startsWith('/panel/payments'),
        badge: () => store.kpis.needsReviewCount,
        alert: true,
      },
    ],
  },
  {
    title: 'مدیریت فروشگاه',
    items: [
      {
        label: 'کاربران',
        to: '/panel/users',
        icon: Users,
        match: (path) => path.startsWith('/panel/users'),
      },
      {
        label: 'تنظیمات فروشگاه',
        to: '/panel/settings',
        icon: Settings,
        match: (path) => path.startsWith('/panel/settings'),
      },
    ],
  },
]);

function isActive(item: NavItem) {
  return item.match(route.path);
}

function loginUrl() {
  return { path: '/panel/login', query: { redirect: route.fullPath } };
}

onMounted(() => {
  // The SSR payload renders `authed` as false (sessionStorage does not exist on the server) and Pinia
  // hydration restores that value over the client-side one. Re-read the per-tab token before
  // redirecting so a full reload / bookmark on an inner panel page keeps the admin signed in.
  loadAdminToken();
  if (isAdminAuthed()) {
    if (!store.authed) store.authed = true;
  } else {
    if (store.authed) store.authed = false;
    void router.replace(loginUrl());
    return;
  }
  void store.ensureDashboard();
});

watch(
  () => store.authed,
  (authed) => {
    if (!authed) void router.replace('/panel/login');
  },
);

watch(
  () => route.fullPath,
  () => {
    mobileOpen.value = false;
  },
);

async function refresh() {
  if (refreshing.value) return;
  refreshing.value = true;
  try {
    await store.refreshAll();
    store.notify({ title: 'اطلاعات به‌روزرسانی شد', description: 'داده‌های پنل از سرور دریافت شد.', variant: 'success' });
  } finally {
    refreshing.value = false;
  }
}

function logout() {
  store.logout();
  void router.replace('/panel/login');
}
</script>

<template>
  <div class="adm-root adm-bg min-h-screen" dir="rtl">
    <!-- mobile overlay -->
    <Transition name="adm-fade">
      <div
        v-if="mobileOpen"
        class="fixed inset-0 z-40 bg-ink-950/55 backdrop-blur-sm lg:hidden"
        aria-hidden="true"
        @click="mobileOpen = false"
      ></div>
    </Transition>

    <!-- ================================ sidebar ================================ -->
    <aside
      class="adm-sidebar adm-scroll fixed inset-y-0 start-0 z-50 flex w-[282px] flex-col overflow-y-auto transition-transform duration-300 ease-out lg:translate-x-0"
      :class="mobileOpen ? 'translate-x-0' : 'translate-x-full'"
      aria-label="منوی پنل مدیریت"
    >
      <!-- ambient -->
      <div class="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div class="adm-dots absolute inset-0 opacity-[.35]"></div>
        <div class="adm-blob absolute -right-16 -top-20 h-56 w-56 rounded-full bg-brand-500/30 blur-[70px]"></div>
        <div class="adm-blob absolute -bottom-24 -left-16 h-56 w-56 rounded-full bg-saffron-400/20 blur-[80px]" style="animation-delay: -9s"></div>
      </div>

      <!-- brand -->
      <div class="relative z-10 flex items-center gap-3 px-5 pb-4 pt-6">
        <span class="relative grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-brand-400 via-brand-500 to-brand-700 text-white shadow-[0_16px_30px_-12px_rgba(242,91,42,.9)]">
          <Cookie :size="26" :stroke-width="2.2" />
          <span class="absolute -left-1 -top-1 grid h-5 w-5 place-items-center rounded-full bg-saffron-400 text-ink-900">
            <Sparkles :size="11" />
          </span>
        </span>
        <div class="min-w-0 leading-tight">
          <p class="font-display text-[22px] text-cream-50">پخش پرویز نیا</p>
          <p class="mt-0.5 text-[10.5px] font-semibold text-cream-100/45">پنل مدیریت فروشگاه</p>
        </div>
        <button
          type="button"
          class="ms-auto grid h-9 w-9 place-items-center rounded-xl bg-white/[.07] text-cream-100/70 transition hover:bg-white/15 hover:text-white lg:hidden"
          aria-label="بستن منو"
          @click="mobileOpen = false"
        >
          <X :size="17" />
        </button>
      </div>

      <!-- quick status card -->
      <div class="relative z-10 mx-4 mb-5 mt-1 rounded-[20px] border border-white/[.08] bg-white/[.055] p-3.5 backdrop-blur">
        <div class="flex items-center justify-between gap-2">
          <span class="flex items-center gap-2 text-[11px] font-bold text-cream-100/70">
            <span class="relative flex h-2 w-2">
              <span class="adm-ping text-leaf-400"></span>
              <span class="relative inline-block h-2 w-2 rounded-full bg-leaf-400"></span>
            </span>
            فروشگاه آنلاین است
          </span>
          <span class="rounded-full bg-white/[.08] px-2 py-0.5 text-[9.5px] font-bold text-cream-100/55">
            {{ lastSyncLabel }}
          </span>
        </div>
        <div class="mt-3 grid grid-cols-2 gap-2">
          <div class="rounded-xl bg-white/[.05] px-2.5 py-2">
            <p class="text-[9.5px] text-cream-100/45">سفارش‌های ارسال‌نشده</p>
            <p class="mt-0.5 text-[15px] font-extrabold tabular-nums text-cream-50">{{ store.kpis.unshippedPaidCount }}</p>
          </div>
          <div class="rounded-xl bg-white/[.05] px-2.5 py-2">
            <p class="text-[9.5px] text-cream-100/45">پرداخت نیازمند بررسی</p>
            <p class="mt-0.5 text-[15px] font-extrabold tabular-nums" :class="store.kpis.needsReviewCount > 0 ? 'text-saffron-300' : 'text-cream-50'">
              {{ store.kpis.needsReviewCount }}
            </p>
          </div>
        </div>
      </div>

      <!-- navigation -->
      <nav class="relative z-10 flex-1">
        <div v-for="group in navGroups" :key="group.title" class="adm-nav-section">
          <p class="adm-nav-title">
            <span class="h-1 w-1 rounded-full bg-cream-100/30"></span>
            {{ group.title }}
          </p>
          <NuxtLink
            v-for="item in group.items"
            :key="item.to"
            :to="item.to"
            class="adm-nav-link"
            :class="{ 'is-active': isActive(item) }"
            :aria-current="isActive(item) ? 'page' : undefined"
          >
            <span class="adm-nav-icon">
              <component :is="item.icon" :size="17" />
            </span>
            <span class="truncate">{{ item.label }}</span>
            <template v-if="item.badge">
              <span
                v-if="item.badge() > 0"
                class="adm-nav-badge"
                :class="{ 'is-alert': item.alert }"
                :title="`${item.badge()} مورد`"
              >
                {{ item.badge() }}
              </span>
            </template>
            <ChevronLeft v-if="isActive(item)" :size="15" class="ms-auto opacity-70" />
          </NuxtLink>
        </div>
      </nav>

      <!-- footer actions -->
      <div class="relative z-10 mt-4 space-y-2 px-4 pb-5">
        <NuxtLink
          to="/"
          class="flex items-center gap-2.5 rounded-2xl border border-white/[.08] bg-white/[.04] px-3.5 py-3 text-[12px] font-bold text-cream-100/70 transition hover:border-white/20 hover:bg-white/[.09] hover:text-white"
        >
          <Store :size="16" class="text-saffron-300" />
          مشاهدهٔ فروشگاه
          <ExternalLink :size="13" class="ms-auto opacity-50" />
        </NuxtLink>
        <button
          type="button"
          class="flex w-full items-center gap-2.5 rounded-2xl px-3.5 py-3 text-[12px] font-bold text-berry-200/80 transition hover:bg-berry-500/15 hover:text-berry-100"
          @click="logout"
        >
          <LogOut :size="16" />
          خروج از حساب مدیریت
        </button>
        <div class="flex items-center gap-3 rounded-2xl border border-white/[.07] bg-white/[.045] p-2.5">
          <span class="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-saffron-300 to-brand-500 text-[15px] font-extrabold text-ink-950">
            م
          </span>
          <div class="min-w-0 leading-tight">
            <p class="truncate text-[12px] font-extrabold text-cream-50">مدیر فروشگاه</p>
            <p class="mt-0.5 flex items-center gap-1 text-[10px] text-cream-100/45">
              <ShieldCheck :size="11" class="text-leaf-400" />
              نشست امن مدیریت
            </p>
          </div>
        </div>
      </div>
    </aside>

    <!-- ================================ content ================================ -->
    <div class="relative flex min-h-screen min-w-0 flex-col lg:ms-[282px]">
      <!-- topbar -->
      <header class="adm-topbar z-30 flex min-w-0 items-center gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <button
          type="button"
          class="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-white text-ink-800 shadow-card ring-1 ring-ink-900/[.06] transition hover:bg-cream-50 active:scale-95 lg:hidden"
          aria-label="باز کردن منو"
          @click="mobileOpen = true"
        >
          <Menu :size="19" />
        </button>

        <div class="min-w-0">
          <p class="hidden items-center gap-1.5 text-[10.5px] font-semibold text-ink-400 sm:flex">
            <LayoutDashboard :size="12" />
            پنل مدیریت
            <ChevronLeft :size="11" />
            <span class="text-ink-500">{{ title }}</span>
          </p>
          <h1 class="mt-0.5 truncate text-[17px] font-extrabold text-ink-900 sm:text-[19px]">{{ title }}</h1>
        </div>

        <div class="ms-auto flex items-center gap-2">
          <span class="hidden items-center gap-2 rounded-full border border-white/70 bg-white/70 px-3.5 py-2 text-[11px] font-semibold text-ink-600 shadow-sm backdrop-blur md:inline-flex">
            <CalendarDays :size="14" class="text-brand-500" />
            {{ todayLabel }}
          </span>

          <button
            type="button"
            class="adm-btn adm-btn-ghost adm-btn-sm !h-10 !px-3.5"
            :disabled="refreshing"
            title="به‌روزرسانی داده‌ها"
            aria-label="به‌روزرسانی داده‌ها"
            @click="refresh"
          >
            <RefreshCw :size="15" :class="refreshing ? 'animate-spin' : ''" />
            <span class="hidden sm:inline">{{ refreshing ? 'در حال به‌روزرسانی…' : 'به‌روزرسانی' }}</span>
          </button>

          <NuxtLink
            to="/panel/payments"
            class="relative grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-white text-ink-700 shadow-card ring-1 ring-ink-900/[.06] transition hover:text-brand-600 active:scale-95"
            aria-label="پرداخت‌های نیازمند بررسی"
            title="پرداخت‌های نیازمند بررسی"
          >
            <Bell :size="17" />
            <span
              v-if="store.kpis.needsReviewCount > 0"
              class="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-berry-500 px-1 text-[9.5px] font-extrabold text-white ring-2 ring-cream-50"
            >
              {{ store.kpis.needsReviewCount }}
            </span>
          </NuxtLink>

          <NuxtLink
            to="/"
            class="hidden h-10 items-center gap-2 rounded-2xl bg-ink-900 px-4 text-[12px] font-bold text-cream-50 shadow-card transition hover:bg-ink-800 active:scale-95 sm:inline-flex"
          >
            <Store :size="15" class="text-saffron-300" />
            فروشگاه
          </NuxtLink>
        </div>
      </header>

      <!-- page -->
      <main class="relative min-w-0 flex-1 px-4 pb-12 pt-5 sm:px-6 sm:pt-6 lg:px-8">
        <slot />
      </main>
    </div>

    <AdminToasts />
  </div>
</template>

<style scoped>
.adm-fade-enter-active,
.adm-fade-leave-active {
  transition: opacity 0.22s ease;
}
.adm-fade-enter-from,
.adm-fade-leave-to {
  opacity: 0;
}
</style>
