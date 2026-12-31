<script setup lang="ts">
import { computed } from 'vue';
import { ArrowLeft, Eye, Flame, Package, ShoppingBag, Sparkles, Tag } from 'lucide-vue-next';
import ProductVisual from './ProductVisual.vue';
import { useShopStore } from '../stores/shop';
import type { Product } from '../types';
import { getImageSlug, getProductDescription } from '../data/catalog';
import { getPackBackground } from '../data/packs';
import { faNumber, formatWeight, packagingInfo, toman } from '../lib/format';
import { categoryPath, productPath } from '../lib/urls';

const props = defineProps<{
  product: Product;
  index: number;
}>();

const shop = useShopStore();
const slug = computed(() => getImageSlug(props.product.image_url));
const bg = computed(() => getPackBackground(slug.value));
const to = computed(() => productPath(props.product));
const toCategory = computed(() => (props.product.category ? categoryPath(props.product.category) : null));
const qty = computed(() => shop.quantityInCart(props.product.id));
const state = computed(() => shop.stockState(props.product));
const description = computed(() => getProductDescription(props.product));
const flavors = computed(() => props.product.flavors ?? []);
const weightLabel = computed(() => formatWeight(props.product.weight_grams));
const pack = computed(() => packagingInfo(props.product.packaging));
const packIcon = computed(() => (pack.value.kind === 'bag' ? ShoppingBag : Package));
const packTone = computed(() =>
  pack.value.kind === 'bag'
    ? 'bg-leaf-100 text-leaf-700 ring-1 ring-leaf-500/25'
    : 'bg-brand-50 text-brand-700 ring-1 ring-brand-500/25',
);
const ctaLabel = computed(() => (flavors.value.length > 1 ? 'انتخاب طعم' : 'مشاهده و خرید'));
const hasDiscount = computed(() => props.product.discount_percent > 0 && props.product.effective_price < props.product.price);

function openDetails() {
  shop.openQuickView(props.product.id);
}
</script>

<template>
  <article
    v-reveal="Math.min(index, 7) * 45"
    class="fx-glow-card fx-sheen group relative flex flex-col overflow-hidden rounded-[30px] border border-ink-900/[.06] bg-cream-50 p-3 shadow-card transition-all duration-300 hover:-translate-y-1.5 hover:border-brand-200/70 hover:shadow-lift"
  >
    <!-- media -->
    <div
      class="fx-sheen group/media relative aspect-[5/4.6] w-full overflow-hidden rounded-[24px]"
      :style="{ background: `linear-gradient(140deg, ${bg.from}, ${bg.to})` }"
    >
      <span class="pointer-events-none absolute inset-0 bg-dots opacity-40" aria-hidden="true"></span>
      <span class="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-white/30" aria-hidden="true"></span>
      <span class="pointer-events-none absolute -bottom-10 -left-6 h-32 w-32 rounded-full bg-white/20" aria-hidden="true"></span>

      <ProductVisual
        :image-url="product.image_url"
        :name="product.name"
        :weight="product.weight_grams"
        class="pointer-events-none absolute inset-x-0 bottom-0 mx-auto w-[84%] max-w-[250px] drop-shadow-[0_24px_22px_rgba(30,24,20,.2)] transition-transform duration-500 ease-out group-hover:-rotate-2 group-hover:scale-[1.06]"
        :class="state === 'out' ? 'opacity-80 saturate-[.55]' : ''"
      />

      <!-- clicking the product opens the details / flavor sheet -->
      <button
        type="button"
        class="absolute inset-0 z-[1] block h-full w-full cursor-pointer"
        :aria-label="`مشاهدهٔ ${product.name} و انتخاب طعم`"
        @click="openDetails"
      >
        <span class="sr-only">مشاهدهٔ {{ product.name }} و انتخاب طعم</span>
      </button>

      <!-- category + stock state -->
      <div class="pointer-events-none absolute right-3 top-3 z-10 flex max-w-[52%] flex-col items-end gap-1.5">
        <NuxtLink
          v-if="toCategory"
          :to="toCategory"
          class="pointer-events-auto max-w-full truncate rounded-full bg-cream-50/95 px-3 py-1 text-xs font-semibold text-ink-700 shadow-sm transition hover:bg-cream-50 hover:text-brand-600"
        >
          {{ product.category }}
        </NuxtLink>
        <span
          v-else
          class="max-w-full truncate rounded-full bg-cream-50/95 px-3 py-1 text-[11px] font-semibold text-ink-700 shadow-sm"
        >
          خوراکی
        </span>
        <span
          v-if="state === 'out'"
          class="rounded-full bg-ink-900/90 px-2.5 py-1 text-[11px] font-bold text-cream-50"
        >
          فعلاً ناموجود
        </span>
        <span
          v-else-if="state === 'low'"
          class="inline-flex items-center gap-1 rounded-full bg-cream-50/95 px-2.5 py-1 text-[11px] font-extrabold text-berry-600 shadow-sm"
        >
          <Flame :size="12" :stroke-width="2.6" />
          فقط {{ faNumber(product.stock) }} عدد باقی مانده
        </span>
      </div>

      <!-- discount badge -->
      <span
        v-if="hasDiscount"
        class="pointer-events-none absolute left-3 top-3 z-10 inline-flex items-center gap-1 rounded-full bg-gradient-to-l from-berry-500 to-brand-500 px-2.5 py-1 text-[11px] font-extrabold text-white shadow-[0_10px_20px_-8px_rgba(226,61,90,.8)]"
      >
        <Tag :size="11" :stroke-width="2.8" />
        {{ faNumber(product.discount_percent) }}٪ تخفیف
      </span>

      <!-- packaging badge (carton vs. bag) -->
      <span
        v-if="pack.label"
        class="pointer-events-none absolute bottom-3 right-3 z-10 inline-flex max-w-[62%] items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] font-extrabold shadow-card"
        :class="packTone"
      >
        <component :is="packIcon" :size="14" :stroke-width="2.5" class="shrink-0" />
        <span class="truncate">{{ pack.label }}</span>
      </span>

      <!-- quick view -->
      <button
        v-if="state !== 'out'"
        type="button"
        class="absolute bottom-3 left-3 z-20 inline-flex items-center gap-1.5 rounded-full bg-ink-900/85 px-3.5 py-2 text-[12px] font-semibold text-cream-50 shadow-card transition hover:bg-ink-900 focus-visible:opacity-100 active:scale-95 sm:opacity-0 sm:group-hover:opacity-100"
        :aria-label="`مشاهدهٔ سریع ${product.name}`"
        @click="openDetails"
      >
        <Eye :size="14" />
        مشاهدهٔ سریع
      </button>
    </div>

    <!-- content -->
    <div class="flex flex-1 flex-col px-2 pb-2 pt-4">
      <div class="flex items-start justify-between gap-2">
        <h3 class="text-[17.5px] font-extrabold leading-7 text-ink-900 sm:text-[18.5px]">
          <button type="button" class="text-start transition hover:text-brand-600" @click="openDetails">
            {{ product.name }}
          </button>
        </h3>
        <span
          v-if="weightLabel"
          class="mt-0.5 shrink-0 rounded-xl bg-ink-900 px-2.5 py-1 text-[11.5px] font-extrabold text-cream-50 shadow-sm"
        >
          {{ weightLabel }}
        </span>
      </div>
      <p class="line-clamp-2 mt-1.5 text-[13.5px] leading-7 text-ink-500">{{ description }}</p>

      <div class="mt-3 flex flex-wrap items-center gap-1.5 text-[11.5px] font-bold">
        <span
          v-if="pack.label"
          class="inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-[12px] font-extrabold"
          :class="packTone"
        >
          <component :is="packIcon" :size="13" :stroke-width="2.5" />
          {{ pack.label }}
        </span>
        <span
          v-if="flavors.length > 0"
          class="inline-flex items-center gap-1.5 rounded-xl bg-saffron-100 px-2.5 py-1.5 text-ink-700 ring-1 ring-saffron-500/20"
        >
          <Sparkles :size="13" class="text-saffron-500" />
          {{ flavors.length > 1 ? `${faNumber(flavors.length)} طعم` : 'تک‌طعم' }}
        </span>
        <NuxtLink
          :to="to"
          class="ms-auto inline-flex items-center gap-1 rounded-xl px-1.5 py-1 text-[11px] font-semibold text-ink-400 transition hover:text-brand-600"
        >
          جزئیات
          <ArrowLeft :size="12" />
        </NuxtLink>
      </div>

      <div class="mt-auto flex items-end justify-between gap-2 pt-3.5">
        <div class="flex flex-col leading-tight">
          <span class="flex items-center gap-1.5 text-[11.5px] text-ink-400">
            قیمت
            <span v-if="hasDiscount" class="text-ink-300 line-through decoration-berry-400/70 decoration-[1.5px]">
              {{ faNumber(product.price) }}
            </span>
          </span>
          <span class="text-[21px] font-extrabold" :class="hasDiscount ? 'text-brand-600' : 'text-ink-900'">
            {{ faNumber(product.effective_price) }}
            <span class="text-[12.5px] font-medium text-ink-500">تومان</span>
          </span>
        </div>

        <!-- No direct add-to-cart here: open the details sheet so the customer picks a flavor first. -->
        <button
          v-if="state !== 'out'"
          type="button"
          class="fx-shine group/btn inline-flex shrink-0 items-center gap-2 rounded-full bg-gradient-to-l from-brand-600 to-brand-500 py-2 pe-2 ps-3.5 text-[12.5px] font-bold text-white shadow-glow transition hover:brightness-105 active:scale-95"
          :aria-label="`مشاهدهٔ مشخصات و افزودن ${product.name} به سبد خرید`"
          @click="openDetails"
        >
          <span class="relative whitespace-nowrap">
            {{ ctaLabel }}
            <span
              v-if="qty > 0"
              class="absolute -end-4 -top-2.5 grid h-4 min-w-4 place-items-center rounded-full bg-cream-50 px-1 text-[10px] font-extrabold text-brand-600"
            >
              {{ faNumber(qty) }}
            </span>
          </span>
          <span class="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-white/20">
            <Eye :size="14" />
          </span>
        </button>
        <button
          v-else
          type="button"
          disabled
          class="rounded-full bg-cream-200 px-3.5 py-2 text-[12px] font-semibold text-ink-400"
        >
          ناموجود
        </button>
      </div>
      <p v-if="qty > 0 && state !== 'out'" class="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-leaf-600">
        <ShoppingBag :size="12" />
        {{ faNumber(qty) }} عدد از این محصول در سبدت است
      </p>
    </div>
    <span class="sr-only">{{ toman(product.effective_price) }}</span>
  </article>
</template>
