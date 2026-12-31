<script setup lang="ts">
import { computed, nextTick, reactive, ref, watch } from 'vue';
import {
  AlertCircle,
  ArrowLeft,
  BadgeCheck,
  Eye,
  EyeOff,
  LoaderCircle,
  Lock,
  Phone,
  ShieldCheck,
  Sparkles,
  Truck,
  User,
  UserPlus,
  X,
} from 'lucide-vue-next';
import BrandLogo from './BrandLogo.vue';
import ProductVisual from './ProductVisual.vue';
import { useShopStore } from '../stores/shop';
import { useEscape } from '../composables/useEscape';
import { ApiError } from '../api';
import { getImageSlug } from '../data/catalog';
import { toEnglishDigits } from '../lib/format';

const shop = useShopStore();

// Decorative products on the brand panel come from the live catalog (database media).
const chipsProduct = computed(
  () => shop.products.find((p) => getImageSlug(p.image_url) === 'traditional-chips') ?? shop.products[0] ?? null,
);
const chocProduct = computed(
  () => shop.products.find((p) => getImageSlug(p.image_url) === 'choco-stick') ?? shop.products[1] ?? null,
);

const form = reactive({ name: '', phone: '', password: '' });
const errors = reactive({ name: '', phone: '', password: '' });
const generalError = ref('');
const busy = ref(false);
const showPassword = ref(false);
const nameInput = ref<HTMLInputElement | null>(null);
const phoneInput = ref<HTMLInputElement | null>(null);
const passwordInput = ref<HTMLInputElement | null>(null);

const isRegister = computed(() => shop.authMode === 'register');
const isDev = import.meta.env.DEV;

const perks = [
  { icon: Truck, title: 'پیگیری آسان سفارش‌ها', text: 'همهٔ سفارش‌هات یک‌جا در حساب کاربری' },
  { icon: ShieldCheck, title: 'پرداخت امن زرین‌پال', text: 'تراکنش‌ها روی درگاه رسمی و مطمئن' },
  { icon: Sparkles, title: 'تخفیف‌های ویژه', text: 'دسترسی به پیشنهادهای داغ پخش پرویز نیا' },
];

useEscape(
  () => shop.authOpen,
  () => {
    if (!busy.value) shop.closeAuth();
  },
);

function resetForm() {
  form.name = '';
  form.phone = '';
  form.password = '';
  errors.name = '';
  errors.phone = '';
  errors.password = '';
  generalError.value = '';
  showPassword.value = false;
  busy.value = false;
}

watch(
  () => shop.authOpen,
  async (open) => {
    if (!open) return;
    resetForm();
    await nextTick();
    (isRegister.value ? nameInput.value : phoneInput.value)?.focus();
  },
);

watch(
  () => shop.authMode,
  async () => {
    errors.name = '';
    errors.phone = '';
    errors.password = '';
    generalError.value = '';
    await nextTick();
    (isRegister.value ? nameInput.value : phoneInput.value)?.focus();
  },
);

function setMode(mode: 'login' | 'register') {
  if (busy.value || shop.authMode === mode) return;
  shop.authMode = mode;
}

function validateName(): string {
  const v = form.name.trim();
  if (!v) return 'نام و نام خانوادگی را وارد کن.';
  if (v.length < 3) return 'نام باید حداقل ۳ حرف باشد.';
  if (v.length > 100) return 'نام می‌تواند حداکثر ۱۰۰ حرف باشد.';
  return '';
}

function validatePhone(): string {
  if (!form.phone) return 'شماره موبایل را وارد کن.';
  if (!/^09\d{9}$/.test(form.phone)) return 'شماره موبایل باید با ۰۹ شروع شود و ۱۱ رقم باشد.';
  return '';
}

function validatePassword(): string {
  if (!form.password) return 'رمز عبور را وارد کن.';
  if (isRegister.value && form.password.length < 8) return 'رمز عبور باید حداقل ۸ کاراکتر باشد.';
  if (form.password.length > 128) return 'رمز عبور بیش از حد طولانی است.';
  return '';
}

function onPhoneInput(event: Event) {
  const target = event.target as HTMLInputElement;
  const digits = toEnglishDigits(target.value).replace(/\D/g, '').slice(0, 11);
  form.phone = digits;
  target.value = digits;
  if (errors.phone) errors.phone = validatePhone();
}

async function onSubmit() {
  generalError.value = '';
  errors.name = isRegister.value ? validateName() : '';
  errors.phone = validatePhone();
  errors.password = validatePassword();

  if (errors.name) {
    nameInput.value?.focus();
    return;
  }
  if (errors.phone) {
    phoneInput.value?.focus();
    return;
  }
  if (errors.password) {
    passwordInput.value?.focus();
    return;
  }
  if (busy.value) return;

  busy.value = true;
  try {
    if (isRegister.value) {
      await shop.register({ name: form.name.trim(), phone: form.phone, password: form.password });
    } else {
      await shop.login({ phone: form.phone, password: form.password });
    }
  } catch (error) {
    if (error instanceof ApiError) {
      const field = error.data.field;
      if (field === 'name') errors.name = error.message;
      else if (field === 'phone') errors.phone = error.message;
      else if (field === 'password') errors.password = error.message;
      else generalError.value = error.message;
    } else {
      generalError.value = 'خطایی غیرمنتظره رخ داد. لطفاً دوباره تلاش کن.';
    }
  } finally {
    busy.value = false;
  }
}
</script>

<template>
  <Teleport to="body">
    <div
      v-if="shop.authOpen"
      class="fixed inset-0 z-[95] flex items-end justify-center sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      :aria-label="isRegister ? 'ثبت‌نام در پخش پرویز نیا' : 'ورود به پخش پرویز نیا'"
    >
      <div class="scrim absolute inset-0 animate-fade-in backdrop-blur-sm" @click="!busy && shop.closeAuth()"></div>

      <div
        class="relative flex max-h-[95vh] w-full animate-sheet-up flex-col overflow-hidden rounded-t-[34px] bg-cream-50 shadow-lift sm:max-h-[92vh] sm:max-w-4xl sm:animate-scale-in sm:rounded-[38px]"
      >
        <button
          type="button"
          class="absolute left-4 top-4 z-20 grid h-10 w-10 place-items-center rounded-full bg-cream-50/90 text-ink-900 shadow-card backdrop-blur transition hover:rotate-90 hover:bg-cream-100 disabled:opacity-50"
          aria-label="بستن پنجرهٔ حساب کاربری"
          :disabled="busy"
          @click="shop.closeAuth()"
        >
          <X :size="19" />
        </button>

        <div class="grid flex-1 overflow-y-auto md:grid-cols-[.92fr_1.08fr] md:overflow-visible">
          <!-- decorative brand panel -->
          <aside class="relative hidden flex-col justify-between overflow-hidden bg-ink-900 p-8 text-cream-50 md:flex">
            <div class="pointer-events-none absolute inset-0 bg-dots-light opacity-40" aria-hidden="true"></div>
            <div class="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-brand-500/35 blur-3xl" aria-hidden="true"></div>
            <div class="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-saffron-400/25 blur-3xl" aria-hidden="true"></div>

            <div class="relative">
              <BrandLogo tone="light" :size="42" />
              <h3 class="mt-8 font-display text-[34px] leading-[1.35] text-cream-50">
                خوشمزه‌ها
                <br />
                منتظر <span class="text-saffron-300">تو</span> هستن!
              </h3>
              <p class="mt-3 max-w-[250px] text-[12.5px] leading-7 text-cream-100/60">
                با ساختن حساب کاربری، خریدت سریع‌تر، امن‌تر و قابل پیگیری می‌شه.
              </p>
            </div>

            <div class="relative -mx-2 my-6 h-44" aria-hidden="true">
              <div class="absolute left-1/2 top-1/2 h-40 w-40 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/10 bg-white/[.04]"></div>
              <ProductVisual
                :image-url="chipsProduct?.image_url"
                :name="chipsProduct?.name ?? 'چیپس سنتی'"
                :weight="chipsProduct?.weight_grams ?? 5000"
                slug="traditional-chips"
                class="absolute left-[8%] top-4 w-32 -rotate-6 animate-float-soft drop-shadow-[0_22px_18px_rgba(0,0,0,.35)]"
                style="--rot: -6deg"
              />
              <ProductVisual
                :image-url="chocProduct?.image_url"
                :name="chocProduct?.name ?? 'شوکو استیک'"
                :weight="chocProduct?.weight_grams ?? 5000"
                slug="choco-stick"
                class="absolute right-[6%] top-8 w-32 rotate-6 animate-float-soft drop-shadow-[0_22px_18px_rgba(0,0,0,.35)]"
                style="--rot: 6deg; animation-delay: -2.4s"
              />
            </div>

            <ul class="relative space-y-3.5">
              <li v-for="perk in perks" :key="perk.title" class="flex items-center gap-3">
                <span class="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white/10 text-saffron-300">
                  <component :is="perk.icon" :size="17" />
                </span>
                <span class="flex flex-col leading-tight">
                  <span class="text-[12.5px] font-bold text-cream-50">{{ perk.title }}</span>
                  <span class="mt-0.5 text-[10.5px] text-cream-100/55">{{ perk.text }}</span>
                </span>
              </li>
            </ul>
          </aside>

          <!-- form panel -->
          <section class="bg-cream-50 p-6 pt-12 sm:p-9 sm:pt-12">
            <span class="inline-flex items-center gap-2 rounded-full bg-brand-50 px-3.5 py-1.5 text-[11px] font-bold text-brand-600">
              <span class="h-1.5 w-1.5 rounded-full bg-brand-500"></span>
              حساب کاربری پخش پرویز نیا
            </span>
            <h2 class="mt-3 text-[22px] font-extrabold text-ink-900 sm:text-2xl">
              {{ isRegister ? 'ساخت حساب جدید' : 'ورود به حساب' }}
            </h2>
            <p class="mt-1.5 text-xs leading-6 text-ink-500">
              {{
                isRegister
                  ? 'چند ثانیه وقت بذار و حسابت رو بساز تا خریدت شروع بشه.'
                  : 'شماره و رمزت رو وارد کن تا به حسابت برگردی.'
              }}
            </p>

            <!-- tabs -->
            <div class="mt-6 grid grid-cols-2 gap-1 rounded-2xl bg-cream-200/80 p-1" role="tablist" aria-label="ورود یا ثبت‌نام">
              <button
                type="button"
                role="tab"
                :aria-selected="!isRegister"
                class="rounded-xl py-2.5 text-[13px] font-bold transition"
                :class="!isRegister ? 'bg-cream-50 text-ink-900 shadow-card' : 'text-ink-500 hover:text-ink-800'"
                @click="setMode('login')"
              >
                ورود
              </button>
              <button
                type="button"
                role="tab"
                :aria-selected="isRegister"
                class="rounded-xl py-2.5 text-[13px] font-bold transition"
                :class="isRegister ? 'bg-cream-50 text-ink-900 shadow-card' : 'text-ink-500 hover:text-ink-800'"
                @click="setMode('register')"
              >
                ثبت‌نام
              </button>
            </div>

            <form class="mt-6 space-y-4" novalidate @submit.prevent="onSubmit">
              <div
                v-if="generalError"
                class="flex items-start gap-2.5 rounded-2xl bg-berry-100 p-3.5 text-xs leading-6 text-berry-600"
                role="alert"
              >
                <AlertCircle :size="17" class="mt-0.5 shrink-0" />
                <p class="font-bold">{{ generalError }}</p>
              </div>

              <!-- name (register) -->
              <div v-if="isRegister">
                <label for="auth-name" class="mb-2 block text-[12.5px] font-bold text-ink-800">
                  نام و نام خانوادگی <span class="text-brand-500">*</span>
                </label>
                <div class="relative">
                  <User
                    :size="17"
                    class="pointer-events-none absolute start-4 top-1/2 -translate-y-1/2"
                    :class="errors.name ? 'text-berry-500' : 'text-ink-400'"
                  />
                  <input
                    id="auth-name"
                    ref="nameInput"
                    v-model="form.name"
                    type="text"
                    name="name"
                    maxlength="100"
                    autocomplete="name"
                    placeholder="مثلاً سارا محمدی"
                    class="w-full rounded-2xl border bg-cream-50 py-3.5 pe-4 ps-11 text-sm text-ink-900 outline-none transition placeholder:text-ink-300 focus:ring-4"
                    :class="
                      errors.name
                        ? 'border-berry-500 focus:border-berry-500 focus:ring-berry-100'
                        : 'border-ink-900/10 focus:border-brand-400 focus:ring-brand-100/70'
                    "
                    :aria-invalid="!!errors.name"
                    @input="errors.name && (errors.name = validateName())"
                  />
                </div>
                <p v-if="errors.name" class="mt-2 flex items-center gap-1.5 text-xs font-medium text-berry-600">
                  <AlertCircle :size="14" />
                  {{ errors.name }}
                </p>
              </div>

              <!-- phone -->
              <div>
                <label for="auth-phone" class="mb-2 block text-[12.5px] font-bold text-ink-800">
                  شماره موبایل <span class="text-brand-500">*</span>
                </label>
                <div class="relative">
                  <Phone
                    :size="17"
                    class="pointer-events-none absolute start-4 top-1/2 -translate-y-1/2"
                    :class="errors.phone ? 'text-berry-500' : 'text-ink-400'"
                  />
                  <input
                    id="auth-phone"
                    ref="phoneInput"
                    :value="form.phone"
                    type="tel"
                    name="phone"
                    inputmode="numeric"
                    maxlength="11"
                    autocomplete="tel"
                    dir="ltr"
                    placeholder="09123456789"
                    class="w-full rounded-2xl border bg-cream-50 py-3.5 pe-4 ps-11 text-right text-sm tracking-wide text-ink-900 outline-none transition placeholder:text-ink-300 focus:ring-4"
                    :class="
                      errors.phone
                        ? 'border-berry-500 focus:border-berry-500 focus:ring-berry-100'
                        : 'border-ink-900/10 focus:border-brand-400 focus:ring-brand-100/70'
                    "
                    :aria-invalid="!!errors.phone"
                    @input="onPhoneInput"
                    @blur="form.phone && (errors.phone = validatePhone())"
                  />
                </div>
                <p v-if="errors.phone" class="mt-2 flex items-center gap-1.5 text-xs font-medium text-berry-600">
                  <AlertCircle :size="14" />
                  {{ errors.phone }}
                </p>
              </div>

              <!-- password -->
              <div>
                <div class="mb-2 flex items-center justify-between">
                  <label for="auth-password" class="block text-[12.5px] font-bold text-ink-800">
                    رمز عبور <span class="text-brand-500">*</span>
                  </label>
                  <span v-if="isRegister" class="text-[10.5px] text-ink-400">حداقل ۸ کاراکتر</span>
                </div>
                <div class="relative">
                  <Lock
                    :size="17"
                    class="pointer-events-none absolute start-4 top-1/2 -translate-y-1/2"
                    :class="errors.password ? 'text-berry-500' : 'text-ink-400'"
                  />
                  <input
                    id="auth-password"
                    ref="passwordInput"
                    v-model="form.password"
                    :type="showPassword ? 'text' : 'password'"
                    name="password"
                    :autocomplete="isRegister ? 'new-password' : 'current-password'"
                    maxlength="128"
                    placeholder="••••••••"
                    dir="ltr"
                    class="w-full rounded-2xl border bg-cream-50 py-3.5 pe-12 ps-11 text-left text-sm tracking-wide text-ink-900 outline-none transition placeholder:text-ink-300 focus:ring-4"
                    :class="
                      errors.password
                        ? 'border-berry-500 focus:border-berry-500 focus:ring-berry-100'
                        : 'border-ink-900/10 focus:border-brand-400 focus:ring-brand-100/70'
                    "
                    :aria-invalid="!!errors.password"
                    @input="errors.password && (errors.password = validatePassword())"
                  />
                  <button
                    type="button"
                    class="absolute end-3 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full text-ink-400 transition hover:bg-cream-100 hover:text-ink-800"
                    :aria-label="showPassword ? 'پنهان کردن رمز عبور' : 'نمایش رمز عبور'"
                    @click="showPassword = !showPassword"
                  >
                    <EyeOff v-if="showPassword" :size="17" />
                    <Eye v-else :size="17" />
                  </button>
                </div>
                <p v-if="errors.password" class="mt-2 flex items-center gap-1.5 text-xs font-medium text-berry-600">
                  <AlertCircle :size="14" />
                  {{ errors.password }}
                </p>
              </div>

              <button
                type="submit"
                :disabled="busy"
                class="group mt-2 flex w-full items-center justify-center gap-2 rounded-2xl bg-brand-500 py-4 text-[15px] font-extrabold text-white shadow-glow transition hover:bg-brand-600 active:scale-[.98] disabled:bg-ink-300 disabled:shadow-none"
              >
                <LoaderCircle v-if="busy" :size="19" class="animate-spin" />
                <UserPlus v-else-if="isRegister" :size="18" />
                <template v-if="busy">{{ isRegister ? 'در حال ساخت حساب…' : 'در حال ورود…' }}</template>
                <template v-else>
                  {{ isRegister ? 'ساخت حساب و ادامه' : 'ورود به حساب' }}
                  <ArrowLeft :size="18" class="transition-transform group-hover:-translate-x-1" />
                </template>
              </button>
            </form>

            <p class="mt-4 text-center text-xs text-ink-500">
              {{ isRegister ? 'قبلاً حساب داری؟' : 'هنوز حساب نساختی؟' }}
              <button
                type="button"
                class="font-extrabold text-brand-600 underline-offset-4 hover:underline"
                @click="setMode(isRegister ? 'login' : 'register')"
              >
                {{ isRegister ? 'وارد شو' : 'ثبت‌نام کن' }}
              </button>
            </p>

            <div
              v-if="isDev && !isRegister"
              class="mt-5 flex items-start gap-2.5 rounded-2xl border border-dashed border-ink-900/15 bg-cream-100/70 p-3.5 text-xs leading-6 text-ink-500"
            >
              <BadgeCheck :size="15" class="mt-0.5 shrink-0 text-leaf-500" />
              <p>
                حساب آزمایشی برای تست سریع:
                <button
                  type="button"
                  class="font-bold text-ink-800 underline decoration-dotted underline-offset-4"
                  @click="
                    () => {
                      form.phone = '09123456789';
                      form.password = 'password123';
                    }
                  "
                >
                  ۰۹۱۲۳۴۵۶۷۸۹ / password123
                </button>
                <span class="block text-[10.5px] text-ink-400">
                  (روی این متن بزن تا فیلدها خودکار پر بشن)
                </span>
              </p>
            </div>
          </section>
        </div>
      </div>
    </div>
  </Teleport>
</template>
