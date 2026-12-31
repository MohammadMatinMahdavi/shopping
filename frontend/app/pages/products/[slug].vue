<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import {
  ArrowRight,
  Check,
  Flame,
  Minus,
  PackageX,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Tag,
  Truck,
} from 'lucide-vue-next';
import ProductCard from '~/components/ProductCard.vue';
import ProductVisual from '~/components/ProductVisual.vue';
import { getImageSlug, getProductDescription } from '~/data/catalog';
import { getPackBackground } from '~/data/packs';
import { breadcrumbSchema, itemListSchema, productImageUrl, productSchema } from '~/lib/schema';
import { categoryPath, decodeURIComponentSafe, findProductBySlug, getProductSlug, productPath, productSeoDescription, productSeoTitle } from '~/lib/urls';
import { relatedProducts } from '~/lib/productSort';
import { trackViewItem } from '~/lib/analytics';
import { faNumber, toman } from '~/lib/format';
import { useShopStore } from '~/stores/shop';

const route = useRoute();
const config = useRuntimeConfig();
const siteUrl = String(config.public.siteUrl || '');
const shop = useShopStore();

const rawSlug = Array.isArray(route.params.slug) ? route.params.slug[0] : route.params.slug;
const requestedSlug = String(rawSlug ?? '');

const { products, ok } = await useCatalog();
const product = findProductBySlug(products.value, requestedSlug);

if (!product) {
  throw createError({
    statusCode: 404,
    statusMessage: 'Not Found',
    message: 'محصول مورد نظر پیدا نشد',
    fatal: true,
  });
}

// Legacy / id-based or otherwise non-canonical URLs permanently move to the single canonical slug.
const canonicalSlug = getProductSlug(product);
const canonicalPath = productPath(product);
const pathMatchesCanonical = decodeURIComponentSafe(route.path) === decodeURIComponentSafe(canonicalPath);
if (decodeURIComponentSafe(requestedSlug) !== canonicalSlug || !pathMatchesCanonical) {
  await navigateTo({ path: canonicalPath, query: route.query, hash: route.hash }, { redirectCode: 301, replace: true });
}

const description = getProductDescription(product);
const inStock = product.stock > 0;
const hasDiscount = product.discount_percent > 0 && product.effective_price < product.price;
const saving = Math.max(0, product.price - product.effective_price);
const visualSlug = getImageSlug(product.image_url);
const bg = getPackBackground(visualSlug);
const imageUrl = productImageUrl(product, siteUrl);

const related = computed(() => relatedProducts(products.value, product, 4));

const breadcrumbs = [
  { name: 'خانه', path: '/' },
  { name: 'محصولات', path: '/products' },
  ...(product.category ? [{ name: product.category, path: categoryPath(product.category) }] : []),
  { name: product.name, path: canonicalPath },
];

usePageSeo({
  title: productSeoTitle(product),
  description: productSeoDescription(product, description),
  path: canonicalPath,
  image: imageUrl,
  type: 'product',
});

useJsonLd(
  [
    breadcrumbSchema(breadcrumbs, siteUrl),
    productSchema(product, { siteUrl, description, imageUrl }),
    ...(related.value.length
      ? [
          itemListSchema(related.value, {
            siteUrl,
            name: 'محصولات مرتبط',
            description: `محصولات مرتبط با ${product.name}`,
            listId: canonicalPath,
          }),
        ]
      : []),
  ],
  'jsonld-product',
);

/* ------------------------------ cart controls ------------------------------ */
const flavors = product.flavors ?? [];
const qty = ref(1);
const selectedFlavor = ref<string | null>(flavors.length === 1 ? flavors[0]! : null);
const cartQty = computed(() => shop.quantityInCart(product.id));
const selectedCartQty = computed(() => {
  if (flavors.length === 0) return shop.quantityInCart(product.id);
  return selectedFlavor.value ? shop.quantityInCart(product.id, selectedFlavor.value) : 0;
});
const maxSelectable = computed(() => Math.max(0, product.stock - cartQty.value));
const flavorMissing = computed(() => flavors.length > 0 && !selectedFlavor.value);
const canAdd = computed(() => inStock && maxSelectable.value > 0 && !flavorMissing.value);

function pickFlavor(flavor: string) {
  selectedFlavor.value = flavor;
  qty.value = 1;
}
function dec() {
  qty.value = Math.max(1, qty.value - 1);
}
function inc() {
  qty.value = Math.min(Math.max(1, maxSelectable.value), qty.value + 1);
}
function addToCart() {
  if (!product || !canAdd.value) return;
  shop.addItem(product.id, Math.min(qty.value, maxSelectable.value), selectedFlavor.value);
  qty.value = 1;
}

onMounted(() => {
  if (product) trackViewItem(product);
});
</script>

<template>
  <div class="relative">
    <!-- ambient background -->
    <div class="pointer-events-none absolute inset-x-0 top-0 -z-0 h-[520px] overflow-hidden" aria-hidden="true">
      <div class="absolute inset-0 bg-gradient-to-b from-cream-200/80 via-cream-100/40 to-transparent"></div>
      <div class="fx-blob absolute -left-24 top-6 h-72 w-72 rounded-full bg-saffron-200/45 blur-[90px]"></div>
      <div class="fx-blob absolute -right-20 top-16 h-80 w-80 rounded-full bg-brand-100/60 blur-[100px]" style="animation-delay: -8s"></div>
    </div>

    <div class="container-page relative pb-16 pt-6 sm:pt-10">
      <!-- breadcrumb -->
      <nav aria-label="مسیر صفحه" class="text-[12px] text-ink-500">
        <ol class="flex flex-wrap items-center gap-1.5">
          <li v-for="(crumb, index) in breadcrumbs" :key="crumb.path" class="flex items-center gap-1.5">
            <span v-if="index > 0" aria-hidden="true" class="text-ink-300">/</span>
            <NuxtLink
              v-if="index < breadcrumbs.length - 1"
              :to="crumb.path!"
              class="font-semibold transition hover:text-brand-600"
            >
              {{ crumb.name }}
            </NuxtLink>
            <span v-else aria-current="page" class="max-w-[46vw] truncate font-bold text-ink-800 sm:max-w-none">{{ crumb.name }}</span>
          </li>
        </ol>
      </nav>

      <article class="mt-6 grid gap-6 lg:grid-cols-[1.02fr_.98fr] lg:gap-10">
        <!-- visual -->
        <div>
          <div
            class="fx-sheen relative aspect-[5/4.6] w-full overflow-hidden rounded-[36px] shadow-lift ring-1 ring-ink-900/[.04]"
            :style="{ background: `linear-gradient(140deg, ${bg.from}, ${bg.to})` }"
          >
            <span class="pointer-events-none absolute inset-0 bg-dots opacity-40" aria-hidden="true"></span>
            <span class="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/30" aria-hidden="true"></span>
            <span class="pointer-events-none absolute -bottom-14 -left-10 h-48 w-48 rounded-full bg-white/20" aria-hidden="true"></span>

            <ProductVisual
              :image-url="product.image_url"
              :name="product.name"
              :weight="product.weight_grams"
              eager
              class="absolute inset-x-0 bottom-0 mx-auto w-[82%] max-w-[420px] drop-shadow-[0_28px_26px_rgba(30,24,20,.22)]"
              :class="inStock ? '' : 'opacity-80 saturate-[.55]'"
            />

            <span
              v-if="hasDiscount"
              class="absolute left-5 top-5 inline-flex items-center gap-1.5 rounded-full bg-gradient-to-l from-berry-500 to-brand-500 px-3.5 py-1.5 text-xs font-extrabold text-white shadow-[0_10px_20px_-8px_rgba(226,61,90,.8)]"
            >
              <Tag :size="13" :stroke-width="2.8" />
              {{ faNumber(product.discount_percent) }}٪ تخفیف
            </span>
            <span
              v-if="!inStock"
              class="absolute bottom-5 right-5 rounded-full bg-ink-900/85 px-4 py-2 text-xs font-bold text-cream-50 backdrop-blur"
            >
              فعلاً ناموجود
            </span>
          </div>
        </div>

        <!-- summary -->
        <div class="flex flex-col">
          <div class="flex flex-wrap items-center gap-2">
            <NuxtLink
              v-if="product.category"
              :to="breadcrumbs[breadcrumbs.length - 2]!.path!"
              class="inline-flex items-center gap-1.5 rounded-full bg-cream-50 px-3.5 py-1.5 text-[13px] font-bold text-ink-700 shadow-card ring-1 ring-ink-900/[.05] transition hover:text-brand-600"
            >
              {{ product.category }}
            </NuxtLink>
            <span
              v-if="product.packaging"
              class="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1.5 text-[12px] font-bold text-brand-700 ring-1 ring-brand-200"
            >
              {{ product.packaging }}
            </span>
            <span
              v-if="product.weight_grams"
              class="inline-flex items-center rounded-full bg-cream-200/70 px-3 py-1.5 text-[12px] font-semibold text-ink-600"
            >
              وزن: {{ faNumber(product.weight_grams) }} گرم
            </span>
          </div>

          <h1 class="mt-4 text-[26px] font-extrabold leading-[1.5] text-ink-900 sm:text-[34px] sm:leading-[1.45]">
            {{ product.name }}
          </h1>

          <p class="mt-3 text-[15px] leading-8 text-ink-600">{{ description }}</p>

          <!-- price panel -->
          <div class="mt-6 rounded-[28px] border border-ink-900/[.06] bg-cream-50 p-5 shadow-card ring-1 ring-ink-900/[.03] sm:p-6">
            <div class="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p class="text-[11.5px] font-semibold text-ink-400">قیمت فروش</p>
                <p class="mt-1 flex flex-wrap items-baseline gap-2">
                  <span class="text-[30px] font-extrabold leading-none" :class="hasDiscount ? 'text-brand-600' : 'text-ink-900'">
                    {{ faNumber(product.effective_price) }}
                  </span>
                  <span class="text-sm font-semibold text-ink-500">تومان</span>
                </p>
              </div>
              <div v-if="hasDiscount" class="text-end">
                <p class="text-[12px] text-ink-400">
                  قیمت اصلی:
                  <span class="line-through decoration-berry-400/70 decoration-[1.5px]">{{ faNumber(product.price) }} تومان</span>
                </p>
                <p class="mt-1 text-[12px] font-bold text-leaf-600">
                  {{ faNumber(saving) }} تومان تخفیف
                </p>
              </div>
            </div>

            <!-- stock status -->
            <p
              class="mt-4 flex items-center gap-2 text-[12.5px] font-bold"
              :class="!inStock ? 'text-berry-600' : product.stock <= 5 ? 'text-saffron-500' : 'text-leaf-600'"
            >
              <template v-if="!inStock">
                <PackageX :size="16" />
                این محصول فعلاً ناموجود است؛ به‌زودی دوباره شارژ می‌شود.
              </template>
              <template v-else-if="product.stock <= 5">
                <Flame :size="16" />
                فقط {{ faNumber(product.stock) }} عدد در انبار باقی مانده است.
              </template>
              <template v-else>
                <Check :size="16" />
                موجود در انبار — آمادهٔ ارسال
              </template>
            </p>

            <!-- flavor picker -->
            <div v-if="flavors.length > 0" class="mt-5 border-t border-dashed border-ink-900/10 pt-4">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <h2 class="text-[13.5px] font-extrabold text-ink-900">انتخاب طعم</h2>
                <span v-if="flavorMissing" class="text-[11.5px] font-bold text-berry-600">برای خرید، یکی از طعم‌ها را انتخاب کن</span>
                <span v-else class="text-[11.5px] font-semibold text-leaf-600">طعم انتخابی: {{ selectedFlavor }}</span>
              </div>
              <div class="mt-2.5 flex flex-wrap gap-2" role="radiogroup" aria-label="انتخاب طعم">
                <button
                  v-for="flavor in flavors"
                  :key="flavor"
                  type="button"
                  role="radio"
                  :aria-checked="selectedFlavor === flavor"
                  class="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-[12.5px] font-bold transition active:scale-95"
                  :class="
                    selectedFlavor === flavor
                      ? 'border-brand-500 bg-brand-500 text-white shadow-glow'
                      : 'border-ink-900/10 bg-cream-50 text-ink-700 hover:border-brand-300 hover:text-brand-600'
                  "
                  @click="pickFlavor(flavor)"
                >
                  <Check v-if="selectedFlavor === flavor" :size="13" :stroke-width="3" />
                  {{ flavor }}
                </button>
              </div>
              <p v-if="selectedFlavor && selectedCartQty > 0" class="mt-2 text-[11.5px] font-semibold text-leaf-600">
                از طعم «{{ selectedFlavor }}» {{ faNumber(selectedCartQty) }} عدد در سبدت داری.
              </p>
            </div>

            <!-- purchase controls -->
            <div v-if="inStock" class="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
              <div
                v-if="canAdd"
                class="flex h-13 items-center justify-between gap-1 rounded-full border border-ink-900/10 bg-cream-50 p-1 sm:w-36"
                role="group"
                aria-label="انتخاب تعداد"
              >
                <button
                  type="button"
                  class="grid h-11 w-11 place-items-center rounded-full bg-cream-50 text-ink-800 shadow-sm transition hover:text-brand-600 active:scale-90 disabled:opacity-40"
                  :disabled="qty <= 1"
                  aria-label="کاهش تعداد"
                  @click="dec"
                >
                  <Minus :size="16" />
                </button>
                <span class="min-w-8 text-center text-base font-extrabold text-ink-900" aria-live="polite">{{ faNumber(qty) }}</span>
                <button
                  type="button"
                  class="grid h-11 w-11 place-items-center rounded-full bg-ink-900 text-cream-50 shadow-sm transition hover:bg-ink-800 active:scale-90 disabled:opacity-40"
                  :disabled="qty >= maxSelectable"
                  aria-label="افزایش تعداد"
                  @click="inc"
                >
                  <Plus :size="16" />
                </button>
              </div>

              <button
                type="button"
                class="inline-flex h-13 flex-1 items-center justify-center gap-2.5 rounded-full bg-gradient-to-l from-brand-600 to-brand-500 px-6 text-[15px] font-bold text-white shadow-glow transition hover:brightness-105 active:scale-[.98] disabled:cursor-not-allowed disabled:opacity-50"
                :disabled="!canAdd"
                :aria-label="`افزودن ${product.name} به سبد خرید`"
                @click="addToCart"
              >
                <ShoppingBag :size="18" />
                <template v-if="flavorMissing">ابتدا طعم را انتخاب کن</template>
                <template v-else-if="maxSelectable <= 0">حداکثر موجودی در سبد شماست</template>
                <template v-else>
                  افزودن به سبد خرید{{ selectedFlavor ? ` — ${selectedFlavor}` : '' }}
                </template>
              </button>
            </div>
            <p v-else class="mt-5 rounded-2xl bg-cream-100 px-4 py-3 text-[12.5px] leading-7 text-ink-600">
              می‌توانی مشخصات این محصول را ببینی و بعداً از همین صفحه خرید را انجام دهی.
            </p>

            <div v-if="cartQty > 0" class="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-leaf-100/70 px-4 py-3 text-[12.5px] font-semibold text-leaf-700">
              <span>این محصول با تعداد {{ faNumber(cartQty) }} در سبد خرید توست.</span>
              <button
                type="button"
                class="inline-flex items-center gap-1 rounded-full bg-cream-50 px-3.5 py-1.5 text-[13px] font-bold text-ink-800 shadow-sm transition hover:text-brand-600"
                @click="shop.openCart()"
              >
                مشاهدهٔ سبد
                <ArrowRight :size="14" class="rotate-180" />
              </button>
            </div>

            <!-- trust -->
            <ul class="mt-5 grid gap-2.5 border-t border-dashed border-ink-900/10 pt-4 text-[12.5px] text-ink-600 sm:grid-cols-2">
              <li class="flex items-center gap-2">
                <Truck :size="16" class="shrink-0 text-brand-500" />
                ارسال به سراسر کشور
              </li>
              <li class="flex items-center gap-2">
                <ShieldCheck :size="16" class="shrink-0 text-leaf-500" />
                پرداخت امن از طریق زرین‌پال
              </li>
            </ul>
          </div>
        </div>
      </article>

      <!-- description & specs -->
      <div class="mt-10 grid gap-6 lg:grid-cols-[1.35fr_.65fr]">
        <section aria-labelledby="product-description-heading" class="rounded-[30px] border border-ink-900/[.05] bg-cream-50 p-6 shadow-card sm:p-8">
          <h2 id="product-description-heading" class="text-2xl font-extrabold text-ink-900">توضیحات و مشخصات {{ product.name }}</h2>
          <p class="mt-3 text-[15px] leading-8 text-ink-600">{{ description }}</p>

          <div class="mt-6 overflow-hidden rounded-2xl border border-ink-900/[.06]">
            <table class="w-full text-start text-[13px]">
              <caption class="sr-only">مشخصات فنی {{ product.name }}</caption>
              <tbody>
                <tr v-if="product.category" class="border-b border-ink-900/[.05]">
                  <th scope="row" class="w-36 bg-cream-50 px-4 py-3 text-start font-bold text-ink-600">دسته‌بندی</th>
                  <td class="px-4 py-3 text-ink-800">
                    <NuxtLink :to="breadcrumbs[breadcrumbs.length - 2]!.path!" class="font-semibold text-brand-600 hover:underline">
                      {{ product.category }}
                    </NuxtLink>
                  </td>
                </tr>
                <tr v-if="product.packaging" class="border-b border-ink-900/[.05]">
                  <th scope="row" class="bg-cream-50 px-4 py-3 text-start font-bold text-ink-600">بسته‌بندی</th>
                  <td class="px-4 py-3 text-ink-800">{{ product.packaging }}</td>
                </tr>
                <tr v-if="product.weight_grams" class="border-b border-ink-900/[.05]">
                  <th scope="row" class="bg-cream-50 px-4 py-3 text-start font-bold text-ink-600">وزن</th>
                  <td class="px-4 py-3 text-ink-800">{{ faNumber(product.weight_grams) }} گرم</td>
                </tr>
                <tr v-if="flavors.length > 0" class="border-b border-ink-900/[.05]">
                  <th scope="row" class="bg-cream-50 px-4 py-3 text-start font-bold text-ink-600">طعم‌ها</th>
                  <td class="px-4 py-3 text-ink-800">{{ flavors.join('، ') }}</td>
                </tr>
                <tr class="border-b border-ink-900/[.05]">
                  <th scope="row" class="bg-cream-50 px-4 py-3 text-start font-bold text-ink-600">وضعیت موجودی</th>
                  <td class="px-4 py-3 text-ink-800">{{ inStock ? `موجود (${faNumber(product.stock)} عدد)` : 'ناموجود' }}</td>
                </tr>
                <tr>
                  <th scope="row" class="bg-cream-50 px-4 py-3 text-start font-bold text-ink-600">کد کالا</th>
                  <td class="px-4 py-3 text-ink-800" dir="ltr">SNK-{{ product.id }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <aside v-if="product.category" class="panel-dark flex flex-col justify-between gap-4 rounded-[30px] bg-ink-900 p-6 text-cream-50 shadow-lift sm:p-8">
          <div>
            <span class="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-[11.5px] font-bold text-cream-100/80">
              دسته‌بندی مرتبط
            </span>
            <h2 class="mt-4 text-2xl font-extrabold leading-snug">دیگر محصولات «{{ product.category }}»</h2>
            <p class="mt-2 text-[13px] leading-7 text-cream-100/65">
              همهٔ محصولات این دسته‌بندی را با قیمت و موجودی به‌روز در صفحهٔ اختصاصی آن ببین.
            </p>
          </div>
          <NuxtLink
            :to="breadcrumbs[breadcrumbs.length - 2]!.path!"
            class="inline-flex items-center justify-center gap-2 rounded-full bg-cream-50 px-5 py-3.5 text-[15px] font-bold text-ink-900 transition hover:bg-cream-100 active:scale-95"
          >
            مشاهدهٔ دسته‌بندی {{ product.category }}
            <ArrowRight :size="16" class="rotate-180" />
          </NuxtLink>
        </aside>
      </div>

      <!-- related -->
      <section v-if="related.length" aria-labelledby="related-products-heading" class="mt-12">
        <div class="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="related-products-heading" class="text-2xl font-extrabold text-ink-900 sm:text-[28px]">محصولات مرتبط</h2>
            <p class="mt-1.5 text-[13px] leading-7 text-ink-500">پیشنهادهای هم‌دسته و محبوب پخش پرویز نیا برای تکمیل خرید تو</p>
          </div>
          <NuxtLink to="/products" class="text-[12.5px] font-bold text-brand-600 transition hover:text-brand-700">
            مشاهدهٔ همهٔ محصولات ←
          </NuxtLink>
        </div>
        <div class="grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 sm:gap-5 lg:grid-cols-4">
          <ProductCard v-for="(item, index) in related" :key="item.id" :product="item" :index="index" />
        </div>
      </section>

      <p v-if="!ok" class="sr-only">اطلاعات این محصول در حال حاضر از سرور دریافت نشد.</p>
    </div>
  </div>
</template>
