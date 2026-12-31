import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Camera,
  CameraOff,
  Circle,
  Pause,
  Play,
  Square,
  RotateCcw,
  CheckCircle2,
  ShieldAlert,
  RefreshCw,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import {
  formatDuration,
  getPreferredRecorderMimeType,
  generateVideoThumbnail,
} from '@/services/videoAnalysisService';

/**
 * Accessible Camera Video Recorder using browser MediaDevices & MediaRecorder APIs.
 * - Explicitly requests permission only when the user clicks "Enable Camera".
 * - Gracefully handles permission denial, missing cameras, busy devices, and unsupported browsers.
 * - Always stops and releases camera tracks on stop, retake, or component unmount.
 */
export function VideoRecorder({ onVideoReady, selectedVideo, onClear }) {
  const liveVideoRef = useRef(null);
  const streamRef = useRef(null);
  const recorderRef = useRef(null);
  const chunksRef = useRef([]);
  const timerRef = useRef(null);

  const [cameraState, setCameraState] = useState('idle'); // idle | requesting | live | error
  const [recordState, setRecordState] = useState('idle'); // idle | recording | paused | stopped
  const [facingMode, setFacingMode] = useState('user');
  const [seconds, setSeconds] = useState(0);
  const [pauseSupported, setPauseSupported] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [isPreparing, setIsPreparing] = useState(false);

  const stopTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const stopStream = useCallback(() => {
    stopTimer();
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      try {
        recorderRef.current.stop();
      } catch {
        // Ignore already-stopped recorder
      }
    }
    recorderRef.current = null;

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => {
        track.stop();
      });
      streamRef.current = null;
    }

    if (liveVideoRef.current) {
      liveVideoRef.current.srcObject = null;
    }
  }, [stopTimer]);

  // Guaranteed cleanup when leaving the page or unmounting
  useEffect(() => {
    return () => {
      stopStream();
    };
  }, [stopStream]);

  // Attach stream whenever live video element mounts
  useEffect(() => {
    if (cameraState === 'live' && liveVideoRef.current && streamRef.current) {
      liveVideoRef.current.srcObject = streamRef.current;
      liveVideoRef.current.play().catch(() => {
        // Ignore autoplay restrictions on muted preview
      });
    }
  }, [cameraState]);

  const startTimer = useCallback(() => {
    stopTimer();
    timerRef.current = setInterval(() => {
      setSeconds((prev) => prev + 1);
    }, 1000);
  }, [stopTimer]);

  const enableCamera = async (requestedFacing = facingMode) => {
    setErrorMsg('');

    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices ||
      !navigator.mediaDevices.getUserMedia
    ) {
      setCameraState('error');
      setErrorMsg(
        'Your browser does not support camera recording here. Please use the Upload Video option instead, or open THERAPOSE in a modern Chrome, Edge, or Safari browser.'
      );
      return;
    }

    if (typeof window.MediaRecorder === 'undefined') {
      setCameraState('error');
      setErrorMsg(
        'Video recording (MediaRecorder) is not supported in this browser. Please use Upload Video to select a recorded clip.'
      );
      return;
    }

    stopStream();
    setCameraState('requesting');

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: requestedFacing },
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      });

      streamRef.current = stream;
      setFacingMode(requestedFacing);
      setCameraState('live');
      setRecordState('idle');
      setSeconds(0);
    } catch (err) {
      setCameraState('error');
      const name = err?.name || '';
      if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
        setErrorMsg(
          'Camera permission was denied. Please allow camera access in your browser address bar, or switch to Upload Video to choose a saved clip.'
        );
      } else if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
        setErrorMsg(
          'No camera was found on this device. Please connect a webcam or use the Upload Video tab instead.'
        );
      } else if (name === 'NotReadableError' || name === 'TrackStartError') {
        setErrorMsg(
          'Your camera is currently being used by another app (such as Zoom or Teams). Close that app and try again.'
        );
      } else {
        setErrorMsg(
          'We could not start your camera right now. You can try again or upload a video from your device.'
        );
      }
    }
  };

  const handleStartRecording = () => {
    if (!streamRef.current) return;
    setErrorMsg('');
    chunksRef.current = [];

    try {
      const mimeType = getPreferredRecorderMimeType();
      const options = mimeType ? { mimeType } : undefined;
      const recorder = new MediaRecorder(streamRef.current, options);
      setPauseSupported(typeof recorder.pause === 'function');

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      recorder.onstop = async () => {
        stopTimer();
        setIsPreparing(true);
        const finalType = mimeType || recorder.mimeType || 'video/webm';
        const blob = new Blob(chunksRef.current, { type: finalType });
        chunksRef.current = [];

        // Stop camera tracks immediately after recording completes
        if (streamRef.current) {
          streamRef.current.getTracks().forEach((track) => track.stop());
          streamRef.current = null;
        }
        if (liveVideoRef.current) {
          liveVideoRef.current.srcObject = null;
        }
        setCameraState('idle');
        setRecordState('stopped');

        const ext = finalType.includes('mp4') ? 'mp4' : 'webm';
        const fileName = `therapose_recording_${new Date()
          .toISOString()
          .slice(0, 19)
          .replace(/[:T]/g, '-')}.${ext}`;
        const file = new File([blob], fileName, { type: finalType });
        const videoUrl = URL.createObjectURL(blob);
        const thumbnailUrl = await generateVideoThumbnail(blob);

        setIsPreparing(false);
        onVideoReady?.({
          file,
          videoUrl,
          thumbnailUrl,
          fileName,
          fileSize: blob.size,
          duration: seconds,
          source: 'recorded',
        });
      };

      recorder.onerror = () => {
        stopTimer();
        setRecordState('idle');
        setErrorMsg('Recording interrupted unexpectedly. Please try recording again.');
      };

      recorderRef.current = recorder;
      setSeconds(0);
      recorder.start(250);
      setRecordState('recording');
      startTimer();
    } catch {
      setErrorMsg('Unable to start recording on this browser. Please try uploading a video instead.');
    }
  };

  const handlePauseRecording = () => {
    const rec = recorderRef.current;
    if (!rec || rec.state !== 'recording' || !pauseSupported) return;
    try {
      rec.pause();
      stopTimer();
      setRecordState('paused');
    } catch {
      setPauseSupported(false);
    }
  };

  const handleResumeRecording = () => {
    const rec = recorderRef.current;
    if (!rec || rec.state !== 'paused') return;
    try {
      rec.resume();
      setRecordState('recording');
      startTimer();
    } catch {
      // Ignore unsupported resume
    }
  };

  const handleStopRecording = () => {
    const rec = recorderRef.current;
    if (!rec || rec.state === 'inactive') {
      stopStream();
      setCameraState('idle');
      setRecordState('idle');
      return;
    }
    try {
      rec.stop();
    } catch {
      stopStream();
      setCameraState('idle');
      setRecordState('idle');
    }
  };

  const handleCancelCamera = () => {
    stopStream();
    setCameraState('idle');
    setRecordState('idle');
    setSeconds(0);
    setErrorMsg('');
  };

  const handleRetake = () => {
    onClear?.();
    setRecordState('idle');
    setSeconds(0);
    enableCamera(facingMode);
  };

  const handleSwitchFacing = () => {
    const next = facingMode === 'user' ? 'environment' : 'user';
    enableCamera(next);
  };

  // Preview state after recording is complete
  if (selectedVideo && selectedVideo.source === 'recorded') {
    return (
      <div className="space-y-4">
        <div className="overflow-hidden rounded-2xl border border-border bg-app">
          <video
            src={selectedVideo.videoUrl}
            controls
            playsInline
            aria-label="Recorded exercise video preview"
            className="max-h-[420px] w-full bg-black object-contain"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-correct/30 bg-correct/10 p-4">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="h-6 w-6 shrink-0 text-correct" aria-hidden="true" />
            <div>
              <p className="text-sm font-bold text-main">Recording ready for submission</p>
              <p className="text-xs text-secondary">
                Duration: <strong className="text-main">{formatDuration(selectedVideo.duration)}</strong>
                {' • '}Camera has been turned off automatically.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="default" onClick={handleRetake}>
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Retake Recording</span>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Camera viewport */}
      <div className="relative flex min-h-[300px] sm:min-h-[360px] flex-col items-center justify-center overflow-hidden rounded-2xl border border-border bg-app">
        {cameraState === 'live' ? (
          <>
            <video
              ref={liveVideoRef}
              muted
              playsInline
              autoPlay
              aria-label="Live camera preview"
              className={`h-[340px] w-full object-cover sm:h-[400px] ${
                facingMode === 'user' ? 'scale-x-[-1]' : ''
              }`}
            />

            {/* Top recording status overlay */}
            <div className="absolute left-3 right-3 top-3 flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card/90 px-3.5 py-1.5 text-sm font-bold text-main shadow-sm backdrop-blur-sm">
                <span
                  className={`h-3 w-3 rounded-full ${
                    recordState === 'recording'
                      ? 'animate-pulse bg-unsafe'
                      : recordState === 'paused'
                        ? 'bg-adjust'
                        : 'bg-correct'
                  }`}
                  aria-hidden="true"
                />
                <span>
                  {recordState === 'recording'
                    ? 'Recording'
                    : recordState === 'paused'
                      ? 'Paused'
                      : 'Camera Ready'}
                </span>
                {(recordState === 'recording' || recordState === 'paused') && (
                  <span className="ml-1 tabular-nums text-primary">
                    {formatDuration(seconds)}
                  </span>
                )}
              </div>

              {recordState === 'idle' && (
                <button
                  type="button"
                  onClick={handleSwitchFacing}
                  aria-label="Switch front or rear camera"
                  className="inline-flex h-10 items-center gap-1.5 rounded-full border border-border bg-card/90 px-3.5 text-xs font-semibold text-main shadow-sm backdrop-blur-sm hover:bg-muted"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Flip Camera</span>
                </button>
              )}
            </div>

            {/* Gentle framing guide when idle */}
            {recordState === 'idle' && (
              <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex justify-center">
                <p className="rounded-full bg-card/90 px-4 py-1.5 text-center text-xs font-semibold text-main shadow-sm backdrop-blur-sm">
                  Step back slightly so your full joint movement fits clearly in frame.
                </p>
              </div>
            )}
          </>
        ) : (
          <div className="flex max-w-md flex-col items-center gap-4 p-8 text-center">
            <div
              className={`flex h-16 w-16 items-center justify-center rounded-2xl ${
                cameraState === 'error'
                  ? 'bg-unsafe/12 text-unsafe'
                  : 'bg-primary/12 text-primary'
              }`}
            >
              {cameraState === 'error' ? (
                <CameraOff className="h-8 w-8" aria-hidden="true" />
              ) : (
                <Camera className="h-8 w-8" aria-hidden="true" />
              )}
            </div>

            <div className="space-y-1.5">
              <h3 className="font-display text-xl font-bold text-main">
                {cameraState === 'requesting'
                  ? 'Waiting for camera permission…'
                  : isPreparing
                    ? 'Preparing your video preview…'
                    : cameraState === 'error'
                      ? 'Camera unavailable'
                      : 'Record with your device camera'}
              </h3>
              <p className="text-sm text-secondary">
                {cameraState === 'requesting'
                  ? 'Please click "Allow" in your browser prompt to turn on the camera.'
                  : isPreparing
                    ? 'Saving your recording locally inside this browser tab.'
                    : 'We only turn on your camera when you click the button below. You can pause or stop at any time.'}
              </p>
            </div>

            {cameraState !== 'requesting' && !isPreparing && (
              <Button size="lg" onClick={() => enableCamera(facingMode)}>
                <Camera className="h-5 w-5" aria-hidden="true" />
                <span>{cameraState === 'error' ? 'Try Camera Again' : 'Enable Camera'}</span>
              </Button>
            )}
          </div>
        )}
      </div>

      {/* Friendly error notice */}
      {errorMsg && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-unsafe/30 bg-unsafe/10 p-4 text-sm text-main"
        >
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-unsafe" aria-hidden="true" />
          <div>
            <p className="font-bold text-unsafe">Camera Notice</p>
            <p className="mt-0.5 text-main">{errorMsg}</p>
          </div>
        </div>
      )}

      {/* Large accessible recording controls */}
      {cameraState === 'live' && (
        <div className="flex flex-wrap items-center justify-center gap-3">
          {recordState === 'idle' && (
            <>
              <Button size="lg" onClick={handleStartRecording} className="min-w-[190px]">
                <Circle className="h-4 w-4 fill-current" aria-hidden="true" />
                <span>Start Recording</span>
              </Button>
              <Button size="lg" variant="outline" onClick={handleCancelCamera}>
                <CameraOff className="h-4 w-4" aria-hidden="true" />
                <span>Turn Off Camera</span>
              </Button>
            </>
          )}

          {recordState === 'recording' && (
            <>
              {pauseSupported && (
                <Button size="lg" variant="adjust" onClick={handlePauseRecording} className="min-w-[160px]">
                  <Pause className="h-5 w-5" aria-hidden="true" />
                  <span>Pause</span>
                </Button>
              )}
              <Button size="lg" variant="unsafe" onClick={handleStopRecording} className="min-w-[170px]">
                <Square className="h-4 w-4 fill-current" aria-hidden="true" />
                <span>Stop Recording</span>
              </Button>
            </>
          )}

          {recordState === 'paused' && (
            <>
              <Button size="lg" onClick={handleResumeRecording} className="min-w-[160px]">
                <Play className="h-5 w-5" aria-hidden="true" />
                <span>Resume</span>
              </Button>
              <Button size="lg" variant="unsafe" onClick={handleStopRecording} className="min-w-[170px]">
                <Square className="h-4 w-4 fill-current" aria-hidden="true" />
                <span>Stop Recording</span>
              </Button>
            </>
          )}
        </div>
      )}

      <p className="text-center text-xs text-secondary">
        Privacy note: Your camera recording stays strictly inside your browser session in this demo prototype.
      </p>
    </div>
  );
}
