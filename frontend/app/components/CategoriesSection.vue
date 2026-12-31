<script setup lang="ts">
import { computed } from 'vue';
import { ArrowLeft } from 'lucide-vue-next';
import ProductVisual from './ProductVisual.vue';
import { useShopStore } from '../stores/shop';
import { getImageSlug } from '../data/catalog';
import { getPackBackground } from '../data/packs';
import { faNumber } from '../lib/format';
import { categoryPath } from '../lib/urls';

const shop = useShopStore();

interface CategoryCard {
  key: string;
  title: string;
  subtitle: string;
  imageUrl: string | null;
  slug: string | null;
  bgFrom: string;
  bgTo: string;
  dark: boolean;
  to: string;
}

const cards = computed<CategoryCard[]>(() => {
  const firstProduct = shop.products[0];
  const all: CategoryCard = {
    key: 'all',
    title: 'همهٔ محصولات',
    subtitle: `${faNumber(shop.products.length)} محصول متنوع`,
    imageUrl: firstProduct?.image_url ?? null,
    slug: getImageSlug(firstProduct?.image_url),
    bgFrom: '#221B16',
    bgTo: '#3B2E25',
    dark: true,
    to: '/products',
  };
  const categoryCards = shop.categories.map<CategoryCard>((cat) => {
    const first = shop.products.find((p) => p.category === cat.name);
    const slug = getImageSlug(first?.image_url);
    const bg = getPackBackground(slug);
    return {
      key: cat.name,
      title: cat.name,
      subtitle: `${faNumber(cat.count)} محصول`,
      imageUrl: first?.image_url ?? null,
      slug,
      bgFrom: bg.from,
      bgTo: bg.to,
      dark: false,
      to: categoryPath(cat.name),
    };
  });
  return [all, ...categoryCards];
});
</script>

<template>
  <section id="categories" class="relative scroll-mt-28 py-10 sm:py-14">
    <div class="container-page">
      <div v-reveal class="mb-8 text-center">
        <span class="inline-flex items-center gap-2 rounded-full bg-cream-50 px-4 py-2 text-[13px] font-bold text-brand-600 shadow-card ring-1 ring-ink-900/[.06]">
          <span class="relative flex h-1.5 w-1.5">
            <span class="fx-ping text-brand-500"></span>
            <span class="relative inline-flex h-1.5 w-1.5 rounded-full bg-brand-500"></span>
          </span>
          دسته‌بندی‌ها
        </span>
        <h2 class="mt-3 text-[28px] font-extrabold leading-tight text-ink-900 sm:text-[36px]">دنبال چی می‌گردی؟</h2>
        <p class="mx-auto mt-2 max-w-md text-[15px] leading-8 text-ink-500">
          یه دسته‌بندی رو انتخاب کن تا سریع‌تر به خوشمزه‌ترین‌ها برسی.
        </p>
      </div>

      <div class="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-5">
        <NuxtLink
          v-for="(card, index) in cards"
          :key="card.key"
          v-reveal="index * 60"
          :to="card.to"
          class="panel-dark fx-glow-card fx-sheen group relative flex min-h-[178px] flex-col items-start justify-between overflow-hidden rounded-[28px] border border-white/10 p-5 text-start text-cream-50 shadow-card transition-all duration-300 hover:-translate-y-1.5 hover:shadow-lift sm:min-h-[200px] sm:p-6"
          :style="{ background: `linear-gradient(140deg, ${card.bgFrom}, ${card.bgTo})` }"
        >
          <!-- decorations -->
          <span class="pointer-events-none absolute inset-0 bg-dots opacity-30" aria-hidden="true"></span>
          <span class="pointer-events-none absolute -bottom-12 -left-8 h-40 w-40 rounded-full bg-white/20" aria-hidden="true"></span>
          <span class="pointer-events-none absolute -top-10 -right-8 h-28 w-28 rounded-full bg-white/15" aria-hidden="true"></span>

          <!-- product visual loaded from the database -->
          <ProductVisual
            :image-url="card.imageUrl"
            :name="card.title"
            :slug="card.slug"
            class="pointer-events-none absolute -bottom-3 -left-2 h-[58%] w-[44%] max-w-[150px] drop-shadow-[0_20px_18px_rgba(30,24,20,.22)] transition-transform duration-500 ease-out group-hover:-rotate-3 group-hover:scale-110"
          />

          <!-- copy -->
          <span class="relative z-10 block max-w-[64%]">
            <span class="block text-[17px] font-extrabold leading-7 sm:text-xl">{{ card.title }}</span>
            <span class="mt-1 block text-xs font-medium opacity-80 sm:text-[13px]">{{ card.subtitle }}</span>
          </span>

          <span
            class="relative z-10 grid h-10 w-10 place-items-center rounded-full bg-white/15 text-cream-50 backdrop-blur transition-all duration-300 group-hover:-translate-x-1.5 group-hover:bg-brand-500"
            aria-hidden="true"
          >
            <ArrowLeft :size="18" />
          </span>
        </NuxtLink>
      </div>
    </div>
  </section>
</template>
