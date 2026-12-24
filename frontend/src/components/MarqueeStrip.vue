<script setup lang="ts">
import { computed } from 'vue';
import { Sparkles } from 'lucide-vue-next';
import { useShopStore } from '../stores/shop';

const shop = useShopStore();
const fallbackNames = ['چیپس و پفک', 'شکلات و شیرینی', 'آجیل و خشکبار', 'نوشیدنی', 'تنقلات'];
const names = computed(() => (shop.categories.length ? shop.categories.map((c) => c.name) : fallbackNames));
const group = computed(() => [...names.value, ...names.value, ...names.value]);
</script>

<template>
  <div
    class="marquee relative -mx-4 my-2 w-[calc(100%+2rem)] -rotate-[1.2deg] border-y border-ink-800 bg-ink-900 py-4 text-cream-50 shadow-lift"
    aria-hidden="true"
  >
    <div class="marquee-track">
      <div v-for="copy in 2" :key="copy" class="flex shrink-0 items-center">
        <div v-for="(name, index) in group" :key="`${copy}-${index}`" class="marquee-item">
          <span class="font-display text-[24px] leading-none text-cream-50 sm:text-[28px]">{{ name }}</span>
          <Sparkles :size="18" class="shrink-0 text-saffron-400" />
        </div>
      </div>
    </div>
  </div>
</template>
