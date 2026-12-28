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
    class="marquee panel-dark relative -mx-4 my-2 w-[calc(100%+2rem)] -rotate-[1.2deg] overflow-hidden border-y border-ink-800 bg-ink-900 py-4 text-cream-50 shadow-lift"
    style="mask-image: linear-gradient(to right, transparent, #000 6%, #000 94%, transparent)"
    aria-hidden="true"
  >
    <div class="fx-aurora pointer-events-none absolute inset-0 opacity-50" style="background-image: linear-gradient(100deg, rgb(242 91 42 / 0.28), transparent 35%, rgb(245 176 26 / 0.22) 60%, rgb(226 61 90 / 0.25), transparent)"></div>
    <div class="marquee-track relative">
      <div v-for="copy in 2" :key="copy" class="flex shrink-0 items-center">
        <div v-for="(name, index) in group" :key="`${copy}-${index}`" class="marquee-item">
          <span class="font-display text-[24px] leading-none text-cream-50 sm:text-[28px]">{{ name }}</span>
          <Sparkles :size="18" class="shrink-0 text-saffron-400" />
        </div>
      </div>
    </div>
  </div>
</template>
