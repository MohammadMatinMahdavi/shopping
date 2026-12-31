<script setup lang="ts">
import { computed, nextTick, reactive, ref, watch } from 'vue';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  CreditCard,
  LoaderCircle,
  LockKeyhole,
  LogIn,
  MapPin,
  Phone,
  ReceiptText,
  RotateCcw,
  ShieldCheck,
  User,
  UserPlus,
  X,
} from 'lucide-vue-next';
import ProductVisual from './ProductVisual.vue';
import { useShopStore } from '../stores/shop';
import { useEscape } from '../composables/useEscape';
import { ApiError } from '../api';
import { getImageSlug } from '../data/catalog';
import { getPackBackground } from '../data/packs';
import { faNumber, toman, toEnglishDigits } from '../lib/format';

const shop = useShopStore();
const ADDRESS_STORAGE_KEY = 'snack-shop:last-address:v1';

const form = reactive({ name: '', phone: '', address: '' });
const errors = reactive({ name: '', phone: '', address: '' });
const submitError = ref('');
const submitting = ref(false);

const nameInput = ref<HTMLInputElement | null>(null);
const phoneInput = ref<HTMLInputElement | null>(null);
const addressInput = ref<HTMLTextAreaElement | null>(null);

const canSubmit = computed(
  () =>
    shop.cartLines.length > 0 &&
    !!shop.quote &&
    !shop.quoteLoading &&
    !shop.quoteError &&
    !submitting.value,
);

const hasDiscount = computed(() => (shop.quote?.discount_total ?? shop.discountTotal) > 0);

useEscape(
  () => shop.checkoutOpen,
  () => {
    if (!submitting.value && !shop.authOpen) shop.closeCheckout();
  },
);

function prefillFromUser() {
  if (!shop.user) return;
  if (!form.name.trim()) form.name = shop.user.name;
  if (!form.phone.trim()) form.phone = shop.user.phone;
}

function restoreAddress() {
  try {
    const saved = localStorage.getItem(ADDRESS_STORAGE_KEY);
    if (saved && !form.address) form.address = saved;
  } catch {
    /* ignore */
  }
}

watch(
  () => shop.checkoutOpen,
  async (open) => {
    if (!open) return;
    form.name = '';
    form.phone = '';
    form.address = '';
    errors.name = '';
    errors.phone = '';
    errors.address = '';
    submitError.value = '';
    submitting.value = false;
    prefillFromUser();
    restoreAddress();
    await nextTick();
    if (!shop.user) {
      /* keep focus on the form until the customer chooses to sign in */
    }
    (form.name ? addressInput.value ?? phoneInput.value : nameInput.value)?.focus();
  },
);

watch(
  () => shop.user,
  (value) => {
    if (value && shop.checkoutOpen) {
      prefillFromUser();
      if (errors.name && !validateName(form.name)) errors.name = '';
      if (errors.phone && !validatePhone(form.phone)) errors.phone = '';
    }
  },
);

function validateName(value: string): string {
  const v = value.trim();
  if (!v) return 'نام و نام خانوادگی گیرنده را وارد کن.';
  if (v.length < 3) return 'نام باید حداقل ۳ حرف باشد.';
  if (v.length > 100) return 'نام می‌تواند حداکثر ۱۰۰ حرف باشد.';
  return '';
}

function validatePhone(value: string): string {
  const v = value.trim();
  if (!v) return 'شماره تماس را وارد کن.';
  if (!/^09\d{9}$/.test(v)) return 'شماره موبایل باید با ۰۹ شروع شود و ۱۱ رقم باشد.';
  return '';
}

function validateAddress(value: string): string {
  const v = value.trim();
  if (!v) return 'آدرس کامل پستی را وارد کن.';
  if (v.length < 10) return 'آدرس باید کامل‌تر باشد (حداقل ۱۰ حرف).';
  if (v.length > 500) return 'آدرس می‌تواند حداکثر ۵۰۰ حرف باشد.';
  return '';
}

function onNameBlur() {
  errors.name = validateName(form.name);
}
function onNameInput() {
  if (errors.name) errors.name = validateName(form.name);
}
function onPhoneBlur() {
  errors.phone = validatePhone(form.phone);
}
function onPhoneInput(event: Event) {
  const target = event.target as HTMLInputElement;
  const digits = toEnglishDigits(target.value).replace(/\D/g, '').slice(0, 11);
  form.phone = digits;
  target.value = digits;
  if (errors.phone) errors.phone = validatePhone(digits);
}
function onAddressBlur() {
  errors.address = validateAddress(form.address);
}
function onAddressInput() {
  if (errors.address) errors.address = validateAddress(form.address);
}

function backgroundFor(imageUrl: string | null) {
  return getPackBackground(getImageSlug(imageUrl));
}

async function onSubmit() {
  submitError.value = '';

  if (!shop.user) {
    shop.openAuth('login');
    return;
  }

  errors.name = validateName(form.name);
  errors.phone = validatePhone(form.phone);
  errors.address = validateAddress(form.address);

  if (errors.name) {
    nameInput.value?.focus();
    return;
  }
  if (errors.phone) {
    phoneInput.value?.focus();
    return;
  }
  if (errors.address) {
    addressInput.value?.focus();
    return;
  }
  if (!canSubmit.value) return;

  submitting.value = true;
  try {
    try {
      localStorage.setItem(ADDRESS_STORAGE_KEY, form.address.trim());
    } catch {
      /* ignore */
    }
    await shop.submitOrderAndPay({
      items: shop.cart.map((line) => ({ product_id: line.productId, flavor: line.flavor, quantity: line.quantity })),
      recipient_name: form.name.trim(),
      recipient_phone: form.phone.trim(),
      shipping_address: form.address.trim(),
    });
  } catch (error) {
    if (error instanceof ApiError) {
      if (error.status === 401) {
        submitError.value = 'برای ثبت سفارش باید وارد حساب کاربری شوی.';
        shop.openAuth('login');
        return;
      }
      const field = error.data.field;
      if (field === 'recipient_name') errors.name = error.message;
      else if (field === 'recipient_phone') errors.phone = error.message;
      else if (field === 'shipping_address') errors.address = error.message;
      else submitError.value = error.message;

      if (
        error.status === 409 &&
        typeof error.data.available_stock === 'number' &&
        typeof error.data.product_id === 'number'
      ) {
        shop.clampProductInCart(error.data.product_id, error.data.available_stock);
        shop.retryQuote();
        void shop.loadProducts(true);
      } else if (error.status === 400 && typeof error.data.min_order_amount === 'number') {
        shop.retryQuote();
      }
    } else {
      submitError.value = 'خطای غیرمنتظره رخ داد. لطفاً دوباره تلاش کن.';
    }
  } finally {
    submitting.value = false;
  }
}
</script>

<template>
  <Teleport to="body">
    <div
      v-if="shop.checkoutOpen"
      class="fixed inset-0 z-[80] flex items-end justify-center sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="تکمیل سفارش"
    >
      <div
        class="scrim absolute inset-0 animate-fade-in backdrop-blur-sm"
        @click="!submitting && shop.closeCheckout()"
      ></div>

      <div
        class="relative flex max-h-[95vh] w-full animate-sheet-up flex-col overflow-hidden rounded-t-[32px] bg-cream-50 shadow-lift sm:max-h-[92vh] sm:max-w-5xl sm:animate-scale-in sm:rounded-[36px]"
      >
        <!-- header -->
        <div class="flex items-center justify-between gap-3 border-b border-ink-900/[.06] bg-cream-50/95 px-5 py-4 backdrop-blur sm:px-8 sm:py-5">
          <div class="flex items-center gap-3">
            <span class="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-brand-50 text-brand-500">
              <ReceiptText :size="20" />
            </span>
            <div>
              <h2 class="text-base font-extrabold text-ink-900 sm:text-lg">تکمیل سفارش</h2>
              <p class="mt-0.5 hidden text-xs text-ink-500 sm:block">فقط یک قدم تا پرداخت امن و تحویل خوشمزه‌ها!</p>
            </div>
          </div>
          <button
            type="button"
            class="grid h-10 w-10 place-items-center rounded-full bg-cream-100 text-ink-700 shadow-card transition hover:rotate-90 hover:text-ink-900 disabled:opacity-50"
            aria-label="بستن فرم سفارش"
            :disabled="submitting"
            @click="shop.closeCheckout()"
          >
            <X :size="19" />
          </button>
        </div>

        <!-- body -->
        <div class="overflow-y-auto px-5 py-5 sm:px-8 sm:py-7">
          <!-- steps -->
          <div class="mb-6 flex items-center justify-center gap-1.5 text-[11px] sm:gap-3 sm:text-xs">
            <button
              type="button"
              class="inline-flex items-center gap-2 font-semibold text-ink-600 transition hover:text-ink-900"
              :disabled="submitting"
              @click="shop.openCart()"
            >
              <span class="grid h-6 w-6 place-items-center rounded-full bg-leaf-500 text-white">
                <Check :size="13" :stroke-width="3" />
              </span>
              سبد خرید
            </button>
            <span class="h-px w-5 bg-ink-900/15 sm:w-10"></span>
            <span class="inline-flex items-center gap-2 font-extrabold text-ink-900">
              <span class="grid h-6 w-6 place-items-center rounded-full bg-ink-900 text-cream-50">۲</span>
              اطلاعات گیرنده
            </span>
            <span class="h-px w-5 bg-ink-900/15 sm:w-10"></span>
            <span class="inline-flex items-center gap-2 font-medium text-ink-400">
              <span class="grid h-6 w-6 place-items-center rounded-full bg-cream-200 text-ink-500">۳</span>
              پرداخت آنلاین
            </span>
          </div>

          <div class="grid items-start gap-6 lg:grid-cols-[1.08fr_.92fr] lg:gap-8">
            <!-- ============================ form ============================ -->
            <form
              id="checkout-form"
              class="rounded-[28px] border border-ink-900/[.06] bg-cream-50 p-5 shadow-card ring-1 ring-ink-900/[.03] sm:p-7"
              novalidate
              @submit.prevent="onSubmit"
            >
              <div class="flex items-start gap-3">
                <span class="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-brand-50 text-brand-500">
                  <User :size="20" />
                </span>
                <div>
                  <h3 class="text-base font-extrabold text-ink-900 sm:text-lg">اطلاعات گیرنده</h3>
                  <p class="mt-1 text-xs leading-6 text-ink-500">
                    لطفاً اطلاعات را دقیق وارد کن تا سفارش بدون مشکل به دستت برسه.
                  </p>
                </div>
              </div>

              <!-- auth gate -->
              <div
                v-if="!shop.user"
                class="mt-5 overflow-hidden rounded-2xl border border-brand-200 bg-gradient-to-l from-brand-50 to-saffron-100/70 p-4"
              >
                <div class="flex items-start gap-3">
                  <span class="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-500 text-white shadow-glow">
                    <LockKeyhole :size="18" />
                  </span>
                  <div class="flex-1">
                    <p class="text-[13px] font-extrabold text-ink-900">برای ثبت سفارش وارد حسابت شو</p>
                    <p class="mt-1 text-[11.5px] leading-6 text-ink-500">
                      با حساب کاربری، سفارش‌هات رو پیگیری می‌کنی و پرداخت سریع‌تر انجام می‌شه. کمتر از ۳۰ ثانیه!
                    </p>
                    <div class="mt-3 flex flex-wrap gap-2">
                      <button
                        type="button"
                        class="inline-flex items-center gap-1.5 rounded-full bg-ink-900 px-4 py-2 text-xs font-bold text-cream-50 transition hover:bg-ink-800 active:scale-95"
                        @click="shop.openAuth('login')"
                      >
                        <LogIn :size="14" />
                        ورود به حساب
                      </button>
                      <button
                        type="button"
                        class="inline-flex items-center gap-1.5 rounded-full border border-ink-900/10 bg-cream-100 px-4 py-2 text-xs font-bold text-ink-800 transition hover:border-ink-900/25 active:scale-95"
                        @click="shop.openAuth('register')"
                      >
                        <UserPlus :size="14" />
                        ثبت‌نام سریع
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <!-- logged in chip -->
              <div
                v-else
                class="mt-5 flex items-center justify-between gap-3 rounded-2xl bg-leaf-100/70 px-3.5 py-2.5 text-xs text-leaf-700"
              >
                <span class="flex min-w-0 items-center gap-2 font-bold">
                  <span class="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-leaf-500 text-[11px] font-extrabold text-white">
                    {{ shop.user.name.trim().charAt(0) || 'ک' }}
                  </span>
                  <span class="truncate">سفارش برای {{ shop.user.name }}</span>
                </span>
                <span class="shrink-0 text-[11px] font-medium text-leaf-600/80" dir="ltr">{{ shop.user.phone }}</span>
              </div>

              <div
                v-if="submitError"
                class="mt-5 flex items-start gap-2.5 rounded-2xl bg-berry-100 p-3.5 text-xs leading-6 text-berry-600"
                role="alert"
              >
                <AlertCircle :size="17" class="mt-0.5 shrink-0" />
                <p class="font-bold">{{ submitError }}</p>
              </div>

              <div class="mt-6 space-y-5">
                <!-- name -->
                <div>
                  <label for="recipient-name" class="mb-2 block text-[13px] font-bold text-ink-800">
                    نام و نام خانوادگی گیرنده <span class="text-brand-500">*</span>
                  </label>
                  <div class="relative">
                    <User
                      :size="18"
                      class="pointer-events-none absolute start-4 top-1/2 -translate-y-1/2"
                      :class="errors.name ? 'text-berry-500' : 'text-ink-400'"
                    />
                    <input
                      id="recipient-name"
                      ref="nameInput"
                      v-model="form.name"
                      type="text"
                      name="name"
                      maxlength="100"
                      autocomplete="name"
                      placeholder="مثلاً سارا محمدی"
                      class="w-full rounded-2xl border bg-cream-50/60 py-3.5 pe-4 ps-11 text-sm text-ink-900 outline-none transition placeholder:text-ink-300 focus:bg-cream-50 focus:ring-4"
                      :class="
                        errors.name
                          ? 'border-berry-500 focus:border-berry-500 focus:ring-berry-100'
                          : 'border-ink-900/10 focus:border-brand-400 focus:ring-brand-100/70'
                      "
                      :aria-invalid="!!errors.name"
                      aria-describedby="recipient-name-error"
                      @blur="onNameBlur"
                      @input="onNameInput"
                    />
                  </div>
                  <p
                    v-if="errors.name"
                    id="recipient-name-error"
                    class="mt-2 flex items-center gap-1.5 text-xs font-medium text-berry-600"
                  >
                    <AlertCircle :size="14" />
                    {{ errors.name }}
                  </p>
                </div>

                <!-- phone -->
                <div>
                  <label for="recipient-phone" class="mb-2 block text-[13px] font-bold text-ink-800">
                    شمارهٔ تماس <span class="text-brand-500">*</span>
                  </label>
                  <div class="relative">
                    <Phone
                      :size="18"
                      class="pointer-events-none absolute start-4 top-1/2 -translate-y-1/2"
                      :class="errors.phone ? 'text-berry-500' : 'text-ink-400'"
                    />
                    <input
                      id="recipient-phone"
                      ref="phoneInput"
                      :value="form.phone"
                      type="tel"
                      name="phone"
                      inputmode="numeric"
                      maxlength="11"
                      autocomplete="tel"
                      dir="ltr"
                      placeholder="09123456789"
                      class="w-full rounded-2xl border bg-cream-50/60 py-3.5 pe-4 ps-11 text-right text-sm tracking-wide text-ink-900 outline-none transition placeholder:text-ink-300 focus:bg-cream-50 focus:ring-4"
                      :class="
                        errors.phone
                          ? 'border-berry-500 focus:border-berry-500 focus:ring-berry-100'
                          : 'border-ink-900/10 focus:border-brand-400 focus:ring-brand-100/70'
                      "
                      :aria-invalid="!!errors.phone"
                      aria-describedby="recipient-phone-error"
                      @input="onPhoneInput"
                      @blur="onPhoneBlur"
                    />
                  </div>
                  <p
                    v-if="errors.phone"
                    id="recipient-phone-error"
                    class="mt-2 flex items-center gap-1.5 text-xs font-medium text-berry-600"
                  >
                    <AlertCircle :size="14" />
                    {{ errors.phone }}
                  </p>
                  <p v-else class="mt-2 text-[11px] text-ink-400">شمارهٔ موبایل ۱۱ رقمی که با ۰۹ شروع می‌شود.</p>
                </div>

                <!-- address -->
                <div>
                  <label for="shipping-address" class="mb-2 block text-[13px] font-bold text-ink-800">
                    آدرس کامل پستی <span class="text-brand-500">*</span>
                  </label>
                  <div class="relative">
                    <MapPin
                      :size="18"
                      class="pointer-events-none absolute start-4 top-4"
                      :class="errors.address ? 'text-berry-500' : 'text-ink-400'"
                    />
                    <textarea
                      id="shipping-address"
                      ref="addressInput"
                      v-model="form.address"
                      name="address"
                      rows="3"
                      maxlength="500"
                      autocomplete="street-address"
                      placeholder="استان، شهر، خیابان، کوچه، پلاک، واحد…"
                      class="w-full resize-none rounded-2xl border bg-cream-50/60 py-3.5 pe-4 ps-11 text-sm leading-7 text-ink-900 outline-none transition placeholder:text-ink-300 focus:bg-cream-50 focus:ring-4"
                      :class="
                        errors.address
                          ? 'border-berry-500 focus:border-berry-500 focus:ring-berry-100'
                          : 'border-ink-900/10 focus:border-brand-400 focus:ring-brand-100/70'
                      "
                      :aria-invalid="!!errors.address"
                      aria-describedby="shipping-address-error"
                      @blur="onAddressBlur"
                      @input="onAddressInput"
                    ></textarea>
                  </div>
                  <div class="mt-2 flex items-start justify-between gap-3">
                    <p
                      v-if="errors.address"
                      id="shipping-address-error"
                      class="flex items-center gap-1.5 text-xs font-medium text-berry-600"
                    >
                      <AlertCircle :size="14" class="shrink-0" />
                      {{ errors.address }}
                    </p>
                    <p v-else class="text-[11px] leading-5 text-ink-400">هرچه دقیق‌تر، تحویل سریع‌تر!</p>
                    <span class="shrink-0 text-[11px] tabular-nums text-ink-400">
                      {{ faNumber(form.address.length) }} / {{ faNumber(500) }}
                    </span>
                  </div>
                </div>
              </div>

              <div class="mt-6 flex gap-3 rounded-2xl border border-leaf-200 bg-leaf-100/60 p-4 text-xs leading-6 text-leaf-700">
                <ShieldCheck :size="17" class="mt-0.5 shrink-0 text-leaf-600" />
                <p>
                  پرداخت به‌صورت <b>آنلاین و امن از طریق درگاه زرین‌پال</b> انجام می‌شود؛ بعد از ثبت سفارش مستقیماً به
                  صفحهٔ پرداخت منتقل می‌شوی و پس از پرداخت موفق، سفارش تو نهایی می‌شود.
                </p>
              </div>
            </form>

            <!-- =========================== summary =========================== -->
            <div>
              <div class="rounded-[28px] bg-ink-900 p-5 text-cream-50 shadow-lift sm:p-6">
                <div class="flex items-center justify-between gap-3">
                  <h3 class="flex items-center gap-2 text-base font-extrabold">
                    <ReceiptText :size="18" class="text-brand-300" />
                    سفارش شما
                  </h3>
                  <span class="rounded-full bg-white/10 px-3 py-1 text-[11px] font-bold text-cream-100/80">
                    {{ faNumber(shop.cartCount) }} کالا
                  </span>
                </div>

                <ul class="no-scrollbar mt-5 max-h-[230px] space-y-3 overflow-y-auto pe-1">
                  <li v-for="line in shop.cartLines" :key="line.key" class="flex items-center gap-3">
                    <span
                      class="relative grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-xl"
                      :style="{
                        background: `linear-gradient(140deg, ${backgroundFor(line.product.image_url).from}, ${backgroundFor(line.product.image_url).to})`,
                      }"
                    >
                      <ProductVisual
                        :image-url="line.product.image_url"
                        :name="line.product.name"
                        :weight="line.product.weight_grams"
                        class="w-[96%]"
                      />
                    </span>
                    <span class="min-w-0 flex-1">
                      <span class="block truncate text-[13px] font-bold">
                        {{ line.product.name }}
                        <span v-if="line.flavor" class="text-[11px] font-medium text-saffron-300">({{ line.flavor }})</span>
                      </span>
                      <span class="mt-0.5 block text-[11px] text-cream-100/55">
                        {{ faNumber(line.quantity) }} × {{ faNumber(line.unitPrice) }} تومان
                        <span v-if="line.product.discount_percent > 0" class="ms-1 text-saffron-300">
                          ({{ faNumber(line.product.discount_percent) }}٪ تخفیف)
                        </span>
                      </span>
                    </span>
                    <span class="shrink-0 text-[12.5px] font-extrabold">{{ faNumber(line.lineTotal) }}</span>
                  </li>
                </ul>

                <div class="my-5 border-t border-dashed border-white/15"></div>

                <dl class="space-y-2.5 text-[13px]">
                  <div class="flex items-center justify-between text-cream-100/70">
                    <dt>جمع کالاها</dt>
                    <dd class="font-bold text-cream-50">{{ toman(shop.quote?.subtotal ?? shop.subtotal) }}</dd>
                  </div>
                  <div v-if="hasDiscount" class="flex items-center justify-between text-saffron-300">
                    <dt>تخفیف محصولات</dt>
                    <dd class="font-bold">− {{ toman(shop.quote?.discount_total ?? shop.discountTotal) }}</dd>
                  </div>
                  <div class="flex items-center justify-between text-cream-100/70">
                    <dt class="flex items-center gap-2">
                      هزینهٔ بسته‌بندی
                      <span v-if="shop.quoteLoading" class="dot-loading" aria-label="در حال محاسبه">
                        <i></i><i></i><i></i>
                      </span>
                    </dt>
                    <dd class="font-bold text-cream-50">{{ toman(shop.packagingFee) }}</dd>
                  </div>
                  <div class="flex items-center justify-between text-cream-100/70">
                    <dt class="flex items-center gap-2">
                      هزینهٔ ارسال
                      <span class="rounded-full bg-leaf-500/25 px-2 py-0.5 text-[10px] font-extrabold text-leaf-200">رایگان</span>
                    </dt>
                    <dd class="font-bold text-leaf-200">۰ تومان</dd>
                  </div>
                  <div class="flex items-end justify-between border-t border-dashed border-white/15 pt-3">
                    <dt class="text-sm font-bold">مبلغ قابل پرداخت</dt>
                    <dd class="text-[22px] font-extrabold leading-none text-brand-400">{{ toman(shop.total) }}</dd>
                  </div>
                </dl>

                <button
                  type="button"
                  class="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 py-2.5 text-xs font-semibold text-cream-100/85 transition hover:bg-white/10 disabled:opacity-50"
                  :disabled="submitting"
                  @click="shop.openCart()"
                >
                  <RotateCcw :size="14" />
                  ویرایش سبد خرید
                </button>
              </div>

              <div
                v-if="shop.quoteError"
                class="mt-4 flex items-start gap-2.5 rounded-2xl bg-berry-100 p-3.5 text-xs leading-6 text-berry-600"
                role="alert"
              >
                <AlertCircle :size="17" class="mt-0.5 shrink-0" />
                <div class="flex-1">
                  <p class="font-bold">{{ shop.quoteError }}</p>
                  <button
                    type="button"
                    class="mt-1 font-bold underline underline-offset-4 hover:text-berry-500"
                    @click="shop.retryQuote()"
                  >
                    تلاش دوباره
                  </button>
                </div>
              </div>

              <button
                type="submit"
                form="checkout-form"
                :disabled="!canSubmit"
                class="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-brand-500 py-4 text-base font-extrabold text-white shadow-glow transition hover:bg-brand-600 active:scale-[.98] disabled:bg-ink-300 disabled:shadow-none"
              >
                <LoaderCircle v-if="submitting" :size="19" class="animate-spin" />
                <LockKeyhole v-else-if="!shop.user" :size="18" />
                <template v-if="submitting">در حال ثبت سفارش…</template>
                <template v-else-if="!shop.user">ورود و ادامهٔ خرید</template>
                <template v-else>
                  ثبت سفارش و پرداخت آنلاین
                  <ArrowLeft :size="18" />
                </template>
              </button>

              <div class="mt-4 flex items-center gap-3 rounded-2xl border border-saffron-300/70 bg-gradient-to-l from-saffron-100/80 via-cream-50 to-brand-50 p-3.5">
                <span class="relative grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-cream-100 text-brand-500 shadow-card">
                  <CreditCard :size="20" />
                  <span class="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-leaf-500 ring-2 ring-white"></span>
                </span>
                <p class="text-[11.5px] leading-6 text-ink-600">
                  <b class="block text-[12.5px] font-extrabold text-ink-900">اتصال به درگاه پرداخت در این مرحله انجام می‌شود</b>
                  بعد از ثبت سفارش، برای پرداخت مبلغ
                  <b class="font-extrabold text-brand-600">{{ toman(shop.total) }}</b>
                  به‌صورت امن به درگاه زرین‌پال منتقل می‌شوی.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>
