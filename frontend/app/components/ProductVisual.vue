<script setup lang="ts">
import { computed } from 'vue';
import PackShot from './PackShot.vue';
import { getImageSlug, isUploadedImage } from '../data/catalog';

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
const resolvedSlug = computed(() => props.slug ?? getImageSlug(trimmedUrl.value));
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
  <PackShot v-else :slug="resolvedSlug" :name="name" :weight="weight" />
</template>
