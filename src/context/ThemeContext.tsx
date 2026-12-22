
import React, { createContext, useContext, useEffect, useState } from 'react';

type Theme = 'light' | 'dark';

interface ThemeContextType {
  theme: Theme;
  toggleTheme: () => void;
  setTheme: (theme: Theme) => void;
}

const ThemeContext = createContext<ThemeContextType>({
  theme: 'light',
  toggleTheme: () => {},
  setTheme: () => {},
});

export const useTheme = () => useContext(ThemeContext);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  /**
   * The design system uses hardcoded Tailwind light-mode classes throughout
   * (bg-white, bg-slate-50, text-slate-900, etc.) with no dark: variants.
   * Forcing `light` gives a consistent, premium look on every page.
   * We clear any stale `dark` value from localStorage immediately.
   */
  const [theme] = useState<Theme>('light');

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove('dark');
    root.classList.add('light');
    // Clear any previously stored dark preference
    localStorage.removeItem('theme');
  }, []);

  // These are kept in the interface so existing callers don't break,
  // but they are intentionally no-ops — the theme is always light.
  const toggleTheme = () => {};
  const setTheme = (_: Theme) => {};

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};
