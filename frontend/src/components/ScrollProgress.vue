<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';

const progress = ref(0);
let raf = 0;

function update() {
  raf = 0;
  const doc = document.documentElement;
  const max = doc.scrollHeight - window.innerHeight;
  progress.value = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
}

function schedule() {
  if (!raf) raf = window.requestAnimationFrame(update);
}

onMounted(() => {
  update();
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
});

onBeforeUnmount(() => {
  window.removeEventListener('scroll', schedule);
  window.removeEventListener('resize', schedule);
  if (raf) window.cancelAnimationFrame(raf);
});
</script>

<template>
  <div class="pointer-events-none fixed inset-x-0 top-0 z-[96] h-[3px]" aria-hidden="true">
    <div
      class="h-full origin-right rounded-l-full bg-gradient-to-l from-brand-500 via-saffron-400 to-berry-500 shadow-[0_0_14px_rgba(242,91,42,.75)] transition-transform duration-150 ease-out"
      :style="{ transform: `scaleX(${progress})`, opacity: progress > 0.002 ? 1 : 0 }"
    ></div>
  </div>
</template>
