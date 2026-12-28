<script setup lang="ts">
const stars = [
  { top: '14%', left: '6%', size: 9, delay: '0s', color: '#f5b01a' },
  { top: '22%', left: '92%', size: 12, delay: '-1.1s', color: '#f25b2a' },
  { top: '34%', left: '12%', size: 7, delay: '-2.2s', color: '#e23d5a' },
  { top: '46%', left: '88%', size: 8, delay: '-0.6s', color: '#f5b01a' },
  { top: '58%', left: '5%', size: 11, delay: '-1.8s', color: '#f25b2a' },
  { top: '68%', left: '94%', size: 8, delay: '-2.7s', color: '#2f8f5b' },
  { top: '78%', left: '16%', size: 9, delay: '-0.9s', color: '#f5b01a' },
  { top: '86%', left: '82%', size: 11, delay: '-2.4s', color: '#e23d5a' },
  { top: '90%', left: '38%', size: 7, delay: '-1.5s', color: '#f25b2a' },
  { top: '8%', left: '64%', size: 8, delay: '-0.4s', color: '#f5b01a' },
];
</script>

<template>
  <div class="ambient-fx pointer-events-none fixed inset-0 z-0 overflow-hidden opacity-70" aria-hidden="true">
    <!-- moving aurora blobs -->
    <div
      class="fx-blob absolute -top-48 right-[-12%] h-[560px] w-[560px] rounded-full bg-gradient-to-br from-saffron-300/55 via-brand-200/40 to-transparent blur-[110px]"
    ></div>
    <div
      class="fx-blob absolute left-[-14%] top-[32%] h-[600px] w-[600px] rounded-full bg-gradient-to-br from-brand-200/45 via-berry-200/35 to-transparent blur-[120px]"
      style="animation-delay: -6.5s"
    ></div>
    <div
      class="fx-blob absolute bottom-[-20%] right-[16%] h-[560px] w-[560px] rounded-full bg-gradient-to-br from-leaf-200/45 via-saffron-200/35 to-transparent blur-[120px]"
      style="animation-delay: -12s"
    ></div>

    <!-- soft animated aurora wash -->
    <div
      class="fx-aurora absolute inset-x-0 top-0 h-[75vh] opacity-70"
      style="
        background-image:
          radial-gradient(55% 55% at 24% 18%, rgb(255 200 61 / 0.26), transparent 62%),
          radial-gradient(50% 50% at 78% 26%, rgb(242 91 42 / 0.2), transparent 66%),
          radial-gradient(45% 45% at 52% 78%, rgb(226 61 90 / 0.12), transparent 70%);
      "
    ></div>

    <!-- twinkling stars -->
    <span
      v-for="(star, index) in stars"
      :key="index"
      class="fx-twinkle absolute rotate-45 rounded-[3px] shadow-[0_0_12px_currentColor]"
      :style="{
        top: star.top,
        left: star.left,
        width: `${star.size}px`,
        height: `${star.size}px`,
        background: star.color,
        color: star.color,
        animationDelay: star.delay,
      }"
    ></span>
  </div>
</template>
