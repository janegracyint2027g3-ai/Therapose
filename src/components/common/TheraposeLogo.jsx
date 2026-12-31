import React from 'react';
import { cn } from '@/lib/utils';

/**
 * Original THERAPOSE SVG Brand Logo combining:
 * - Medical cross
 * - AI neural network connected digital nodes
 * - Subtle human posture / movement arc
 */
export function TheraposeLogo({ className, showWordmark = true, subtitle, size = 'md' }) {
  const sizes = {
    sm: 'h-9 w-9',
    md: 'h-11 w-11',
    lg: 'h-14 w-14',
  };

  return (
    <div className={cn('inline-flex items-center gap-3 select-none', className)}>
      <div
        className={cn(
          'relative flex shrink-0 items-center justify-center rounded-2xl bg-primary shadow-sm ring-1 ring-primary/20',
          sizes[size]
        )}
        aria-hidden="true"
      >
        <svg viewBox="0 0 64 64" fill="none" className="h-full w-full p-1.5">
          {/* Subtle human posture movement arc */}
          <path
            d="M14 46C19 33 25 26 32 26C39 26 45 33 50 46"
            className="stroke-ai"
            strokeWidth="2.8"
            strokeLinecap="round"
            opacity="0.7"
          />
          {/* Medical cross */}
          <rect
            x="27"
            y="12"
            width="10"
            height="40"
            rx="3.5"
            className="fill-primary-foreground"
          />
          <rect
            x="12"
            y="27"
            width="40"
            height="10"
            rx="3.5"
            className="fill-primary-foreground"
          />
          {/* AI neural network links */}
          <path
            d="M19 19L32 32L45 19M32 32L19 45M32 32L45 45"
            className="stroke-ai"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          {/* AI connected digital nodes */}
          <circle cx="32" cy="32" r="4.2" className="fill-ai" />
          <circle cx="19" cy="19" r="3" className="fill-primary-foreground stroke-ai" strokeWidth="1.8" />
          <circle cx="45" cy="19" r="3" className="fill-primary-foreground stroke-ai" strokeWidth="1.8" />
          <circle cx="19" cy="45" r="3" className="fill-primary-foreground stroke-ai" strokeWidth="1.8" />
          <circle cx="45" cy="45" r="3" className="fill-primary-foreground stroke-ai" strokeWidth="1.8" />
        </svg>
      </div>

      {showWordmark && (
        <div className="flex flex-col leading-tight">
          <span className="font-display text-lg font-extrabold tracking-tight text-main">
            THERA<span className="text-primary">POSE</span>
          </span>
          {subtitle !== false && (
            <span className="text-xs font-medium text-secondary">
              {subtitle || 'AI Physiotherapy Assistant'}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
