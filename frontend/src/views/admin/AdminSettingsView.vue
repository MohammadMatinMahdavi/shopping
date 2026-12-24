<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue';
import {
  AlertCircle,
  BadgeCheck,
  CircleAlert,
  Info,
  LoaderCircle,
  Phone,
  RefreshCw,
  RotateCcw,
  Save,
  Settings2,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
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

const fieldErrors = ref<Record<string, string>>({});
const pageAlerts = ref<AdminAlert[]>([]);
const formError = ref('');
const successMessage = ref('');
const saving = ref(false);
const initialSnapshot = ref('');

onMounted(() => {
  void store.loadSettings();
  void store.loadOrders();
});

function syncFromStore() {
  if (!store.settings) return;
  form.shipping_fee = String(store.settings.shippingFee);
  form.min_order_amount = String(store.settings.minOrderAmount);
  form.support_phone = store.settings.supportPhone;
  initialSnapshot.value = JSON.stringify({ ...form });
  fieldErrors.value = {};
}

watch(
  () => store.settings,
  (settings) => {
    if (settings && !initialSnapshot.value) syncFromStore();
  },
  { immediate: true },
);

const dirty = computed(() => initialSnapshot.value !== '' && JSON.stringify({ ...form }) !== initialSnapshot.value);

function toInt(value: string): number | null {
  const raw = toEnglishDigits(value).replace(/[,٬\s]/g, '').trim();
  if (!/^\d+$/.test(raw)) return null;
  const n = Number(raw);
  return Number.isSafeInteger(n) ? n : null;
}

const previewShipping = computed(() => toInt(form.shipping_fee));
const previewMin = computed(() => toInt(form.min_order_amount));
const previewPhone = computed(() => {
  const raw = toEnglishDigits(form.support_phone).trim();
  return raw;
});

const previewPhoneValid = computed(() => /^0\d{2,3}-?\d{7,8}$/.test(previewPhone.value.replace(/\s/g, '')) || /^09\d{9}$/.test(previewPhone.value));

const paidOrdersCount = computed(() => store.paidOrders.length);

function validate(): boolean {
  const errors: Record<string, string> = {};

  const shipping = toInt(form.shipping_fee);
  if (shipping === null) errors.shipping_fee = 'هزینهٔ ارسال را به‌صورت عدد صحیح نامنفی (تومان) وارد کن.';

  const minAmount = toInt(form.min_order_amount);
  if (minAmount === null) errors.min_order_amount = 'حداقل مبلغ سفارش را به‌صورت عدد صحیح نامنفی (تومان) وارد کن.';

  if (!form.support_phone.trim()) errors.support_phone = 'شماره تماس پشتیبانی را وارد کن.';
  else if (previewPhone.value.replace(/\D/g, '').length < 8) errors.support_phone = 'شماره تماس پشتیبانی معتبر نیست.';

  fieldErrors.value = errors;
  return Object.keys(errors).length === 0;
}

async function submit() {
  if (saving.value) return;
  formError.value = '';
  successMessage.value = '';
  if (!validate()) {
    formError.value = 'لطفاً خطاهای مشخص‌شده را برطرف کن.';
    return;
  }
  saving.value = true;
  try {
    const result = await store.saveSettings({
      shipping_fee: String(toInt(form.shipping_fee) ?? 0),
      min_order_amount: String(toInt(form.min_order_amount) ?? 0),
      support_phone: form.support_phone.trim(),
    });
    if (result.ok) {
      successMessage.value = result.message || 'تنظیمات فروشگاه با موفقیت ذخیره شد.';
      fieldErrors.value = {};
      pageAlerts.value = [];
      if (store.settings) {
        form.shipping_fee = String(store.settings.shippingFee);
        form.min_order_amount = String(store.settings.minOrderAmount);
        form.support_phone = store.settings.supportPhone;
      }
      initialSnapshot.value = JSON.stringify({ ...form });
      store.notify({
        title: 'تنظیمات ذخیره شد',
        description: 'تغییرات فروشگاه از همین حالا برای مشتریان اعمال می‌شود.',
        variant: 'success',
      });
    } else {
      fieldErrors.value = { ...result.fieldErrors };
      pageAlerts.value = result.alerts;
      formError.value = result.message;
    }
  } catch (error) {
    if (error instanceof AdminError) {
      if (error.kind === 'auth') return;
      formError.value = error.message;
    } else {
      formError.value = 'ذخیرهٔ تنظیمات ناموفق بود. دوباره تلاش کن.';
    }
  } finally {
    saving.value = false;
  }
}

function resetForm() {
  syncFromStore();
  formError.value = '';
  successMessage.value = '';
}

function reload() {
  successMessage.value = '';
  formError.value = '';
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
          هزینهٔ ارسال، حداقل مبلغ سفارش و شمارهٔ پشتیبانی را مدیریت کن.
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

    <form v-else class="grid items-start gap-5 lg:grid-cols-[1.55fr_1fr]" novalidate @submit.prevent="submit">
      <!-- ============================ form ============================ -->
      <div class="space-y-5">
        <div
          v-if="formError"
          class="flex items-start gap-3 rounded-[22px] border border-berry-200 bg-berry-50 p-4 text-[12.5px] font-semibold leading-6 text-berry-700"
          role="alert"
        >
          <AlertCircle :size="18" class="mt-0.5 shrink-0" />
          <span class="flex-1">{{ formError }}</span>
        </div>

        <div
          v-if="successMessage"
          class="flex items-center gap-3 rounded-[22px] border border-leaf-200 bg-leaf-50 p-4 text-[12.5px] font-bold text-leaf-700"
          role="status"
        >
          <BadgeCheck :size="18" class="shrink-0" />
          <span class="flex-1">{{ successMessage }}</span>
        </div>

        <div
          v-for="(alert, index) in pageAlerts.filter((a) => a.type !== 'success' && a.type !== 'danger')"
          :key="index"
          class="flex items-start gap-3 rounded-[22px] border border-saffron-300/60 bg-saffron-50 p-4 text-[12px] leading-6 text-[#7a5200]"
        >
          <Info :size="17" class="mt-0.5 shrink-0" />
          <span class="flex-1">{{ alert.text }}</span>
        </div>

        <section class="adm-card p-5 sm:p-6">
          <header class="mb-5 flex items-center gap-2.5">
            <span class="grid h-9 w-9 place-items-center rounded-xl bg-brand-50 text-brand-600">
              <Settings2 :size="17" />
            </span>
            <div>
              <h3 class="text-[14.5px] font-extrabold text-ink-900">پیکربندی فروشگاه</h3>
              <p class="mt-0.5 text-[11px] text-ink-500">این مقادیر بلافاصله در محاسبهٔ سبد خرید مشتریان اعمال می‌شوند.</p>
            </div>
          </header>

          <div class="space-y-5">
            <!-- shipping fee -->
            <div>
              <label class="adm-label" for="s-shipping">
                <Truck :size="14" class="text-ink-400" />
                هزینهٔ ارسال (تومان)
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
                  :disabled="saving"
                />
                <span class="pointer-events-none absolute end-3.5 top-1/2 -translate-y-1/2 text-[11.5px] font-bold text-ink-400">تومان</span>
              </div>
              <p v-if="fieldErrors.shipping_fee" class="adm-error"><AlertCircle :size="14" class="mt-1 shrink-0" />{{ fieldErrors.shipping_fee }}</p>
              <p v-else class="adm-hint">
                مبلغی که در هر سفارش بابت ارسال از مشتری دریافت می‌شود. برای ارسال رایگان مقدار ۰ را وارد کن.
              </p>
            </div>

            <!-- min order -->
            <div>
              <label class="adm-label" for="s-min">
                <ShoppingBag :size="14" class="text-ink-400" />
                حداقل مبلغ سفارش (تومان)
                <span class="text-berry-500">*</span>
              </label>
              <div class="relative">
                <input
                  id="s-min"
                  v-model="form.min_order_amount"
                  type="text"
                  inputmode="numeric"
                  class="adm-input pe-16"
                  :class="{ 'is-invalid': fieldErrors.min_order_amount }"
                  placeholder="100000"
                  dir="ltr"
                  :disabled="saving"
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
                class="adm-input"
                :class="{ 'is-invalid': fieldErrors.support_phone }"
                placeholder="021-12345678"
                dir="ltr"
                :disabled="saving"
              />
              <p v-if="fieldErrors.support_phone" class="adm-error"><AlertCircle :size="14" class="mt-1 shrink-0" />{{ fieldErrors.support_phone }}</p>
              <p v-else class="adm-hint">
                در فوتر فروشگاه و بخش پشتیبانی به مشتریان نمایش داده می‌شود.
              </p>
            </div>
          </div>

          <div class="adm-divider my-6"></div>

          <div class="flex flex-wrap items-center gap-2.5">
            <button type="submit" class="adm-btn adm-btn-primary adm-btn-lg" :disabled="saving || !dirty">
              <LoaderCircle v-if="saving" :size="18" class="animate-spin" />
              <Save v-else :size="17" />
              {{ saving ? 'در حال ذخیره‌سازی…' : 'ذخیرهٔ تنظیمات' }}
            </button>
            <button type="button" class="adm-btn adm-btn-ghost adm-btn-lg" :disabled="saving || !dirty" @click="resetForm">
              <RotateCcw :size="16" />
              بازنشانی به مقادیر فعلی
            </button>
            <span v-if="dirty" class="ms-auto inline-flex items-center gap-1.5 rounded-full bg-saffron-100 px-3 py-1.5 text-[11px] font-bold text-[#8a5a00]">
              <span class="h-1.5 w-1.5 rounded-full bg-saffron-500"></span>
              تغییرات ذخیره‌نشده
            </span>
          </div>
        </section>

        <p class="flex items-start gap-2 rounded-[22px] border border-sky-200 bg-sky-50/70 p-4 text-[11.5px] leading-6 text-sky-900">
          <ShieldCheck :size="16" class="mt-0.5 shrink-0 text-sky-600" />
          تنظیمات از طریق فرم مدیریت سرور ذخیره می‌شود؛ پس از ذخیره، مقادیر جدید در محاسبهٔ سبد خرید و ثبت سفارش مشتریان لحاظ خواهند شد.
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
                  هزینهٔ ارسال
                </span>
                <span class="text-[12.5px] font-extrabold tabular-nums" :class="previewShipping === 0 ? 'text-leaf-300' : 'text-cream-50'">
                  {{ previewShipping === null ? '—' : previewShipping === 0 ? 'رایگان' : toman(previewShipping) }}
                </span>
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
              <span>تغییرات فقط پس از زدن دکمهٔ «ذخیرهٔ تنظیمات» اعمال می‌شوند.</span>
            </li>
            <li class="flex items-start gap-2">
              <span class="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-saffron-400"></span>
              <span>مقادیر عددی را بدون جداکننده یا با جداکنندهٔ هزارگان وارد کن؛ هر دو حالت پذیرفته می‌شود.</span>
            </li>
            <li class="flex items-start gap-2">
              <span class="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-leaf-500"></span>
              <span>در صورت بروز خطای اعتبارسنجی، پیام خطای هر فیلد زیر همان فیلد نمایش داده می‌شود.</span>
            </li>
          </ul>
        </section>
      </aside>
    </form>
  </div>
</template>
