<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue';
import { Check, Flame, Minus, Package, Plus, ShieldCheck, ShoppingBag, Sparkles, Tag, X } from 'lucide-vue-next';
import ProductVisual from './ProductVisual.vue';
import { useShopStore } from '../stores/shop';
import { useEscape } from '../composables/useEscape';
import { UTILITY_HIGHLIGHTS, getImageSlug, getProductDescription } from '../data/catalog';
import { getPackBackground } from '../data/packs';
import { faNumber, toman } from '../lib/format';

const shop = useShopStore();
const product = computed(() => shop.quickViewProduct);
const slug = computed(() => getImageSlug(product.value?.image_url));
const bg = computed(() => getPackBackground(slug.value));
const description = computed(() => (product.value ? getProductDescription(product.value) : ''));
const inCart = computed(() => (product.value ? shop.quantityInCart(product.value.id) : 0));
const hasDiscount = computed(
  () => !!product.value && product.value.discount_percent > 0 && product.value.effective_price < product.value.price,
);
const savings = computed(() =>
  product.value && hasDiscount.value ? (product.value.price - product.value.effective_price) * qty.value : 0,
);

const qty = ref(1);
const panel = ref<HTMLElement | null>(null);

useEscape(
  () => shop.quickViewId !== null,
  () => shop.closeQuickView(),
);

watch(
  () => shop.quickViewId,
  async (id) => {
    if (id === null) return;
    qty.value = 1;
    await nextTick();
    panel.value?.focus();
  },
);

watch(product, (value) => {
  if (value && qty.value > Math.max(value.stock, 1)) qty.value = Math.max(value.stock, 1);
});

function addToCart() {
  if (!product.value) return;
  shop.addItem(product.value.id, qty.value);
  qty.value = 1;
}
</script>

<template>
  <Teleport to="body">
    <div
      v-if="product"
      class="fixed inset-0 z-[70] flex items-end justify-center sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      :aria-label="`جزئیات ${product.name}`"
    >
      <div class="scrim absolute inset-0 animate-fade-in backdrop-blur-sm" @click="shop.closeQuickView()"></div>

      <div
        ref="panel"
        tabindex="-1"
        class="no-scrollbar relative max-h-[94vh] w-full animate-sheet-up overflow-y-auto rounded-t-[32px] bg-cream-50 shadow-lift outline-none sm:max-h-[90vh] sm:max-w-5xl sm:animate-scale-in sm:rounded-[36px]"
      >
        <button
          type="button"
          class="absolute left-4 top-4 z-20 grid h-10 w-10 place-items-center rounded-full bg-cream-50/90 text-ink-900 shadow-card backdrop-blur transition hover:rotate-90 hover:bg-cream-100"
          aria-label="بستن جزئیات محصول"
          @click="shop.closeQuickView()"
        >
          <X :size="20" />
        </button>

        <div class="grid md:grid-cols-[.95fr_1.05fr]">
          <!-- media -->
          <div
            class="relative min-h-[300px] overflow-hidden sm:min-h-[360px] md:min-h-[620px]"
            :style="{ background: `linear-gradient(150deg, ${bg.from}, ${bg.to})` }"
          >
            <div class="absolute inset-0 bg-dots opacity-40" aria-hidden="true"></div>
            <div class="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/30" aria-hidden="true"></div>
            <div class="absolute -bottom-20 -left-10 h-64 w-64 rounded-full bg-white/20" aria-hidden="true"></div>
            <div class="absolute inset-x-10 bottom-10 top-10 rounded-full border border-dashed border-ink-900/10" aria-hidden="true"></div>

            <ProductVisual
              :image-url="product.image_url"
              :name="product.name"
              :weight="product.weight_grams"
              class="absolute left-1/2 top-1/2 w-[82%] max-w-[340px] -translate-x-1/2 -translate-y-1/2 drop-shadow-[0_35px_30px_rgba(30,24,20,.22)]"
              :class="product.stock <= 0 ? 'opacity-80 saturate-[.55]' : ''"
            />

            <div class="absolute right-5 top-5 flex flex-wrap gap-2">
              <span class="rounded-full bg-cream-50/90 px-3.5 py-1.5 text-[13px] font-semibold text-ink-700 shadow-sm backdrop-blur">
                {{ product.category ?? 'تنقلات' }}
              </span>
            </div>

            <span
              v-if="hasDiscount"
              class="absolute left-5 top-5 inline-flex items-center gap-1.5 rounded-full bg-gradient-to-l from-berry-500 to-brand-500 px-3.5 py-2 text-xs font-extrabold text-white shadow-[0_14px_26px_-10px_rgba(226,61,90,.9)]"
            >
              <Tag :size="13" :stroke-width="2.8" />
              {{ faNumber(product.discount_percent) }}٪ تخفیف ویژه
            </span>

            <span
              v-if="product.stock <= 0"
              class="absolute bottom-5 right-5 rounded-full bg-ink-900/90 px-4 py-2 text-xs font-bold text-cream-50 backdrop-blur"
            >
              فعلاً ناموجود
            </span>

            <div class="absolute bottom-5 left-5 hidden items-center gap-2 rounded-2xl bg-cream-50/85 px-3.5 py-2.5 text-xs font-semibold text-ink-700 shadow-card backdrop-blur sm:flex">
              <Sparkles :size="14" class="text-saffron-500" />
              ارسال به سراسر کشور
            </div>
          </div>

          <!-- content -->
          <div class="p-6 sm:p-8 md:p-9">
            <span class="inline-flex items-center gap-2 text-xs font-bold text-brand-500">
              <span class="h-1.5 w-1.5 rounded-full bg-brand-500"></span>
              پخش پرویز نیا · دست‌چین‌شده
            </span>
            <h2 class="mt-2 text-2xl font-extrabold leading-[1.6] text-ink-900 sm:text-[29px]">{{ product.name }}</h2>
            <p class="mt-3 text-[14.5px] leading-8 text-ink-600">{{ description }}</p>

            <!-- badges -->
            <div class="mt-5 flex flex-wrap items-center gap-2">
              <span
                v-if="product.weight_grams"
                class="inline-flex items-center gap-1.5 rounded-full border border-ink-900/10 bg-cream-50 px-3 py-1.5 text-xs font-medium text-ink-600"
              >
                <Package :size="14" />
                {{ faNumber(product.weight_grams) }} گرم
              </span>
              <span
                v-if="product.stock > 8"
                class="inline-flex items-center gap-1.5 rounded-full bg-leaf-100 px-3 py-1.5 text-xs font-bold text-leaf-700"
              >
                <Check :size="14" :stroke-width="3" />
                موجود در انبار
              </span>
              <span
                v-else-if="product.stock > 0"
                class="inline-flex items-center gap-1.5 rounded-full bg-berry-100 px-3 py-1.5 text-xs font-bold text-berry-600"
              >
                <Flame :size="14" />
                فقط {{ faNumber(product.stock) }} عدد باقی مانده
              </span>
              <span v-else class="rounded-full bg-cream-200 px-3 py-1.5 text-xs font-bold text-ink-500">ناموجود</span>
            </div>

            <!-- highlights -->
            <ul class="mt-6 grid gap-2.5 sm:grid-cols-2">
              <li
                v-for="item in UTILITY_HIGHLIGHTS"
                :key="item"
                class="flex items-center gap-2.5 rounded-2xl bg-cream-100/70 px-3 py-2.5 text-[13px] font-medium text-ink-700"
              >
                <span class="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-leaf-100 text-leaf-600">
                  <Check :size="14" :stroke-width="3" />
                </span>
                {{ item }}
              </li>
            </ul>

            <!-- purchase box -->
            <div class="mt-7 rounded-[26px] border border-ink-900/[.08] bg-cream-100/60 p-4 shadow-card ring-1 ring-ink-900/[.04] sm:p-5">
              <div class="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <span class="flex items-center gap-2 text-[11px] text-ink-400">
                    قیمت محصول
                    <span v-if="hasDiscount" class="rounded-full bg-berry-100 px-2 py-0.5 text-[10px] font-bold text-berry-600">
                      {{ faNumber(product.discount_percent) }}٪ تخفیف
                    </span>
                  </span>
                  <div class="mt-1 flex items-baseline gap-2">
                    <span class="text-2xl font-extrabold" :class="hasDiscount ? 'text-brand-600' : 'text-ink-900'">
                      {{ toman(product.effective_price) }}
                    </span>
                    <span v-if="hasDiscount" class="text-xs font-medium text-ink-400 line-through">
                      {{ faNumber(product.price) }}
                    </span>
                  </div>
                  <p v-if="hasDiscount && qty > 0" class="mt-1 text-[11px] font-semibold text-leaf-600">
                    سود تو از این خرید: {{ toman(savings) }}
                  </p>
                </div>

                <div v-if="product.stock > 0" class="flex items-center gap-1 rounded-full bg-cream-100 p-1">
                  <button
                    type="button"
                    class="grid h-9 w-9 place-items-center rounded-full bg-cream-100 text-ink-900 shadow-sm transition hover:bg-cream-200 active:scale-90 disabled:opacity-40"
                    :disabled="qty <= 1"
                    aria-label="کاهش تعداد"
                    @click="qty -= 1"
                  >
                    <Minus :size="16" />
                  </button>
                  <span class="w-8 text-center font-extrabold">{{ faNumber(qty) }}</span>
                  <button
                    type="button"
                    class="grid h-9 w-9 place-items-center rounded-full bg-cream-100 text-ink-900 shadow-sm transition hover:bg-cream-200 active:scale-90 disabled:opacity-40"
                    :disabled="qty >= product.stock"
                    aria-label="افزایش تعداد"
                    @click="qty += 1"
                  >
                    <Plus :size="16" />
                  </button>
                </div>
              </div>

              <button
                v-if="product.stock > 0"
                type="button"
                class="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-ink-900 py-3.5 text-[15px] font-bold text-cream-50 transition hover:bg-ink-800 active:scale-[.98]"
                @click="addToCart"
              >
                <ShoppingBag :size="18" />
                افزودن به سبد خرید
              </button>
              <button
                v-else
                type="button"
                disabled
                class="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-cream-200 py-3.5 text-[15px] font-bold text-ink-400"
              >
                فعلاً ناموجود است
              </button>

              <p v-if="inCart > 0" class="mt-3 text-center text-xs leading-6 text-ink-500">
                در حال حاضر <b class="text-ink-900">{{ faNumber(inCart) }} عدد</b> از این محصول در سبدت داری.
                <button
                  type="button"
                  class="font-bold text-brand-600 underline underline-offset-4 hover:text-brand-700"
                  @click="shop.openCart()"
                >
                  مشاهدهٔ سبد
                </button>
              </p>
              <p class="mt-3 flex items-center justify-center gap-1.5 text-center text-[11px] text-ink-400">
                <ShieldCheck :size="13" class="text-leaf-500" />
                پرداخت امن از طریق درگاه زرین‌پال
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>
