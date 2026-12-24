<script setup lang="ts">
withDefaults(
  defineProps<{
    size?: number;
    tone?: 'dark' | 'light';
    compact?: boolean;
  }>(),
  { size: 44, tone: 'dark', compact: false },
);
</script>

<template>
  <span class="inline-flex select-none items-center gap-2.5" dir="rtl">
    <span
      class="relative grid shrink-0 place-items-center rounded-[30%] bg-gradient-to-br from-brand-400 to-brand-600 shadow-glow"
      :style="{ width: `${size}px`, height: `${size}px` }"
    >
      <svg :width="size * 0.72" :height="size * 0.72" viewBox="0 0 40 40" aria-hidden="true">
        <path
          d="M8 20c0-7 5-12.5 12-12.5S32 13 32 20s-5 12.5-12 12.5S8 27 8 20Z"
          fill="#FFF3E4"
        />
        <path
          d="M12.5 19.6c2.6-1.8 4.4-1.8 6-.3M21.5 19.3c1.6-1.5 3.4-1.5 6 .3"
          stroke="#B33714"
          stroke-width="2.4"
          stroke-linecap="round"
          fill="none"
        />
        <circle cx="15" cy="24" r="2.8" fill="#FFC83D" stroke="#E8A317" stroke-width="1" />
        <circle cx="25" cy="24" r="2.8" fill="#FFC83D" stroke="#E8A317" stroke-width="1" />
      </svg>
    </span>
    <span class="flex flex-col leading-none">
      <span
        class="font-display text-[28px] leading-none"
        :class="tone === 'light' ? 'text-cream-50' : 'text-ink-900'"
      >
        اسنک<span :class="tone === 'light' ? 'text-brand-400' : 'text-brand-500'">شاپ</span>
      </span>
      <span
        v-if="!compact"
        class="mt-1.5 text-[10px] font-medium"
        :class="tone === 'light' ? 'text-cream-100/50' : 'text-ink-400'"
      >
        تنقلات خاص، هر روز
      </span>
    </span>
  </span>
</template>
