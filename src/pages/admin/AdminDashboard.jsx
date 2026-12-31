import React, { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Users,
  Activity,
  ClipboardCheck,
  AlertTriangle,
  CalendarDays,
  ArrowRight,
  Clock,
  Camera,
  FileUp,
  ScanLine,
  UserCheck,
  Building2,
  Repeat,
  Ruler,
} from 'lucide-react';
import { StatCard, PageHeader } from '@/components/common/StatCard';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/common/StatusBadge';
import { EmptyState } from '@/components/common/Modal';
import {
  AdminWeeklyActivityChart,
  RomProgressChart,
  RepetitionPerformanceChart,
  DeviationTrendChart,
  CaseloadRegionChart,
  CommonDeviationsChart,
} from '@/components/dashboard/Charts';
import { WEEKLY_ACTIVITY_ADMIN, DEMO_APPOINTMENTS } from '@/services/demoData';
import { usePatient, getPatientAffectedBodyPart } from '@/contexts/PatientContext';
import { useClinicalData } from '@/contexts/ClinicalDataContext';

function mapReviewStatusKey(status) {
  if (status === 'Needs Review') return 'needs_review';
  if (status === 'Reviewed') return 'reviewed';
  return 'monitoring';
}

function ScopeBadge({ scope, patient }) {
  if (scope === 'patient') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-2.5 py-0.5 text-[11px] font-semibold text-primary">
        <UserCheck className="h-3 w-3 shrink-0" aria-hidden="true" />
        <span>
          Patient-Specific • {patient?.id}
        </span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted px-2.5 py-0.5 text-[11px] font-semibold text-secondary">
      <Building2 className="h-3 w-3 shrink-0" aria-hidden="true" />
      <span>Clinic-Wide • All Patients</span>
    </span>
  );
}

function categorizeBodyRegion(part = '') {
  const lower = part.toLowerCase();
  if (lower.includes('knee')) return 'Knee';
  if (lower.includes('shoulder')) return 'Shoulder';
  if (lower.includes('lumbar') || lower.includes('spine') || lower.includes('back')) {
    return 'Lumbar Spine';
  }
  if (lower.includes('arm') || lower.includes('elbow')) return 'Upper Limb / Elbow';
  if (lower.includes('hip')) return 'Hip';
  return 'Other';
}

function categorizeDeviation(text = '') {
  const lower = text.toLowerCase();
  if (lower.includes('no significant') || lower.includes('no manual')) return null;
  if (lower.includes('trunk') || lower.includes('lean')) return 'Trunk Lean';
  if (lower.includes('lumbar') || lower.includes('rounding')) return 'Lumbar Rounding';
  if (lower.includes('trapezius') || lower.includes('shrug')) return 'Shoulder Elevation';
  if (lower.includes('hip hike')) return 'Hip Hike';
  if (lower.includes('asymmetry')) return 'Limb Asymmetry';
  if (lower.includes('incomplete') || lower.includes('pause')) return 'Incomplete Range';
  return 'Other Compensation';
}

export function AdminDashboard() {
  const navigate = useNavigate();
  const { patients, selectedPatient, selectedPatientId, selectPatient } = usePatient();
  const { sessions, prescriptions, activities } = useClinicalData();

  // Clinic-wide KPIs
  const reviewedCount = useMemo(
    () => sessions.filter((s) => s.reviewStatus === 'Reviewed').length,
    [sessions]
  );

  const avgRepAdherence = useMemo(() => {
    const valid = sessions.filter((s) => s.prescribedReps > 0);
    if (valid.length === 0) return 0;
    const total = valid.reduce(
      (acc, s) => acc + Math.min(100, (s.completedReps / s.prescribedReps) * 100),
      0
    );
    return Math.round(total / valid.length);
  }, [sessions]);

  // Latest session per patient for clinical triage table
  const attentionSessions = useMemo(() => {
    const priority = { 'Needs Review': 0, Monitoring: 1, Reviewed: 2 };
    const latestByPatient = new Map();
    const sortedByDateDesc = [...sessions].sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    sortedByDateDesc.forEach((s) => {
      if (!latestByPatient.has(s.patientId)) {
        latestByPatient.set(s.patientId, s);
      }
    });
    return Array.from(latestByPatient.values()).sort(
      (a, b) => (priority[a.reviewStatus] ?? 3) - (priority[b.reviewStatus] ?? 3)
    );
  }, [sessions]);

  const needsReviewCount = useMemo(
    () => attentionSessions.filter((s) => s.reviewStatus === 'Needs Review').length,
    [attentionSessions]
  );

  // PATIENT-SPECIFIC analytics for the currently selected patient
  const selectedPatientSessions = useMemo(() => {
    if (!selectedPatient) return [];
    return sessions
      .filter((s) => s.patientId === selectedPatient.id)
      .sort((a, b) => (a.date || '').localeCompare(b.date || ''));
  }, [sessions, selectedPatient]);

  const selectedPatientRx = useMemo(
    () => prescriptions.find((rx) => rx.patientId === selectedPatient?.id) || null,
    [prescriptions, selectedPatient]
  );

  const patientRomData = useMemo(
    () =>
      selectedPatientSessions.map((s) => ({
        label: s.date.slice(5),
        measuredRom: s.measuredRomDeg || 0,
        prescribedRom: s.prescribedRomDeg || 0,
      })),
    [selectedPatientSessions]
  );

  const patientRepData = useMemo(
    () =>
      selectedPatientSessions.map((s) => ({
        label: s.date.slice(5),
        prescribedReps: s.prescribedReps || 0,
        completedReps: s.completedReps || 0,
      })),
    [selectedPatientSessions]
  );

  const patientDurationDeviationData = useMemo(
    () =>
      selectedPatientSessions.map((s) => ({
        label: s.date.slice(5),
        deviations:
          s.deviations?.filter(
            (d) => !d.toLowerCase().includes('no significant') && !d.toLowerCase().includes('no manual')
          ).length || 0,
        durationMin: Math.max(1, Math.round((s.durationSec || 0) / 60)),
      })),
    [selectedPatientSessions]
  );

  // CLINIC-WIDE analytics across all patients
  const caseloadByRegionData = useMemo(() => {
    const counts = {};
    patients.forEach((p) => {
      const region = categorizeBodyRegion(getPatientAffectedBodyPart(p));
      counts[region] = (counts[region] || 0) + 1;
    });
    return Object.entries(counts).map(([region, count]) => ({ region, count }));
  }, [patients]);

  const commonDeviationsData = useMemo(() => {
    const counts = {};
    sessions.forEach((s) => {
      (s.deviations || []).forEach((d) => {
        const cat = categorizeDeviation(d);
        if (cat) counts[cat] = (counts[cat] || 0) + 1;
      });
    });
    return Object.entries(counts)
      .map(([category, count]) => ({ category, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);
  }, [sessions]);

  const handleOpenReview = (patientId) => {
    selectPatient(patientId);
    navigate('/admin/movement-assessment');
  };

  const latestSelectedSession =
    selectedPatientSessions[selectedPatientSessions.length - 1] || null;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Clinical Overview"
        description="Triage patients needing movement review, inspect patient-specific ROM and repetition trajectories, and monitor clinic-wide caseload patterns."
        actions={
          <>
            <Link to="/admin/live-analysis">
              <Button>
                <Camera className="h-4 w-4" aria-hidden="true" />
                <span>Live Exercise Analysis</span>
              </Button>
            </Link>
            <Link to="/admin/clinical-reports">
              <Button variant="outline">
                <FileUp className="h-4 w-4" aria-hidden="true" />
                <span>Clinical Uploads</span>
              </Button>
            </Link>
            <Link to="/admin/patients">
              <Button variant="outline">
                <Users className="h-4 w-4" aria-hidden="true" />
                <span>Patients</span>
              </Button>
            </Link>
          </>
        }
      />

      {/* Clinic-Wide Triage KPI Strip */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Patients"
          value={patients.length}
          subtitle="Active physiotherapy caseload"
          icon={Users}
          accent="primary"
        />
        <StatCard
          title="Patients Requiring Attention"
          value={needsReviewCount}
          subtitle="Flagged deviations awaiting PT review"
          icon={AlertTriangle}
          accent="adjust"
        />
        <StatCard
          title="Exercise Sessions Reviewed"
          value={`${reviewedCount} / ${sessions.length}`}
          subtitle="Clinician-verified session logs"
          icon={ClipboardCheck}
          accent="ai"
        />
        <StatCard
          title="Prescribed Rep Adherence"
          value={`${avgRepAdherence}%`}
          subtitle={`${prescriptions.length} active rehab protocols`}
          icon={Repeat}
          accent="correct"
        />
      </div>

      {/* SECTION 1: Priority Clinical Triage */}
      <Card className="border-primary/25">
        <CardHeader className="flex flex-col gap-3 border-b border-border pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <CardTitle>Patients Requiring Attention</CardTitle>
              <ScopeBadge scope="clinic" />
            </div>
            <CardDescription className="mt-1">
              Click any patient row to load their individual ROM &amp; repetition charts below, or click Review to annotate their session.
            </CardDescription>
          </div>
          <Link to="/admin/movement-assessment">
            <Button variant="outline" size="sm">
              <ScanLine className="h-4 w-4" aria-hidden="true" />
              <span>Movement Assessment</span>
            </Button>
          </Link>
        </CardHeader>
        <CardContent className="pt-4">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[840px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border text-xs font-semibold uppercase tracking-wider text-secondary">
                  <th className="py-3 pr-4">Patient</th>
                  <th className="px-4 py-3">Diagnosis &amp; Affected Joint</th>
                  <th className="px-4 py-3">Latest Session</th>
                  <th className="px-4 py-3">ROM vs. Prescribed Target</th>
                  <th className="px-4 py-3">Detected Deviations</th>
                  <th className="px-4 py-3">Review Status</th>
                  <th className="py-3 pl-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {attentionSessions.map((session) => {
                  const patient = patients.find((p) => p.id === session.patientId);
                  const bodyPart =
                    session.affectedBodyPart || getPatientAffectedBodyPart(patient);
                  const isActive = selectedPatientId === session.patientId;
                  return (
                    <tr
                      key={session.id}
                      onClick={() => selectPatient(session.patientId)}
                      className={`cursor-pointer transition-colors ${
                        isActive ? 'bg-primary/8' : 'hover:bg-app/70'
                      }`}
                    >
                      <td className="py-3.5 pr-4">
                        <p className="font-bold text-main">{session.patientName}</p>
                        <p className="text-xs font-semibold text-primary">{session.patientId}</p>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-medium text-main">
                          {session.condition || patient?.condition || '—'}
                        </p>
                        <p className="text-xs text-secondary">{bodyPart}</p>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-main">{session.exerciseName}</p>
                        <p className="text-xs text-secondary">
                          {session.date} • {session.completedReps}/{session.prescribedReps} reps
                        </p>
                      </td>
                      <td className="px-4 py-3.5 text-xs font-medium text-main">
                        {session.romObservation}
                      </td>
                      <td className="max-w-[220px] px-4 py-3.5 text-xs text-secondary">
                        {session.deviations?.[0] || 'None recorded'}
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusBadge status={mapReviewStatusKey(session.reviewStatus)} />
                      </td>
                      <td className="py-3.5 pl-4 text-right">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenReview(session.patientId);
                          }}
                        >
                          Review
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* SECTION 2: PATIENT-SPECIFIC ANALYTICS */}
      <section aria-labelledby="patient-analytics-heading" className="space-y-4">
        <div className="flex flex-col gap-3 rounded-2xl border border-primary/25 bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2
                id="patient-analytics-heading"
                className="font-display text-lg font-bold tracking-tight text-main"
              >
                Patient-Specific Rehabilitation Analytics
              </h2>
              <ScopeBadge scope="patient" patient={selectedPatient} />
            </div>
            <p className="text-xs text-secondary">
              Tracks <strong>{selectedPatient?.name}</strong>&apos;s individual joint ROM progression, repetition adherence, and session fatigue across chronological sessions.
            </p>
          </div>

          <div className="w-full sm:w-72">
            <label htmlFor="dash-patient-select" className="sr-only">
              Select patient for individual analytics
            </label>
            <select
              id="dash-patient-select"
              value={selectedPatientId}
              onChange={(e) => selectPatient(e.target.value)}
              className="h-10 w-full rounded-xl border border-primary/40 bg-app px-3 text-xs font-bold text-main focus:border-primary focus:outline-none"
            >
              {patients.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.id} — {p.name} ({getPatientAffectedBodyPart(p)})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Selected Patient Clinical Snapshot Strip */}
        {selectedPatient && (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-border bg-card p-3.5 text-xs">
              <p className="text-secondary">Diagnosis &amp; Stage</p>
              <p className="mt-0.5 font-bold text-main">{selectedPatient.condition}</p>
              <p className="text-primary font-semibold">{selectedPatient.stage}</p>
            </div>
            <div className="rounded-xl border border-border bg-card p-3.5 text-xs">
              <p className="flex items-center gap-1 text-secondary">
                <Ruler className="h-3.5 w-3.5 text-primary" /> Target Joint &amp; Prescribed ROM
              </p>
              <p className="mt-0.5 font-bold text-main">
                {getPatientAffectedBodyPart(selectedPatient)}
              </p>
              <p className="text-secondary">
                Target: <strong className="text-main">{selectedPatientRx?.targetRom || 'Not configured'}</strong>
              </p>
            </div>
            <div className="rounded-xl border border-border bg-card p-3.5 text-xs">
              <p className="flex items-center gap-1 text-secondary">
                <Activity className="h-3.5 w-3.5 text-primary" /> Latest Measured ROM
              </p>
              <p className="mt-0.5 font-bold text-main">
                {latestSelectedSession ? latestSelectedSession.measuredJointAngle : 'No sessions yet'}
              </p>
              <p className="text-secondary">
                {latestSelectedSession
                  ? `${latestSelectedSession.date} • ${latestSelectedSession.exerciseName}`
                  : 'Start Live Exercise Analysis'}
              </p>
            </div>
            <div className="rounded-xl border border-border bg-card p-3.5 text-xs">
              <p className="text-secondary">Recorded Sessions</p>
              <p className="mt-0.5 font-bold text-main">
                {selectedPatientSessions.length} session{selectedPatientSessions.length === 1 ? '' : 's'}
              </p>
              <Link
                to="/admin/reports"
                className="inline-flex items-center gap-1 font-semibold text-primary hover:underline"
              >
                <span>Open Progress Report</span>
                <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </div>
        )}

        {selectedPatientSessions.length === 0 ? (
          <EmptyState
            title={`No recorded sessions for ${selectedPatient?.name}`}
            description="Complete a session in Live Exercise Analysis to populate patient-specific ROM, repetition, and deviation charts."
          />
        ) : (
          <div className="grid gap-6 xl:grid-cols-3">
            <Card>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between gap-2">
                  <CardTitle className="text-base">ROM Trajectory vs. Target</CardTitle>
                  <ScopeBadge scope="patient" patient={selectedPatient} />
                </div>
                <CardDescription className="text-xs">
                  {getPatientAffectedBodyPart(selectedPatient)} measured ROM (°) across sessions vs. prescribed target
                </CardDescription>
              </CardHeader>
              <CardContent>
                <RomProgressChart data={patientRomData} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between gap-2">
                  <CardTitle className="text-base">Repetition Adherence</CardTitle>
                  <ScopeBadge scope="patient" patient={selectedPatient} />
                </div>
                <CardDescription className="text-xs">
                  Prescribed vs. completed repetitions per session for {selectedPatient?.name}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <RepetitionPerformanceChart data={patientRepData} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between gap-2">
                  <CardTitle className="text-base">Duration vs. Deviations</CardTitle>
                  <ScopeBadge scope="patient" patient={selectedPatient} />
                </div>
                <CardDescription className="text-xs">
                  Session duration (min) alongside flagged posture or compensatory deviations
                </CardDescription>
              </CardHeader>
              <CardContent>
                <DeviationTrendChart data={patientDurationDeviationData} />
              </CardContent>
            </Card>
          </div>
        )}
      </section>

      {/* SECTION 3: CLINIC-WIDE CASELOAD ANALYTICS */}
      <section aria-labelledby="clinic-analytics-heading" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2
                id="clinic-analytics-heading"
                className="font-display text-lg font-bold tracking-tight text-main"
              >
                Clinic-Wide Caseload Analytics
              </h2>
              <ScopeBadge scope="clinic" />
            </div>
            <p className="text-xs text-secondary">
              Aggregated session volume, anatomical caseload mix, and recurring movement deviations across all patients.
            </p>
          </div>
        </div>

        <div className="grid gap-6 xl:grid-cols-12">
          <Card className="xl:col-span-5">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between gap-2">
                <CardTitle className="text-base">Weekly Session Activity</CardTitle>
                <ScopeBadge scope="clinic" />
              </div>
              <CardDescription className="text-xs">
                Total completed sessions vs. clinician assessments across the week
              </CardDescription>
            </CardHeader>
            <CardContent>
              <AdminWeeklyActivityChart data={WEEKLY_ACTIVITY_ADMIN} />
            </CardContent>
          </Card>

          <Card className="xl:col-span-3">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between gap-2">
                <CardTitle className="text-base">Caseload by Joint Region</CardTitle>
              </div>
              <CardDescription className="text-xs">
                Active patients grouped by affected body region
              </CardDescription>
            </CardHeader>
            <CardContent>
              <CaseloadRegionChart data={caseloadByRegionData} />
            </CardContent>
          </Card>

          <Card className="xl:col-span-4">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between gap-2">
                <CardTitle className="text-base">Frequent Movement Deviations</CardTitle>
                <ScopeBadge scope="clinic" />
              </div>
              <CardDescription className="text-xs">
                Most common compensatory patterns flagged across all patient sessions
              </CardDescription>
            </CardHeader>
            <CardContent>
              <CommonDeviationsChart data={commonDeviationsData} />
            </CardContent>
          </Card>
        </div>
      </section>

      {/* SECTION 4: Recent Clinical Activity + Compact Upcoming Appointments */}
      <div className="grid gap-6 xl:grid-cols-12">
        <Card className="xl:col-span-8">
          <CardHeader>
            <CardTitle>Recent Clinical Activity</CardTitle>
            <CardDescription>
              Latest clinical report uploads, completed sessions, physiotherapist reviews, and prescription updates
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3 md:grid-cols-2">
            {activities.slice(0, 6).map((item) => (
              <div
                key={item.id}
                className="flex items-start justify-between gap-3 rounded-xl border border-border bg-app/60 p-3.5"
              >
                <div className="min-w-0 space-y-0.5">
                  <p className="text-sm font-bold text-main">
                    {item.patientName}{' '}
                    <span className="text-xs font-semibold text-primary">({item.patientId})</span>
                  </p>
                  <p className="text-xs font-semibold text-main">{item.title}</p>
                  <p className="text-xs text-secondary">{item.detail}</p>
                  <p className="text-[11px] font-medium text-secondary">{item.timestamp}</p>
                </div>
                <StatusBadge
                  status={mapReviewStatusKey(item.reviewStatus)}
                  showIcon={false}
                  className="shrink-0"
                />
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="xl:col-span-4">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <div>
              <CardTitle className="text-base">Upcoming Appointments</CardTitle>
              <CardDescription className="text-xs">Scheduled follow-ups</CardDescription>
            </div>
            <CalendarDays className="h-4 w-4 text-primary" aria-hidden="true" />
          </CardHeader>
          <CardContent className="space-y-2.5">
            {DEMO_APPOINTMENTS.slice(0, 3).map((apt) => (
              <div
                key={apt.id}
                className="rounded-xl border border-border bg-app/60 p-3"
              >
                <p className="text-xs font-bold text-main">{apt.patientName}</p>
                <p className="text-[11px] text-secondary">{apt.type}</p>
                <p className="mt-1.5 flex items-center gap-1 text-[11px] font-medium text-secondary">
                  <Clock className="h-3 w-3 text-primary" aria-hidden="true" />
                  <span>
                    {apt.date} • {apt.time}
                  </span>
                </p>
              </div>
            ))}
            <Link to="/admin/appointments" className="block pt-1">
              <Button variant="outline" size="sm" className="w-full">
                <span>View Full Calendar</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
