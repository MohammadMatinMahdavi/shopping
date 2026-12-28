<script setup lang="ts">
const { consent, enabled, accept, decline } = useAnalyticsConsent();
</script>

<template>
  <Teleport to="body">
    <div
      v-if="enabled && consent === 'unset'"
      class="fixed inset-x-3 bottom-3 z-[110] mx-auto max-w-xl animate-fade-up rounded-3xl border border-ink-900/10 bg-cream-50/95 p-4 shadow-lift backdrop-blur sm:bottom-5 sm:p-5"
      role="dialog"
      aria-live="polite"
      aria-label="رضایت تحلیل آمار بازدید"
      dir="rtl"
    >
      <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p class="text-[13.5px] leading-7 text-ink-600">
          برای بهبود تجربهٔ خرید، آمار بازدید و خرید را با Google Analytics بررسی می‌کنیم. انتخاب تو با ما محفوظ می‌ماند.
        </p>
        <div class="flex shrink-0 items-center gap-2">
          <button
            type="button"
            class="rounded-full border border-ink-900/10 bg-cream-50 px-4 py-2.5 text-[13px] font-bold text-ink-700 transition hover:bg-cream-100 active:scale-95"
            @click="decline"
          >
            رد کردن
          </button>
          <button
            type="button"
            class="rounded-full bg-ink-900 px-5 py-2.5 text-[13px] font-bold text-cream-50 shadow-card transition hover:bg-ink-800 active:scale-95"
            @click="accept"
          >
            می‌پذیرم
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>
