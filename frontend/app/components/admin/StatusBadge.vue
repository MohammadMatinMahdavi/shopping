<script setup lang="ts">
import { computed } from 'vue';
import { orderStatusLabel, paymentStatusLabel, shippingStatusLabel } from '../../lib/format';

const props = defineProps<{
  kind: 'order' | 'payment' | 'shipping' | 'env' | 'active' | 'stock';
  value: string | boolean;
}>();

const tone = computed(() => {
  const value = String(props.value);
  switch (props.kind) {
    case 'payment':
      if (value === 'paid') return 'success';
      if (value === 'failed') return 'danger';
      if (value === 'canceled') return 'neutral';
      if (value === 'request_unknown') return 'purple';
      if (['verifying', 'verification_pending', 'processing'].includes(value)) return 'info';
      return 'warning';
    case 'order':
      if (value === 'paid') return 'success';
      if (value === 'pending') return 'warning';
      return 'neutral';
    case 'shipping':
      if (value === 'shipped') return 'success';
      if (value === 'processing') return 'info';
      return 'warning';
    case 'env':
      if (value === 'live') return 'success';
      if (value === 'sandbox') return 'purple';
      return 'neutral';
    case 'active':
      return props.value === true || value === 'true' ? 'success' : 'neutral';
    case 'stock':
      if (value === 'out') return 'danger';
      if (value === 'low') return 'warning';
      return 'success';
    default:
      return 'neutral';
  }
});

const label = computed(() => {
  const value = String(props.value);
  switch (props.kind) {
    case 'payment':
      return paymentStatusLabel(value);
    case 'order':
      return orderStatusLabel(value);
    case 'shipping':
      return shippingStatusLabel(value);
    case 'env':
      return value === 'sandbox' ? 'آزمایشی' : value === 'live' ? 'عملیاتی' : value;
    case 'active':
      return props.value === true || value === 'true' ? 'فعال' : 'غیرفعال';
    case 'stock':
      return value === 'out' ? 'ناموجود' : value === 'low' ? 'کم‌موجود' : 'موجود';
    default:
      return value;
  }
});
</script>

<template>
  <span class="adm-badge" :class="`adm-badge-${tone}`">
    <span class="adm-badge-dot"></span>
    {{ label }}
  </span>
</template>
