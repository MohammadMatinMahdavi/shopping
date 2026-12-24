<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import {
  ArrowLeft,
  CheckCircle2,
  CircleAlert,
  Filter,
  Package,
  PackagePlus,
  Pencil,
  RefreshCw,
  Search,
  SearchX,
  SlidersHorizontal,
  X,
} from 'lucide-vue-next';
import { useAdminStore } from '../../stores/admin';
import ProductVisual from '../../components/ProductVisual.vue';
import StatusBadge from '../../components/admin/StatusBadge.vue';
import AdminPagination from '../../components/admin/AdminPagination.vue';
import { faNumber, toman } from '../../lib/format';

const route = useRoute();
const router = useRouter();
const store = useAdminStore();

const PER_PAGE = 10;

const search = ref('');
const category = ref('all');
const status = ref<'all' | 'active' | 'inactive' | 'low' | 'out'>('all');
const sort = ref<'newest' | 'name' | 'price-asc' | 'price-desc' | 'stock-asc'>('newest');
const page = ref(1);

const savedNotice = ref('');

onMounted(() => {
  void store.loadProducts();
  const saved = typeof route.query.saved === 'string' ? route.query.saved : '';
  if (saved === 'created') savedNotice.value = 'محصول جدید با موفقیت به فروشگاه اضافه شد.';
  else if (saved === 'updated') savedNotice.value = 'تغییرات محصول با موفقیت ذخیره شد.';
  else if (saved === 'settings') savedNotice.value = 'تنظیمات فروشگاه با موفقیت ذخیره شد.';
});

function dismissSaved() {
  savedNotice.value = '';
  if (route.query.saved) {
    const query = { ...route.query };
    delete query.saved;
    void router.replace({ query });
  }
}

const categories = computed(() => {
  const set = new Set<string>();
  store.products.forEach((product) => {
    if (product.category) set.add(product.category);
  });
  return Array.from(set).sort((a, b) => a.localeCompare(b, 'fa'));
});

const stats = computed(() => {
  const all = store.products;
  return {
    total: all.length,
    active: all.filter((p) => p.isActive).length,
    low: all.filter((p) => p.stock > 0 && p.stock <= p.lowStockThreshold).length,
    out: all.filter((p) => p.stock <= 0).length,
  };
});

const filtered = computed(() => {
  const q = search.value.trim().toLowerCase();
  const list = store.products.filter((product) => {
    if (category.value !== 'all' && (product.category ?? '') !== category.value) return false;
    if (status.value === 'active' && !product.isActive) return false;
    if (status.value === 'inactive' && product.isActive) return false;
    if (status.value === 'low' && !(product.stock > 0 && product.stock <= product.lowStockThreshold)) return false;
    if (status.value === 'out' && product.stock > 0) return false;
    if (q) {
      const haystack = `${product.name} ${product.category ?? ''} ${product.id}`.toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });

  const sorted = list.slice();
  switch (sort.value) {
    case 'name':
      sorted.sort((a, b) => a.name.localeCompare(b.name, 'fa'));
      break;
    case 'price-asc':
      sorted.sort((a, b) => a.effectivePrice - b.effectivePrice);
      break;
    case 'price-desc':
      sorted.sort((a, b) => b.effectivePrice - a.effectivePrice);
      break;
    case 'stock-asc':
      sorted.sort((a, b) => a.stock - b.stock);
      break;
    default:
      sorted.sort((a, b) => b.id - a.id);
  }
  return sorted;
});

const pageCount = computed(() => Math.max(1, Math.ceil(filtered.value.length / PER_PAGE)));
const paged = computed(() => filtered.value.slice((page.value - 1) * PER_PAGE, page.value * PER_PAGE));

watch([search, category, status, sort], () => {
  page.value = 1;
});

watch(pageCount, (count) => {
  if (page.value > count) page.value = count;
});

const hasFilters = computed(
  () => !!search.value.trim() || category.value !== 'all' || status.value !== 'all' || sort.value !== 'newest',
);

function resetFilters() {
  search.value = '';
  category.value = 'all';
  status.value = 'all';
  sort.value = 'newest';
}

function refresh() {
  void store.loadProducts(true);
}

function stockState(product: { stock: number; lowStockThreshold: number }): 'in' | 'low' | 'out' {
  if (product.stock <= 0) return 'out';
  if (product.stock <= product.lowStockThreshold) return 'low';
  return 'in';
}

const statusChips: Array<{ key: typeof status.value; label: string; count: () => number }> = [
  { key: 'all', label: 'همه', count: () => stats.value.total },
  { key: 'active', label: 'فعال', count: () => stats.value.active },
  { key: 'low', label: 'کم‌موجود', count: () => stats.value.low },
  { key: 'out', label: 'ناموجود', count: () => stats.value.out },
];
</script>

<template>
  <div class="space-y-5">
    <!-- header -->
    <section class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h2 class="text-[22px] font-extrabold text-ink-900">محصولات فروشگاه</h2>
        <p class="mt-1.5 text-[12.5px] text-ink-500">
          {{ faNumber(stats.total) }} محصول در کاتالوگ •
          {{ faNumber(stats.active) }} فعال •
          {{ faNumber(stats.low + stats.out) }} نیازمند توجه
        </p>
      </div>
      <div class="flex items-center gap-2">
        <button type="button" class="adm-btn adm-btn-ghost" :disabled="store.productsLoading" @click="refresh">
          <RefreshCw :size="15" :class="store.productsLoading ? 'animate-spin' : ''" />
          به‌روزرسانی
        </button>
        <RouterLink to="/panel/products/new" class="adm-btn adm-btn-primary">
          <PackagePlus :size="17" />
          افزودن محصول جدید
        </RouterLink>
      </div>
    </section>

    <!-- saved banner -->
    <Transition name="adm-page">
      <div
        v-if="savedNotice"
        class="flex items-center gap-3 rounded-[22px] border border-leaf-200 bg-leaf-50 p-4 text-[12.5px] font-bold text-leaf-700"
        role="status"
      >
        <CheckCircle2 :size="18" class="shrink-0" />
        <span class="flex-1">{{ savedNotice }}</span>
        <button
          type="button"
          class="grid h-8 w-8 place-items-center rounded-full transition hover:bg-leaf-100"
          aria-label="بستن پیام"
          @click="dismissSaved"
        >
          <X :size="15" />
        </button>
      </div>
    </Transition>

    <!-- error -->
    <div
      v-if="store.productsError"
      class="flex flex-wrap items-center gap-3 rounded-[22px] border border-berry-200 bg-berry-50 p-4 text-[12.5px] font-semibold text-berry-700"
      role="alert"
    >
      <CircleAlert :size="18" class="shrink-0" />
      <span class="flex-1">{{ store.productsError }}</span>
      <button type="button" class="adm-btn adm-btn-ghost adm-btn-sm" @click="refresh">تلاش دوباره</button>
    </div>

    <!-- filters -->
    <section class="adm-card p-4 sm:p-5">
      <div class="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div class="adm-input-icon flex-1">
          <Search :size="16" />
          <input
            v-model="search"
            type="search"
            class="adm-input"
            placeholder="جستجو بر اساس نام، دسته‌بندی یا شناسهٔ محصول…"
            aria-label="جستجوی محصولات"
          />
        </div>

        <div class="flex flex-wrap items-center gap-2.5">
          <div class="adm-input-icon min-w-[150px]">
            <Filter :size="15" />
            <select v-model="category" class="adm-select" aria-label="فیلتر دسته‌بندی">
              <option value="all">همهٔ دسته‌ها</option>
              <option v-for="cat in categories" :key="cat" :value="cat">{{ cat }}</option>
            </select>
          </div>

          <div class="adm-input-icon min-w-[160px]">
            <SlidersHorizontal :size="15" />
            <select v-model="sort" class="adm-select" aria-label="مرتب‌سازی">
              <option value="newest">جدیدترین</option>
              <option value="name">نام (الف تا ی)</option>
              <option value="price-asc">ارزان‌ترین</option>
              <option value="price-desc">گران‌ترین</option>
              <option value="stock-asc">کمترین موجودی</option>
            </select>
          </div>
        </div>
      </div>

      <div class="mt-4 flex flex-wrap items-center gap-2">
        <button
          v-for="chip in statusChips"
          :key="chip.key"
          type="button"
          class="adm-chip"
          :class="{ 'is-active': status === chip.key }"
          @click="status = chip.key"
        >
          {{ chip.label }}
          <span class="adm-chip-count">{{ faNumber(chip.count()) }}</span>
        </button>

        <button
          v-if="hasFilters"
          type="button"
          class="ms-auto inline-flex items-center gap-1.5 text-[11.5px] font-bold text-brand-600 transition hover:text-brand-700"
          @click="resetFilters"
        >
          <X :size="14" />
          پاک کردن فیلترها
        </button>
      </div>
    </section>

    <!-- table -->
    <section class="adm-card overflow-hidden">
      <div v-if="store.productsLoading && !store.productsLoaded" class="space-y-3 p-5">
        <div v-for="n in 6" :key="n" class="adm-skeleton h-[62px] w-full rounded-2xl"></div>
      </div>

      <div v-else-if="store.productsLoaded && filtered.length === 0" class="flex flex-col items-center px-5 py-14 text-center">
        <span class="grid h-16 w-16 place-items-center rounded-[22px] bg-cream-100 text-ink-400">
          <SearchX v-if="hasFilters" :size="28" />
          <Package v-else :size="28" />
        </span>
        <h3 class="mt-4 text-[15px] font-extrabold text-ink-900">
          {{ hasFilters ? 'محصولی با این فیلترها پیدا نشد' : 'هنوز محصولی ثبت نشده است' }}
        </h3>
        <p class="mt-1.5 max-w-sm text-[12px] leading-6 text-ink-500">
          {{
            hasFilters
              ? 'فیلترها یا عبارت جستجو را تغییر بده تا محصولات بیشتری نمایش داده شوند.'
              : 'اولین محصول فروشگاه را اضافه کن تا در ویترین فروشگاه نمایش داده شود.'
          }}
        </p>
        <div class="mt-5 flex items-center gap-2">
          <button v-if="hasFilters" type="button" class="adm-btn adm-btn-ghost" @click="resetFilters">
            <X :size="15" />
            پاک کردن فیلترها
          </button>
          <RouterLink v-if="!hasFilters" to="/panel/products/new" class="adm-btn adm-btn-primary">
            <PackagePlus :size="16" />
            افزودن محصول
          </RouterLink>
        </div>
      </div>

      <template v-else>
        <div class="adm-table-wrap m-4 sm:m-5">
          <table class="adm-table">
            <thead>
              <tr>
                <th>محصول</th>
                <th>دسته‌بندی</th>
                <th>قیمت</th>
                <th>تخفیف</th>
                <th>موجودی</th>
                <th>وضعیت</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="product in paged" :key="product.id" class="group">
                <td class="min-w-[230px]">
                  <div class="flex items-center gap-3">
                    <div class="adm-thumb bg-cream-100">
                      <ProductVisual :image-url="product.imageUrl" :name="product.name" :weight="product.weightGrams" />
                    </div>
                    <div class="min-w-0">
                      <p class="truncate text-[12.5px] font-extrabold text-ink-900">{{ product.name }}</p>
                      <p class="mt-0.5 flex items-center gap-2 text-[10.5px] text-ink-400">
                        <span class="adm-code">#{{ product.id }}</span>
                        <span v-if="product.weightGrams">{{ faNumber(product.weightGrams) }} گرم</span>
                      </p>
                    </div>
                  </div>
                </td>
                <td>
                  <span v-if="product.category" class="adm-badge adm-badge-neutral">{{ product.category }}</span>
                  <span v-else class="text-[11px] text-ink-300">—</span>
                </td>
                <td>
                  <p class="font-extrabold tabular-nums text-ink-900">{{ toman(product.effectivePrice) }}</p>
                  <p v-if="product.effectivePrice !== product.price" class="mt-0.5 text-[10.5px] text-ink-400 line-through tabular-nums">
                    {{ toman(product.price) }}
                  </p>
                </td>
                <td>
                  <span v-if="product.discountPercent > 0" class="adm-badge adm-badge-brand">
                    {{ faNumber(product.discountPercent) }}٪
                  </span>
                  <span v-else class="text-[11px] text-ink-300">—</span>
                </td>
                <td>
                  <div class="flex items-center gap-2">
                    <span
                      class="rounded-full px-2.5 py-1 text-[11px] font-extrabold tabular-nums"
                      :class="
                        stockState(product) === 'out'
                          ? 'bg-berry-100 text-berry-600'
                          : stockState(product) === 'low'
                            ? 'bg-saffron-100 text-[#a36a00]'
                            : 'bg-leaf-100 text-leaf-700'
                      "
                    >
                      {{ faNumber(product.stock) }} عدد
                    </span>
                    <span
                      v-if="stockState(product) !== 'in'"
                      class="text-[10px] font-bold"
                      :class="stockState(product) === 'out' ? 'text-berry-600' : 'text-[#a36a00]'"
                    >
                      {{ stockState(product) === 'out' ? 'ناموجود' : 'کم‌موجود' }}
                    </span>
                  </div>
                </td>
                <td>
                  <StatusBadge kind="active" :value="product.isActive" />
                </td>
                <td class="text-left">
                  <RouterLink
                    :to="`/panel/products/${product.id}/edit`"
                    class="adm-btn adm-btn-ghost adm-btn-sm"
                    :aria-label="`ویرایش ${product.name}`"
                  >
                    <Pencil :size="13" />
                    ویرایش
                  </RouterLink>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <AdminPagination
          :page="page"
          :page-count="pageCount"
          :total="filtered.length"
          :per-page="PER_PAGE"
          @update:page="page = $event"
        />
      </template>
    </section>

    <p class="flex items-center justify-end gap-1.5 px-1 text-[11px] text-ink-400">
      <ArrowLeft :size="13" />
      برای ویرایش قیمت، موجودی و تصویر محصول روی دکمهٔ «ویرایش» بزن.
    </p>
  </div>
</template>
