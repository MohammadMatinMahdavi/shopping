<script setup lang="ts">
import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from 'lucide-vue-next';
import { useShopStore } from '../stores/shop';
import type { ToastVariant } from '../types';

const shop = useShopStore();

const tone: Record<ToastVariant, { icon: typeof Info; box: string }> = {
  success: { icon: CheckCircle2, box: 'bg-leaf-500/20 text-[#86e3ac]' },
  error: { icon: AlertCircle, box: 'bg-berry-500/20 text-[#ff96a8]' },
  warning: { icon: AlertTriangle, box: 'bg-saffron-400/20 text-saffron-300' },
  info: { icon: Info, box: 'bg-white/10 text-cream-100' },
};

function runAction(toast: (typeof shop.toasts)[number]) {
  toast.action?.onClick();
  shop.dismissToast(toast.id);
}
</script>

<template>
  <Teleport to="body">
    <div
      class="panel-dark pointer-events-none fixed inset-x-0 bottom-24 z-[95] flex flex-col items-center gap-2.5 px-4 sm:inset-x-auto sm:bottom-6 sm:start-6 sm:items-start sm:px-0"
      aria-live="polite"
      aria-atomic="false"
    >
      <div
        v-for="toast in shop.toasts"
        :key="toast.id"
        class="pointer-events-auto flex w-full max-w-sm animate-toast-in items-start gap-3 rounded-2xl border border-white/[.06] bg-ink-900 p-4 text-cream-50 shadow-lift sm:w-[370px]"
        role="status"
      >
        <span class="grid h-9 w-9 shrink-0 place-items-center rounded-xl" :class="tone[toast.variant].box">
          <component :is="tone[toast.variant].icon" :size="18" />
        </span>
        <div class="min-w-0 flex-1">
          <p class="text-[13px] font-bold leading-6">{{ toast.title }}</p>
          <p v-if="toast.description" class="mt-0.5 text-[11.5px] leading-5 text-cream-100/60">{{ toast.description }}</p>
          <button
            v-if="toast.action"
            type="button"
            class="mt-2 inline-flex items-center gap-1 text-[11.5px] font-bold text-brand-300 underline underline-offset-4 transition hover:text-brand-200"
            @click="runAction(toast)"
          >
            {{ toast.action.label }}
          </button>
        </div>
        <button
          type="button"
          class="grid h-7 w-7 shrink-0 place-items-center rounded-full text-cream-100/45 transition hover:bg-white/10 hover:text-cream-50"
          aria-label="بستن پیام"
          @click="shop.dismissToast(toast.id)"
        >
          <X :size="15" />
        </button>
      </div>
    </div>
  </Teleport>
</template>
