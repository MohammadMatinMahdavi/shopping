<script setup lang="ts">
import { computed } from 'vue';
import { Truck, Sparkles, ShieldCheck } from 'lucide-vue-next';

const highlights = computed(() => [
  { icon: Sparkles, text: 'برای همهٔ سفارش‌ها' },
  { icon: ShieldCheck, text: 'پرداخت امن زرین‌پال' },
]);
</script>

<template>
  <div class="free-ship-bar panel-dark relative overflow-hidden text-cream-50" role="status">
    <div class="pointer-events-none absolute inset-0 bg-dots-light opacity-20" aria-hidden="true"></div>
    <div class="promo-shine pointer-events-none absolute inset-0" aria-hidden="true"></div>

    <div class="container-page relative z-10 flex min-h-11 items-center justify-center gap-3 py-2 sm:min-h-12 sm:justify-between">
      <p class="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-center">
        <span class="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white/15 text-white shadow-inner ring-1 ring-white/20">
          <Truck :size="17" :stroke-width="2.4" />
        </span>
        <span class="text-[14.5px] font-extrabold leading-6 text-white sm:text-[16.5px]">
          ارسال رایگان به سراسر کشور
        </span>
        <span class="free-ship-badge inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-extrabold sm:text-[12px]">
          <Sparkles :size="12" :stroke-width="2.6" />
          ویژه همهٔ سفارش‌ها
        </span>
      </p>

      <div class="hidden items-center gap-4 lg:flex">
        <span
          v-for="item in highlights"
          :key="item.text"
          class="inline-flex items-center gap-1.5 text-[12px] font-semibold text-white/85"
        >
          <component :is="item.icon" :size="14" class="text-saffron-300" />
          {{ item.text }}
        </span>
      </div>
    </div>
  </div>
</template>
