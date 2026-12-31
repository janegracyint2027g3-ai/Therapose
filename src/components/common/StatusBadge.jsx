import React from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  ShieldAlert,
  Sparkles,
  Clock,
  UploadCloud,
  Loader2,
  XCircle,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const STATUS_MAP = {
  correct: {
    label: 'Correct Posture',
    icon: CheckCircle2,
    classes: 'bg-correct/12 text-correct border-correct/30',
  },
  completed: {
    label: 'Analysis Completed',
    icon: CheckCircle2,
    classes: 'bg-correct/12 text-correct border-correct/30',
  },
  confirmed: {
    label: 'Confirmed',
    icon: CheckCircle2,
    classes: 'bg-correct/12 text-correct border-correct/30',
  },
  adjust: {
    label: 'Needs Adjustment',
    icon: AlertTriangle,
    classes: 'bg-adjust/12 text-adjust border-adjust/30',
  },
  in_progress: {
    label: 'In Progress',
    icon: Clock,
    classes: 'bg-adjust/12 text-adjust border-adjust/30',
  },
  uploaded: {
    label: 'Uploaded',
    icon: UploadCloud,
    classes: 'bg-primary/12 text-primary border-primary/30',
  },
  ready: {
    label: 'Ready for Analysis',
    icon: Clock,
    classes: 'bg-ai/12 text-ai border-ai/30',
  },
  processing: {
    label: 'Processing',
    icon: Loader2,
    classes: 'bg-adjust/12 text-adjust border-adjust/30',
    spin: true,
  },
  failed: {
    label: 'Failed',
    icon: XCircle,
    classes: 'bg-unsafe/12 text-unsafe border-unsafe/30',
  },
  pending: {
    label: 'Pending',
    icon: Clock,
    classes: 'bg-muted text-secondary border-border',
  },
  upcoming: {
    label: 'Upcoming',
    icon: Clock,
    classes: 'bg-primary/12 text-primary border-primary/30',
  },
  unsafe: {
    label: 'Unsafe Movement',
    icon: ShieldAlert,
    classes: 'bg-unsafe/12 text-unsafe border-unsafe/30',
  },
  ai: {
    label: 'AI Insight',
    icon: Sparkles,
    classes: 'bg-ai/12 text-ai border-ai/30',
  },
  needs_review: {
    label: 'Needs Review',
    icon: AlertTriangle,
    classes: 'bg-adjust/12 text-adjust border-adjust/30',
  },
  reviewed: {
    label: 'Reviewed',
    icon: CheckCircle2,
    classes: 'bg-correct/12 text-correct border-correct/30',
  },
  monitoring: {
    label: 'Monitoring',
    icon: Clock,
    classes: 'bg-primary/12 text-primary border-primary/30',
  },
};

export function StatusBadge({ status = 'correct', label, className, showIcon = true }) {
  const config = STATUS_MAP[status] || STATUS_MAP.correct;
  const Icon = config.icon;

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold tracking-wide',
        config.classes,
        className
      )}
    >
      {showIcon && (
        <Icon
          className={cn('h-3.5 w-3.5 shrink-0', config.spin && 'animate-spin')}
          aria-hidden="true"
        />
      )}
      <span>{label || config.label}</span>
    </span>
  );
}
