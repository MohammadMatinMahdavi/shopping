<script setup lang="ts">
// Static ambient backdrop: painted once, zero per-frame cost. The previous version animated
// three full-viewport blurred blobs plus an aurora wash and ten twinkling stars behind the entire
// page, which kept the compositor busy on every scroll frame.
const stars = [
  { top: '14%', left: '6%', size: 8, color: '#f5b01a' },
  { top: '22%', left: '92%', size: 10, color: '#f25b2a' },
  { top: '40%', left: '11%', size: 6, color: '#e23d5a' },
  { top: '58%', left: '94%', size: 7, color: '#f5b01a' },
  { top: '74%', left: '9%', size: 8, color: '#2f8f5b' },
  { top: '86%', left: '84%', size: 9, color: '#e23d5a' },
  { top: '90%', left: '32%', size: 6, color: '#f25b2a' },
  { top: '9%', left: '64%', size: 7, color: '#f5b01a' },
];
</script>

<template>
  <div class="ambient-fx pointer-events-none fixed inset-0 z-0 overflow-hidden opacity-60" aria-hidden="true">
    <div class="ambient-wash absolute inset-x-0 top-0 h-[72vh]"></div>
    <span
      v-for="(star, index) in stars"
      :key="index"
      class="absolute rotate-45 rounded-[3px] opacity-40"
      :style="{
        top: star.top,
        left: star.left,
        width: `${star.size}px`,
        height: `${star.size}px`,
        background: star.color,
      }"
    ></span>
  </div>
</template>
