<script setup lang="ts">
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-vue-next';
import { useAdminStore } from '../../stores/admin';

const store = useAdminStore();

const icons = {
  success: CheckCircle2,
  error: XCircle,
  info: Info,
  warning: AlertTriangle,
};

const tones: Record<string, string> = {
  success: 'bg-leaf-500/15 text-leaf-600',
  error: 'bg-berry-100 text-berry-600',
  info: 'bg-sky-100 text-sky-600',
  warning: 'bg-saffron-100 text-[#a36a00]',
};
</script>

<template>
  <Teleport to="body">
    <div class="panel-light pointer-events-none fixed bottom-5 left-5 z-[120] flex w-[min(360px,calc(100vw-2.5rem))] flex-col gap-2.5">
      <TransitionGroup name="adm-toast">
        <div
          v-for="toast in store.toasts"
          :key="toast.id"
          class="adm-toast pointer-events-auto flex items-start gap-3 rounded-[20px] border border-ink-900/[.06] bg-white/95 p-3.5 shadow-lift backdrop-blur"
          :class="
            toast.variant === 'error'
              ? 'border-berry-200'
              : toast.variant === 'success'
                ? 'border-leaf-200'
                : toast.variant === 'warning'
                  ? 'border-saffron-300/70'
                  : 'border-sky-200'
          "
          role="status"
        >
          <span class="grid h-9 w-9 shrink-0 place-items-center rounded-xl" :class="tones[toast.variant]">
            <component :is="icons[toast.variant]" :size="18" />
          </span>
          <div class="min-w-0 flex-1 pt-0.5">
            <p class="text-[13px] font-extrabold leading-6 text-ink-900">{{ toast.title }}</p>
            <p v-if="toast.description" class="mt-0.5 text-[11.5px] leading-6 text-ink-500">{{ toast.description }}</p>
          </div>
          <button
            type="button"
            class="grid h-7 w-7 shrink-0 place-items-center rounded-full text-ink-400 transition hover:bg-cream-100 hover:text-ink-900"
            aria-label="بستن پیام"
            @click="store.dismissToast(toast.id)"
          >
            <X :size="14" />
          </button>
        </div>
      </TransitionGroup>
    </div>
  </Teleport>
</template>

<style scoped>
.adm-toast-leave-active {
  transition:
    opacity 0.2s ease,
    transform 0.2s ease;
}
.adm-toast-leave-to {
  opacity: 0;
  transform: translateY(8px) scale(0.97);
}
.adm-toast-move {
  transition: transform 0.25s ease;
}
</style>
