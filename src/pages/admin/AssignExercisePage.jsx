import React, { useMemo, useState } from 'react';
import {
  Search,
  UploadCloud,
  Camera,
  Send,
  CheckCircle2,
  AlertCircle,
  Video,
  Pencil,
  Trash2,
  Eye,
  Clock,
  CalendarDays,
  Repeat,
  Layers,
  History,
  ChevronDown,
  ChevronUp,
  UserCheck,
  ShieldCheck,
  PlayCircle,
  Loader2,
  Phone,
  Mail,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Modal, EmptyState } from '@/components/common/Modal';
import { StatusBadge } from '@/components/common/StatusBadge';
import { PatientAvatar } from '@/components/common/PatientAvatar';
import { VideoUploader } from '@/components/video/VideoUploader';
import { VideoRecorder } from '@/components/video/VideoRecorder';
import { AssignedVideoPlayer } from '@/components/video/AssignedVideoPlayer';
import { useAuth } from '@/contexts/AuthContext';
import {
  usePatient,
  getPatientAffectedBodyPart,
  getPatientConditionGroup,
} from '@/contexts/PatientContext';
import {
  useExerciseAssignments,
  EXERCISE_VIDEO_CATEGORIES,
  EXERCISE_FREQUENCIES,
} from '@/contexts/ExerciseAssignmentContext';
import { formatDuration } from '@/services/videoAnalysisService';
import { cn } from '@/lib/utils';

function getInitials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');
}

function formatDateTime(iso) {
  if (!iso) return '—';
  try {
    return new Date(iso).toLocaleString(undefined, {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

const EMPTY_FORM = {
  exerciseName: '',
  exerciseCategory: 'Knee',
  instructions: '',
  repetitions: '12 reps',
  sets: '3 sets',
  duration: '10 mins',
  frequency: 'Daily',
  therapistNotes: '',
};

export function AssignExercisePage() {
  const { user } = useAuth();
  const { patients, selectedPatientId, selectPatient } = usePatient();
  const {
    assignments,
    getAssignmentsForPatient,
    getCompletionsForAssignment,
    assignExerciseVideo,
    updateAssignment,
    deleteAssignment,
  } = useExerciseAssignments();

  // Step 1: Patient selection & search
  const [patientSearch, setPatientSearch] = useState('');
  const [activePatientId, setActivePatientId] = useState(
    selectedPatientId || patients[0]?.id || ''
  );

  // Active workspace tab for the selected patient: 'assign' | 'tracking'
  const [workspaceTab, setWorkspaceTab] = useState('assign');

  // Step 2: Upload vs Live Camera Recording
  const [captureMode, setCaptureMode] = useState('upload'); // 'upload' | 'record'
  const [stagedVideo, setStagedVideo] = useState(null);

  // Exercise form state
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [successToast, setSuccessToast] = useState(null);

  // Tracking & management state
  const [expandedHistoryId, setExpandedHistoryId] = useState(null);
  const [previewAssignment, setPreviewAssignment] = useState(null);
  const [editingAssignment, setEditingAssignment] = useState(null);
  const [editForm, setEditForm] = useState(EMPTY_FORM);
  const [editCaptureMode, setEditCaptureMode] = useState('upload');
  const [editReplacementVideo, setEditReplacementVideo] = useState(null);
  const [showReplaceVideo, setShowReplaceVideo] = useState(false);
  const [editSaving, setEditSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const filteredPatients = useMemo(() => {
    const q = patientSearch.trim().toLowerCase();
    if (!q) return patients;
    return patients.filter((p) => {
      const group = getPatientConditionGroup(p).toLowerCase();
      return (
        p.name.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q) ||
        (p.condition || '').toLowerCase().includes(q) ||
        group.includes(q)
      );
    });
  }, [patients, patientSearch]);

  const activePatient = useMemo(
    () => patients.find((p) => p.id === activePatientId) || null,
    [patients, activePatientId]
  );

  const patientAssignments = useMemo(
    () =>
      activePatient
        ? getAssignmentsForPatient(activePatient.id, {
            requesterRole: user?.role || 'admin',
            requesterId: user?.id,
          })
        : [],
    [activePatient, getAssignmentsForPatient, user]
  );

  const assignmentCountsByPatient = useMemo(() => {
    const map = {};
    assignments.forEach((a) => {
      map[a.patientId] = (map[a.patientId] || 0) + 1;
    });
    return map;
  }, [assignments]);

  const handleSelectPatient = (patient) => {
    setActivePatientId(patient.id);
    selectPatient(patient.id);
    setFormError('');
    setSuccessToast(null);
  };

  const handleSwitchCaptureMode = (mode) => {
    if (mode === captureMode) return;
    setCaptureMode(mode);
    setStagedVideo(null);
    setFormError('');
  };

  const handleAssignSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setSuccessToast(null);

    if (!activePatient) {
      setFormError('Please select a patient from the list before assigning a video.');
      return;
    }
    if (!stagedVideo?.file) {
      setFormError(
        captureMode === 'upload'
          ? 'Please upload an exercise video file (MP4, MOV, or WebM) first.'
          : 'Please record an exercise demonstration using the camera first.'
      );
      return;
    }
    if (!form.exerciseName.trim()) {
      setFormError('Please enter an exercise name.');
      return;
    }
    if (!form.instructions.trim()) {
      setFormError('Please provide clear exercise instructions for the patient.');
      return;
    }

    setSaving(true);
    try {
      const created = await assignExerciseVideo({
        patientId: activePatient.id,
        therapistId: user?.id || 'PHY-101',
        therapistName: user?.name || 'Dr. Meera Subramanian',
        file: stagedVideo.file,
        videoUrl: stagedVideo.videoUrl,
        thumbnailUrl: stagedVideo.thumbnailUrl,
        videoSource: stagedVideo.source,
        fileName: stagedVideo.fileName,
        fileSize: stagedVideo.fileSize,
        videoDurationSeconds: stagedVideo.duration,
        ...form,
      });

      setStagedVideo(null);
      setForm(EMPTY_FORM);
      setSuccessToast({
        title: `Assigned "${created.exerciseName}" to ${activePatient.name} (${activePatient.id})`,
        detail:
          'The video and prescription are now saved and immediately available in this patient’s "My Assigned Exercises" section.',
      });
    } catch (err) {
      setFormError(err?.message || 'Unable to assign exercise video. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const openEditModal = (assignment) => {
    setEditingAssignment(assignment);
    setEditForm({
      exerciseName: assignment.exerciseName,
      exerciseCategory: assignment.exerciseCategory,
      instructions: assignment.instructions,
      repetitions: assignment.repetitions,
      sets: assignment.sets,
      duration: assignment.duration,
      frequency: assignment.frequency,
      therapistNotes: assignment.therapistNotes || '',
    });
    setEditReplacementVideo(null);
    setShowReplaceVideo(false);
    setEditCaptureMode('upload');
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editingAssignment) return;
    if (!editForm.exerciseName.trim() || !editForm.instructions.trim()) return;

    setEditSaving(true);
    try {
      await updateAssignment(editingAssignment.id, {
        ...editForm,
        newVideo: editReplacementVideo || undefined,
      });
      setEditingAssignment(null);
      setEditReplacementVideo(null);
      setSuccessToast({
        title: `Updated "${editForm.exerciseName}"`,
        detail: 'Changes have been synced to the patient’s assigned exercise card.',
      });
    } finally {
      setEditSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    const removedName = deleteTarget.exerciseName;
    await deleteAssignment(deleteTarget.id);
    setDeleteTarget(null);
    setSuccessToast({
      title: `Removed "${removedName}"`,
      detail: 'The exercise video assignment has been removed from this patient’s plan.',
    });
  };

  const completedCount = patientAssignments.filter((a) => a.status === 'completed').length;
  const viewedCount = patientAssignments.filter((a) => a.viewCount > 0).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-main sm:text-3xl">
            Assign Exercise Video
          </h1>
          <p className="mt-1 text-sm text-secondary">
            Select a patient, upload or record a guided exercise demonstration, and track completion in real time.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 self-start rounded-full border border-primary/25 bg-primary/10 px-3.5 py-1.5 text-xs font-bold text-primary">
          <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          <span>Patient-Scoped Private Sharing</span>
        </div>
      </div>

      {/* Success notification */}
      {successToast && (
        <div
          role="status"
          className="flex items-start justify-between gap-3 rounded-2xl border border-correct/35 bg-correct/10 p-4 text-sm"
        >
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-correct" aria-hidden="true" />
            <div>
              <p className="font-bold text-main">{successToast.title}</p>
              <p className="mt-0.5 text-xs text-secondary">{successToast.detail}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSuccessToast(null)}
            className="text-xs font-semibold text-secondary hover:text-main"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Main 2-column layout: Patient Selector (Left) + Assignment & Tracking Workspace (Right) */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* LEFT COLUMN: Searchable Patient List */}
        <Card className="lg:col-span-4 xl:col-span-4">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">1. Select Patient</CardTitle>
            <CardDescription>
              Choose the patient who should receive this exercise video.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-secondary"
                aria-hidden="true"
              />
              <input
                type="search"
                value={patientSearch}
                onChange={(e) => setPatientSearch(e.target.value)}
                placeholder="Search by name, ID, or condition…"
                aria-label="Search registered patients"
                className="h-11 w-full rounded-xl border border-border bg-app pl-10 pr-3.5 text-sm text-main placeholder:text-secondary/70 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
              />
            </div>

            <div className="max-h-[540px] space-y-2 overflow-y-auto pr-1">
              {filteredPatients.length === 0 ? (
                <p className="rounded-xl border border-dashed border-border p-4 text-center text-xs text-secondary">
                  No registered patients match &ldquo;{patientSearch}&rdquo;.
                </p>
              ) : (
                filteredPatients.map((patient) => {
                  const isSelected = patient.id === activePatientId;
                  const count = assignmentCountsByPatient[patient.id] || 0;
                  return (
                    <button
                      key={patient.id}
                      type="button"
                      onClick={() => handleSelectPatient(patient)}
                      className={cn(
                        'flex w-full items-start gap-3 rounded-2xl border p-3 text-left transition-all',
                        isSelected
                          ? 'border-primary bg-primary/10 shadow-sm'
                          : 'border-border bg-app/60 hover:border-primary/40 hover:bg-muted/60'
                      )}
                    >
                      <PatientAvatar
                        src={patient.avatarUrl}
                        name={patient.name}
                        size="md"
                        active={isSelected}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="truncate text-sm font-bold text-main">{patient.name}</p>
                          <span className="shrink-0 rounded-md bg-card px-1.5 py-0.5 text-[11px] font-bold text-primary border border-border">
                            {patient.id}
                          </span>
                        </div>
                        <p className="mt-0.5 truncate text-xs text-secondary">
                          {patient.condition}
                        </p>
                        <div className="mt-1 space-y-0.5 text-[11px] text-secondary">
                          {patient.phone && (
                            <p className="flex items-center gap-1 truncate">
                              <Phone className="h-3 w-3 shrink-0 text-primary" />
                              <span>{patient.phone}</span>
                            </p>
                          )}
                          {patient.email && (
                            <p className="flex items-center gap-1 truncate">
                              <Mail className="h-3 w-3 shrink-0 text-primary" />
                              <span className="truncate">{patient.email}</span>
                            </p>
                          )}
                        </div>
                        <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px] font-semibold text-secondary">
                          <span>{patient.age}y • {patient.gender}</span>
                          <span>•</span>
                          <span className="text-primary">
                            {count} {count === 1 ? 'video' : 'videos'} assigned
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </CardContent>
        </Card>

        {/* RIGHT COLUMN: Selected Patient Profile + Assign / Tracking Workspace */}
        <div className="space-y-6 lg:col-span-8 xl:col-span-8">
          {!activePatient ? (
            <EmptyState
              title="Select a patient to get started"
              description="Choose a registered patient from the left panel to assign a new exercise video or review their existing assignments."
            />
          ) : (
            <>
              {/* Selected Patient Profile Summary */}
              <Card className="border-primary/25">
                <CardContent className="p-5">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3.5">
                      <PatientAvatar
                        src={activePatient.avatarUrl}
                        name={activePatient.name}
                        size="lg"
                        active
                      />
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="font-display text-lg font-extrabold text-main">
                            {activePatient.name}
                          </h2>
                          <span className="rounded-full bg-primary/12 px-2.5 py-0.5 text-xs font-bold text-primary">
                            {activePatient.id}
                          </span>
                          <span className="inline-flex items-center gap-1 rounded-full bg-correct/12 px-2.5 py-0.5 text-xs font-bold text-correct">
                            <UserCheck className="h-3.5 w-3.5" />
                            <span>Selected</span>
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-secondary">
                          {activePatient.condition} • {getPatientAffectedBodyPart(activePatient)} • {activePatient.stage}
                        </p>
                        <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-0.5 text-xs text-secondary">
                          {activePatient.phone && (
                            <span className="inline-flex items-center gap-1">
                              <Phone className="h-3.5 w-3.5 text-primary" />
                              {activePatient.phone}
                            </span>
                          )}
                          {activePatient.email && (
                            <span className="inline-flex items-center gap-1">
                              <Mail className="h-3.5 w-3.5 text-primary" />
                              {activePatient.email}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2 text-xs">
                      <div className="rounded-xl border border-border bg-app px-3 py-1.5 text-center">
                        <p className="font-extrabold text-main">{patientAssignments.length}</p>
                        <p className="text-[11px] text-secondary">Assigned</p>
                      </div>
                      <div className="rounded-xl border border-border bg-app px-3 py-1.5 text-center">
                        <p className="font-extrabold text-primary">{viewedCount}</p>
                        <p className="text-[11px] text-secondary">Viewed</p>
                      </div>
                      <div className="rounded-xl border border-border bg-app px-3 py-1.5 text-center">
                        <p className="font-extrabold text-correct">{completedCount}</p>
                        <p className="text-[11px] text-secondary">Completed</p>
                      </div>
                    </div>
                  </div>

                  {/* Workspace mode tabs */}
                  <div className="mt-5 flex flex-wrap gap-2 border-t border-border pt-4">
                    <button
                      type="button"
                      onClick={() => setWorkspaceTab('assign')}
                      className={cn(
                        'inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition-colors',
                        workspaceTab === 'assign'
                          ? 'bg-primary text-primary-foreground shadow-sm'
                          : 'bg-app text-secondary hover:bg-muted hover:text-main'
                      )}
                    >
                      <Video className="h-4 w-4" />
                      <span>Assign New Video</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setWorkspaceTab('tracking')}
                      className={cn(
                        'inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition-colors',
                        workspaceTab === 'tracking'
                          ? 'bg-primary text-primary-foreground shadow-sm'
                          : 'bg-app text-secondary hover:bg-muted hover:text-main'
                      )}
                    >
                      <History className="h-4 w-4" />
                      <span>Assigned Videos &amp; Tracking ({patientAssignments.length})</span>
                    </button>
                  </div>
                </CardContent>
              </Card>

              {workspaceTab === 'assign' ? (
                <form onSubmit={handleAssignSubmit} className="space-y-6" noValidate>
                  {/* Step 2: Upload OR Live Camera Recording */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">
                        2. Add Exercise Demonstration Video
                      </CardTitle>
                      <CardDescription>
                        Choose whether to upload a pre-recorded video (MP4, MOV, WebM) or record a live demonstration with your camera.
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-5">
                      {/* Clear separation between Upload & Record */}
                      <div
                        className="grid grid-cols-1 gap-3 sm:grid-cols-2"
                        role="tablist"
                        aria-label="Video input method"
                      >
                        <button
                          type="button"
                          role="tab"
                          aria-selected={captureMode === 'upload'}
                          onClick={() => handleSwitchCaptureMode('upload')}
                          className={cn(
                            'flex items-center gap-3 rounded-2xl border-2 p-4 text-left transition-all',
                            captureMode === 'upload'
                              ? 'border-primary bg-primary/10 shadow-sm'
                              : 'border-border bg-app/60 hover:border-primary/40'
                          )}
                        >
                          <div
                            className={cn(
                              'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl',
                              captureMode === 'upload'
                                ? 'bg-primary text-primary-foreground'
                                : 'bg-card text-secondary border border-border'
                            )}
                          >
                            <UploadCloud className="h-5 w-5" />
                          </div>
                          <div>
                            <p className="text-sm font-bold text-main">Option A — Upload Video</p>
                            <p className="text-xs text-secondary">
                              Upload MP4, MOV, or WebM from your device
                            </p>
                          </div>
                        </button>

                        <button
                          type="button"
                          role="tab"
                          aria-selected={captureMode === 'record'}
                          onClick={() => handleSwitchCaptureMode('record')}
                          className={cn(
                            'flex items-center gap-3 rounded-2xl border-2 p-4 text-left transition-all',
                            captureMode === 'record'
                              ? 'border-primary bg-primary/10 shadow-sm'
                              : 'border-border bg-app/60 hover:border-primary/40'
                          )}
                        >
                          <div
                            className={cn(
                              'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl',
                              captureMode === 'record'
                                ? 'bg-primary text-primary-foreground'
                                : 'bg-card text-secondary border border-border'
                            )}
                          >
                            <Camera className="h-5 w-5" />
                          </div>
                          <div>
                            <p className="text-sm font-bold text-main">
                              Option B — Record Using Camera
                            </p>
                            <p className="text-xs text-secondary">
                              Live camera with Start, Pause, Resume &amp; Stop
                            </p>
                          </div>
                        </button>
                      </div>

                      {captureMode === 'upload' ? (
                        <VideoUploader
                          selectedVideo={stagedVideo}
                          onVideoReady={(video) => {
                            setStagedVideo(video);
                            setFormError('');
                          }}
                          onClear={() => setStagedVideo(null)}
                        />
                      ) : (
                        <VideoRecorder
                          selectedVideo={stagedVideo}
                          onVideoReady={(video) => {
                            setStagedVideo(video);
                            setFormError('');
                          }}
                          onClear={() => setStagedVideo(null)}
                        />
                      )}
                    </CardContent>
                  </Card>

                  {/* Step 3: Exercise Details & Prescription */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">
                        3. Exercise Details &amp; Prescription
                      </CardTitle>
                      <CardDescription>
                        Provide clear clinical instructions and dosage for {activePatient.name}.
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor="assign-ex-name"
                            className="mb-1.5 block text-sm font-semibold text-main"
                          >
                            Exercise Name <span className="text-unsafe">*</span>
                          </label>
                          <input
                            id="assign-ex-name"
                            type="text"
                            required
                            value={form.exerciseName}
                            onChange={(e) =>
                              setForm((prev) => ({ ...prev, exerciseName: e.target.value }))
                            }
                            placeholder="e.g., Seated Knee Extension"
                            className="h-11 w-full rounded-xl border border-border bg-app px-3.5 text-sm text-main placeholder:text-secondary/70 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="assign-ex-category"
                            className="mb-1.5 block text-sm font-semibold text-main"
                          >
                            Exercise Category
                          </label>
                          <select
                            id="assign-ex-category"
                            value={form.exerciseCategory}
                            onChange={(e) =>
                              setForm((prev) => ({ ...prev, exerciseCategory: e.target.value }))
                            }
                            className="h-11 w-full rounded-xl border border-border bg-app px-3.5 text-sm text-main focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
                          >
                            {EXERCISE_VIDEO_CATEGORIES.map((cat) => (
                              <option key={cat} value={cat}>
                                {cat}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="assign-ex-instructions"
                          className="mb-1.5 block text-sm font-semibold text-main"
                        >
                          Exercise Instructions <span className="text-unsafe">*</span>
                        </label>
                        <textarea
                          id="assign-ex-instructions"
                          rows={3}
                          required
                          value={form.instructions}
                          onChange={(e) =>
                            setForm((prev) => ({ ...prev, instructions: e.target.value }))
                          }
                          placeholder="Step-by-step posture, tempo, breathing, and safety cues…"
                          className="w-full rounded-xl border border-border bg-app p-3.5 text-sm text-main placeholder:text-secondary/70 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
                        />
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        <div>
                          <label
                            htmlFor="assign-ex-reps"
                            className="mb-1.5 block text-xs font-semibold text-secondary"
                          >
                            Repetitions
                          </label>
                          <input
                            id="assign-ex-reps"
                            type="text"
                            value={form.repetitions}
                            onChange={(e) =>
                              setForm((prev) => ({ ...prev, repetitions: e.target.value }))
                            }
                            placeholder="12 reps"
                            className="h-11 w-full rounded-xl border border-border bg-app px-3.5 text-sm text-main focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="assign-ex-sets"
                            className="mb-1.5 block text-xs font-semibold text-secondary"
                          >
                            Sets
                          </label>
                          <input
                            id="assign-ex-sets"
                            type="text"
                            value={form.sets}
                            onChange={(e) =>
                              setForm((prev) => ({ ...prev, sets: e.target.value }))
                            }
                            placeholder="3 sets"
                            className="h-11 w-full rounded-xl border border-border bg-app px-3.5 text-sm text-main focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="assign-ex-duration"
                            className="mb-1.5 block text-xs font-semibold text-secondary"
                          >
                            Duration
                          </label>
                          <input
                            id="assign-ex-duration"
                            type="text"
                            value={form.duration}
                            onChange={(e) =>
                              setForm((prev) => ({ ...prev, duration: e.target.value }))
                            }
                            placeholder="10 mins"
                            className="h-11 w-full rounded-xl border border-border bg-app px-3.5 text-sm text-main focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="assign-ex-frequency"
                            className="mb-1.5 block text-xs font-semibold text-secondary"
                          >
                            Frequency
                          </label>
                          <select
                            id="assign-ex-frequency"
                            value={form.frequency}
                            onChange={(e) =>
                              setForm((prev) => ({ ...prev, frequency: e.target.value }))
                            }
                            className="h-11 w-full rounded-xl border border-border bg-app px-3.5 text-sm text-main focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
                          >
                            {EXERCISE_FREQUENCIES.map((freq) => (
                              <option key={freq} value={freq}>
                                {freq}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="assign-ex-notes"
                          className="mb-1.5 block text-sm font-semibold text-main"
                        >
                          Therapist Notes (Optional)
                        </label>
                        <textarea
                          id="assign-ex-notes"
                          rows={2}
                          value={form.therapistNotes}
                          onChange={(e) =>
                            setForm((prev) => ({ ...prev, therapistNotes: e.target.value }))
                          }
                          placeholder="Pain limits, precautions, or comfort guidance for this patient…"
                          className="w-full rounded-xl border border-border bg-app p-3.5 text-sm text-main placeholder:text-secondary/70 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
                        />
                      </div>

                      {formError && (
                        <div
                          role="alert"
                          className="flex items-start gap-2.5 rounded-xl border border-unsafe/30 bg-unsafe/10 p-3.5 text-sm text-unsafe"
                        >
                          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                          <span>{formError}</span>
                        </div>
                      )}

                      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
                        <p className="text-xs text-secondary">
                          Will be visible exclusively to{' '}
                          <strong className="text-main">
                            {activePatient.name} ({activePatient.id})
                          </strong>
                          .
                        </p>
                        <Button type="submit" size="lg" disabled={saving}>
                          {saving ? (
                            <>
                              <Loader2 className="h-4 w-4 animate-spin" />
                              <span>Assigning Video…</span>
                            </>
                          ) : (
                            <>
                              <Send className="h-4 w-4" />
                              <span>Assign to Patient</span>
                            </>
                          )}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </form>
              ) : (
                /* TRACKING VIEW: Existing Assigned Videos for Selected Patient */
                <div className="space-y-4">
                  {patientAssignments.length === 0 ? (
                    <EmptyState
                      title={`No exercise videos assigned to ${activePatient.name} yet`}
                      description="Switch to 'Assign New Video' to upload or record a personalized exercise demonstration for this patient."
                      action={
                        <Button onClick={() => setWorkspaceTab('assign')}>
                          <Video className="h-4 w-4" />
                          <span>Assign First Video</span>
                        </Button>
                      }
                    />
                  ) : (
                    patientAssignments.map((item) => {
                      const history = getCompletionsForAssignment(item.id);
                      const isExpanded = expandedHistoryId === item.id;
                      const badgeStatus =
                        item.status === 'completed'
                          ? 'correct'
                          : item.status === 'viewed'
                            ? 'ai'
                            : 'adjust';
                      const badgeLabel =
                        item.status === 'completed'
                          ? `Completed (${history.length}x)`
                          : item.status === 'viewed'
                            ? `Viewed (${item.viewCount}x)`
                            : 'Assigned • Not Viewed';

                      return (
                        <Card key={item.id} className="overflow-hidden">
                          <CardContent className="p-5">
                            <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                              <div className="space-y-2 flex-1 min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                  <h3 className="font-display text-lg font-bold text-main">
                                    {item.exerciseName}
                                  </h3>
                                  <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-bold text-primary">
                                    {item.exerciseCategory}
                                  </span>
                                  <StatusBadge status={badgeStatus} label={badgeLabel} />
                                </div>

                                <p className="text-sm text-secondary">{item.instructions}</p>

                                <div className="flex flex-wrap gap-2 pt-1 text-xs font-semibold text-main">
                                  <span className="inline-flex items-center gap-1 rounded-lg bg-app px-2.5 py-1 border border-border">
                                    <Repeat className="h-3.5 w-3.5 text-primary" />
                                    {item.repetitions}
                                  </span>
                                  <span className="inline-flex items-center gap-1 rounded-lg bg-app px-2.5 py-1 border border-border">
                                    <Layers className="h-3.5 w-3.5 text-primary" />
                                    {item.sets}
                                  </span>
                                  <span className="inline-flex items-center gap-1 rounded-lg bg-app px-2.5 py-1 border border-border">
                                    <Clock className="h-3.5 w-3.5 text-ai" />
                                    {item.duration}
                                  </span>
                                  <span className="inline-flex items-center gap-1 rounded-lg bg-app px-2.5 py-1 border border-border">
                                    <CalendarDays className="h-3.5 w-3.5 text-correct" />
                                    {item.frequency}
                                  </span>
                                </div>

                                {item.therapistNotes && (
                                  <p className="rounded-xl border border-primary/20 bg-primary/5 px-3 py-2 text-xs text-main">
                                    <strong className="text-primary">Therapist Notes:</strong>{' '}
                                    {item.therapistNotes}
                                  </p>
                                )}

                                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-xs text-secondary">
                                  <span>Assigned: {formatDateTime(item.assignedAt)}</span>
                                  <span className="inline-flex items-center gap-1">
                                    <Eye className="h-3.5 w-3.5" />
                                    {item.viewedAt
                                      ? `Last viewed: ${formatDateTime(item.viewedAt)}`
                                      : 'Not viewed yet'}
                                  </span>
                                  {item.videoDurationSeconds > 0 && (
                                    <span>Clip: {formatDuration(item.videoDurationSeconds)}</span>
                                  )}
                                </div>
                              </div>

                              {/* Action buttons */}
                              <div className="flex flex-wrap gap-2 md:flex-col md:items-end">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => setPreviewAssignment(item)}
                                >
                                  <PlayCircle className="h-4 w-4" />
                                  <span>Preview Video</span>
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => openEditModal(item)}
                                >
                                  <Pencil className="h-4 w-4" />
                                  <span>Edit / Replace</span>
                                </Button>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => setDeleteTarget(item)}
                                  className="text-unsafe hover:bg-unsafe/10 hover:text-unsafe"
                                >
                                  <Trash2 className="h-4 w-4" />
                                  <span>Remove</span>
                                </Button>
                              </div>
                            </div>

                            {/* Completion history toggle */}
                            <div className="mt-4 border-t border-border pt-3">
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedHistoryId(isExpanded ? null : item.id)
                                }
                                className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline"
                              >
                                {isExpanded ? (
                                  <ChevronUp className="h-4 w-4" />
                                ) : (
                                  <ChevronDown className="h-4 w-4" />
                                )}
                                <span>
                                  Completion History ({history.length}{' '}
                                  {history.length === 1 ? 'record' : 'records'})
                                </span>
                              </button>

                              {isExpanded && (
                                <div className="mt-3 space-y-2">
                                  {history.length === 0 ? (
                                    <p className="text-xs text-secondary">
                                      No completions logged by the patient yet.
                                    </p>
                                  ) : (
                                    history.map((rec) => (
                                      <div
                                        key={rec.id}
                                        className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-app/70 px-3 py-2 text-xs"
                                      >
                                        <div className="flex items-center gap-2">
                                          <CheckCircle2 className="h-4 w-4 text-correct shrink-0" />
                                          <span className="font-semibold text-main">
                                            Completed on {formatDateTime(rec.completedAt)}
                                          </span>
                                        </div>
                                        {rec.patientFeedback && (
                                          <span className="italic text-secondary">
                                            &ldquo;{rec.patientFeedback}&rdquo;
                                          </span>
                                        )}
                                      </div>
                                    ))
                                  )}
                                </div>
                              )}
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Video Preview Modal */}
      <Modal
        open={Boolean(previewAssignment)}
        onClose={() => setPreviewAssignment(null)}
        title={previewAssignment?.exerciseName || 'Exercise Video Preview'}
        description={
          previewAssignment
            ? `${previewAssignment.exerciseCategory} • ${previewAssignment.repetitions} × ${previewAssignment.sets} • ${previewAssignment.frequency}`
            : ''
        }
      >
        {previewAssignment && (
          <div className="space-y-4">
            <AssignedVideoPlayer assignment={previewAssignment} />
            <div className="rounded-xl border border-border bg-app/70 p-3.5 text-sm text-main">
              <p className="text-xs font-bold uppercase tracking-wider text-secondary">
                Instructions
              </p>
              <p className="mt-1">{previewAssignment.instructions}</p>
            </div>
          </div>
        )}
      </Modal>

      {/* Edit / Replace Video Modal */}
      <Modal
        open={Boolean(editingAssignment)}
        onClose={() => setEditingAssignment(null)}
        title="Edit Assigned Exercise"
        description="Update instructions, prescription, or replace the demonstration video."
        className="max-w-3xl"
      >
        {editingAssignment && (
          <form onSubmit={handleSaveEdit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-secondary">
                  Exercise Name
                </label>
                <input
                  type="text"
                  required
                  value={editForm.exerciseName}
                  onChange={(e) =>
                    setEditForm((prev) => ({ ...prev, exerciseName: e.target.value }))
                  }
                  className="h-10 w-full rounded-xl border border-border bg-app px-3 text-sm text-main focus:border-primary focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-secondary">
                  Category
                </label>
                <select
                  value={editForm.exerciseCategory}
                  onChange={(e) =>
                    setEditForm((prev) => ({ ...prev, exerciseCategory: e.target.value }))
                  }
                  className="h-10 w-full rounded-xl border border-border bg-app px-3 text-sm text-main focus:border-primary focus:outline-none"
                >
                  {EXERCISE_VIDEO_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-secondary">
                Instructions
              </label>
              <textarea
                rows={3}
                required
                value={editForm.instructions}
                onChange={(e) =>
                  setEditForm((prev) => ({ ...prev, instructions: e.target.value }))
                }
                className="w-full rounded-xl border border-border bg-app p-3 text-sm text-main focus:border-primary focus:outline-none"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-secondary">Reps</label>
                <input
                  type="text"
                  value={editForm.repetitions}
                  onChange={(e) =>
                    setEditForm((prev) => ({ ...prev, repetitions: e.target.value }))
                  }
                  className="h-10 w-full rounded-xl border border-border bg-app px-3 text-sm text-main"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-secondary">Sets</label>
                <input
                  type="text"
                  value={editForm.sets}
                  onChange={(e) => setEditForm((prev) => ({ ...prev, sets: e.target.value }))}
                  className="h-10 w-full rounded-xl border border-border bg-app px-3 text-sm text-main"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-secondary">
                  Duration
                </label>
                <input
                  type="text"
                  value={editForm.duration}
                  onChange={(e) =>
                    setEditForm((prev) => ({ ...prev, duration: e.target.value }))
                  }
                  className="h-10 w-full rounded-xl border border-border bg-app px-3 text-sm text-main"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-secondary">
                  Frequency
                </label>
                <select
                  value={editForm.frequency}
                  onChange={(e) =>
                    setEditForm((prev) => ({ ...prev, frequency: e.target.value }))
                  }
                  className="h-10 w-full rounded-xl border border-border bg-app px-3 text-sm text-main"
                >
                  {EXERCISE_FREQUENCIES.map((freq) => (
                    <option key={freq} value={freq}>
                      {freq}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-secondary">
                Therapist Notes
              </label>
              <textarea
                rows={2}
                value={editForm.therapistNotes}
                onChange={(e) =>
                  setEditForm((prev) => ({ ...prev, therapistNotes: e.target.value }))
                }
                className="w-full rounded-xl border border-border bg-app p-3 text-sm text-main"
              />
            </div>

            {/* Optional Replace Video section */}
            <div className="rounded-2xl border border-border bg-app/50 p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-bold text-main">Replace Demonstration Video</p>
                  <p className="text-xs text-secondary">
                    Current file: {editingAssignment.fileName}
                  </p>
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setShowReplaceVideo((prev) => !prev);
                    setEditReplacementVideo(null);
                  }}
                >
                  {showReplaceVideo ? 'Keep Current Video' : 'Replace Video'}
                </Button>
              </div>

              {showReplaceVideo && (
                <div className="space-y-3 pt-2">
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant={editCaptureMode === 'upload' ? 'default' : 'outline'}
                      onClick={() => {
                        setEditCaptureMode('upload');
                        setEditReplacementVideo(null);
                      }}
                    >
                      <UploadCloud className="h-4 w-4" />
                      <span>Upload New File</span>
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant={editCaptureMode === 'record' ? 'default' : 'outline'}
                      onClick={() => {
                        setEditCaptureMode('record');
                        setEditReplacementVideo(null);
                      }}
                    >
                      <Camera className="h-4 w-4" />
                      <span>Record New Video</span>
                    </Button>
                  </div>

                  {editCaptureMode === 'upload' ? (
                    <VideoUploader
                      selectedVideo={editReplacementVideo}
                      onVideoReady={setEditReplacementVideo}
                      onClear={() => setEditReplacementVideo(null)}
                    />
                  ) : (
                    <VideoRecorder
                      selectedVideo={editReplacementVideo}
                      onVideoReady={setEditReplacementVideo}
                      onClear={() => setEditReplacementVideo(null)}
                    />
                  )}
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditingAssignment(null)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={editSaving}>
                {editSaving ? 'Saving…' : 'Save Changes'}
              </Button>
            </div>
          </form>
        )}
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Remove Assigned Exercise?"
        description="This will remove the exercise video and its completion history from this patient’s dashboard."
      >
        {deleteTarget && (
          <div className="space-y-4">
            <p className="text-sm text-main">
              Are you sure you want to remove <strong>{deleteTarget.exerciseName}</strong> from{' '}
              <strong>{activePatient?.name}</strong>?
            </p>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setDeleteTarget(null)}>
                Cancel
              </Button>
              <Button variant="unsafe" onClick={handleConfirmDelete}>
                <Trash2 className="h-4 w-4" />
                <span>Remove Assignment</span>
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
