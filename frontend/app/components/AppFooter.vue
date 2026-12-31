<script setup lang="ts">
import { Clock, Headphones, Heart, Instagram, LayoutDashboard, MapPin, ShieldCheck, Truck, UserRound } from 'lucide-vue-next';
import BrandLogo from './BrandLogo.vue';
import { useShopStore } from '../stores/shop';
import { faNumber, toPersianDigits } from '../lib/format';
import { categoryPath } from '../lib/urls';

const shop = useShopStore();

// Real, crawlable URLs (every layout renders the footer, so these links are present site-wide).
const quickLinks = [
  { to: '/', label: 'خانه' },
  { to: '/categories', label: 'دسته‌بندی‌ها' },
  { to: '/products', label: 'فروشگاه' },
  { to: '/#why', label: 'چرا پخش پرویز نیا؟' },
];
</script>

<template>
  <footer class="panel-dark relative mt-10 overflow-hidden rounded-t-[40px] bg-ink-900 pb-24 text-cream-100 md:pb-0">
    <div class="pointer-events-none absolute inset-0 bg-dots-light opacity-30" aria-hidden="true"></div>
    <div class="pointer-events-none absolute -top-24 right-1/4 h-72 w-72 rounded-full bg-brand-500/25 blur-[110px]" aria-hidden="true"></div>
    <div class="pointer-events-none absolute bottom-0 left-0 h-64 w-64 rounded-full bg-saffron-400/10 blur-[90px]" aria-hidden="true"></div>

    <div class="container-page relative pb-8 pt-14 md:pt-16">
      <div class="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1.1fr_1.25fr]">
        <!-- brand -->
        <div>
          <BrandLogo tone="light" :size="52" />
          <p class="mt-5 max-w-sm text-[15px] leading-8 text-cream-100/65">
            پخش پرویز نیا یه فروشگاه آنلاین برای عاشقای خوراکی و اسنکه؛ جایی که می‌تونی چیپس، پفک، شکلات، بیسکویت و
            غلات صبحانهٔ خوشمزه رو تازه، باکیفیت و با ارسال سریع سفارش بدی.
          </p>
          <div class="mt-5 flex flex-wrap gap-2">
            <span class="inline-flex items-center gap-1.5 rounded-full bg-white/[.08] px-3.5 py-2 text-xs font-semibold text-cream-100/80">
              <Truck :size="14" class="text-brand-300" />
              ارسال رایگان به سراسر کشور
            </span>
            <span class="inline-flex items-center gap-1.5 rounded-full bg-white/[.08] px-3.5 py-2 text-xs font-semibold text-cream-100/80">
              <ShieldCheck :size="14" class="text-leaf-200" />
              کیفیت تضمینی
            </span>
          </div>
          <a
            href="https://instagram.com/Pakhsh_parviznia"
            target="_blank"
            rel="noopener noreferrer"
            class="mt-5 inline-flex items-center gap-2.5 rounded-2xl border border-white/10 bg-gradient-to-l from-brand-500/25 via-berry-500/20 to-saffron-400/20 px-4 py-2.5 text-sm font-extrabold text-cream-50 shadow-card transition hover:border-brand-300/50 hover:brightness-110"
          >
            <span class="grid h-8 w-8 place-items-center rounded-xl bg-gradient-to-br from-[#f58529] via-[#dd2a7b] to-[#8134af] text-white">
              <Instagram :size="17" />
            </span>
            <span class="flex flex-col leading-tight">
              <span class="text-[11px] font-medium text-cream-100/60">ما را در اینستاگرام دنبال کن</span>
              <span dir="ltr">@Pakhsh_parviznia</span>
            </span>
          </a>
        </div>

        <!-- quick links -->
        <div>
          <h3 class="text-base font-extrabold text-cream-50">دسترسی سریع</h3>
          <ul class="mt-5 space-y-3 text-[15px]">
            <li v-for="link in quickLinks" :key="link.to">
              <NuxtLink
                :to="link.to"
                class="group inline-flex items-center gap-2 text-cream-100/60 transition hover:text-brand-300"
              >
                <span class="h-1 w-1 rounded-full bg-brand-400 transition-all group-hover:w-3"></span>
                {{ link.label }}
              </NuxtLink>
            </li>
          </ul>
        </div>

        <!-- categories -->
        <div>
          <h3 class="text-base font-extrabold text-cream-50">دسته‌بندی‌ها</h3>
          <ul class="mt-5 space-y-3 text-[15px]">
            <li v-for="cat in shop.categories" :key="cat.name">
              <NuxtLink
                :to="categoryPath(cat.name)"
                class="group inline-flex items-center gap-2 text-cream-100/60 transition hover:text-brand-300"
              >
                {{ cat.name }}
                <span class="rounded-full bg-white/[.07] px-1.5 py-0.5 text-[10px] font-bold text-cream-100/50">
                  {{ faNumber(cat.count) }}
                </span>
              </NuxtLink>
            </li>
            <li v-if="shop.categories.length === 0" class="text-xs text-cream-100/40">به‌زودی…</li>
          </ul>
        </div>

        <!-- shopping info -->
        <div>
          <h3 class="text-base font-extrabold text-cream-50">اطلاعات خرید و تماس</h3>
          <ul class="mt-5 space-y-4 text-sm leading-7 text-cream-100/65">
            <li class="flex gap-2.5">
              <Truck :size="18" class="mt-1 shrink-0 text-brand-300" />
              <span>
                ارسال برای همهٔ سفارش‌ها در سراسر کشور <b class="font-bold text-leaf-200">رایگان</b> است؛
                هزینهٔ بسته‌بندی {{ shop.packagingFee > 0 ? `${faNumber(shop.packagingFee)} تومان` : 'رایگان' }}.
              </span>
            </li>
            <li class="flex gap-2.5">
              <Clock :size="18" class="mt-1 shrink-0 text-saffron-300" />
              <span>ثبت سفارش به‌صورت آنلاین و در تمام ساعات شبانه‌روز.</span>
            </li>
            <li class="flex gap-2.5">
              <ShieldCheck :size="18" class="mt-1 shrink-0 text-leaf-200" />
              <span>پرداخت آنلاین امن از طریق درگاه زرین‌پال؛ سفارش پس از پرداخت موفق نهایی می‌شود.</span>
            </li>
            <li class="flex gap-2.5">
              <Headphones :size="18" class="mt-1 shrink-0 text-saffron-300" />
              <span>
                پشتیبانی پاسخگو:
                <a
                  :href="`tel:${shop.settings.support_phone || '09124521230'}`"
                  class="font-extrabold text-cream-50 transition hover:text-saffron-300"
                  dir="ltr"
                >
                  {{ toPersianDigits(shop.settings.support_phone || '09124521230') }}
                </a>
              </span>
            </li>
            <li class="flex gap-2.5">
              <MapPin :size="18" class="mt-1 shrink-0 text-brand-300" />
              <span>
                <span class="block font-bold text-cream-50">فروشگاه:</span>
                قم، جاده كوه سفيد، كوچه ٢٣، نبش كوچه ٣
              </span>
            </li>
            <li class="flex gap-2.5">
              <Instagram :size="18" class="mt-1 shrink-0 text-berry-200" />
              <a
                href="https://instagram.com/Pakhsh_parviznia"
                target="_blank"
                rel="noopener noreferrer"
                class="font-bold text-cream-50 transition hover:text-berry-200"
                dir="ltr"
              >
                instagram.com/Pakhsh_parviznia
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div
        class="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/10 py-6 text-[11px] text-cream-100/45 sm:flex-row"
      >
        <p>© ۱۴۰۵ پخش پرویز نیا. تمامی حقوق محفوظ است.</p>
        <div class="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
          <button
            type="button"
            class="inline-flex items-center gap-1.5 transition hover:text-cream-50"
            @click="shop.user ? shop.openAccount('orders') : shop.openAuth('login')"
          >
            <UserRound :size="13" />
            {{ shop.user ? 'سفارش‌های من' : 'ورود / ثبت‌نام' }}
          </button>
          <NuxtLink to="/panel" class="inline-flex items-center gap-1.5 transition hover:text-cream-50">
            <LayoutDashboard :size="13" />
            پنل مدیریت فروشگاه
          </NuxtLink>
          <p class="flex items-center gap-1.5">
            ساخته‌شده با
            <Heart :size="13" class="text-brand-400" />
            برای عاشقان خوراکی و اسنک
          </p>
        </div>
      </div>
    </div>

    <!-- giant watermark -->
    <div class="relative h-[10.5vw] select-none overflow-hidden" aria-hidden="true">
      <div class="pointer-events-none text-center font-display text-[21vw] leading-[0.85] text-stroke-light">پخش پرویز نیا</div>
    </div>
  </footer>
</template>
