import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  Filter,
  UserPlus,
  Phone,
  Mail,
  ClipboardList,
  UserCheck,
  FileUp,
  Camera,
  ScanLine,
  FileImage,
  FileText,
  History,
  TrendingUp,
  Calendar,
  ChevronDown,
  ChevronRight,
} from 'lucide-react';
import { PageHeader } from '@/components/common/StatCard';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/common/StatusBadge';
import { PatientAvatar } from '@/components/common/PatientAvatar';
import { Modal, EmptyState } from '@/components/common/Modal';
import { RomProgressChart, RepetitionPerformanceChart } from '@/components/dashboard/Charts';
import {
  usePatient,
  getPatientAffectedBodyPart,
  getPatientConditionGroup,
} from '@/contexts/PatientContext';
import { useClinicalData } from '@/contexts/ClinicalDataContext';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { cn } from '@/lib/utils';

const PROFILE_TABS = [
  { id: 'overview', label: 'Overview', icon: UserCheck },
  { id: 'records', label: 'Clinical Records', icon: FileText },
  { id: 'plan', label: 'Exercise Plan', icon: ClipboardList },
  { id: 'sessions', label: 'Sessions', icon: History },
  { id: 'progress', label: 'Progress', icon: TrendingUp },
];

function mapReviewKey(status) {
  if (status === 'Needs Review') return 'needs_review';
  if (status === 'Reviewed') return 'reviewed';
  return 'monitoring';
}

export function PatientsPage() {
  const { patients, selectedPatient: selected, selectPatient, addPatient } = usePatient();
  const { prescriptions, sessions } = useClinicalData();
  const [savedReports] = useLocalStorage('therapose_clinical_reports_v1', []);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [conditionGroupFilter, setConditionGroupFilter] = useState('all');
  const [collapsedGroups, setCollapsedGroups] = useState({});
  const [activeTab, setActiveTab] = useState('overview');
  const [addOpen, setAddOpen] = useState(false);

  const conditionGroups = useMemo(
    () => ['all', ...Array.from(new Set(patients.map((p) => getPatientConditionGroup(p))))],
    [patients]
  );

  const toggleGroup = (name) => {
    setCollapsedGroups((prev) => ({ ...prev, [name]: !prev[name] }));
  };

  // Patient registration fields
  const [newName, setNewName] = useState('');
  const [newAge, setNewAge] = useState('');
  const [newGender, setNewGender] = useState('Female');
  const [newCondition, setNewCondition] = useState('');
  const [newAffectedPart, setNewAffectedPart] = useState('');
  const [newStage, setNewStage] = useState('Week 1 of 12');
  const [newTherapist, setNewTherapist] = useState('Dr. Meera Subramanian');

  const getPatientReviewStatus = (patientId) => {
    const latest = sessions.find((s) => s.patientId === patientId);
    return latest?.reviewStatus || 'Monitoring';
  };

  const getLatestAssessmentDate = (patient) => {
    const latest = sessions.find((s) => s.patientId === patient.id);
    if (latest) return latest.date;
    if (patient.assessments?.[0]?.date) return patient.assessments[0].date;
    return 'No sessions yet';
  };

  const filtered = useMemo(() => {
    return patients.filter((p) => {
      const part = getPatientAffectedBodyPart(p);
      const group = getPatientConditionGroup(p);
      const q = search.toLowerCase();
      const matchesSearch =
        p.name.toLowerCase().includes(q) ||
        p.condition.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q) ||
        part.toLowerCase().includes(q) ||
        group.toLowerCase().includes(q);
      const reviewStatus = getPatientReviewStatus(p.id);
      const matchesStatus = statusFilter === 'all' || reviewStatus === statusFilter;
      const matchesGroup = conditionGroupFilter === 'all' || group === conditionGroupFilter;
      return matchesSearch && matchesStatus && matchesGroup;
    });
  }, [patients, search, statusFilter, conditionGroupFilter, sessions]); // eslint-disable-line react-hooks/exhaustive-deps

  const groupedPatients = useMemo(() => {
    const map = new Map();
    filtered.forEach((p) => {
      const group = getPatientConditionGroup(p);
      if (!map.has(group)) map.set(group, []);
      map.get(group).push(p);
    });
    return Array.from(map.entries()).map(([groupName, items]) => ({ groupName, items }));
  }, [filtered]);

  const patientRecords = useMemo(
    () => savedReports.filter((r) => r.patientId === selected?.id),
    [savedReports, selected?.id]
  );

  const patientPlans = useMemo(
    () => prescriptions.filter((rx) => rx.patientId === selected?.id),
    [prescriptions, selected?.id]
  );

  const patientSessions = useMemo(
    () => sessions.filter((s) => s.patientId === selected?.id),
    [sessions, selected?.id]
  );

  const romTrendData = useMemo(
    () =>
      [...patientSessions].reverse().map((s) => ({
        label: s.date.slice(5),
        measuredRom: s.measuredRomDeg || 0,
        prescribedRom: s.prescribedRomDeg || 0,
      })),
    [patientSessions]
  );

  const repTrendData = useMemo(
    () =>
      [...patientSessions].reverse().map((s) => ({
        label: s.date.slice(5),
        prescribedReps: s.prescribedReps || 0,
        completedReps: s.completedReps || 0,
      })),
    [patientSessions]
  );

  const handleAddPatient = (e) => {
    e.preventDefault();
    if (!newName.trim() || !newCondition.trim()) return;
    const entry = {
      id: `PT-20${46 + patients.length}`,
      name: newName.trim(),
      age: Number(newAge) || 45,
      gender: newGender,
      phone: '+91 98400 00000',
      email: `${newName.trim().toLowerCase().replace(/\s+/g, '.')}@example.com`,
      condition: newCondition.trim(),
      affectedBodyPart: newAffectedPart.trim() || 'Not specified',
      stage: newStage.trim() || 'Week 1 of 12',
      progress: 0,
      postureStatus: 'correct',
      adherence: 100,
      lastSession: 'Intake scheduled',
      nextAppointment: 'Pending scheduling',
      therapist: newTherapist.trim() || 'Dr. Meera Subramanian',
      wearableConnected: false,
      bloodGroup: '—',
      allergies: 'Pending intake',
      medicalNotes: 'Newly registered patient profile.',
      assessments: [],
      assignedExercises: [],
    };
    addPatient(entry);
    setNewName('');
    setNewAge('');
    setNewCondition('');
    setNewAffectedPart('');
    setNewStage('Week 1 of 12');
    setAddOpen(false);
    setActiveTab('overview');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Patient Management"
        description="Register patients, filter caseloads, and inspect patient-specific clinical records, exercise plans, sessions, and longitudinal progress."
        actions={
          <Button onClick={() => setAddOpen(true)}>
            <UserPlus className="h-4 w-4" aria-hidden="true" />
            <span>Register Patient</span>
          </Button>
        }
      />

      {/* Search & Filter Bar */}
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
              placeholder="Search by patient ID, name, diagnosis, or affected body part…"
              aria-label="Search patients"
              className="h-11 w-full rounded-xl border border-border bg-app pl-10 pr-4 text-sm text-main placeholder:text-secondary/70 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Filter className="h-4 w-4 text-secondary" aria-hidden="true" />
            {['all', 'Needs Review', 'Monitoring', 'Reviewed'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={cn(
                  'h-9 rounded-full border px-3.5 text-xs font-semibold transition-colors',
                  statusFilter === st
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-border bg-card text-secondary hover:bg-muted hover:text-main'
                )}
              >
                {st === 'all' ? 'All Statuses' : st}
              </button>
            ))}
          </div>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-border pt-3">
          <span className="text-xs font-semibold text-secondary">Injury / Condition Group:</span>
          {conditionGroups.map((grp) => (
            <button
              key={grp}
              type="button"
              onClick={() => setConditionGroupFilter(grp)}
              className={cn(
                'h-8 rounded-full border px-3 text-xs font-semibold transition-colors',
                conditionGroupFilter === grp
                  ? 'border-primary bg-primary/15 text-primary'
                  : 'border-border bg-app text-secondary hover:bg-muted hover:text-main'
              )}
            >
              {grp === 'all' ? 'All Conditions' : grp}
            </button>
          ))}
        </div>
      </Card>

      <div className="grid gap-6 xl:grid-cols-12">
        {/* Condition-Grouped Patient Caseload List */}
        <div className="space-y-4 xl:col-span-4">
          {groupedPatients.length === 0 ? (
            <EmptyState
              title="No matching patients"
              description="Clear your search query or change the condition/status filter."
              action={
                <Button
                  variant="outline"
                  onClick={() => {
                    setSearch('');
                    setStatusFilter('all');
                    setConditionGroupFilter('all');
                  }}
                >
                  Clear Filters
                </Button>
              }
            />
          ) : (
            groupedPatients.map(({ groupName, items }) => {
              const isCollapsed = Boolean(collapsedGroups[groupName]);
              return (
                <div
                  key={groupName}
                  className="overflow-hidden rounded-2xl border border-border bg-card"
                >
                  <button
                    type="button"
                    onClick={() => toggleGroup(groupName)}
                    className="flex w-full items-center justify-between gap-2 bg-muted/60 px-4 py-2.5 text-left transition-colors hover:bg-muted"
                  >
                    <span className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-main">
                      {isCollapsed ? (
                        <ChevronRight className="h-4 w-4 text-primary" />
                      ) : (
                        <ChevronDown className="h-4 w-4 text-primary" />
                      )}
                      {groupName}
                    </span>
                    <span className="rounded-full border border-border bg-card px-2 py-0.5 text-[11px] font-bold text-primary">
                      {items.length}
                    </span>
                  </button>

                  {!isCollapsed && (
                    <div className="divide-y divide-border p-2 space-y-2">
                      {items.map((p) => {
                        const isSelected = selected?.id === p.id;
                        const reviewStatus = getPatientReviewStatus(p.id);
                        const bodyPart = getPatientAffectedBodyPart(p);
                        return (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => selectPatient(p.id)}
                            className={cn(
                              'w-full rounded-xl border p-3.5 text-left transition-all',
                              isSelected
                                ? 'border-primary bg-primary/8 shadow-sm'
                                : 'border-transparent bg-app/50 hover:border-primary/35 hover:bg-muted/40'
                            )}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex items-start gap-3 min-w-0">
                                <PatientAvatar
                                  src={p.avatarUrl}
                                  name={p.name}
                                  size="md"
                                  active={isSelected}
                                />
                                <div className="min-w-0">
                                  <p className="text-xs font-bold text-primary">{p.id}</p>
                                  <h3 className="truncate font-display text-sm font-bold text-main">
                                    {p.name}{' '}
                                    <span className="text-xs font-medium text-secondary">
                                      ({p.age} yrs)
                                    </span>
                                  </h3>
                                  <p className="mt-0.5 truncate text-xs font-medium text-main">
                                    {p.condition}
                                  </p>
                                </div>
                              </div>
                              <StatusBadge status={mapReviewKey(reviewStatus)} showIcon={false} />
                            </div>
                            <div className="mt-2 space-y-0.5 text-[11px] text-secondary">
                              {p.phone && (
                                <p className="flex items-center gap-1.5 truncate">
                                  <Phone className="h-3 w-3 shrink-0 text-primary" aria-hidden="true" />
                                  <span>{p.phone}</span>
                                </p>
                              )}
                              {p.email && (
                                <p className="flex items-center gap-1.5 truncate">
                                  <Mail className="h-3 w-3 shrink-0 text-primary" aria-hidden="true" />
                                  <span className="truncate">{p.email}</span>
                                </p>
                              )}
                            </div>
                            <div className="mt-2.5 grid grid-cols-2 gap-1.5 text-[11px] text-secondary">
                              <span>
                                <strong className="text-main">Part:</strong> {bodyPart}
                              </span>
                              <span>
                                <strong className="text-main">Stage:</strong> {p.stage}
                              </span>
                              <span className="truncate">
                                <strong className="text-main">PT:</strong> {p.therapist}
                              </span>
                              <span>
                                <strong className="text-main">Latest:</strong>{' '}
                                {getLatestAssessmentDate(p)}
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Selected Patient Detailed Profile with 5 Tabs */}
        <div className="xl:col-span-8">
          {selected && (
            <Card>
              <CardHeader className="border-b border-border pb-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex items-center gap-3.5">
                    <PatientAvatar
                      src={selected.avatarUrl}
                      name={selected.name}
                      size="lg"
                      active
                    />
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <CardTitle className="text-xl">{selected.name}</CardTitle>
                        <span className="inline-flex items-center gap-1 rounded-full border border-primary/30 bg-primary/10 px-2.5 py-0.5 text-[11px] font-semibold text-primary">
                          <UserCheck className="h-3 w-3" aria-hidden="true" />
                          Active Across Console
                        </span>
                      </div>
                      <CardDescription>
                        {selected.id} • {selected.age} yrs • {selected.gender} •{' '}
                        {getPatientAffectedBodyPart(selected)} • {selected.stage}
                      </CardDescription>
                      <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-secondary">
                        {selected.phone && (
                          <span className="inline-flex items-center gap-1">
                            <Phone className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                            {selected.phone}
                          </span>
                        )}
                        {selected.email && (
                          <span className="inline-flex items-center gap-1">
                            <Mail className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                            {selected.email}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <StatusBadge status={mapReviewKey(getPatientReviewStatus(selected.id))} />
                </div>

                {/* Quick workflow links */}
                <div className="mt-3 flex flex-wrap gap-2">
                  <Link to="/admin/live-analysis">
                    <Button size="sm">
                      <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Start Live Exercise</span>
                    </Button>
                  </Link>
                  <Link to="/admin/clinical-reports">
                    <Button variant="outline" size="sm">
                      <FileUp className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Upload Clinical Reports</span>
                    </Button>
                  </Link>
                  <Link to="/admin/movement-assessment">
                    <Button variant="outline" size="sm">
                      <ScanLine className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Movement Assessment</span>
                    </Button>
                  </Link>
                  <Link to="/admin/xray-analysis">
                    <Button variant="outline" size="sm">
                      <FileImage className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>X-ray Analysis</span>
                    </Button>
                  </Link>
                </div>

                {/* 5 Profile Tabs */}
                <div
                  role="tablist"
                  aria-label="Patient profile sections"
                  className="mt-4 flex flex-wrap gap-1.5 border-t border-border pt-4"
                >
                  {PROFILE_TABS.map((tab) => {
                    const Icon = tab.icon;
                    const active = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setActiveTab(tab.id)}
                        className={cn(
                          'inline-flex h-10 items-center gap-2 rounded-xl px-3.5 text-xs font-semibold transition-colors',
                          active
                            ? 'bg-primary text-primary-foreground shadow-sm'
                            : 'bg-app text-secondary hover:bg-muted hover:text-main'
                        )}
                      >
                        <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{tab.label}</span>
                      </button>
                    );
                  })}
                </div>
              </CardHeader>

              <CardContent className="pt-6">
                {/* TAB 1: OVERVIEW */}
                {activeTab === 'overview' && (
                  <div className="space-y-5">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="rounded-xl border border-border bg-app/60 p-4 text-sm">
                        <p className="text-xs font-semibold uppercase tracking-wide text-secondary">
                          Diagnosis & Affected Side
                        </p>
                        <p className="mt-1 font-bold text-main">{selected.condition}</p>
                        <p className="mt-1 text-xs text-secondary">
                          Affected Body Part:{' '}
                          <strong className="text-main">
                            {getPatientAffectedBodyPart(selected)}
                          </strong>
                        </p>
                        <p className="mt-1 text-xs text-secondary">
                          Rehabilitation Stage:{' '}
                          <strong className="text-main">{selected.stage}</strong>
                        </p>
                      </div>

                      <div className="rounded-xl border border-border bg-app/60 p-4 text-sm">
                        <p className="text-xs font-semibold uppercase tracking-wide text-secondary">
                          Care Team & Contact
                        </p>
                        <p className="mt-1 font-bold text-main">{selected.therapist}</p>
                        <p className="mt-1.5 flex items-center gap-1.5 text-xs text-secondary">
                          <Phone className="h-3.5 w-3.5 text-primary" /> {selected.phone}
                        </p>
                        <p className="mt-1 flex items-center gap-1.5 text-xs text-secondary">
                          <Mail className="h-3.5 w-3.5 text-primary" /> {selected.email}
                        </p>
                      </div>
                    </div>

                    <div className="rounded-xl border border-border bg-app/60 p-4">
                      <p className="text-xs font-semibold uppercase tracking-wide text-secondary">
                        Relevant Clinical Observations
                      </p>
                      <p className="mt-1.5 text-sm text-main">{selected.medicalNotes}</p>
                      <div className="mt-3 flex flex-wrap gap-4 text-xs text-secondary">
                        <span>
                          <strong className="text-main">Blood Group:</strong> {selected.bloodGroup}
                        </span>
                        <span>
                          <strong className="text-main">Allergies:</strong> {selected.allergies}
                        </span>
                        <span>
                          <strong className="text-main">Latest Assessment:</strong>{' '}
                          {getLatestAssessmentDate(selected)}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {/* TAB 2: CLINICAL RECORDS */}
                {activeTab === 'records' && (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm text-secondary">
                        Uploaded assessments, prescriptions, ROM, muscle strength, postural, and progress reports for{' '}
                        <strong className="text-main">{selected.id}</strong>.
                      </p>
                      <Link to="/admin/clinical-reports">
                        <Button variant="outline" size="sm">
                          <FileUp className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Manage Uploads</span>
                        </Button>
                      </Link>
                    </div>

                    {patientRecords.length === 0 ? (
                      <EmptyState
                        title="No clinical records uploaded for this patient"
                        description={`Go to Clinical Reports & Uploads to attach assessment reports, prescriptions, or ROM records for ${selected.name} (${selected.id}).`}
                        action={
                          <Link to="/admin/clinical-reports">
                            <Button size="sm">Open Clinical Reports & Uploads</Button>
                          </Link>
                        }
                      />
                    ) : (
                      <div className="space-y-2.5">
                        {patientRecords.map((rec) => (
                          <div
                            key={rec.id}
                            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-app/60 p-3.5"
                          >
                            <div>
                              <p className="text-sm font-bold text-main">{rec.docTitle}</p>
                              <p className="text-xs text-secondary">
                                {rec.fileName} • {rec.fileType} • Uploaded{' '}
                                {new Date(rec.uploadedAt).toLocaleDateString()}
                              </p>
                            </div>
                            <StatusBadge status="completed" label="Saved" />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* TAB 3: EXERCISE PLAN */}
                {activeTab === 'plan' && (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm text-secondary">
                        Physiotherapist-approved exercise prescriptions and reference ROM values for{' '}
                        <strong className="text-main">{selected.name}</strong>.
                      </p>
                      <Link to="/admin/rehab-plans">
                        <Button variant="outline" size="sm">
                          Configure Prescription
                        </Button>
                      </Link>
                    </div>

                    {patientPlans.length === 0 ? (
                      <EmptyState
                        title="No exercise prescriptions configured"
                        description="Open Rehabilitation Plans to prescribe exercises with patient-specific reference angles and movement restrictions."
                        action={
                          <Link to="/admin/rehab-plans">
                            <Button size="sm">Create Exercise Plan</Button>
                          </Link>
                        }
                      />
                    ) : (
                      <div className="space-y-3">
                        {patientPlans.map((rx) => (
                          <div
                            key={rx.id}
                            className="space-y-2.5 rounded-xl border border-border bg-app/60 p-4"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div>
                                <p className="text-sm font-bold text-main">{rx.exerciseName}</p>
                                <p className="text-xs text-secondary">
                                  Target Joint: <strong className="text-main">{rx.targetJoint}</strong> • Prescribed ROM:{' '}
                                  <strong className="text-primary">{rx.targetRom}</strong>
                                </p>
                              </div>
                              <StatusBadge status="reviewed" label={rx.status} />
                            </div>
                            <div className="grid gap-2 text-xs sm:grid-cols-3">
                              <div className="rounded-lg bg-card p-2.5 border border-border">
                                <span className="text-secondary">Volume:</span>{' '}
                                <strong className="text-main">
                                  {rx.sets} sets × {rx.reps} reps
                                </strong>
                              </div>
                              <div className="rounded-lg bg-card p-2.5 border border-border">
                                <span className="text-secondary">Duration / Hold:</span>{' '}
                                <strong className="text-main">
                                  {rx.durationMin} min • {rx.holdSec}s hold
                                </strong>
                              </div>
                              <div className="rounded-lg bg-card p-2.5 border border-border">
                                <span className="text-secondary">Ref Angles:</span>{' '}
                                <strong className="text-main">
                                  {rx.referenceAngleMin}° – {rx.referenceAngleMax}°
                                </strong>
                              </div>
                            </div>
                            <p className="text-xs text-secondary">
                              <strong className="text-main">Instructions:</strong> {rx.clinicalInstructions}
                            </p>
                            <p className="text-xs text-adjust">
                              <strong>Movement Restrictions:</strong> {rx.movementRestrictions}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* TAB 4: SESSIONS */}
                {activeTab === 'sessions' && (
                  <div className="space-y-4">
                    {patientSessions.length === 0 ? (
                      <EmptyState
                        title="No exercise sessions recorded"
                        description="Start a Live Exercise Analysis session to record movement measurements for this patient."
                      />
                    ) : (
                      <div className="space-y-3">
                        {patientSessions.map((s) => (
                          <div
                            key={s.id}
                            className="space-y-2 rounded-xl border border-border bg-app/60 p-4"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div>
                                <p className="text-sm font-bold text-main">{s.exerciseName}</p>
                                <p className="flex items-center gap-1.5 text-xs text-secondary">
                                  <Calendar className="h-3.5 w-3.5 text-primary" />
                                  {s.date} • {s.time} • {s.completedReps}/{s.prescribedReps} reps •{' '}
                                  {s.measuredJointAngle}
                                </p>
                              </div>
                              <StatusBadge status={mapReviewKey(s.reviewStatus)} />
                            </div>
                            <p className="text-xs text-main">{s.romObservation}</p>
                            {s.deviations?.length > 0 && (
                              <p className="text-xs text-secondary">
                                <strong className="text-main">Movement Observations:</strong>{' '}
                                {s.deviations.join('; ')}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* TAB 5: PROGRESS */}
                {activeTab === 'progress' && (
                  <div className="space-y-6">
                    {patientSessions.length === 0 ? (
                      <EmptyState
                        title="No session progress data yet"
                        description="Record exercise sessions to track joint angle trends, ROM comparison, and repetition performance."
                      />
                    ) : (
                      <>
                        <div className="grid gap-5 lg:grid-cols-2">
                          <div className="rounded-xl border border-border bg-app/40 p-4">
                            <p className="mb-2 text-sm font-bold text-main">
                              Joint Angle & ROM Comparison
                            </p>
                            <RomProgressChart data={romTrendData} />
                          </div>
                          <div className="rounded-xl border border-border bg-app/40 p-4">
                            <p className="mb-2 text-sm font-bold text-main">
                              Repetition Performance
                            </p>
                            <RepetitionPerformanceChart data={repTrendData} />
                          </div>
                        </div>

                        <div className="flex justify-end">
                          <Link to="/admin/reports">
                            <Button variant="outline" size="sm">
                              <TrendingUp className="h-4 w-4" aria-hidden="true" />
                              <span>Open Full Progress Report</span>
                            </Button>
                          </Link>
                        </div>
                      </>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Patient Registration Modal */}
      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Register New Patient"
        description="Add a patient record with diagnosis, affected body part, and rehabilitation stage."
      >
        <form onSubmit={handleAddPatient} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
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
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="p-age" className="mb-1.5 block text-sm font-semibold text-main">
                  Age
                </label>
                <input
                  id="p-age"
                  type="number"
                  min="1"
                  max="110"
                  required
                  value={newAge}
                  onChange={(e) => setNewAge(e.target.value)}
                  placeholder="58"
                  className="h-11 w-full rounded-xl border border-border bg-app px-3 text-sm text-main"
                />
              </div>
              <div>
                <label htmlFor="p-gender" className="mb-1.5 block text-sm font-semibold text-main">
                  Gender
                </label>
                <select
                  id="p-gender"
                  value={newGender}
                  onChange={(e) => setNewGender(e.target.value)}
                  className="h-11 w-full rounded-xl border border-border bg-app px-3 text-sm text-main"
                >
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="p-cond" className="mb-1.5 block text-sm font-semibold text-main">
                Diagnosis / Condition
              </label>
              <input
                id="p-cond"
                required
                value={newCondition}
                onChange={(e) => setNewCondition(e.target.value)}
                placeholder="e.g., Post-Hip Replacement Recovery"
                className="h-11 w-full rounded-xl border border-border bg-app px-4 text-sm text-main"
              />
            </div>
            <div>
              <label htmlFor="p-part" className="mb-1.5 block text-sm font-semibold text-main">
                Affected Body Part
              </label>
              <input
                id="p-part"
                required
                value={newAffectedPart}
                onChange={(e) => setNewAffectedPart(e.target.value)}
                placeholder="e.g., Right Hip"
                className="h-11 w-full rounded-xl border border-border bg-app px-4 text-sm text-main"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="p-stage" className="mb-1.5 block text-sm font-semibold text-main">
                Rehabilitation Stage
              </label>
              <input
                id="p-stage"
                value={newStage}
                onChange={(e) => setNewStage(e.target.value)}
                placeholder="e.g., Week 1 of 12"
                className="h-11 w-full rounded-xl border border-border bg-app px-4 text-sm text-main"
              />
            </div>
            <div>
              <label htmlFor="p-pt" className="mb-1.5 block text-sm font-semibold text-main">
                Assigned Physiotherapist
              </label>
              <input
                id="p-pt"
                value={newTherapist}
                onChange={(e) => setNewTherapist(e.target.value)}
                className="h-11 w-full rounded-xl border border-border bg-app px-4 text-sm text-main"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setAddOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Register Patient</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
