import React from 'react';
import { Sparkles, CheckCircle2, AlertTriangle, ShieldAlert } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { StatusBadge } from '@/components/common/StatusBadge';
import { cn } from '@/lib/utils';

export function FeedbackPanel({
  title = 'AI Posture Feedback',
  subtitle = 'Simulated computer-vision coaching guidance',
  items = [],
  className,
}) {
  const iconMap = {
    correct: { icon: CheckCircle2, color: 'text-correct bg-correct/12' },
    adjust: { icon: AlertTriangle, color: 'text-adjust bg-adjust/12' },
    unsafe: { icon: ShieldAlert, color: 'text-unsafe bg-unsafe/12' },
    ai: { icon: Sparkles, color: 'text-ai bg-ai/12' },
  };

  return (
    <Card className={cn('border-ai/25', className)}>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-ai/12 text-ai">
              <Sparkles className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <CardTitle>{title}</CardTitle>
              <CardDescription>{subtitle}</CardDescription>
            </div>
          </div>
          <StatusBadge status="ai" label="Simulated AI" />
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {items.map((item, idx) => {
          const cfg = iconMap[item.status] || iconMap.ai;
          const Icon = cfg.icon;
          return (
            <div
              key={idx}
              className="flex items-start gap-3 rounded-xl border border-border bg-app/70 p-3.5"
            >
              <div className={cn('mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl', cfg.color)}>
                <Icon className="h-4.5 w-4.5" aria-hidden="true" />
              </div>
              <div className="min-w-0 flex-1 space-y-0.5">
                <p className="text-sm font-semibold text-main">{item.title}</p>
                <p className="text-sm text-secondary">{item.message}</p>
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
