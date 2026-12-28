<script setup lang="ts">
import { computed } from 'vue';

const props = withDefaults(
  defineProps<{
    size?: number;
    tone?: 'dark' | 'light';
    compact?: boolean;
    /** Set on the header logo so the above-the-fold brand mark is not lazy-loaded. */
    eager?: boolean;
  }>(),
  { size: 44, tone: 'dark', compact: false, eager: false },
);

// /media/brand/logo.jpg is 1080×555 (landscape wordmark with a light background).
const width = computed(() => Math.round((props.size * 1080) / 555));
</script>

<template>
  <span
    class="inline-flex select-none items-center"
    :class="compact ? '' : 'rounded-[14px] bg-white p-0.5 shadow-[0_10px_24px_-16px_rgba(20,12,8,.55)] ring-1 ring-ink-900/10'"
    dir="rtl"
  >
    <img
      :src="'/media/brand/logo.jpg'"
      :alt="compact ? 'پخش پرویز نیا' : ''"
      :width="width"
      :height="size"
      :loading="eager ? 'eager' : 'lazy'"
      :fetchpriority="eager ? 'high' : undefined"
      decoding="async"
      class="block w-auto max-w-none rounded-[11px] object-contain"
      :style="{ height: `${size}px` }"
    />
    <span v-if="compact" class="sr-only">پخش پرویز نیا</span>
  </span>
</template>
