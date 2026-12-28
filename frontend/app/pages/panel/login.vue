<script setup lang="ts">
import AdminLoginView from '~/views/admin/AdminLoginView.vue';

definePageMeta({ layout: 'admin-guest' });

useHead({
  title: 'ورود به پنل مدیریت | پخش پرویز نیا',
  meta: [{ name: 'robots', content: 'noindex, nofollow' }],
});
</script>

<template>
  <AdminLoginView />
</template>
