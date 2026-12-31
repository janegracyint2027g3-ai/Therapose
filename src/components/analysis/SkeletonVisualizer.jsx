import React from 'react';
import { useTheme } from '@/contexts/ThemeContext';
import { StatusBadge } from '@/components/common/StatusBadge';

/**
 * Clean, modern SVG human skeleton posture visualization placeholder.
 * Uses only official THERAPOSE theme tokens.
 */
export function SkeletonVisualizer({
  status = 'correct',
  activeJoint = 'Right Knee',
  kneeAngle = 112,
  shoulderAngle = 86,
  spineTilt = 4,
  label = 'Simulated Skeleton Overlay',
  heightClass = 'h-80',
}) {
  const { chartColors } = useTheme();

  const statusColor =
    status === 'unsafe'
      ? chartColors.unsafe
      : status === 'adjust'
        ? chartColors.adjust
        : chartColors.correct;

  const badgeLabel =
    status === 'unsafe'
      ? 'Unsafe Movement'
      : status === 'adjust'
        ? 'Needs Adjustment'
        : 'Correct Posture';

  return (
    <div
      className={`relative flex w-full flex-col items-center justify-center overflow-hidden rounded-2xl border border-border bg-app ${heightClass}`}
      aria-label="Simulated AI posture skeleton overlay"
    >
      {/* Subtle measurement grid */}
      <svg
        className="absolute inset-0 h-full w-full opacity-40"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <pattern id="pose-grid" width="28" height="28" patternUnits="userSpaceOnUse">
            <path
              d="M 28 0 L 0 0 0 28"
              fill="none"
              stroke={chartColors.border}
              strokeWidth="0.9"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#pose-grid)" />
      </svg>

      {/* Top overlay chips */}
      <div className="absolute left-3 right-3 top-3 flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-ai/30 bg-card/90 px-3 py-1 text-xs font-semibold text-ai backdrop-blur-sm">
          <span className="h-2 w-2 rounded-full bg-ai" />
          {label}
        </span>
        <StatusBadge status={status} label={badgeLabel} className="bg-card/90 backdrop-blur-sm" />
      </div>

      {/* Skeleton SVG */}
      <svg viewBox="0 0 260 280" className="relative z-10 h-[82%] w-auto" role="img" aria-label="Human joint posture diagram">
        {/* Highlight halo around active joint */}
        <circle
          cx={activeJoint.toLowerCase().includes('shoulder') ? 168 : activeJoint.toLowerCase().includes('spine') ? 130 : 152}
          cy={activeJoint.toLowerCase().includes('shoulder') ? 92 : activeJoint.toLowerCase().includes('spine') ? 128 : 206}
          r="24"
          fill={statusColor}
          opacity="0.16"
        />
        <circle
          cx={activeJoint.toLowerCase().includes('shoulder') ? 168 : activeJoint.toLowerCase().includes('spine') ? 130 : 152}
          cy={activeJoint.toLowerCase().includes('shoulder') ? 92 : activeJoint.toLowerCase().includes('spine') ? 128 : 206}
          r="15"
          fill="none"
          stroke={statusColor}
          strokeWidth="2"
          strokeDasharray="4 3"
        />

        {/* Skeleton bones */}
        <g stroke={chartColors.ai} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
          {/* Neck & Spine */}
          <line x1="130" y1="68" x2="130" y2="90" />
          <line x1="130" y1="90" x2={130 + spineTilt} y2="156" stroke={spineTilt > 12 ? chartColors.unsafe : chartColors.ai} />
          {/* Shoulders */}
          <line x1="92" y1="92" x2="168" y2="92" />
          {/* Left arm */}
          <line x1="92" y1="92" x2="72" y2="134" />
          <line x1="72" y1="134" x2="64" y2="174" />
          {/* Right arm */}
          <line x1="168" y1="92" x2="192" y2="128" />
          <line x1="192" y1="128" x2="206" y2="164" />
          {/* Hips */}
          <line x1={108 + spineTilt} y1="156" x2={152 + spineTilt} y2="156" />
          {/* Left leg */}
          <line x1={108 + spineTilt} y1="156" x2="104" y2="208" />
          <line x1="104" y1="208" x2="100" y2="254" />
          {/* Right leg (tracked) */}
          <line x1={152 + spineTilt} y1="156" x2="152" y2="206" stroke={statusColor} />
          <line x1="152" y1="206" x2="176" y2="246" stroke={statusColor} />
        </g>

        {/* Head */}
        <circle cx="130" cy="48" r="19" fill={chartColors.card} stroke={chartColors.ai} strokeWidth="3.5" />

        {/* Keypoints / joints */}
        {[
          [92, 92], [168, 92],
          [72, 134], [64, 174],
          [192, 128], [206, 164],
          [130, 90], [130 + spineTilt, 156],
          [108 + spineTilt, 156], [152 + spineTilt, 156],
          [104, 208], [100, 254],
          [152, 206], [176, 246],
        ].map(([x, y], i) => (
          <circle
            key={i}
            cx={x}
            cy={y}
            r={i === 12 ? 6.5 : 4.5}
            fill={i === 12 ? statusColor : chartColors.card}
            stroke={i === 12 ? chartColors.card : chartColors.primary}
            strokeWidth="2.5"
          />
        ))}

        {/* Live angle readout tag */}
        <g transform="translate(174, 192)">
          <rect width="68" height="28" rx="8" fill={chartColors.card} stroke={statusColor} strokeWidth="1.5" />
          <text
            x="34"
            y="18"
            textAnchor="middle"
            fontSize="12"
            fontWeight="700"
            fill={statusColor}
          >
            {kneeAngle}°
          </text>
        </g>
      </svg>

      {/* Bottom telemetry bar */}
      <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-center gap-3 text-xs font-semibold">
        <span className="rounded-lg border border-border bg-card/90 px-2.5 py-1 text-main backdrop-blur-sm">
          Knee: <strong className="text-primary">{kneeAngle}°</strong>
        </span>
        <span className="rounded-lg border border-border bg-card/90 px-2.5 py-1 text-main backdrop-blur-sm">
          Shoulder: <strong className="text-ai">{shoulderAngle}°</strong>
        </span>
        <span className="rounded-lg border border-border bg-card/90 px-2.5 py-1 text-main backdrop-blur-sm">
          Spine Tilt: <strong className={spineTilt > 12 ? 'text-unsafe' : 'text-correct'}>{spineTilt}°</strong>
        </span>
      </div>
    </div>
  );
}
