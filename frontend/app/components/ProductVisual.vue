<script setup lang="ts">
import { computed } from 'vue';
import { Package } from 'lucide-vue-next';
import { isUploadedImage } from '../data/catalog';

const props = defineProps<{
  imageUrl?: string | null;
  name: string;
  weight?: number | null;
  slug?: string | null;
  /** Set on the product page's main visual so the LCP image candidate is not lazy-loaded. */
  eager?: boolean;
}>();

const trimmedUrl = computed(() => props.imageUrl?.trim() || null);
const hasImage = computed(() => isUploadedImage(trimmedUrl.value));
</script>

<template>
  <img
    v-if="hasImage"
    :src="trimmedUrl ?? undefined"
    :alt="name"
    :loading="eager ? 'eager' : 'lazy'"
    :fetchpriority="eager ? 'high' : undefined"
    decoding="async"
    class="object-contain"
  />
  <span v-else class="grid h-full w-full place-items-center text-ink-400" role="img" :aria-label="name">
    <Package :size="44" :stroke-width="1.5" />
  </span>
</template>
