import { onBeforeUnmount, watch, type WatchSource } from 'vue';

/** Calls `handler` when Escape is pressed while `active` is true. */
export function useEscape(active: WatchSource<boolean>, handler: () => void) {
  if (!import.meta.client) return;

  const onKeydown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') handler();
  };

  watch(
    active,
    (open) => {
      if (open) window.addEventListener('keydown', onKeydown);
      else window.removeEventListener('keydown', onKeydown);
    },
    { immediate: true },
  );

  onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown));
}
