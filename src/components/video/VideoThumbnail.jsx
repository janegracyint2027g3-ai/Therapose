import React from 'react';
import { Play, Video, Camera } from 'lucide-react';
import { formatDuration } from '@/services/videoAnalysisService';
import { useTheme } from '@/contexts/ThemeContext';

/**
 * Displays a captured video thumbnail when available, or a clean themed
 * posture-silhouette thumbnail placeholder for demo submissions.
 */
export function VideoThumbnail({ video, className = 'h-44' }) {
  const { chartColors } = useTheme();
  const statusColor =
    video?.postureStatus === 'unsafe'
      ? chartColors.unsafe
      : video?.postureStatus === 'adjust'
        ? chartColors.adjust
        : video?.postureStatus === 'correct'
          ? chartColors.correct
          : chartColors.ai;

  return (
    <div
      className={`relative flex w-full items-center justify-center overflow-hidden rounded-xl border border-border bg-app ${className}`}
    >
      {video?.thumbnailUrl ? (
        <img
          src={video.thumbnailUrl}
          alt={`Thumbnail for ${video.exerciseName}`}
          className="h-full w-full object-cover"
        />
      ) : (
        <>
          <svg
            className="absolute inset-0 h-full w-full opacity-35"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <defs>
              <pattern id={`thumb-grid-${video?.id}`} width="22" height="22" patternUnits="userSpaceOnUse">
                <path
                  d="M 22 0 L 0 0 0 22"
                  fill="none"
                  stroke={chartColors.border}
                  strokeWidth="0.8"
                />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill={`url(#thumb-grid-${video?.id})`} />
          </svg>
          <svg viewBox="0 0 180 120" className="relative z-10 h-[78%] w-auto" aria-hidden="true">
            <g stroke={chartColors.ai} strokeWidth="3.2" strokeLinecap="round">
              <line x1="90" y1="30" x2="90" y2="66" />
              <line x1="68" y1="42" x2="112" y2="42" />
              <line x1="68" y1="42" x2="54" y2="64" />
              <line x1="112" y1="42" x2="128" y2="60" />
              <line x1="78" y1="66" x2="102" y2="66" />
              <line x1="78" y1="66" x2="72" y2="102" />
              <line x1="102" y1="66" x2="114" y2="86" stroke={statusColor} />
              <line x1="114" y1="86" x2="128" y2="102" stroke={statusColor} />
            </g>
            <circle cx="90" cy="18" r="10" fill={chartColors.card} stroke={chartColors.ai} strokeWidth="2.8" />
            <circle cx="114" cy="86" r="5" fill={statusColor} />
          </svg>
        </>
      )}

      {/* Subtle play indicator */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-main/5">
        <span className="flex h-11 w-11 items-center justify-center rounded-full border border-border bg-card/90 text-primary shadow-md backdrop-blur-sm">
          <Play className="ml-0.5 h-5 w-5 fill-current" aria-hidden="true" />
        </span>
      </div>

      {/* Source pill */}
      <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full border border-border bg-card/90 px-2.5 py-0.5 text-[11px] font-semibold text-main backdrop-blur-sm">
        {video?.source === 'recorded' ? (
          <Camera className="h-3 w-3 text-primary" aria-hidden="true" />
        ) : (
          <Video className="h-3 w-3 text-ai" aria-hidden="true" />
        )}
        {video?.source === 'recorded' ? 'Recorded' : 'Uploaded'}
      </span>

      {/* Duration pill */}
      <span className="absolute bottom-2.5 right-2.5 rounded-md bg-main/80 px-2 py-0.5 text-[11px] font-bold tabular-nums text-app">
        {formatDuration(video?.duration)}
      </span>
    </div>
  );
}
