import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  AlertTriangle,
  ShieldAlert,
  Sparkles,
  Ruler,
  Repeat,
  Film,
  Clock,
  HardDrive,
  RefreshCw,
  Loader2,
  FileText,
  User,
} from 'lucide-react';
import { PageHeader, DemoBanner } from '@/components/common/StatCard';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/common/StatusBadge';
import { SkeletonVisualizer } from '@/components/analysis/SkeletonVisualizer';
import { FeedbackPanel } from '@/components/common/FeedbackPanel';
import {
  PROCESSING_STATE_META,
  VIDEO_PROCESSING_STATES,
  formatBytes,
  formatDuration,
} from '@/services/videoAnalysisService';
import { useVideos } from '@/contexts/VideoContext';

export function VideoResultsView({ videoId, role = 'patient' }) {
  const { getVideoById, runAnalysisForExisting } = useVideos();
  const video = getVideoById(videoId);

  const historyPath = role === 'admin' ? '/admin/video-history' : '/patient/video-history';
  const uploadPath = role === 'admin' ? '/admin/video-analysis' : '/patient/ai-assistant';

  if (!video) {
    return (
      <div className="space-y-6">
        <PageHeader title="Video Not Found" description="We could not locate this video assessment." />
        <Card className="p-8 text-center space-y-4">
          <p className="text-sm text-secondary">
            The requested video ID ({videoId}) does not exist in this demo session.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link to={historyPath}>
              <Button variant="outline">Back to Video History</Button>
            </Link>
            <Link to={uploadPath}>
              <Button>Upload or Record Video</Button>
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  const stateMeta = PROCESSING_STATE_META[video.processingStatus] || PROCESSING_STATE_META.uploaded;
  const results = video.results;
  const isCompleted = video.processingStatus === VIDEO_PROCESSING_STATES.COMPLETED && results;
  const isProcessing = video.processingStatus === VIDEO_PROCESSING_STATES.PROCESSING;
  const isFailed = video.processingStatus === VIDEO_PROCESSING_STATES.FAILED;
  const isPending =
    video.processingStatus === VIDEO_PROCESSING_STATES.UPLOADED ||
    video.processingStatus === VIDEO_PROCESSING_STATES.READY;

  const formattedDate = new Date(video.submittedAt).toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div className="space-y-6">
      <DemoBanner message="All pose estimation results, joint angles, repetition counts, and AI feedback shown below are clearly labelled demo placeholders. Real AI video analysis requires connecting the backend vision model." />

      <div className="flex flex-wrap items-center gap-2">
        <Link to={historyPath}>
          <Button variant="outline" size="sm">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Video History</span>
          </Button>
        </Link>
      </div>

      <PageHeader
        title={`Video Analysis: ${video.exerciseName}`}
        description={`${video.patientName} • ${video.bodyArea} • Submitted ${formattedDate}`}
        badge={
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={video.processingStatus} />
            {video.postureStatus && <StatusBadge status={video.postureStatus} />}
          </div>
        }
        actions={
          <Link to={uploadPath}>
            <Button>Record or Upload Another</Button>
          </Link>
        }
      />

      {/* Processing pipeline status tracker */}
      <Card className="p-5">
        <p className="mb-3 text-xs font-bold uppercase tracking-wider text-secondary">
          Processing Lifecycle
        </p>
        <div className="grid gap-2.5 sm:grid-cols-5">
          {[
            { id: 'uploaded', label: '1. Uploaded' },
            { id: 'ready', label: '2. Ready' },
            { id: 'processing', label: '3. Processing' },
            { id: 'completed', label: '4. Completed' },
            { id: 'failed', label: 'Failed / Retry' },
          ].map((step) => {
            const order = ['uploaded', 'ready', 'processing', 'completed'];
            const currentIdx = order.indexOf(video.processingStatus);
            const stepIdx = order.indexOf(step.id);
            const isActive = video.processingStatus === step.id;
            const isPassed =
              step.id !== 'failed' && currentIdx >= 0 && stepIdx >= 0 && stepIdx < currentIdx;

            let style = 'border-border bg-app text-secondary';
            if (isActive && step.id === 'failed') {
              style = 'border-unsafe bg-unsafe/12 text-unsafe font-bold';
            } else if (isActive && step.id === 'processing') {
              style = 'border-adjust bg-adjust/12 text-adjust font-bold';
            } else if (isActive && step.id === 'completed') {
              style = 'border-correct bg-correct/12 text-correct font-bold';
            } else if (isActive) {
              style = 'border-ai bg-ai/12 text-ai font-bold';
            } else if (isPassed) {
              style = 'border-correct/30 bg-correct/10 text-correct';
            }

            return (
              <div
                key={step.id}
                className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-center text-xs ${style}`}
              >
                {isActive && step.id === 'processing' && (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                )}
                {isPassed && <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />}
                <span>{step.label}</span>
              </div>
            );
          })}
        </div>
        <p className="mt-3 text-sm text-secondary">{stateMeta.description}</p>
      </Card>

      {/* Top side-by-side: Original Video Player + Skeleton Tracking Placeholder */}
      <div className="grid gap-6 xl:grid-cols-12">
        <Card className="xl:col-span-6">
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Film className="h-5 w-5 text-primary" aria-hidden="true" />
                <CardTitle>Original Video Player</CardTitle>
              </div>
              <span className="rounded-full bg-muted px-3 py-1 text-xs font-semibold text-secondary">
                {video.source === 'recorded' ? 'Camera Recording' : 'Uploaded File'}
              </span>
            </div>
            <CardDescription>{video.fileName}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {video.videoUrl ? (
              <div className="overflow-hidden rounded-2xl border border-border bg-black">
                <video
                  src={video.videoUrl}
                  controls
                  playsInline
                  aria-label={`Original video for ${video.exerciseName}`}
                  className="h-80 w-full object-contain"
                />
              </div>
            ) : (
              <div className="flex h-80 flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border bg-app p-6 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/12 text-primary">
                  <Film className="h-7 w-7" aria-hidden="true" />
                </div>
                <div className="max-w-sm space-y-1">
                  <p className="text-sm font-bold text-main">Demo Video Entry</p>
                  <p className="text-xs text-secondary">
                    This pre-loaded record uses metadata only. Record or upload your own video to play it directly here.
                  </p>
                </div>
              </div>
            )}

            {/* Video Metadata */}
            <div className="grid grid-cols-3 gap-2.5 text-xs">
              <div className="rounded-xl bg-app p-3">
                <p className="flex items-center gap-1 text-secondary">
                  <Clock className="h-3.5 w-3.5 text-primary" /> Duration
                </p>
                <p className="mt-1 font-bold text-main">{formatDuration(video.duration)}</p>
              </div>
              <div className="rounded-xl bg-app p-3">
                <p className="flex items-center gap-1 text-secondary">
                  <HardDrive className="h-3.5 w-3.5 text-ai" /> File Size
                </p>
                <p className="mt-1 font-bold text-main">{formatBytes(video.fileSize)}</p>
              </div>
              <div className="rounded-xl bg-app p-3">
                <p className="flex items-center gap-1 text-secondary">
                  <User className="h-3.5 w-3.5 text-correct" /> Patient
                </p>
                <p className="mt-1 truncate font-bold text-main">{video.patientId}</p>
              </div>
            </div>

            {video.notes && (
              <div className="rounded-xl border border-border bg-app/70 p-3.5 text-sm">
                <p className="mb-1 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-secondary">
                  <FileText className="h-3.5 w-3.5 text-primary" />
                  Submitted Notes
                </p>
                <p className="text-main">{video.notes}</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="xl:col-span-6">
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-ai" aria-hidden="true" />
                <CardTitle>Skeleton Tracking Visualisation</CardTitle>
              </div>
              <StatusBadge status="ai" label="Placeholder Overlay" />
            </div>
            <CardDescription>
              Simulated landmark projection prepared for MediaPipe / PyTorch integration
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {isCompleted ? (
              <SkeletonVisualizer
                status={results.postureStatus}
                activeJoint={results.activeJoint}
                kneeAngle={results.kneeAngle}
                shoulderAngle={results.shoulderAngle}
                spineTilt={results.spineTilt}
                label={`Demo Pose • ${results.poseConfidence}% Confidence`}
                heightClass="h-80"
              />
            ) : isProcessing ? (
              <div className="flex h-80 flex-col items-center justify-center gap-4 rounded-2xl border border-adjust/30 bg-adjust/10 p-6 text-center">
                <Loader2 className="h-10 w-10 animate-spin text-adjust" aria-hidden="true" />
                <div className="space-y-1">
                  <p className="font-display text-lg font-bold text-main">
                    Running Simulated Analysis…
                  </p>
                  <p className="max-w-sm text-sm text-secondary">
                    Preparing placeholder joint angles, posture indicators, and feedback summary.
                  </p>
                </div>
              </div>
            ) : isFailed ? (
              <div className="flex h-80 flex-col items-center justify-center gap-4 rounded-2xl border border-unsafe/30 bg-unsafe/10 p-6 text-center">
                <ShieldAlert className="h-10 w-10 text-unsafe" aria-hidden="true" />
                <div className="space-y-1">
                  <p className="font-display text-lg font-bold text-unsafe">
                    Analysis Failed (Demo State)
                  </p>
                  <p className="max-w-md text-sm text-main">
                    {video.failureReason ||
                      'We could not complete simulated processing for this video.'}
                  </p>
                </div>
                <Button onClick={() => runAnalysisForExisting(video.id)}>
                  <RefreshCw className="h-4 w-4" aria-hidden="true" />
                  <span>Retry Demo Analysis</span>
                </Button>
              </div>
            ) : (
              <div className="flex h-80 flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-ai/40 bg-ai/5 p-6 text-center">
                <Sparkles className="h-10 w-10 text-ai" aria-hidden="true" />
                <div className="space-y-1">
                  <p className="font-display text-lg font-bold text-main">
                    {isPending ? 'Ready for Demo Posture Analysis' : 'Awaiting Analysis'}
                  </p>
                  <p className="max-w-md text-sm text-secondary">
                    Click below to generate placeholder skeleton tracking results and movement indicators.
                  </p>
                </div>
                <Button variant="ai" size="lg" onClick={() => runAnalysisForExisting(video.id)}>
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  <span>Run Demo Analysis</span>
                </Button>
              </div>
            )}

            {isCompleted && (
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="rounded-xl border border-border bg-app p-3">
                  <p className="text-[11px] font-semibold uppercase text-secondary">Posture Score</p>
                  <p
                    className={`mt-1 font-display text-2xl font-extrabold ${
                      results.postureStatus === 'unsafe'
                        ? 'text-unsafe'
                        : results.postureStatus === 'adjust'
                          ? 'text-adjust'
                          : 'text-correct'
                    }`}
                  >
                    {results.overallScore}%
                  </p>
                </div>
                <div className="rounded-xl border border-border bg-app p-3">
                  <p className="text-[11px] font-semibold uppercase text-secondary">Confidence*</p>
                  <p className="mt-1 font-display text-2xl font-extrabold text-ai">
                    {results.poseConfidence}%
                  </p>
                </div>
                <div className="rounded-xl border border-border bg-app p-3">
                  <p className="text-[11px] font-semibold uppercase text-secondary">Reps (Demo)</p>
                  <p className="mt-1 font-display text-2xl font-extrabold text-primary">
                    {results.reps.detected}/{results.reps.target}
                  </p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Full Results Breakdown (only shown when completed) */}
      {isCompleted && (
        <>
          {/* Summary + Repetition count placeholder */}
          <div className="grid gap-6 xl:grid-cols-12">
            <Card className="border-ai/30 xl:col-span-8">
              <CardHeader>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <CardTitle>Assessment Summary (Simulated)</CardTitle>
                  <StatusBadge status="ai" label="Demo Placeholder" />
                </div>
                <CardDescription>{results.modelName}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-base leading-relaxed text-main">{results.summary}</p>
                <div className="rounded-xl border border-border bg-app/70 p-4">
                  <div className="mb-2 flex items-center justify-between text-xs font-semibold">
                    <span className="text-secondary">Overall Alignment Indicator</span>
                    <span className="text-main">{results.overallScore} / 100</span>
                  </div>
                  <div className="h-3 w-full overflow-hidden rounded-full bg-muted">
                    <div
                      className={`h-full rounded-full ${
                        results.postureStatus === 'unsafe'
                          ? 'bg-unsafe'
                          : results.postureStatus === 'adjust'
                            ? 'bg-adjust'
                            : 'bg-correct'
                      }`}
                      style={{ width: `${results.overallScore}%` }}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="xl:col-span-4">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Repeat className="h-5 w-5 text-primary" aria-hidden="true" />
                  <CardTitle>Repetition Count</CardTitle>
                </div>
                <CardDescription>Placeholder rep breakdown</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-baseline justify-between rounded-xl bg-app p-4">
                  <span className="text-sm font-semibold text-secondary">Detected Reps</span>
                  <span className="font-display text-3xl font-extrabold text-primary">
                    {results.reps.detected}
                    <span className="text-base font-semibold text-secondary">
                      {' '}/ {results.reps.target}
                    </span>
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="rounded-xl border border-correct/30 bg-correct/10 p-3">
                    <p className="text-xs font-semibold text-correct">Well-Aligned</p>
                    <p className="mt-1 font-display text-2xl font-extrabold text-correct">
                      {results.reps.complete}
                    </p>
                  </div>
                  <div className="rounded-xl border border-adjust/30 bg-adjust/10 p-3">
                    <p className="text-xs font-semibold text-adjust">Partial / Review</p>
                    <p className="mt-1 font-display text-2xl font-extrabold text-adjust">
                      {results.reps.partial}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Joint Angle Measurements */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Ruler className="h-5 w-5 text-primary" aria-hidden="true" />
                <CardTitle>Pose Estimation & Joint Angle Measurements</CardTitle>
              </div>
              <CardDescription>Simulated measurements against safe target windows</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {results.jointMeasurements.map((m) => (
                <div
                  key={m.label}
                  className="flex flex-col gap-2 rounded-2xl border border-border bg-app/70 p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs font-semibold text-secondary">{m.label}</p>
                    <StatusBadge status={m.status} showIcon={false} className="px-2 py-0.5 text-[10px]" />
                  </div>
                  <p className="font-display text-3xl font-extrabold text-main">{m.value}</p>
                  <p className="text-xs font-semibold text-primary">Target: {m.target}</p>
                  <p className="text-xs text-secondary">{m.note}</p>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Posture Assessment Indicators: Green / Amber / Red */}
          <div className="grid gap-5 lg:grid-cols-3">
            <Card className="border-correct/30">
              <CardHeader>
                <div className="flex items-center gap-2 text-correct">
                  <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                  <CardTitle className="text-correct">Correct Movement</CardTitle>
                </div>
                <CardDescription>Form strengths identified in demo trace</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2.5">
                {results.correctIndicators.map((text, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-2.5 rounded-xl bg-correct/10 p-3 text-sm text-main"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-correct" aria-hidden="true" />
                    <span>{text}</span>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card className="border-adjust/30">
              <CardHeader>
                <div className="flex items-center gap-2 text-adjust">
                  <AlertTriangle className="h-5 w-5" aria-hidden="true" />
                  <CardTitle className="text-adjust">Needs Adjustment</CardTitle>
                </div>
                <CardDescription>Gentle cues to improve next session</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2.5">
                {results.adjustmentIndicators.map((text, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-2.5 rounded-xl bg-adjust/10 p-3 text-sm text-main"
                  >
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-adjust" aria-hidden="true" />
                    <span>{text}</span>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card className="border-unsafe/30">
              <CardHeader>
                <div className="flex items-center gap-2 text-unsafe">
                  <ShieldAlert className="h-5 w-5" aria-hidden="true" />
                  <CardTitle className="text-unsafe">Unsafe Movement Warnings</CardTitle>
                </div>
                <CardDescription>High-priority posture safety alerts</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2.5">
                {results.unsafeWarnings.length > 0 ? (
                  results.unsafeWarnings.map((text, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-2.5 rounded-xl bg-unsafe/10 p-3 text-sm text-main"
                    >
                      <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-unsafe" aria-hidden="true" />
                      <span>{text}</span>
                    </div>
                  ))
                ) : (
                  <div className="flex items-start gap-2.5 rounded-xl bg-correct/10 p-3 text-sm text-main">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-correct" aria-hidden="true" />
                    <span>No unsafe movement patterns flagged in this demo assessment.</span>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* AI-generated feedback placeholder */}
          <FeedbackPanel
            title="AI-Generated Feedback (Placeholder)"
            subtitle="Clear, easy-to-follow coaching notes prepared for future LLM + vision integration"
            items={results.aiFeedback}
          />
        </>
      )}
    </div>
  );
}
