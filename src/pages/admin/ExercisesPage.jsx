import React, { useEffect, useMemo, useState } from 'react';
import {
  Dumbbell,
  Clock,
  Repeat,
  Search,
  UserCheck,
  CheckCircle2,
  ShieldAlert,
  PlayCircle,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageHeader, DemoBanner } from '@/components/common/StatCard';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Modal } from '@/components/common/Modal';
import { DEMO_EXERCISES } from '@/services/demoData';
import { usePatient } from '@/contexts/PatientContext';

export function ExercisesPage({ role = 'admin' }) {
  const { patients, selectedPatient, selectedPatientId, updatePatient } = usePatient();
  const [exercises, setExercises] = useState(DEMO_EXERCISES);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [selectedEx, setSelectedEx] = useState(null);
  const [assignPatientId, setAssignPatientId] = useState(selectedPatientId);
  const [toast, setToast] = useState('');

  useEffect(() => {
    setAssignPatientId(selectedPatientId);
  }, [selectedPatientId]);

  const categories = ['All', ...Array.from(new Set(exercises.map((e) => e.category)))];

  const filtered = useMemo(() => {
    return exercises.filter((e) => {
      const matchesCat = category === 'All' || e.category === category;
      const matchesSearch =
        e.name.toLowerCase().includes(search.toLowerCase()) ||
        e.category.toLowerCase().includes(search.toLowerCase());
      return matchesCat && matchesSearch;
    });
  }, [exercises, category, search]);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  const handleAssign = () => {
    const p = patients.find((item) => item.id === assignPatientId);
    if (p && selectedEx) {
      updatePatient(p.id, (prev) => ({
        ...prev,
        assignedExercises: prev.assignedExercises?.includes(selectedEx.id)
          ? prev.assignedExercises
          : [...(prev.assignedExercises || []), selectedEx.id],
      }));
    }
    showToast(`Assigned "${selectedEx?.name}" to ${p?.name}.`);
    setSelectedEx(null);
  };

  const toggleComplete = (id) => {
    setExercises((prev) =>
      prev.map((e) =>
        e.id === id ? { ...e, status: e.status === 'completed' ? 'pending' : 'completed' } : e
      )
    );
    showToast('Exercise status updated for today.');
  };

  return (
    <div className="space-y-6">
      <DemoBanner />

      <PageHeader
        title={role === 'admin' ? 'Exercise Management' : 'My Exercises'}
        description={
          role === 'admin' && selectedPatient
            ? `Active patient: ${selectedPatient.name} (${selectedPatient.id}) — browse exercises and manage assignments.`
            : role === 'admin'
            ? 'Browse the guided physiotherapy library, inspect instructions, and assign exercises to patients.'
            : 'Follow your personalized daily exercises with simple step-by-step instructions and safety tips.'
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
          role === 'patient' && (
            <Link to="/patient/ai-assistant">
              <Button variant="ai">
                <PlayCircle className="h-4 w-4" aria-hidden="true" />
                <span>Start AI Exercise Assistant</span>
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

      {/* Filters */}
      <Card className="p-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-secondary" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search exercises by name or focus area…"
              className="h-11 w-full rounded-xl border border-border bg-app pl-10 pr-4 text-sm text-main"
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
        </div>
      </Card>

      {/* Cards grid */}
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((ex) => (
          <Card key={ex.id} className="flex flex-col hover:shadow-card-hover">
            <CardHeader>
              <div className="mb-2 flex items-start justify-between gap-2">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/12 text-primary">
                  <Dumbbell className="h-5 w-5" aria-hidden="true" />
                </div>
                <StatusBadge
                  status={role === 'patient' ? ex.status : ex.difficulty === 'Easy' ? 'correct' : 'adjust'}
                  label={role === 'patient' ? undefined : ex.difficulty}
                />
              </div>
              <CardTitle className="flex flex-wrap items-center gap-2">
                <span>{ex.name}</span>
                {role === 'admin' && selectedPatient?.assignedExercises?.includes(ex.id) && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-primary/12 px-2 py-0.5 text-[11px] font-semibold text-primary">
                    <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                    Assigned
                  </span>
                )}
              </CardTitle>
              <CardDescription>{ex.category}</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-1 flex-col gap-4">
              <p className="text-sm text-secondary">{ex.description}</p>
              <div className="grid grid-cols-2 gap-2.5 text-xs font-semibold">
                <div className="flex items-center gap-1.5 rounded-xl bg-app px-3 py-2 text-main">
                  <Clock className="h-4 w-4 text-primary" />
                  <span>{ex.duration}</span>
                </div>
                <div className="flex items-center gap-1.5 rounded-xl bg-app px-3 py-2 text-main">
                  <Repeat className="h-4 w-4 text-ai" />
                  <span>{ex.reps}</span>
                </div>
              </div>
              <div className="mt-auto flex flex-wrap gap-2 pt-2">
                <Button variant="outline" className="flex-1" onClick={() => setSelectedEx(ex)}>
                  {role === 'admin' ? 'View & Assign' : 'Instructions'}
                </Button>
                {role === 'patient' && (
                  <Button
                    variant={ex.status === 'completed' ? 'correct' : 'default'}
                    onClick={() => toggleComplete(ex.id)}
                  >
                    {ex.status === 'completed' ? 'Done ✓' : 'Mark Done'}
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Exercise details & assign modal */}
      <Modal
        open={Boolean(selectedEx)}
        onClose={() => setSelectedEx(null)}
        title={selectedEx?.name || ''}
        description={`${selectedEx?.category} • Target joint: ${selectedEx?.targetJoint} (${selectedEx?.targetAngle})`}
      >
        {selectedEx && (
          <div className="space-y-5">
            <div className="space-y-2">
              <h4 className="text-sm font-bold text-main">Step-by-Step Instructions</h4>
              <ol className="space-y-2">
                {selectedEx.steps.map((step, i) => (
                  <li key={i} className="flex items-start gap-3 rounded-xl bg-app p-3 text-sm text-main">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                      {i + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="flex items-start gap-3 rounded-xl border border-adjust/30 bg-adjust/10 p-3.5 text-sm">
              <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-adjust" />
              <div>
                <p className="font-bold text-adjust">Safety Reminder</p>
                <p className="text-main">{selectedEx.safetyTip}</p>
              </div>
            </div>

            {role === 'admin' && (
              <div className="space-y-2.5 border-t border-border pt-4">
                <label htmlFor="assign-patient" className="block text-sm font-bold text-main">
                  Assign to Patient (Demo)
                </label>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <select
                    id="assign-patient"
                    value={assignPatientId}
                    onChange={(e) => setAssignPatientId(e.target.value)}
                    className="h-11 flex-1 rounded-xl border border-border bg-app px-3 text-sm text-main"
                  >
                    {patients.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.id})
                      </option>
                    ))}
                  </select>
                  <Button onClick={handleAssign}>
                    <UserCheck className="h-4 w-4" />
                    <span>Assign Exercise</span>
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
