import React from 'react';
import { Card } from '@/components/ui/Card';
import { cn } from '@/lib/utils';

export function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  accent = 'primary',
  className,
  onClick,
  active = false,
}) {
  const accentStyles = {
    primary: 'bg-primary/12 text-primary',
    ai: 'bg-ai/12 text-ai',
    correct: 'bg-correct/12 text-correct',
    adjust: 'bg-adjust/12 text-adjust',
    unsafe: 'bg-unsafe/12 text-unsafe',
  };

  return (
    <Card
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      aria-pressed={onClick ? active : undefined}
      onClick={onClick}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onClick();
              }
            }
          : undefined
      }
      className={cn(
        'p-5 transition-all hover:shadow-card-hover',
        onClick && 'cursor-pointer select-none hover:border-primary/50',
        active && 'border-primary bg-primary/5 ring-2 ring-primary/30',
        className
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1.5">
          <p className="text-sm font-medium text-secondary">{title}</p>
          <p className="font-display text-3xl font-extrabold tracking-tight text-main">{value}</p>
        </div>
        {Icon && (
          <div className={cn('flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl', accentStyles[accent])}>
            <Icon className="h-6 w-6" aria-hidden="true" />
          </div>
        )}
      </div>
      {(subtitle || trend || onClick) && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs font-medium">
          <div className="flex flex-wrap items-center gap-2">
            {trend && (
              <span className="rounded-full bg-correct/12 px-2.5 py-0.5 font-semibold text-correct">
                {trend}
              </span>
            )}
            {subtitle && <span className="text-secondary">{subtitle}</span>}
          </div>
          {onClick && (
            <span className="text-[11px] font-semibold text-primary">
              {active ? 'Hide details ▲' : 'View details ▼'}
            </span>
          )}
        </div>
      )}
    </Card>
  );
}

export function DemoBanner({ message, className }) {
  return (
    <div
      role="status"
      className={cn(
        'flex flex-wrap items-center justify-between gap-2 rounded-xl border border-ai/30 bg-ai/10 px-4 py-2.5 text-xs font-medium text-main sm:text-sm',
        className
      )}
    >
      <div className="flex items-center gap-2">
        <span className="inline-flex h-2.5 w-2.5 shrink-0 rounded-full bg-ai" aria-hidden="true" />
        <span>
          <strong className="font-semibold text-ai">Demo Prototype Mode:</strong>{' '}
          {message ||
            'Showing realistic fictional data. AI vision, X-ray screening, IoT sensors and Supabase backend are architectural placeholders.'}
        </span>
      </div>
    </div>
  );
}

export function PageHeader({ title, description, actions, badge }) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="space-y-1">
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-main sm:text-3xl">
            {title}
          </h1>
          {badge}
        </div>
        {description && <p className="max-w-2xl text-sm text-secondary sm:text-base">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
    </div>
  );
}
