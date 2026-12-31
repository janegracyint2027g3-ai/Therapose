import React, { createContext, useContext, useEffect, useState } from 'react';

const ThemeContext = createContext(null);

const STORAGE_KEYS = {
  THEME: 'therapose_theme',
  TEXT_SIZE: 'therapose_text_size',
  REDUCED_MOTION: 'therapose_reduced_motion',
  HIGH_CONTRAST_BORDERS: 'therapose_high_contrast_borders',
};

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.THEME);
    if (saved === 'dark' || saved === 'light') return saved;
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
    return 'light';
  });

  const [textSize, setTextSize] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.TEXT_SIZE);
    return ['normal', 'large', 'xlarge'].includes(saved) ? saved : 'normal';
  });

  const [reducedMotion, setReducedMotion] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.REDUCED_MOTION);
    if (saved !== null) return saved === 'true';
    return window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)').matches : false;
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem(STORAGE_KEYS.THEME, theme);
  }, [theme]);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('text-size-normal', 'text-size-large', 'text-size-xlarge');
    root.classList.add(`text-size-${textSize}`);
    localStorage.setItem(STORAGE_KEYS.TEXT_SIZE, textSize);
  }, [textSize]);

  useEffect(() => {
    const root = document.documentElement;
    if (reducedMotion) {
      root.classList.add('reduce-motion');
    } else {
      root.classList.remove('reduce-motion');
    }
    localStorage.setItem(STORAGE_KEYS.REDUCED_MOTION, String(reducedMotion));
  }, [reducedMotion]);

  const toggleTheme = () => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));

  const chartColors =
    theme === 'dark'
      ? {
          primary: '#2DD4BF',
          ai: '#A5B4FC',
          correct: '#4ADE80',
          adjust: '#FBBF24',
          unsafe: '#F87171',
          text: '#E6F0F2',
          secondary: '#9DB2BA',
          card: '#162329',
          border: '#263A43',
          grid: '#263A43',
        }
      : {
          primary: '#0F766E',
          ai: '#4F46E5',
          correct: '#15803D',
          adjust: '#B45309',
          unsafe: '#B91C1C',
          text: '#102A33',
          secondary: '#4F6670',
          card: '#FFFFFF',
          border: '#D6E2E6',
          grid: '#E4ECEF',
        };

  return (
    <ThemeContext.Provider
      value={{
        theme,
        setTheme,
        toggleTheme,
        textSize,
        setTextSize,
        reducedMotion,
        setReducedMotion,
        chartColors,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within a ThemeProvider');
  return ctx;
}
