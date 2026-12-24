<script setup lang="ts">
import { onMounted, watch } from 'vue';
import { useShopStore } from '../stores/shop';
import AppHeader from '../components/AppHeader.vue';
import AmbientFX from '../components/AmbientFX.vue';
import ScrollProgress from '../components/ScrollProgress.vue';
import HeroSection from '../components/HeroSection.vue';
import MarqueeStrip from '../components/MarqueeStrip.vue';
import FeaturesSection from '../components/FeaturesSection.vue';
import CategoriesSection from '../components/CategoriesSection.vue';
import ProductsSection from '../components/ProductsSection.vue';
import AppFooter from '../components/AppFooter.vue';
import MobileCartBar from '../components/MobileCartBar.vue';
import CartDrawer from '../components/CartDrawer.vue';
import QuickViewModal from '../components/QuickViewModal.vue';
import CheckoutModal from '../components/CheckoutModal.vue';
import PaymentModal from '../components/PaymentModal.vue';
import AuthModal from '../components/AuthModal.vue';
import AccountPanel from '../components/AccountPanel.vue';
import OfferStrip from '../components/OfferStrip.vue';

const shop = useShopStore();

onMounted(() => {
  void shop.bootstrap();
});

watch(
  () => shop.hasOverlay,
  (open) => {
    document.body.style.overflow = open ? 'hidden' : '';
  },
  { immediate: true },
);
</script>

<template>
  <div class="relative min-h-screen overflow-x-clip">
    <ScrollProgress />
    <AmbientFX />
    <div class="relative z-10">
      <AppHeader />
      <main>
        <HeroSection />
        <MarqueeStrip />
        <FeaturesSection />
        <CategoriesSection />
        <OfferStrip />
        <ProductsSection />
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
  </div>
</template>
