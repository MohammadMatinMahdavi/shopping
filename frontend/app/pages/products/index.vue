<script setup lang="ts">
import { computed } from 'vue';
import { ChevronDown, LayoutGrid } from 'lucide-vue-next';
import ProductCard from '~/components/ProductCard.vue';
import { useCatalogListing, paginateProducts, useSortedProducts } from '~/composables/useCatalogListing';
import { breadcrumbSchema, collectionPageSchema, itemListSchema } from '~/lib/schema';
import { categoryPath } from '~/lib/urls';
import { faNumber } from '~/lib/format';
import { useShopStore } from '~/stores/shop';

const PER_PAGE = 12;

const config = useRuntimeConfig();
const siteUrl = String(config.public.siteUrl || '');
const shop = useShopStore();
const { products, ok } = await useCatalog();

const { sort, page, setSort, pagePath, options } = useCatalogListing('featured');
const categories = computed(() => shop.categories);

const sorted = useSortedProducts(products, sort);
const paged = computed(() => paginateProducts(sorted.value, page.value, PER_PAGE));
const items = computed(() => paged.value.items);
const currentPage = computed(() => paged.value.current);

const canonicalPath = computed(() => pagePath('/products', currentPage.value));
// A page number outside the real range falls back to canonical /products and must not be indexed.
const robots = computed(() => (page.value !== currentPage.value ? 'noindex, follow' : undefined));
const title = computed(() =>
  currentPage.value > 1
    ? `صفحهٔ ${faNumber(currentPage.value)} | خرید آنلاین چیپس، پفک، شکلات و غلات`
    : 'خرید آنلاین چیپس، پفک، شکلات و غلات',
);
const description = computed(() => {
  const names = products.value.slice(0, 3).map((product) => product.name);
  const more = products.value.length > names.length ? ' و دیگر خوراکی‌ها' : '';
  const list = names.length ? ` شامل ${names.join('، ')}${more}` : '';
  const text = `فهرست کامل محصولات پخش پرویز نیا${list}؛ قیمت شفاف، پرداخت امن و ارسال به سراسر کشور.`;
  return text.length <= 160 ? text : `${text.slice(0, 157).trimEnd()}…`;
});

usePageSeo({ title, description, path: canonicalPath, robots, type: 'website' });

const breadcrumbs = [
  { name: 'خانه', path: '/' },
  { name: 'محصولات', path: '/products' },
];

useJsonLd(
  () => [
    breadcrumbSchema(breadcrumbs, siteUrl),
    collectionPageSchema({
      siteUrl,
      path: canonicalPath.value,
      name: 'همهٔ محصولات پخش پرویز نیا',
      description: description.value,
    }),
    ...(items.value.length
      ? [
          itemListSchema(items.value, {
            siteUrl,
            name: currentPage.value > 1 ? `محصولات پخش پرویز نیا – صفحهٔ ${currentPage.value}` : 'محصولات پخش پرویز نیا',
            description: description.value,
            listId: '/products',
          }),
        ]
      : []),
  ],
  'jsonld-products-list',
);
</script>

<template>
  <div class="relative">
    <!-- ambient background -->
    <div class="pointer-events-none absolute inset-x-0 top-0 -z-0 h-96 overflow-hidden" aria-hidden="true">
      <div class="absolute inset-0 bg-gradient-to-b from-cream-200/80 via-cream-100/40 to-transparent"></div>
      <div class="fx-blob absolute -left-24 top-6 h-72 w-72 rounded-full bg-saffron-200/45 blur-[90px]"></div>
      <div class="fx-blob absolute -right-20 top-16 h-80 w-80 rounded-full bg-brand-100/60 blur-[100px]" style="animation-delay: -8s"></div>
    </div>

    <div class="container-page relative pb-16 pt-6 sm:pt-10">
      <!-- breadcrumb -->
      <nav aria-label="مسیر صفحه" class="text-[12px] text-ink-500">
        <ol class="flex flex-wrap items-center gap-1.5">
          <li>
            <NuxtLink to="/" class="font-semibold transition hover:text-brand-600">خانه</NuxtLink>
          </li>
          <li aria-hidden="true" class="text-ink-300">/</li>
          <li aria-current="page" class="font-bold text-ink-800">محصولات</li>
        </ol>
      </nav>

      <!-- page header -->
      <header class="mt-6 max-w-2xl">
        <span class="inline-flex items-center gap-2 rounded-full bg-brand-50 px-3.5 py-1.5 text-xs font-bold text-brand-600">
          <LayoutGrid :size="14" />
          فروشگاه پخش پرویز نیا
        </span>
        <h1 class="mt-3 text-3xl font-extrabold leading-tight text-ink-900 sm:text-[38px]">
          همهٔ محصولات پخش پرویز نیا
        </h1>
        <p class="mt-3 text-base leading-8 text-ink-500">
          تمام چیپس‌ها، پفک‌ها، اسنک‌ها، شکلات‌ها، بیسکویت‌ها و غلات صبحانهٔ پخش پرویز نیا در یک صفحه؛ دسته‌بندی مورد
          علاقه‌ات را انتخاب کن، قیمت‌ها را مقایسه کن و سفارشت را با پرداخت امن و ارسال به سراسر کشور ثبت کن.
        </p>
        <p v-if="ok" class="mt-2 text-[13.5px] font-semibold text-ink-500">
          {{ faNumber(products.length) }} محصول در {{ faNumber(categories.length) }} دسته‌بندی
        </p>
      </header>

      <!-- category links -->
      <nav v-if="categories.length" aria-label="دسته‌بندی محصولات" class="mt-6 flex flex-wrap gap-2">
        <NuxtLink
          v-for="cat in categories"
          :key="cat.name"
          :to="categoryPath(cat.name)"
          class="inline-flex items-center gap-2 rounded-full border border-ink-900/[.06] bg-cream-50 px-4 py-2.5 text-sm font-bold text-ink-700 shadow-card transition hover:border-brand-200 hover:text-brand-600"
        >
          {{ cat.name }}
          <span class="rounded-full bg-cream-100 px-1.5 py-0.5 text-[10.5px] font-bold text-ink-500">{{ faNumber(cat.count) }}</span>
        </NuxtLink>
      </nav>

      <!-- toolbar -->
      <div class="mt-7 flex flex-wrap items-center justify-between gap-3 rounded-[24px] border border-ink-900/[.05] bg-cream-50/80 p-3 shadow-card backdrop-blur">
        <p class="ps-2 text-[13.5px] font-semibold text-ink-600">
          <template v-if="ok">
            نمایش {{ faNumber(items.length) }} محصول از {{ faNumber(sorted.length) }} محصول
          </template>
          <template v-else>فهرست محصولات</template>
        </p>
        <div class="relative">
          <select
            :value="sort"
            aria-label="مرتب‌سازی محصولات"
            class="cursor-pointer appearance-none rounded-full border border-ink-900/10 bg-cream-50 py-2.5 pe-9 ps-4 text-[13px] font-semibold text-ink-700 outline-none transition hover:border-ink-900/20 focus:border-brand-400 focus:ring-4 focus:ring-brand-100/60"
            @change="setSort(($event.target as HTMLSelectElement).value)"
          >
            <option v-for="option in options" :key="option.value" :value="option.value" :selected="option.value === sort">{{ option.label }}</option>
          </select>
          <ChevronDown :size="15" class="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 text-ink-500" />
        </div>
      </div>

      <!-- states -->
      <div
        v-if="!ok && products.length === 0"
        class="mx-auto mt-8 max-w-md rounded-[32px] border border-ink-900/5 bg-cream-50 p-8 text-center shadow-card"
        role="alert"
      >
        <h2 class="text-lg font-extrabold text-ink-900">ارتباط با سرور برقرار نشد</h2>
        <p class="mt-2 text-sm leading-7 text-ink-500">در حال حاضر فهرست محصولات در دسترس نیست. لطفاً کمی بعد دوباره تلاش کن.</p>
      </div>
      <div
        v-else-if="items.length === 0"
        class="mx-auto mt-8 max-w-md rounded-[32px] border border-ink-900/5 bg-cream-50 p-8 text-center shadow-card"
      >
        <h2 class="text-lg font-extrabold text-ink-900">هنوز محصولی ثبت نشده است</h2>
        <p class="mt-2 text-sm leading-7 text-ink-500">به‌زودی محصولات خوشمزهٔ جدیدی به فروشگاه اضافه می‌شوند.</p>
      </div>
      <ul v-else class="mt-6 grid list-none grid-cols-1 gap-4 min-[480px]:grid-cols-2 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
        <li v-for="(product, index) in items" :key="product.id" class="min-w-0">
          <ProductCard :product="product" :index="index" />
        </li>
      </ul>

      <!-- pagination -->
      <nav v-if="paged.totalPages > 1" aria-label="صفحه‌بندی محصولات" class="mt-10 flex items-center justify-center gap-2">
        <NuxtLink
          v-if="currentPage > 1"
          :to="pagePath('/products', currentPage - 1)"
          rel="prev"
          class="rounded-full border border-ink-900/10 bg-cream-50 px-4 py-2.5 text-[13px] font-bold text-ink-700 transition hover:border-brand-200 hover:text-brand-600"
        >
          صفحهٔ قبل
        </NuxtLink>
        <template v-for="n in paged.totalPages" :key="n">
          <NuxtLink
            v-if="n === currentPage"
            :to="pagePath('/products', n)"
            aria-current="page"
            class="rounded-full bg-ink-900 px-4 py-2.5 text-[13px] font-extrabold text-cream-50"
          >
            {{ faNumber(n) }}
          </NuxtLink>
          <NuxtLink
            v-else
            :to="pagePath('/products', n)"
            class="rounded-full border border-ink-900/10 bg-cream-50 px-4 py-2.5 text-[13px] font-bold text-ink-700 transition hover:border-brand-200 hover:text-brand-600"
          >
            {{ faNumber(n) }}
          </NuxtLink>
        </template>
        <NuxtLink
          v-if="currentPage < paged.totalPages"
          :to="pagePath('/products', currentPage + 1)"
          rel="next"
          class="rounded-full border border-ink-900/10 bg-cream-50 px-4 py-2.5 text-[13px] font-bold text-ink-700 transition hover:border-brand-200 hover:text-brand-600"
        >
          صفحهٔ بعد
        </NuxtLink>
      </nav>
    </div>
  </div>
</template>
