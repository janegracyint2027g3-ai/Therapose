import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Camera,
  UploadCloud,
  Timer,
  Play,
  Pause,
  Square,
  RotateCcw,
  Repeat,
  Sparkles,
  History,
  Send,
  CheckCircle2,
  ShieldAlert,
} from 'lucide-react';
import { PageHeader, DemoBanner } from '@/components/common/StatCard';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/common/StatusBadge';
import { SkeletonVisualizer } from '@/components/analysis/SkeletonVisualizer';
import { FeedbackPanel } from '@/components/common/FeedbackPanel';
import { VideoRecorder } from '@/components/video/VideoRecorder';
import { VideoUploader } from '@/components/video/VideoUploader';
import { BODY_AREAS } from '@/services/videoAnalysisService';
import { DEMO_EXERCISES } from '@/services/demoData';
import { useVideos } from '@/contexts/VideoContext';
import { useAuth } from '@/contexts/AuthContext';

export function AIExerciseAssistantPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { createAndAnalyzeVideo } = useVideos();

  // Prominent video input mode selector: record | upload | live
  const [mode, setMode] = useState('record');

  // Shared video submission state
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [exerciseName, setExerciseName] = useState(DEMO_EXERCISES[0].name);
  const [bodyArea, setBodyArea] = useState('Knee (Right)');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Guided live timer state (existing feature preserved)
  const [running, setRunning] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [reps, setReps] = useState(4);
  const targetReps = 10;

  useEffect(() => {
    if (!running) return undefined;
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [running]);

  const formatTime = (total) => {
    const m = String(Math.floor(total / 60)).padStart(2, '0');
    const s = String(total % 60).padStart(2, '0');
    return `${m}:${s}`;
  };

  const kneeAngle = running ? 95 + Math.round(Math.abs(Math.sin(seconds * 0.8)) * 20) : 110;
  const shoulderAngle = running ? 84 + (seconds % 5) : 86;
  const spineTilt = running && seconds % 11 === 0 ? 10 : 3;
  const liveStatus = spineTilt > 8 ? 'adjust' : 'correct';

  const handleVideoReady = (videoData) => {
    setSelectedVideo(videoData);
    setFormError('');
  };

  const handleClearVideo = () => {
    setSelectedVideo(null);
    setFormError('');
  };

  const handleModeChange = (nextMode) => {
    setMode(nextMode);
    setFormError('');
    if (nextMode === 'live') {
      setRunning(false);
    }
  };

  const handleSubmitForAnalysis = async (e) => {
    e.preventDefault();
    if (!selectedVideo) {
      setFormError('Please record or upload a video before submitting for analysis.');
      return;
    }
    if (!exerciseName.trim()) {
      setFormError('Please choose the exercise name.');
      return;
    }

    setFormError('');
    setSubmitting(true);

    const matchedExercise = DEMO_EXERCISES.find((ex) => ex.name === exerciseName);
    const id = await createAndAnalyzeVideo({
      file: selectedVideo.file,
      videoUrl: selectedVideo.videoUrl,
      thumbnailUrl: selectedVideo.thumbnailUrl,
      fileName: selectedVideo.fileName,
      fileSize: selectedVideo.fileSize,
      duration: selectedVideo.duration,
      source: selectedVideo.source,
      patientId: user?.id || 'PT-2041',
      patientName: user?.name || 'Ramesh Krishnan',
      submittedByRole: 'patient',
      exerciseName,
      exerciseCategory: matchedExercise?.category || 'General Mobility',
      bodyArea,
      notes: notes.trim(),
    });

    setSubmitting(false);
    navigate(`/patient/video-results/${id}`);
  };

  return (
    <div className="space-y-6">
      <DemoBanner message="Camera recording and file upload work locally in your browser. Posture analysis results are simulated demo placeholders until the AI backend model is connected." />

      <PageHeader
        title="AI Exercise Assistant"
        description="Record a short exercise video with your camera or upload one from your device to preview the simulated posture assessment workflow."
        actions={
          <Link to="/patient/video-history">
            <Button variant="outline" size="lg">
              <History className="h-5 w-5" aria-hidden="true" />
              <span>Video History</span>
            </Button>
          </Link>
        }
      />

      {/* Two prominent primary options + Guided Live Timer option */}
      <div
        className="grid gap-4 md:grid-cols-2 xl:grid-cols-3"
        role="tablist"
        aria-label="Choose how to practice or submit a video"
      >
        {[
          {
            id: 'record',
            title: 'Option A: Record Video',
            desc: 'Use your device camera with easy Start, Pause, and Stop controls.',
            icon: Camera,
            accent: 'primary',
          },
          {
            id: 'upload',
            title: 'Option B: Upload Video',
            desc: 'Choose or drag-and-drop an existing exercise clip from your device.',
            icon: UploadCloud,
            accent: 'ai',
          },
          {
            id: 'live',
            title: 'Guided Practice Timer',
            desc: 'Follow a calm on-screen timer and simulated posture preview.',
            icon: Timer,
            accent: 'correct',
          },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = mode === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => handleModeChange(tab.id)}
              className={`flex items-start gap-4 rounded-2xl border-2 p-5 text-left transition-all ${
                active
                  ? 'border-primary bg-primary/10 shadow-card-hover'
                  : 'border-border bg-card hover:border-primary/40 hover:bg-muted/40'
              }`}
            >
              <div
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${
                  active
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted text-primary'
                }`}
              >
                <Icon className="h-6 w-6" aria-hidden="true" />
              </div>
              <div className="space-y-1">
                <p className="font-display text-base font-extrabold text-main">{tab.title}</p>
                <p className="text-sm text-secondary">{tab.desc}</p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Record / Upload Video Workflow */}
      {(mode === 'record' || mode === 'upload') && (
        <div className="grid gap-6 xl:grid-cols-12">
          <Card className="xl:col-span-7">
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <CardTitle>
                    {mode === 'record' ? 'Record Exercise Video' : 'Upload Exercise Video'}
                  </CardTitle>
                  <CardDescription>
                    {mode === 'record'
                      ? 'Camera permission is requested only when you press Enable Camera.'
                      : 'Select an MP4, WebM, MOV, or MKV video from your device.'}
                  </CardDescription>
                </div>
                {selectedVideo && (
                  <StatusBadge status="ready" label="Ready to Submit" />
                )}
              </div>
            </CardHeader>
            <CardContent>
              {mode === 'record' ? (
                <VideoRecorder
                  onVideoReady={handleVideoReady}
                  selectedVideo={selectedVideo}
                  onClear={handleClearVideo}
                />
              ) : (
                <VideoUploader
                  onVideoReady={handleVideoReady}
                  selectedVideo={selectedVideo}
                  onClear={handleClearVideo}
                />
              )}
            </CardContent>
          </Card>

          {/* Exercise Details & Submit Form */}
          <Card className="xl:col-span-5">
            <CardHeader>
              <CardTitle>Exercise Details & Submit</CardTitle>
              <CardDescription>
                Tell us which exercise you performed so the assessment summary matches clearly.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmitForAnalysis} className="space-y-4">
                <div>
                  <label
                    htmlFor="pt-exercise-name"
                    className="mb-1.5 block text-sm font-bold text-main"
                  >
                    1. Select Exercise Name
                  </label>
                  <select
                    id="pt-exercise-name"
                    value={exerciseName}
                    onChange={(e) => setExerciseName(e.target.value)}
                    className="h-12 w-full rounded-xl border border-border bg-app px-4 text-sm font-medium text-main focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
                  >
                    {DEMO_EXERCISES.map((ex) => (
                      <option key={ex.id} value={ex.name}>
                        {ex.name} ({ex.category})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="pt-body-area"
                    className="mb-1.5 block text-sm font-bold text-main"
                  >
                    2. Body Area Being Exercised
                  </label>
                  <select
                    id="pt-body-area"
                    value={bodyArea}
                    onChange={(e) => setBodyArea(e.target.value)}
                    className="h-12 w-full rounded-xl border border-border bg-app px-4 text-sm font-medium text-main focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
                  >
                    {BODY_AREAS.map((area) => (
                      <option key={area} value={area}>
                        {area}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="pt-notes"
                    className="mb-1.5 block text-sm font-bold text-main"
                  >
                    3. Optional Notes (comfort, stiffness, or questions)
                  </label>
                  <textarea
                    id="pt-notes"
                    rows={4}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Example: Felt comfortable on my right knee today. Mild tightness on the last two repetitions."
                    className="w-full rounded-xl border border-border bg-app p-3.5 text-sm text-main placeholder:text-secondary/70 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
                  />
                </div>

                {/* Friendly checklist */}
                <div className="rounded-xl border border-border bg-app/70 p-3.5 text-xs text-secondary space-y-1.5">
                  <p className="font-bold text-main">Simple Tips for Clear Videos:</p>
                  <p className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-correct shrink-0" />
                    Choose a well-lit room with your body clearly visible.
                  </p>
                  <p className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-correct shrink-0" />
                    Place your phone or laptop on a steady table or chair.
                  </p>
                </div>

                {formError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 rounded-xl border border-unsafe/30 bg-unsafe/10 p-3.5 text-sm font-medium text-unsafe"
                  >
                    <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{formError}</span>
                  </div>
                )}

                <Button
                  type="submit"
                  size="lg"
                  variant="ai"
                  disabled={!selectedVideo || submitting}
                  className="w-full"
                >
                  <Send className="h-5 w-5" aria-hidden="true" />
                  <span>
                    {submitting
                      ? 'Submitting Video…'
                      : 'Submit Video for Analysis (Demo)'}
                  </span>
                </Button>

                {!selectedVideo && (
                  <p className="text-center text-xs text-secondary">
                    {mode === 'record'
                      ? 'Record a video on the left to enable submission.'
                      : 'Upload a video on the left to enable submission.'}
                  </p>
                )}
              </form>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Existing Guided Live Timer Practice Placeholder */}
      {mode === 'live' && (
        <div className="grid gap-6 xl:grid-cols-12">
          <Card className="xl:col-span-8">
            <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-ai/12 text-ai">
                  <Camera className="h-5 w-5" />
                </div>
                <div>
                  <CardTitle>Simulated Pose Preview</CardTitle>
                  <CardDescription>{exerciseName} • {bodyArea}</CardDescription>
                </div>
              </div>
              <StatusBadge status={running ? 'correct' : 'pending'} label={running ? 'Session Active' : 'Ready to Start'} />
            </CardHeader>

            <CardContent className="space-y-5">
              <SkeletonVisualizer
                status={liveStatus}
                activeJoint={bodyArea}
                kneeAngle={kneeAngle}
                shoulderAngle={shoulderAngle}
                spineTilt={spineTilt}
                label={running ? 'Tracking Demo Pose…' : 'Preview Ready'}
                heightClass="h-[340px] sm:h-[400px]"
              />

              <div className="flex flex-wrap items-center justify-center gap-3">
                {!running ? (
                  <Button size="lg" onClick={() => setRunning(true)} className="min-w-[170px]">
                    <Play className="h-5 w-5" />
                    <span>{seconds > 0 ? 'Resume Session' : 'Start Session'}</span>
                  </Button>
                ) : (
                  <Button size="lg" variant="adjust" onClick={() => setRunning(false)} className="min-w-[170px]">
                    <Pause className="h-5 w-5" />
                    <span>Pause Session</span>
                  </Button>
                )}

                <Button
                  size="lg"
                  variant="ai"
                  onClick={() => setReps((r) => Math.min(targetReps, r + 1))}
                >
                  <Repeat className="h-5 w-5" />
                  <span>Count Demo Rep (+1)</span>
                </Button>

                <Button size="lg" variant="unsafe" onClick={() => setRunning(false)}>
                  <Square className="h-4 w-4" />
                  <span>End Session</span>
                </Button>

                <Button
                  size="lg"
                  variant="outline"
                  onClick={() => {
                    setRunning(false);
                    setSeconds(0);
                    setReps(0);
                  }}
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Reset</span>
                </Button>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-6 xl:col-span-4">
            <div className="grid grid-cols-2 gap-4">
              <Card className="p-5 text-center">
                <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-primary/12 text-primary">
                  <Repeat className="h-5 w-5" />
                </div>
                <p className="text-xs font-semibold uppercase tracking-wide text-secondary">Repetitions</p>
                <p className="mt-1 font-display text-4xl font-extrabold text-main">
                  {reps}
                  <span className="text-lg font-semibold text-secondary">/{targetReps}</span>
                </p>
              </Card>

              <Card className="p-5 text-center">
                <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-ai/12 text-ai">
                  <Timer className="h-5 w-5" />
                </div>
                <p className="text-xs font-semibold uppercase tracking-wide text-secondary">Session Time</p>
                <p className="mt-1 font-display text-3xl font-extrabold tabular-nums text-main">
                  {formatTime(seconds)}
                </p>
              </Card>
            </div>

            <FeedbackPanel
              title="Real-Time Coaching"
              subtitle="Gentle simulated guidance"
              items={[
                {
                  status: liveStatus,
                  title: liveStatus === 'correct' ? 'Wonderful form!' : 'Relax your shoulders gently',
                  message:
                    liveStatus === 'correct'
                      ? 'Your knee is moving smoothly within your safe range. Keep breathing steadily.'
                      : 'Keep your chest tall and back resting comfortably against the chair.',
                },
                {
                  status: 'ai',
                  title: 'Tip',
                  message: `Switch to Record Video or Upload Video above to submit a clip (${targetReps - reps} demo reps remaining).`,
                },
              ]}
            />
          </div>
        </div>
      )}
    </div>
  );
}
