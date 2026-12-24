<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import { ArrowLeft, BadgeCheck, LayoutGrid, Plus, Sparkles } from 'lucide-vue-next';
import PackShot from './PackShot.vue';
import { useShopStore } from '../stores/shop';
import { getImageSlug } from '../data/catalog';
import { faNumber } from '../lib/format';
import { scrollToId } from '../lib/scroll';

const shop = useShopStore();

const heroProduct = computed(() => shop.products.find((p) => getImageSlug(p.image_url) === 'chips-salt') ?? null);
const nutsProduct = computed(() => shop.products.find((p) => getImageSlug(p.image_url) === 'mixed-nuts') ?? null);
const chocProduct = computed(() => shop.products.find((p) => getImageSlug(p.image_url) === 'dark-chocolate') ?? null);

const heroSlug = computed(() => getImageSlug(heroProduct.value?.image_url) ?? 'chips-salt');
const heroName = computed(() => heroProduct.value?.name ?? 'چیپس سیب‌زمینی نمکی');
const heroWeight = computed(() => heroProduct.value?.weight_grams ?? 90);

/* --------------------------- pointer-driven 3D tilt -------------------------- */
const tiltX = ref(0);
const tiltY = ref(0);
let tiltRaf = 0;

function onVisualMove(event: PointerEvent) {
  if (event.pointerType === 'touch') return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const el = event.currentTarget as HTMLElement;
  const rect = el.getBoundingClientRect();
  const px = (event.clientX - rect.left) / rect.width - 0.5;
  const py = (event.clientY - rect.top) / rect.height - 0.5;
  window.cancelAnimationFrame(tiltRaf);
  tiltRaf = window.requestAnimationFrame(() => {
    tiltY.value = px * 14;
    tiltX.value = -py * 10;
  });
}

function resetVisualTilt() {
  window.cancelAnimationFrame(tiltRaf);
  tiltX.value = 0;
  tiltY.value = 0;
}

/* -------------------------- animated stat counters -------------------------- */
const targets = computed(() => [
  shop.products.length || 12,
  shop.categories.length || 5,
  shop.shippingFee || 30000,
]);
const shown = ref<number[]>([0, 0, 0]);
let countRaf = 0;

function animateCounters(to: number[]) {
  window.cancelAnimationFrame(countRaf);
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    shown.value = to;
    return;
  }
  const from = [...shown.value];
  const start = performance.now();
  const duration = 1100;
  const tick = (now: number) => {
    const t = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - t, 3);
    shown.value = to.map((value, index) => Math.round(from[index] + (value - from[index]) * eased));
    if (t < 1) countRaf = window.requestAnimationFrame(tick);
  };
  countRaf = window.requestAnimationFrame(tick);
}

watch(
  targets,
  (to) => animateCounters([...to]),
  { immediate: true },
);

onBeforeUnmount(() => {
  window.cancelAnimationFrame(tiltRaf);
  window.cancelAnimationFrame(countRaf);
});
</script>

<template>
  <section id="hero" class="relative scroll-mt-24 overflow-hidden pb-16 pt-8 sm:pt-12 lg:pb-24">
    <!-- ambient background -->
    <div class="pointer-events-none absolute inset-0" aria-hidden="true">
      <div class="fx-blob absolute -top-24 right-[-12%] h-[440px] w-[440px] rounded-full bg-saffron-300/50 blur-[110px]"></div>
      <div class="fx-blob absolute bottom-[-170px] left-[-10%] h-[480px] w-[480px] rounded-full bg-brand-200/60 blur-[120px]" style="animation-delay: -7s"></div>
      <div class="fx-blob absolute left-1/3 top-1/3 h-[300px] w-[300px] rounded-full bg-berry-200/35 blur-[110px]" style="animation-delay: -13s"></div>
      <div class="absolute right-4 top-24 hidden h-44 w-44 bg-dots opacity-60 lg:block"></div>
      <div class="absolute bottom-10 left-8 hidden h-36 w-36 bg-dots opacity-40 lg:block"></div>
      <!-- flowing light ribbon -->
      <div
        class="fx-aurora absolute inset-x-0 top-0 h-full opacity-60"
        style="
          background-image:
            radial-gradient(46% 42% at 72% 22%, rgb(255 255 255 / 0.5), transparent 70%),
            radial-gradient(38% 36% at 84% 68%, rgb(242 91 42 / 0.16), transparent 72%),
            radial-gradient(36% 34% at 14% 78%, rgb(245 176 26 / 0.18), transparent 74%);
        "
      ></div>
    </div>

    <!-- floating confetti particles -->
    <div class="pointer-events-none absolute inset-0 hidden overflow-hidden lg:block" aria-hidden="true">
      <span class="fx-drift absolute left-[46%] top-16 h-3 w-3 rounded-full bg-brand-400/80"></span>
      <span class="fx-drift absolute left-[6%] top-[58%] h-2.5 w-2.5 rounded-full bg-saffron-400/90" style="animation-delay: -4s"></span>
      <span class="fx-twinkle absolute left-[52%] top-[70%] h-3 w-3 rotate-45 rounded-[3px] bg-berry-400/80" style="animation-delay: -1.4s"></span>
      <span class="fx-drift absolute left-[40%] top-[10%] h-2 w-2 rounded-full bg-leaf-500/80" style="animation-delay: -8s"></span>
      <span class="fx-twinkle absolute left-[3%] top-[22%] h-2.5 w-2.5 rotate-45 rounded-[2px] bg-brand-400/80" style="animation-delay: -2.2s"></span>
      <span class="fx-drift absolute left-[95%] top-[74%] h-3 w-3 rounded-full bg-saffron-400/90" style="animation-delay: -11s"></span>
    </div>

    <div class="container-page relative grid items-center gap-8 lg:grid-cols-[1.04fr_.96fr] lg:gap-4">
      <!-- ============================== copy ============================== -->
      <div class="relative z-10 text-center lg:text-start">
        <div
          class="inline-flex animate-fade-up items-center gap-2 rounded-full border border-white bg-white/80 py-1.5 pe-4 ps-1.5 shadow-card backdrop-blur"
        >
          <span class="grid h-8 w-8 place-items-center rounded-full bg-brand-500 text-white shadow-glow">
            <Sparkles :size="16" />
          </span>
          <span class="text-[12.5px] font-semibold text-ink-700 sm:text-sm">فروشگاه آنلاین تنقلات و خوراکی‌های خاص</span>
          <span class="relative flex h-2 w-2">
            <span class="fx-ping text-brand-400"></span>
            <span class="relative inline-flex h-2 w-2 rounded-full bg-brand-500"></span>
          </span>
        </div>

        <h1
          class="hero-title-shadow mt-5 animate-fade-up font-display text-[46px] leading-[1.28] text-ink-900 sm:text-[62px] lg:text-[60px] xl:text-[72px] xl:leading-[1.26]"
          style="animation-delay: 0.08s"
        >
          طعمی که لحظه‌هات رو
          <br />
          <span class="fx-text-gradient relative inline-block">
            شیرین‌تر
            <svg
              class="absolute -bottom-1 left-0 h-4 w-full text-saffron-400 sm:-bottom-2 sm:h-5"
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

        <p
          class="mx-auto mt-6 max-w-xl animate-fade-up text-[15px] leading-8 text-ink-600 sm:text-lg sm:leading-9 lg:mx-0"
          style="animation-delay: 0.16s"
        >
          از چیپس‌های ترد و شکلات‌های اصیل تا آجیل تازه و نوشیدنی‌های خنک؛ هر چی دوست داری همین‌جاست. سفارشت رو ثبت کن و خیلی
          زود تحویلش بگیر.
        </p>

        <div
          class="mt-8 flex animate-fade-up flex-wrap items-center justify-center gap-3 lg:justify-start"
          style="animation-delay: 0.24s"
        >
          <button
            type="button"
            class="fx-shine group inline-flex items-center gap-3 rounded-full bg-ink-900 py-2.5 pe-2.5 ps-7 text-base font-bold text-cream-50 shadow-lift transition hover:bg-ink-800 active:scale-95"
            @click="scrollToId('products')"
          >
            مشاهدهٔ محصولات
            <span
              class="grid h-10 w-10 place-items-center rounded-full bg-brand-500 text-white transition-transform duration-300 group-hover:-translate-x-1"
            >
              <ArrowLeft :size="18" />
            </span>
          </button>
          <button
            type="button"
            class="inline-flex items-center gap-2 rounded-full border border-ink-900/10 bg-white px-6 py-3.5 text-base font-semibold text-ink-800 transition hover:border-ink-900/25 hover:bg-cream-50 active:scale-95"
            @click="scrollToId('categories')"
          >
            <LayoutGrid :size="18" class="text-brand-500" />
            دیدن دسته‌بندی‌ها
          </button>
        </div>

        <!-- live stats from the API -->
        <dl
          class="mx-auto mt-10 grid max-w-lg animate-fade-up grid-cols-3 gap-2.5 sm:gap-3 lg:mx-0"
          style="animation-delay: 0.32s"
        >
          <div class="rounded-2xl border border-white bg-white/70 px-3 py-3.5 text-center backdrop-blur transition duration-300 hover:-translate-y-0.5 hover:bg-white/90 hover:shadow-card lg:text-start">
            <dt class="order-2 mt-1 block text-[11px] font-medium text-ink-500 sm:text-xs">تنقلات دست‌چین</dt>
            <dd class="order-1 text-2xl font-extrabold tabular-nums text-ink-900">
              {{ faNumber(shown[0]) }}<span class="text-brand-500">+</span>
            </dd>
          </div>
          <div class="rounded-2xl border border-white bg-white/70 px-3 py-3.5 text-center backdrop-blur transition duration-300 hover:-translate-y-0.5 hover:bg-white/90 hover:shadow-card lg:text-start">
            <dt class="order-2 mt-1 block text-[11px] font-medium text-ink-500 sm:text-xs">دسته‌بندی متنوع</dt>
            <dd class="order-1 text-2xl font-extrabold tabular-nums text-ink-900">
              {{ faNumber(shown[1]) }}<span class="text-brand-500">+</span>
            </dd>
          </div>
          <div class="rounded-2xl border border-white bg-white/70 px-3 py-3.5 text-center backdrop-blur transition duration-300 hover:-translate-y-0.5 hover:bg-white/90 hover:shadow-card lg:text-start">
            <dt class="order-2 mt-1 block text-[11px] font-medium text-ink-500 sm:text-xs">تومان هزینهٔ ارسال</dt>
            <dd class="order-1 text-2xl font-extrabold tabular-nums text-ink-900">{{ faNumber(shown[2]) }}</dd>
          </div>
        </dl>
      </div>

      <!-- ============================= visual ============================= -->
      <div
        class="relative z-0 mx-auto h-[440px] w-full max-w-[540px] animate-fade-up [perspective:1200px] sm:h-[500px] lg:h-[560px]"
        style="animation-delay: 0.18s"
        @pointermove="onVisualMove"
        @pointerleave="resetVisualTilt"
      >
        <!-- stage -->
        <div
          class="absolute left-1/2 top-1/2 h-[330px] w-[330px] -translate-x-1/2 -translate-y-[52%] transition-transform duration-300 ease-out will-change-transform sm:h-[390px] sm:w-[390px] lg:h-[420px] lg:w-[420px]"
          :style="{ transform: `rotateX(${tiltX}deg) rotateY(${tiltY}deg)` }"
        >
          <!-- rotating conic aura -->
          <div
            class="animate-spin-slow absolute -inset-5 rounded-full opacity-80 blur-[1px] sm:-inset-7"
            aria-hidden="true"
            style="
              background: conic-gradient(
                from 0deg,
                transparent 0deg,
                rgb(242 91 42 / 0.7) 70deg,
                transparent 140deg,
                rgb(245 176 26 / 0.75) 210deg,
                transparent 280deg,
                rgb(226 61 90 / 0.6) 340deg,
                transparent 360deg
              );
              -webkit-mask: radial-gradient(farthest-side, transparent calc(100% - 4px), #000 calc(100% - 3px));
              mask: radial-gradient(farthest-side, transparent calc(100% - 4px), #000 calc(100% - 3px));
            "
          ></div>
          <div class="absolute inset-0 animate-spin-slow rounded-full border-2 border-dashed border-ink-900/10"></div>
          <div
            class="absolute inset-5 rounded-full bg-gradient-to-br from-saffron-300 via-saffron-200 to-brand-100 shadow-[inset_0_-30px_60px_rgba(242,91,42,.14),inset_0_24px_48px_rgba(255,255,255,.55)]"
          ></div>
          <div class="absolute inset-5 overflow-hidden rounded-full">
            <div class="fx-noise absolute inset-0" aria-hidden="true"></div>
            <div class="fx-breathe absolute -left-1/4 top-0 h-full w-1/2 bg-gradient-to-r from-transparent via-white/50 to-transparent" aria-hidden="true"></div>
          </div>
          <div class="absolute inset-10 rounded-full border border-white/60"></div>
          <div class="absolute inset-0 grid place-items-center">
            <PackShot
              :slug="heroSlug"
              :name="heroName"
              :weight="heroWeight"
              class="animate-float-soft w-[88%] drop-shadow-[0_35px_28px_rgba(30,24,20,.22)]"
            />
          </div>
        </div>

        <!-- decorative sparkles -->
        <Sparkles class="fx-twinkle absolute end-6 top-4 h-7 w-7 text-brand-400 sm:end-10 sm:top-6" aria-hidden="true" />
        <Sparkles class="fx-twinkle absolute bottom-32 end-24 h-5 w-5 text-saffron-500" style="animation-delay: -1.2s" aria-hidden="true" />
        <Sparkles class="fx-twinkle absolute start-8 top-24 hidden h-6 w-6 text-berry-400 sm:block" style="animation-delay: -2.1s" aria-hidden="true" />
        <Sparkles class="fx-twinkle absolute bottom-24 start-20 hidden h-4 w-4 text-leaf-500 sm:block" style="animation-delay: -0.6s" aria-hidden="true" />
        <span class="fx-twinkle absolute start-16 top-24 hidden h-3 w-3 rotate-45 rounded-[3px] bg-brand-400 sm:block" aria-hidden="true"></span>
        <span class="fx-twinkle absolute bottom-10 start-1/2 hidden h-2.5 w-2.5 rotate-45 rounded-[2px] bg-leaf-500 sm:block" style="animation-delay: -1.7s" aria-hidden="true"></span>
        <span class="fx-drift absolute end-1/4 top-1/2 hidden h-14 w-14 rounded-2xl border border-white/70 bg-white/35 shadow-card backdrop-blur-md lg:block" aria-hidden="true"></span>

        <!-- quality chip -->
        <div
          class="absolute end-0 top-10 z-20 hidden animate-float items-center gap-2.5 rounded-2xl border border-white bg-white/90 px-4 py-3 shadow-card backdrop-blur sm:flex"
          style="animation-delay: -3.4s"
        >
          <span class="grid h-9 w-9 place-items-center rounded-xl bg-leaf-100 text-leaf-600">
            <BadgeCheck :size="19" />
          </span>
          <span class="flex flex-col leading-tight">
            <span class="text-[12.5px] font-extrabold text-ink-900">کیفیت تضمینی</span>
            <span class="text-[10.5px] text-ink-500">تازه و دست‌چین‌شده</span>
          </span>
        </div>

        <!-- nuts product card -->
        <button
          v-if="nutsProduct"
          type="button"
          class="absolute start-0 top-0 z-20 flex animate-float items-center gap-3 rounded-[24px] border border-white bg-white/90 p-2.5 pe-4 text-start shadow-lift backdrop-blur transition-transform duration-300 hover:scale-[1.03] sm:start-2 sm:top-2"
          style="animation-delay: -0.8s"
          :aria-label="`مشاهده سریع ${nutsProduct.name}`"
          @click="shop.openQuickView(nutsProduct.id)"
        >
          <span class="grid h-[64px] w-[64px] shrink-0 place-items-center overflow-hidden rounded-2xl bg-gradient-to-br from-[#E4F0E2] to-[#C4DDC5] sm:h-[72px] sm:w-[72px]">
            <PackShot slug="mixed-nuts" :name="nutsProduct.name" :weight="nutsProduct.weight_grams" class="w-[94%]" />
          </span>
          <span class="flex flex-col">
            <span class="text-[13px] font-extrabold text-ink-900">{{ nutsProduct.name }}</span>
            <span class="mt-0.5 flex items-center gap-1.5 text-[11px] text-ink-500">
              {{ faNumber(nutsProduct.effective_price) }} تومان
              <span v-if="nutsProduct.discount_percent > 0" class="font-bold text-berry-500">
                {{ faNumber(nutsProduct.discount_percent) }}٪
              </span>
            </span>
            <span class="mt-1.5 inline-flex w-fit items-center gap-1.5 rounded-full bg-leaf-100 px-2 py-0.5 text-[10px] font-bold text-leaf-700">
              <span class="h-1.5 w-1.5 rounded-full bg-leaf-500"></span>
              موجود
            </span>
          </span>
        </button>

        <!-- chocolate deal card -->
        <div
          v-if="chocProduct"
          class="absolute bottom-1 end-0 z-20 flex animate-float items-center gap-3 rounded-[24px] bg-ink-900 p-2.5 pe-4 text-cream-50 shadow-lift sm:end-2"
          style="animation-delay: -2.2s"
        >
          <span class="grid h-[64px] w-[64px] shrink-0 place-items-center overflow-hidden rounded-2xl bg-gradient-to-br from-[#F2E6DC] to-[#DFC8B6]">
            <PackShot slug="dark-chocolate" :name="chocProduct.name" :weight="chocProduct.weight_grams" class="w-[94%]" />
          </span>
          <span class="flex flex-col">
            <span class="text-[10px] font-medium text-cream-100/60">پیشنهاد ویژهٔ اسنک‌شاپ</span>
            <span class="text-[13px] font-extrabold">{{ chocProduct.name }}</span>
            <span class="mt-0.5 flex items-center gap-1.5 text-[11px] font-bold text-saffron-300">
              {{ faNumber(chocProduct.effective_price) }} تومان
              <span v-if="chocProduct.discount_percent > 0" class="rounded-full bg-berry-500 px-1.5 py-0.5 text-[9.5px] font-extrabold text-white">
                {{ faNumber(chocProduct.discount_percent) }}٪ تخفیف
              </span>
            </span>
          </span>
          <button
            type="button"
            class="ms-1 grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-500 text-white shadow-glow transition hover:bg-brand-600 active:scale-90 disabled:opacity-40"
            :disabled="chocProduct.stock <= 0"
            aria-label="افزودن شکلات تلخ به سبد خرید"
            @click="shop.addItem(chocProduct.id)"
          >
            <Plus :size="18" :stroke-width="2.6" />
          </button>
        </div>

        <!-- starburst sticker -->
        <div
          class="absolute bottom-14 start-1 z-20 grid h-[86px] w-[86px] animate-float-soft place-items-center rounded-full bg-saffron-400 text-center shadow-[0_18px_30px_-14px_rgba(245,176,26,.9)] sm:h-24 sm:w-24"
          style="--rot: -8deg"
        >
          <span class="absolute inset-1.5 rounded-full border border-dashed border-ink-900/25"></span>
          <span class="font-display text-[19px] leading-[1.25] text-ink-900 sm:text-[21px]">تازه و<br />خوشمزه!</span>
        </div>
      </div>
    </div>
  </section>
</template>
