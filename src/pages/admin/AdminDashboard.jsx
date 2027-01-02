import React, { useEffect, useMemo, useState } from 'react';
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
  Filter,
  X,
  MousePointerClick,
  History,
  FileBarChart2,
  ChevronDown,
  ChevronRight,
  Target,
  ShieldAlert,
} from 'lucide-react';
import { StatCard, PageHeader } from '@/components/common/StatCard';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/common/StatusBadge';
import { PatientAvatar } from '@/components/common/PatientAvatar';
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
import {
  usePatient,
  getPatientAffectedBodyPart,
  getPatientConditionGroup,
} from '@/contexts/PatientContext';
import { useClinicalData } from '@/contexts/ClinicalDataContext';
import { useLocalStorage } from '@/hooks/useLocalStorage';

function mapReviewStatusKey(status) {
  if (status === 'Needs Review') return 'needs_review';
  if (status === 'Reviewed') return 'reviewed';
  return 'monitoring';
}

function formatDurationMinSec(sec = 0) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}m ${String(s).padStart(2, '0')}s`;
}

function ScopeBadge({ scope, patient }) {
  if (scope === 'patient') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-2.5 py-0.5 text-[11px] font-semibold text-primary">
        <UserCheck className="h-3 w-3 shrink-0" aria-hidden="true" />
        <span>Patient-Specific • {patient?.id}</span>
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
  const [savedReports] = useLocalStorage('therapose_clinical_reports_v1', []);

  // Interactive cross-filter & drill-down state
  const [activeRegionFilter, setActiveRegionFilter] = useState(null);
  const [activeDeviationFilter, setActiveDeviationFilter] = useState(null);
  const [activeDayFilter, setActiveDayFilter] = useState(null);
  const [drillSessionId, setDrillSessionId] = useState(null);
  const [collapsedGroups, setCollapsedGroups] = useState({});
  const [activeStatDrill, setActiveStatDrill] = useState(null);

  const toggleStatDrill = (key) => {
    setActiveStatDrill((prev) => (prev === key ? null : key));
  };

  const toggleGroupCollapse = (groupName) => {
    setCollapsedGroups((prev) => ({ ...prev, [groupName]: !prev[groupName] }));
  };

  const hasActiveFilters = Boolean(
    activeRegionFilter || activeDeviationFilter || activeDayFilter
  );

  const clearAllFilters = () => {
    setActiveRegionFilter(null);
    setActiveDeviationFilter(null);
    setActiveDayFilter(null);
  };

  // Filtered patients & sessions based on clinic-wide cross-filters
  const matchingPatientIds = useMemo(() => {
    const ids = new Set();
    patients.forEach((p) => {
      const group = getPatientConditionGroup(p);
      if (activeRegionFilter && group !== activeRegionFilter) return;

      if (activeDeviationFilter) {
        const pSessions = sessions.filter((s) => s.patientId === p.id);
        const hasDeviation = pSessions.some((s) =>
          (s.deviations || []).some((d) => categorizeDeviation(d) === activeDeviationFilter)
        );
        if (!hasDeviation) return;
      }

      ids.add(p.id);
    });
    return ids;
  }, [patients, sessions, activeRegionFilter, activeDeviationFilter]);

  // Auto-sync selected patient when cross-filter narrows caseload
  useEffect(() => {
    if (
      (activeRegionFilter || activeDeviationFilter) &&
      matchingPatientIds.size > 0 &&
      !matchingPatientIds.has(selectedPatientId)
    ) {
      const firstMatch = Array.from(matchingPatientIds)[0];
      if (firstMatch) selectPatient(firstMatch);
    }
  }, [activeRegionFilter, activeDeviationFilter, matchingPatientIds, selectedPatientId, selectPatient]);

  // Clinic-wide KPIs (dynamically respond to cross-filters)
  const filteredSessions = useMemo(() => {
    return sessions.filter((s) => matchingPatientIds.has(s.patientId));
  }, [sessions, matchingPatientIds]);

  const reviewedCount = useMemo(
    () => filteredSessions.filter((s) => s.reviewStatus === 'Reviewed').length,
    [filteredSessions]
  );

  const avgRepAdherence = useMemo(() => {
    const valid = filteredSessions.filter((s) => s.prescribedReps > 0);
    if (valid.length === 0) return 0;
    const total = valid.reduce(
      (acc, s) => acc + Math.min(100, (s.completedReps / s.prescribedReps) * 100),
      0
    );
    return Math.round(total / valid.length);
  }, [filteredSessions]);

  // Latest session per matching patient for clinical triage table
  const attentionSessions = useMemo(() => {
    const priority = { 'Needs Review': 0, Monitoring: 1, Reviewed: 2 };
    const latestByPatient = new Map();
    const sortedByDateDesc = [...filteredSessions].sort((a, b) =>
      (b.date || '').localeCompare(a.date || '')
    );
    sortedByDateDesc.forEach((s) => {
      if (!latestByPatient.has(s.patientId)) {
        latestByPatient.set(s.patientId, s);
      }
    });
    return Array.from(latestByPatient.values()).sort(
      (a, b) => (priority[a.reviewStatus] ?? 3) - (priority[b.reviewStatus] ?? 3)
    );
  }, [filteredSessions]);

  const needsReviewCount = useMemo(
    () => attentionSessions.filter((s) => s.reviewStatus === 'Needs Review').length,
    [attentionSessions]
  );

  // Additional clinical KPIs (dynamically cross-filtered)
  const romTargetStats = useMemo(() => {
    const valid = attentionSessions.filter((s) => s.prescribedRomDeg > 0 && s.measuredRomDeg > 0);
    const met = valid.filter((s) => {
      // For lumbar restriction (target <= 20°), staying within limit counts; otherwise within 5° of target
      if (s.prescribedRomDeg <= 20) return s.measuredRomDeg <= s.prescribedRomDeg;
      return s.measuredRomDeg >= s.prescribedRomDeg - 5;
    }).length;
    return { met, total: valid.length };
  }, [attentionSessions]);

  const totalFlaggedDeviations = useMemo(() => {
    return filteredSessions.reduce((acc, s) => {
      const count = (s.deviations || []).filter((d) => categorizeDeviation(d) !== null).length;
      return acc + count;
    }, 0);
  }, [filteredSessions]);

  const uploadedReportsCount = useMemo(
    () => savedReports.filter((r) => matchingPatientIds.has(r.patientId)).length,
    [savedReports, matchingPatientIds]
  );

  const matchingAppointments = useMemo(
    () => DEMO_APPOINTMENTS.filter((a) => matchingPatientIds.has(a.patientId)),
    [matchingPatientIds]
  );

  // Group patients in triage by injury / condition category
  const groupedAttentionSessions = useMemo(() => {
    const map = new Map();
    attentionSessions.forEach((session) => {
      const patient = patients.find((p) => p.id === session.patientId);
      const group = getPatientConditionGroup(
        patient || { condition: session.condition, affectedBodyPart: session.affectedBodyPart }
      );
      if (!map.has(group)) map.set(group, []);
      map.get(group).push(session);
    });
    return Array.from(map.entries()).map(([groupName, items]) => ({
      groupName,
      items,
      needsReview: items.filter((i) => i.reviewStatus === 'Needs Review').length,
    }));
  }, [attentionSessions, patients]);

  // PATIENT-SPECIFIC analytics for the currently selected patient
  const selectedPatientSessions = useMemo(() => {
    if (!selectedPatient) return [];
    return sessions
      .filter((s) => s.patientId === selectedPatient.id)
      .sort((a, b) => (a.date || '').localeCompare(b.date || ''));
  }, [sessions, selectedPatient]);

  // Keep drillSessionId synced to the selected patient's latest session by default
  useEffect(() => {
    if (selectedPatientSessions.length === 0) {
      setDrillSessionId(null);
      return;
    }
    if (!selectedPatientSessions.some((s) => s.id === drillSessionId)) {
      setDrillSessionId(selectedPatientSessions[selectedPatientSessions.length - 1].id);
    }
  }, [selectedPatientSessions, drillSessionId]);

  const drilledSession = useMemo(
    () => selectedPatientSessions.find((s) => s.id === drillSessionId) || null,
    [selectedPatientSessions, drillSessionId]
  );

  const selectedPatientRx = useMemo(
    () => prescriptions.find((rx) => rx.patientId === selectedPatient?.id) || null,
    [prescriptions, selectedPatient]
  );

  const patientRomData = useMemo(
    () =>
      selectedPatientSessions.map((s) => ({
        sessionId: s.id,
        label: s.date.slice(5),
        measuredRom: s.measuredRomDeg || 0,
        prescribedRom: s.prescribedRomDeg || 0,
      })),
    [selectedPatientSessions]
  );

  const patientRepData = useMemo(
    () =>
      selectedPatientSessions.map((s) => ({
        sessionId: s.id,
        label: s.date.slice(5),
        prescribedReps: s.prescribedReps || 0,
        completedReps: s.completedReps || 0,
      })),
    [selectedPatientSessions]
  );

  const patientDurationDeviationData = useMemo(
    () =>
      selectedPatientSessions.map((s) => ({
        sessionId: s.id,
        label: s.date.slice(5),
        deviations:
          s.deviations?.filter(
            (d) =>
              !d.toLowerCase().includes('no significant') &&
              !d.toLowerCase().includes('no manual')
          ).length || 0,
        durationMin: Math.max(1, Math.round((s.durationSec || 0) / 60)),
      })),
    [selectedPatientSessions]
  );

  // CLINIC-WIDE charts (cross-filtered with each other!)
  const caseloadByRegionData = useMemo(() => {
    const counts = {};
    patients.forEach((p) => {
      if (activeDeviationFilter) {
        const pSessions = sessions.filter((s) => s.patientId === p.id);
        const hasDev = pSessions.some((s) =>
          (s.deviations || []).some((d) => categorizeDeviation(d) === activeDeviationFilter)
        );
        if (!hasDev) return;
      }
      const group = getPatientConditionGroup(p);
      counts[group] = (counts[group] || 0) + 1;
    });
    return Object.entries(counts).map(([region, count]) => ({ region, count }));
  }, [patients, sessions, activeDeviationFilter]);

  const commonDeviationsData = useMemo(() => {
    const counts = {};
    sessions.forEach((s) => {
      if (activeRegionFilter) {
        const p = patients.find((item) => item.id === s.patientId);
        const group = getPatientConditionGroup(
          p || { condition: s.condition, affectedBodyPart: s.affectedBodyPart }
        );
        if (group !== activeRegionFilter) return;
      }
      (s.deviations || []).forEach((d) => {
        const cat = categorizeDeviation(d);
        if (cat) counts[cat] = (counts[cat] || 0) + 1;
      });
    });
    return Object.entries(counts)
      .map(([category, count]) => ({ category, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);
  }, [sessions, patients, activeRegionFilter]);

  const selectedDayMetrics = useMemo(
    () => WEEKLY_ACTIVITY_ADMIN.find((d) => d.day === activeDayFilter) || null,
    [activeDayFilter]
  );

  const filteredActivities = useMemo(() => {
    if (!activeRegionFilter && !activeDeviationFilter) return activities;
    return activities.filter((a) => matchingPatientIds.has(a.patientId));
  }, [activities, activeRegionFilter, activeDeviationFilter, matchingPatientIds]);

  const handleToggleRegion = (region) => {
    setActiveRegionFilter((prev) => (prev === region ? null : region));
  };

  const handleToggleDeviation = (dev) => {
    setActiveDeviationFilter((prev) => (prev === dev ? null : dev));
  };

  const handleToggleDay = (day) => {
    setActiveDayFilter((prev) => (prev === day ? null : day));
  };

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
        description="Interactive clinical analytics: click any card, chart slice, bar, or session point to filter patients and inspect session measurements."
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

      {/* Active Cross-Filter Banner */}
      {hasActiveFilters && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-primary/35 bg-primary/8 px-4 py-3 text-xs"
        >
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 font-bold text-primary">
              <Filter className="h-4 w-4" aria-hidden="true" />
              Active Filters:
            </span>
            {activeRegionFilter && (
              <button
                type="button"
                onClick={() => setActiveRegionFilter(null)}
                className="inline-flex items-center gap-1.5 rounded-full border border-primary/40 bg-card px-3 py-1 font-semibold text-main hover:bg-muted"
              >
                <span>Region: {activeRegionFilter}</span>
                <X className="h-3.5 w-3.5 text-secondary" />
              </button>
            )}
            {activeDeviationFilter && (
              <button
                type="button"
                onClick={() => setActiveDeviationFilter(null)}
                className="inline-flex items-center gap-1.5 rounded-full border border-adjust/40 bg-card px-3 py-1 font-semibold text-main hover:bg-muted"
              >
                <span>Deviation: {activeDeviationFilter}</span>
                <X className="h-3.5 w-3.5 text-secondary" />
              </button>
            )}
            {activeDayFilter && (
              <button
                type="button"
                onClick={() => setActiveDayFilter(null)}
                className="inline-flex items-center gap-1.5 rounded-full border border-ai/40 bg-card px-3 py-1 font-semibold text-main hover:bg-muted"
              >
                <span>Day: {activeDayFilter}</span>
                <X className="h-3.5 w-3.5 text-secondary" />
              </button>
            )}
          </div>
          <Button variant="outline" size="sm" onClick={clearAllFilters}>
            Reset All Filters
          </Button>
        </div>
      )}

      {/* Clinic-Wide Triage KPI Strip (reflects active cross-filters & supports click drill-down) */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title={hasActiveFilters ? 'Matching Patients' : 'Total Patients'}
          value={matchingPatientIds.size}
          subtitle={
            hasActiveFilters ? `Filtered from ${patients.length} total` : 'Active physiotherapy caseload'
          }
          icon={Users}
          accent="primary"
          active={activeStatDrill === 'patients'}
          onClick={() => toggleStatDrill('patients')}
        />
        <StatCard
          title="Patients Requiring Attention"
          value={needsReviewCount}
          subtitle="Flagged deviations awaiting PT review"
          icon={AlertTriangle}
          accent="adjust"
          active={activeStatDrill === 'attention'}
          onClick={() => toggleStatDrill('attention')}
        />
        <StatCard
          title="Exercise Sessions Reviewed"
          value={`${reviewedCount} / ${filteredSessions.length}`}
          subtitle="Clinician-verified session logs"
          icon={ClipboardCheck}
          accent="ai"
          active={activeStatDrill === 'reviewed'}
          onClick={() => toggleStatDrill('reviewed')}
        />
        <StatCard
          title="Prescribed Rep Adherence"
          value={`${avgRepAdherence}%`}
          subtitle={`${prescriptions.length} active rehab protocols`}
          icon={Repeat}
          accent="correct"
          active={activeStatDrill === 'adherence'}
          onClick={() => toggleStatDrill('adherence')}
        />
        <StatCard
          title="Patients Near / At ROM Target"
          value={`${romTargetStats.met} / ${romTargetStats.total}`}
          subtitle="Within 5° of prescribed joint target"
          icon={Target}
          accent="correct"
          active={activeStatDrill === 'rom_target'}
          onClick={() => toggleStatDrill('rom_target')}
        />
        <StatCard
          title="Movement Deviations Flagged"
          value={totalFlaggedDeviations}
          subtitle={`Across ${filteredSessions.length} recorded sessions`}
          icon={ShieldAlert}
          accent="unsafe"
          active={activeStatDrill === 'deviations'}
          onClick={() => toggleStatDrill('deviations')}
        />
        <StatCard
          title="Clinical Reports Uploaded"
          value={uploadedReportsCount}
          subtitle="Assessments & prescriptions on file"
          icon={FileUp}
          accent="primary"
          active={activeStatDrill === 'reports'}
          onClick={() => toggleStatDrill('reports')}
        />
        <StatCard
          title="Scheduled Follow-Up Visits"
          value={matchingAppointments.length}
          subtitle={
            matchingAppointments[0]
              ? `Next: ${matchingAppointments[0].date}, ${matchingAppointments[0].time}`
              : 'No upcoming visits'
          }
          icon={CalendarDays}
          accent="ai"
          active={activeStatDrill === 'appointments'}
          onClick={() => toggleStatDrill('appointments')}
        />
      </div>

      {/* Interactive KPI Stat Card Drill-Down Drawer */}
      {activeStatDrill && (
        <Card className="border-primary/40 bg-card shadow-md">
          <CardHeader className="flex flex-row items-center justify-between border-b border-border pb-3">
            <div>
              <CardTitle className="text-base">
                {activeStatDrill === 'patients' && 'Active Caseload by Condition'}
                {activeStatDrill === 'attention' && 'Patients Flagged for Physiotherapist Review'}
                {activeStatDrill === 'reviewed' && 'Session Review Status Breakdown'}
                {activeStatDrill === 'adherence' && 'Per-Patient Repetition Adherence'}
                {activeStatDrill === 'rom_target' && 'ROM Target Attainment by Patient'}
                {activeStatDrill === 'deviations' && 'Flagged Movement Deviations Log'}
                {activeStatDrill === 'reports' && 'Uploaded Clinical Reports'}
                {activeStatDrill === 'appointments' && 'Scheduled Follow-Up Visits'}
              </CardTitle>
              <CardDescription className="text-xs">
                Click any patient entry to focus their individual analytics below.
              </CardDescription>
            </div>
            <Button variant="ghost" size="sm" onClick={() => setActiveStatDrill(null)}>
              <X className="h-4 w-4" aria-hidden="true" />
              <span>Close</span>
            </Button>
          </CardHeader>

          <CardContent className="pt-4">
            {activeStatDrill === 'patients' && (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {patients
                  .filter((p) => matchingPatientIds.has(p.id))
                  .map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => selectPatient(p.id)}
                      className="rounded-xl border border-border bg-app/60 p-3.5 text-left text-xs transition-colors hover:border-primary/50"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-primary">{p.id}</span>
                        <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold text-main">
                          {getPatientConditionGroup(p)}
                        </span>
                      </div>
                      <p className="mt-1 text-sm font-bold text-main">{p.name}</p>
                      <p className="text-secondary">{p.condition} • {p.stage}</p>
                    </button>
                  ))}
              </div>
            )}

            {activeStatDrill === 'attention' && (
              <div className="space-y-2.5">
                {attentionSessions.filter((s) => s.reviewStatus === 'Needs Review').length === 0 ? (
                  <p className="text-xs text-secondary">All matching patients have been reviewed.</p>
                ) : (
                  attentionSessions
                    .filter((s) => s.reviewStatus === 'Needs Review')
                    .map((s) => (
                      <div
                        key={s.id}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-adjust/35 bg-adjust/10 p-3.5 text-xs"
                      >
                        <div>
                          <p className="font-bold text-main">
                            {s.patientName} ({s.patientId}) — {s.exerciseName}
                          </p>
                          <p className="text-secondary">
                            {s.romObservation} • Deviations: {(s.deviations || []).join('; ')}
                          </p>
                        </div>
                        <Button size="sm" onClick={() => handleOpenReview(s.patientId)}>
                          Review Now
                        </Button>
                      </div>
                    ))
                )}
              </div>
            )}

            {activeStatDrill === 'reviewed' && (
              <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                {filteredSessions.slice(0, 6).map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      selectPatient(s.patientId);
                      setDrillSessionId(s.id);
                    }}
                    className="flex items-start justify-between gap-2 rounded-xl border border-border bg-app/60 p-3 text-left text-xs hover:border-primary/40"
                  >
                    <div>
                      <p className="font-bold text-main">{s.patientName} ({s.patientId})</p>
                      <p className="text-secondary">{s.exerciseName} • {s.date}</p>
                    </div>
                    <StatusBadge status={mapReviewStatusKey(s.reviewStatus)} showIcon={false} />
                  </button>
                ))}
              </div>
            )}

            {activeStatDrill === 'adherence' && (
              <div className="grid gap-3 md:grid-cols-2">
                {attentionSessions.map((s) => {
                  const pct = s.prescribedReps
                    ? Math.min(100, Math.round((s.completedReps / s.prescribedReps) * 100))
                    : 0;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => selectPatient(s.patientId)}
                      className="space-y-1.5 rounded-xl border border-border bg-app/60 p-3.5 text-left text-xs hover:border-primary/40"
                    >
                      <div className="flex items-center justify-between font-bold">
                        <span className="text-main">{s.patientName} ({s.patientId})</span>
                        <span className="text-primary">
                          {s.completedReps}/{s.prescribedReps} reps ({pct}%)
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                        <div className="h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
                      </div>
                      <p className="text-secondary">{s.exerciseName} • {s.date}</p>
                    </button>
                  );
                })}
              </div>
            )}

            {activeStatDrill === 'rom_target' && (
              <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                {attentionSessions.map((s) => {
                  const isMet =
                    s.prescribedRomDeg <= 20
                      ? s.measuredRomDeg <= s.prescribedRomDeg
                      : s.measuredRomDeg >= s.prescribedRomDeg - 5;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => selectPatient(s.patientId)}
                      className="space-y-1 rounded-xl border border-border bg-app/60 p-3.5 text-left text-xs hover:border-primary/40"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-main">{s.patientName}</span>
                        <StatusBadge
                          status={isMet ? 'reviewed' : 'needs_review'}
                          label={isMet ? 'On Target' : 'Below / Over Limit'}
                          showIcon={false}
                        />
                      </div>
                      <p className="font-semibold text-primary">
                        Measured: {s.measuredJointAngle} vs. Target: {s.prescribedRomDeg}°
                      </p>
                      <p className="text-secondary">{s.affectedBodyPart} • {s.date}</p>
                    </button>
                  );
                })}
              </div>
            )}

            {activeStatDrill === 'deviations' && (
              <div className="space-y-2">
                {filteredSessions
                  .filter((s) => (s.deviations || []).some((d) => categorizeDeviation(d) !== null))
                  .slice(0, 6)
                  .map((s) => (
                    <div
                      key={s.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-app/60 p-3 text-xs"
                    >
                      <div>
                        <p className="font-bold text-main">
                          {s.patientName} ({s.patientId}) — {s.exerciseName} ({s.date})
                        </p>
                        <p className="text-adjust font-medium">{(s.deviations || []).join('; ')}</p>
                      </div>
                      <Button variant="outline" size="sm" onClick={() => handleOpenReview(s.patientId)}>
                        Inspect
                      </Button>
                    </div>
                  ))}
              </div>
            )}

            {activeStatDrill === 'reports' && (
              <div className="space-y-3">
                {uploadedReportsCount === 0 ? (
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-border bg-app/50 p-4 text-xs">
                    <span className="text-secondary">
                      No clinical assessment documents uploaded yet for the active caseload.
                    </span>
                    <Link to="/admin/clinical-reports">
                      <Button size="sm">Upload Clinical Reports</Button>
                    </Link>
                  </div>
                ) : (
                  <div className="grid gap-3 md:grid-cols-2">
                    {savedReports
                      .filter((r) => matchingPatientIds.has(r.patientId))
                      .map((r) => (
                        <div
                          key={r.id}
                          className="flex items-center justify-between gap-2 rounded-xl border border-border bg-app/60 p-3 text-xs"
                        >
                          <div>
                            <p className="font-bold text-main">{r.docTitle}</p>
                            <p className="text-secondary">
                              {r.patientName} ({r.patientId}) • {r.fileName}
                            </p>
                          </div>
                          <StatusBadge status="completed" label="Saved" showIcon={false} />
                        </div>
                      ))}
                  </div>
                )}
              </div>
            )}

            {activeStatDrill === 'appointments' && (
              <div className="grid gap-3 md:grid-cols-2">
                {matchingAppointments.map((apt) => (
                  <button
                    key={apt.id}
                    type="button"
                    onClick={() => selectPatient(apt.patientId)}
                    className="flex items-start justify-between gap-2 rounded-xl border border-border bg-app/60 p-3.5 text-left text-xs hover:border-primary/40"
                  >
                    <div>
                      <p className="font-bold text-main">
                        {apt.patientName} ({apt.patientId})
                      </p>
                      <p className="text-secondary">{apt.type}</p>
                      <p className="mt-1 font-semibold text-primary">
                        {apt.date} • {apt.time}
                      </p>
                    </div>
                    <StatusBadge status={apt.status} showIcon={false} />
                  </button>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* SECTION 1: Priority Clinical Triage */}
      <Card className="border-primary/25">
        <CardHeader className="flex flex-col gap-3 border-b border-border pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <CardTitle>Patients Requiring Attention</CardTitle>
              <ScopeBadge scope="clinic" />
            </div>
            <CardDescription className="mt-1">
              Click any patient row to update the Patient-Specific charts below, or click Review to annotate their session.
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
          {attentionSessions.length === 0 ? (
            <EmptyState
              title="No patients match the active chart filters"
              description="Clear one or more active filters above to view all patients."
              action={
                <Button variant="outline" size="sm" onClick={clearAllFilters}>
                  Reset Filters
                </Button>
              }
            />
          ) : (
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
                  {groupedAttentionSessions.map(({ groupName, items, needsReview }) => {
                    const isCollapsed = Boolean(collapsedGroups[groupName]);
                    return (
                      <React.Fragment key={groupName}>
                        <tr className="bg-muted/60">
                          <td colSpan={7} className="px-4 py-2.5">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <button
                                type="button"
                                onClick={() => toggleGroupCollapse(groupName)}
                                className="inline-flex items-center gap-2 text-left text-xs font-extrabold uppercase tracking-wider text-main hover:text-primary"
                              >
                                {isCollapsed ? (
                                  <ChevronRight className="h-4 w-4 text-primary" />
                                ) : (
                                  <ChevronDown className="h-4 w-4 text-primary" />
                                )}
                                <span>{groupName}</span>
                                <span className="rounded-full bg-card px-2 py-0.5 text-[11px] font-bold text-primary border border-border">
                                  {items.length} {items.length === 1 ? 'patient' : 'patients'}
                                </span>
                                {needsReview > 0 && (
                                  <span className="rounded-full bg-adjust/15 px-2 py-0.5 text-[11px] font-bold text-adjust">
                                    {needsReview} Needs Review
                                  </span>
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleToggleRegion(groupName)}
                                className="text-[11px] font-semibold text-primary hover:underline"
                              >
                                {activeRegionFilter === groupName
                                  ? 'Clear category filter'
                                  : 'Filter dashboard to category'}
                              </button>
                            </div>
                          </td>
                        </tr>
                        {!isCollapsed &&
                          items.map((session) => {
                            const patient = patients.find((p) => p.id === session.patientId);
                            const bodyPart =
                              session.affectedBodyPart || getPatientAffectedBodyPart(patient);
                            const isActive = selectedPatientId === session.patientId;
                            return (
                              <tr
                                key={session.id}
                                onClick={() => selectPatient(session.patientId)}
                                className={`cursor-pointer transition-colors ${
                                  isActive ? 'bg-primary/10' : 'hover:bg-app/70'
                                }`}
                              >
                                <td className="py-3.5 pl-6 pr-4">
                                  <div className="flex items-start gap-3">
                                    <PatientAvatar
                                      src={patient?.avatarUrl}
                                      name={session.patientName}
                                      size="sm"
                                      active={isActive}
                                    />
                                    <div className="min-w-0">
                                      <p className="font-bold text-main">{session.patientName}</p>
                                      <p className="text-xs font-semibold text-primary">
                                        {session.patientId}
                                      </p>
                                      {patient?.phone && (
                                        <p className="mt-0.5 text-[11px] text-secondary">
                                          {patient.phone}
                                        </p>
                                      )}
                                      {patient?.email && (
                                        <p className="truncate text-[11px] text-secondary">
                                          {patient.email}
                                        </p>
                                      )}
                                    </div>
                                  </div>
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
                                    {session.date} • {session.completedReps}/
                                    {session.prescribedReps} reps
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
                      </React.Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* SECTION 2: PATIENT-SPECIFIC ANALYTICS WITH SYNCHRONIZED SESSION DRILL-DOWN */}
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
            <p className="flex items-center gap-1.5 text-xs text-secondary">
              <MousePointerClick className="h-3.5 w-3.5 text-primary shrink-0" />
              <span>
                Click any session point or bar across the 3 charts below to inspect that exact session&apos;s clinical measurements.
              </span>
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
              <p className="font-semibold text-primary">{selectedPatient.stage}</p>
            </div>
            <div className="rounded-xl border border-border bg-card p-3.5 text-xs">
              <p className="flex items-center gap-1 text-secondary">
                <Ruler className="h-3.5 w-3.5 text-primary" /> Target Joint &amp; Prescribed ROM
              </p>
              <p className="mt-0.5 font-bold text-main">
                {getPatientAffectedBodyPart(selectedPatient)}
              </p>
              <p className="text-secondary">
                Target:{' '}
                <strong className="text-main">
                  {selectedPatientRx?.targetRom || 'Not configured'}
                </strong>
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
                {selectedPatientSessions.length} session
                {selectedPatientSessions.length === 1 ? '' : 's'}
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
          <>
            <div className="grid gap-6 xl:grid-cols-3">
              <Card>
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between gap-2">
                    <CardTitle className="text-base">ROM Trajectory vs. Target</CardTitle>
                    <ScopeBadge scope="patient" patient={selectedPatient} />
                  </div>
                  <CardDescription className="text-xs">
                    {getPatientAffectedBodyPart(selectedPatient)} measured ROM (°) — click a point to inspect session
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <RomProgressChart
                    data={patientRomData}
                    activeSessionId={drillSessionId}
                    onSelectSession={setDrillSessionId}
                  />
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between gap-2">
                    <CardTitle className="text-base">Repetition Adherence</CardTitle>
                    <ScopeBadge scope="patient" patient={selectedPatient} />
                  </div>
                  <CardDescription className="text-xs">
                    Prescribed vs. completed repetitions — click a bar to inspect session
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <RepetitionPerformanceChart
                    data={patientRepData}
                    activeSessionId={drillSessionId}
                    onSelectSession={setDrillSessionId}
                  />
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between gap-2">
                    <CardTitle className="text-base">Duration vs. Deviations</CardTitle>
                    <ScopeBadge scope="patient" patient={selectedPatient} />
                  </div>
                  <CardDescription className="text-xs">
                    Duration (min) vs. flagged deviations — click a bar to inspect session
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <DeviationTrendChart
                    data={patientDurationDeviationData}
                    activeSessionId={drillSessionId}
                    onSelectSession={setDrillSessionId}
                  />
                </CardContent>
              </Card>
            </div>

            {/* Synchronized Session Drill-Down Inspector */}
            {drilledSession && (
              <Card className="border-ai/35 bg-card">
                <CardHeader className="border-b border-border pb-3">
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <CardTitle className="text-base">
                          Session Details: {drilledSession.exerciseName} ({drilledSession.id})
                        </CardTitle>
                        <StatusBadge status={mapReviewStatusKey(drilledSession.reviewStatus)} />
                      </div>
                      <CardDescription className="text-xs">
                        {drilledSession.patientName} ({drilledSession.patientId}) •{' '}
                        {drilledSession.date} at {drilledSession.time} • Duration{' '}
                        {formatDurationMinSec(drilledSession.durationSec)}
                      </CardDescription>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Link to="/admin/movement-assessment">
                        <Button size="sm">
                          <ScanLine className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Annotate Session</span>
                        </Button>
                      </Link>
                      <Link to="/admin/session-history">
                        <Button variant="outline" size="sm">
                          <History className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Compare History</span>
                        </Button>
                      </Link>
                      <Link to="/admin/reports">
                        <Button variant="outline" size="sm">
                          <FileBarChart2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Full Report</span>
                        </Button>
                      </Link>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="grid gap-4 pt-4 text-xs md:grid-cols-3">
                  <div className="space-y-1.5 rounded-xl border border-border bg-app/60 p-3.5">
                    <p className="font-bold uppercase tracking-wide text-secondary">
                      Joint Angle &amp; Repetitions
                    </p>
                    <p className="text-sm font-bold text-main">
                      {drilledSession.measuredJointAngle} • {drilledSession.completedReps}/
                      {drilledSession.prescribedReps} reps
                    </p>
                    <p className="text-secondary">{drilledSession.romObservation}</p>
                  </div>

                  <div className="space-y-1.5 rounded-xl border border-adjust/30 bg-adjust/10 p-3.5">
                    <p className="font-bold uppercase tracking-wide text-adjust">
                      Movement Deviations &amp; Compensations
                    </p>
                    <ul className="list-disc pl-4 text-main space-y-0.5">
                      {(drilledSession.deviations || []).map((d, i) => (
                        <li key={i}>{d}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-1.5 rounded-xl border border-border bg-app/60 p-3.5">
                    <p className="font-bold uppercase tracking-wide text-secondary">
                      Feedback &amp; Physiotherapist Notes
                    </p>
                    <p className="text-main">
                      {drilledSession.therapistComments || 'No clinician comments recorded yet.'}
                    </p>
                    <p className="text-secondary">
                      <strong className="text-main">Cues:</strong>{' '}
                      {(drilledSession.feedbackProvided || []).join('; ')}
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}
          </>
        )}
      </section>

      {/* SECTION 3: INTERACTIVE CLINIC-WIDE CASELOAD ANALYTICS */}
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
            <p className="flex items-center gap-1.5 text-xs text-secondary">
              <MousePointerClick className="h-3.5 w-3.5 text-primary shrink-0" />
              <span>
                Click any joint region slice, movement deviation bar, or weekday bar to cross-filter the entire dashboard.
              </span>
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
                Click any weekday bar to inspect session vs. review breakdown
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <AdminWeeklyActivityChart
                data={WEEKLY_ACTIVITY_ADMIN}
                activeDay={activeDayFilter}
                onSelectDay={handleToggleDay}
              />
              {selectedDayMetrics && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-ai/30 bg-ai/10 px-3.5 py-2.5 text-xs">
                  <span className="font-bold text-main">
                    {selectedDayMetrics.day} Breakdown: {selectedDayMetrics.sessions} completed
                    sessions • {selectedDayMetrics.assessments} reviewed ({selectedDayMetrics.adherence}% adherence)
                  </span>
                  <Link
                    to="/admin/session-history"
                    className="font-semibold text-primary hover:underline"
                  >
                    Open Session History →
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="xl:col-span-3">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between gap-2">
                <CardTitle className="text-base">Caseload by Joint Region</CardTitle>
              </div>
              <CardDescription className="text-xs">
                Click a slice to filter patients &amp; deviations by joint
              </CardDescription>
            </CardHeader>
            <CardContent>
              <CaseloadRegionChart
                data={caseloadByRegionData}
                activeRegion={activeRegionFilter}
                onSelectRegion={handleToggleRegion}
              />
            </CardContent>
          </Card>

          <Card className="xl:col-span-4">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between gap-2">
                <CardTitle className="text-base">Frequent Movement Deviations</CardTitle>
                <ScopeBadge scope="clinic" />
              </div>
              <CardDescription className="text-xs">
                Click a deviation bar to filter affected patients &amp; regions
              </CardDescription>
            </CardHeader>
            <CardContent>
              <CommonDeviationsChart
                data={commonDeviationsData}
                activeDeviation={activeDeviationFilter}
                onSelectDeviation={handleToggleDeviation}
              />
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
              {hasActiveFilters
                ? 'Filtered to patients matching your active chart selection'
                : 'Latest clinical report uploads, completed sessions, physiotherapist reviews, and prescription updates'}
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3 md:grid-cols-2">
            {filteredActivities.length === 0 ? (
              <div className="md:col-span-2">
                <EmptyState
                  title="No recent activity for current filter"
                  description="Reset chart filters to view all recent clinical activity."
                />
              </div>
            ) : (
              filteredActivities.slice(0, 6).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectPatient(item.patientId)}
                  className="flex items-start justify-between gap-3 rounded-xl border border-border bg-app/60 p-3.5 text-left transition-colors hover:border-primary/40 hover:bg-muted/40"
                >
                  <div className="min-w-0 space-y-0.5">
                    <p className="text-sm font-bold text-main">
                      {item.patientName}{' '}
                      <span className="text-xs font-semibold text-primary">
                        ({item.patientId})
                      </span>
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
                </button>
              ))
            )}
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
                onClick={() => selectPatient(apt.patientId)}
                className="cursor-pointer rounded-xl border border-border bg-app/60 p-3 transition-colors hover:border-primary/40"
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
