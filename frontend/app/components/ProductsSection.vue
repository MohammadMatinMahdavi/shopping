<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue';
import { ChevronDown, RotateCcw, Search, SearchX, Sparkles, WifiOff, X } from 'lucide-vue-next';
import ProductCard from './ProductCard.vue';
import { useShopStore } from '../stores/shop';
import type { SortKey } from '../types';
import { faNumber } from '../lib/format';

const shop = useShopStore();
const sort = ref<SortKey>('featured');
const onlyInStock = ref(false);
const tabRefs = ref<Record<string, HTMLButtonElement | null>>({});

const tabs = computed(() => [
  { name: 'all', label: 'همه', count: shop.products.length },
  ...shop.categories.map((cat) => ({ name: cat.name, label: cat.name, count: cat.count })),
]);

const filtered = computed(() => {
  const q = shop.query.trim().toLowerCase();
  const list = shop.products.filter((product) => {
    if (shop.category !== 'all' && product.category !== shop.category) return false;
    if (onlyInStock.value && product.stock <= 0) return false;
    if (q) {
      const haystack = `${product.name} ${product.category ?? ''} ${product.description ?? ''}`.toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });

  const sorted = [...list];
  switch (sort.value) {
    case 'price-asc':
      sorted.sort((a, b) => a.effective_price - b.effective_price);
      break;
    case 'price-desc':
      sorted.sort((a, b) => b.effective_price - a.effective_price);
      break;
    case 'stock':
      sorted.sort((a, b) => b.stock - a.stock);
      break;
    case 'discount':
      sorted.sort(
        (a, b) => b.discount_percent - a.discount_percent || a.effective_price - b.effective_price,
      );
      break;
    default:
      break;
  }
  return sorted;
});

const hasActiveFilters = computed(
  () => shop.category !== 'all' || shop.query.trim() !== '' || onlyInStock.value,
);

function clearFilters() {
  shop.resetFilters();
  onlyInStock.value = false;
  sort.value = 'featured';
}

function selectCategory(name: string) {
  shop.setCategory(name);
}

watch(
  () => shop.categoryScrollTick,
  async () => {
    await nextTick();
    tabRefs.value[shop.category]?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  },
);
</script>

<template>
  <section id="products" class="relative scroll-mt-24 py-12 sm:py-16">
    <div
      class="pointer-events-none absolute inset-x-0 top-0 -z-0 h-96 overflow-hidden"
      aria-hidden="true"
    >
      <div class="absolute inset-0 bg-gradient-to-b from-saffron-200/35 via-cream-100/0 to-transparent"></div>
      <div class="fx-blob absolute -end-24 top-10 h-80 w-80 rounded-full bg-brand-200/35 blur-[110px]"></div>
      <div class="fx-blob absolute start-[-6%] top-48 h-72 w-72 rounded-full bg-berry-200/30 blur-[110px]" style="animation-delay: -9s"></div>
    </div>

    <div class="container-page relative">
      <!-- section header -->
      <div v-reveal class="mb-8 flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <span class="inline-flex items-center gap-2 rounded-full bg-brand-50 px-4 py-2 text-[13px] font-bold text-brand-600">
            <span class="relative flex h-1.5 w-1.5">
              <span class="fx-ping text-brand-500"></span>
              <span class="relative inline-flex h-1.5 w-1.5 rounded-full bg-brand-500"></span>
            </span>
            فروشگاه پخش پرویز نیا
          </span>
          <h2 class="mt-3 text-[28px] font-extrabold leading-tight text-ink-900 sm:text-[36px]">محصولات پخش پرویز نیا</h2>
          <p class="mt-2 max-w-lg text-[15px] leading-8 text-ink-500">
            خوشمزه‌ترین چیپس، پفک، شکلات و غلات صبحانه، اصل و اورجینال برای تو؛ با قیمت شفاف و ارسال رایگان به سراسر کشور.
          </p>
        </div>
        <div
          v-if="!shop.productsLoading && !shop.productsError"
          class="hidden items-center gap-2 rounded-full bg-cream-50 px-4 py-2.5 text-[13px] font-semibold text-ink-600 shadow-card ring-1 ring-ink-900/[.06] sm:flex"
        >
          <Sparkles :size="15" class="text-saffron-500" />
          {{ faNumber(filtered.length) }} محصول برای نمایش
        </div>
      </div>

      <!-- toolbar -->
      <div class="rounded-[28px] border border-ink-900/[.06] bg-cream-50/95 p-3 shadow-card backdrop-blur sm:p-4">
        <!-- category tabs -->
        <div
          class="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0"
          role="tablist"
          aria-label="فیلتر بر اساس دسته‌بندی"
        >
          <button
            v-for="tab in tabs"
            :key="tab.name"
            :ref="(el) => { tabRefs[tab.name] = el as HTMLButtonElement | null; }"
            type="button"
            role="tab"
            :aria-selected="shop.category === tab.name"
            class="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-4 py-2.5 text-sm font-bold transition active:scale-95"
            :class="
              shop.category === tab.name
                ? 'bg-ink-900 text-cream-50 shadow-card'
                : 'border border-ink-900/[.06] bg-cream-50 text-ink-600 hover:border-ink-900/15 hover:text-ink-900'
            "
            @click="selectCategory(tab.name)"
          >
            {{ tab.label }}
            <span
              class="rounded-full px-1.5 py-0.5 text-[10.5px] font-bold"
              :class="shop.category === tab.name ? 'bg-white/15 text-cream-50' : 'bg-cream-100 text-ink-500'"
            >
              {{ faNumber(tab.count) }}
            </span>
          </button>
        </div>

        <!-- second row -->
        <div class="mt-3 flex flex-wrap items-center justify-between gap-2.5 border-t border-dashed border-ink-900/10 pt-3">
          <!-- mobile search -->
          <div class="relative min-w-[180px] flex-1 lg:hidden">
            <Search :size="16" class="pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 text-ink-400" />
            <input
              v-model="shop.query"
              type="search"
              placeholder="جستجو در محصولات…"
              aria-label="جستجو در محصولات"
              class="w-full rounded-full border border-ink-900/10 bg-cream-50 py-2.5 pe-9 ps-9 text-sm text-ink-900 outline-none transition placeholder:text-ink-400 focus:border-brand-400 focus:ring-4 focus:ring-brand-100/60"
            />
            <button
              v-if="shop.query"
              type="button"
              class="absolute end-2.5 top-1/2 grid h-6 w-6 -translate-y-1/2 place-items-center rounded-full text-ink-400 transition hover:bg-cream-200 hover:text-ink-900"
              aria-label="پاک کردن جستجو"
              @click="shop.query = ''"
            >
              <X :size="14" />
            </button>
          </div>

          <div class="flex flex-wrap items-center gap-2">
            <!-- sort -->
            <div class="relative">
              <select
                v-model="sort"
                aria-label="مرتب‌سازی محصولات"
                class="cursor-pointer appearance-none rounded-full border border-ink-900/10 bg-cream-50 py-2.5 pe-9 ps-4 text-[13px] font-semibold text-ink-700 outline-none transition hover:border-ink-900/20 focus:border-brand-400 focus:ring-4 focus:ring-brand-100/60"
              >
                <option value="featured">پیشنهاد پخش پرویز نیا</option>
                <option value="discount">بیشترین تخفیف</option>
                <option value="price-asc">ارزان‌ترین</option>
                <option value="price-desc">گران‌ترین</option>
                <option value="stock">بیشترین موجودی</option>
              </select>
              <ChevronDown :size="15" class="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 text-ink-500" />
            </div>

            <!-- in-stock switch -->
            <label class="inline-flex cursor-pointer select-none items-center gap-2 rounded-full border border-ink-900/10 bg-cream-50 px-3 py-2 text-[13px] font-semibold text-ink-700 transition hover:border-ink-900/20">
              <input v-model="onlyInStock" type="checkbox" class="peer sr-only" />
              <span
                class="relative h-5 w-9 rounded-full bg-cream-300 transition-colors after:absolute after:right-0.5 after:top-0.5 after:h-4 after:w-4 after:rounded-full after:bg-white after:shadow after:transition-transform peer-checked:bg-leaf-500 peer-checked:after:-translate-x-4 peer-focus-visible:ring-2 peer-focus-visible:ring-brand-400"
                aria-hidden="true"
              ></span>
              فقط موجودها
            </label>

            <!-- clear filters -->
            <button
              v-if="hasActiveFilters"
              type="button"
              class="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3.5 py-2.5 text-xs font-bold text-brand-600 transition hover:bg-brand-100"
              @click="clearFilters"
            >
              <RotateCcw :size="13" />
              حذف فیلترها
            </button>
          </div>
        </div>
      </div>

      <!-- loading skeletons -->
      <div v-if="shop.productsLoading" class="mt-6 grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4" aria-hidden="true">
        <div v-for="n in 8" :key="n" class="rounded-[30px] border border-ink-900/[.04] bg-cream-50 p-3">
          <div class="skeleton aspect-[5/4.6] w-full rounded-[24px]"></div>
          <div class="space-y-3 px-2 pb-2 pt-4">
            <div class="skeleton h-4 w-2/3 rounded-full"></div>
            <div class="skeleton h-3 w-full rounded-full"></div>
            <div class="skeleton h-3 w-4/5 rounded-full"></div>
            <div class="flex items-center justify-between pt-2">
              <div class="skeleton h-6 w-24 rounded-full"></div>
              <div class="skeleton h-11 w-24 rounded-full"></div>
            </div>
          </div>
        </div>
      </div>

      <!-- error -->
      <div
        v-else-if="shop.productsError"
        class="mx-auto mt-8 max-w-md rounded-[32px] border border-ink-900/5 bg-cream-50 p-8 text-center shadow-card"
        role="alert"
      >
        <span class="mx-auto grid h-16 w-16 place-items-center rounded-full bg-berry-100 text-berry-500">
          <WifiOff :size="28" />
        </span>
        <h3 class="mt-4 text-lg font-extrabold text-ink-900">ارتباط با سرور برقرار نشد</h3>
        <p class="mt-2 text-sm leading-7 text-ink-500">{{ shop.productsError }}</p>
        <button
          type="button"
          class="mt-5 inline-flex items-center gap-2 rounded-full bg-ink-900 px-6 py-3 text-sm font-bold text-cream-50 transition hover:bg-ink-800 active:scale-95 disabled:opacity-60"
          :disabled="shop.productsLoading"
          @click="shop.loadProducts()"
        >
          <RotateCcw :size="16" />
          تلاش دوباره
        </button>
      </div>

      <!-- empty -->
      <div
        v-else-if="filtered.length === 0"
        class="mx-auto mt-8 max-w-md rounded-[32px] border border-ink-900/5 bg-cream-50 p-8 text-center shadow-card"
      >
        <span class="mx-auto grid h-16 w-16 place-items-center rounded-full bg-saffron-100 text-saffron-500">
          <SearchX :size="28" />
        </span>
        <template v-if="shop.products.length === 0">
          <h3 class="mt-4 text-lg font-extrabold text-ink-900">هنوز محصولی ثبت نشده است</h3>
          <p class="mt-2 text-sm leading-7 text-ink-500">به‌زودی محصولات خوشمزهٔ جدیدی به فروشگاه اضافه می‌شوند.</p>
        </template>
        <template v-else>
          <h3 class="mt-4 text-lg font-extrabold text-ink-900">محصولی پیدا نشد!</h3>
          <p class="mt-2 text-sm leading-7 text-ink-500">
            با این فیلترها چیزی پیدا نکردیم. عبارت دیگری را جستجو کن یا فیلترها را حذف کن.
          </p>
          <button
            type="button"
            class="mt-5 inline-flex items-center gap-2 rounded-full bg-ink-900 px-6 py-3 text-sm font-bold text-cream-50 transition hover:bg-ink-800 active:scale-95"
            @click="clearFilters"
          >
            <RotateCcw :size="16" />
            حذف فیلترها
          </button>
        </template>
      </div>

      <!-- product grid -->
      <div v-else class="mt-6 grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
        <ProductCard
          v-for="(product, index) in filtered"
          :key="product.id"
          :product="product"
          :index="index"
        />
      </div>
    </div>
  </section>
</template>
