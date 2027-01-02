import React, { useEffect, useRef, useState } from 'react';
import { Play, Pause, Film, Loader2, RotateCcw } from 'lucide-react';
import { useExerciseAssignments } from '@/contexts/ExerciseAssignmentContext';
import { formatDuration } from '@/services/videoAnalysisService';
import { cn } from '@/lib/utils';

/**
 * Reusable player for therapist-assigned exercise videos.
 * - Resolves real uploaded/recorded Blobs from IndexedDB automatically.
 * - Falls back to an interactive demonstration player for seeded demo cards.
 * - Invokes `onPlayTracked` the first time playback starts so view tracking updates cleanly.
 */
export function AssignedVideoPlayer({
  assignment,
  onPlayTracked,
  compact = false,
  className,
}) {
  const { resolveVideoUrl } = useExerciseAssignments();
  const videoRef = useRef(null);
  const trackedRef = useRef(false);

  const [videoUrl, setVideoUrl] = useState(null);
  const [loadingUrl, setLoadingUrl] = useState(Boolean(assignment?.videoAssetId));
  const [isPlaying, setIsPlaying] = useState(false);

  // Interactive demo playback state (used only for seeded demo assignments without an uploaded blob)
  const demoTotal = assignment?.videoDurationSeconds || 30;
  const [demoElapsed, setDemoElapsed] = useState(0);

  useEffect(() => {
    let active = true;
    trackedRef.current = false;
    setIsPlaying(false);
    setDemoElapsed(0);

    if (!assignment?.videoAssetId) {
      setVideoUrl(null);
      setLoadingUrl(false);
      return undefined;
    }

    setLoadingUrl(true);
    resolveVideoUrl(assignment)
      .then((url) => {
        if (active) {
          setVideoUrl(url);
          setLoadingUrl(false);
        }
      })
      .catch(() => {
        if (active) {
          setVideoUrl(null);
          setLoadingUrl(false);
        }
      });

    return () => {
      active = false;
    };
  }, [assignment, resolveVideoUrl]);

  useEffect(() => {
    if (videoUrl || !isPlaying) return undefined;
    const timer = setInterval(() => {
      setDemoElapsed((prev) => {
        if (prev + 1 >= demoTotal) {
          setIsPlaying(false);
          return demoTotal;
        }
        return prev + 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [videoUrl, isPlaying, demoTotal]);

  const notifyPlay = () => {
    if (!trackedRef.current) {
      trackedRef.current = true;
      onPlayTracked?.(assignment);
    }
  };

  const handleToggleRealVideo = () => {
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) {
      el.play().catch(() => {});
    } else {
      el.pause();
    }
  };

  const handleToggleDemo = () => {
    if (!isPlaying) {
      if (demoElapsed >= demoTotal) setDemoElapsed(0);
      notifyPlay();
      setIsPlaying(true);
    } else {
      setIsPlaying(false);
    }
  };

  if (loadingUrl) {
    return (
      <div
        className={cn(
          'flex items-center justify-center rounded-xl border border-border bg-app text-secondary',
          compact ? 'h-44' : 'h-60',
          className
        )}
      >
        <div className="flex items-center gap-2 text-xs font-semibold">
          <Loader2 className="h-4 w-4 animate-spin text-primary" />
          <span>Loading exercise video…</span>
        </div>
      </div>
    );
  }

  if (videoUrl) {
    return (
      <div className={cn('space-y-2', className)}>
        <div className="relative overflow-hidden rounded-xl border border-border bg-black">
          <video
            ref={videoRef}
            src={videoUrl}
            poster={assignment.thumbnailUrl || undefined}
            controls
            playsInline
            onPlay={() => {
              setIsPlaying(true);
              notifyPlay();
            }}
            onPause={() => setIsPlaying(false)}
            onEnded={() => setIsPlaying(false)}
            aria-label={`Exercise video: ${assignment.exerciseName}`}
            className={cn('w-full bg-black object-contain', compact ? 'max-h-52' : 'max-h-80')}
          />
        </div>
        <div className="flex items-center justify-between gap-2 text-xs text-secondary">
          <button
            type="button"
            onClick={handleToggleRealVideo}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-app px-2.5 py-1 font-semibold text-main hover:border-primary/50 hover:text-primary"
          >
            {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            <span>{isPlaying ? 'Pause Video' : 'Play Video'}</span>
          </button>
          <span className="truncate font-medium">
            {assignment.videoSource === 'recorded' ? 'Recorded by Therapist' : 'Uploaded Video'}
            {assignment.videoDurationSeconds ? ` • ${formatDuration(assignment.videoDurationSeconds)}` : ''}
          </span>
        </div>
      </div>
    );
  }

  // Interactive demo preview player for seeded assignments without an uploaded binary blob
  const pct = Math.min(100, Math.round((demoElapsed / demoTotal) * 100));

  return (
    <div
      className={cn(
        'relative flex flex-col justify-between overflow-hidden rounded-xl border border-border bg-gradient-to-br from-primary/15 via-app to-ai/15 p-4',
        compact ? 'min-h-[180px]' : 'min-h-[220px]',
        className
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-card/90 px-2.5 py-1 text-[11px] font-bold text-primary border border-border">
          <Film className="h-3.5 w-3.5" />
          <span>{assignment.exerciseCategory}</span>
        </span>
        <span className="rounded-full bg-card/90 px-2.5 py-1 text-[11px] font-semibold text-secondary border border-border tabular-nums">
          {formatDuration(demoElapsed)} / {formatDuration(demoTotal)}
        </span>
      </div>

      <div className="my-3 flex flex-col items-center justify-center text-center">
        <button
          type="button"
          onClick={handleToggleDemo}
          aria-label={isPlaying ? 'Pause demonstration video' : 'Play demonstration video'}
          className="flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition-transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-primary/40"
        >
          {isPlaying ? (
            <Pause className="h-6 w-6" />
          ) : (
            <Play className="ml-0.5 h-6 w-6" />
          )}
        </button>
        <p className="mt-2.5 text-xs font-bold text-main">
          {isPlaying
            ? `Playing demonstration: ${assignment.exerciseName}`
            : 'Click Play to preview guided exercise demo'}
        </p>
        <p className="mt-0.5 text-[11px] text-secondary">{assignment.fileName}</p>
      </div>

      <div className="space-y-1.5">
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-border">
          <div
            className="h-full rounded-full bg-primary transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>
        <div className="flex items-center justify-between text-[11px] text-secondary">
          <span>{isPlaying ? 'Demonstration active' : 'Demo preview clip'}</span>
          {demoElapsed > 0 && (
            <button
              type="button"
              onClick={() => {
                setDemoElapsed(0);
                setIsPlaying(false);
              }}
              className="inline-flex items-center gap-1 font-semibold text-primary hover:underline"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Restart</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
