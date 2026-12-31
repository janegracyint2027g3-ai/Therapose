import React, { useEffect, useMemo, useState } from 'react';
import {
  ScanLine,
  Ruler,
  Repeat,
  Clock,
  AlertTriangle,
  CheckCircle2,
  UserCheck,
  Save,
  ShieldCheck,
} from 'lucide-react';
import { PageHeader } from '@/components/common/StatCard';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/common/StatusBadge';
import { EmptyState } from '@/components/common/Modal';
import { usePatient } from '@/contexts/PatientContext';
import { useClinicalData } from '@/contexts/ClinicalDataContext';

function mapReviewKey(status) {
  if (status === 'Needs Review') return 'needs_review';
  if (status === 'Reviewed') return 'reviewed';
  return 'monitoring';
}

function formatDurationMinSec(sec = 0) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}m ${String(s).padStart(2, '0')}s`;
}

export function MovementAssessmentPage() {
  const { selectedPatient } = usePatient();
  const { sessions, updateSessionReview } = useClinicalData();

  const [scope, setScope] = useState('selected'); // 'selected' | 'all'

  const filteredSessions = useMemo(() => {
    if (scope === 'all' || !selectedPatient) return sessions;
    return sessions.filter((s) => s.patientId === selectedPatient.id);
  }, [sessions, scope, selectedPatient]);

  const [activeSessionId, setActiveSessionId] = useState(filteredSessions[0]?.id || '');
  const [comments, setComments] = useState('');
  const [reviewStatus, setReviewStatus] = useState('Reviewed');
  const [savedNotice, setSavedNotice] = useState('');

  useEffect(() => {
    if (!filteredSessions.some((s) => s.id === activeSessionId)) {
      setActiveSessionId(filteredSessions[0]?.id || '');
    }
  }, [filteredSessions, activeSessionId]);

  const activeSession = useMemo(
    () => filteredSessions.find((s) => s.id === activeSessionId) || filteredSessions[0] || null,
    [filteredSessions, activeSessionId]
  );

  useEffect(() => {
    if (activeSession) {
      setComments(activeSession.therapistComments || '');
      setReviewStatus(activeSession.reviewStatus || 'Monitoring');
    }
  }, [activeSession?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSaveReview = (e) => {
    e.preventDefault();
    if (!activeSession) return;
    updateSessionReview(activeSession.id, {
      therapistComments: comments.trim(),
      reviewStatus,
    });
    setSavedNotice(
      `Saved physiotherapist annotation and set status to "${reviewStatus}" for ${activeSession.patientName} (${activeSession.id}).`
    );
    setTimeout(() => setSavedNotice(''), 3500);
  };

  const repAccuracy = activeSession?.prescribedReps
    ? Math.min(100, Math.round((activeSession.completedReps / activeSession.prescribedReps) * 100))
    : 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Movement Assessment"
        description="Clinically examine joint angle measurements, ROM comparisons, repetition accuracy, posture deviations, and annotate observations."
        badge={
          selectedPatient ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
              <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
              {selectedPatient.id} • {selectedPatient.name}
            </span>
          ) : null
        }
        actions={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setScope('selected')}
              className={`h-9 rounded-full border px-3.5 text-xs font-semibold transition-colors ${
                scope === 'selected'
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-border bg-card text-secondary hover:bg-muted hover:text-main'
              }`}
            >
              Selected Patient ({selectedPatient?.id})
            </button>
            <button
              type="button"
              onClick={() => setScope('all')}
              className={`h-9 rounded-full border px-3.5 text-xs font-semibold transition-colors ${
                scope === 'all'
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-border bg-card text-secondary hover:bg-muted hover:text-main'
              }`}
            >
              All Sessions ({sessions.length})
            </button>
          </div>
        }
      />

      {savedNotice && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-2xl border border-correct/35 bg-correct/10 px-4 py-3 text-sm font-semibold text-correct"
        >
          <CheckCircle2 className="h-5 w-5 shrink-0" />
          <span>{savedNotice}</span>
        </div>
      )}

      {filteredSessions.length === 0 ? (
        <EmptyState
          title="No movement sessions available for review"
          description="Complete a Live Exercise Analysis session or switch to All Sessions."
        />
      ) : (
        <div className="grid gap-6 xl:grid-cols-12">
          {/* Session Selector List */}
          <div className="space-y-3 xl:col-span-4">
            {filteredSessions.map((s) => {
              const isSelected = activeSession?.id === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setActiveSessionId(s.id)}
                  className={`w-full rounded-2xl border p-4 text-left transition-all ${
                    isSelected
                      ? 'border-primary bg-primary/8 shadow-card-hover'
                      : 'border-border bg-card hover:border-primary/40 hover:bg-muted/40'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs font-bold text-primary">
                        {s.id} • {s.patientId}
                      </p>
                      <p className="font-display text-sm font-bold text-main">{s.exerciseName}</p>
                      <p className="text-xs text-secondary">
                        {s.patientName} • {s.date}
                      </p>
                    </div>
                    <StatusBadge status={mapReviewKey(s.reviewStatus)} showIcon={false} />
                  </div>
                </button>
              );
            })}
          </div>

          {/* Clinical Movement Review Workspace */}
          {activeSession && (
            <div className="space-y-5 xl:col-span-8">
              <Card>
                <CardHeader className="border-b border-border pb-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        <ScanLine className="h-5 w-5 text-primary" />
                        <span>{activeSession.exerciseName}</span>
                      </CardTitle>
                      <CardDescription>
                        {activeSession.patientName} ({activeSession.patientId}) •{' '}
                        {activeSession.affectedBodyPart} • {activeSession.date} at{' '}
                        {activeSession.time}
                      </CardDescription>
                    </div>
                    <StatusBadge status={mapReviewKey(activeSession.reviewStatus)} />
                  </div>
                </CardHeader>

                <CardContent className="space-y-5 pt-5">
                  {/* Measurement Summary Grid */}
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="rounded-xl border border-border bg-app/70 p-3.5">
                      <p className="flex items-center gap-1.5 text-xs font-semibold text-secondary">
                        <Ruler className="h-3.5 w-3.5 text-primary" /> Joint Angle
                      </p>
                      <p className="mt-1 font-display text-xl font-extrabold text-main">
                        {activeSession.measuredJointAngle}
                      </p>
                    </div>
                    <div className="rounded-xl border border-border bg-app/70 p-3.5">
                      <p className="text-xs font-semibold text-secondary">ROM Comparison</p>
                      <p className="mt-1 text-xs font-bold text-main">
                        {activeSession.romObservation}
                      </p>
                    </div>
                    <div className="rounded-xl border border-border bg-app/70 p-3.5">
                      <p className="flex items-center gap-1.5 text-xs font-semibold text-secondary">
                        <Repeat className="h-3.5 w-3.5 text-primary" /> Repetition Accuracy
                      </p>
                      <p className="mt-1 font-display text-xl font-extrabold text-main">
                        {repAccuracy}%
                      </p>
                      <p className="text-[11px] text-secondary">
                        {activeSession.completedReps} / {activeSession.prescribedReps} reps
                      </p>
                    </div>
                    <div className="rounded-xl border border-border bg-app/70 p-3.5">
                      <p className="flex items-center gap-1.5 text-xs font-semibold text-secondary">
                        <Clock className="h-3.5 w-3.5 text-primary" /> Movement Duration
                      </p>
                      <p className="mt-1 font-display text-xl font-extrabold text-main">
                        {formatDurationMinSec(activeSession.durationSec)}
                      </p>
                    </div>
                  </div>

                  {/* Observations */}
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="rounded-xl border border-border bg-app/60 p-4 space-y-2">
                      <p className="text-xs font-bold uppercase tracking-wide text-main">
                        Incorrect Posture Observations
                      </p>
                      <ul className="list-disc space-y-1 pl-4 text-xs text-secondary">
                        {(activeSession.postureObservations || []).map((obs, idx) => (
                          <li key={idx}>{obs}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="rounded-xl border border-adjust/30 bg-adjust/10 p-4 space-y-2">
                      <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-adjust">
                        <AlertTriangle className="h-4 w-4" /> Compensatory Movement Observations
                      </p>
                      <ul className="list-disc space-y-1 pl-4 text-xs text-main">
                        {(activeSession.compensatoryObservations || []).map((obs, idx) => (
                          <li key={idx}>{obs}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Physiotherapist Annotation Form */}
                  <form
                    onSubmit={handleSaveReview}
                    className="space-y-4 border-t border-border pt-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label
                        htmlFor="pt-review-comments"
                        className="text-sm font-bold text-main"
                      >
                        Physiotherapist Comments & Review Status
                      </label>
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-secondary">
                        <ShieldCheck className="h-3.5 w-3.5 text-primary" />
                        Clinical observations only — not an automated medical diagnosis
                      </span>
                    </div>

                    <textarea
                      id="pt-review-comments"
                      rows={3}
                      value={comments}
                      onChange={(e) => setComments(e.target.value)}
                      placeholder="Add physiotherapist review notes, cueing adjustments, or prescription modifications…"
                      className="w-full rounded-xl border border-border bg-app p-3.5 text-sm text-main focus:border-primary focus:outline-none"
                    />

                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-2">
                        {['Needs Review', 'Monitoring', 'Reviewed'].map((st) => (
                          <button
                            key={st}
                            type="button"
                            onClick={() => setReviewStatus(st)}
                            className={`h-9 rounded-full border px-3.5 text-xs font-semibold transition-colors ${
                              reviewStatus === st
                                ? 'border-primary bg-primary text-primary-foreground'
                                : 'border-border bg-card text-secondary hover:bg-muted hover:text-main'
                            }`}
                          >
                            {st}
                          </button>
                        ))}
                      </div>

                      <Button type="submit">
                        <Save className="h-4 w-4" aria-hidden="true" />
                        <span>Save Clinical Review</span>
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
