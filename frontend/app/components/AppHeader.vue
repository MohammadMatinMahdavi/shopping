<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import {
  ChevronLeft,
  Clock,
  LayoutDashboard,
  LayoutGrid,
  LogIn,
  Menu,
  Moon,
  Package,
  Search,
  ShoppingBag,
  Sparkles,
  Sun,
  Truck,
  UserRound,
  X,
} from 'lucide-vue-next';
import BrandLogo from './BrandLogo.vue';
import { useShopStore } from '../stores/shop';
import { useEscape } from '../composables/useEscape';
import { useTheme } from '../composables/useTheme';
import { faNumber } from '../lib/format';
import { scrollToId } from '../lib/scroll';

const shop = useShopStore();
const { toggleTheme } = useTheme();
const route = useRoute();
const scrolled = ref(false);
const isHome = computed(() => route.path === '/');

// Section anchors are used on the home page; elsewhere the same items become real links.
const navLinks = [
  { id: 'hero', label: 'خانه', to: '/' },
  { id: 'offers', label: 'تخفیف‌ها', to: '/#offers' },
  { id: 'categories', label: 'دسته‌بندی‌ها', to: '/categories' },
  { id: 'products', label: 'فروشگاه', to: '/products' },
  { id: 'why', label: 'چرا پخش پرویز نیا؟', to: '/#why' },
];

function onScroll() {
  scrolled.value = window.scrollY > 10;
}

onMounted(() => {
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
});
onBeforeUnmount(() => window.removeEventListener('scroll', onScroll));

useEscape(
  () => shop.mobileMenuOpen,
  () => shop.closeMobileMenu(),
);

function go(id: string) {
  shop.closeMobileMenu();
  scrollToId(id);
}

function onSearchInput() {
  if (shop.mobileMenuOpen) return;
  if (shop.query.trim().length === 1) scrollToId('products');
}

function onSearchEnter() {
  shop.closeMobileMenu();
  scrollToId('products');
}

function openAccountFromMenu(tab: 'orders' | 'track' = 'orders') {
  shop.closeMobileMenu();
  shop.openAccount(tab);
}

function openAuthFromMenu(mode: 'login' | 'register') {
  shop.closeMobileMenu();
  shop.openAuth(mode);
}
</script>

<template>
    <!-- announcement bar -->
    <div class="panel-dark bg-ink-900 text-cream-100">
      <div class="container-page flex h-10 items-center justify-between gap-3 text-xs sm:text-[13px]">
        <div class="flex items-center gap-2 sm:gap-3">
          <Truck :size="15" class="shrink-0 text-brand-300" />
          <span class="font-medium">ارسال رایگان به سراسر کشور</span>
          <span class="h-1 w-1 rounded-full bg-cream-100/30"></span>
          <span class="text-cream-100/70">
            هزینهٔ بسته‌بندی {{ shop.packagingFee > 0 ? `${faNumber(shop.packagingFee)} تومان` : 'رایگان' }}
          </span>
        </div>
        <div class="hidden items-center gap-2 text-cream-100/70 md:flex">
          <Clock :size="14" class="text-saffron-300" />
          <span>پرداخت امن با زرین‌پال · ثبت سفارش ۲۴ ساعته</span>
        </div>
      </div>
    </div>

    <!-- sticky main header -->
    <header
      class="sticky top-0 z-40 border-b transition-all duration-300"
      :class="
        scrolled
          ? 'glass border-ink-900/[.06] shadow-[0_16px_40px_-30px_rgba(30,24,20,.45)]'
          : 'border-transparent bg-cream-100/70 backdrop-blur-sm'
      "
    >
      <div class="container-page flex h-[70px] items-center justify-between gap-2 sm:gap-3">
        <!-- brand -->
        <a v-if="isHome" href="#hero" class="shrink-0" aria-label="پخش پرویز نیا - صفحه اصلی" @click.prevent="go('hero')">
          <BrandLogo :size="44" eager />
        </a>
        <NuxtLink v-else to="/" class="shrink-0" aria-label="پخش پرویز نیا - صفحه اصلی">
          <BrandLogo :size="44" eager />
        </NuxtLink>

        <!-- desktop nav -->
        <nav class="hidden items-center gap-0.5 xl:flex" aria-label="ناوبری اصلی">
          <template v-if="isHome">
            <button
              v-for="link in navLinks"
              :key="link.id"
              type="button"
              class="rounded-full px-3.5 py-2 text-[15px] font-bold text-ink-600 transition hover:bg-cream-50 hover:text-ink-900 hover:shadow-card"
              @click="go(link.id)"
            >
              {{ link.label }}
            </button>
          </template>
          <template v-else>
            <NuxtLink
              v-for="link in navLinks"
              :key="link.id"
              :to="link.to"
              class="rounded-full px-3.5 py-2 text-[15px] font-bold text-ink-600 transition hover:bg-cream-50 hover:text-ink-900 hover:shadow-card"
            >
              {{ link.label }}
            </NuxtLink>
          </template>
        </nav>

        <!-- actions -->
        <div class="flex items-center gap-1.5 sm:gap-2">
          <!-- desktop search -->
          <div class="relative hidden lg:block">
            <Search :size="16" class="pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 text-ink-400" />
            <input
              v-model="shop.query"
              type="search"
              placeholder="جستجو در محصولات…"
              aria-label="جستجو در محصولات"
              class="w-40 rounded-full border border-ink-900/10 bg-cream-50/90 py-2.5 ps-9 pe-8 text-sm text-ink-900 outline-none transition placeholder:text-ink-400 focus:w-52 focus:border-brand-400 focus:bg-cream-50 focus:ring-4 focus:ring-brand-100/60 xl:w-44 xl:focus:w-56"
              @input="onSearchInput"
              @keydown.enter="onSearchEnter"
            />
            <button
              v-if="shop.query"
              type="button"
              class="absolute end-2.5 top-1/2 grid h-6 w-6 -translate-y-1/2 place-items-center rounded-full text-ink-400 transition hover:bg-cream-200 hover:text-ink-900"
              aria-label="پاک کردن جستجو"
              @click="shop.query = ''"
            >
              <X :size="14" />
            </button>
          </div>

          <!-- account (desktop) -->
          <button
            v-if="shop.user"
            type="button"
            class="group hidden items-center gap-2 rounded-full border border-ink-900/10 bg-cream-50 py-1.5 pe-4 ps-1.5 text-ink-900 shadow-sm transition hover:border-brand-200 hover:shadow-card active:scale-95 sm:flex"
            :aria-label="`حساب کاربری ${shop.user.name}`"
            @click="shop.openAccount('orders')"
          >
            <span class="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-brand-400 to-brand-600 text-sm font-extrabold text-white shadow-glow">
              {{ shop.user.name.trim().charAt(0) || 'ک' }}
            </span>
            <span class="hidden flex-col items-start leading-tight md:flex">
              <span class="max-w-[92px] truncate text-[12.5px] font-extrabold">{{ shop.user.name.split(' ')[0] }}</span>
              <span class="text-[10px] font-medium text-leaf-600">سفارش‌های من</span>
            </span>
          </button>
          <button
            v-else
            type="button"
            class="hidden items-center gap-2 rounded-full border border-ink-900/10 bg-cream-50 px-4 py-2.5 text-sm font-bold text-ink-800 shadow-sm transition hover:border-brand-200 hover:text-brand-600 hover:shadow-card active:scale-95 sm:inline-flex"
            @click="shop.openAuth('login')"
          >
            <UserRound :size="16" class="text-brand-500" />
            ورود | ثبت‌نام
          </button>

          <!-- cart -->
          <button
            type="button"
            class="group relative flex items-center gap-2.5 rounded-full bg-ink-900 py-1.5 pe-2 ps-2 text-cream-50 shadow-card transition hover:bg-ink-800 active:scale-95 sm:pe-5"
            aria-label="باز کردن سبد خرید"
            @click="shop.openCart()"
          >
            <span class="relative grid h-9 w-9 place-items-center rounded-full bg-brand-500 text-white transition-transform group-hover:-rotate-6">
              <ShoppingBag :size="18" />
              <span
                v-if="shop.cartCount > 0"
                class="absolute -start-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-cream-50 px-1 text-[11px] font-extrabold text-ink-900 shadow-sm"
              >
                {{ faNumber(shop.cartCount) }}
              </span>
            </span>
            <span class="hidden flex-col items-start leading-tight sm:flex">
              <span class="text-[10px] font-medium text-cream-100/60">سبد خرید</span>
              <span class="text-[13px] font-bold">
                {{ shop.cartCount > 0 ? `${faNumber(shop.subtotal)} تومان` : 'خالی است' }}
              </span>
            </span>
          </button>

          <!-- theme toggle (light default) -->
          <button
            type="button"
            class="grid h-11 w-11 place-items-center rounded-full border border-ink-900/10 bg-cream-50 text-ink-800 shadow-sm transition hover:border-brand-200 hover:text-brand-600 active:scale-95"
            aria-label="تغییر تم روشن و تیره"
            title="تغییر تم نمایش"
            @click="toggleTheme()"
          >
            <Sun :size="20" class="theme-icon-sun text-saffron-500" />
            <Moon :size="19" class="theme-icon-moon text-ink-700" />
          </button>

          <!-- mobile menu toggle -->
          <button
            type="button"
            class="grid h-11 w-11 place-items-center rounded-full border border-ink-900/10 bg-cream-50 text-ink-900 transition hover:bg-cream-100 active:scale-95 xl:hidden"
            aria-label="باز کردن منو"
            :aria-expanded="shop.mobileMenuOpen"
            @click="shop.toggleMobileMenu()"
          >
            <Menu :size="20" />
          </button>
        </div>
      </div>
    </header>

    <!-- mobile menu -->
    <Teleport to="body">
      <div v-if="shop.mobileMenuOpen" class="fixed inset-0 z-[80] xl:hidden" role="dialog" aria-modal="true" aria-label="منوی موبایل">
        <div class="scrim absolute inset-0 animate-fade-in backdrop-blur-sm" @click="shop.closeMobileMenu()"></div>
        <aside class="absolute inset-y-0 right-0 flex w-[88%] max-w-sm animate-drawer-in-right flex-col overflow-y-auto rounded-l-[34px] bg-cream-50 p-6 shadow-lift">
          <div class="flex items-center justify-between">
            <BrandLogo :size="40" />
            <button
              type="button"
              class="grid h-10 w-10 place-items-center rounded-full bg-cream-100 text-ink-900 shadow-card transition hover:rotate-90"
              aria-label="بستن منو"
              @click="shop.closeMobileMenu()"
            >
              <X :size="19" />
            </button>
          </div>

          <!-- account card -->
          <div v-if="shop.user" class="mt-6 rounded-[26px] bg-ink-900 p-4 text-cream-50">
            <div class="flex items-center gap-3">
              <span class="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-brand-400 to-brand-600 text-base font-extrabold text-white">
                {{ shop.user.name.trim().charAt(0) || 'ک' }}
              </span>
              <div class="min-w-0 flex-1">
                <p class="truncate text-sm font-extrabold">{{ shop.user.name }}</p>
                <p class="mt-0.5 text-[11px] text-cream-100/60" dir="ltr">{{ shop.user.phone }}</p>
              </div>
            </div>
            <div class="mt-3.5 grid grid-cols-2 gap-2">
              <button
                type="button"
                class="inline-flex items-center justify-center gap-1.5 rounded-xl bg-white/10 py-2.5 text-[11.5px] font-bold text-cream-50 transition hover:bg-white/20"
                @click="openAccountFromMenu('orders')"
              >
                <Package :size="14" class="text-saffron-300" />
                سفارش‌های من
              </button>
              <button
                type="button"
                class="inline-flex items-center justify-center gap-1.5 rounded-xl bg-white/10 py-2.5 text-[11.5px] font-bold text-cream-50 transition hover:bg-white/20"
                @click="openAccountFromMenu('track')"
              >
                <Search :size="14" class="text-saffron-300" />
                پیگیری سفارش
              </button>
            </div>
          </div>
          <div v-else class="mt-6 rounded-[26px] border border-brand-100 bg-gradient-to-l from-brand-50 to-saffron-100/70 p-4">
            <p class="text-[13px] font-extrabold text-ink-900">به پخش پرویز نیا خوش اومدی!</p>
            <p class="mt-1 text-[11.5px] leading-6 text-ink-500">وارد حسابت شو تا سفارش‌هات رو پیگیری کنی و سریع‌تر خرید کنی.</p>
            <div class="mt-3 grid grid-cols-2 gap-2">
              <button
                type="button"
                class="inline-flex items-center justify-center gap-1.5 rounded-xl bg-ink-900 py-2.5 text-xs font-bold text-cream-50 transition hover:bg-ink-800 active:scale-95"
                @click="openAuthFromMenu('login')"
              >
                <LogIn :size="14" />
                ورود
              </button>
              <button
                type="button"
                class="inline-flex items-center justify-center gap-1.5 rounded-xl border border-ink-900/10 bg-cream-50 py-2.5 text-[13px] font-bold text-ink-800 transition hover:border-ink-900/25 active:scale-95"
                @click="openAuthFromMenu('register')"
              >
                <UserRound :size="14" class="text-brand-500" />
                ثبت‌نام
              </button>
            </div>
          </div>

          <!-- mobile search -->
          <div class="relative mt-6">
            <Search :size="17" class="pointer-events-none absolute start-4 top-1/2 -translate-y-1/2 text-ink-400" />
            <input
              v-model="shop.query"
              type="search"
              placeholder="جستجو در محصولات…"
              aria-label="جستجو در محصولات"
              class="w-full rounded-2xl border border-ink-900/10 bg-cream-50 py-3.5 pe-4 ps-11 text-[15px] text-ink-900 outline-none transition placeholder:text-ink-400 focus:border-brand-400 focus:ring-4 focus:ring-brand-100/60"
              @keydown.enter="onSearchEnter"
            />
          </div>

          <nav class="mt-6 flex flex-col gap-1.5" aria-label="ناوبری موبایل">
            <template v-if="isHome">
              <button
                v-for="link in navLinks"
                :key="link.id"
                type="button"
                class="flex items-center justify-between rounded-2xl bg-cream-100 px-4 py-3.5 text-base font-bold text-ink-800 transition hover:bg-cream-200"
                @click="go(link.id)"
              >
                <span>{{ link.label }}</span>
                <ChevronLeft :size="18" class="text-ink-400" />
              </button>
            </template>
            <template v-else>
              <NuxtLink
                v-for="link in navLinks"
                :key="link.id"
                :to="link.to"
                class="flex items-center justify-between rounded-2xl bg-cream-100 px-4 py-3.5 text-base font-bold text-ink-800 transition hover:bg-cream-200"
                @click="shop.closeMobileMenu()"
              >
                <span>{{ link.label }}</span>
                <ChevronLeft :size="18" class="text-ink-400" />
              </NuxtLink>
            </template>
          </nav>

          <div class="mt-5 flex items-center gap-2 rounded-2xl bg-saffron-100 px-4 py-3 text-xs leading-6 text-ink-700">
            <Sparkles :size="16" class="shrink-0 text-saffron-500" />
            <span>
              ارسال رایگان است؛ فقط هزینهٔ بسته‌بندی
              {{ shop.packagingFee > 0 ? `${faNumber(shop.packagingFee)} تومان` : 'رایگان' }}
              به سفارش اضافه می‌شود.
            </span>
          </div>

          <div class="mt-auto space-y-3 pt-6">
            <button
              type="button"
              class="flex w-full items-center justify-center gap-2 rounded-2xl bg-brand-500 py-4 text-[15px] font-bold text-white shadow-glow transition hover:bg-brand-600 active:scale-[.98]"
              @click="shop.openCart()"
            >
              <ShoppingBag :size="18" />
              مشاهده سبد خرید
              <span v-if="shop.cartCount > 0" class="rounded-full bg-white/25 px-2 py-0.5 text-[11px] font-extrabold text-white">
                {{ faNumber(shop.cartCount) }}
              </span>
            </button>
            <NuxtLink
              v-if="!isHome"
              to="/products"
              class="flex w-full items-center justify-center gap-2 rounded-2xl border border-ink-900/10 bg-cream-50 py-3.5 text-[15px] font-semibold text-ink-800 transition hover:bg-cream-100"
              @click="shop.closeMobileMenu()"
            >
              <LayoutGrid :size="17" class="text-brand-500" />
              دیدن همهٔ محصولات
            </NuxtLink>
            <button
              v-else
              type="button"
              class="flex w-full items-center justify-center gap-2 rounded-2xl border border-ink-900/10 bg-cream-50 py-3.5 text-[15px] font-semibold text-ink-800 transition hover:bg-cream-100"
              @click="go('products')"
            >
              <LayoutGrid :size="17" class="text-brand-500" />
              دیدن همهٔ محصولات
            </button>
            <NuxtLink
              to="/panel"
              class="flex w-full items-center justify-center gap-2 rounded-2xl py-2.5 text-[12px] font-bold text-ink-500 transition hover:text-brand-600"
              @click="shop.closeMobileMenu()"
            >
              <LayoutDashboard :size="15" />
              ورود به پنل مدیریت فروشگاه
            </NuxtLink>
          </div>
        </aside>
      </div>
    </Teleport>
</template>
