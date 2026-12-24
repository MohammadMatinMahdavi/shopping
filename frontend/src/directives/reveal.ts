import type { Directive } from 'vue';

type RevealElement = HTMLElement & { __revealObserver?: IntersectionObserver };

export const reveal: Directive<RevealElement, number | undefined> = {
  mounted(el, binding) {
    if (typeof IntersectionObserver === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    el.classList.add('reveal-init');
    if (typeof binding.value === 'number' && binding.value > 0) {
      el.style.transitionDelay = `${binding.value}ms`;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          el.classList.add('reveal-in');
          observer.disconnect();
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -36px 0px' },
    );
    observer.observe(el);
    el.__revealObserver = observer;
  },
  unmounted(el) {
    el.__revealObserver?.disconnect();
  },
};
