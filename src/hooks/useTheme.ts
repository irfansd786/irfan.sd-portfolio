import { useCallback, useEffect, useState } from 'react';

export type ResolvedTheme = 'light' | 'dark';
export type StoredTheme = 'light' | 'dark' | null;

const STORAGE_KEY = 'color-scheme';

function getSystemTheme(): ResolvedTheme {
  if (typeof window === 'undefined' || !window.matchMedia) {
    return 'light';
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function readStoredTheme(): StoredTheme {
  try {
    const val = localStorage.getItem(STORAGE_KEY);
    if (val === 'light' || val === 'dark') {
      return val;
    }
    return null;
  } catch {
    return null;
  }
}

function applyMetaColorScheme(stored: StoredTheme) {
  if (typeof document === 'undefined') return;
  const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
  if (meta) {
    meta.content = stored ?? 'light dark';
  }
}

export function useTheme() {
  const [storedTheme, setStoredTheme] = useState<StoredTheme>(() => readStoredTheme());
  const [systemTheme, setSystemTheme] = useState<ResolvedTheme>(() => getSystemTheme());

  const resolvedTheme: ResolvedTheme = storedTheme ?? systemTheme;

  useEffect(() => {
    applyMetaColorScheme(storedTheme);
  }, [storedTheme]);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (event: MediaQueryListEvent) => {
      // Do not retroactively remove storedTheme when system preference matches it
      setSystemTheme(event.matches ? 'dark' : 'light');
    };
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY) {
        const next = event.newValue === 'light' || event.newValue === 'dark' ? event.newValue : null;
        setStoredTheme(next);
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  /**
   * Two-state toggle logic:
   * - Target is the opposite of the currently rendered theme.
   * - If target differs from system preference, persist it literally.
   * - If target matches system preference, remove the stored override so it reverts to system.
   */
  const toggleTheme = useCallback(() => {
    const currentResolved = storedTheme ?? systemTheme;
    const target: ResolvedTheme = currentResolved === 'dark' ? 'light' : 'dark';
    const currentSystem = getSystemTheme();

    if (target === currentSystem) {
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch {
        // Ignore storage errors when site data is restricted
      }
      setStoredTheme(null);
    } else {
      try {
        localStorage.setItem(STORAGE_KEY, target);
      } catch {
        // Ignore storage errors when site data is restricted
      }
      setStoredTheme(target);
    }
  }, [storedTheme, systemTheme]);

  return {
    theme: resolvedTheme,
    storedTheme,
    systemTheme,
    isDark: resolvedTheme === 'dark',
    toggleTheme,
  };
}
