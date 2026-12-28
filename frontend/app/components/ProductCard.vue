<script setup lang="ts">
import { computed } from 'vue';
import { Eye, Flame, Minus, Plus, Tag } from 'lucide-vue-next';
import ProductVisual from './ProductVisual.vue';
import { useShopStore } from '../stores/shop';
import type { Product } from '../types';
import { getImageSlug, getProductDescription } from '../data/catalog';
import { getPackBackground } from '../data/packs';
import { faNumber, toman } from '../lib/format';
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
const hasDiscount = computed(() => props.product.discount_percent > 0 && props.product.effective_price < props.product.price);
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

      <!-- crawlable product link covering the media -->
      <NuxtLink
        :to="to"
        class="absolute inset-0 z-[1] block"
        :aria-label="`مشاهدهٔ صفحهٔ ${product.name}`"
      >
        <ProductVisual
          :image-url="product.image_url"
          :name="product.name"
          :weight="product.weight_grams"
          class="pointer-events-none absolute inset-x-0 bottom-0 mx-auto w-[84%] max-w-[250px] drop-shadow-[0_24px_22px_rgba(30,24,20,.2)] transition-transform duration-500 ease-out group-hover:-rotate-2 group-hover:scale-[1.06]"
          :class="state === 'out' ? 'opacity-80 saturate-[.55]' : ''"
        />
      </NuxtLink>

      <!-- category -->
      <NuxtLink
        v-if="toCategory"
        :to="toCategory"
        class="absolute right-3 top-3 z-20 max-w-[58%] truncate rounded-full bg-cream-50/90 px-3 py-1 text-xs font-semibold text-ink-700 shadow-sm backdrop-blur transition hover:bg-cream-50 hover:text-brand-600"
      >
        {{ product.category }}
      </NuxtLink>
      <span
        v-else
        class="pointer-events-none absolute right-3 top-3 z-10 max-w-[58%] truncate rounded-full bg-cream-50/90 px-3 py-1 text-[11px] font-semibold text-ink-700 shadow-sm backdrop-blur"
      >
        تنقلات
      </span>

      <!-- discount badge -->
      <span
        v-if="hasDiscount"
        class="pointer-events-none absolute left-3 top-3 z-10 inline-flex items-center gap-1 rounded-full bg-gradient-to-l from-berry-500 to-brand-500 px-2.5 py-1 text-[11px] font-extrabold text-white shadow-[0_10px_20px_-8px_rgba(226,61,90,.8)]"
      >
        <Tag :size="11" :stroke-width="2.8" />
        {{ faNumber(product.discount_percent) }}٪ تخفیف
      </span>

      <!-- stock badges -->
      <span
        v-if="state === 'out'"
        class="pointer-events-none absolute bottom-3 right-3 z-10 rounded-full bg-ink-900/85 px-3 py-1.5 text-[11px] font-bold text-cream-50 backdrop-blur"
      >
        فعلاً ناموجود
      </span>
      <span
        v-else-if="state === 'low'"
        class="pointer-events-none absolute bottom-3 right-3 z-10 inline-flex items-center gap-1 rounded-full bg-cream-50/95 px-2.5 py-1 text-[11px] font-extrabold text-berry-600 shadow-sm backdrop-blur"
      >
        <Flame :size="12" :stroke-width="2.6" />
        فقط {{ faNumber(product.stock) }} عدد باقی مانده
      </span>

      <!-- quick view -->
      <button
        v-if="state !== 'out'"
        type="button"
        class="absolute bottom-3 left-3 z-20 inline-flex items-center gap-1.5 rounded-full bg-ink-900/85 px-3.5 py-2 text-[12px] font-semibold text-cream-50 shadow-card backdrop-blur transition hover:bg-ink-900 focus-visible:opacity-100 active:scale-95 sm:opacity-0 sm:group-hover:opacity-100"
        :aria-label="`مشاهدهٔ سریع ${product.name}`"
        @click="shop.openQuickView(product.id)"
      >
        <Eye :size="14" />
        مشاهدهٔ سریع
      </button>
    </div>

    <!-- content -->
    <div class="flex flex-1 flex-col px-2 pb-2 pt-4">
      <div class="flex items-start justify-between gap-2">
        <h3 class="text-[17.5px] font-extrabold leading-7 text-ink-900 sm:text-[18.5px]">
          <NuxtLink :to="to" class="transition hover:text-brand-600">{{ product.name }}</NuxtLink>
        </h3>
        <span
          v-if="product.weight_grams"
          class="mt-1 shrink-0 rounded-full bg-cream-100 px-2 py-0.5 text-xs font-medium text-ink-500"
        >
          {{ faNumber(product.weight_grams) }} گرم
        </span>
      </div>
      <p class="line-clamp-2 mt-1.5 text-[13.5px] leading-7 text-ink-500">{{ description }}</p>

      <div class="mt-auto flex items-end justify-between gap-2 pt-4">
        <div class="flex flex-col leading-tight">
          <span class="flex items-center gap-1.5 text-[11.5px] text-ink-400">
            قیمت
            <span v-if="hasDiscount" class="text-ink-300 line-through decoration-berry-400/70 decoration-[1.5px]">
              {{ faNumber(product.price) }}
            </span>
          </span>
          <span class="text-[22px] font-extrabold" :class="hasDiscount ? 'text-brand-600' : 'text-ink-900'">
            {{ faNumber(product.effective_price) }}
            <span class="text-[12.5px] font-medium text-ink-500">تومان</span>
          </span>
        </div>

        <template v-if="state !== 'out'">
          <!-- in-cart stepper -->
          <div
            v-if="qty > 0"
            class="flex items-center gap-0.5 rounded-full bg-ink-900 p-1 text-cream-50 shadow-card"
          >
            <button
              type="button"
              class="grid h-9 w-9 place-items-center rounded-full transition hover:bg-white/10 active:scale-90"
              :aria-label="`کاهش تعداد ${product.name}`"
              @click="shop.setQuantity(product.id, qty - 1)"
            >
              <Minus :size="16" />
            </button>
            <span class="w-6 text-center text-sm font-extrabold">{{ faNumber(qty) }}</span>
            <button
              type="button"
              class="grid h-9 w-9 place-items-center rounded-full bg-brand-500 transition hover:bg-brand-600 active:scale-90 disabled:opacity-40 disabled:hover:bg-brand-500"
              :disabled="qty >= product.stock"
              :aria-label="`افزایش تعداد ${product.name}`"
              @click="shop.setQuantity(product.id, qty + 1)"
            >
              <Plus :size="16" />
            </button>
          </div>

          <!-- add button -->
          <button
            v-else
            type="button"
            class="fx-shine group/btn inline-flex items-center gap-2 rounded-full bg-gradient-to-l from-brand-600 to-brand-500 py-1.5 pe-1.5 ps-4 text-[15px] font-bold text-white shadow-glow transition hover:brightness-105 active:scale-95"
            :aria-label="`افزودن ${product.name} به سبد خرید`"
            @click="shop.addItem(product.id)"
          >
            افزودن
            <span
              class="grid h-8 w-8 place-items-center rounded-full bg-white/20 transition-transform duration-300 group-hover/btn:rotate-90"
            >
              <Plus :size="16" />
            </span>
          </button>
        </template>

        <button
          v-else
          type="button"
          disabled
          class="rounded-full bg-cream-200 px-4 py-2.5 text-[13px] font-semibold text-ink-400"
        >
          ناموجود
        </button>
      </div>
    </div>
    <span class="sr-only">{{ toman(product.effective_price) }}</span>
  </article>
</template>
