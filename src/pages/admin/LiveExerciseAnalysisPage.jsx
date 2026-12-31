import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Camera,
  CameraOff,
  Play,
  Pause,
  Square,
  Volume2,
  VolumeX,
  AlertCircle,
  CheckCircle2,
  Ruler,
  Repeat,
  Clock,
  Activity,
  ShieldAlert,
  UserCheck,
  Video,
  Plus,
  Minus,
  ShieldCheck,
  Lock,
  Languages,
  Zap,
} from 'lucide-react';
import { PageHeader } from '@/components/common/StatCard';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Modal } from '@/components/common/Modal';
import {
  usePatient,
  getPatientAffectedBodyPart,
  getPatientCohort,
} from '@/contexts/PatientContext';
import { useClinicalData } from '@/contexts/ClinicalDataContext';
import { INTEGRATION_CONFIG } from '@/services/apiArchitecture';

const MULTILINGUAL_CUES = {
  'en-IN': {
    label: 'English',
    cues: [
      'Maintain proper body alignment.',
      'Avoid excessive trunk leaning.',
      'Complete the prescribed movement range.',
      'Follow the configured movement restriction.',
    ],
    fatigueCue: 'Kinematic fatigue or tremor noticed — pause and rest briefly.',
  },
  'hi-IN': {
    label: 'हिन्दी (Hindi)',
    cues: [
      'शरीर का सही संतुलन और मुद्रा बनाए रखें।',
      'धड़ को अधिक झुकाने से बचें।',
      'निर्धारित मूवमेंट रेंज को धीरे-धीरे पूरा करें।',
      'डॉक्टर द्वारा तय सुरक्षित सीमा का पालन करें।',
    ],
    fatigueCue: 'थकान या कंपन देखा गया है — कृपया थोड़ी देर विश्राम करें।',
  },
  'ta-IN': {
    label: 'தமிழ் (Tamil)',
    cues: [
      'சரியான உடல் நேர்க்கோட்டை பராமரிக்கவும்.',
      'உடலை அதிகமாக சாய்ப்பதைத் தவிர்க்கவும்.',
      'பரிந்துரைக்கப்பட்ட இயக்க வரம்பை மெதுவாக முடிக்கவும்.',
      'மருத்துவர் நிர்ணயித்த பாதுகாப்பான வரம்பைப் பின்பற்றவும்.',
    ],
    fatigueCue: 'சோர்வு அல்லது நடுக்கம் காணப்படுகிறது — சற்று ஓய்வெடுக்கவும்.',
  },
};

function formatTimer(totalSec) {
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function LiveExerciseAnalysisPage() {
  const { patients, selectedPatient, selectedPatientId, selectPatient } = usePatient();
  const { exercises, prescriptions, addSession, radiographicConstraints } = useClinicalData();
  const activeRadiographicConstraint = radiographicConstraints[selectedPatientId] || null;
  const patientCohort = getPatientCohort(selectedPatient);

  const patientPrescriptions = useMemo(
    () => prescriptions.filter((rx) => rx.patientId === selectedPatientId),
    [prescriptions, selectedPatientId]
  );

  const [selectedRxId, setSelectedRxId] = useState(
    patientPrescriptions[0]?.id || exercises[0]?.id || ''
  );

  // Sync default assigned exercise when patient changes
  useEffect(() => {
    if (patientPrescriptions.length > 0) {
      setSelectedRxId(patientPrescriptions[0].id);
    } else if (exercises.length > 0) {
      setSelectedRxId(exercises[0].id);
    }
  }, [selectedPatientId, patientPrescriptions.length]); // eslint-disable-line react-hooks/exhaustive-deps

  const activePrescription = useMemo(() => {
    const rx = patientPrescriptions.find((r) => r.id === selectedRxId);
    if (rx) return rx;
    const ex = exercises.find((e) => e.id === selectedRxId) || exercises[0];
    if (!ex) return null;
    return {
      id: ex.id,
      exerciseId: ex.id,
      exerciseName: ex.name,
      targetBodyPart: getPatientAffectedBodyPart(selectedPatient),
      targetJoint: ex.targetJoint,
      referenceAngleMin: ex.referenceAngleMin,
      referenceAngleMax: ex.referenceAngleMax,
      targetRom: ex.prescribedRom,
      sets: ex.defaultSets,
      reps: ex.defaultReps,
      durationMin: ex.defaultDurationMin,
      holdSec: ex.defaultHoldSec,
      movementRestrictions: 'Follow clinician-configured pain-free movement limits.',
      clinicalInstructions: ex.description,
    };
  }, [patientPrescriptions, selectedRxId, exercises, selectedPatient]);

  // Camera & session state
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const [cameraState, setCameraState] = useState('idle'); // idle | connecting | active | error
  const [cameraError, setCameraError] = useState('');

  const [sessionState, setSessionState] = useState('idle'); // idle | running | paused
  const [elapsedSec, setElapsedSec] = useState(0);
  const [completedReps, setCompletedReps] = useState(0);
  const [audioFeedbackEnabled, setAudioFeedbackEnabled] = useState(true);
  const [voiceLang, setVoiceLang] = useState('en-IN');
  const [activeFeedback, setActiveFeedback] = useState(null);
  const [feedbackLog, setFeedbackLog] = useState([]);
  const [deviationNotes, setDeviationNotes] = useState([]);
  const [summarySession, setSummarySession] = useState(null);

  const poseBackendConnected = INTEGRATION_CONFIG.aiVision.endpoint !== 'not-configured';

  // Live duration timer
  useEffect(() => {
    if (sessionState !== 'running') return undefined;
    const timer = setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [sessionState]);

  // Cleanup camera stream on unmount
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  const startCamera = async () => {
    setCameraError('');
    setCameraState('connecting');
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error('Camera API is not supported in this browser.');
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setCameraState('active');
    } catch (err) {
      setCameraState('error');
      setCameraError(
        err?.message ||
          'Unable to access camera. Check browser permissions or connect a webcam.'
      );
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraState('idle');
  };

  const deliverFeedback = (message) => {
    setActiveFeedback({ message, time: formatTimer(elapsedSec) });
    setFeedbackLog((prev) => [{ message, time: formatTimer(elapsedSec) }, ...prev]);
    if (
      !deviationNotes.includes(message) &&
      sessionState !== 'idle'
    ) {
      setDeviationNotes((prev) => [...prev, message]);
    }
    if (audioFeedbackEnabled && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(message);
        utterance.lang = voiceLang;
        utterance.rate = 0.95;
        window.speechSynthesis.speak(utterance);
      } catch {
        // Ignore speech synthesis errors on restricted devices
      }
    }
  };

  const handleStartSession = () => {
    setElapsedSec(0);
    setCompletedReps(0);
    setFeedbackLog([]);
    setDeviationNotes([]);
    setActiveFeedback(null);
    setSessionState('running');
    if (cameraState === 'idle') {
      startCamera();
    }
  };

  const handlePauseSession = () => setSessionState('paused');
  const handleResumeSession = () => setSessionState('running');

  const handleEndSession = () => {
    setSessionState('idle');
    stopCamera();

    const prescribedTotal =
      (activePrescription?.sets || 3) * (activePrescription?.reps || 10);

    const saved = addSession({
      patientId: selectedPatient?.id || 'PT-2041',
      patientName: selectedPatient?.name || 'Patient',
      condition: selectedPatient?.condition || '',
      affectedBodyPart:
        activePrescription?.targetBodyPart || getPatientAffectedBodyPart(selectedPatient),
      exerciseId: activePrescription?.exerciseId || 'EX-01',
      exerciseName: activePrescription?.exerciseName || 'Rehabilitation Exercise',
      date: new Date().toISOString().slice(0, 10),
      time: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
      prescribedReps: prescribedTotal,
      completedReps,
      measuredJointAngle: poseBackendConnected ? 'Live stream' : 'Awaiting pose model',
      measuredRomDeg: 0,
      prescribedRomDeg: activePrescription?.referenceAngleMax || 0,
      romObservation: poseBackendConnected
        ? `Target: ${activePrescription?.targetRom}`
        : `Pose model not connected (Target: ${activePrescription?.targetRom || 'Configured'})`,
      durationSec: elapsedSec,
      deviations:
        deviationNotes.length > 0
          ? deviationNotes
          : ['No manual deviations flagged during session'],
      postureObservations: poseBackendConnected
        ? ['Captured via live pose estimation stream.']
        : ['Camera-only session recorded without live MediaPipe/OpenCV backend connected.'],
      compensatoryObservations:
        deviationNotes.length > 0 ? deviationNotes : ['None flagged by clinician.'],
      feedbackProvided:
        feedbackLog.length > 0
          ? feedbackLog.map((f) => f.message)
          : ['Standard verbal guidance'],
      reviewStatus: 'Needs Review',
      therapistComments: '',
    });

    setSummarySession(saved);
  };

  const prescribedTotalReps =
    (activePrescription?.sets || 3) * (activePrescription?.reps || 10);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Live Exercise Analysis"
        description="Real-time camera-based exercise monitoring with joint tracking readiness, repetition tracking, corrective feedback, and structured session summaries."
        badge={
          selectedPatient ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
              <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
              {selectedPatient.id} • {selectedPatient.name}
            </span>
          ) : null
        }
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-correct/30 bg-correct/10 px-3 py-1.5 text-xs font-semibold text-correct">
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              Zero-Video Privacy (Local Edge Only)
            </span>
            <Link to="/admin/video-analysis">
              <Button variant="outline" size="sm">
                <Video className="h-4 w-4" aria-hidden="true" />
                <span>Upload Recorded Video</span>
              </Button>
            </Link>
          </div>
        }
      />

      {/* Active Radiographic & Deterministic Safety Guardrails Strip */}
      <Card className="border-primary/30 bg-primary/5 p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-2.5">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
            <div className="text-xs">
              <p className="font-bold text-main">
                Deterministic Safety Guardrails — {patientCohort.name}
              </p>
              <p className="text-secondary">
                {activeRadiographicConstraint
                  ? `Anchored to X-ray (${activeRadiographicConstraint.fractureUnionStage}): Max Safe ROM ${activeRadiographicConstraint.maxSafeRomDeg}° • Weight-Bearing Limit ${activeRadiographicConstraint.weightBearingLimitPct}% BW.`
                  : 'No radiographic constraints linked yet. Configure pre/post-op X-ray limits in X-ray Analysis.'}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-lg border border-border bg-card px-2.5 py-1 font-bold text-primary">
              Max ROM: {activeRadiographicConstraint?.maxSafeRomDeg ?? activePrescription?.referenceAngleMax ?? '—'}°
            </span>
            <span className="rounded-lg border border-border bg-card px-2.5 py-1 font-bold text-main">
              Weight-Bearing: {activeRadiographicConstraint?.weightBearingLimitPct ?? 100}% BW
            </span>
            <Link to="/admin/xray-analysis">
              <Button variant="outline" size="sm">
                Edit X-ray Limits
              </Button>
            </Link>
          </div>
        </div>
      </Card>

      {/* Patient & Assigned Exercise Selector Bar */}
      <Card className="p-4">
        <div className="grid gap-4 md:grid-cols-3">
          <div className="space-y-1">
            <label htmlFor="live-patient" className="text-xs font-semibold text-secondary">
              Patient
            </label>
            <select
              id="live-patient"
              value={selectedPatientId}
              onChange={(e) => selectPatient(e.target.value)}
              disabled={sessionState !== 'idle'}
              className="h-11 w-full rounded-xl border border-border bg-app px-3 text-sm font-semibold text-main disabled:opacity-60"
            >
              {patients.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.id} — {p.name} ({p.condition})
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label htmlFor="live-exercise" className="text-xs font-semibold text-secondary">
              Assigned Exercise
            </label>
            <select
              id="live-exercise"
              value={selectedRxId}
              onChange={(e) => setSelectedRxId(e.target.value)}
              disabled={sessionState !== 'idle'}
              className="h-11 w-full rounded-xl border border-border bg-app px-3 text-sm font-medium text-main disabled:opacity-60"
            >
              {patientPrescriptions.length > 0 && (
                <optgroup label="Prescribed for This Patient">
                  {patientPrescriptions.map((rx) => (
                    <option key={rx.id} value={rx.id}>
                      {rx.exerciseName} — Target {rx.targetRom} ({rx.sets}×{rx.reps})
                    </option>
                  ))}
                </optgroup>
              )}
              <optgroup label="Exercise Library">
                {exercises.map((ex) => (
                  <option key={ex.id} value={ex.id}>
                    {ex.name} ({ex.category})
                  </option>
                ))}
              </optgroup>
            </select>
          </div>

          <div className="flex items-end justify-between gap-2 rounded-xl border border-border bg-app/70 px-3.5 py-2">
            <div className="text-xs">
              <p className="font-semibold text-secondary">Target Joint & ROM</p>
              <p className="font-bold text-main">
                {activePrescription?.targetJoint} • {activePrescription?.targetRom}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setAudioFeedbackEnabled((v) => !v)}
              aria-label={audioFeedbackEnabled ? 'Mute audio cues' : 'Enable audio cues'}
              className="flex h-9 items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 text-xs font-semibold text-main hover:bg-muted"
            >
              {audioFeedbackEnabled ? (
                <>
                  <Volume2 className="h-4 w-4 text-primary" />
                  <span>Audio On</span>
                </>
              ) : (
                <>
                  <VolumeX className="h-4 w-4 text-secondary" />
                  <span>Muted</span>
                </>
              )}
            </button>
          </div>
        </div>
      </Card>

      {/* Main Monitoring Workspace */}
      <div className="grid gap-6 xl:grid-cols-12">
        {/* Camera Preview + Skeletal Overlay Container */}
        <Card className="xl:col-span-7">
          <CardHeader className="flex flex-col gap-2 border-b border-border pb-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>Camera Preview & Skeletal Landmark Overlay</CardTitle>
              <CardDescription>
                {poseBackendConnected
                  ? `Connected to ${INTEGRATION_CONFIG.aiVision.endpoint}`
                  : 'Camera-only preview active — MediaPipe / OpenCV pose model endpoint not configured'}
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <StatusBadge
                status={
                  sessionState === 'running'
                    ? 'reviewed'
                    : sessionState === 'paused'
                    ? 'needs_review'
                    : 'monitoring'
                }
                label={
                  sessionState === 'running'
                    ? 'Session Running'
                    : sessionState === 'paused'
                    ? 'Session Paused'
                    : 'Ready'
                }
              />
            </div>
          </CardHeader>

          <CardContent className="space-y-4 pt-4">
            {/* Pose Model Connection State Notice */}
            {!poseBackendConnected && (
              <div
                role="status"
                className="flex items-start gap-2.5 rounded-xl border border-adjust/35 bg-adjust/10 px-3.5 py-2.5 text-xs text-main"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-adjust" aria-hidden="true" />
                <span>
                  <strong>Pose Estimation Model Not Connected:</strong> Live camera preview and
                  session timer work natively. Automated joint angle, ROM, and skeletal landmark
                  overlays require connecting a MediaPipe/OpenCV backend via{' '}
                  <code className="font-mono font-semibold">VITE_AI_VISION_API</code>. No
                  fabricated live AI measurements are displayed.
                </span>
              </div>
            )}

            {/* Video / Camera Stage */}
            <div className="relative flex aspect-video w-full items-center justify-center overflow-hidden rounded-2xl border border-border bg-main/95 text-card">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className={`h-full w-full object-cover ${cameraState === 'active' ? 'block' : 'hidden'}`}
              />
              {/* Canvas overlay reserved for MediaPipe/OpenCV landmarks */}
              <canvas
                aria-label="Skeletal landmark overlay canvas"
                className="pointer-events-none absolute inset-0 h-full w-full"
              />

              {cameraState !== 'active' && (
                <div className="flex flex-col items-center gap-3 p-6 text-center">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-card/10 text-card">
                    {cameraState === 'error' ? (
                      <CameraOff className="h-7 w-7 text-unsafe" />
                    ) : (
                      <Camera className="h-7 w-7 text-primary-foreground" />
                    )}
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm font-bold text-white">
                      {cameraState === 'connecting'
                        ? 'Requesting camera access…'
                        : cameraState === 'error'
                        ? 'Camera Unavailable'
                        : 'Camera Preview Standby'}
                    </p>
                    <p className="max-w-md text-xs text-white/75">
                      {cameraState === 'error'
                        ? cameraError
                        : 'Click "Enable Camera" or "Start Session" to activate the live webcam feed.'}
                    </p>
                  </div>
                  <Button variant="outline" size="sm" onClick={startCamera}>
                    <Camera className="h-4 w-4" />
                    <span>Enable Camera</span>
                  </Button>
                </div>
              )}

              {/* Live Visual Feedback Banner inside preview */}
              {activeFeedback && (
                <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 rounded-xl border border-primary/40 bg-card/95 px-4 py-2.5 text-xs font-semibold text-main shadow-lg backdrop-blur">
                  <span className="flex items-center gap-2">
                    <ShieldAlert className="h-4 w-4 text-primary" />
                    {activeFeedback.message}
                  </span>
                  <span className="text-secondary">{activeFeedback.time}</span>
                </div>
              )}
            </div>

            {/* Session Controls */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
              <div className="flex flex-wrap items-center gap-2.5">
                {sessionState === 'idle' && (
                  <Button onClick={handleStartSession}>
                    <Play className="h-4 w-4" aria-hidden="true" />
                    <span>Start Session</span>
                  </Button>
                )}
                {sessionState === 'running' && (
                  <Button variant="outline" onClick={handlePauseSession}>
                    <Pause className="h-4 w-4" aria-hidden="true" />
                    <span>Pause Session</span>
                  </Button>
                )}
                {sessionState === 'paused' && (
                  <Button onClick={handleResumeSession}>
                    <Play className="h-4 w-4" aria-hidden="true" />
                    <span>Resume Session</span>
                  </Button>
                )}
                {sessionState !== 'idle' && (
                  <Button variant="unsafe" onClick={handleEndSession}>
                    <Square className="h-4 w-4" aria-hidden="true" />
                    <span>End Session</span>
                  </Button>
                )}
              </div>

              {cameraState === 'active' && sessionState === 'idle' && (
                <Button variant="ghost" size="sm" onClick={stopCamera}>
                  <CameraOff className="h-4 w-4" />
                  <span>Turn Off Camera</span>
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Exercise Measurements & Corrective Feedback Panel */}
        <div className="space-y-5 xl:col-span-5">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle>Exercise Measurements</CardTitle>
              <CardDescription>
                Live session timer, repetition tracking, and pose-model measurement slots
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-border bg-app/70 p-3.5">
                  <p className="flex items-center gap-1.5 text-xs font-semibold text-secondary">
                    <Clock className="h-3.5 w-3.5 text-primary" /> Exercise Duration
                  </p>
                  <p className="mt-1 font-display text-2xl font-extrabold text-main">
                    {formatTimer(elapsedSec)}
                  </p>
                  <p className="text-[11px] text-secondary">
                    Target: {activePrescription?.durationMin || 8} mins
                  </p>
                </div>

                <div className="rounded-xl border border-border bg-app/70 p-3.5">
                  <p className="flex items-center gap-1.5 text-xs font-semibold text-secondary">
                    <Repeat className="h-3.5 w-3.5 text-primary" /> Completed Repetitions
                  </p>
                  <div className="mt-1 flex items-center justify-between gap-2">
                    <p className="font-display text-2xl font-extrabold text-main">
                      {completedReps}{' '}
                      <span className="text-sm font-semibold text-secondary">
                        / {prescribedTotalReps}
                      </span>
                    </p>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        aria-label="Decrease repetition count"
                        onClick={() => setCompletedReps((r) => Math.max(0, r - 1))}
                        className="flex h-7 w-7 items-center justify-center rounded-lg border border-border bg-card text-main hover:bg-muted"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label="Increase repetition count"
                        onClick={() => setCompletedReps((r) => r + 1)}
                        className="flex h-7 w-7 items-center justify-center rounded-lg border border-primary bg-primary text-primary-foreground hover:opacity-90"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>

                <div className="rounded-xl border border-border bg-app/70 p-3.5">
                  <p className="flex items-center gap-1.5 text-xs font-semibold text-secondary">
                    <Ruler className="h-3.5 w-3.5 text-primary" /> Current Joint Angle
                  </p>
                  <p className="mt-1 font-display text-lg font-bold text-secondary">
                    {poseBackendConnected ? 'Streaming…' : 'Not Connected'}
                  </p>
                  <p className="text-[11px] text-secondary">
                    Ref: {activePrescription?.referenceAngleMin ?? 0}° –{' '}
                    {activePrescription?.referenceAngleMax ?? 0}°
                  </p>
                </div>

                <div className="rounded-xl border border-border bg-app/70 p-3.5">
                  <p className="flex items-center gap-1.5 text-xs font-semibold text-secondary">
                    <Activity className="h-3.5 w-3.5 text-primary" /> Measured ROM
                  </p>
                  <p className="mt-1 font-display text-lg font-bold text-secondary">
                    {poseBackendConnected ? 'Streaming…' : 'Not Connected'}
                  </p>
                  <p className="text-[11px] text-secondary">
                    Target: {activePrescription?.targetRom}
                  </p>
                </div>
              </div>

              {/* Movement Quality / Posture / Compensatory Detection Status */}
              <div className="space-y-2 rounded-xl border border-border bg-app/50 p-3.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-main">Movement Quality Observations</span>
                  <span className="text-secondary">
                    {poseBackendConnected ? 'Active' : 'Awaiting pose model'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-main">Incorrect Posture Detection</span>
                  <span className="text-secondary">
                    {poseBackendConnected ? 'Active' : 'Awaiting pose model'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-main">Compensatory Movement Detection</span>
                  <span className="text-secondary">
                    {poseBackendConnected ? 'Active' : 'Awaiting pose model'}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Real-Time Corrective Feedback Controls (Vernacular Multilingual) */}
          <Card>
            <CardHeader className="pb-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <CardTitle className="text-base">Corrective Feedback Cues</CardTitle>
                  <CardDescription className="text-xs">
                    Deliver visual and vernacular voice guidance cues and log fatigue/deviations.
                  </CardDescription>
                </div>
                <div className="flex items-center gap-1.5">
                  <Languages className="h-4 w-4 text-primary" aria-hidden="true" />
                  <select
                    aria-label="Select voice feedback language"
                    value={voiceLang}
                    onChange={(e) => setVoiceLang(e.target.value)}
                    className="h-8 rounded-lg border border-border bg-app px-2 text-xs font-semibold text-main"
                  >
                    {Object.entries(MULTILINGUAL_CUES).map(([code, cfg]) => (
                      <option key={code} value={code}>
                        {cfg.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-2">
              {MULTILINGUAL_CUES[voiceLang].cues.map((cue) => (
                <button
                  key={cue}
                  type="button"
                  onClick={() => deliverFeedback(cue)}
                  className="flex w-full items-center justify-between gap-2 rounded-xl border border-border bg-app/70 px-3.5 py-2.5 text-left text-xs font-semibold text-main transition-colors hover:border-primary/50 hover:bg-primary/5"
                >
                  <span>{cue}</span>
                  <Volume2 className="h-3.5 w-3.5 shrink-0 text-primary" />
                </button>
              ))}
              <button
                type="button"
                onClick={() => deliverFeedback(MULTILINGUAL_CUES[voiceLang].fatigueCue)}
                className="flex w-full items-center justify-between gap-2 rounded-xl border border-adjust/40 bg-adjust/10 px-3.5 py-2.5 text-left text-xs font-semibold text-adjust transition-colors hover:bg-adjust/20"
              >
                <span className="flex items-center gap-1.5">
                  <Zap className="h-3.5 w-3.5 shrink-0" />
                  Flag Fatigue / Tremor Alert
                </span>
                <Volume2 className="h-3.5 w-3.5 shrink-0" />
              </button>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Structured Session Summary Modal */}
      <Modal
        open={Boolean(summarySession)}
        onClose={() => setSummarySession(null)}
        title="Session Summary Recorded"
        description={
          summarySession
            ? `${summarySession.patientName} (${summarySession.patientId}) • ${summarySession.exerciseName}`
            : ''
        }
      >
        {summarySession && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 rounded-xl border border-correct/30 bg-correct/10 p-3 text-xs font-semibold text-correct">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>
                Session saved to Session History and queued for clinician review in Movement Assessment.
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
              <div className="rounded-xl border border-border bg-app p-3">
                <p className="text-secondary">Duration</p>
                <p className="mt-0.5 font-bold text-main">
                  {formatTimer(summarySession.durationSec)}
                </p>
              </div>
              <div className="rounded-xl border border-border bg-app p-3">
                <p className="text-secondary">Repetitions</p>
                <p className="mt-0.5 font-bold text-main">
                  {summarySession.completedReps} / {summarySession.prescribedReps}
                </p>
              </div>
              <div className="rounded-xl border border-border bg-app p-3">
                <p className="text-secondary">Joint Angle</p>
                <p className="mt-0.5 font-bold text-main">{summarySession.measuredJointAngle}</p>
              </div>
              <div className="rounded-xl border border-border bg-app p-3">
                <p className="text-secondary">Review Status</p>
                <p className="mt-0.5 font-bold text-adjust">{summarySession.reviewStatus}</p>
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setSummarySession(null)}>
                Close
              </Button>
              <Link to="/admin/movement-assessment">
                <Button>Open Movement Assessment</Button>
              </Link>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
