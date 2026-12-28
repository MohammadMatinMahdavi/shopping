<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue';
import {
  AlertCircle,
  BadgeCheck,
  BellRing,
  CircleAlert,
  Info,
  LoaderCircle,
  Megaphone,
  Phone,
  RefreshCw,
  RotateCcw,
  Save,
  Settings2,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Trash2,
  Truck,
  Wallet,
} from 'lucide-vue-next';
import { useAdminStore } from '../../stores/admin';
import { AdminError, type AdminAlert } from '../../lib/adminApi';
import { faNumber, toEnglishDigits, toman } from '../../lib/format';

const store = useAdminStore();

const form = reactive({
  shipping_fee: '',
  min_order_amount: '',
  support_phone: '',
});

const annForm = reactive({
  text: '',
  enabled: false,
});

const fieldErrors = ref<Record<string, string>>({});
const annFieldErrors = ref<Record<string, string>>({});
const pageAlerts = ref<AdminAlert[]>([]);

const feeError = ref('');
const feeSuccess = ref('');
const feeSaving = ref(false);
const feeSnapshot = ref('');

const otherError = ref('');
const otherSuccess = ref('');
const otherSaving = ref(false);
const otherSnapshot = ref('');

const annError = ref('');
const annSuccess = ref('');
const annSaving = ref(false);
const annSnapshot = ref('');

const initialized = ref(false);

onMounted(() => {
  void store.loadSettings();
  void store.loadOrders();
});

function syncAnnouncementFromStore() {
  if (!store.settings) return;
  annForm.text = store.settings.announcementText;
  // With no saved announcement yet, the display toggle starts on so a freshly typed text goes live directly.
  annForm.enabled = store.settings.announcementText ? store.settings.announcementEnabled : true;
  annSnapshot.value = JSON.stringify({ ...annForm });
  annFieldErrors.value = {};
}

function syncFromStore() {
  if (!store.settings) return;
  form.shipping_fee = String(store.settings.shippingFee);
  form.min_order_amount = String(store.settings.minOrderAmount);
  form.support_phone = store.settings.supportPhone;
  feeSnapshot.value = form.shipping_fee;
  otherSnapshot.value = JSON.stringify({
    min_order_amount: form.min_order_amount,
    support_phone: form.support_phone,
  });
  syncAnnouncementFromStore();
  fieldErrors.value = {};
  initialized.value = true;
}

watch(
  () => store.settings,
  (settings) => {
    if (settings && !initialized.value) syncFromStore();
  },
  { immediate: true },
);

const feeDirty = computed(() => feeSnapshot.value !== '' && form.shipping_fee !== feeSnapshot.value);
const otherDirty = computed(
  () =>
    otherSnapshot.value !== '' &&
    JSON.stringify({
      min_order_amount: form.min_order_amount,
      support_phone: form.support_phone,
    }) !== otherSnapshot.value,
);
const annDirty = computed(() => annSnapshot.value !== '' && JSON.stringify({ ...annForm }) !== annSnapshot.value);
const hasSavedAnnouncement = computed(() => !!(store.settings?.announcementText || store.settings?.announcementEnabled));

function toInt(value: string): number | null {
  const raw = toEnglishDigits(value).replace(/[,٬\s]/g, '').trim();
  if (!/^\d+$/.test(raw)) return null;
  const n = Number(raw);
  return Number.isSafeInteger(n) ? n : null;
}

const previewShipping = computed(() => toInt(form.shipping_fee));
const previewMin = computed(() => toInt(form.min_order_amount));
const previewPhone = computed(() => toEnglishDigits(form.support_phone).trim());
const previewPhoneValid = computed(
  () =>
    /^0\d{2,3}-?\d{7,8}$/.test(previewPhone.value.replace(/\s/g, '')) ||
    /^09\d{9}$/.test(previewPhone.value),
);
const annPreviewText = computed(() => annForm.text.replace(/\s+/g, ' ').trim());

const paidOrdersCount = computed(() => store.paidOrders.length);

function errorMessage(error: unknown, fallback: string): string {
  if (error instanceof AdminError) return error.kind === 'auth' ? '' : error.message;
  return fallback;
}

function validateFee(): boolean {
  const errors = { ...fieldErrors.value };
  if (toInt(form.shipping_fee) === null) {
    errors.shipping_fee = 'هزینهٔ بسته‌بندی را به‌صورت عدد صحیح نامنفی (تومان) وارد کن.';
  } else {
    delete errors.shipping_fee;
  }
  fieldErrors.value = errors;
  return !errors.shipping_fee;
}

function validateOther(): boolean {
  const errors = { ...fieldErrors.value };
  const minAmount = toInt(form.min_order_amount);
  if (minAmount === null) {
    errors.min_order_amount = 'حداقل مبلغ سفارش را به‌صورت عدد صحیح نامنفی (تومان) وارد کن.';
  } else {
    delete errors.min_order_amount;
  }

  if (!form.support_phone.trim()) errors.support_phone = 'شماره تماس پشتیبانی را وارد کن.';
  else if (previewPhone.value.replace(/\D/g, '').length < 8) errors.support_phone = 'شماره تماس پشتیبانی معتبر نیست.';
  else delete errors.support_phone;

  fieldErrors.value = errors;
  return !errors.min_order_amount && !errors.support_phone;
}

function validateAnnouncement(): boolean {
  const errors: Record<string, string> = {};
  const text = annPreviewText.value;
  if (text.length > 280) errors.announcement_text = 'متن اطلاعیه حداکثر ۲۸۰ نویسه باشد.';
  if (annForm.enabled && !text) errors.announcement_text = 'برای نمایش اطلاعیه، متن آن را وارد کن.';
  annFieldErrors.value = errors;
  return Object.keys(errors).length === 0;
}

async function saveFee() {
  if (feeSaving.value) return;
  feeError.value = '';
  feeSuccess.value = '';
  if (!validateFee()) return;
  const fee = toInt(form.shipping_fee);
  if (fee === null || !store.settings) return;
  feeSaving.value = true;
  try {
    const result = await store.saveSettings({
      shipping_fee: String(fee),
      min_order_amount: String(store.settings.minOrderAmount),
      support_phone: store.settings.supportPhone,
      announcement_text: store.settings.announcementText,
      announcement_enabled: store.settings.announcementEnabled,
    });
    if (result.ok) {
      const savedFee = String(store.settings?.shippingFee ?? fee);
      form.shipping_fee = savedFee;
      feeSnapshot.value = savedFee;
      pageAlerts.value = [];
      feeSuccess.value = 'هزینهٔ بسته‌بندی با موفقیت ذخیره شد.';
      store.notify({
        title: 'هزینهٔ بسته‌بندی ذخیره شد',
        description: 'مبلغ جدید از همین حالا در محاسبهٔ سبد خرید مشتریان اعمال می‌شود.',
        variant: 'success',
      });
    } else {
      fieldErrors.value = { ...fieldErrors.value, ...result.fieldErrors };
      pageAlerts.value = result.alerts;
      feeError.value = result.fieldErrors.shipping_fee ? '' : result.message;
    }
  } catch (error) {
    feeError.value = errorMessage(error, 'ذخیرهٔ هزینهٔ بسته‌بندی ناموفق بود. دوباره تلاش کن.');
  } finally {
    feeSaving.value = false;
  }
}

async function submitOther() {
  if (otherSaving.value) return;
  otherError.value = '';
  otherSuccess.value = '';
  if (!validateOther()) return;
  if (!store.settings) return;
  otherSaving.value = true;
  try {
    const result = await store.saveSettings({
      shipping_fee: String(store.settings.shippingFee),
      min_order_amount: String(toInt(form.min_order_amount) ?? 0),
      support_phone: form.support_phone.trim(),
      announcement_text: store.settings.announcementText,
      announcement_enabled: store.settings.announcementEnabled,
    });
    if (result.ok) {
      const savedMin = String(store.settings?.minOrderAmount ?? toInt(form.min_order_amount) ?? 0);
      const savedPhone = store.settings?.supportPhone ?? form.support_phone.trim();
      form.min_order_amount = savedMin;
      form.support_phone = savedPhone;
      otherSnapshot.value = JSON.stringify({
        min_order_amount: savedMin,
        support_phone: savedPhone,
      });
      pageAlerts.value = [];
      otherSuccess.value = 'سایر تنظیمات فروشگاه با موفقیت ذخیره شد.';
      store.notify({
        title: 'تنظیمات ذخیره شد',
        description: 'تغییرات فروشگاه از همین حالا برای مشتریان اعمال می‌شود.',
        variant: 'success',
      });
    } else {
      fieldErrors.value = { ...fieldErrors.value, ...result.fieldErrors };
      pageAlerts.value = result.alerts;
      otherError.value =
        result.fieldErrors.min_order_amount || result.fieldErrors.support_phone ? '' : result.message;
    }
  } catch (error) {
    otherError.value = errorMessage(error, 'ذخیرهٔ تنظیمات ناموفق بود. دوباره تلاش کن.');
  } finally {
    otherSaving.value = false;
  }
}

async function saveAnnouncement() {
  if (annSaving.value || !store.settings) return;
  annError.value = '';
  annSuccess.value = '';
  if (!validateAnnouncement()) return;
  const text = annPreviewText.value;
  annSaving.value = true;
  try {
    const result = await store.saveSettings({
      shipping_fee: String(store.settings.shippingFee),
      min_order_amount: String(store.settings.minOrderAmount),
      support_phone: store.settings.supportPhone,
      announcement_text: text,
      announcement_enabled: annForm.enabled && !!text,
    });
    if (result.ok) {
      syncAnnouncementFromStore();
      pageAlerts.value = [];
      annSuccess.value = annForm.enabled
        ? 'اطلاعیه ذخیره شد و از همین حالا بالای سربرگ فروشگاه نمایش داده می‌شود.'
        : 'اطلاعیه ذخیره شد؛ نمایش آن در فروشگاه غیرفعال است.';
      store.notify({
        title: 'اطلاعیه ذخیره شد',
        description: annForm.enabled
          ? 'بنر اطلاعیه در فروشگاه نمایش داده می‌شود.'
          : 'اطلاعیه ذخیره شد ولی نمایش آن خاموش است.',
        variant: 'success',
      });
    } else {
      annFieldErrors.value = result.fieldErrors;
      pageAlerts.value = result.alerts;
      annError.value = result.fieldErrors.announcement_text ? '' : result.message;
    }
  } catch (error) {
    annError.value = errorMessage(error, 'ذخیرهٔ اطلاعیه ناموفق بود. دوباره تلاش کن.');
  } finally {
    annSaving.value = false;
  }
}

async function deleteAnnouncement() {
  if (annSaving.value || !store.settings) return;
  annError.value = '';
  annSuccess.value = '';
  annSaving.value = true;
  try {
    const result = await store.saveSettings({
      shipping_fee: String(store.settings.shippingFee),
      min_order_amount: String(store.settings.minOrderAmount),
      support_phone: store.settings.supportPhone,
      announcement_text: '',
      announcement_enabled: false,
    });
    if (result.ok) {
      // Back to the pristine «new announcement» state: empty text, display toggle ready to be turned on.
      annForm.text = '';
      annForm.enabled = true;
      annSnapshot.value = JSON.stringify({ ...annForm });
      annFieldErrors.value = {};
      pageAlerts.value = [];
      annSuccess.value = 'اطلاعیه حذف شد و بنر آن از فروشگاه برداشته شد.';
      store.notify({
        title: 'اطلاعیه حذف شد',
        description: 'بنر اطلاعیه دیگر در فروشگاه نمایش داده نمی‌شود.',
        variant: 'success',
      });
    } else {
      annError.value = result.message;
    }
  } catch (error) {
    annError.value = errorMessage(error, 'حذف اطلاعیه ناموفق بود. دوباره تلاش کن.');
  } finally {
    annSaving.value = false;
  }
}

function resetFee() {
  if (!store.settings) return;
  form.shipping_fee = String(store.settings.shippingFee);
  feeError.value = '';
  feeSuccess.value = '';
  if (fieldErrors.value.shipping_fee) {
    const rest = { ...fieldErrors.value };
    delete rest.shipping_fee;
    fieldErrors.value = rest;
  }
}

function resetOther() {
  if (!store.settings) return;
  form.min_order_amount = String(store.settings.minOrderAmount);
  form.support_phone = store.settings.supportPhone;
  otherError.value = '';
  otherSuccess.value = '';
  if (fieldErrors.value.min_order_amount || fieldErrors.value.support_phone) {
    const rest = { ...fieldErrors.value };
    delete rest.min_order_amount;
    delete rest.support_phone;
    fieldErrors.value = rest;
  }
}

function resetAnnouncement() {
  syncAnnouncementFromStore();
  annError.value = '';
  annSuccess.value = '';
}

function reload() {
  feeSuccess.value = '';
  feeError.value = '';
  otherSuccess.value = '';
  otherError.value = '';
  annSuccess.value = '';
  annError.value = '';
  void store.loadSettings(true).then(() => {
    syncFromStore();
  });
}
</script>

<template>
  <div class="space-y-5">
    <!-- header -->
    <section class="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h2 class="text-[22px] font-extrabold text-ink-900">تنظیمات فروشگاه</h2>
        <p class="mt-1.5 text-[12.5px] text-ink-500">
          هزینهٔ بسته‌بندی، اطلاعیهٔ فروشگاه و سایر تنظیمات را مدیریت کن. ارسال در کل فروشگاه رایگان است.
        </p>
      </div>
      <button type="button" class="adm-btn adm-btn-ghost" :disabled="store.settingsLoading" @click="reload">
        <RefreshCw :size="15" :class="store.settingsLoading ? 'animate-spin' : ''" />
        بارگذاری مجدد
      </button>
    </section>

    <!-- loading -->
    <section v-if="store.settingsLoading && !store.settingsLoaded" class="grid gap-5 lg:grid-cols-[1.55fr_1fr]">
      <div class="adm-card space-y-4 p-6">
        <div class="adm-skeleton h-12 w-full rounded-2xl"></div>
        <div class="adm-skeleton h-12 w-full rounded-2xl"></div>
        <div class="adm-skeleton h-12 w-full rounded-2xl"></div>
        <div class="adm-skeleton h-11 w-40 rounded-2xl"></div>
      </div>
      <div class="adm-card space-y-4 p-6">
        <div class="adm-skeleton h-6 w-36"></div>
        <div class="adm-skeleton h-24 w-full rounded-2xl"></div>
        <div class="adm-skeleton h-24 w-full rounded-2xl"></div>
      </div>
    </section>

    <!-- error -->
    <section v-else-if="!store.settingsLoaded" class="adm-card flex flex-col items-center px-5 py-16 text-center">
      <span class="grid h-16 w-16 place-items-center rounded-[22px] bg-berry-100 text-berry-600">
        <CircleAlert :size="28" />
      </span>
      <h3 class="mt-4 text-[16px] font-extrabold text-ink-900">دریافت تنظیمات ناموفق بود</h3>
      <p class="mt-1.5 max-w-md text-[12px] leading-6 text-ink-500">
        {{ store.settingsError || 'تنظیمات فروشگاه در دسترس نیست.' }}
      </p>
      <button type="button" class="adm-btn adm-btn-primary mt-5" @click="reload">
        <RefreshCw :size="15" />
        تلاش دوباره
      </button>
    </section>

    <div v-else class="grid items-start gap-5 lg:grid-cols-[1.55fr_1fr]">
      <!-- ============================ settings ============================ -->
      <div class="space-y-5">
        <div
          v-for="(alert, index) in pageAlerts.filter((a) => a.type !== 'success' && a.type !== 'danger')"
          :key="index"
          class="flex items-start gap-3 rounded-[22px] border border-saffron-300/60 bg-saffron-50 p-4 text-[12px] leading-6 text-[#7a5200]"
        >
          <Info :size="17" class="mt-0.5 shrink-0" />
          <span class="flex-1">{{ alert.text }}</span>
        </div>

        <!-- ===================== packaging fee section ===================== -->
        <section class="adm-card relative overflow-hidden p-5 sm:p-6" aria-labelledby="packaging-fee-title">
          <div
            class="pointer-events-none absolute -left-12 -top-16 h-48 w-48 rounded-full bg-brand-400/15 blur-3xl"
            aria-hidden="true"
          ></div>
          <header class="relative mb-5 flex flex-wrap items-center gap-3">
            <span
              class="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-brand-400 via-brand-500 to-brand-700 text-white shadow-[0_14px_26px_-14px_rgba(242,91,42,.9)]"
            >
              <Truck :size="20" />
            </span>
            <div class="min-w-0 flex-1">
              <h3 id="packaging-fee-title" class="text-[15.5px] font-extrabold text-ink-900">هزینهٔ بسته‌بندی</h3>
              <p class="mt-0.5 text-[11.5px] leading-6 text-ink-500">
                مبلغ ثابتی که در هر سفارش بابت بسته‌بندی و آماده‌سازی از مشتری دریافت می‌شود؛ ارسال در کل فروشگاه رایگان است.
              </p>
            </div>
            <span
              v-if="feeDirty"
              class="inline-flex items-center gap-1.5 rounded-full bg-saffron-100 px-3 py-1.5 text-[11px] font-bold text-[#8a5a00]"
            >
              <span class="h-1.5 w-1.5 rounded-full bg-saffron-500"></span>
              تغییرات ذخیره‌نشده
            </span>
          </header>

          <div
            v-if="feeError"
            class="relative mb-4 flex items-start gap-2.5 rounded-2xl border border-berry-200 bg-berry-50 p-3.5 text-[12px] font-semibold leading-6 text-berry-700"
            role="alert"
          >
            <AlertCircle :size="17" class="mt-0.5 shrink-0" />
            <span class="flex-1">{{ feeError }}</span>
          </div>
          <div
            v-if="feeSuccess"
            class="relative mb-4 flex items-center gap-2.5 rounded-2xl border border-leaf-200 bg-leaf-50 p-3.5 text-[12px] font-bold text-leaf-700"
            role="status"
          >
            <BadgeCheck :size="17" class="shrink-0" />
            <span class="flex-1">{{ feeSuccess }}</span>
          </div>

          <div class="relative max-w-md">
            <label class="adm-label" for="s-shipping">
              مبلغ هزینهٔ بسته‌بندی (تومان)
              <span class="text-berry-500">*</span>
            </label>
            <div class="relative">
              <input
                id="s-shipping"
                v-model="form.shipping_fee"
                type="text"
                inputmode="numeric"
                class="adm-input pe-16"
                :class="{ 'is-invalid': fieldErrors.shipping_fee }"
                placeholder="30000"
                dir="ltr"
                :disabled="feeSaving"
              />
              <span class="pointer-events-none absolute end-3.5 top-1/2 -translate-y-1/2 text-[11.5px] font-bold text-ink-400">تومان</span>
            </div>
            <p v-if="fieldErrors.shipping_fee" class="adm-error">
              <AlertCircle :size="14" class="mt-1 shrink-0" />{{ fieldErrors.shipping_fee }}
            </p>
            <p v-else class="adm-hint">
              برای حذف هزینهٔ بسته‌بندی مقدار ۰ را وارد کن؛ در این حالت در سبد خرید «رایگان» نمایش داده می‌شود.
            </p>
          </div>

          <div class="relative mt-5 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              class="adm-btn adm-btn-primary adm-btn-lg"
              :disabled="feeSaving || !feeDirty"
              @click="saveFee"
            >
              <LoaderCircle v-if="feeSaving" :size="18" class="animate-spin" />
              <Save v-else :size="17" />
              {{ feeSaving ? 'در حال ذخیره‌سازی…' : 'ذخیرهٔ هزینهٔ بسته‌بندی' }}
            </button>
            <button
              type="button"
              class="adm-btn adm-btn-ghost adm-btn-lg"
              :disabled="feeSaving || !feeDirty"
              @click="resetFee"
            >
              <RotateCcw :size="16" />
              بازنشانی
            </button>
          </div>
        </section>

        <!-- ====================== announcement section ===================== -->
        <section class="adm-card p-5 sm:p-6" aria-labelledby="announcement-title">
          <header class="mb-5 flex flex-wrap items-center gap-3">
            <span class="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-[#ff9a2e] via-[#ff7a18] to-[#dc4418] text-white shadow-[0_14px_26px_-14px_rgba(255,122,24,.9)]">
              <Megaphone :size="20" />
            </span>
            <div class="min-w-0 flex-1">
              <h3 id="announcement-title" class="text-[15.5px] font-extrabold text-ink-900">افزودن اطلاعیه</h3>
              <p class="mt-0.5 text-[11.5px] leading-6 text-ink-500">
                اطلاعیه به‌صورت یک بنر درخشان بالای سربرگ همهٔ صفحات فروشگاه نمایش داده می‌شود؛ نارنجی در حالت روشن و بنفش درخشان در حالت تاریک.
              </p>
            </div>
            <span
              v-if="annDirty"
              class="inline-flex items-center gap-1.5 rounded-full bg-saffron-100 px-3 py-1.5 text-[11px] font-bold text-[#8a5a00]"
            >
              <span class="h-1.5 w-1.5 rounded-full bg-saffron-500"></span>
              تغییرات ذخیره‌نشده
            </span>
          </header>

          <div
            v-if="annError"
            class="mb-4 flex items-start gap-2.5 rounded-2xl border border-berry-200 bg-berry-50 p-3.5 text-[12px] font-semibold leading-6 text-berry-700"
            role="alert"
          >
            <AlertCircle :size="17" class="mt-0.5 shrink-0" />
            <span class="flex-1">{{ annError }}</span>
          </div>
          <div
            v-if="annSuccess"
            class="mb-4 flex items-center gap-2.5 rounded-2xl border border-leaf-200 bg-leaf-50 p-3.5 text-[12px] font-bold text-leaf-700"
            role="status"
          >
            <BadgeCheck :size="17" class="shrink-0" />
            <span class="flex-1">{{ annSuccess }}</span>
          </div>

          <div class="space-y-4">
            <div>
              <label class="adm-label" for="s-announcement">
                متن اطلاعیه
                <span class="text-berry-500">*</span>
              </label>
              <textarea
                id="s-announcement"
                v-model="annForm.text"
                rows="2"
                maxlength="280"
                class="adm-textarea !min-h-[86px]"
                :class="{ 'is-invalid': annFieldErrors.announcement_text }"
                placeholder="مثلاً: ارسال رایگان برای همهٔ سفارش‌ها؛ تخفیف ویژهٔ آخر هفته!"
                :disabled="annSaving"
              ></textarea>
              <div class="mt-1.5 flex items-start justify-between gap-3">
                <p v-if="annFieldErrors.announcement_text" class="adm-error !mt-0">
                  <AlertCircle :size="14" class="mt-1 shrink-0" />{{ annFieldErrors.announcement_text }}
                </p>
                <p v-else class="adm-hint !mt-0">
                  این متن در یک بنر رنگی و چشمک‌زن بالای هدر فروشگاه به مشتریان نمایش داده می‌شود.
                </p>
                <span class="shrink-0 text-[11px] font-bold tabular-nums text-ink-400">
                  {{ faNumber(annForm.text.length) }} / {{ faNumber(280) }}
                </span>
              </div>
            </div>

            <label
              class="flex cursor-pointer items-center justify-between gap-3 rounded-2xl border border-ink-900/[.07] bg-cream-100/70 px-4 py-3 transition hover:border-brand-300/70"
            >
              <span class="flex items-center gap-2 text-[12.5px] font-bold text-ink-700">
                <BellRing :size="16" class="shrink-0 text-brand-500" />
                نمایش اطلاعیه در فروشگاه
              </span>
              <input
                v-model="annForm.enabled"
                type="checkbox"
                class="h-[18px] w-[18px] accent-[#f25b2a]"
                :disabled="annSaving"
              />
            </label>

            <div>
              <p class="mb-2 text-[11px] font-bold text-ink-500">پیش‌نمایش بنر اطلاعیه</p>
              <div class="adm-announce-preview" aria-hidden="true">
                <span class="relative z-10 inline-flex shrink-0 items-center gap-1.5 rounded-full bg-white/20 px-2.5 py-1 text-[10.5px] font-extrabold text-white ring-1 ring-white/30">
                  <BellRing :size="12" />
                  اطلاعیه
                </span>
                <p class="relative z-10 min-w-0 text-center text-[12.5px] font-extrabold leading-6 text-white sm:text-start">
                  {{ annPreviewText || 'متن اطلاعیهٔ شما اینجا نمایش داده می‌شود…' }}
                </p>
              </div>
            </div>
          </div>

          <div class="adm-divider my-5"></div>

          <div class="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              class="adm-btn adm-btn-primary adm-btn-lg"
              :disabled="annSaving || !annDirty || !annPreviewText"
              @click="saveAnnouncement"
            >
              <LoaderCircle v-if="annSaving" :size="18" class="animate-spin" />
              <Save v-else :size="17" />
              {{ annSaving ? 'در حال ذخیره‌سازی…' : 'ذخیرهٔ اطلاعیه' }}
            </button>
            <button
              type="button"
              class="adm-btn adm-btn-danger adm-btn-lg"
              :disabled="annSaving || (!hasSavedAnnouncement && !annForm.text.trim())"
              @click="deleteAnnouncement"
            >
              <Trash2 :size="16" />
              حذف اطلاعیه
            </button>
            <button
              type="button"
              class="adm-btn adm-btn-ghost adm-btn-lg"
              :disabled="annSaving || !annDirty"
              @click="resetAnnouncement"
            >
              <RotateCcw :size="16" />
              بازنشانی
            </button>
          </div>
        </section>

        <!-- ======================= other settings ======================= -->
        <section class="adm-card p-5 sm:p-6" aria-labelledby="other-settings-title">
          <header class="mb-5 flex flex-wrap items-center gap-2.5">
            <span class="grid h-9 w-9 place-items-center rounded-xl bg-brand-50 text-brand-600">
              <Settings2 :size="17" />
            </span>
            <div class="min-w-0 flex-1">
              <h3 id="other-settings-title" class="text-[14.5px] font-extrabold text-ink-900">سایر تنظیمات فروشگاه</h3>
              <p class="mt-0.5 text-[11px] text-ink-500">حداقل مبلغ سفارش و شمارهٔ پشتیبانی؛ این مقادیر بلافاصله در فروشگاه اعمال می‌شوند.</p>
            </div>
            <span
              v-if="otherDirty"
              class="inline-flex items-center gap-1.5 rounded-full bg-saffron-100 px-3 py-1.5 text-[11px] font-bold text-[#8a5a00]"
            >
              <span class="h-1.5 w-1.5 rounded-full bg-saffron-500"></span>
              تغییرات ذخیره‌نشده
            </span>
          </header>

          <div
            v-if="otherError"
            class="mb-4 flex items-start gap-2.5 rounded-2xl border border-berry-200 bg-berry-50 p-3.5 text-[12px] font-semibold leading-6 text-berry-700"
            role="alert"
          >
            <AlertCircle :size="17" class="mt-0.5 shrink-0" />
            <span class="flex-1">{{ otherError }}</span>
          </div>
          <div
            v-if="otherSuccess"
            class="mb-4 flex items-center gap-2.5 rounded-2xl border border-leaf-200 bg-leaf-50 p-3.5 text-[12px] font-bold text-leaf-700"
            role="status"
          >
            <BadgeCheck :size="17" class="shrink-0" />
            <span class="flex-1">{{ otherSuccess }}</span>
          </div>

          <div class="space-y-5">
            <!-- min order -->
            <div>
              <label class="adm-label" for="s-min">
                <ShoppingBag :size="14" class="text-ink-400" />
                حداقل مبلغ سفارش (تومان)
                <span class="text-berry-500">*</span>
              </label>
              <div class="relative max-w-md">
                <input
                  id="s-min"
                  v-model="form.min_order_amount"
                  type="text"
                  inputmode="numeric"
                  class="adm-input pe-16"
                  :class="{ 'is-invalid': fieldErrors.min_order_amount }"
                  placeholder="100000"
                  dir="ltr"
                  :disabled="otherSaving"
                />
                <span class="pointer-events-none absolute end-3.5 top-1/2 -translate-y-1/2 text-[11.5px] font-bold text-ink-400">تومان</span>
              </div>
              <p v-if="fieldErrors.min_order_amount" class="adm-error"><AlertCircle :size="14" class="mt-1 shrink-0" />{{ fieldErrors.min_order_amount }}</p>
              <p v-else class="adm-hint">
                سفارش‌هایی که جمع کالاهای آن‌ها کمتر از این مبلغ باشد، اجازهٔ ثبت ندارند. برای غیرفعال کردن محدودیت مقدار ۰ را وارد کن.
              </p>
            </div>

            <!-- support phone -->
            <div>
              <label class="adm-label" for="s-phone">
                <Phone :size="14" class="text-ink-400" />
                شماره تماس پشتیبانی
                <span class="text-berry-500">*</span>
              </label>
              <input
                id="s-phone"
                v-model="form.support_phone"
                type="tel"
                class="adm-input max-w-md"
                :class="{ 'is-invalid': fieldErrors.support_phone }"
                placeholder="021-12345678"
                dir="ltr"
                :disabled="otherSaving"
              />
              <p v-if="fieldErrors.support_phone" class="adm-error"><AlertCircle :size="14" class="mt-1 shrink-0" />{{ fieldErrors.support_phone }}</p>
              <p v-else class="adm-hint">
                در فوتر فروشگاه و بخش پشتیبانی به مشتریان نمایش داده می‌شود.
              </p>
            </div>
          </div>

          <div class="adm-divider my-6"></div>

          <div class="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              class="adm-btn adm-btn-primary adm-btn-lg"
              :disabled="otherSaving || !otherDirty"
              @click="submitOther"
            >
              <LoaderCircle v-if="otherSaving" :size="18" class="animate-spin" />
              <Save v-else :size="17" />
              {{ otherSaving ? 'در حال ذخیره‌سازی…' : 'ذخیرهٔ تنظیمات' }}
            </button>
            <button
              type="button"
              class="adm-btn adm-btn-ghost adm-btn-lg"
              :disabled="otherSaving || !otherDirty"
              @click="resetOther"
            >
              <RotateCcw :size="16" />
              بازنشانی به مقادیر فعلی
            </button>
          </div>
        </section>

        <p class="flex items-start gap-2 rounded-[22px] border border-sky-200 bg-sky-50/70 p-4 text-[11.5px] leading-6 text-sky-900">
          <ShieldCheck :size="16" class="mt-0.5 shrink-0 text-sky-600" />
          تنظیمات از طریق فرم مدیریت سرور ذخیره می‌شود؛ پس از ذخیره، مقادیر جدید در محاسبهٔ سبد خرید، ثبت سفارش و بنر اطلاعیهٔ فروشگاه لحاظ خواهند شد.
        </p>
      </div>

      <!-- ============================ live preview ============================ -->
      <aside class="space-y-5 lg:sticky lg:top-[92px]">
        <section class="adm-card-dark overflow-hidden p-5 sm:p-6">
          <div class="pointer-events-none absolute inset-0" aria-hidden="true">
            <div class="adm-grid-lines absolute inset-0 opacity-50"></div>
            <div class="adm-blob absolute -left-16 -top-20 h-56 w-56 rounded-full bg-brand-500/30 blur-[80px]"></div>
            <div class="adm-blob absolute -bottom-20 right-0 h-56 w-56 rounded-full bg-saffron-400/20 blur-[80px]" style="animation-delay: -7s"></div>
          </div>
          <div class="relative z-10">
            <span class="inline-flex items-center gap-1.5 rounded-full bg-white/[.08] px-3 py-1.5 text-[10.5px] font-bold text-saffron-200 backdrop-blur">
              <Sparkles :size="12" />
              پیش‌نمایش تأثیر تنظیمات
            </span>
            <h3 class="mt-4 font-display text-[24px] text-cream-50">سبد خرید مشتری</h3>
            <p class="mt-1.5 text-[11.5px] leading-6 text-cream-100/50">
              خلاصهٔ مبالغ و شرایطی که مشتری در مرحلهٔ پرداخت می‌بیند.
            </p>

            <div class="mt-5 space-y-2.5">
              <div class="flex items-center justify-between gap-2 rounded-2xl border border-white/[.08] bg-white/[.06] px-3.5 py-3 backdrop-blur">
                <span class="flex items-center gap-2 text-[11.5px] font-semibold text-cream-100/70">
                  <Wallet :size="14" class="text-saffron-300" />
                  حداقل مبلغ سفارش
                </span>
                <span class="text-[12.5px] font-extrabold tabular-nums text-cream-50">
                  {{ previewMin === null ? '—' : previewMin === 0 ? 'بدون محدودیت' : toman(previewMin) }}
                </span>
              </div>

              <div class="flex items-center justify-between gap-2 rounded-2xl border border-white/[.08] bg-white/[.06] px-3.5 py-3 backdrop-blur">
                <span class="flex items-center gap-2 text-[11.5px] font-semibold text-cream-100/70">
                  <Truck :size="14" class="text-saffron-300" />
                  هزینهٔ بسته‌بندی
                </span>
                <span class="text-[12.5px] font-extrabold tabular-nums" :class="previewShipping === 0 ? 'text-leaf-300' : 'text-cream-50'">
                  {{ previewShipping === null ? '—' : previewShipping === 0 ? 'رایگان' : toman(previewShipping) }}
                </span>
              </div>

              <div class="flex items-center justify-between gap-2 rounded-2xl border border-leaf-300/30 bg-leaf-500/15 px-3.5 py-3 backdrop-blur">
                <span class="flex items-center gap-2 text-[11.5px] font-semibold text-cream-100/80">
                  <BadgeCheck :size="14" class="text-leaf-300" />
                  هزینهٔ ارسال
                </span>
                <span class="text-[12.5px] font-extrabold text-leaf-300">رایگان</span>
              </div>

              <div class="flex items-center justify-between gap-2 rounded-2xl border border-white/[.08] bg-white/[.06] px-3.5 py-3 backdrop-blur">
                <span class="flex items-center gap-2 text-[11.5px] font-semibold text-cream-100/70">
                  <Phone :size="14" class="text-saffron-300" />
                  پشتیبانی
                </span>
                <span
                  class="adm-code text-[12px] font-extrabold"
                  :class="previewPhoneValid ? 'text-cream-50' : 'text-berry-300'"
                >
                  {{ previewPhone || '—' }}
                </span>
              </div>
            </div>

            <div class="adm-divider my-5 !bg-white/10"></div>

            <div class="flex items-center justify-between gap-2 text-[11.5px] text-cream-100/55">
              <span>سفارش‌های پرداخت‌شدهٔ ثبت‌شده</span>
              <span class="font-extrabold text-cream-50">{{ faNumber(paidOrdersCount) }} سفارش</span>
            </div>
          </div>
        </section>

        <section class="adm-card p-5">
          <h3 class="flex items-center gap-2 text-[13.5px] font-extrabold text-ink-900">
            <Info :size="16" class="text-brand-500" />
            راهنمای سریع
          </h3>
          <ul class="mt-3.5 space-y-3 text-[11.5px] leading-6 text-ink-500">
            <li class="flex items-start gap-2">
              <span class="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-400"></span>
              <span>هر بخش دکمهٔ ذخیرهٔ جداگانه دارد؛ تغییرات فقط پس از زدن همان دکمه اعمال می‌شوند.</span>
            </li>
            <li class="flex items-start gap-2">
              <span class="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-saffron-400"></span>
              <span>مقادیر عددی را بدون جداکننده یا با جداکنندهٔ هزارگان وارد کن؛ هر دو حالت پذیرفته می‌شود.</span>
            </li>
            <li class="flex items-start gap-2">
              <span class="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-leaf-500"></span>
              <span>برای حذف کامل بنر اطلاعیه از فروشگاه، دکمهٔ «حذف اطلاعیه» را بزن.</span>
            </li>
          </ul>
        </section>
      </aside>
    </div>
  </div>
</template>
