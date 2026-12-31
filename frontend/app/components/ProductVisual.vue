<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import { Package } from 'lucide-vue-next';
import { isUploadedImage } from '../data/catalog';

const props = defineProps<{
  imageUrl?: string | null;
  name: string;
  weight?: number | null;
  slug?: string | null;
  /** Set on the product page's main visual so the LCP image gets high fetch priority. */
  eager?: boolean;
}>();

const trimmedUrl = computed(() => props.imageUrl?.trim() || null);
const hasImage = computed(() => isUploadedImage(trimmedUrl.value));

// DB-backed images are tiny (~3 MB for the whole catalog), so load them eagerly instead of
// deferring below-the-fold requests (lazy requests could time out on slow dev servers/tunnels)
// and automatically retry a failed/timed-out request before falling back to the icon.
const attempt = ref(0);
const failed = ref(false);
let retryTimer: ReturnType<typeof setTimeout> | null = null;

watch(trimmedUrl, () => {
  attempt.value = 0;
  failed.value = false;
  if (retryTimer) {
    clearTimeout(retryTimer);
    retryTimer = null;
  }
});

const imageSrc = computed(() => {
  const base = trimmedUrl.value;
  if (!base) return undefined;
  if (attempt.value === 0) return base;
  return `${base}${base.includes('?') ? '&' : '?'}retry=${attempt.value}`;
});

const showImage = computed(() => hasImage.value && !failed.value);

function handleError() {
  if (!hasImage.value) return;
  if (attempt.value >= 3) {
    failed.value = true;
    return;
  }
  const next = attempt.value + 1;
  if (retryTimer) clearTimeout(retryTimer);
  retryTimer = setTimeout(() => {
    attempt.value = next;
    retryTimer = null;
  }, 400 * next);
}

onBeforeUnmount(() => {
  if (retryTimer) clearTimeout(retryTimer);
});
</script>

<template>
  <img
    v-if="showImage"
    :src="imageSrc"
    :alt="name"
    loading="eager"
    :fetchpriority="eager ? 'high' : undefined"
    decoding="async"
    class="object-contain"
    @error="handleError"
  />
  <span v-else class="grid h-full w-full place-items-center text-ink-400" role="img" :aria-label="name">
    <Package :size="44" :stroke-width="1.5" />
  </span>
</template>
