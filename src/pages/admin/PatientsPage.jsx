import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  Filter,
  UserPlus,
  Phone,
  Mail,
  Activity,
  Watch,
  CheckCircle2,
  ClipboardList,
  UserCheck,
  FileUp,
  ScanLine,
  Video,
  FileImage,
} from 'lucide-react';
import { PageHeader, DemoBanner } from '@/components/common/StatCard';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Modal, EmptyState } from '@/components/common/Modal';
import { DEMO_EXERCISES } from '@/services/demoData';
import { usePatient } from '@/contexts/PatientContext';

export function PatientsPage() {
  const { patients, selectedPatient: selected, selectPatient, addPatient } = usePatient();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [addOpen, setAddOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newAge, setNewAge] = useState('');
  const [newCondition, setNewCondition] = useState('');

  const filtered = useMemo(() => {
    return patients.filter((p) => {
      const matchesSearch =
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.condition.toLowerCase().includes(search.toLowerCase()) ||
        p.id.toLowerCase().includes(search.toLowerCase());
      const matchesStatus = statusFilter === 'all' || p.postureStatus === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [patients, search, statusFilter]);

  const handleAddPatient = (e) => {
    e.preventDefault();
    if (!newName.trim() || !newCondition.trim()) return;
    const entry = {
      id: `PT-20${46 + patients.length}`,
      name: newName.trim(),
      age: Number(newAge) || 52,
      gender: 'Not specified',
      phone: '+91 98400 00000',
      email: `${newName.trim().toLowerCase().replace(/\s+/g, '.')}@example.com`,
      condition: newCondition.trim(),
      stage: 'Week 1 of 12',
      progress: 12,
      postureStatus: 'correct',
      adherence: 100,
      lastSession: 'Intake scheduled',
      nextAppointment: 'Pending scheduling',
      therapist: 'Dr. Meera Subramanian',
      wearableConnected: false,
      bloodGroup: '—',
      allergies: 'Pending intake',
      medicalNotes: 'Newly added demo patient record stored in local browser memory only.',
      assessments: [],
      assignedExercises: ['EX-05'],
    };
    addPatient(entry);
    setNewName('');
    setNewAge('');
    setNewCondition('');
    setAddOpen(false);
  };

  return (
    <div className="space-y-6">
      <DemoBanner message="Patient directory uses fictional demonstration data stored locally. Connect Supabase to persist real records securely." />

      <PageHeader
        title="Patient Management"
        description="Search patients, review medical history, check posture safety status, and inspect assigned exercises."
        actions={
          <Button onClick={() => setAddOpen(true)}>
            <UserPlus className="h-4 w-4" aria-hidden="true" />
            <span>Add Demo Patient</span>
          </Button>
        }
      />

      {/* Search & filter bar */}
      <Card className="p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-secondary"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, patient ID, or condition…"
              aria-label="Search patients"
              className="h-11 w-full rounded-xl border border-border bg-app pl-10 pr-4 text-sm text-main placeholder:text-secondary/70 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Filter className="h-4 w-4 text-secondary" aria-hidden="true" />
            {[
              { id: 'all', label: 'All' },
              { id: 'correct', label: 'Correct Posture' },
              { id: 'adjust', label: 'Needs Adjustment' },
              { id: 'unsafe', label: 'Unsafe Movement' },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setStatusFilter(f.id)}
                className={`h-9 rounded-full border px-3.5 text-xs font-semibold transition-colors ${
                  statusFilter === f.id
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-border bg-card text-secondary hover:bg-muted hover:text-main'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      </Card>

      <div className="grid gap-6 xl:grid-cols-12">
        {/* Patient list */}
        <div className="space-y-3 xl:col-span-5">
          {filtered.length === 0 ? (
            <EmptyState
              title="No matching patients"
              description="Try clearing your search term or switching the posture status filter."
              action={
                <Button
                  variant="outline"
                  onClick={() => {
                    setSearch('');
                    setStatusFilter('all');
                  }}
                >
                  Clear Filters
                </Button>
              }
            />
          ) : (
            filtered.map((p) => {
              const isSelected = selected?.id === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => selectPatient(p.id)}
                  className={`w-full rounded-2xl border p-4 text-left transition-all ${
                    isSelected
                      ? 'border-primary bg-primary/8 shadow-card-hover'
                      : 'border-border bg-card hover:border-primary/40 hover:bg-muted/40'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs font-semibold text-primary">{p.id}</p>
                      <h3 className="font-display text-base font-bold text-main">{p.name}</h3>
                      <p className="mt-0.5 text-xs text-secondary">
                        {p.age} yrs • {p.condition}
                      </p>
                    </div>
                    <StatusBadge status={p.postureStatus} showIcon={false} />
                  </div>
                  <div className="mt-3 flex items-center gap-3 text-xs font-medium text-secondary">
                    <span className="inline-flex items-center gap-1">
                      <Activity className="h-3.5 w-3.5 text-primary" />
                      {p.progress}% progress
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Watch className="h-3.5 w-3.5 text-ai" />
                      {p.wearableConnected ? 'Wearable Live' : 'Offline'}
                    </span>
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Selected Patient Profile Detail */}
        <div className="xl:col-span-7">
          {selected && (
            <Card>
              <CardHeader className="border-b border-border">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex items-center gap-3.5">
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-primary/15 font-display text-lg font-extrabold text-primary">
                      {selected.name
                        .split(' ')
                        .map((n) => n[0])
                        .slice(0, 2)
                        .join('')}
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <CardTitle className="text-xl">{selected.name}</CardTitle>
                        <span className="inline-flex items-center gap-1 rounded-full border border-primary/30 bg-primary/10 px-2.5 py-0.5 text-[11px] font-semibold text-primary">
                          <UserCheck className="h-3 w-3" aria-hidden="true" />
                          Active Across Console
                        </span>
                      </div>
                      <CardDescription>
                        {selected.id} • {selected.age} yrs • {selected.gender} • {selected.stage}
                      </CardDescription>
                    </div>
                  </div>
                  <StatusBadge status={selected.postureStatus} />
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Link to="/admin/clinical-reports">
                    <Button variant="outline" size="sm">
                      <FileUp className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Clinical Reports</span>
                    </Button>
                  </Link>
                  <Link to="/admin/ai-analysis">
                    <Button variant="outline" size="sm">
                      <ScanLine className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>AI Analysis</span>
                    </Button>
                  </Link>
                  <Link to="/admin/video-analysis">
                    <Button variant="outline" size="sm">
                      <Video className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Video Analysis</span>
                    </Button>
                  </Link>
                  <Link to="/admin/xray-analysis">
                    <Button variant="outline" size="sm">
                      <FileImage className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>X-ray Analysis</span>
                    </Button>
                  </Link>
                  <Link to="/admin/iot-monitoring">
                    <Button variant="outline" size="sm">
                      <Watch className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>IoT Monitoring</span>
                    </Button>
                  </Link>
                </div>
              </CardHeader>

              <CardContent className="space-y-6 pt-6">
                {/* Contact & Medical snapshot */}
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-border bg-app/60 p-3.5 text-sm">
                    <p className="text-xs font-semibold uppercase tracking-wide text-secondary">
                      Primary Condition
                    </p>
                    <p className="mt-1 font-bold text-main">{selected.condition}</p>
                    <p className="mt-2 flex items-center gap-1.5 text-xs text-secondary">
                      <Phone className="h-3.5 w-3.5 text-primary" /> {selected.phone}
                    </p>
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-secondary">
                      <Mail className="h-3.5 w-3.5 text-primary" /> {selected.email}
                    </p>
                  </div>

                  <div className="rounded-xl border border-border bg-app/60 p-3.5 text-sm">
                    <p className="text-xs font-semibold uppercase tracking-wide text-secondary">
                      Medical Snapshot
                    </p>
                    <p className="mt-1 text-xs text-main">
                      <strong>Blood Group:</strong> {selected.bloodGroup} •{' '}
                      <strong>Allergies:</strong> {selected.allergies}
                    </p>
                    <p className="mt-2 text-xs text-secondary">{selected.medicalNotes}</p>
                  </div>
                </div>

                {/* Progress bar */}
                <div>
                  <div className="mb-1.5 flex items-center justify-between text-sm font-semibold">
                    <span className="text-main">Overall Rehabilitation Progress</span>
                    <span className="text-primary">{selected.progress}% (Adherence: {selected.adherence}%)</span>
                  </div>
                  <div className="h-3 w-full overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-primary transition-all"
                      style={{ width: `${selected.progress}%` }}
                    />
                  </div>
                </div>

                {/* Assigned exercises */}
                <div>
                  <h4 className="mb-2.5 flex items-center gap-2 text-sm font-bold text-main">
                    <ClipboardList className="h-4 w-4 text-primary" />
                    Assigned Exercises
                  </h4>
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {selected.assignedExercises.map((exId) => {
                      const ex = DEMO_EXERCISES.find((item) => item.id === exId);
                      if (!ex) return null;
                      return (
                        <div
                          key={ex.id}
                          className="flex items-start gap-2.5 rounded-xl border border-border bg-app/60 p-3"
                        >
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-correct" />
                          <div>
                            <p className="text-sm font-semibold text-main">{ex.name}</p>
                            <p className="text-xs text-secondary">
                              {ex.reps} • {ex.duration}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Assessment history */}
                <div>
                  <h4 className="mb-2.5 text-sm font-bold text-main">AI Posture Assessment History</h4>
                  {selected.assessments.length === 0 ? (
                    <p className="rounded-xl border border-dashed border-border p-4 text-xs text-secondary">
                      No assessments recorded yet for this demo patient.
                    </p>
                  ) : (
                    <div className="space-y-2.5">
                      {selected.assessments.map((a, idx) => (
                        <div
                          key={idx}
                          className="flex flex-col gap-2 rounded-xl border border-border bg-app/60 p-3.5 sm:flex-row sm:items-center sm:justify-between"
                        >
                          <div>
                            <p className="text-sm font-bold text-main">
                              {a.joint} ({a.angle}) — Score {a.score}%
                            </p>
                            <p className="text-xs text-secondary">
                              {a.date} • {a.summary}
                            </p>
                          </div>
                          <StatusBadge status={a.status} />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Add Demo Patient modal */}
      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add Demo Patient"
        description="Creates a temporary fictional record in your browser session for demonstration."
      >
        <form onSubmit={handleAddPatient} className="space-y-4">
          <div>
            <label htmlFor="p-name" className="mb-1.5 block text-sm font-semibold text-main">
              Full Name
            </label>
            <input
              id="p-name"
              required
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="e.g., Suresh Babu"
              className="h-11 w-full rounded-xl border border-border bg-app px-4 text-sm text-main"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="p-age" className="mb-1.5 block text-sm font-semibold text-main">
                Age
              </label>
              <input
                id="p-age"
                type="number"
                min="1"
                max="110"
                value={newAge}
                onChange={(e) => setNewAge(e.target.value)}
                placeholder="58"
                className="h-11 w-full rounded-xl border border-border bg-app px-4 text-sm text-main"
              />
            </div>
            <div>
              <label htmlFor="p-cond" className="mb-1.5 block text-sm font-semibold text-main">
                Rehabilitation Condition
              </label>
              <input
                id="p-cond"
                required
                value={newCondition}
                onChange={(e) => setNewCondition(e.target.value)}
                placeholder="e.g., Hip Replacement Recovery"
                className="h-11 w-full rounded-xl border border-border bg-app px-4 text-sm text-main"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setAddOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Add to Demo List</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
