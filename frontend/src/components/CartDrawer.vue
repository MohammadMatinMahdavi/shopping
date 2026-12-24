<script setup lang="ts">
import { computed } from 'vue';
import {
  AlertCircle,
  ArrowLeft,
  BadgePercent,
  Cookie,
  CreditCard,
  Minus,
  Plus,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  Truck,
  X,
} from 'lucide-vue-next';
import ProductVisual from './ProductVisual.vue';
import { useShopStore } from '../stores/shop';
import { useEscape } from '../composables/useEscape';
import { getImageSlug } from '../data/catalog';
import { getPackBackground } from '../data/packs';
import { faNumber, toman } from '../lib/format';
import { scrollToId } from '../lib/scroll';

const shop = useShopStore();

useEscape(
  () => shop.cartOpen,
  () => shop.closeCart(),
);

const canCheckout = computed(
  () => shop.cartLines.length > 0 && !!shop.quote && !shop.quoteLoading && !shop.quoteError,
);

const hasDiscount = computed(() => (shop.quote?.discount_total ?? shop.discountTotal) > 0);

function backgroundFor(imageUrl: string | null) {
  return getPackBackground(getImageSlug(imageUrl));
}

function browse() {
  shop.closeCart();
  window.setTimeout(() => scrollToId('products'), 80);
}
</script>

<template>
  <Teleport to="body">
    <div v-if="shop.cartOpen" class="fixed inset-0 z-[75]" role="dialog" aria-modal="true" aria-label="سبد خرید">
      <div class="absolute inset-0 animate-fade-in bg-ink-950/55 backdrop-blur-sm" @click="shop.closeCart()"></div>

      <aside
        class="absolute inset-y-0 left-0 flex w-full max-w-md animate-drawer-in flex-col rounded-r-[34px] bg-cream-50 shadow-lift"
      >
        <!-- header -->
        <div class="flex items-center justify-between border-b border-ink-900/[.06] px-5 py-5 sm:px-6">
          <div class="flex items-center gap-3">
            <span class="grid h-11 w-11 place-items-center rounded-2xl bg-brand-50 text-brand-500">
              <ShoppingBag :size="21" />
            </span>
            <div>
              <h2 class="text-lg font-extrabold text-ink-900">سبد خرید شما</h2>
              <p class="mt-0.5 text-xs text-ink-500">
                {{ shop.cartCount > 0 ? `${faNumber(shop.cartCount)} کالا در سبد` : 'هنوز خالی است' }}
              </p>
            </div>
          </div>
          <button
            type="button"
            class="grid h-10 w-10 place-items-center rounded-full bg-white text-ink-700 shadow-card transition hover:rotate-90 hover:text-ink-900"
            aria-label="بستن سبد خرید"
            @click="shop.closeCart()"
          >
            <X :size="19" />
          </button>
        </div>

        <!-- empty state -->
        <div v-if="shop.cartLines.length === 0" class="flex flex-1 flex-col items-center justify-center px-8 text-center">
          <div class="relative">
            <span class="grid h-28 w-28 place-items-center rounded-full bg-white text-brand-400 shadow-card">
              <ShoppingBag :size="46" :stroke-width="1.6" />
            </span>
            <span class="absolute -right-2 -top-1 grid h-10 w-10 place-items-center rounded-full bg-saffron-400 text-ink-900 shadow-card">
              <Cookie :size="19" />
            </span>
            <span class="absolute -bottom-1 -left-3 h-4 w-4 rounded-full bg-brand-400"></span>
          </div>
          <h3 class="mt-6 text-xl font-extrabold text-ink-900">سبدت هنوز خالیه!</h3>
          <p class="mt-2 max-w-[260px] text-sm leading-7 text-ink-500">
            از خوشمزه‌های اسنک‌شاپ یه چیزی انتخاب کن تا اینجا پر بشه.
          </p>
          <button
            type="button"
            class="group mt-6 inline-flex items-center gap-3 rounded-full bg-ink-900 py-2.5 pe-2.5 ps-6 text-sm font-bold text-cream-50 transition hover:bg-ink-800 active:scale-95"
            @click="browse"
          >
            دیدن محصولات
            <span class="grid h-9 w-9 place-items-center rounded-full bg-brand-500 text-white transition-transform group-hover:-translate-x-1">
              <ArrowLeft :size="17" />
            </span>
          </button>
        </div>

        <template v-else>
          <!-- items -->
          <div class="flex-1 space-y-3 overflow-y-auto px-4 py-4 sm:px-5">
            <article
              v-for="line in shop.cartLines"
              :key="line.product.id"
              class="flex gap-3 rounded-[24px] border border-ink-900/[.05] bg-white p-3 shadow-sm"
            >
              <button
                type="button"
                class="relative grid h-[82px] w-[82px] shrink-0 place-items-center overflow-hidden rounded-2xl"
                :style="{
                  background: `linear-gradient(140deg, ${backgroundFor(line.product.image_url).from}, ${backgroundFor(line.product.image_url).to})`,
                }"
                :aria-label="`مشاهدهٔ ${line.product.name}`"
                @click="shop.openQuickView(line.product.id)"
              >
                <ProductVisual
                  :image-url="line.product.image_url"
                  :name="line.product.name"
                  :weight="line.product.weight_grams"
                  class="w-[96%]"
                />
              </button>

              <div class="flex min-w-0 flex-1 flex-col justify-between">
                <div class="flex items-start justify-between gap-2">
                  <div class="min-w-0">
                    <h3 class="truncate text-[13.5px] font-extrabold text-ink-900">{{ line.product.name }}</h3>
                    <p class="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-[11px] text-ink-400">
                      <span v-if="line.product.discount_percent > 0" class="font-bold text-berry-500">
                        {{ faNumber(line.product.discount_percent) }}٪ تخفیف
                      </span>
                      <span>{{ faNumber(line.unitPrice) }} تومان × {{ faNumber(line.quantity) }}</span>
                    </p>
                  </div>
                  <button
                    type="button"
                    class="grid h-8 w-8 shrink-0 place-items-center rounded-full text-ink-400 transition hover:bg-berry-100 hover:text-berry-500"
                    :aria-label="`حذف ${line.product.name} از سبد`"
                    @click="shop.removeItem(line.product.id)"
                  >
                    <Trash2 :size="15" />
                  </button>
                </div>

                <div class="flex items-center justify-between gap-2">
                  <div class="flex items-center rounded-full bg-cream-100 p-0.5">
                    <button
                      type="button"
                      class="grid h-7 w-7 place-items-center rounded-full text-ink-700 transition hover:bg-white active:scale-90"
                      :aria-label="`کاهش تعداد ${line.product.name}`"
                      @click="shop.setQuantity(line.product.id, line.quantity - 1)"
                    >
                      <Minus :size="14" />
                    </button>
                    <span class="w-7 text-center text-[13px] font-extrabold">{{ faNumber(line.quantity) }}</span>
                    <button
                      type="button"
                      class="grid h-7 w-7 place-items-center rounded-full bg-white text-ink-900 shadow-sm transition hover:bg-cream-50 active:scale-90 disabled:opacity-35"
                      :disabled="line.quantity >= line.product.stock"
                      :aria-label="`افزایش تعداد ${line.product.name}`"
                      @click="shop.setQuantity(line.product.id, line.quantity + 1)"
                    >
                      <Plus :size="14" />
                    </button>
                  </div>
                  <span class="text-[13.5px] font-extrabold text-ink-900">{{ toman(line.lineTotal) }}</span>
                </div>
              </div>
            </article>
          </div>

          <!-- summary -->
          <div class="space-y-3.5 border-t border-ink-900/[.07] bg-white/75 px-5 py-5 backdrop-blur sm:px-6">
            <div
              v-if="shop.quoteError"
              class="flex items-start gap-2.5 rounded-2xl bg-berry-100 p-3.5 text-xs leading-6 text-berry-600"
              role="alert"
            >
              <AlertCircle :size="17" class="mt-0.5 shrink-0" />
              <div class="flex-1">
                <p class="font-bold">{{ shop.quoteError }}</p>
                <button
                  type="button"
                  class="mt-1 inline-flex items-center gap-1 font-bold underline underline-offset-4 hover:text-berry-500"
                  @click="shop.retryQuote()"
                >
                  <RotateCcw :size="12" />
                  تلاش دوباره
                </button>
              </div>
            </div>

            <dl class="space-y-2.5 text-sm">
              <div class="flex items-center justify-between text-ink-600">
                <dt>جمع کالاها</dt>
                <dd class="font-bold text-ink-900">{{ toman(shop.quote?.subtotal ?? shop.subtotal) }}</dd>
              </div>
              <div
                v-if="hasDiscount"
                class="flex items-center justify-between rounded-xl bg-leaf-100/70 px-3 py-2 text-leaf-700"
              >
                <dt class="flex items-center gap-1.5 text-xs font-bold">
                  <BadgePercent :size="15" />
                  سود تو از تخفیف‌ها
                </dt>
                <dd class="text-xs font-extrabold">{{ toman(shop.quote?.discount_total ?? shop.discountTotal) }}</dd>
              </div>
              <div class="flex items-center justify-between text-ink-600">
                <dt class="flex items-center gap-2">
                  هزینهٔ ارسال
                  <span v-if="shop.quoteLoading" class="dot-loading text-ink-400" aria-label="در حال محاسبه">
                    <i></i><i></i><i></i>
                  </span>
                </dt>
                <dd class="font-bold text-ink-900">{{ toman(shop.shippingFee) }}</dd>
              </div>
              <div class="flex items-end justify-between border-t border-dashed border-ink-900/15 pt-3">
                <dt class="text-sm font-bold text-ink-800">مبلغ قابل پرداخت</dt>
                <dd class="text-[22px] font-extrabold leading-none text-brand-600">{{ toman(shop.total) }}</dd>
              </div>
            </dl>

            <!-- gateway button: not wired to a real gateway yet -->
            <div class="space-y-2 rounded-[22px] border border-brand-200/70 bg-gradient-to-bl from-brand-50 via-white to-saffron-100/50 p-3">
              <button
                type="button"
                :disabled="!canCheckout"
                class="group relative flex w-full items-center justify-between gap-2 overflow-hidden rounded-2xl bg-gradient-to-l from-brand-600 via-brand-500 to-brand-400 px-4 py-3.5 text-white shadow-glow transition hover:brightness-[1.04] active:scale-[.98] disabled:from-ink-300 disabled:via-ink-300 disabled:to-ink-300 disabled:shadow-none"
                @click="shop.connectToGateway()"
              >
                <span class="flex items-center gap-2.5">
                  <span class="grid h-9 w-9 place-items-center rounded-xl bg-white/20 backdrop-blur">
                    <CreditCard :size="18" />
                  </span>
                  <span class="text-start leading-tight">
                    <span class="block text-[14px] font-extrabold">
                      {{ shop.quoteLoading ? 'در حال محاسبهٔ مبلغ…' : 'اتصال به درگاه پرداخت' }}
                    </span>
                    <span class="mt-0.5 block text-[11px] font-medium text-white/85">
                      پرداخت آنلاین امن به مبلغ {{ toman(shop.total) }}
                    </span>
                  </span>
                </span>
                <ArrowLeft :size="18" class="shrink-0 transition-transform group-hover:-translate-x-1" />
              </button>
              <p class="flex items-center gap-1.5 px-1 text-[10.5px] leading-5 text-ink-500">
                <ShieldCheck :size="13" class="shrink-0 text-leaf-500" />
                اتصال به درگاه هنوز فعال نشده؛ این دکمه با مبلغ سبد آمادهٔ اتصال است.
              </p>
            </div>

            <button
              type="button"
              :disabled="!canCheckout"
              class="flex w-full items-center justify-center gap-2 rounded-2xl border border-ink-900/10 bg-white py-3 text-[13.5px] font-bold text-ink-800 transition hover:border-ink-900/20 hover:bg-cream-50 active:scale-[.98] disabled:opacity-50"
              @click="shop.openCheckout()"
            >
              ادامه و ثبت اطلاعات گیرنده
              <ArrowLeft :size="16" />
            </button>

            <div class="flex items-center justify-center gap-4 text-[11px] text-ink-500">
              <span class="inline-flex items-center gap-1.5">
                <ShieldCheck :size="14" class="text-leaf-500" />
                پرداخت امن زرین‌پال
              </span>
              <span class="inline-flex items-center gap-1.5">
                <Truck :size="14" class="text-brand-500" />
                ارسال به سراسر کشور
              </span>
            </div>
          </div>
        </template>
      </aside>
    </div>
  </Teleport>
</template>
