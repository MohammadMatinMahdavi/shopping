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
    text: 'محصولات اصل و اورجینال با بهترین مواد اولیه و بسته‌بندی مطمئن.',
    icon: BadgeCheck,
    tone: 'bg-leaf-100 text-leaf-600',
  },
  {
    title: 'تنوع بی‌نظیر',
    text: 'از چیپس و پفک تا شکلات و غلات صبحانه؛ برای هر سلیقه‌ای چیزی داریم.',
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
  <section id="why" class="relative scroll-mt-28 overflow-hidden pb-4 pt-14 sm:pt-16 lg:pt-20">
    <div class="pointer-events-none absolute inset-0" aria-hidden="true">
      <div class="fx-blob absolute -start-24 top-10 h-72 w-72 rounded-full bg-saffron-300/25 blur-[100px]"></div>
      <div class="fx-blob absolute -end-20 bottom-0 h-80 w-80 rounded-full bg-brand-200/30 blur-[110px]" style="animation-delay: -8s"></div>
    </div>
    <div class="container-page relative">
      <div v-reveal class="mb-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span class="inline-flex items-center gap-2 rounded-full bg-brand-50 px-4 py-2 text-[13px] font-bold text-brand-600">
            <span class="relative flex h-1.5 w-1.5">
              <span class="fx-ping text-brand-500"></span>
              <span class="relative inline-flex h-1.5 w-1.5 rounded-full bg-brand-500"></span>
            </span>
            چرا پخش پرویز نیا؟
          </span>
          <h2 class="mt-3 text-[28px] font-extrabold leading-tight text-ink-900 sm:text-[36px]">خرید خوراکی و اسنک، راحت‌تر از همیشه</h2>
        </div>
        <p class="max-w-md text-[15px] leading-8 text-ink-500">
          ما فقط خوراکی نمی‌فروشیم؛ حواسمان هست که سفارشت تازه، سالم و سریع به دستت برسد.
        </p>
      </div>

      <div class="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <article
          v-for="(feature, index) in features"
          :key="feature.title"
          v-reveal="index * 70"
          class="fx-glow-card group relative overflow-hidden rounded-[26px] border border-ink-900/[.06] bg-cream-50 p-5 shadow-card transition-all duration-300 hover:-translate-y-1.5 hover:shadow-lift sm:p-6"
        >
          <span
            class="absolute -left-8 -top-8 h-24 w-24 rounded-full bg-brand-50 transition-transform duration-500 group-hover:scale-150"
            aria-hidden="true"
          ></span>
          <span class="relative grid h-13 w-13 place-items-center rounded-2xl p-3 transition-transform duration-300 group-hover:-rotate-6" :class="feature.tone">
            <component :is="feature.icon" :size="25" />
          </span>
          <h3 class="relative mt-5 text-[17px] font-extrabold text-ink-900 sm:text-xl">{{ feature.title }}</h3>
          <p class="relative mt-2 text-[13px] leading-7 text-ink-500 sm:text-[15px] sm:leading-8">{{ feature.text }}</p>
        </article>
      </div>
    </div>
  </section>
</template>
