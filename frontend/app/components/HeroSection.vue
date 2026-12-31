<script setup lang="ts">
import { computed } from 'vue';
import { ArrowLeft, BadgeCheck, Eye, LayoutGrid, Sparkles } from 'lucide-vue-next';
import ProductVisual from './ProductVisual.vue';
import { useShopStore } from '../stores/shop';
import { getImageSlug } from '../data/catalog';
import { faNumber } from '../lib/format';
import { scrollToId } from '../lib/scroll';

const shop = useShopStore();

const puffsProduct = computed(
  () => shop.products.find((p) => getImageSlug(p.image_url) === 'bani-pof-cheese-puffs') ?? shop.products[0] ?? null,
);
const chocProduct = computed(
  () => shop.products.find((p) => getImageSlug(p.image_url) === 'choco-stick') ?? shop.products[1] ?? null,
);

const productCount = computed(() => shop.products.length || 24);
const categoryCount = computed(() => shop.categories.length || 4);
const packagingFee = computed(() => shop.packagingFee || 0);
</script>

<template>
  <section id="hero" class="hero-section relative scroll-mt-24 overflow-hidden pb-16 pt-8 sm:pt-12 lg:pb-24">
    <!-- ambient FX background (GPU-friendly, minimal paint cost) -->
    <div class="pointer-events-none absolute inset-0" aria-hidden="true">
      <div class="fx-blob absolute -top-24 right-[-12%] h-[440px] w-[440px] rounded-full bg-saffron-400/20 blur-[110px]"></div>
      <div class="fx-blob absolute bottom-[-170px] left-[-10%] h-[480px] w-[480px] rounded-full bg-brand-500/25 blur-[120px]" style="animation-delay: -7s"></div>
      <div class="fx-noise absolute inset-0"></div>
      <div class="absolute right-4 top-24 hidden h-44 w-44 bg-dots opacity-40 lg:block"></div>
      <div class="absolute bottom-10 left-8 hidden h-36 w-36 bg-dots opacity-30 lg:block"></div>
    </div>

    <div class="container-page relative grid items-center gap-8 lg:grid-cols-[1.04fr_.96fr] lg:gap-4">
      <!-- ============================== copy ============================== -->
      <div class="relative z-10 text-center lg:text-start">
        <div
          class="hero-chip inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[.06] py-1.5 pe-4 ps-1.5 backdrop-blur"
        >
          <span class="grid h-8 w-8 place-items-center rounded-full bg-brand-500 text-white shadow-glow">
            <Sparkles :size="16" />
          </span>
          <span class="text-[12.5px] font-semibold text-cream-100/90 sm:text-sm">فروشگاه آنلاین چیپس، پفک، شکلات و غلات صبحانه</span>
          <span class="h-2 w-2 rounded-full bg-brand-400"></span>
        </div>

        <h1
          class="mt-5 font-display text-[48px] leading-[1.28] text-cream-50 sm:text-[66px] lg:text-[64px] xl:text-[78px] xl:leading-[1.26]"
        >
          طعمی که لحظه‌هات رو
          <br />
          <span class="relative inline-block">
            <span class="fx-text-gradient inline-block">شیرین‌تر</span>
            <svg
              class="absolute -bottom-1 left-0 h-4 w-full text-brand-500 sm:-bottom-2 sm:h-5"
              viewBox="0 0 220 18"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path
                d="M5 12 C 48 3, 92 16, 132 8 S 190 4, 215 10"
                fill="none"
                stroke="currentColor"
                stroke-width="7"
                stroke-linecap="round"
              />
            </svg>
          </span>
          می‌کنه!
        </h1>

        <p class="mx-auto mt-6 max-w-xl text-base leading-8 text-cream-100/75 sm:text-[19px] sm:leading-9 lg:mx-0">
          از چیپس‌های ترد و پفک‌های خوش‌طعم تا شکلات‌های اصیل و غلات صبحانه؛ هر چی دوست داری همین‌جاست. سفارشت رو ثبت کن،
          ارسال رایگانه و خیلی زود تحویلش می‌گیری.
        </p>

        <div class="mt-8 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
          <button
            type="button"
            class="group inline-flex items-center gap-3 rounded-full bg-brand-500 py-2.5 pe-2.5 ps-7 text-base font-bold text-white shadow-glow transition hover:bg-brand-600 active:scale-95"
            @click="scrollToId('products')"
          >
            مشاهدهٔ محصولات
            <span
              class="grid h-10 w-10 place-items-center rounded-full bg-white/15 text-white transition-transform duration-300 group-hover:-translate-x-1"
            >
              <ArrowLeft :size="18" />
            </span>
          </button>
          <button
            type="button"
            class="hero-ghost-btn inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[.06] px-6 py-3.5 text-base font-semibold text-cream-50 transition hover:bg-white/[.12] active:scale-95"
            @click="scrollToId('categories')"
          >
            <LayoutGrid :size="18" class="text-saffron-400" />
            دیدن دسته‌بندی‌ها
          </button>
        </div>

        <!-- live stats from the API (static, no count-up animation) -->
        <dl class="mx-auto mt-10 grid max-w-lg grid-cols-3 gap-2.5 sm:gap-3 lg:mx-0">
          <div class="hero-chip rounded-2xl border border-white/10 bg-white/[.06] px-3 py-3.5 text-center backdrop-blur lg:text-start">
            <dt class="order-2 mt-1 block text-[11px] font-medium text-cream-100/60 sm:text-xs">محصول اورجینال</dt>
            <dd class="order-1 text-2xl font-extrabold tabular-nums text-cream-50">
              {{ faNumber(productCount) }}<span class="text-brand-400">+</span>
            </dd>
          </div>
          <div class="hero-chip rounded-2xl border border-white/10 bg-white/[.06] px-3 py-3.5 text-center backdrop-blur lg:text-start">
            <dt class="order-2 mt-1 block text-[11px] font-medium text-cream-100/60 sm:text-xs">گروه محصولی</dt>
            <dd class="order-1 text-2xl font-extrabold tabular-nums text-cream-50">
              {{ faNumber(categoryCount) }}<span class="text-brand-400">+</span>
            </dd>
          </div>
          <div class="hero-free-chip rounded-2xl border border-leaf-300/25 bg-leaf-500/15 px-3 py-3.5 text-center backdrop-blur lg:text-start">
            <dt class="order-2 mt-1 block text-[11px] font-medium text-leaf-100/80 sm:text-xs">ارسال به سراسر کشور</dt>
            <dd class="order-1 text-2xl font-extrabold text-leaf-200">رایگان</dd>
          </div>
        </dl>
        <p class="hero-fee-note mx-auto mt-3 max-w-lg text-center text-[11px] font-medium text-cream-100/50 lg:mx-0 lg:text-start">
          هزینهٔ بسته‌بندی:
          <span class="font-bold text-cream-100/80">{{ packagingFee > 0 ? `${faNumber(packagingFee)} تومان` : 'رایگان' }}</span>
          · ارسال رایگان در کل فروشگاه
        </p>
      </div>

      <!-- ============================= visual ============================= -->
      <div class="relative z-0 mx-auto h-[460px] w-full max-w-[560px] sm:h-[520px] lg:h-[580px]">
        <!-- circular brand badge from the database (LCP image) -->
        <div class="absolute left-1/2 top-1/2 h-[340px] w-[340px] -translate-x-1/2 -translate-y-[52%] sm:h-[400px] sm:w-[400px] lg:h-[440px] lg:w-[440px]">
          <div class="fx-spin-slow absolute inset-0 rounded-full border-2 border-dashed border-saffron-300/30"></div>
          <div class="absolute inset-3 rounded-full bg-gradient-to-br from-saffron-300 via-saffron-200 to-brand-100 opacity-90 shadow-[inset_0_-30px_60px_rgba(242,91,42,.18),inset_0_24px_48px_rgba(255,255,255,.5)]"></div>
          <div class="hero-avatar animate-float absolute inset-5 overflow-hidden rounded-full shadow-[0_44px_70px_-32px_rgba(0,0,0,.7)] ring-[5px] ring-white/25">
            <img
              :src="'/media/brand/badge.jpg'"
              alt="پخش پرویز نیا؛ پخش تخصصی چیپس، پفک، شکلات و غلات صبحانه در ایران"
              width="1254"
              height="1254"
              loading="eager"
              fetchpriority="high"
              decoding="async"
              class="h-full w-full rounded-full object-cover"
            />
          </div>
        </div>

        <!-- decorative sparkles (animated twinkle) -->
        <Sparkles class="fx-twinkle absolute end-6 top-4 h-7 w-7 text-brand-400 sm:end-10 sm:top-6" aria-hidden="true" />
        <Sparkles class="fx-twinkle absolute bottom-32 end-24 h-5 w-5 text-saffron-400" style="animation-delay: -1.2s" aria-hidden="true" />
        <Sparkles class="fx-twinkle absolute start-8 top-24 hidden h-6 w-6 text-berry-400 sm:block" style="animation-delay: -2s" aria-hidden="true" />
        <Sparkles class="fx-twinkle absolute bottom-24 start-20 hidden h-4 w-4 text-leaf-500 sm:block" style="animation-delay: -0.6s" aria-hidden="true" />

        <!-- quality chip -->
        <div
          class="hero-card absolute end-0 top-10 z-20 hidden items-center gap-2.5 rounded-2xl border border-white/10 bg-ink-800/90 px-4 py-3 shadow-card backdrop-blur sm:flex"
        >
          <span class="grid h-9 w-9 place-items-center rounded-xl bg-leaf-500/20 text-leaf-200">
            <BadgeCheck :size="19" />
          </span>
          <span class="flex flex-col leading-tight">
            <span class="text-[12.5px] font-extrabold text-cream-50">کیفیت تضمینی</span>
            <span class="text-[10.5px] text-cream-100/60">اصل و اورجینال</span>
          </span>
        </div>

        <!-- featured product card -->
        <button
          v-if="puffsProduct"
          type="button"
          class="hero-card absolute start-0 top-0 z-20 flex items-center gap-3 rounded-[24px] border border-white/10 bg-ink-800/95 p-2.5 pe-4 text-start shadow-lift backdrop-blur transition-transform duration-300 hover:scale-[1.03] sm:start-2 sm:top-2"
          :aria-label="`مشاهده سریع ${puffsProduct.name}`"
          @click="shop.openQuickView(puffsProduct.id)"
        >
          <span class="grid h-[64px] w-[64px] shrink-0 place-items-center overflow-hidden rounded-2xl bg-gradient-to-br from-[#FFF1DC] to-[#FFD6A4] sm:h-[72px] sm:w-[72px]">
            <ProductVisual
              :image-url="puffsProduct.image_url"
              :name="puffsProduct.name"
              :weight="puffsProduct.weight_grams"
              class="h-full w-full"
            />
          </span>
          <span class="flex flex-col">
            <span class="text-[13px] font-extrabold text-cream-50">{{ puffsProduct.name }}</span>
            <span class="mt-0.5 flex items-center gap-1.5 text-[11px] text-cream-100/65">
              {{ faNumber(puffsProduct.effective_price) }} تومان
              <span v-if="puffsProduct.discount_percent > 0" class="font-bold text-berry-400">
                {{ faNumber(puffsProduct.discount_percent) }}٪
              </span>
            </span>
            <span class="mt-1.5 inline-flex w-fit items-center gap-1.5 rounded-full bg-leaf-500/20 px-2 py-0.5 text-[10px] font-bold text-leaf-200">
              <span class="h-1.5 w-1.5 rounded-full bg-leaf-500"></span>
              {{ puffsProduct.packaging ?? 'موجود' }}
            </span>
          </span>
        </button>

        <!-- chocolate deal card (opens the details sheet so a flavor can be picked) -->
        <button
          v-if="chocProduct"
          type="button"
          class="hero-card absolute bottom-1 end-0 z-20 flex items-center gap-3 rounded-[24px] border border-white/10 bg-ink-950/95 p-2.5 pe-3 text-start text-cream-50 shadow-lift sm:end-2"
          :aria-label="`مشاهده سریع ${chocProduct.name}`"
          @click="shop.openQuickView(chocProduct.id)"
        >
          <span class="grid h-[64px] w-[64px] shrink-0 place-items-center overflow-hidden rounded-2xl bg-gradient-to-br from-[#F7E9E4] to-[#E5C3B3]">
            <ProductVisual
              :image-url="chocProduct.image_url"
              :name="chocProduct.name"
              :weight="chocProduct.weight_grams"
              class="h-full w-full"
            />
          </span>
          <span class="flex flex-col">
            <span class="text-[10px] font-medium text-cream-100/60">پیشنهاد ویژهٔ پخش پرویز نیا</span>
            <span class="text-[13px] font-extrabold">{{ chocProduct.name }}</span>
            <span class="hero-price mt-0.5 flex items-center gap-1.5 text-[11px] font-bold text-saffron-300">
              {{ faNumber(chocProduct.effective_price) }} تومان
              <span v-if="chocProduct.discount_percent > 0" class="rounded-full bg-berry-500 px-1.5 py-0.5 text-[9.5px] font-extrabold text-white">
                {{ faNumber(chocProduct.discount_percent) }}٪ تخفیف
              </span>
            </span>
          </span>
          <span
            class="ms-1 grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-500 text-white shadow-glow transition"
            aria-hidden="true"
          >
            <Eye :size="18" />
          </span>
        </button>

        <!-- sticker -->
        <div
          class="absolute bottom-14 start-1 z-20 grid h-[86px] w-[86px] place-items-center rounded-full bg-saffron-400 text-center shadow-[0_18px_30px_-14px_rgba(245,176,26,.9)] sm:h-24 sm:w-24"
          style="--rot: -8deg"
        >
          <span class="absolute inset-1.5 rounded-full border border-dashed border-ink-900/25"></span>
          <span class="font-display text-[19px] leading-[1.25] text-ink-900 sm:text-[21px]">تازه و<br />خوشمزه!</span>
        </div>
      </div>
    </div>
  </section>
</template>
