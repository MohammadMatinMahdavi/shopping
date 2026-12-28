export function scrollToId(id: string): void {
  if (!import.meta.client) return;
  const el = document.getElementById(id);
  if (!el) return;
  el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}
