import React, { useRef, useState } from 'react';
import {
  UploadCloud,
  Film,
  Clock,
  HardDrive,
  RefreshCw,
  Trash2,
  ShieldAlert,
  CheckCircle2,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import {
  SUPPORTED_VIDEO_EXTENSIONS,
  MAX_VIDEO_FILE_SIZE_BYTES,
  validateVideoFile,
  formatBytes,
  formatDuration,
  extractVideoMetadata,
  generateVideoThumbnail,
} from '@/services/videoAnalysisService';

/**
 * Accessible drag-and-drop & file picker video uploader.
 * Displays preview, filename, duration, and file size with clear validation feedback.
 */
export function VideoUploader({ onVideoReady, selectedVideo, onClear }) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [readingMeta, setReadingMeta] = useState(false);

  const processFile = async (file) => {
    setErrorMsg('');
    const validation = validateVideoFile(file);
    if (!validation.valid) {
      setErrorMsg(validation.error);
      return;
    }

    setReadingMeta(true);
    try {
      const videoUrl = URL.createObjectURL(file);
      const [meta, thumbnailUrl] = await Promise.all([
        extractVideoMetadata(file),
        generateVideoThumbnail(file),
      ]);

      onVideoReady?.({
        file,
        videoUrl,
        thumbnailUrl,
        fileName: file.name,
        fileSize: file.size,
        duration: meta.duration ?? 0,
        source: 'uploaded',
      });
    } catch {
      setErrorMsg('We could not read this video file. Please try selecting another video.');
    } finally {
      setReadingMeta(false);
      if (inputRef.current) {
        inputRef.current.value = '';
      }
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) processFile(file);
  };

  const openPicker = () => inputRef.current?.click();

  return (
    <div className="space-y-4">
      <input
        ref={inputRef}
        type="file"
        accept="video/*,.mp4,.webm,.mov,.mkv"
        onChange={handleFileChange}
        className="sr-only"
        aria-label="Choose an exercise video file from your device"
      />

      {selectedVideo && selectedVideo.source === 'uploaded' ? (
        <div className="space-y-4">
          <div className="overflow-hidden rounded-2xl border border-border bg-app">
            <video
              src={selectedVideo.videoUrl}
              controls
              playsInline
              aria-label={`Preview of ${selectedVideo.fileName}`}
              className="max-h-[420px] w-full bg-black object-contain"
            />
          </div>

          <div className="grid gap-3 rounded-2xl border border-border bg-app/70 p-4 sm:grid-cols-3">
            <div className="flex items-start gap-2.5 min-w-0">
              <Film className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
              <div className="min-w-0">
                <p className="text-xs font-semibold text-secondary">File Name</p>
                <p className="truncate text-sm font-bold text-main" title={selectedVideo.fileName}>
                  {selectedVideo.fileName}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Clock className="mt-0.5 h-5 w-5 shrink-0 text-ai" aria-hidden="true" />
              <div>
                <p className="text-xs font-semibold text-secondary">Duration</p>
                <p className="text-sm font-bold text-main">
                  {selectedVideo.duration ? formatDuration(selectedVideo.duration) : 'Ready'}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <HardDrive className="mt-0.5 h-5 w-5 shrink-0 text-correct" aria-hidden="true" />
              <div>
                <p className="text-xs font-semibold text-secondary">File Size</p>
                <p className="text-sm font-bold text-main">{formatBytes(selectedVideo.fileSize)}</p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-correct/30 bg-correct/10 p-3.5">
            <span className="inline-flex items-center gap-2 text-sm font-semibold text-correct">
              <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
              Video loaded and ready to submit
            </span>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" size="default" onClick={openPicker}>
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                <span>Replace Video</span>
              </Button>
              <Button variant="ghost" size="default" onClick={onClear} className="text-unsafe hover:bg-unsafe/10 hover:text-unsafe">
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                <span>Remove</span>
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <div
          role="region"
          aria-label="Drag and drop video upload area"
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          className={`flex min-h-[300px] sm:min-h-[340px] flex-col items-center justify-center gap-4 rounded-2xl border-2 border-dashed p-8 text-center transition-colors ${
            dragging
              ? 'border-primary bg-primary/10'
              : 'border-border bg-app/70 hover:border-primary/60 hover:bg-primary/5'
          }`}
        >
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/12 text-primary">
            <UploadCloud className="h-8 w-8" aria-hidden="true" />
          </div>

          <div className="max-w-md space-y-1.5">
            <h3 className="font-display text-xl font-bold text-main">
              {readingMeta
                ? 'Reading video details…'
                : dragging
                  ? 'Drop your video here'
                  : 'Upload an exercise video'}
            </h3>
            <p className="text-sm text-secondary">
              Drag and drop a video onto this area, or click the big button below to choose one from your phone or computer.
            </p>
          </div>

          <Button size="lg" onClick={openPicker} disabled={readingMeta}>
            <UploadCloud className="h-5 w-5" aria-hidden="true" />
            <span>Choose Video File</span>
          </Button>

          <p className="text-xs font-medium text-secondary">
            Supported: {SUPPORTED_VIDEO_EXTENSIONS.join(', ').toUpperCase()} • Max size{' '}
            {formatBytes(MAX_VIDEO_FILE_SIZE_BYTES)} (local demo only)
          </p>
        </div>
      )}

      {errorMsg && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-unsafe/30 bg-unsafe/10 p-4 text-sm text-main"
        >
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-unsafe" aria-hidden="true" />
          <div>
            <p className="font-bold text-unsafe">Could not load video</p>
            <p className="mt-0.5 text-main">{errorMsg}</p>
          </div>
        </div>
      )}
    </div>
  );
}
