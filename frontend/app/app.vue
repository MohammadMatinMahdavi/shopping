<script setup lang="ts">
import { useShopStore } from '~/stores/shop';

// Ensure the store is created for toast/modals rendered at app level by layouts.
void useShopStore();

const config = useRuntimeConfig();
const gscVerification = String(config.public.gscVerification || '').trim();

// Search Console ownership meta is emitted only when a real verification token is configured.
useHead(() => ({
  meta: gscVerification ? [{ name: 'google-site-verification', content: gscVerification }] : [],
}));
</script>

<template>
  <div>
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
    <ToastStack />
  </div>
</template>
