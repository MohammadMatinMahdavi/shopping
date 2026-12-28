<script setup lang="ts">
import { ArrowLeft, ShoppingBag } from 'lucide-vue-next';
import { useShopStore } from '../stores/shop';
import { faNumber, toman } from '../lib/format';

const shop = useShopStore();
</script>

<template>
  <Teleport to="body">
    <div v-if="shop.cartCount > 0 && !shop.hasOverlay" class="fixed inset-x-3 bottom-3 z-30 animate-fade-up md:hidden">
      <button
        type="button"
        class="panel-dark flex w-full items-center justify-between gap-3 rounded-2xl bg-ink-900 px-4 py-3 text-cream-50 shadow-lift transition active:scale-[.99]"
        aria-label="مشاهدهٔ سبد خرید"
        @click="shop.openCart()"
      >
        <span class="flex items-center gap-3">
          <span class="relative grid h-10 w-10 place-items-center rounded-xl bg-brand-500">
            <ShoppingBag :size="18" />
            <span
              class="absolute -start-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-cream-50 px-1 text-[11px] font-extrabold text-ink-900"
            >
              {{ faNumber(shop.cartCount) }}
            </span>
          </span>
          <span class="flex flex-col items-start leading-tight">
            <span class="text-[13px] font-bold">مشاهدهٔ سبد خرید</span>
            <span class="text-[11px] text-cream-100/60">{{ faNumber(shop.cartCount) }} کالا در سبد</span>
          </span>
        </span>
        <span class="flex items-center gap-2">
          <span class="text-sm font-extrabold">{{ toman(shop.total) }}</span>
          <ArrowLeft :size="18" class="text-brand-300" />
        </span>
      </button>
    </div>
  </Teleport>
</template>
