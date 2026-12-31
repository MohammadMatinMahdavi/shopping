<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue';
import {
  AlertCircle,
  ArrowRight,
  CircleAlert,
  ImagePlus,
  Info,
  LoaderCircle,
  PackagePlus,
  RotateCcw,
  Save,
  Sparkles,
  Trash2,
  UploadCloud,
} from 'lucide-vue-next';
import { useAdminStore } from '../../stores/admin';
import {
  AdminError,
  adminFetchProductForm,
  type AdminAlert,
  type ProductFormValues,
  type ProductSaveInput,
} from '../../lib/adminApi';
import ProductVisual from '../../components/ProductVisual.vue';
import { faNumber, toman, toEnglishDigits } from '../../lib/format';

const route = useRoute();
const router = useRouter();
const store = useAdminStore();

const productId = computed<number | null>(() => {
  const raw = route.params.id;
  const value = Array.isArray(raw) ? raw[0] : raw;
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
});

const isEdit = computed(() => productId.value !== null);

function emptyValues(): ProductFormValues {
  return {
    name: '',
    description: '',
    price: '',
    discount_percent: '0',
    stock: '0',
    low_stock_threshold: '5',
    category: '',
    weight_grams: '',
    packaging: '',
    flavors: '',
    is_active: true,
    image_url: '',
  };
}

const values = reactive<ProductFormValues>(emptyValues());
const fieldErrors = ref<Record<string, string>>({});
const pageAlerts = ref<AdminAlert[]>([]);
const formError = ref('');
const loading = ref(true);
const loadError = ref('');
const saving = ref(false);
const notFound = ref(false);

const uploadFile = ref<File | null>(null);
const uploadPreview = ref<string | null>(null);
const uploadError = ref('');
const dragActive = ref(false);
const fileInput = ref<HTMLInputElement | null>(null);
const initialSnapshot = ref(JSON.stringify(emptyValues()));

const categories = computed(() => {
  const set = new Set<string>();
  store.products.forEach((product) => {
    if (product.category) set.add(product.category);
  });
  ['چیپس و سیب‌زمینی', 'پفک و اسنک', 'شکلات و بیسکویت', 'غلات و صبحانه'].forEach((name) => set.add(name));
  return Array.from(set).sort((a, b) => a.localeCompare(b, 'fa'));
});

const dirty = computed(() => JSON.stringify(values) !== initialSnapshot.value || uploadFile.value !== null);

const previewName = computed(() => values.name.trim() || 'نام محصول');
const previewWeight = computed(() => {
  const n = Number(toEnglishDigits(values.weight_grams));
  return Number.isFinite(n) && n > 0 ? n : null;
});
const previewPrice = computed(() => {
  const n = Number(toEnglishDigits(values.price));
  return Number.isFinite(n) && n > 0 ? n : 0;
});
const previewDiscount = computed(() => {
  const n = Number(toEnglishDigits(values.discount_percent));
  return Number.isFinite(n) && n > 0 ? Math.min(100, n) : 0;
});
const previewFinal = computed(() => Math.round(previewPrice.value * (1 - previewDiscount.value / 100)));

const previewImageUrl = computed(() => {
  if (uploadPreview.value) return uploadPreview.value;
  return values.image_url.trim() || null;
});

function clearUpload() {
  if (uploadPreview.value) URL.revokeObjectURL(uploadPreview.value);
  uploadPreview.value = null;
  uploadFile.value = null;
  uploadError.value = '';
  if (fileInput.value) fileInput.value.value = '';
}

function setUpload(file: File | null) {
  if (!file) {
    clearUpload();
    return;
  }
  uploadError.value = '';
  const allowed = ['image/jpeg', 'image/png', 'image/webp'];
  if (!allowed.includes(file.type.toLowerCase())) {
    uploadError.value = 'فقط تصویر با فرمت JPG، PNG یا WebP مجاز است.';
    return;
  }
  if (file.size > 2 * 1024 * 1024) {
    uploadError.value = 'حجم تصویر نباید بیشتر از ۲ مگابایت باشد.';
    return;
  }
  if (uploadPreview.value) URL.revokeObjectURL(uploadPreview.value);
  uploadFile.value = file;
  uploadPreview.value = URL.createObjectURL(file);
  delete fieldErrors.value.image_upload;
}

function onFilePick(event: Event) {
  const input = event.target as HTMLInputElement;
  setUpload(input.files?.[0] ?? null);
}

function onDrop(event: DragEvent) {
  dragActive.value = false;
  const file = event.dataTransfer?.files?.[0] ?? null;
  setUpload(file);
}

function openFilePicker() {
  fileInput.value?.click();
}

function loadForm() {
  loading.value = true;
  loadError.value = '';
  notFound.value = false;
  formError.value = '';
  fieldErrors.value = {};
  pageAlerts.value = [];
  clearUpload();

  adminFetchProductForm(productId.value)
    .then((data) => {
      Object.assign(values, emptyValues(), data.values);
      fieldErrors.value = { ...data.fieldErrors };
      pageAlerts.value = data.alerts.filter((alert) => alert.type !== 'success');
      initialSnapshot.value = JSON.stringify({ ...emptyValues(), ...data.values });
    })
    .catch((error: unknown) => {
      if (error instanceof AdminError) {
        if (error.kind === 'notfound') notFound.value = true;
        else if (error.kind === 'auth') return;
        else loadError.value = error.message;
      } else {
        loadError.value = 'بارگذاری فرم محصول ناموفق بود.';
      }
    })
    .finally(() => {
      loading.value = false;
    });
}

onMounted(() => {
  void store.loadProducts();
  loadForm();
});

onBeforeUnmount(() => {
  if (uploadPreview.value) URL.revokeObjectURL(uploadPreview.value);
});

watch(
  () => productId.value,
  () => {
    loadForm();
  },
);

function toInt(value: string): number | null {
  const raw = toEnglishDigits(value).trim();
  if (!/^-?\d+$/.test(raw)) return null;
  const n = Number(raw);
  return Number.isFinite(n) ? n : null;
}

function validate(): boolean {
  const errors: Record<string, string> = {};
  if (!values.name.trim()) errors.name = 'نام محصول را وارد کن.';
  else if (values.name.trim().length < 2) errors.name = 'نام محصول باید حداقل ۲ حرف باشد.';

  const price = toInt(values.price);
  if (price === null) errors.price = 'قیمت را به‌صورت عدد صحیح (تومان) وارد کن.';
  else if (price <= 0) errors.price = 'قیمت باید بزرگ‌تر از صفر باشد.';

  const discount = toInt(values.discount_percent);
  if (discount === null) errors.discount_percent = 'درصد تخفیف را وارد کن (عدد صحیح).';
  else if (discount < 0 || discount > 100) errors.discount_percent = 'درصد تخفیف باید بین ۰ تا ۱۰۰ باشد.';

  const stock = toInt(values.stock);
  if (stock === null) errors.stock = 'موجودی را به‌صورت عدد صحیح وارد کن.';
  else if (stock < 0) errors.stock = 'موجودی نمی‌تواند منفی باشد.';

  const threshold = toInt(values.low_stock_threshold);
  if (threshold === null) errors.low_stock_threshold = 'آستانهٔ هشدار موجودی را وارد کن.';
  else if (threshold < 0) errors.low_stock_threshold = 'آستانهٔ هشدار نمی‌تواند منفی باشد.';

  if (values.weight_grams.trim()) {
    const weight = toInt(values.weight_grams);
    if (weight === null || weight < 0) errors.weight_grams = 'وزن محصول باید عدد صحیح مثبت (گرم) باشد.';
  }

  if (values.packaging.trim().length > 120) {
    errors.packaging = 'شرح بسته‌بندی نباید بیشتر از ۱۲۰ کاراکتر باشد.';
  }

  const flavorLines = values.flavors
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  if (flavorLines.some((line) => line.length > 100)) {
    errors.flavors = 'طول هر طعم نباید بیشتر از ۱۰۰ کاراکتر باشد.';
  }

  const imageUrl = values.image_url.trim();
  if (imageUrl && !/^https?:\/\/.+/i.test(imageUrl) && !/^\/.+/.test(imageUrl) && !/^data:image\//i.test(imageUrl)) {
    errors.image_url = 'آدرس تصویر باید با http(s) یا یک مسیر نسبی مانند /media/ یا /uploads/ شروع شود.';
  }

  if (uploadError.value) errors.image_upload = uploadError.value;

  fieldErrors.value = errors;
  return Object.keys(errors).length === 0;
}

function normalizeInput(): ProductSaveInput {
  return {
    name: values.name.trim(),
    description: values.description,
    price: String(toInt(values.price) ?? values.price.trim()),
    discount_percent: String(toInt(values.discount_percent) ?? 0),
    stock: String(toInt(values.stock) ?? 0),
    low_stock_threshold: String(toInt(values.low_stock_threshold) ?? 0),
    category: values.category.trim(),
    weight_grams: values.weight_grams.trim() ? String(toInt(values.weight_grams) ?? 0) : '',
    packaging: values.packaging.trim(),
    flavors: values.flavors
      .split(/\r?\n/)
      .map((line) => line.replace(/\s+/g, ' ').trim())
      .filter((line, index, list) => line.length > 0 && list.indexOf(line) === index)
      .join('\n'),
    is_active: values.is_active,
    image_url: values.image_url.trim(),
  };
}

async function submit() {
  if (saving.value) return;
  formError.value = '';
  if (!validate()) {
    formError.value = 'لطفاً خطاهای مشخص‌شده در فرم را برطرف کن.';
    window.requestAnimationFrame(() => {
      document.querySelector('.is-invalid')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
    return;
  }

  saving.value = true;
  try {
    const result = await store.saveProduct(productId.value, normalizeInput(), uploadFile.value);
    if (result.ok) {
      store.notify({
        title: isEdit.value ? 'محصول به‌روزرسانی شد' : 'محصول جدید ثبت شد',
        description: result.message,
        variant: 'success',
      });
      initialSnapshot.value = JSON.stringify(values);
      await router.push({
        path: '/panel/products',
        query: { saved: isEdit.value ? 'updated' : 'created' },
      });
      return;
    }
    fieldErrors.value = { ...result.fieldErrors };
    pageAlerts.value = result.alerts;
    formError.value = result.message;
    if (!result.fieldErrors.image_upload && uploadError.value) {
      fieldErrors.value = { ...fieldErrors.value, image_upload: uploadError.value };
    }
    window.requestAnimationFrame(() => {
      document.querySelector('.is-invalid')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  } catch (error) {
    if (error instanceof AdminError) {
      if (error.kind === 'auth') return;
      formError.value = error.message;
    } else {
      formError.value = 'ذخیرهٔ محصول ناموفق بود. دوباره تلاش کن.';
    }
  } finally {
    saving.value = false;
  }
}

function resetForm() {
  if (loading.value) return;
  if (dirty.value && !window.confirm('تغییرات ذخیره‌نشده از بین می‌رود. مطمئنی؟')) return;
  Object.assign(values, JSON.parse(initialSnapshot.value) as ProductFormValues);
  clearUpload();
  fieldErrors.value = {};
  formError.value = '';
  pageAlerts.value = [];
}

function back() {
  if (dirty.value && !window.confirm('تغییرات ذخیره‌نشده از بین می‌رود. مطمئنی که می‌خواهی برگردی؟')) return;
  void router.push('/panel/products');
}
</script>

<template>
  <div class="space-y-5">
    <!-- header -->
    <section class="flex flex-wrap items-center justify-between gap-3">
      <div class="flex items-center gap-3">
        <button
          type="button"
          class="grid h-11 w-11 place-items-center rounded-2xl bg-white text-ink-700 shadow-card ring-1 ring-ink-900/[.06] transition hover:text-brand-600 active:scale-95"
          aria-label="بازگشت به محصولات"
          @click="back"
        >
          <ArrowRight :size="19" />
        </button>
        <div>
          <p class="text-[10.5px] font-semibold text-ink-400">
            <NuxtLink to="/panel/products" class="transition hover:text-brand-600">محصولات</NuxtLink>
            <span class="mx-1">/</span>
            {{ isEdit ? `ویرایش محصول #${productId}` : 'افزودن محصول' }}
          </p>
          <h2 class="mt-0.5 text-[21px] font-extrabold text-ink-900">
            {{ isEdit ? 'ویرایش محصول' : 'افزودن محصول جدید' }}
          </h2>
        </div>
      </div>
      <span
        v-if="dirty"
        class="inline-flex items-center gap-1.5 rounded-full bg-saffron-100 px-3 py-1.5 text-[11px] font-bold text-[#8a5a00]"
      >
        <span class="h-1.5 w-1.5 rounded-full bg-saffron-500"></span>
        تغییرات ذخیره‌نشده
      </span>
    </section>

    <!-- loading -->
    <section v-if="loading" class="grid gap-5 lg:grid-cols-[1.55fr_1fr]">
      <div class="adm-card space-y-4 p-6">
        <div v-for="n in 7" :key="n" class="adm-skeleton h-12 w-full rounded-2xl"></div>
      </div>
      <div class="adm-card space-y-4 p-6">
        <div class="adm-skeleton h-56 w-full rounded-[22px]"></div>
        <div class="adm-skeleton h-4 w-2/3"></div>
        <div class="adm-skeleton h-4 w-1/2"></div>
      </div>
    </section>

    <!-- not found / load error -->
    <section v-else-if="notFound || loadError" class="adm-card flex flex-col items-center px-5 py-16 text-center">
      <span class="grid h-16 w-16 place-items-center rounded-[22px] bg-berry-100 text-berry-600">
        <CircleAlert :size="28" />
      </span>
      <h3 class="mt-4 text-[16px] font-extrabold text-ink-900">
        {{ notFound ? 'محصول مورد نظر پیدا نشد' : 'بارگذاری فرم ناموفق بود' }}
      </h3>
      <p class="mt-1.5 max-w-md text-[12px] leading-6 text-ink-500">
        {{ notFound ? 'ممکن است این محصول حذف شده باشد. به فهرست محصولات برگرد.' : loadError }}
      </p>
      <div class="mt-5 flex items-center gap-2">
        <NuxtLink to="/panel/products" class="adm-btn adm-btn-primary">
          <ArrowRight :size="15" />
          بازگشت به محصولات
        </NuxtLink>
        <button v-if="!notFound" type="button" class="adm-btn adm-btn-ghost" @click="loadForm">تلاش دوباره</button>
      </div>
    </section>

    <!-- form -->
    <form v-else class="grid items-start gap-5 lg:grid-cols-[1.55fr_1fr]" novalidate @submit.prevent="submit">
      <!-- ============================ main column ============================ -->
      <div class="space-y-5">
        <!-- alerts -->
        <div
          v-if="formError"
          class="flex items-start gap-3 rounded-[22px] border border-berry-200 bg-berry-50 p-4 text-[12.5px] font-semibold leading-6 text-berry-700"
          role="alert"
        >
          <AlertCircle :size="18" class="mt-0.5 shrink-0" />
          <span class="flex-1">{{ formError }}</span>
        </div>
        <div
          v-for="(alert, index) in pageAlerts.filter((a) => a.type !== 'success' && a.type !== 'danger')"
          :key="index"
          class="flex items-start gap-3 rounded-[22px] border border-saffron-300/60 bg-saffron-50 p-4 text-[12px] leading-6 text-[#7a5200]"
        >
          <Info :size="17" class="mt-0.5 shrink-0" />
          <span class="flex-1">{{ alert.text }}</span>
        </div>

        <!-- basic info -->
        <section class="adm-card p-5 sm:p-6">
          <header class="mb-5 flex items-center gap-2.5">
            <span class="grid h-9 w-9 place-items-center rounded-xl bg-brand-50 text-brand-600">
              <PackagePlus :size="17" />
            </span>
            <div>
              <h3 class="text-[14.5px] font-extrabold text-ink-900">اطلاعات اصلی محصول</h3>
              <p class="mt-0.5 text-[11px] text-ink-500">نام، دسته‌بندی و توضیحات محصول را وارد کن.</p>
            </div>
          </header>

          <div class="grid gap-4 sm:grid-cols-2">
            <div class="sm:col-span-2">
              <label class="adm-label" for="p-name">نام محصول <span class="text-berry-500">*</span></label>
              <input
                id="p-name"
                v-model="values.name"
                type="text"
                class="adm-input"
                :class="{ 'is-invalid': fieldErrors.name }"
                placeholder="مثلاً: پفک بانی پف"
                maxlength="120"
                :disabled="saving"
              />
              <p v-if="fieldErrors.name" class="adm-error"><AlertCircle :size="14" class="mt-1 shrink-0" />{{ fieldErrors.name }}</p>
              <p v-else class="adm-hint">همین نام در فروشگاه و روی بسته‌بندی نمایش داده می‌شود.</p>
            </div>

            <div>
              <label class="adm-label" for="p-category">دسته‌بندی</label>
              <input
                id="p-category"
                v-model="values.category"
                type="text"
                list="product-categories"
                class="adm-input"
                :class="{ 'is-invalid': fieldErrors.category }"
                placeholder="مثلاً: پفک و اسنک"
                maxlength="80"
                :disabled="saving"
              />
              <datalist id="product-categories">
                <option v-for="cat in categories" :key="cat" :value="cat"></option>
              </datalist>
              <p v-if="fieldErrors.category" class="adm-error"><AlertCircle :size="14" class="mt-1 shrink-0" />{{ fieldErrors.category }}</p>
              <p v-else class="adm-hint">دسته‌بندی جدید را می‌توانی آزادانه تایپ کنی.</p>
            </div>

            <div>
              <label class="adm-label" for="p-weight">وزن محصول (گرم)</label>
              <input
                id="p-weight"
                v-model="values.weight_grams"
                type="text"
                inputmode="numeric"
                class="adm-input"
                :class="{ 'is-invalid': fieldErrors.weight_grams }"
                placeholder="مثلاً: ۹۰"
                dir="ltr"
                :disabled="saving"
              />
              <p v-if="fieldErrors.weight_grams" class="adm-error"><AlertCircle :size="14" class="mt-1 shrink-0" />{{ fieldErrors.weight_grams }}</p>
              <p v-else class="adm-hint">اختیاری؛ روی بسته‌بندی و کارت محصول نمایش داده می‌شود.</p>
            </div>

            <div>
              <label class="adm-label" for="p-packaging">نوع بسته‌بندی</label>
              <input
                id="p-packaging"
                v-model="values.packaging"
                type="text"
                class="adm-input"
                :class="{ 'is-invalid': fieldErrors.packaging }"
                placeholder="مثلاً: کیسه دو کیلویی"
                maxlength="120"
                :disabled="saving"
              />
              <p v-if="fieldErrors.packaging" class="adm-error"><AlertCircle :size="14" class="mt-1 shrink-0" />{{ fieldErrors.packaging }}</p>
              <p v-else class="adm-hint">روی کارت محصول، مودال خرید و صفحهٔ محصول نمایش داده می‌شود.</p>
            </div>

            <div class="sm:col-span-2">
              <label class="adm-label" for="p-flavors">طعم‌ها (هر طعم در یک خط)</label>
              <textarea
                id="p-flavors"
                v-model="values.flavors"
                class="adm-textarea"
                :class="{ 'is-invalid': fieldErrors.flavors }"
                placeholder="مثلاً:&#10;پنیری&#10;کچاپ"
                rows="3"
                :disabled="saving"
              ></textarea>
              <p v-if="fieldErrors.flavors" class="adm-error"><AlertCircle :size="14" class="mt-1 shrink-0" />{{ fieldErrors.flavors }}</p>
              <p v-else class="adm-hint">اگر خالی بماند، محصول بدون انتخاب طعم به سبد اضافه می‌شود.</p>
            </div>

            <div class="sm:col-span-2">
              <label class="adm-label" for="p-description">توضیحات محصول</label>
              <textarea
                id="p-description"
                v-model="values.description"
                class="adm-textarea"
                :class="{ 'is-invalid': fieldErrors.description }"
                placeholder="توضیح کوتاهی دربارهٔ طعم، ترکیبات و ویژگی‌های محصول بنویس…"
                rows="4"
                :disabled="saving"
              ></textarea>
              <p v-if="fieldErrors.description" class="adm-error"><AlertCircle :size="14" class="mt-1 shrink-0" />{{ fieldErrors.description }}</p>
              <p v-else class="adm-hint">در صفحهٔ جزئیات محصول در فروشگاه نمایش داده می‌شود.</p>
            </div>
          </div>
        </section>

        <!-- pricing & inventory -->
        <section class="adm-card p-5 sm:p-6">
          <header class="mb-5 flex items-center gap-2.5">
            <span class="grid h-9 w-9 place-items-center rounded-xl bg-saffron-100 text-[#a36a00]">
              <Sparkles :size="17" />
            </span>
            <div>
              <h3 class="text-[14.5px] font-extrabold text-ink-900">قیمت‌گذاری و موجودی</h3>
              <p class="mt-0.5 text-[11px] text-ink-500">قیمت‌ها به تومان و تخفیف به‌صورت درصدی محاسبه می‌شوند.</p>
            </div>
          </header>

          <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div class="sm:col-span-2 xl:col-span-1">
              <label class="adm-label" for="p-price">قیمت پایه (تومان) <span class="text-berry-500">*</span></label>
              <input
                id="p-price"
                v-model="values.price"
                type="text"
                inputmode="numeric"
                class="adm-input"
                :class="{ 'is-invalid': fieldErrors.price }"
                placeholder="45000"
                dir="ltr"
                :disabled="saving"
              />
              <p v-if="fieldErrors.price" class="adm-error"><AlertCircle :size="14" class="mt-1 shrink-0" />{{ fieldErrors.price }}</p>
            </div>

            <div>
              <label class="adm-label" for="p-discount">تخفیف (٪)</label>
              <div class="relative">
                <input
                  id="p-discount"
                  v-model="values.discount_percent"
                  type="text"
                  inputmode="numeric"
                  class="adm-input pe-10"
                  :class="{ 'is-invalid': fieldErrors.discount_percent }"
                  placeholder="0"
                  dir="ltr"
                  :disabled="saving"
                />
                <span class="pointer-events-none absolute end-3.5 top-1/2 -translate-y-1/2 text-[12px] font-bold text-ink-400">٪</span>
              </div>
              <p v-if="fieldErrors.discount_percent" class="adm-error"><AlertCircle :size="14" class="mt-1 shrink-0" />{{ fieldErrors.discount_percent }}</p>
            </div>

            <div>
              <label class="adm-label" for="p-stock">موجودی (عدد)</label>
              <input
                id="p-stock"
                v-model="values.stock"
                type="text"
                inputmode="numeric"
                class="adm-input"
                :class="{ 'is-invalid': fieldErrors.stock }"
                placeholder="0"
                dir="ltr"
                :disabled="saving"
              />
              <p v-if="fieldErrors.stock" class="adm-error"><AlertCircle :size="14" class="mt-1 shrink-0" />{{ fieldErrors.stock }}</p>
            </div>

            <div>
              <label class="adm-label" for="p-threshold">آستانهٔ کم‌موجودی</label>
              <input
                id="p-threshold"
                v-model="values.low_stock_threshold"
                type="text"
                inputmode="numeric"
                class="adm-input"
                :class="{ 'is-invalid': fieldErrors.low_stock_threshold }"
                placeholder="5"
                dir="ltr"
                :disabled="saving"
              />
              <p v-if="fieldErrors.low_stock_threshold" class="adm-error"><AlertCircle :size="14" class="mt-1 shrink-0" />{{ fieldErrors.low_stock_threshold }}</p>
            </div>
          </div>

          <p class="mt-4 flex items-start gap-2 rounded-2xl bg-cream-50 px-3.5 py-3 text-[11px] leading-6 text-ink-500">
            <Info :size="14" class="mt-0.5 shrink-0 text-brand-500" />
            وقتی موجودی به آستانهٔ کم‌موجودی برسد یا کمتر شود، محصول در داشبورد به‌عنوان «کم‌موجود» هشدار داده می‌شود.
          </p>

          <div class="adm-divider my-5"></div>

          <label class="adm-switch">
            <input v-model="values.is_active" type="checkbox" :disabled="saving" />
            <span class="adm-switch-track"></span>
            <span class="leading-tight">
              <span class="block text-[12.5px] font-extrabold text-ink-900">نمایش در فروشگاه</span>
              <span class="mt-0.5 block text-[11px] text-ink-500">در صورت غیرفعال بودن، محصول در ویترین فروشگاه نمایش داده نمی‌شود.</span>
            </span>
          </label>
        </section>

        <!-- image -->
        <section class="adm-card p-5 sm:p-6">
          <header class="mb-5 flex items-center gap-2.5">
            <span class="grid h-9 w-9 place-items-center rounded-xl bg-leaf-100/70 text-leaf-700">
              <ImagePlus :size="17" />
            </span>
            <div>
              <h3 class="text-[14.5px] font-extrabold text-ink-900">تصویر محصول</h3>
              <p class="mt-0.5 text-[11px] text-ink-500">یک تصویر آپلود کن یا آدرس تصویر موجود را وارد کن.</p>
            </div>
          </header>

          <div class="grid gap-4 md:grid-cols-[1fr_1fr]">
            <!-- upload -->
            <div>
              <label class="adm-label">آپلود تصویر جدید</label>
              <div
                class="relative flex min-h-[172px] cursor-pointer flex-col items-center justify-center gap-2 rounded-[22px] border-2 border-dashed p-4 text-center transition"
                :class="
                  dragActive
                    ? 'border-brand-500 bg-brand-50/70'
                    : uploadError || fieldErrors.image_upload
                      ? 'border-berry-300 bg-berry-50/40'
                      : 'border-ink-900/15 bg-cream-50/60 hover:border-brand-400 hover:bg-brand-50/40'
                "
                role="button"
                tabindex="0"
                @click="openFilePicker"
                @keydown.enter.prevent="openFilePicker"
                @keydown.space.prevent="openFilePicker"
                @dragover.prevent="dragActive = true"
                @dragleave.prevent="dragActive = false"
                @drop.prevent="onDrop"
              >
                <input
                  ref="fileInput"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  class="sr-only"
                  :disabled="saving"
                  @change="onFilePick"
                />
                <span class="grid h-12 w-12 place-items-center rounded-2xl bg-white text-brand-500 shadow-card">
                  <UploadCloud :size="22" />
                </span>
                <p class="text-[12.5px] font-extrabold text-ink-800">تصویر را اینجا رها کن یا کلیک کن</p>
                <p class="text-[10.5px] leading-5 text-ink-500">فرمت JPG، PNG یا WebP • حداکثر ۲ مگابایت</p>
                <p v-if="uploadFile" class="mt-1 inline-flex max-w-full items-center gap-2 rounded-full bg-leaf-100 px-3 py-1 text-[10.5px] font-bold text-leaf-700">
                  <span class="truncate">{{ uploadFile.name }}</span>
                  <span class="shrink-0 tabular-nums">{{ faNumber(Math.max(1, Math.round(uploadFile.size / 1024))) }} KB</span>
                </p>
              </div>
              <div v-if="uploadFile" class="mt-2 flex justify-end">
                <button type="button" class="adm-btn adm-btn-danger adm-btn-sm" :disabled="saving" @click="clearUpload">
                  <Trash2 :size="13" />
                  حذف تصویر انتخاب‌شده
                </button>
              </div>
              <p v-if="uploadError || fieldErrors.image_upload" class="adm-error">
                <AlertCircle :size="14" class="mt-1 shrink-0" />
                {{ uploadError || fieldErrors.image_upload }}
              </p>
            </div>

            <!-- url -->
            <div>
              <label class="adm-label" for="p-image-url">یا آدرس تصویر (URL)</label>
              <input
                id="p-image-url"
                v-model="values.image_url"
                type="text"
                class="adm-input"
                :class="{ 'is-invalid': fieldErrors.image_url }"
                placeholder="/uploads/products/example.jpg"
                dir="ltr"
                :disabled="saving"
              />
              <p v-if="fieldErrors.image_url" class="adm-error"><AlertCircle :size="14" class="mt-1 shrink-0" />{{ fieldErrors.image_url }}</p>
              <p v-else class="adm-hint">
                اگر تصویری آپلود کنی، اولویت با تصویر آپلودشده است. در صورت خالی بودن هر دو، طرح گرافیکی پیش‌فرض نمایش داده می‌شود.
              </p>

              <div v-if="values.image_url.trim()" class="mt-3 flex items-start gap-2 rounded-2xl border border-sky-200 bg-sky-50 p-3 text-[11px] leading-6 text-sky-800">
                <Info :size="14" class="mt-0.5 shrink-0" />
                <span class="break-all" dir="ltr">{{ values.image_url.trim() }}</span>
              </div>
            </div>
          </div>
        </section>
      </div>

      <!-- ============================ preview column ============================ -->
      <aside class="space-y-5 lg:sticky lg:top-[92px]">
        <section class="adm-card overflow-hidden">
          <div class="relative overflow-hidden bg-gradient-to-br from-saffron-100 via-cream-100 to-brand-100 p-5">
            <div class="pointer-events-none absolute inset-0" aria-hidden="true">
              <div class="adm-blob absolute -right-10 -top-12 h-40 w-40 rounded-full bg-brand-300/30 blur-2xl"></div>
              <div class="adm-blob absolute -bottom-14 -left-8 h-40 w-40 rounded-full bg-saffron-300/40 blur-2xl" style="animation-delay: -6s"></div>
              <div class="absolute inset-0 opacity-40" style="background-image: radial-gradient(circle, rgb(27 20 16 / 0.08) 1px, transparent 1.2px); background-size: 18px 18px;"></div>
            </div>

            <div class="relative z-10 flex items-center justify-between gap-2">
              <span class="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-3 py-1 text-[10.5px] font-extrabold text-ink-700 backdrop-blur">
                <Sparkles :size="12" class="text-brand-500" />
                پیش‌نمایش زنده
              </span>
              <span
                class="rounded-full px-2.5 py-1 text-[10.5px] font-extrabold"
                :class="values.is_active ? 'bg-leaf-500 text-white' : 'bg-ink-400 text-white'"
              >
                {{ values.is_active ? 'فعال' : 'غیرفعال' }}
              </span>
            </div>

            <div class="relative z-10 mx-auto mt-3 aspect-square w-full max-w-[230px] overflow-hidden rounded-full bg-white/55 shadow-[inset_0_14px_36px_rgba(255,255,255,.65),0_24px_44px_-24px_rgba(27,20,16,.45)] backdrop-blur">
              <div class="grid h-full w-full place-items-center p-3">
                <img
                  v-if="uploadPreview"
                  :src="uploadPreview"
                  :alt="previewName"
                  class="h-full w-full object-contain drop-shadow-[0_18px_20px_rgba(27,20,16,.25)]"
                />
                <ProductVisual
                  v-else
                  :image-url="previewImageUrl"
                  :name="previewName"
                  :weight="previewWeight"
                  class="h-full w-full drop-shadow-[0_18px_20px_rgba(27,20,16,.22)]"
                />
              </div>
            </div>
          </div>

          <div class="p-5">
            <div class="flex items-start justify-between gap-3">
              <div class="min-w-0">
                <p class="truncate text-[14px] font-extrabold text-ink-900">{{ previewName }}</p>
                <p class="mt-1 text-[11px] text-ink-500">
                  {{ values.category.trim() || 'بدون دسته‌بندی' }}
                  <template v-if="previewWeight"> • {{ faNumber(previewWeight) }} گرم</template>
                  <template v-if="values.packaging.trim()"> • {{ values.packaging.trim() }}</template>
                </p>
              </div>
              <span
                v-if="previewDiscount > 0"
                class="shrink-0 rounded-full bg-berry-500 px-2.5 py-1 text-[10.5px] font-extrabold text-white"
              >
                {{ faNumber(previewDiscount) }}٪ تخفیف
              </span>
            </div>

            <div class="mt-4 flex items-end justify-between gap-2 rounded-2xl bg-cream-50 px-3.5 py-3">
              <span class="text-[11px] font-semibold text-ink-500">قیمت نهایی برای مشتری</span>
              <span class="text-right">
                <span v-if="previewDiscount > 0 && previewPrice > 0" class="block text-[10.5px] text-ink-400 line-through tabular-nums">
                  {{ toman(previewPrice) }}
                </span>
                <span class="block text-[15px] font-extrabold tabular-nums text-ink-900">
                  {{ previewPrice > 0 ? toman(previewFinal) : 'قیمت تعیین نشده' }}
                </span>
              </span>
            </div>

            <p
              v-if="values.description.trim()"
              class="mt-3 line-clamp-3 text-[11.5px] leading-6 text-ink-500"
            >
              {{ values.description.trim() }}
            </p>
          </div>
        </section>

        <!-- actions -->
        <section class="adm-card space-y-2.5 p-4 sm:p-5">
          <button type="submit" class="adm-btn adm-btn-primary adm-btn-lg w-full" :disabled="saving">
            <LoaderCircle v-if="saving" :size="18" class="animate-spin" />
            <Save v-else :size="17" />
            {{ saving ? 'در حال ذخیره‌سازی…' : isEdit ? 'ذخیرهٔ تغییرات' : 'ایجاد محصول' }}
          </button>
          <div class="grid grid-cols-2 gap-2.5">
            <button type="button" class="adm-btn adm-btn-ghost" :disabled="saving || !dirty" @click="resetForm">
              <RotateCcw :size="15" />
              بازنشانی
            </button>
            <button type="button" class="adm-btn adm-btn-ghost" :disabled="saving" @click="back">انصراف</button>
          </div>
          <p class="flex items-center justify-center gap-1.5 pt-1 text-center text-[10.5px] text-ink-400">
            <AlertCircle :size="12" />
            فیلدهای ستاره‌دار الزامی هستند.
          </p>
        </section>
      </aside>
    </form>
  </div>
</template>
