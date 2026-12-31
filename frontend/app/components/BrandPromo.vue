<script setup lang="ts">
import { ArrowUpLeft, Instagram, MapPin, Phone, ShieldCheck, Sparkles, Truck } from 'lucide-vue-next';

const instagramUrl = 'https://instagram.com/Pakhsh_parviznia';
const phone = '09124521230';
</script>

<template>
  <section class="relative py-8 sm:py-12" aria-labelledby="brand-promo-heading">
    <div class="container-page">
      <div
        v-reveal
        class="relative overflow-hidden rounded-[36px] border border-ink-900/[.06] bg-gradient-to-bl from-brand-50 via-saffron-100/70 to-cream-50 p-5 shadow-card sm:p-8 lg:p-10"
      >
        <div class="pointer-events-none absolute inset-0" aria-hidden="true">
          <div class="fx-noise absolute inset-0 opacity-40"></div>
          <div class="fx-blob absolute -start-16 top-0 h-64 w-64 rounded-full bg-brand-200/45 blur-[90px]"></div>
          <div class="fx-blob absolute -bottom-20 end-1/4 h-64 w-64 rounded-full bg-saffron-300/35 blur-[90px]" style="animation-delay: -8s"></div>
        </div>

        <div class="relative grid items-center gap-8 lg:grid-cols-[1.05fr_.95fr] lg:gap-10">
          <!-- copy -->
          <div class="order-2 text-center lg:order-1 lg:text-start">
            <span class="inline-flex items-center gap-2 rounded-full bg-cream-50 px-4 py-2 text-[13px] font-bold text-brand-600 shadow-sm ring-1 ring-ink-900/[.06]">
              <Sparkles :size="15" class="text-saffron-500" />
              برندشوی پخش پرویز نیا
            </span>
            <h2
              id="brand-promo-heading"
              class="mt-4 font-display text-[30px] leading-[1.45] text-ink-900 sm:text-[42px]"
            >
              پخش تخصصی <span class="fx-text-gradient">خوراکی و اسنک</span> در ایران
            </h2>
            <p class="mx-auto mt-4 max-w-xl text-[15px] leading-8 text-ink-600 lg:mx-0">
              از چیپس و پفک و پفیلا تا شکلات، بیسکویت و غلات صبحانه؛ پخش پرویز نیا خوراکی‌های خوشمزه و باکیفیت را با قیمتی
              منصفانه و ارسال رایگان به دستت می‌رساند. اصل، تازه و با عشق انتخاب‌شده برای هر دورهمی.
            </p>

            <div class="mt-6 flex flex-wrap justify-center gap-2.5 lg:justify-start">
              <span class="inline-flex items-center gap-2 rounded-full bg-cream-50/90 px-3.5 py-2 text-[13px] font-bold text-ink-700 shadow-sm ring-1 ring-ink-900/[.06]">
                <Truck :size="15" class="text-brand-500" />
                ارسال رایگان به سراسر کشور
              </span>
              <span class="inline-flex items-center gap-2 rounded-full bg-cream-50/90 px-3.5 py-2 text-[13px] font-bold text-ink-700 shadow-sm ring-1 ring-ink-900/[.06]">
                <ShieldCheck :size="15" class="text-leaf-600" />
                کیفیت تضمینی و بسته‌بندی بهداشتی
              </span>
              <span class="inline-flex items-center gap-2 rounded-full bg-cream-50/90 px-3.5 py-2 text-[13px] font-bold text-ink-700 shadow-sm ring-1 ring-ink-900/[.06]">
                <MapPin :size="15" class="text-brand-500" />
                قم، جاده كوه سفيد
              </span>
            </div>

            <div class="mt-7 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
              <a
                :href="instagramUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="fx-shine group inline-flex items-center gap-2.5 rounded-full bg-gradient-to-l from-[#8134af] via-[#dd2a7b] to-[#f58529] px-5 py-3 text-sm font-extrabold text-white shadow-[0_18px_34px_-16px_rgba(221,42,123,.8)] transition hover:brightness-110 active:scale-95"
              >
                <Instagram :size="18" />
                <span dir="ltr">@Pakhsh_parviznia</span>
                <ArrowUpLeft :size="16" class="transition-transform group-hover:-translate-y-0.5 group-hover:-translate-x-0.5" />
              </a>
              <a
                :href="`tel:${phone}`"
                class="inline-flex items-center gap-2 rounded-full border border-ink-900/10 bg-cream-50 px-5 py-3 text-sm font-extrabold text-ink-800 shadow-sm transition hover:border-brand-200 hover:text-brand-600 active:scale-95"
                dir="ltr"
              >
                <Phone :size="16" class="text-brand-500" />
                0912 452 1230
              </a>
            </div>
          </div>

          <!-- poster from the database -->
          <div class="order-1 flex justify-center lg:order-2">
            <div class="animate-float-soft relative w-full max-w-[330px] rounded-[32px] bg-cream-50 p-2 shadow-lift ring-1 ring-ink-900/10 sm:max-w-[360px]">
              <img
                :src="'/media/brand/promo.jpg'"
                alt="پخش پرویز نیا؛ بازرگانی و پخش تخصصی خوراکی و اسنک در ایران"
                width="1024"
                height="1536"
                loading="eager"
                decoding="async"
                class="block h-auto w-full rounded-[24px] object-cover"
              />
              <span class="absolute -bottom-4 -start-4 hidden rotate-[-6deg] items-center gap-2 rounded-2xl bg-ink-900 px-4 py-2.5 text-[13px] font-extrabold text-cream-50 shadow-lift sm:inline-flex">
                <Sparkles :size="15" class="text-saffron-400" />
                تازه و خوشمزه!
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
