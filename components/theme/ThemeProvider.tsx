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
  // ⚠️ LIGHT IS THE DEFAULT, ON EVERY PAGE. The site is dark only for a visitor who chose dark
  //    with the control, and that choice is the one thing stored. The device's dark-mode setting
  //    is not consulted: it used to be, and then written to storage as if it had been chosen, so
  //    the old key ('theme') cannot tell a choice from a guess and is no longer read.
  //
  // The state starts as 'light' on the server and in the browser alike, and the choice is read
  // once mounted. Reading the <html> class for the first render made the two disagree for anyone
  // who had chosen dark, and React threw the page away over the control's own label. The inline
  // script (config/csp.js) has already put the class on <html> by then, so nothing flashes.
  const [theme, setTheme] = useState<Theme>('light');

  /** The one place the <html> class is written from React. */
  const apply = (next: Theme) => {
    document.documentElement.classList.toggle('dark', next === 'dark');
  };

  useEffect(() => {
    const chosen: Theme = localStorage.getItem(THEME_CHOICE_KEY) === 'dark' ? 'dark' : 'light';
    apply(chosen);
    setTheme(chosen);
  }, []);

  const toggleTheme = () => {
    const next: Theme = theme === 'light' ? 'dark' : 'light';
    localStorage.setItem(THEME_CHOICE_KEY, next);
    apply(next);
    setTheme(next);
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