import { computed, ref } from 'vue';

export type ThemeMode = 'light' | 'dark';

const STORAGE_KEY = 'snack-shop:theme';
const LIGHT_THEME_COLOR = '#FAF5EC';
const DARK_THEME_COLOR = '#1D1612';

// Shared across every component that calls useTheme(); light is always the default.
const theme = ref<ThemeMode>('light');
let initialized = false;

function applyTheme(mode: ThemeMode) {
  if (!import.meta.client) return;
  const root = document.documentElement;
  root.setAttribute('data-theme', mode);
  root.style.colorScheme = mode;
  const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (meta) meta.content = mode === 'dark' ? DARK_THEME_COLOR : LIGHT_THEME_COLOR;
}

function initTheme() {
  if (!import.meta.client || initialized) return;
  initialized = true;
  let stored: string | null = null;
  try {
    stored = window.localStorage.getItem(STORAGE_KEY);
  } catch {
    stored = null;
  }
  theme.value = stored === 'dark' ? 'dark' : 'light';
  applyTheme(theme.value);
}

function setTheme(mode: ThemeMode) {
  theme.value = mode;
  if (import.meta.client) {
    try {
      window.localStorage.setItem(STORAGE_KEY, mode);
    } catch {
      // Private mode / storage disabled — the inline head script still handles the default.
    }
    applyTheme(mode);
  }
}

function toggleTheme() {
  setTheme(theme.value === 'dark' ? 'light' : 'dark');
}

export function useTheme() {
  initTheme();
  return {
    theme,
    isDark: computed(() => theme.value === 'dark'),
    setTheme,
    toggleTheme,
  };
}
