/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['class'],
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        app: 'rgb(var(--bg-app) / <alpha-value>)',
        card: {
          DEFAULT: 'rgb(var(--bg-card) / <alpha-value>)',
          foreground: 'rgb(var(--text-main) / <alpha-value>)',
        },
        muted: {
          DEFAULT: 'rgb(var(--bg-muted) / <alpha-value>)',
          foreground: 'rgb(var(--text-secondary) / <alpha-value>)',
        },
        border: 'rgb(var(--border-subtle) / <alpha-value>)',
        main: 'rgb(var(--text-main) / <alpha-value>)',
        secondary: 'rgb(var(--text-secondary) / <alpha-value>)',
        primary: {
          DEFAULT: 'rgb(var(--color-primary) / <alpha-value>)',
          foreground: 'rgb(var(--color-primary-foreground) / <alpha-value>)',
        },
        ai: {
          DEFAULT: 'rgb(var(--color-ai) / <alpha-value>)',
          foreground: 'rgb(var(--color-ai-foreground) / <alpha-value>)',
        },
        correct: {
          DEFAULT: 'rgb(var(--color-correct) / <alpha-value>)',
        },
        adjust: {
          DEFAULT: 'rgb(var(--color-adjust) / <alpha-value>)',
        },
        unsafe: {
          DEFAULT: 'rgb(var(--color-unsafe) / <alpha-value>)',
        },
      },
      borderRadius: {
        xl: '0.875rem',
        '2xl': '1.125rem',
      },
      boxShadow: {
        card: '0 1px 3px 0 rgb(16 42 51 / 0.06), 0 1px 2px -1px rgb(16 42 51 / 0.04)',
        'card-hover': '0 10px 25px -5px rgb(16 42 51 / 0.08), 0 4px 10px -6px rgb(16 42 51 / 0.05)',
      },
    },
  },
  plugins: [],
};
