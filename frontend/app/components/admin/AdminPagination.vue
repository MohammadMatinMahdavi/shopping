<script setup lang="ts">
import { computed } from 'vue';
import { ChevronLeft, ChevronRight } from 'lucide-vue-next';
import { faNumber } from '../../lib/format';

const props = defineProps<{
  page: number;
  pageCount: number;
  total: number;
  perPage: number;
}>();

const emit = defineEmits<{ (e: 'update:page', value: number): void }>();

const from = computed(() => (props.total === 0 ? 0 : (props.page - 1) * props.perPage + 1));
const to = computed(() => Math.min(props.total, props.page * props.perPage));

const pages = computed<Array<number | '…'>>(() => {
  const count = props.pageCount;
  const current = props.page;
  if (count <= 7) return Array.from({ length: count }, (_, i) => i + 1);
  const set = new Set<number>([1, count, current - 1, current, current + 1]);
  if (current <= 3) [2, 3, 4].forEach((n) => set.add(n));
  if (current >= count - 2) [count - 3, count - 2, count - 1].forEach((n) => set.add(n));
  const sorted = Array.from(set).filter((n) => n >= 1 && n <= count).sort((a, b) => a - b);
  const result: Array<number | '…'> = [];
  sorted.forEach((n, index) => {
    const prev = sorted[index - 1];
    if (index > 0 && prev !== undefined && n - prev > 1) result.push('…');
    result.push(n);
  });
  return result;
});

function go(page: number) {
  if (page < 1 || page > props.pageCount || page === props.page) return;
  emit('update:page', page);
}
</script>

<template>
  <div v-if="total > 0" class="flex flex-wrap items-center justify-between gap-3 border-t border-ink-900/[.06] px-4 py-4">
    <p class="text-[11.5px] text-ink-500">
      نمایش
      <b class="font-extrabold text-ink-800">{{ faNumber(from) }}</b>
      تا
      <b class="font-extrabold text-ink-800">{{ faNumber(to) }}</b>
      از
      <b class="font-extrabold text-ink-800">{{ faNumber(total) }}</b>
    </p>

    <div v-if="pageCount > 1" class="flex items-center gap-1.5">
      <button
        type="button"
        class="adm-btn adm-btn-ghost adm-btn-sm"
        :disabled="page <= 1"
        aria-label="صفحهٔ قبلی"
        @click="go(page - 1)"
      >
        <ChevronRight :size="15" />
        قبلی
      </button>

      <template v-for="(item, index) in pages" :key="`${item}-${index}`">
        <span v-if="item === '…'" class="px-1 text-xs text-ink-400">…</span>
        <button
          v-else
          type="button"
          class="grid h-9 min-w-9 place-items-center rounded-xl px-2 text-xs font-extrabold transition"
          :class="
            item === page
              ? 'bg-ink-900 text-cream-50 shadow-card'
              : 'bg-white text-ink-600 ring-1 ring-ink-900/[.08] hover:bg-cream-100 hover:text-ink-900'
          "
          :aria-current="item === page ? 'page' : undefined"
          @click="go(item as number)"
        >
          {{ faNumber(item as number) }}
        </button>
      </template>

      <button
        type="button"
        class="adm-btn adm-btn-ghost adm-btn-sm"
        :disabled="page >= pageCount"
        aria-label="صفحهٔ بعدی"
        @click="go(page + 1)"
      >
        بعدی
        <ChevronLeft :size="15" />
      </button>
    </div>
  </div>
</template>
