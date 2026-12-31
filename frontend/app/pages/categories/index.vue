<script setup lang="ts">
import { computed } from 'vue';
import { ArrowLeft, LayoutGrid } from 'lucide-vue-next';
import ProductVisual from '~/components/ProductVisual.vue';
import { getImageSlug } from '~/data/catalog';
import { getPackBackground } from '~/data/packs';
import { breadcrumbSchema, collectionPageSchema } from '~/lib/schema';
import { absoluteUrl, categoryPath, siteOrigin } from '~/lib/urls';
import { faNumber } from '~/lib/format';

const config = useRuntimeConfig();
const siteUrl = String(config.public.siteUrl || '');
const { products, ok } = await useCatalog();

const groups = computed(() => {
  const map = new Map<string, typeof products.value>();
  for (const product of products.value) {
    if (!product.category) continue;
    const list = map.get(product.category);
    if (list) list.push(product);
    else map.set(product.category, [product]);
  }
  return Array.from(map, ([name, list]) => {
    const slug = getImageSlug(list[0]?.image_url);
    return {
      name,
      count: list.length,
      slug,
      imageUrl: list[0]?.image_url ?? null,
      path: categoryPath(name),
      bg: getPackBackground(slug),
      preview: list.slice(0, 3).map((product) => product.name),
    };
  });
});

const title = 'دسته‌بندی‌های محصولات';
const description = computed(() => {
  const names = groups.value.map((group) => group.name);
  return names.length
    ? `دسته‌بندی‌های پخش پرویز نیا: ${names.join('، ')}؛ محصولات هر دسته را با قیمت به‌روز، مشخصات کامل و امکان خرید آنلاین ببین.`
    : 'دسته‌بندی‌های محصولات پخش پرویز نیا؛ دستهٔ مورد علاقه‌ات را انتخاب کن و محصولات آن را با قیمت به‌روز ببین.';
});

usePageSeo({ title, description: description.value, path: '/categories', type: 'website' });

const breadcrumbs = [
  { name: 'خانه', path: '/' },
  { name: 'دسته‌بندی‌ها', path: '/categories' },
];

const origin = siteOrigin(siteUrl);
const categoriesList =
  groups.value.length > 0
    ? {
        '@type': 'ItemList',
        '@id': `${origin}/categories#itemlist`,
        name: 'دسته‌بندی‌های پخش پرویز نیا',
        numberOfItems: groups.value.length,
        itemListElement: groups.value.map((group, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          url: absoluteUrl(siteUrl, group.path),
          name: group.name,
        })),
      }
    : null;

useJsonLd(
  [
    breadcrumbSchema(breadcrumbs, siteUrl),
    collectionPageSchema({ siteUrl, path: '/categories', name: 'دسته‌بندی‌های محصولات پخش پرویز نیا', description: description.value }),
    ...(categoriesList ? [categoriesList] : []),
  ],
  'jsonld-categories',
);
</script>

<template>
  <div class="relative">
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
          <li aria-current="page" class="font-bold text-ink-800">دسته‌بندی‌ها</li>
        </ol>
      </nav>

      <header class="mt-6 max-w-2xl">
        <span class="inline-flex items-center gap-2 rounded-full bg-brand-50 px-3.5 py-1.5 text-xs font-bold text-brand-600">
          <LayoutGrid :size="14" />
          دسته‌بندی‌ها
        </span>
        <h1 class="mt-3 text-3xl font-extrabold leading-tight text-ink-900 sm:text-[38px]">دسته‌بندی‌های محصولات پخش پرویز نیا</h1>
        <p class="mt-3 text-base leading-8 text-ink-500">
          از چیپس و پفک تا شکلات، بیسکویت و غلات صبحانه؛ دستهٔ مورد علاقه‌ات را انتخاب کن تا همهٔ محصولات آن را با قیمت و
          مشخصات کامل ببینی.
        </p>
      </header>

      <div
        v-if="!ok && groups.length === 0"
        class="mx-auto mt-8 max-w-md rounded-[32px] border border-ink-900/5 bg-cream-50 p-8 text-center shadow-card"
        role="alert"
      >
        <h2 class="text-lg font-extrabold text-ink-900">ارتباط با سرور برقرار نشد</h2>
        <p class="mt-2 text-sm leading-7 text-ink-500">در حال حاضر فهرست دسته‌بندی‌ها در دسترس نیست. لطفاً کمی بعد دوباره تلاش کن.</p>
      </div>
      <div
        v-else-if="groups.length === 0"
        class="mx-auto mt-8 max-w-md rounded-[32px] border border-ink-900/5 bg-cream-50 p-8 text-center shadow-card"
      >
        <h2 class="text-lg font-extrabold text-ink-900">هنوز دسته‌بندی‌ای ثبت نشده است</h2>
        <p class="mt-2 text-sm leading-7 text-ink-500">به‌زودی محصولات خوشمزهٔ جدیدی به فروشگاه اضافه می‌شوند.</p>
      </div>

      <ul v-else class="mt-8 grid list-none grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <li v-for="group in groups" :key="group.name" class="min-w-0">
          <article class="h-full">
            <NuxtLink
              :to="group.path"
              class="panel-dark fx-sheen fx-glow-card group relative flex min-h-[220px] flex-col justify-between overflow-hidden rounded-[30px] p-6 text-cream-50 shadow-card ring-1 ring-white/10 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-lift"
              :style="{ background: `linear-gradient(140deg, ${group.bg.from}, ${group.bg.to})` }"
            >
              <span class="pointer-events-none absolute inset-0 bg-dots opacity-30" aria-hidden="true"></span>
              <span class="pointer-events-none absolute -bottom-12 -left-8 h-40 w-40 rounded-full bg-white/20" aria-hidden="true"></span>

              <ProductVisual
                :image-url="group.imageUrl"
                :name="group.name"
                :slug="group.slug"
                class="pointer-events-none absolute -bottom-4 -left-3 h-[62%] w-[42%] max-w-[170px] drop-shadow-[0_20px_18px_rgba(30,24,20,.22)] transition-transform duration-500 ease-out group-hover:-rotate-3 group-hover:scale-110"
              />

              <div class="relative z-10 max-w-[62%]">
                <h2 class="text-[22px] font-extrabold leading-8">{{ group.name }}</h2>
                <p class="mt-1.5 text-[13px] font-semibold text-cream-100/80">
                  {{ faNumber(group.count) }} محصول
                </p>
                <p class="mt-2 line-clamp-2 text-[13px] leading-6 text-cream-100/65">
                  {{ group.preview.join('، ') }}
                </p>
              </div>

              <span
                class="relative z-10 mt-4 inline-flex w-fit items-center gap-1.5 rounded-full bg-white/15 px-4 py-2 text-[13px] font-bold text-cream-50 shadow-sm backdrop-blur transition-all duration-300 group-hover:-translate-x-1 group-hover:bg-brand-500"
              >
                مشاهدهٔ محصولات
                <ArrowLeft :size="14" />
              </span>
            </NuxtLink>
          </article>
        </li>
      </ul>
    </div>
  </div>
</template>
