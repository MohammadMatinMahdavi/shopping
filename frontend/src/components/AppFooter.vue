<script setup lang="ts">
import { Clock, Headphones, Heart, LayoutDashboard, ShieldCheck, Truck, UserRound } from 'lucide-vue-next';
import BrandLogo from './BrandLogo.vue';
import { useShopStore } from '../stores/shop';
import { faNumber, toPersianDigits } from '../lib/format';
import { scrollToId } from '../lib/scroll';

const shop = useShopStore();

const quickLinks = [
  { id: 'hero', label: 'خانه' },
  { id: 'categories', label: 'دسته‌بندی‌ها' },
  { id: 'products', label: 'فروشگاه' },
  { id: 'why', label: 'چرا اسنک‌شاپ؟' },
];

function goCategory(name: string) {
  shop.setCategory(name);
  scrollToId('products');
}
</script>

<template>
  <footer class="relative mt-10 overflow-hidden rounded-t-[40px] bg-ink-900 pb-24 text-cream-100 md:pb-0">
    <div class="pointer-events-none absolute inset-0 bg-dots-light opacity-30" aria-hidden="true"></div>
    <div class="pointer-events-none absolute -top-24 right-1/4 h-72 w-72 rounded-full bg-brand-500/25 blur-[110px]" aria-hidden="true"></div>
    <div class="pointer-events-none absolute bottom-0 left-0 h-64 w-64 rounded-full bg-saffron-400/10 blur-[90px]" aria-hidden="true"></div>

    <div class="container-page relative pb-8 pt-14 md:pt-16">
      <div class="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1.1fr_1.25fr]">
        <!-- brand -->
        <div>
          <BrandLogo tone="light" :size="44" />
          <p class="mt-5 max-w-sm text-sm leading-8 text-cream-100/60">
            اسنک‌شاپ یه فروشگاه آنلاین برای عاشقای تنقلاته؛ جایی که می‌تونی چیپس، شکلات، آجیل و نوشیدنی‌های خوشمزه
            رو تازه، باکیفیت و با ارسال سریع سفارش بدی.
          </p>
          <div class="mt-5 flex flex-wrap gap-2">
            <span class="inline-flex items-center gap-1.5 rounded-full bg-white/[.06] px-3 py-1.5 text-[11px] font-medium text-cream-100/70">
              <Truck :size="13" class="text-brand-300" />
              ارسال به سراسر کشور
            </span>
            <span class="inline-flex items-center gap-1.5 rounded-full bg-white/[.06] px-3 py-1.5 text-[11px] font-medium text-cream-100/70">
              <ShieldCheck :size="13" class="text-leaf-200" />
              کیفیت تضمینی
            </span>
          </div>
        </div>

        <!-- quick links -->
        <div>
          <h3 class="text-sm font-extrabold text-cream-50">دسترسی سریع</h3>
          <ul class="mt-5 space-y-3 text-sm">
            <li v-for="link in quickLinks" :key="link.id">
              <button
                type="button"
                class="group inline-flex items-center gap-2 text-cream-100/60 transition hover:text-brand-300"
                @click="scrollToId(link.id)"
              >
                <span class="h-1 w-1 rounded-full bg-brand-400 transition-all group-hover:w-3"></span>
                {{ link.label }}
              </button>
            </li>
          </ul>
        </div>

        <!-- categories -->
        <div>
          <h3 class="text-sm font-extrabold text-cream-50">دسته‌بندی‌ها</h3>
          <ul class="mt-5 space-y-3 text-sm">
            <li v-for="cat in shop.categories" :key="cat.name">
              <button
                type="button"
                class="group inline-flex items-center gap-2 text-cream-100/60 transition hover:text-brand-300"
                @click="goCategory(cat.name)"
              >
                {{ cat.name }}
                <span class="rounded-full bg-white/[.07] px-1.5 py-0.5 text-[10px] font-bold text-cream-100/50">
                  {{ faNumber(cat.count) }}
                </span>
              </button>
            </li>
            <li v-if="shop.categories.length === 0" class="text-xs text-cream-100/40">به‌زودی…</li>
          </ul>
        </div>

        <!-- shopping info -->
        <div>
          <h3 class="text-sm font-extrabold text-cream-50">اطلاعات خرید</h3>
          <ul class="mt-5 space-y-4 text-[13px] leading-6 text-cream-100/60">
            <li class="flex gap-2.5">
              <Truck :size="17" class="mt-1 shrink-0 text-brand-300" />
              <span>هزینهٔ ارسال برای همهٔ سفارش‌ها ثابت و {{ faNumber(shop.shippingFee) }} تومان است.</span>
            </li>
            <li class="flex gap-2.5">
              <Clock :size="17" class="mt-1 shrink-0 text-saffron-300" />
              <span>ثبت سفارش به‌صورت آنلاین و در تمام ساعات شبانه‌روز.</span>
            </li>
            <li class="flex gap-2.5">
              <ShieldCheck :size="17" class="mt-1 shrink-0 text-leaf-200" />
              <span>پرداخت آنلاین امن از طریق درگاه زرین‌پال؛ سفارش پس از پرداخت موفق نهایی می‌شود.</span>
            </li>
            <li v-if="shop.settings.support_phone" class="flex gap-2.5">
              <Headphones :size="17" class="mt-1 shrink-0 text-saffron-300" />
              <span>
                پشتیبانی پاسخگو:
                <a :href="`tel:${shop.settings.support_phone}`" class="font-bold text-cream-50 transition hover:text-saffron-300" dir="ltr">
                  {{ toPersianDigits(shop.settings.support_phone) }}
                </a>
              </span>
            </li>
          </ul>
        </div>
      </div>

      <div
        class="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/10 py-6 text-[11px] text-cream-100/45 sm:flex-row"
      >
        <p>© ۱۴۰۵ اسنک‌شاپ. تمامی حقوق محفوظ است.</p>
        <div class="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
          <button
            type="button"
            class="inline-flex items-center gap-1.5 transition hover:text-cream-50"
            @click="shop.user ? shop.openAccount('orders') : shop.openAuth('login')"
          >
            <UserRound :size="13" />
            {{ shop.user ? 'سفارش‌های من' : 'ورود / ثبت‌نام' }}
          </button>
          <RouterLink to="/panel" class="inline-flex items-center gap-1.5 transition hover:text-cream-50">
            <LayoutDashboard :size="13" />
            پنل مدیریت فروشگاه
          </RouterLink>
          <p class="flex items-center gap-1.5">
            ساخته‌شده با
            <Heart :size="13" class="text-brand-400" />
            برای عاشقان تنقلات
          </p>
        </div>
      </div>
    </div>

    <!-- giant watermark -->
    <div class="relative h-[10.5vw] select-none overflow-hidden" aria-hidden="true">
      <div class="pointer-events-none text-center font-display text-[21vw] leading-[0.85] text-stroke-light">اسنک‌شاپ</div>
    </div>
  </footer>
</template>
