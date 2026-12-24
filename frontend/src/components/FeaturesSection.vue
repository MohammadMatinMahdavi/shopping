<script setup lang="ts">
import { BadgeCheck, Cookie, Headphones, Truck } from 'lucide-vue-next';

const features = [
  {
    title: 'ارسال سریع',
    text: 'سفارش‌ها در کوتاه‌ترین زمان آماده و به سراسر کشور ارسال می‌شوند.',
    icon: Truck,
    tone: 'bg-brand-50 text-brand-500',
  },
  {
    title: 'کیفیت تضمینی',
    text: 'تنقلات دست‌چین‌شده با بهترین مواد اولیه و بسته‌بندی مطمئن.',
    icon: BadgeCheck,
    tone: 'bg-leaf-100 text-leaf-600',
  },
  {
    title: 'تنوع بی‌نظیر',
    text: 'از چیپس و پفک تا آجیل و نوشیدنی؛ برای هر سلیقه‌ای چیزی داریم.',
    icon: Cookie,
    tone: 'bg-saffron-100 text-saffron-500',
  },
  {
    title: 'پشتیبانی پاسخگو',
    text: 'تا لحظه‌ای که سفارشت به دستت برسد، کنارت هستیم.',
    icon: Headphones,
    tone: 'bg-berry-100 text-berry-500',
  },
];
</script>

<template>
  <section id="why" class="relative scroll-mt-28 pb-4 pt-14 sm:pt-16 lg:pt-20">
    <div class="container-page">
      <div v-reveal class="mb-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span class="inline-flex items-center gap-2 rounded-full bg-brand-50 px-3.5 py-1.5 text-xs font-bold text-brand-600">
            <span class="relative flex h-1.5 w-1.5">
              <span class="fx-ping text-brand-500"></span>
              <span class="relative inline-flex h-1.5 w-1.5 rounded-full bg-brand-500"></span>
            </span>
            چرا اسنک‌شاپ؟
          </span>
          <h2 class="mt-3 text-2xl font-extrabold text-ink-900 sm:text-3xl">خرید تنقلات، راحت‌تر از همیشه</h2>
        </div>
        <p class="max-w-md text-sm leading-7 text-ink-500">
          ما فقط تنقلات نمی‌فروشیم؛ حواسمان هست که سفارشت تازه، سالم و سریع به دستت برسد.
        </p>
      </div>

      <div class="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <article
          v-for="(feature, index) in features"
          :key="feature.title"
          v-reveal="index * 70"
          class="fx-glow-card group relative overflow-hidden rounded-[26px] border border-ink-900/[.04] bg-white p-5 shadow-card transition-all duration-300 hover:-translate-y-1.5 hover:shadow-lift sm:p-6"
        >
          <span
            class="absolute -left-8 -top-8 h-24 w-24 rounded-full bg-cream-100 transition-transform duration-500 group-hover:scale-150"
            aria-hidden="true"
          ></span>
          <span class="relative grid h-12 w-12 place-items-center rounded-2xl transition-transform duration-300 group-hover:-rotate-6" :class="feature.tone">
            <component :is="feature.icon" :size="23" />
          </span>
          <h3 class="relative mt-5 text-base font-extrabold text-ink-900 sm:text-lg">{{ feature.title }}</h3>
          <p class="relative mt-2 text-xs leading-6 text-ink-500 sm:text-sm sm:leading-7">{{ feature.text }}</p>
        </article>
      </div>
    </div>
  </section>
</template>
