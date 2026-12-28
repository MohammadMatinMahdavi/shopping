<script setup lang="ts">
import { computed } from 'vue';
import { BellRing, Sparkles } from 'lucide-vue-next';
import { useShopStore } from '../stores/shop';

const shop = useShopStore();

const text = computed(() => (shop.settings.announcement_text ?? '').replace(/\s+/g, ' ').trim());
const visible = computed(() => !!shop.settings.announcement_enabled && text.value.length > 0);
</script>

<template>
  <div v-if="visible" class="announcement-bar" role="status" aria-live="polite">
    <div class="announcement-bar-aurora" aria-hidden="true"></div>
    <div class="announcement-bar-grid" aria-hidden="true"></div>
    <Sparkles class="announcement-bar-sparkle fx-twinkle start-[4%] top-1/2 hidden h-4 w-4 -translate-y-1/2 sm:block" aria-hidden="true" />
    <Sparkles
      class="announcement-bar-sparkle fx-twinkle end-[5%] top-1/2 hidden h-4 w-4 -translate-y-1/2 sm:block"
      style="animation-delay: -1.6s"
      aria-hidden="true"
    />
    <div class="container-page relative z-10 flex items-center justify-center gap-2.5 py-2.5 sm:gap-3">
      <span class="announcement-badge">
        <span class="relative flex h-2 w-2">
          <span class="fx-ping"></span>
          <span class="relative inline-block h-2 w-2 rounded-full bg-white"></span>
        </span>
        <BellRing :size="13" :stroke-width="2.5" class="shrink-0" />
        <span class="hidden sm:inline">اطلاعیه</span>
      </span>
      <p class="min-w-0 text-center text-[12px] font-extrabold leading-6 sm:text-[13px]">{{ text }}</p>
    </div>
  </div>
</template>
