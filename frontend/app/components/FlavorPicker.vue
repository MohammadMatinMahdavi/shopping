<script setup lang="ts">
import { computed } from 'vue';
import { Check, Sparkles } from 'lucide-vue-next';
import { faNumber } from '../lib/format';

const props = defineProps<{
  flavors: string[];
  modelValue: string | null;
  /** Highlights the selector when the customer tries to add without choosing a flavor. */
  missing?: boolean;
}>();

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void;
}>();

const flavorCount = computed(() => faNumber(props.flavors.length));
</script>

<template>
  <section
    class="rounded-[24px] border p-4 transition-colors sm:p-5"
    :class="
      missing
        ? 'border-berry-500/45 bg-berry-100/40'
        : 'border-brand-200/80 bg-gradient-to-br from-brand-50 via-cream-50 to-saffron-100/60'
    "
    aria-label="انتخاب طعم"
  >
    <div class="flex flex-wrap items-center justify-between gap-2.5">
      <div class="flex items-center gap-2.5">
        <span class="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand-500 text-white shadow-glow">
          <Sparkles :size="17" :stroke-width="2.4" />
        </span>
        <div>
          <h3 class="text-[14.5px] font-extrabold text-ink-900">انتخاب طعم</h3>
          <p class="mt-0.5 text-[11.5px] font-medium leading-5 text-ink-500">
            <template v-if="flavors.length > 1">
              {{ flavorCount }} طعم موجود است؛ طعم دلخواهت را انتخاب کن.
            </template>
            <template v-else>این محصول در یک طعم عرضه می‌شود.</template>
          </p>
        </div>
      </div>

      <span
        v-if="missing"
        class="inline-flex items-center gap-1 rounded-full bg-berry-100 px-2.5 py-1 text-[11px] font-bold text-berry-600"
      >
        انتخاب طعم الزامی است
      </span>
      <span
        v-else-if="modelValue"
        class="inline-flex items-center gap-1 rounded-full bg-leaf-100 px-2.5 py-1 text-[11px] font-bold text-leaf-700"
      >
        <Check :size="12" :stroke-width="3" />
        طعم انتخابی: {{ modelValue }}
      </span>
    </div>

    <div class="mt-3.5 grid grid-cols-2 gap-2 sm:grid-cols-3" role="radiogroup" aria-label="انتخاب طعم">
      <button
        v-for="flavor in flavors"
        :key="flavor"
        type="button"
        role="radio"
        :aria-checked="modelValue === flavor"
        class="group/flavor relative flex min-h-11 items-center justify-between gap-2 rounded-2xl border px-3.5 py-2.5 text-start text-[13px] font-bold transition-all duration-200 active:scale-[.97]"
        :class="
          modelValue === flavor
            ? 'border-brand-500 bg-brand-500 text-white shadow-glow ring-2 ring-brand-200'
            : 'border-ink-900/10 bg-cream-50 text-ink-700 hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700'
        "
        @click="emit('update:modelValue', flavor)"
      >
        <span class="min-w-0 flex-1 truncate">{{ flavor }}</span>
        <span
          class="grid h-5 w-5 shrink-0 place-items-center rounded-full border transition"
          :class="
            modelValue === flavor
              ? 'border-white bg-white text-brand-600'
              : 'border-ink-900/15 bg-cream-50 text-transparent group-hover/flavor:border-brand-300'
          "
          aria-hidden="true"
        >
          <Check :size="12" :stroke-width="3.5" />
        </span>
      </button>
    </div>
  </section>
</template>
