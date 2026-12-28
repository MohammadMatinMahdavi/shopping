<script setup lang="ts">
import { onMounted } from 'vue';
import { useShopStore } from '../stores/shop';
import { useAnalyticsConsent } from '../composables/useAnalyticsConsent';
import HeroSection from '../components/HeroSection.vue';
import MarqueeStrip from '../components/MarqueeStrip.vue';
import FeaturesSection from '../components/FeaturesSection.vue';
import CategoriesSection from '../components/CategoriesSection.vue';
import BrandPromo from '../components/BrandPromo.vue';
import OfferStrip from '../components/OfferStrip.vue';
import ProductsSection from '../components/ProductsSection.vue';

const shop = useShopStore();
void shop;
void useAnalyticsConsent;

onMounted(() => {
  // Catalog + session are prepared during SSR; refresh the customer session on the client.
  void shop.bootstrapAuth();
});
</script>

<template>
  <div class="relative">
    <HeroSection />
    <div class="overflow-hidden py-2">
      <MarqueeStrip />
    </div>
    <FeaturesSection />
    <CategoriesSection />
    <BrandPromo />
    <OfferStrip />
    <ProductsSection />
  </div>
</template>
