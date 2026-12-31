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
} from 'lucide-react';
import { StatCard, PageHeader } from '@/components/common/StatCard';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/common/StatusBadge';
import {
  AdminWeeklyActivityChart,
  RomProgressChart,
  DeviationTrendChart,
} from '@/components/dashboard/Charts';
import { WEEKLY_ACTIVITY_ADMIN, DEMO_APPOINTMENTS } from '@/services/demoData';
import { usePatient, getPatientAffectedBodyPart } from '@/contexts/PatientContext';
import { useClinicalData } from '@/contexts/ClinicalDataContext';

function mapReviewStatusKey(status) {
  if (status === 'Needs Review') return 'needs_review';
  if (status === 'Reviewed') return 'reviewed';
  return 'monitoring';
}

export function AdminDashboard() {
  const navigate = useNavigate();
  const { patients, selectPatient } = usePatient();
  const { sessions, prescriptions, activities } = useClinicalData();

  const reviewedCount = useMemo(
    () => sessions.filter((s) => s.reviewStatus === 'Reviewed').length,
    [sessions]
  );

  const attentionSessions = useMemo(() => {
    const priority = { 'Needs Review': 0, Monitoring: 1, Reviewed: 2 };
    const latestByPatient = new Map();
    sessions.forEach((s) => {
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

  const romChartData = useMemo(() => {
    return [...sessions]
      .reverse()
      .slice(-6)
      .map((s) => ({
        label: `${s.patientId} (${s.date.slice(5)})`,
        measuredRom: s.measuredRomDeg || 0,
        prescribedRom: s.prescribedRomDeg || 0,
      }));
  }, [sessions]);

  const deviationChartData = useMemo(() => {
    return [...sessions]
      .reverse()
      .slice(-6)
      .map((s) => ({
        label: `${s.patientName.split(' ')[0]} (${s.date.slice(5)})`,
        deviations: s.deviations?.filter((d) => !d.toLowerCase().includes('no significant')).length || 0,
      }));
  }, [sessions]);

  const handleOpenReview = (patientId) => {
    selectPatient(patientId);
    navigate('/admin/movement-assessment');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Clinical Overview"
        description="Monitor patient rehabilitation sessions, review movement deviations against prescribed ROM targets, and manage clinical workflows."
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

      {/* Clinical Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Patients"
          value={patients.length}
          subtitle="Active physiotherapy caseload"
          icon={Users}
          accent="primary"
        />
        <StatCard
          title="Active Rehabilitation Sessions"
          value={prescriptions.length}
          subtitle="Configured exercise protocols"
          icon={Activity}
          accent="correct"
        />
        <StatCard
          title="Exercise Sessions Reviewed"
          value={`${reviewedCount} / ${sessions.length}`}
          subtitle="Clinician-verified assessments"
          icon={ClipboardCheck}
          accent="ai"
        />
        <StatCard
          title="Patients Requiring Attention"
          value={needsReviewCount}
          subtitle="Movement deviations flagged for review"
          icon={AlertTriangle}
          accent="adjust"
        />
      </div>

      {/* Prominent Section: Patients Requiring Attention */}
      <Card className="border-primary/25">
        <CardHeader className="flex flex-col gap-3 border-b border-border pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Patients Requiring Attention</CardTitle>
            <CardDescription>
              Recent exercise sessions prioritized by physiotherapist review status, detected movement deviations, and ROM observations against prescribed reference values.
            </CardDescription>
          </div>
          <Link to="/admin/movement-assessment">
            <Button variant="outline" size="sm">
              <ScanLine className="h-4 w-4" aria-hidden="true" />
              <span>Open Movement Assessment</span>
            </Button>
          </Link>
        </CardHeader>
        <CardContent className="pt-4">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border text-xs font-semibold uppercase tracking-wider text-secondary">
                  <th className="py-3 pr-4">Patient</th>
                  <th className="px-4 py-3">Diagnosis & Affected Part</th>
                  <th className="px-4 py-3">Latest Session</th>
                  <th className="px-4 py-3">Detected Movement Deviations</th>
                  <th className="px-4 py-3">ROM vs Reference</th>
                  <th className="px-4 py-3">Review Status</th>
                  <th className="py-3 pl-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {attentionSessions.map((session) => {
                  const patient = patients.find((p) => p.id === session.patientId);
                  const bodyPart =
                    session.affectedBodyPart || getPatientAffectedBodyPart(patient);
                  return (
                    <tr key={session.id} className="transition-colors hover:bg-app/70">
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
                          {session.date} • {session.time}
                        </p>
                      </td>
                      <td className="max-w-[230px] px-4 py-3.5 text-xs text-secondary">
                        {session.deviations?.[0] || 'None recorded'}
                      </td>
                      <td className="px-4 py-3.5 text-xs font-medium text-main">
                        {session.romObservation}
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusBadge status={mapReviewStatusKey(session.reviewStatus)} />
                      </td>
                      <td className="py-3.5 pl-4 text-right">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleOpenReview(session.patientId)}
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

      {/* Rehabilitation Activity Analytics */}
      <div className="grid gap-6 xl:grid-cols-12">
        <Card className="xl:col-span-6">
          <CardHeader>
            <CardTitle>Weekly Exercise Session Activity</CardTitle>
            <CardDescription>Completed sessions vs. reviewed assessments</CardDescription>
          </CardHeader>
          <CardContent>
            <AdminWeeklyActivityChart data={WEEKLY_ACTIVITY_ADMIN} />
          </CardContent>
        </Card>

        <Card className="xl:col-span-6">
          <CardHeader>
            <CardTitle>ROM Progress vs. Prescribed Reference</CardTitle>
            <CardDescription>Measured joint ROM compared against clinician target values</CardDescription>
          </CardHeader>
          <CardContent>
            <RomProgressChart data={romChartData} />
          </CardContent>
        </Card>
      </div>

      {/* Movement Deviation Trends + Recent Patient Activity + Compact Appointments */}
      <div className="grid gap-6 xl:grid-cols-12">
        <Card className="xl:col-span-4">
          <CardHeader>
            <CardTitle>Movement Deviation Trends</CardTitle>
            <CardDescription>Flagged posture or compensatory observations per session</CardDescription>
          </CardHeader>
          <CardContent>
            <DeviationTrendChart data={deviationChartData} />
          </CardContent>
        </Card>

        <Card className="xl:col-span-5">
          <CardHeader>
            <CardTitle>Recent Patient Activity</CardTitle>
            <CardDescription>
              Latest clinical uploads, completed sessions, reviews, and plan updates
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {activities.slice(0, 5).map((item) => (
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

        {/* Compact, secondary prominence Upcoming Appointments */}
        <Card className="xl:col-span-3">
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
                <span>View Calendar</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
