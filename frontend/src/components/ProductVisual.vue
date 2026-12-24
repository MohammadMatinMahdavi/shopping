<script setup lang="ts">
import { computed } from 'vue';
import PackShot from './PackShot.vue';
import { getImageSlug, isUploadedImage } from '../data/catalog';

const props = defineProps<{
  imageUrl?: string | null;
  name: string;
  weight?: number | null;
  slug?: string | null;
}>();

const uploaded = computed(() => isUploadedImage(props.imageUrl));
const resolvedSlug = computed(() => props.slug ?? getImageSlug(props.imageUrl));
</script>

<template>
  <img
    v-if="uploaded"
    :src="imageUrl ?? undefined"
    :alt="name"
    loading="lazy"
    decoding="async"
    class="object-contain"
  />
  <PackShot v-else :slug="resolvedSlug" :name="name" :weight="weight" />
</template>
