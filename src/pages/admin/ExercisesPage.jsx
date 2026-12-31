import React, { useMemo, useState } from 'react';
import {
  Dumbbell,
  Search,
  CheckCircle2,
  ShieldAlert,
  PlayCircle,
  SlidersHorizontal,
  Ruler,
  Repeat,
  AlertTriangle,
  UserCheck,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageHeader } from '@/components/common/StatCard';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Modal } from '@/components/common/Modal';
import { usePatient } from '@/contexts/PatientContext';
import {
  useClinicalData,
  EXERCISE_CATEGORIES,
} from '@/contexts/ClinicalDataContext';

export function ExercisesPage({ role = 'admin' }) {
  const { selectedPatient } = usePatient();
  const { exercises, updateExerciseConfig, prescriptions } = useClinicalData();

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [selectedEx, setSelectedEx] = useState(null);
  const [editMin, setEditMin] = useState(0);
  const [editMax, setEditMax] = useState(115);
  const [editRom, setEditRom] = useState('');
  const [editReps, setEditReps] = useState(10);
  const [toast, setToast] = useState('');

  const categories = ['All', ...EXERCISE_CATEGORIES];

  const filtered = useMemo(() => {
    return exercises.filter((e) => {
      const matchesCat = category === 'All' || e.category === category;
      const q = search.toLowerCase();
      const matchesSearch =
        e.name.toLowerCase().includes(q) ||
        e.category.toLowerCase().includes(q) ||
        e.targetBodyPart.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [exercises, category, search]);

  const openExerciseModal = (ex) => {
    setSelectedEx(ex);
    setEditMin(ex.referenceAngleMin);
    setEditMax(ex.referenceAngleMax);
    setEditRom(ex.prescribedRom);
    setEditReps(ex.defaultReps);
  };

  const handleSaveConfig = (e) => {
    e.preventDefault();
    if (!selectedEx) return;
    updateExerciseConfig(selectedEx.id, {
      referenceAngleMin: Number(editMin) || 0,
      referenceAngleMax: Number(editMax) || 0,
      prescribedRom: editRom.trim() || `${editMin}° – ${editMax}°`,
      defaultReps: Number(editReps) || 10,
    });
    setToast(`Updated reference configuration for "${selectedEx.name}".`);
    setSelectedEx(null);
    setTimeout(() => setToast(''), 3500);
  };

  const assignedExerciseIds = useMemo(() => {
    if (!selectedPatient) return new Set();
    return new Set(
      prescriptions
        .filter((rx) => rx.patientId === selectedPatient.id)
        .map((rx) => rx.exerciseId)
    );
  }, [prescriptions, selectedPatient]);

  return (
    <div className="space-y-6">
      <PageHeader
        title={role === 'admin' ? 'Exercise Management' : 'My Exercises'}
        description={
          role === 'admin'
            ? 'Clinical physiotherapy exercise library organized by rehabilitation specialty, movement stages, reference angles, and compensatory movements.'
            : 'Follow your personalized daily exercises with clear movement stages and safety tips.'
        }
        badge={
          role === 'admin' && selectedPatient ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
              <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
              {selectedPatient.id} • {selectedPatient.name}
            </span>
          ) : null
        }
        actions={
          role === 'patient' ? (
            <Link to="/patient/ai-assistant">
              <Button variant="ai">
                <PlayCircle className="h-4 w-4" aria-hidden="true" />
                <span>Start AI Exercise Assistant</span>
              </Button>
            </Link>
          ) : (
            <Link to="/admin/rehab-plans">
              <Button variant="outline">
                <span>Prescribe in Rehab Plans</span>
              </Button>
            </Link>
          )
        }
      />

      {toast && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl border border-correct/30 bg-correct/12 px-4 py-3 text-sm font-semibold text-correct"
        >
          <CheckCircle2 className="h-5 w-5 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* Search & Category Filters */}
      <Card className="p-4 space-y-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-secondary" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search exercises by name, body part, or rehabilitation category…"
            className="h-11 w-full rounded-xl border border-border bg-app pl-10 pr-4 text-sm text-main focus:border-primary focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`h-9 rounded-full border px-3.5 text-xs font-semibold transition-colors ${
                category === cat
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-border bg-card text-secondary hover:bg-muted hover:text-main'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </Card>

      {/* Exercise Library Grid */}
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((ex) => {
          const isAssigned = role === 'admin' && assignedExerciseIds.has(ex.id);
          return (
            <Card key={ex.id} className="flex flex-col hover:shadow-card-hover">
              <CardHeader className="pb-3">
                <div className="mb-2 flex items-start justify-between gap-2">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/12 text-primary">
                    <Dumbbell className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {isAssigned && <StatusBadge status="reviewed" label="Prescribed" />}
                    <span className="rounded-full border border-border bg-app px-2.5 py-1 text-[11px] font-semibold text-secondary">
                      {ex.targetBodyPart}
                    </span>
                  </div>
                </div>
                <CardTitle className="text-base">{ex.name}</CardTitle>
                <CardDescription className="text-xs font-semibold text-primary">
                  {ex.category}
                </CardDescription>
              </CardHeader>

              <CardContent className="flex flex-1 flex-col gap-3.5 pt-0">
                <p className="text-xs leading-relaxed text-secondary">{ex.description}</p>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="rounded-xl border border-border bg-app p-2.5">
                    <span className="flex items-center gap-1 text-secondary">
                      <Ruler className="h-3.5 w-3.5 text-primary" /> Ref ROM
                    </span>
                    <p className="mt-0.5 font-bold text-main">{ex.prescribedRom}</p>
                  </div>
                  <div className="rounded-xl border border-border bg-app p-2.5">
                    <span className="flex items-center gap-1 text-secondary">
                      <Repeat className="h-3.5 w-3.5 text-primary" /> Default
                    </span>
                    <p className="mt-0.5 font-bold text-main">
                      {ex.defaultSets} × {ex.defaultReps} reps
                    </p>
                  </div>
                </div>

                <div className="rounded-xl border border-border bg-app/60 p-3 text-xs space-y-1">
                  <p className="font-bold text-main">Compensatory Movements to Monitor:</p>
                  <ul className="list-disc pl-4 text-secondary space-y-0.5">
                    {ex.compensatoryMovements.slice(0, 2).map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </div>

                <div className="mt-auto pt-1">
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full"
                    onClick={() => openExerciseModal(ex)}
                  >
                    <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {role === 'admin'
                        ? 'Inspect & Manage Reference Config'
                        : 'View Movement Stages'}
                    </span>
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Exercise Details & Reference Configuration Modal */}
      <Modal
        open={Boolean(selectedEx)}
        onClose={() => setSelectedEx(null)}
        title={selectedEx?.name || ''}
        description={
          selectedEx
            ? `${selectedEx.category} • Target: ${selectedEx.targetBodyPart} (${selectedEx.targetJoint})`
            : ''
        }
        className="max-w-3xl"
      >
        {selectedEx && (
          <div className="space-y-5">
            <div className="space-y-2">
              <h4 className="text-sm font-bold text-main">Movement Stages</h4>
              <ol className="space-y-2">
                {selectedEx.movementStages.map((stage, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-3 rounded-xl bg-app p-3 text-xs text-main"
                  >
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary text-[11px] font-bold text-primary-foreground">
                      {i + 1}
                    </span>
                    <span>{stage}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-border bg-app/60 p-3.5 text-xs space-y-1.5">
                <p className="font-bold text-main">Relevant Joint Angles</p>
                <ul className="list-disc pl-4 text-secondary space-y-1">
                  {selectedEx.relevantJointAngles.map((a, i) => (
                    <li key={i}>{a}</li>
                  ))}
                </ul>
                <p className="pt-1 font-bold text-main">Repetition Criteria</p>
                <p className="text-secondary">{selectedEx.repetitionCriteria}</p>
              </div>

              <div className="rounded-xl border border-adjust/30 bg-adjust/10 p-3.5 text-xs space-y-2">
                <p className="flex items-center gap-1.5 font-bold text-adjust">
                  <AlertTriangle className="h-4 w-4" /> Common Incorrect Postures
                </p>
                <ul className="list-disc pl-4 text-main space-y-1">
                  {selectedEx.commonIncorrectPostures.map((p, i) => (
                    <li key={i}>{p}</li>
                  ))}
                </ul>
                <p className="flex items-center gap-1.5 pt-1 font-bold text-adjust">
                  <ShieldAlert className="h-4 w-4" /> Compensatory Movements
                </p>
                <ul className="list-disc pl-4 text-main space-y-1">
                  {selectedEx.compensatoryMovements.map((c, i) => (
                    <li key={i}>{c}</li>
                  ))}
                </ul>
              </div>
            </div>

            {role === 'admin' && (
              <form
                onSubmit={handleSaveConfig}
                className="space-y-4 border-t border-border pt-4"
              >
                <h4 className="text-sm font-bold text-main">
                  Manage Default Reference Configuration
                </h4>
                <div className="grid gap-3 sm:grid-cols-4">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-secondary">
                      Min Angle (°)
                    </label>
                    <input
                      type="number"
                      value={editMin}
                      onChange={(e) => setEditMin(e.target.value)}
                      className="h-10 w-full rounded-xl border border-border bg-app px-3 text-sm text-main"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-secondary">
                      Max Angle (°)
                    </label>
                    <input
                      type="number"
                      value={editMax}
                      onChange={(e) => setEditMax(e.target.value)}
                      className="h-10 w-full rounded-xl border border-border bg-app px-3 text-sm text-main"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-secondary">
                      Default Reps
                    </label>
                    <input
                      type="number"
                      value={editReps}
                      onChange={(e) => setEditReps(e.target.value)}
                      className="h-10 w-full rounded-xl border border-border bg-app px-3 text-sm text-main"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-secondary">
                      Prescribed ROM Label
                    </label>
                    <input
                      value={editRom}
                      onChange={(e) => setEditRom(e.target.value)}
                      className="h-10 w-full rounded-xl border border-border bg-app px-3 text-sm text-main"
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-2">
                  <Button variant="outline" onClick={() => setSelectedEx(null)}>
                    Cancel
                  </Button>
                  <Button type="submit">Save Reference Configuration</Button>
                </div>
              </form>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
