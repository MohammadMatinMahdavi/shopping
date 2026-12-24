<script setup lang="ts">
import { nextTick, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import {
  AlertCircle,
  ArrowLeft,
  BarChart3,
  CheckCircle2,
  Cookie,
  Eye,
  EyeOff,
  KeyRound,
  LoaderCircle,
  LockKeyhole,
  PackageCheck,
  ShieldCheck,
  Sparkles,
  Store,
  TrendingUp,
  User,
} from 'lucide-vue-next';
import { useAdminStore } from '../../stores/admin';
import { AdminError } from '../../lib/adminApi';

const route = useRoute();
const router = useRouter();
const store = useAdminStore();

const password = ref('');
const showPassword = ref(false);
const error = ref('');
const shaking = ref(false);
const passwordInput = ref<HTMLInputElement | null>(null);

const features = [
  {
    icon: BarChart3,
    title: 'داشبورد زنده و نمودار فروش',
    text: 'درآمد، سفارش‌ها و وضعیت پرداخت‌ها را لحظه‌ای ببین.',
    tone: 'bg-brand-500/20 text-brand-200',
  },
  {
    icon: PackageCheck,
    title: 'مدیریت کامل محصولات و سفارش‌ها',
    text: 'افزودن محصول، آپلود تصویر و ثبت ارسال با کد رهگیری.',
    tone: 'bg-saffron-400/20 text-saffron-200',
  },
  {
    icon: ShieldCheck,
    title: 'پرداخت‌های امن زرین‌پال',
    text: 'پیگیری تراکنش‌ها و پرداخت‌های نیازمند بررسی.',
    tone: 'bg-leaf-500/25 text-leaf-200',
  },
];

onMounted(async () => {
  if (store.authed) {
    await router.replace('/panel');
    return;
  }
  await nextTick();
  passwordInput.value?.focus();
});

function triggerShake() {
  shaking.value = false;
  window.requestAnimationFrame(() => {
    shaking.value = true;
    window.setTimeout(() => {
      shaking.value = false;
    }, 520);
  });
}

async function submit() {
  if (store.loginBusy) return;
  error.value = '';
  if (!password.value.trim()) {
    error.value = 'رمز عبور مدیریت را وارد کن.';
    triggerShake();
    passwordInput.value?.focus();
    return;
  }
  try {
    await store.login(password.value);
    store.notify({
      title: 'خوش آمدی، مدیر!',
      description: 'با موفقیت وارد پنل مدیریت اسنک‌شاپ شدی.',
      variant: 'success',
    });
    const redirect =
      typeof route.query.redirect === 'string' && route.query.redirect.startsWith('/panel')
        ? route.query.redirect
        : '/panel';
    await router.replace(redirect);
  } catch (err) {
    if (err instanceof AdminError && err.kind === 'auth') {
      error.value = 'رمز عبور اشتباه است. دوباره بررسی کن.';
    } else if (err instanceof AdminError) {
      error.value = err.message;
    } else {
      error.value = 'ورود ناموفق بود. دوباره تلاش کن.';
    }
    password.value = '';
    triggerShake();
    await nextTick();
    passwordInput.value?.focus();
  }
}
</script>

<template>
  <div class="adm-root adm-bg min-h-screen lg:grid lg:grid-cols-[1.06fr_.94fr]">
    <!-- ============================= visual panel ============================= -->
    <section class="adm-login-visual relative hidden min-h-screen flex-col justify-between overflow-hidden p-10 lg:flex xl:p-14">
      <!-- ambient effects -->
      <div class="pointer-events-none absolute inset-0" aria-hidden="true">
        <div class="adm-grid-lines absolute inset-0"></div>
        <div class="adm-grain absolute inset-0"></div>
        <div class="adm-blob absolute -right-24 -top-28 h-[420px] w-[420px] rounded-full bg-brand-500/35 blur-[100px]"></div>
        <div class="adm-blob absolute -bottom-32 -left-24 h-[460px] w-[460px] rounded-full bg-saffron-400/20 blur-[110px]" style="animation-delay: -8s"></div>
        <div class="adm-blob absolute left-1/2 top-1/2 h-[300px] w-[300px] rounded-full bg-berry-500/20 blur-[100px]" style="animation-delay: -14s"></div>
        <Sparkles class="absolute left-[12%] top-[18%] h-6 w-6 text-saffron-300/80" />
        <Sparkles class="absolute bottom-[22%] right-[14%] h-8 w-8 text-brand-300/80" />
        <span class="absolute right-[28%] top-[24%] h-2.5 w-2.5 rotate-45 rounded-[2px] bg-saffron-300"></span>
        <span class="absolute bottom-[30%] left-[24%] h-2 w-2 rotate-45 rounded-full bg-brand-300"></span>
      </div>

      <!-- brand -->
      <div class="relative z-10 flex items-center gap-3.5">
        <span class="relative grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-brand-400 via-brand-500 to-brand-700 text-white shadow-[0_18px_36px_-12px_rgba(242,91,42,.9)]">
          <Cookie :size="30" :stroke-width="2.2" />
          <span class="absolute -left-1 -top-1 grid h-5 w-5 place-items-center rounded-full bg-saffron-400 text-ink-900">
            <Sparkles :size="11" />
          </span>
        </span>
        <div class="leading-tight">
          <p class="font-display text-2xl text-cream-50">اسنک‌شاپ</p>
          <p class="mt-0.5 text-[11.5px] font-semibold text-cream-100/55">پنل مدیریت فروشگاه</p>
        </div>
        <span class="ms-auto inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[.06] px-3.5 py-1.5 text-[11px] font-bold text-cream-100/80 backdrop-blur">
          <span class="relative flex h-2 w-2">
            <span class="adm-ping text-leaf-400"></span>
            <span class="relative inline-block h-2 w-2 rounded-full bg-leaf-400"></span>
          </span>
          نسخهٔ ۲.۰
        </span>
      </div>

      <!-- headline & features -->
      <div class="relative z-10 max-w-xl">
        <span class="inline-flex items-center gap-2 rounded-full bg-white/[.08] px-3.5 py-1.5 text-[11.5px] font-bold text-saffron-200 backdrop-blur">
          <Sparkles :size="13" />
          تجربهٔ مدیریتی سریع‌تر، دقیق‌تر و چشم‌نوازتر
        </span>
        <h1 class="mt-5 font-display text-[42px] leading-[1.35] text-cream-50 xl:text-[52px]">
          مدیریت فروشگاه؛
          <br />
          <span class="text-transparent" style="-webkit-text-stroke: 1.5px rgb(245 176 26 / 0.9); color: transparent">در یک نگاه حرفه‌ای</span>
        </h1>
        <p class="mt-4 max-w-md text-[13.5px] leading-8 text-cream-100/60">
          محصولات، سفارش‌ها، پرداخت‌ها و کاربران فروشگاه را از یک داشبورد یکپارچه و فارسی مدیریت کن؛ بدون پیچیدگی، با ظاهری که لذت بخش است.
        </p>

        <ul class="mt-8 space-y-3">
          <li
            v-for="(feature, index) in features"
            :key="feature.title"
            class="adm-rise flex items-center gap-3.5 rounded-[22px] border border-white/[.08] bg-white/[.055] p-3.5 backdrop-blur-md transition duration-300 hover:border-white/20 hover:bg-white/[.09]"
            :style="{ animationDelay: `${0.12 + index * 0.09}s` }"
          >
            <span class="grid h-11 w-11 shrink-0 place-items-center rounded-2xl" :class="feature.tone">
              <component :is="feature.icon" :size="20" />
            </span>
            <span class="min-w-0">
              <span class="block text-[13px] font-extrabold text-cream-50">{{ feature.title }}</span>
              <span class="mt-0.5 block text-[11.5px] leading-6 text-cream-100/55">{{ feature.text }}</span>
            </span>
          </li>
        </ul>
      </div>

      <!-- floating glass previews -->
      <div class="pointer-events-none absolute inset-0 hidden xl:block" aria-hidden="true">
        <div
          class="adm-float absolute left-[6%] top-[20%] w-[178px] rounded-[22px] border border-white/15 bg-white/[.09] p-3.5 shadow-[0_30px_60px_-25px_rgba(0,0,0,.6)] backdrop-blur-xl"
          style="--rot: -5deg; animation-delay: -2s"
        >
          <div class="flex items-center gap-2">
            <span class="grid h-8 w-8 place-items-center rounded-xl bg-leaf-500/25 text-leaf-200"><TrendingUp :size="15" /></span>
            <span class="text-[10.5px] font-semibold text-cream-100/60">فروش امروز</span>
          </div>
          <p class="mt-2.5 text-lg font-extrabold tabular-nums text-cream-50">۲٬۴۵۰٬۰۰۰</p>
          <p class="text-[10px] text-cream-100/45">تومان • <span class="font-bold text-leaf-300">۱۸٪ رشد</span></p>
          <svg viewBox="0 0 120 30" class="mt-2 h-6 w-full" fill="none">
            <path d="M2 24 C 16 22, 22 12, 36 16 S 58 4, 72 10 S 98 2, 118 6" stroke="#ffc83d" stroke-width="2.5" stroke-linecap="round" />
          </svg>
        </div>

        <div
          class="adm-float absolute bottom-[19%] left-[10%] flex w-[190px] items-center gap-2.5 rounded-[20px] border border-white/15 bg-white/[.09] p-3 shadow-[0_30px_60px_-25px_rgba(0,0,0,.6)] backdrop-blur-xl"
          style="--rot: 4deg; animation-delay: -5s"
        >
          <span class="grid h-9 w-9 place-items-center rounded-xl bg-brand-500/30 text-brand-100"><PackageCheck :size="17" /></span>
          <div class="leading-tight">
            <p class="text-[11.5px] font-extrabold text-cream-50">سفارش #۱۰۴۸ ارسال شد</p>
            <p class="mt-0.5 text-[10px] text-cream-100/50">کد رهگیری ثبت شد</p>
          </div>
          <CheckCircle2 :size="17" class="ms-auto shrink-0 text-leaf-300" />
        </div>
      </div>

      <p class="relative z-10 flex items-center gap-2 text-[11px] text-cream-100/40">
        <ShieldCheck :size="14" class="text-leaf-300/80" />
        اتصال امن با Basic Auth و محافظت CSRF • داده‌های محلی روی همین دستگاه
      </p>
    </section>

    <!-- ============================== login form ============================== -->
    <section class="relative flex min-h-screen items-center justify-center overflow-hidden px-5 py-10 sm:px-10">
      <div class="pointer-events-none absolute inset-0 lg:hidden" aria-hidden="true">
        <div class="adm-blob absolute -right-24 -top-24 h-72 w-72 rounded-full bg-brand-200/60 blur-[90px]"></div>
        <div class="adm-blob absolute -bottom-24 -left-20 h-72 w-72 rounded-full bg-saffron-200/60 blur-[90px]" style="animation-delay: -7s"></div>
      </div>

      <div class="relative z-10 w-full max-w-[430px]">
        <!-- mobile brand -->
        <div class="mb-8 flex items-center justify-center gap-3 lg:hidden">
          <span class="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-brand-400 via-brand-500 to-brand-700 text-white shadow-glow">
            <Cookie :size="25" />
          </span>
          <div class="leading-tight">
            <p class="font-display text-xl text-ink-900">اسنک‌شاپ</p>
            <p class="text-[11px] font-semibold text-ink-500">پنل مدیریت فروشگاه</p>
          </div>
        </div>

        <div class="adm-card relative overflow-hidden p-7 sm:p-9" :class="shaking ? 'adm-shake' : ''">
          <div class="pointer-events-none absolute -left-16 -top-20 h-48 w-48 rounded-full bg-brand-100/70 blur-3xl" aria-hidden="true"></div>
          <div class="pointer-events-none absolute -bottom-20 -right-16 h-48 w-48 rounded-full bg-saffron-200/60 blur-3xl" aria-hidden="true"></div>

          <div class="relative">
            <div class="flex items-start justify-between gap-3">
              <span class="grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-ink-800 to-ink-950 text-saffron-300 shadow-lift">
                <LockKeyhole :size="25" />
              </span>
              <span class="inline-flex items-center gap-1.5 rounded-full bg-leaf-100/80 px-3 py-1.5 text-[10.5px] font-extrabold text-leaf-700">
                <ShieldCheck :size="12" />
                ورود امن
              </span>
            </div>

            <h2 class="mt-5 text-[26px] font-extrabold leading-snug text-ink-900">ورود به پنل مدیریت</h2>
            <p class="mt-2 text-[13px] leading-7 text-ink-500">
              برای مدیریت فروشگاه، رمز عبور مدیریت را وارد کن. نشست تو فقط در همین تب فعال می‌ماند.
            </p>

            <form class="mt-7 space-y-5" novalidate @submit.prevent="submit">
              <!-- username -->
              <div>
                <label class="adm-label" for="admin-username">
                  <User :size="13" class="text-ink-400" />
                  نام کاربری
                </label>
                <div class="adm-input-icon">
                  <User :size="16" />
                  <input id="admin-username" class="adm-input" type="text" value="admin" readonly dir="ltr" aria-readonly="true" />
                </div>
                <p class="adm-hint">نام کاربری مدیر همیشه <b class="font-extrabold text-ink-700">admin</b> است.</p>
              </div>

              <!-- password -->
              <div>
                <label class="adm-label" for="admin-password">
                  <KeyRound :size="13" class="text-ink-400" />
                  رمز عبور مدیریت
                </label>
                <div class="relative">
                  <KeyRound :size="16" class="pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 text-ink-400" />
                  <input
                    id="admin-password"
                    ref="passwordInput"
                    v-model="password"
                    :type="showPassword ? 'text' : 'password'"
                    class="adm-input pe-12 ps-10"
                    :class="error ? 'is-invalid' : ''"
                    placeholder="رمز عبور را وارد کن…"
                    autocomplete="current-password"
                    :aria-invalid="!!error"
                    aria-describedby="admin-password-error"
                    :disabled="store.loginBusy"
                  />
                  <button
                    type="button"
                    class="absolute end-2.5 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-xl text-ink-400 transition hover:bg-cream-100 hover:text-ink-900"
                    :aria-label="showPassword ? 'پنهان کردن رمز' : 'نمایش رمز'"
                    tabindex="-1"
                    @click="showPassword = !showPassword"
                  >
                    <component :is="showPassword ? EyeOff : Eye" :size="17" />
                  </button>
                </div>

                <Transition name="adm-err">
                  <p v-if="error" id="admin-password-error" class="adm-error" role="alert">
                    <AlertCircle :size="14" class="mt-1 shrink-0" />
                    {{ error }}
                  </p>
                </Transition>
              </div>

              <button type="submit" class="adm-btn adm-btn-primary adm-btn-lg w-full" :disabled="store.loginBusy">
                <LoaderCircle v-if="store.loginBusy" :size="18" class="animate-spin" />
                <LockKeyhole v-else :size="17" />
                {{ store.loginBusy ? 'در حال بررسی رمز…' : 'ورود به پنل مدیریت' }}
                <ArrowLeft v-if="!store.loginBusy" :size="17" />
              </button>
            </form>

            <div class="mt-6 flex items-start gap-2.5 rounded-2xl border border-saffron-300/60 bg-saffron-100/50 p-3.5 text-[11.5px] leading-6 text-[#7a5200]">
              <Sparkles :size="15" class="mt-0.5 shrink-0 text-saffron-500" />
              <p>
                در اجرای محلی، رمز پیش‌فرض <b class="font-extrabold">admin123</b> است (از متغیر
                <span class="adm-code font-bold">SHOP_ADMIN_PASSWORD</span> قابل تغییر است).
              </p>
            </div>
          </div>
        </div>

        <div class="mt-6 flex items-center justify-between gap-3 px-1">
          <RouterLink to="/" class="inline-flex items-center gap-2 text-[12px] font-bold text-ink-600 transition hover:text-brand-600">
            <Store :size="15" />
            بازگشت به فروشگاه
          </RouterLink>
          <span class="text-[11px] text-ink-400">اسنک‌شاپ • پنل مدیریت</span>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.adm-err-enter-active,
.adm-err-leave-active {
  transition:
    opacity 0.2s ease,
    transform 0.2s ease;
}
.adm-err-enter-from,
.adm-err-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}
</style>
