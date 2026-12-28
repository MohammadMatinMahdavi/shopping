<script setup lang="ts">
import PaymentCallbackView from '~/views/PaymentCallbackView.vue';

// Standalone payment result page (no site header/footer), never indexed.
definePageMeta({ layout: false });

useHead({
  title: 'نتیجهٔ پرداخت | پخش پرویز نیا',
  meta: [{ name: 'robots', content: 'noindex, nofollow' }],
});
</script>

<template>
  <PaymentCallbackView />
</template>
