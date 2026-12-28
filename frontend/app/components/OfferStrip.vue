<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { ArrowLeft, Flame, Plus, Sparkles, Tag, Timer, Truck } from 'lucide-vue-next';
import ProductVisual from './ProductVisual.vue';
import { useShopStore } from '../stores/shop';
import { getImageSlug } from '../data/catalog';
import { getPackBackground } from '../data/packs';
import { faNumber } from '../lib/format';
import { scrollToId } from '../lib/scroll';

const shop = useShopStore();

const deals = computed(() =>
  shop.products
    .filter((p) => p.discount_percent > 0 && p.effective_price < p.price)
    .slice()
    .sort((a, b) => b.discount_percent - a.discount_percent)
    .slice(0, 6),
);

// Countdown until the end of today. The remaining time depends on the viewer's clock, so it is
// only computed after mount — rendering it during SSR caused a hydration mismatch (the client
// always hydrated a few seconds later than the server rendered).
function msUntilMidnight() {
  const now = Date.now();
  const d = new Date(now);
  const next = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1, 0, 0, 0, 0);
  return Math.max(0, next.getTime() - now);
}

const remaining = ref<number | null>(null);
let countdownTimer: number | undefined;

onMounted(() => {
  remaining.value = msUntilMidnight();
  countdownTimer = window.setInterval(() => {
    remaining.value = msUntilMidnight();
  }, 1000);
});

onBeforeUnmount(() => {
  if (countdownTimer) window.clearInterval(countdownTimer);
});

const countdown = computed(() => {
  const total = remaining.value === null ? null : Math.floor(remaining.value / 1000);
  return [
    { label: 'ساعت', value: total === null ? null : Math.floor(total / 3600) },
    { label: 'دقیقه', value: total === null ? null : Math.floor((total % 3600) / 60) },
    { label: 'ثانیه', value: total === null ? null : total % 60 },
  ];
});

function backgroundFor(imageUrl: string | null) {
  return getPackBackground(getImageSlug(imageUrl));
}

function qtyInCart(productId: number) {
  return shop.quantityInCart(productId);
}
</script>

<template>
  <section v-if="deals.length > 0" id="offers" class="panel-dark section-dark relative scroll-mt-28 py-8 sm:py-12">
    <div class="container-page">
      <div
        v-reveal
        class="fx-border-glow relative overflow-hidden rounded-[36px] bg-ink-900 px-5 py-8 text-cream-50 shadow-lift sm:px-8 sm:py-10 lg:px-10"
      >
        <!-- ambient decorations -->
        <div class="pointer-events-none absolute inset-0 bg-dots-light opacity-25" aria-hidden="true"></div>
        <div class="fx-noise pointer-events-none absolute inset-0" aria-hidden="true"></div>
        <div class="fx-blob pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-brand-500/35 blur-[90px]" aria-hidden="true"></div>
        <div class="fx-blob pointer-events-none absolute -bottom-24 left-1/4 h-64 w-64 rounded-full bg-saffron-400/20 blur-[90px]" style="animation-delay: -7s" aria-hidden="true"></div>
        <Sparkles class="fx-twinkle pointer-events-none absolute left-10 top-8 h-5 w-5 text-saffron-300/80" aria-hidden="true" />
        <Sparkles class="fx-twinkle pointer-events-none absolute bottom-10 right-14 hidden h-4 w-4 text-brand-300/80 sm:block" style="animation-delay: -1.6s" aria-hidden="true" />
        <span class="fx-twinkle pointer-events-none absolute right-1/3 top-12 hidden h-2 w-2 rotate-45 rounded-[2px] bg-saffron-300/80 sm:block" style="animation-delay: -0.8s" aria-hidden="true"></span>

        <div class="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <span class="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-[11px] font-bold text-saffron-300 backdrop-blur">
              <Flame :size="13" />
              پیشنهادهای داغ امروز
              <span class="relative flex h-1.5 w-1.5">
                <span class="fx-ping text-saffron-300"></span>
                <span class="relative inline-flex h-1.5 w-1.5 rounded-full bg-saffron-300"></span>
              </span>
            </span>
            <h2 class="mt-3 font-display text-[32px] leading-[1.4] text-cream-50 sm:text-[42px]">
              تخفیف‌های <span class="fx-text-gradient">خوشمزه</span>، فقط تا پایان امشب!
            </h2>
            <p class="mt-2 max-w-xl text-sm leading-7 text-cream-100/65">
              روی خوشمزه‌ترین تنقلات پخش پرویز نیا تخفیف خورده؛ قبل از تموم شدن موجودی، سهمت رو بردار.
            </p>
          </div>

          <!-- countdown -->
          <div class="flex items-center gap-3">
            <span class="hidden items-center gap-2 text-[11px] font-semibold text-cream-100/60 sm:flex">
              <Timer :size="15" class="text-saffron-300" />
              پایان پیشنهاد تا:
            </span>
            <div class="flex items-center gap-1.5" dir="ltr" role="timer" aria-label="زمان باقی‌مانده تا پایان تخفیف‌ها">
              <template v-for="(unit, index) in countdown" :key="unit.label">
                <span
                  v-if="index > 0"
                  class="pb-4 text-lg font-extrabold text-cream-100/30"
                >:</span>
                <span class="flex flex-col items-center">
                  <span class="grid h-12 w-12 place-items-center rounded-2xl bg-white/10 text-xl font-extrabold tabular-nums text-cream-50 shadow-inner backdrop-blur sm:h-14 sm:w-14 sm:text-2xl">
                    {{ unit.value === null ? '--' : faNumber(unit.value).padStart(2, '۰') }}
                  </span>
                  <span class="mt-1.5 text-[10px] font-medium text-cream-100/50">{{ unit.label }}</span>
                </span>
              </template>
            </div>
          </div>
        </div>

        <!-- deal cards -->
        <div class="no-scrollbar relative -mx-5 mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-3">
          <article
            v-for="product in deals"
            :key="product.id"
            class="fx-glow-card group relative flex w-[270px] shrink-0 snap-start flex-col overflow-hidden rounded-[28px] bg-cream-50 p-3 text-ink-900 shadow-[0_24px_50px_-24px_rgba(0,0,0,.6)] transition-transform duration-300 hover:-translate-y-1.5 sm:w-auto"
          >
            <button
              type="button"
              class="fx-sheen relative block aspect-[5/3.4] w-full overflow-hidden rounded-[22px] text-right"
              :style="{
                background: `linear-gradient(140deg, ${backgroundFor(product.image_url).from}, ${backgroundFor(product.image_url).to})`,
              }"
              :aria-label="`مشاهدهٔ سریع ${product.name}`"
              @click="shop.openQuickView(product.id)"
            >
              <span class="pointer-events-none absolute inset-0 bg-dots opacity-35" aria-hidden="true"></span>
              <span class="pointer-events-none absolute -right-6 -top-8 h-24 w-24 rounded-full bg-white/30" aria-hidden="true"></span>

              <ProductVisual
                :image-url="product.image_url"
                :name="product.name"
                :weight="product.weight_grams"
                class="pointer-events-none absolute -bottom-2 left-1/2 w-[56%] max-w-[170px] -translate-x-1/2 drop-shadow-[0_20px_18px_rgba(30,24,20,.25)] transition-transform duration-500 group-hover:-rotate-3 group-hover:scale-105"
              />

              <span
                class="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-gradient-to-l from-berry-500 to-brand-500 px-2.5 py-1 text-[11px] font-extrabold text-white shadow-[0_10px_20px_-8px_rgba(226,61,90,.85)]"
              >
                <Tag :size="11" :stroke-width="2.8" />
                {{ faNumber(product.discount_percent) }}٪
              </span>

              <span
                v-if="product.stock <= 0"
                class="absolute bottom-3 left-3 rounded-full bg-ink-900/85 px-3 py-1 text-[10.5px] font-bold text-cream-50 backdrop-blur"
              >
                ناموجود
              </span>
              <span
                v-else-if="product.stock <= 8"
                class="absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-1 text-[10.5px] font-extrabold text-berry-600 shadow-sm backdrop-blur"
              >
                <Flame :size="11" />
                فقط {{ faNumber(product.stock) }} عدد
              </span>
            </button>

            <div class="flex flex-1 flex-col px-1.5 pb-1 pt-3.5">
              <div class="flex items-start justify-between gap-2">
                <h3 class="truncate text-[15.5px] font-extrabold text-ink-900">{{ product.name }}</h3>
                <span
                  v-if="product.weight_grams"
                  class="mt-0.5 shrink-0 rounded-full bg-cream-200 px-2 py-0.5 text-[10px] font-semibold text-ink-500"
                >
                  {{ faNumber(product.weight_grams) }} گرم
                </span>
              </div>

              <div class="mt-3 flex items-end justify-between gap-2">
                <div class="flex flex-col leading-tight">
                  <span class="text-[11px] font-medium text-ink-400 line-through decoration-berry-400/70 decoration-[1.5px]">
                    {{ faNumber(product.price) }} تومان
                  </span>
                  <span class="text-[21px] font-extrabold text-brand-600">
                    {{ faNumber(product.effective_price) }}
                    <span class="text-[11px] font-medium text-ink-500">تومان</span>
                  </span>
                </div>

                <button
                  v-if="product.stock > 0"
                  type="button"
                  class="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-ink-900 text-cream-50 shadow-card transition hover:bg-brand-500 active:scale-90"
                  :aria-label="`افزودن ${product.name} به سبد خرید`"
                  @click="shop.addItem(product.id)"
                >
                  <Plus :size="19" :stroke-width="2.5" />
                </button>
                <span
                  v-else
                  class="rounded-full bg-cream-200 px-3 py-2 text-[11px] font-bold text-ink-400"
                >
                  ناموجود
                </span>
              </div>

              <p v-if="qtyInCart(product.id) > 0" class="mt-2 text-[10.5px] font-semibold text-leaf-600">
                {{ faNumber(qtyInCart(product.id)) }} عدد از این محصول در سبدت هست
              </p>
            </div>
          </article>
        </div>

        <div class="relative mt-7 flex flex-wrap items-center justify-between gap-3">
          <div class="flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] font-medium text-cream-100/60">
            <span class="inline-flex items-center gap-1.5">
              <Truck :size="14" class="text-brand-300" />
              ارسال به سراسر کشور
            </span>
            <span class="hidden sm:inline">تخفیف روی همهٔ اقلام موجود اعمال می‌شود.</span>
          </div>
          <button
            type="button"
            class="fx-shine group inline-flex items-center gap-2 rounded-full bg-white/[.08] px-5 py-2.5 text-xs font-bold text-cream-50 backdrop-blur transition hover:bg-white/15 active:scale-95"
            @click="scrollToId('products')"
          >
            دیدن همهٔ محصولات
            <ArrowLeft :size="15" class="text-saffron-300 transition-transform group-hover:-translate-x-1" />
          </button>
        </div>
      </div>
    </div>
  </section>
</template>
