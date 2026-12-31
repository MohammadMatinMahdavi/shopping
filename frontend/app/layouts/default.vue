<script setup lang="ts">
import { onBeforeUnmount, watch } from 'vue';
import { useShopStore } from '~/stores/shop';
import { useCatalog } from '~/composables/useCatalog';
import { organizationSchema, websiteSchema } from '~/lib/schema';

const shop = useShopStore();
const config = useRuntimeConfig();

// Shared, keyed SSR fetch: the catalog is already in the HTML before this layout renders.
const { data } = await useCatalog();

const siteUrl = String(config.public.siteUrl || '').replace(/\/+$/, '');
useJsonLd(
  [organizationSchema(siteUrl, data.value?.settings), websiteSchema(siteUrl)],
  'jsonld-global',
);

watch(
  () => shop.hasOverlay,
  (open) => {
    if (!import.meta.client) return;
    document.body.style.overflow = open ? 'hidden' : '';
  },
);

onBeforeUnmount(() => {
  if (!import.meta.client) return;
  document.body.style.overflow = '';
});
</script>

<template>
  <div class="relative min-h-screen overflow-x-clip">
    <ScrollProgress />
    <AmbientFX />
    <div class="relative z-10">
      <FreeShippingBanner />
      <AnnouncementBanner />
      <AppHeader />
      <main>
        <slot />
      </main>
      <AppFooter />
    </div>
    <MobileCartBar />
    <CartDrawer />
    <QuickViewModal />
    <CheckoutModal />
    <AuthModal />
    <AccountPanel />
    <PaymentModal />
    <AnalyticsConsent />
  </div>
</template>
