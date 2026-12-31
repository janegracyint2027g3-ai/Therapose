import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Camera,
  UploadCloud,
  Send,
  History,
  Eye,
  ShieldAlert,
  User,
} from 'lucide-react';
import { PageHeader, DemoBanner } from '@/components/common/StatCard';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/common/StatusBadge';
import { VideoRecorder } from '@/components/video/VideoRecorder';
import { VideoUploader } from '@/components/video/VideoUploader';
import { VideoThumbnail } from '@/components/video/VideoThumbnail';
import { BODY_AREAS, formatDuration } from '@/services/videoAnalysisService';
import { DEMO_EXERCISES } from '@/services/demoData';
import { useVideos } from '@/contexts/VideoContext';
import { usePatient, getPatientAffectedBodyPart } from '@/contexts/PatientContext';

export function VideoAnalysisPage() {
  const navigate = useNavigate();
  const { videos, createAndAnalyzeVideo } = useVideos();
  const { patients, selectedPatient, selectedPatientId, selectPatient } = usePatient();

  const [mode, setMode] = useState('upload'); // upload | record
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [exerciseCategory, setExerciseCategory] = useState('Knee Rehabilitation');
  const [exerciseName, setExerciseName] = useState(DEMO_EXERCISES[0].name);
  const [bodyArea, setBodyArea] = useState('Knee (Right)');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const categories = Array.from(new Set(DEMO_EXERCISES.map((ex) => ex.category)));

  // Sync suggested body area & exercise when active patient changes
  useEffect(() => {
    if (!selectedPatient) return;
    const part = getPatientAffectedBodyPart(selectedPatient).toLowerCase();
    const matchedArea = BODY_AREAS.find((a) => {
      const lower = a.toLowerCase();
      if (part.includes('right knee')) return lower.includes('knee') && lower.includes('right');
      if (part.includes('left knee')) return lower.includes('knee') && lower.includes('left');
      if (part.includes('shoulder')) return lower.includes('shoulder');
      if (part.includes('lumbar') || part.includes('spine')) return lower.includes('lumbar') || lower.includes('back');
      if (part.includes('arm') || part.includes('elbow')) return lower.includes('elbow') || lower.includes('shoulder');
      return false;
    });
    if (matchedArea) setBodyArea(matchedArea);

    const assignedEx = DEMO_EXERCISES.find((ex) =>
      selectedPatient.assignedExercises?.includes(ex.id)
    );
    if (assignedEx) {
      setExerciseCategory(assignedEx.category);
      setExerciseName(assignedEx.name);
    }
  }, [selectedPatient?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const patientVideos = useMemo(() => {
    const matching = videos.filter((v) => v.patientId === selectedPatientId);
    return matching.length > 0 ? matching : videos;
  }, [videos, selectedPatientId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedVideo) {
      setFormError('Please upload or record a patient exercise video before submitting.');
      return;
    }

    setFormError('');
    setSubmitting(true);

    const id = await createAndAnalyzeVideo({
      file: selectedVideo.file,
      videoUrl: selectedVideo.videoUrl,
      thumbnailUrl: selectedVideo.thumbnailUrl,
      fileName: selectedVideo.fileName,
      fileSize: selectedVideo.fileSize,
      duration: selectedVideo.duration,
      source: selectedVideo.source,
      patientId: selectedPatient.id,
      patientName: selectedPatient.name,
      submittedByRole: 'admin',
      exerciseName,
      exerciseCategory,
      bodyArea,
      notes: notes.trim(),
    });

    setSubmitting(false);
    navigate(`/admin/video-results/${id}`);
  };

  return (
    <div className="space-y-6">
      <DemoBanner message="Clinician video upload and camera recording run locally in the browser. Pose estimation outputs are clearly labelled simulated placeholders until a live vision model is connected." />

      <PageHeader
        title="Video Analysis"
        description="Upload or record a patient exercise video, attach clinical assessment notes, and review simulated posture analysis results."
        actions={
          <Link to="/admin/video-history">
            <Button variant="outline" size="lg">
              <History className="h-5 w-5" aria-hidden="true" />
              <span>Full Video History</span>
            </Button>
          </Link>
        }
      />

      {/* Input Mode Selector */}
      <div className="grid gap-4 md:grid-cols-2" role="tablist" aria-label="Select video input method">
        {[
          {
            id: 'upload',
            title: 'Upload Patient Video',
            desc: 'Drag and drop or select an MP4, WebM, MOV, or MKV recording.',
            icon: UploadCloud,
          },
          {
            id: 'record',
            title: 'Record Patient Video',
            desc: 'Capture directly from a connected camera with Start, Pause, and Stop.',
            icon: Camera,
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
              onClick={() => {
                setMode(tab.id);
                setFormError('');
              }}
              className={`flex items-start gap-4 rounded-2xl border-2 p-5 text-left transition-all ${
                active
                  ? 'border-primary bg-primary/10 shadow-card-hover'
                  : 'border-border bg-card hover:border-primary/40 hover:bg-muted/40'
              }`}
            >
              <div
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${
                  active ? 'bg-primary text-primary-foreground' : 'bg-muted text-primary'
                }`}
              >
                <Icon className="h-6 w-6" aria-hidden="true" />
              </div>
              <div>
                <p className="font-display text-base font-extrabold text-main">{tab.title}</p>
                <p className="text-sm text-secondary">{tab.desc}</p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Main Submission Grid */}
      <div className="grid gap-6 xl:grid-cols-12">
        <Card className="xl:col-span-7">
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <CardTitle>
                  {mode === 'upload' ? 'Upload Exercise Recording' : 'Live Camera Capture'}
                </CardTitle>
                <CardDescription>
                  Selected patient: <strong className="text-main">{selectedPatient.name}</strong> ({selectedPatient.id})
                </CardDescription>
              </div>
              {selectedVideo && <StatusBadge status="ready" label="Ready for Analysis" />}
            </div>
          </CardHeader>
          <CardContent>
            {mode === 'upload' ? (
              <VideoUploader
                onVideoReady={(v) => {
                  setSelectedVideo(v);
                  setFormError('');
                }}
                selectedVideo={selectedVideo}
                onClear={() => setSelectedVideo(null)}
              />
            ) : (
              <VideoRecorder
                onVideoReady={(v) => {
                  setSelectedVideo(v);
                  setFormError('');
                }}
                selectedVideo={selectedVideo}
                onClear={() => setSelectedVideo(null)}
              />
            )}
          </CardContent>
        </Card>

        <Card className="xl:col-span-5">
          <CardHeader>
            <CardTitle>Clinical Assessment Metadata</CardTitle>
            <CardDescription>Assign the video to a patient and add context notes</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="adm-patient" className="mb-1.5 block text-sm font-bold text-main">
                  Select Patient
                </label>
                <select
                  id="adm-patient"
                  value={selectedPatientId}
                  onChange={(e) => selectPatient(e.target.value)}
                  className="h-12 w-full rounded-xl border border-border bg-app px-4 text-sm font-medium text-main"
                >
                  {patients.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.id}) — {p.condition}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="adm-cat" className="mb-1.5 block text-sm font-bold text-main">
                    Exercise Category
                  </label>
                  <select
                    id="adm-cat"
                    value={exerciseCategory}
                    onChange={(e) => {
                      const cat = e.target.value;
                      setExerciseCategory(cat);
                      const first = DEMO_EXERCISES.find((ex) => ex.category === cat);
                      if (first) setExerciseName(first.name);
                    }}
                    className="h-11 w-full rounded-xl border border-border bg-app px-3 text-sm text-main"
                  >
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="adm-area" className="mb-1.5 block text-sm font-bold text-main">
                    Target Body Area
                  </label>
                  <select
                    id="adm-area"
                    value={bodyArea}
                    onChange={(e) => setBodyArea(e.target.value)}
                    className="h-11 w-full rounded-xl border border-border bg-app px-3 text-sm text-main"
                  >
                    {BODY_AREAS.map((area) => (
                      <option key={area} value={area}>
                        {area}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="adm-ex-name" className="mb-1.5 block text-sm font-bold text-main">
                  Exercise Name
                </label>
                <select
                  id="adm-ex-name"
                  value={exerciseName}
                  onChange={(e) => setExerciseName(e.target.value)}
                  className="h-11 w-full rounded-xl border border-border bg-app px-3 text-sm text-main"
                >
                  {DEMO_EXERCISES.map((ex) => (
                    <option key={ex.id} value={ex.name}>
                      {ex.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="adm-notes" className="mb-1.5 block text-sm font-bold text-main">
                  Assessment Notes
                </label>
                <textarea
                  id="adm-notes"
                  rows={4}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Record observed range of motion, pain-free threshold, or specific posture cues to monitor…"
                  className="w-full rounded-xl border border-border bg-app p-3.5 text-sm text-main placeholder:text-secondary/70"
                />
              </div>

              {formError && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-xl border border-unsafe/30 bg-unsafe/10 p-3.5 text-sm font-medium text-unsafe"
                >
                  <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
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
                <span>{submitting ? 'Submitting…' : 'Submit for Video Analysis (Demo)'}</span>
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>

      {/* Previous video submissions quick review */}
      <Card>
        <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>
              Recent Video Submissions — {selectedPatient.name}
            </CardTitle>
            <CardDescription>
              {videos.some((v) => v.patientId === selectedPatientId)
                ? `Showing clips for ${selectedPatient.name} (${selectedPatient.id})`
                : `No clips yet for ${selectedPatient.name}; showing recent clinic submissions`}
            </CardDescription>
          </div>
          <Link to="/admin/video-history">
            <Button variant="outline" size="sm">View All ({videos.length})</Button>
          </Link>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {patientVideos.slice(0, 3).map((v) => (
            <div
              key={v.id}
              className="flex flex-col gap-3 rounded-2xl border border-border bg-app/60 p-3.5"
            >
              <VideoThumbnail video={v} className="h-36" />
              <div className="flex items-center justify-between gap-2">
                <StatusBadge status={v.processingStatus} />
                {v.postureStatus && <StatusBadge status={v.postureStatus} showIcon={false} />}
              </div>
              <div>
                <p className="font-bold text-main">{v.exerciseName}</p>
                <p className="flex items-center gap-1.5 text-xs text-secondary">
                  <User className="h-3.5 w-3.5" /> {v.patientName} • {formatDuration(v.duration)}
                </p>
              </div>
              <Link to={`/admin/video-results/${v.id}`} className="mt-auto">
                <Button variant="outline" className="w-full">
                  <Eye className="h-4 w-4" aria-hidden="true" />
                  <span>Review Results</span>
                </Button>
              </Link>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
