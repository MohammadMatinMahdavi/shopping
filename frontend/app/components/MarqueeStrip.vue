<script setup lang="ts">
import { computed } from 'vue';
import { useShopStore } from '../stores/shop';

const shop = useShopStore();
const fallbackNames = ['چیپس و سیب‌زمینی', 'پفک و اسنک', 'شکلات و بیسکویت', 'غلات و صبحانه'];
const names = computed(() => (shop.categories.length ? shop.categories.map((c) => c.name) : fallbackNames));
// Three repetitions per half guarantee the loop stays seamless on ultra-wide screens.
const half = computed(() => [...names.value, ...names.value, ...names.value]);
</script>

<template>
  <div
    class="marquee panel-dark relative my-2 w-full overflow-hidden border-y border-ink-800 bg-ink-900 py-4 text-cream-50 shadow-lift"
    aria-hidden="true"
  >
    <div class="marquee-glow pointer-events-none absolute inset-0"></div>
    <div class="marquee-track">
      <div v-for="copy in 2" :key="copy" class="marquee-half">
        <span v-for="(name, index) in half" :key="`${copy}-${index}`" class="marquee-item">
          <span class="font-display text-[24px] leading-none text-cream-50 sm:text-[28px]">{{ name }}</span>
          <span class="marquee-dot"></span>
        </span>
      </div>
    </div>
  </div>
</template>
