'use client';
import { createContext, useContext, useEffect, useState } from 'react';

type Theme = 'light' | 'dark';

/** Where a visitor's own choice of theme is kept. The inline script in config/csp.js reads it too. */
export const THEME_CHOICE_KEY = 'themeChoice';

interface ThemeContextType {
  theme: Theme;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  // Read the initial theme synchronously from the DOM class that was set by
  // the inline script in _document.tsx, so SSR and first client render match.
  const [theme, setTheme] = useState<Theme>(() => {
    if (typeof document !== 'undefined') {
      return document.documentElement.classList.contains('dark') ? 'dark' : 'light';
    }
    return 'light';
  });

  // ⚠️ LIGHT IS THE DEFAULT, ON EVERY PAGE. The site is dark only for a visitor who chose dark
  //    with the control, and that choice is the one thing stored. The device's dark-mode setting
  //    is not consulted: it used to be, and then written to storage as if it had been chosen, so
  //    the old key ('theme') cannot tell a choice from a guess and is no longer read.
  useEffect(() => {
    setTheme(localStorage.getItem(THEME_CHOICE_KEY) === 'dark' ? 'dark' : 'light');
  }, []);

  // Keep the DOM class in sync when the theme changes.
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => {
      const next = prev === 'light' ? 'dark' : 'light';
      localStorage.setItem(THEME_CHOICE_KEY, next);
      return next;
    });
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}