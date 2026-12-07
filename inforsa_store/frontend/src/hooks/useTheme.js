import { useEffect, useState } from 'react';

const THEME_KEY = 'inforsa_theme';
const THEME_KEY_LEGACY = 'tema';
const THEME_COLOR = { dark: '#101011', light: '#FAFAF8' };

function readStoredTheme() {
  if (typeof window === 'undefined') return 'dark';
  let stored;
  try {
    stored = window.localStorage.getItem(THEME_KEY) || window.localStorage.getItem(THEME_KEY_LEGACY);
  } catch {
    return 'dark';
  }
  return stored === 'light' ? 'light' : 'dark';
}

export function useTheme() {
  const [theme, setTheme] = useState(readStoredTheme);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    root.setAttribute('data-theme', theme);
    const metaThemeColor = document.querySelector('meta[name="theme-color"]');
    if (metaThemeColor) metaThemeColor.setAttribute('content', THEME_COLOR[theme]);
    try {
      window.localStorage.setItem(THEME_KEY, theme);
      window.localStorage.setItem(THEME_KEY_LEGACY, theme);
    } catch {
      // localStorage can be blocked in private mode; the theme still applies for this session.
    }
  }, [theme]);

  return {
    theme,
    toggleTheme: () => setTheme((current) => (current === 'dark' ? 'light' : 'dark')),
  };
}
