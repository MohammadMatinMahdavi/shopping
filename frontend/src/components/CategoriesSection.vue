<script setup lang="ts">
import { computed } from 'vue';
import { ArrowLeft } from 'lucide-vue-next';
import PackShot from './PackShot.vue';
import { useShopStore } from '../stores/shop';
import { getImageSlug } from '../data/catalog';
import { getPackBackground } from '../data/packs';
import { faNumber } from '../lib/format';
import { scrollToId } from '../lib/scroll';

const shop = useShopStore();

interface CategoryCard {
  key: string;
  title: string;
  subtitle: string;
  slug: string | null;
  bgFrom: string;
  bgTo: string;
  dark: boolean;
}

const cards = computed<CategoryCard[]>(() => {
  const all: CategoryCard = {
    key: 'all',
    title: 'همهٔ محصولات',
    subtitle: `${faNumber(shop.products.length)} محصول متنوع`,
    slug: 'popcorn',
    bgFrom: '#221B16',
    bgTo: '#3B2E25',
    dark: true,
  };
  const categoryCards = shop.categories.map<CategoryCard>((cat) => {
    const first = shop.products.find((p) => p.category === cat.name);
    const slug = getImageSlug(first?.image_url);
    const bg = getPackBackground(slug);
    return {
      key: cat.name,
      title: cat.name,
      subtitle: `${faNumber(cat.count)} محصول`,
      slug,
      bgFrom: bg.from,
      bgTo: bg.to,
      dark: false,
    };
  });
  return [all, ...categoryCards];
});

function pick(key: string) {
  shop.setCategory(key);
  scrollToId('products');
}
</script>

<template>
  <section id="categories" class="relative scroll-mt-28 py-10 sm:py-14">
    <div class="container-page">
      <div v-reveal class="mb-8 text-center">
        <span class="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-xs font-bold text-brand-600 shadow-card">
          <span class="relative flex h-1.5 w-1.5">
            <span class="fx-ping text-brand-500"></span>
            <span class="relative inline-flex h-1.5 w-1.5 rounded-full bg-brand-500"></span>
          </span>
          دسته‌بندی‌ها
        </span>
        <h2 class="mt-3 text-2xl font-extrabold text-ink-900 sm:text-[32px]">دنبال چی می‌گردی؟</h2>
        <p class="mx-auto mt-2 max-w-md text-sm leading-7 text-ink-500">
          یه دسته‌بندی رو انتخاب کن تا سریع‌تر به خوشمزه‌ترین‌ها برسی.
        </p>
      </div>

      <div class="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3">
        <button
          v-for="(card, index) in cards"
          :key="card.key"
          v-reveal="index * 60"
          type="button"
          class="fx-sheen fx-glow-card group relative flex min-h-[168px] flex-col items-start justify-between overflow-hidden rounded-[28px] p-5 text-start shadow-card transition-all duration-300 hover:-translate-y-1.5 hover:shadow-lift sm:min-h-[188px] sm:p-6"
          :class="card.dark ? 'text-cream-50' : 'text-ink-900'"
          :style="{ background: `linear-gradient(140deg, ${card.bgFrom}, ${card.bgTo})` }"
          @click="pick(card.key)"
        >
          <!-- decorations -->
          <span class="pointer-events-none absolute inset-0 bg-dots opacity-30" aria-hidden="true"></span>
          <span class="pointer-events-none absolute -bottom-12 -left-8 h-40 w-40 rounded-full bg-white/20" aria-hidden="true"></span>
          <span class="pointer-events-none absolute -top-10 -right-8 h-28 w-28 rounded-full bg-white/15" aria-hidden="true"></span>

          <!-- pack illustration -->
          <PackShot
            :slug="card.slug"
            :name="card.title"
            class="pointer-events-none absolute -bottom-3 -left-2 w-[44%] max-w-[150px] drop-shadow-[0_20px_18px_rgba(30,24,20,.22)] transition-transform duration-500 ease-out group-hover:-rotate-3 group-hover:scale-110"
          />

          <!-- copy -->
          <span class="relative z-10 block max-w-[64%]">
            <span class="block text-base font-extrabold leading-7 sm:text-lg">{{ card.title }}</span>
            <span class="mt-1 block text-[11px] font-medium opacity-70 sm:text-xs">{{ card.subtitle }}</span>
          </span>

          <span
            class="relative z-10 grid h-9 w-9 place-items-center rounded-full transition-all duration-300 group-hover:-translate-x-1.5"
            :class="card.dark ? 'bg-white/10 text-cream-50' : 'bg-white/75 text-ink-900'"
            aria-hidden="true"
          >
            <ArrowLeft :size="17" />
          </span>
        </button>
      </div>
    </div>
  </section>
</template>
