import React from 'react';
import { Sun, Moon, Type } from 'lucide-react';
import { useTheme } from '@/contexts/ThemeContext';
import { cn } from '@/lib/utils';

export function ThemeToggle({ className, showLabel = false }) {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={`Switch to ${isDark ? 'light' : 'dark'} theme`}
      title={`Switch to ${isDark ? 'light' : 'dark'} theme`}
      className={cn(
        'inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-border bg-card px-3.5 text-sm font-semibold text-main transition-colors hover:bg-muted',
        className
      )}
    >
      {isDark ? (
        <Sun className="h-4 w-4 text-primary" aria-hidden="true" />
      ) : (
        <Moon className="h-4 w-4 text-primary" aria-hidden="true" />
      )}
      {showLabel && <span>{isDark ? 'Light Mode' : 'Dark Mode'}</span>}
    </button>
  );
}

export function TextSizeControl({ compact = false, className }) {
  const { textSize, setTextSize } = useTheme();
  const options = [
    { id: 'normal', label: 'A', desc: 'Standard text size' },
    { id: 'large', label: 'A+', desc: 'Large text size' },
    { id: 'xlarge', label: 'A++', desc: 'Extra-large text size' },
  ];

  return (
    <div
      className={cn(
        'inline-flex items-center gap-1 rounded-xl border border-border bg-card p-1',
        className
      )}
      role="group"
      aria-label="Adjust text size"
    >
      {!compact && (
        <Type className="ml-2 mr-1 h-4 w-4 text-secondary" aria-hidden="true" />
      )}
      {options.map((opt) => {
        const active = textSize === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => setTextSize(opt.id)}
            aria-label={opt.desc}
            aria-pressed={active}
            title={opt.desc}
            className={cn(
              'h-9 min-w-[38px] rounded-lg px-2 text-xs font-bold transition-colors',
              active
                ? 'bg-primary text-primary-foreground shadow-sm'
                : 'text-secondary hover:bg-muted hover:text-main'
            )}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
