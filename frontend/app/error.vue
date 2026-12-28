<script setup lang="ts">
import { computed } from 'vue';
import { ArrowRight, Compass, Home, PackageSearch } from 'lucide-vue-next';
import type { NuxtError } from '#app';
import BrandLogo from '~/components/BrandLogo.vue';

const props = defineProps<{ error: NuxtError }>();

const statusCode = computed(() => Number(props.error?.statusCode) || 500);
const isNotFound = computed(() => statusCode.value === 404);

const title = computed(() => (isNotFound.value ? 'صفحهٔ مورد نظر پیدا نشد' : 'خطایی در فروشگاه رخ داد'));
const description = computed(() =>
  isNotFound.value
    ? 'آدرس واردشده در پخش پرویز نیا وجود ندارد یا ممکن است جابه‌جا شده باشد. از مسیرهای زیر ادامهٔ خرید را دنبال کن.'
    : 'در پردازش درخواست تو مشکلی پیش آمد. لطفاً چند لحظه بعد دوباره تلاش کن یا به صفحهٔ اصلی برگرد.',
);

useHead({
  title: `${title.value} | پخش پرویز نیا`,
  htmlAttrs: { lang: 'fa', dir: 'rtl' },
  meta: [{ name: 'robots', content: 'noindex, follow' }],
});

function goHome() {
  return clearError({ redirect: '/' });
}
function goProducts() {
  return clearError({ redirect: '/products' });
}
function goCategories() {
  return clearError({ redirect: '/categories' });
}
</script>

<template>
  <div class="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-cream-100 px-4 py-12 text-center sm:px-6" dir="rtl">
    <!-- ambient background -->
    <div class="pointer-events-none absolute inset-0" aria-hidden="true">
      <div class="fx-blob absolute -top-28 right-[-8%] h-[420px] w-[420px] rounded-full bg-saffron-300/40 blur-[110px]"></div>
      <div class="fx-blob absolute bottom-[-160px] left-[-8%] h-[440px] w-[440px] rounded-full bg-brand-200/50 blur-[120px]" style="animation-delay: -7s"></div>
      <div class="absolute right-8 top-24 hidden h-40 w-40 bg-dots opacity-50 lg:block"></div>
      <div class="absolute bottom-12 left-10 hidden h-32 w-32 bg-dots opacity-40 lg:block"></div>
    </div>

    <main class="relative w-full max-w-2xl">
      <NuxtLink to="/" aria-label="پخش پرویز نیا - صفحه اصلی" class="inline-flex">
        <BrandLogo :size="46" />
      </NuxtLink>

      <div class="mt-8 rounded-[38px] border border-ink-900/[.06] bg-cream-50/90 p-7 shadow-lift backdrop-blur sm:p-10">
        <span class="inline-flex items-center gap-2 rounded-full bg-brand-50 px-3.5 py-1.5 text-xs font-bold text-brand-600">
          <Compass :size="14" />
          {{ isNotFound ? 'خطای ۴۰۴' : `خطای ${statusCode}` }}
        </span>

        <p class="mt-5 font-display text-[76px] leading-none text-brand-500 sm:text-[104px]" aria-hidden="true">
          {{ statusCode }}
        </p>
        <h1 class="mt-4 text-2xl font-extrabold leading-[1.6] text-ink-900 sm:text-[32px]">{{ title }}</h1>
        <p class="mx-auto mt-3 max-w-lg text-[15px] leading-8 text-ink-500">{{ description }}</p>

        <div class="mt-7 flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            class="inline-flex items-center gap-2 rounded-full bg-ink-900 px-6 py-3.5 text-sm font-bold text-cream-50 shadow-card transition hover:bg-ink-800 active:scale-95"
            @click="goHome"
          >
            <Home :size="17" />
            بازگشت به صفحهٔ اصلی
          </button>
          <button
            type="button"
            class="inline-flex items-center gap-2 rounded-full border border-ink-900/10 bg-cream-50 px-6 py-3.5 text-sm font-bold text-ink-800 transition hover:border-brand-200 hover:text-brand-600 active:scale-95"
            @click="goProducts"
          >
            <PackageSearch :size="17" />
            مشاهدهٔ محصولات
          </button>
        </div>

        <div class="mt-7 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 border-t border-dashed border-ink-900/10 pt-5 text-[12.5px] font-bold">
          <button type="button" class="inline-flex items-center gap-1.5 text-brand-600 transition hover:text-brand-700" @click="goCategories">
            دسته‌بندی‌های محصولات
            <ArrowRight :size="14" class="rotate-180" />
          </button>
          <NuxtLink to="/products" class="inline-flex items-center gap-1.5 text-brand-600 transition hover:text-brand-700">
            همهٔ محصولات
            <ArrowRight :size="14" class="rotate-180" />
          </NuxtLink>
        </div>
      </div>

      <p class="mt-6 text-[11.5px] leading-6 text-ink-400">
        اگر لینک را از جای دیگری باز کرده‌ای، ممکن است آدرس آن تغییر کرده باشد. می‌توانی از منوی دسته‌بندی‌ها محصول مورد
        نظرت را پیدا کنی.
      </p>
    </main>
  </div>
</template>
