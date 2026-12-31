import React, { useEffect, useMemo, useState } from 'react';
import {
  ClipboardList,
  CheckCircle2,
  UserCheck,
  Plus,
  ShieldAlert,
  Ruler,
  Clock,
  Repeat,
} from 'lucide-react';
import { PageHeader } from '@/components/common/StatCard';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/common/StatusBadge';
import { EmptyState } from '@/components/common/Modal';
import {
  usePatient,
  getPatientAffectedBodyPart,
  getPatientCohort,
} from '@/contexts/PatientContext';
import { useClinicalData } from '@/contexts/ClinicalDataContext';

export function RehabPlansPage() {
  const { patients, selectedPatient, selectedPatientId, selectPatient } = usePatient();
  const { exercises, prescriptions, addPrescription, radiographicConstraints } = useClinicalData();
  const activeConstraint = radiographicConstraints[selectedPatientId] || null;
  const patientCohort = getPatientCohort(selectedPatient);

  const [scope, setScope] = useState('selected'); // 'selected' | 'all'
  const [exerciseId, setExerciseId] = useState(exercises[0]?.id || '');
  const [targetBodyPart, setTargetBodyPart] = useState(
    getPatientAffectedBodyPart(selectedPatient)
  );
  const [targetJoint, setTargetJoint] = useState(exercises[0]?.targetJoint || '');
  const [refMin, setRefMin] = useState(exercises[0]?.referenceAngleMin ?? 0);
  const [refMax, setRefMax] = useState(exercises[0]?.referenceAngleMax ?? 115);
  const [targetRom, setTargetRom] = useState(exercises[0]?.prescribedRom || '0° – 115°');
  const [weightBearingPct, setWeightBearingPct] = useState(
    activeConstraint?.weightBearingLimitPct ?? 100
  );
  const [sets, setSets] = useState(exercises[0]?.defaultSets ?? 3);
  const [reps, setReps] = useState(exercises[0]?.defaultReps ?? 10);
  const [durationMin, setDurationMin] = useState(exercises[0]?.defaultDurationMin ?? 8);
  const [holdSec, setHoldSec] = useState(exercises[0]?.defaultHoldSec ?? 3);
  const [movementRestrictions, setMovementRestrictions] = useState('');
  const [clinicalInstructions, setClinicalInstructions] = useState('');
  const [savedToast, setSavedToast] = useState('');

  useEffect(() => {
    if (selectedPatient) {
      setTargetBodyPart(getPatientAffectedBodyPart(selectedPatient));
      const c = radiographicConstraints[selectedPatient.id];
      if (c) {
        setWeightBearingPct(c.weightBearingLimitPct ?? 100);
        if (c.maxSafeRomDeg) setRefMax(c.maxSafeRomDeg);
      } else {
        setWeightBearingPct(100);
      }
    }
  }, [selectedPatient?.id, radiographicConstraints]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleExerciseChange = (newExId) => {
    setExerciseId(newExId);
    const ex = exercises.find((e) => e.id === newExId);
    if (ex) {
      setTargetJoint(ex.targetJoint);
      setRefMin(ex.referenceAngleMin);
      setRefMax(ex.referenceAngleMax);
      setTargetRom(ex.prescribedRom);
      setSets(ex.defaultSets);
      setReps(ex.defaultReps);
      setDurationMin(ex.defaultDurationMin);
      setHoldSec(ex.defaultHoldSec);
    }
  };

  const handleSavePrescription = (e) => {
    e.preventDefault();
    const ex = exercises.find((item) => item.id === exerciseId);
    if (!selectedPatient || !ex) return;

    addPrescription({
      patientId: selectedPatient.id,
      patientName: selectedPatient.name,
      exerciseId: ex.id,
      exerciseName: ex.name,
      targetBodyPart: targetBodyPart.trim() || getPatientAffectedBodyPart(selectedPatient),
      targetJoint: targetJoint.trim() || ex.targetJoint,
      referenceAngleMin: Number(refMin) || 0,
      referenceAngleMax: Number(refMax) || 0,
      targetRom: targetRom.trim() || `${refMin}° – ${refMax}°`,
      sets: Number(sets) || 3,
      reps: Number(reps) || 10,
      durationMin: Number(durationMin) || 8,
      holdSec: Number(holdSec) || 2,
      weightBearingLimitPct: Number(weightBearingPct) || 100,
      sensorTopology: patientCohort.sensorSetup,
      movementRestrictions:
        movementRestrictions.trim() || 'Stop if pain exceeds 3/10 VAS or compensation occurs.',
      clinicalInstructions:
        clinicalInstructions.trim() || 'Perform at a controlled tempo with neutral trunk alignment.',
      assignedBy: 'Dr. Meera Subramanian',
    });

    setSavedToast(
      `Physiotherapist-approved prescription for "${ex.name}" saved for ${selectedPatient.name} (${selectedPatient.id}).`
    );
    setMovementRestrictions('');
    setClinicalInstructions('');
    setTimeout(() => setSavedToast(''), 4000);
  };

  const visibleHistory = useMemo(() => {
    if (scope === 'all' || !selectedPatient) return prescriptions;
    return prescriptions.filter((rx) => rx.patientId === selectedPatient.id);
  }, [prescriptions, scope, selectedPatient]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Rehabilitation Plans"
        description="Configure patient-specific exercise prescriptions, reference joint angles, target ROM values, and movement restrictions."
        badge={
          selectedPatient ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
              <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
              {selectedPatient.id} • {selectedPatient.name}
            </span>
          ) : null
        }
      />

      {savedToast && (
        <div
          role="status"
          className="flex items-center gap-2.5 rounded-2xl border border-correct/35 bg-correct/10 px-4 py-3 text-sm font-semibold text-correct"
        >
          <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
          <span>{savedToast}</span>
        </div>
      )}

      {/* Structured Exercise Prescription Workspace */}
      <Card>
        <CardHeader className="border-b border-border pb-4">
          <CardTitle>Configure Patient Exercise Prescription</CardTitle>
          <CardDescription>
            Reference values are patient-specific and physiotherapist-approved for live movement monitoring.
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-5">
          <form onSubmit={handleSavePrescription} className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="space-y-1.5">
                <label htmlFor="rx-patient" className="text-xs font-semibold text-secondary">
                  Patient
                </label>
                <select
                  id="rx-patient"
                  value={selectedPatientId}
                  onChange={(e) => selectPatient(e.target.value)}
                  className="h-11 w-full rounded-xl border border-border bg-app px-3 text-sm font-semibold text-main focus:border-primary focus:outline-none"
                >
                  {patients.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.id} — {p.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="rx-exercise" className="text-xs font-semibold text-secondary">
                  Exercise from Library
                </label>
                <select
                  id="rx-exercise"
                  value={exerciseId}
                  onChange={(e) => handleExerciseChange(e.target.value)}
                  className="h-11 w-full rounded-xl border border-border bg-app px-3 text-sm font-medium text-main focus:border-primary focus:outline-none"
                >
                  {exercises.map((ex) => (
                    <option key={ex.id} value={ex.id}>
                      {ex.name} ({ex.category})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="rx-body-part" className="text-xs font-semibold text-secondary">
                  Target Body Part
                </label>
                <input
                  id="rx-body-part"
                  required
                  value={targetBodyPart}
                  onChange={(e) => setTargetBodyPart(e.target.value)}
                  className="h-11 w-full rounded-xl border border-border bg-app px-3.5 text-sm text-main focus:border-primary focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="rx-joint" className="text-xs font-semibold text-secondary">
                  Target Joint
                </label>
                <input
                  id="rx-joint"
                  required
                  value={targetJoint}
                  onChange={(e) => setTargetJoint(e.target.value)}
                  className="h-11 w-full rounded-xl border border-border bg-app px-3.5 text-sm text-main focus:border-primary focus:outline-none"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
              <div className="space-y-1.5">
                <label htmlFor="rx-min" className="text-xs font-semibold text-secondary">
                  Ref Angle Min (°)
                </label>
                <input
                  id="rx-min"
                  type="number"
                  value={refMin}
                  onChange={(e) => setRefMin(e.target.value)}
                  className="h-11 w-full rounded-xl border border-border bg-app px-3 text-sm text-main"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="rx-max" className="text-xs font-semibold text-secondary">
                  Ref Angle Max (°)
                </label>
                <input
                  id="rx-max"
                  type="number"
                  value={refMax}
                  onChange={(e) => setRefMax(e.target.value)}
                  className="h-11 w-full rounded-xl border border-border bg-app px-3 text-sm text-main"
                />
              </div>

              <div className="space-y-1.5 lg:col-span-2">
                <label htmlFor="rx-rom" className="text-xs font-semibold text-secondary">
                  Target ROM Value
                </label>
                <input
                  id="rx-rom"
                  required
                  value={targetRom}
                  onChange={(e) => setTargetRom(e.target.value)}
                  placeholder="e.g., 0° – 115° flexion"
                  className="h-11 w-full rounded-xl border border-border bg-app px-3.5 text-sm text-main"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="rx-sets" className="text-xs font-semibold text-secondary">
                  Sets
                </label>
                <input
                  id="rx-sets"
                  type="number"
                  min="1"
                  max="10"
                  value={sets}
                  onChange={(e) => setSets(e.target.value)}
                  className="h-11 w-full rounded-xl border border-border bg-app px-3 text-sm text-main"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="rx-reps" className="text-xs font-semibold text-secondary">
                  Repetitions
                </label>
                <input
                  id="rx-reps"
                  type="number"
                  min="1"
                  max="50"
                  value={reps}
                  onChange={(e) => setReps(e.target.value)}
                  className="h-11 w-full rounded-xl border border-border bg-app px-3 text-sm text-main"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="space-y-1.5">
                <label htmlFor="rx-duration" className="text-xs font-semibold text-secondary">
                  Exercise Duration (mins)
                </label>
                <input
                  id="rx-duration"
                  type="number"
                  min="1"
                  max="60"
                  value={durationMin}
                  onChange={(e) => setDurationMin(e.target.value)}
                  className="h-11 w-full rounded-xl border border-border bg-app px-3 text-sm text-main"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="rx-hold" className="text-xs font-semibold text-secondary">
                  Holding Time (seconds)
                </label>
                <input
                  id="rx-hold"
                  type="number"
                  min="0"
                  max="60"
                  value={holdSec}
                  onChange={(e) => setHoldSec(e.target.value)}
                  className="h-11 w-full rounded-xl border border-border bg-app px-3 text-sm text-main"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="rx-wb" className="text-xs font-semibold text-secondary">
                  Weight-Bearing Limit (% BW)
                </label>
                <input
                  id="rx-wb"
                  type="number"
                  min="0"
                  max="100"
                  value={weightBearingPct}
                  onChange={(e) => setWeightBearingPct(e.target.value)}
                  className="h-11 w-full rounded-xl border border-primary/40 bg-app px-3 text-sm font-bold text-primary"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="rx-restrictions" className="text-xs font-semibold text-secondary">
                  Movement Restrictions
                </label>
                <input
                  id="rx-restrictions"
                  value={movementRestrictions}
                  onChange={(e) => setMovementRestrictions(e.target.value)}
                  placeholder="e.g., Avoid trunk lateral lean"
                  className="h-11 w-full rounded-xl border border-border bg-app px-3.5 text-sm text-main"
                />
              </div>
            </div>

            <div className="rounded-xl border border-border bg-app/60 px-3.5 py-2.5 text-xs text-secondary">
              <strong className="text-main">Recommended Sensor Setup ({patientCohort.name}):</strong>{' '}
              {patientCohort.sensorSetup}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="rx-instructions" className="text-xs font-semibold text-secondary">
                Clinical Instructions
              </label>
              <textarea
                id="rx-instructions"
                rows={2}
                value={clinicalInstructions}
                onChange={(e) => setClinicalInstructions(e.target.value)}
                placeholder="Add patient-specific posture cues, breathing guidance, or pain-monitoring thresholds…"
                className="w-full rounded-xl border border-border bg-app p-3.5 text-sm text-main focus:border-primary focus:outline-none"
              />
            </div>

            <div className="flex justify-end">
              <Button type="submit">
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Approve & Assign Exercise Plan</span>
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Exercise Assignment History */}
      <Card>
        <CardHeader className="flex flex-col gap-3 border-b border-border pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Exercise Assignment History</CardTitle>
            <CardDescription>
              Physiotherapist-approved patient prescriptions and reference ROM configurations.
            </CardDescription>
          </div>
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
              All Assignments ({prescriptions.length})
            </button>
          </div>
        </CardHeader>
        <CardContent className="pt-5">
          {visibleHistory.length === 0 ? (
            <EmptyState
              title="No prescriptions assigned yet"
              description="Use the form above to configure and assign an exercise prescription for this patient."
            />
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {visibleHistory.map((rx) => (
                <div
                  key={rx.id}
                  className="space-y-3 rounded-2xl border border-border bg-app/60 p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/12 text-primary">
                        <ClipboardList className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <div>
                        <p className="font-display text-base font-bold text-main">
                          {rx.exerciseName}
                        </p>
                        <p className="text-xs text-secondary">
                          {rx.patientName} ({rx.patientId}) • Assigned {rx.assignedAt}
                        </p>
                      </div>
                    </div>
                    <StatusBadge status="reviewed" label={rx.status} />
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <div className="rounded-xl border border-border bg-card p-2.5">
                      <p className="flex items-center gap-1 text-secondary">
                        <Ruler className="h-3.5 w-3.5 text-primary" /> Target ROM
                      </p>
                      <p className="mt-0.5 font-bold text-main">{rx.targetRom}</p>
                    </div>
                    <div className="rounded-xl border border-border bg-card p-2.5">
                      <p className="flex items-center gap-1 text-secondary">
                        <Repeat className="h-3.5 w-3.5 text-primary" /> Volume
                      </p>
                      <p className="mt-0.5 font-bold text-main">
                        {rx.sets} × {rx.reps} reps
                      </p>
                    </div>
                    <div className="rounded-xl border border-border bg-card p-2.5">
                      <p className="flex items-center gap-1 text-secondary">
                        <Clock className="h-3.5 w-3.5 text-primary" /> Hold / Time
                      </p>
                      <p className="mt-0.5 font-bold text-main">
                        {rx.holdSec}s • {rx.durationMin}m
                      </p>
                    </div>
                  </div>

                  <p className="text-xs text-secondary">
                    <strong className="text-main">Joint:</strong> {rx.targetJoint} (Ref:{' '}
                    {rx.referenceAngleMin}°–{rx.referenceAngleMax}°)
                  </p>
                  <p className="text-xs text-secondary">
                    <strong className="text-main">Instructions:</strong> {rx.clinicalInstructions}
                  </p>
                  <p className="flex items-start gap-1.5 text-xs text-adjust">
                    <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    <span>
                      <strong>Restriction:</strong> {rx.movementRestrictions}
                    </span>
                  </p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
