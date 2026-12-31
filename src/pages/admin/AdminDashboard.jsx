import React from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Activity,
  ScanLine,
  ClipboardCheck,
  CalendarDays,
  ArrowRight,
  Clock,
  ChevronRight,
  Video,
} from 'lucide-react';
import { StatCard, DemoBanner, PageHeader } from '@/components/common/StatCard';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/common/StatusBadge';
import { AdminWeeklyActivityChart } from '@/components/dashboard/Charts';
import {
  DEMO_PATIENTS,
  WEEKLY_ACTIVITY_ADMIN,
  DEMO_APPOINTMENTS,
} from '@/services/demoData';

export function AdminDashboard() {
  return (
    <div className="space-y-6">
      <DemoBanner />

      <PageHeader
        title="Clinical Overview"
        description="Monitor active rehabilitation sessions, AI posture assessments, and patient progress across your caseload."
        actions={
          <>
            <Link to="/admin/video-analysis">
              <Button variant="ai">
                <Video className="h-4 w-4" aria-hidden="true" />
                <span>Video Analysis</span>
              </Button>
            </Link>
            <Link to="/admin/ai-analysis">
              <Button variant="outline">
                <ScanLine className="h-4 w-4" aria-hidden="true" />
                <span>AI Posture</span>
              </Button>
            </Link>
            <Link to="/admin/patients">
              <Button>
                <Users className="h-4 w-4" aria-hidden="true" />
                <span>Manage Patients</span>
              </Button>
            </Link>
          </>
        }
      />

      {/* KPI cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Patients"
          value="128"
          trend="+12%"
          subtitle="this month (demo)"
          icon={Users}
          accent="primary"
        />
        <StatCard
          title="Active Rehab Sessions"
          value="34"
          trend="91% on track"
          subtitle="scheduled today"
          icon={Activity}
          accent="correct"
        />
        <StatCard
          title="AI Assessments"
          value="214"
          trend="+28 this week"
          subtitle="simulated pose reviews"
          icon={ScanLine}
          accent="ai"
        />
        <StatCard
          title="Pending Reviews"
          value="7"
          subtitle="1 unsafe movement alert"
          icon={ClipboardCheck}
          accent="adjust"
        />
      </div>

      {/* Main grid: Chart + Upcoming Appointments */}
      <div className="grid gap-6 xl:grid-cols-12">
        <Card className="xl:col-span-8">
          <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>Weekly Rehabilitation Activity</CardTitle>
              <CardDescription>Completed patient sessions vs. simulated AI assessments</CardDescription>
            </div>
            <StatusBadge status="ai" label="Demo Analytics" />
          </CardHeader>
          <CardContent>
            <AdminWeeklyActivityChart data={WEEKLY_ACTIVITY_ADMIN} />
          </CardContent>
        </Card>

        <Card className="xl:col-span-4">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Upcoming Appointments</CardTitle>
              <CardDescription>Next scheduled consultations</CardDescription>
            </div>
            <CalendarDays className="h-5 w-5 text-primary" aria-hidden="true" />
          </CardHeader>
          <CardContent className="space-y-3">
            {DEMO_APPOINTMENTS.slice(0, 3).map((apt) => (
              <div
                key={apt.id}
                className="rounded-xl border border-border bg-app/60 p-3.5 transition-colors hover:bg-muted/60"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-main">{apt.patientName}</p>
                    <p className="text-xs text-secondary">{apt.type}</p>
                  </div>
                  <StatusBadge status={apt.status} showIcon={false} />
                </div>
                <div className="mt-2.5 flex items-center gap-1.5 text-xs font-medium text-secondary">
                  <Clock className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                  <span>
                    {apt.date} • {apt.time}
                  </span>
                </div>
              </div>
            ))}
            <Link to="/admin/appointments" className="block pt-1">
              <Button variant="outline" className="w-full">
                <span>View Full Calendar</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>

      {/* Patient Progress Overview & Recent Activity */}
      <div className="grid gap-6 xl:grid-cols-12">
        <Card className="xl:col-span-7">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Patient Progress Overview</CardTitle>
              <CardDescription>Recovery milestones and posture safety status</CardDescription>
            </div>
            <Link
              to="/admin/patients"
              className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
            >
              <span>All patients</span>
              <ChevronRight className="h-4 w-4" />
            </Link>
          </CardHeader>
          <CardContent className="space-y-4">
            {DEMO_PATIENTS.slice(0, 4).map((p) => (
              <div
                key={p.id}
                className="flex flex-col gap-3 rounded-xl border border-border bg-app/50 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-bold text-main">{p.name}</p>
                    <span className="text-xs text-secondary">({p.age} yrs)</span>
                    <StatusBadge status={p.postureStatus} />
                  </div>
                  <p className="text-xs text-secondary">
                    {p.condition} • {p.stage}
                  </p>
                </div>
                <div className="w-full sm:w-44">
                  <div className="mb-1 flex justify-between text-xs font-semibold">
                    <span className="text-secondary">Recovery</span>
                    <span className="text-main">{p.progress}%</span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
                    <div
                      className={`h-full rounded-full ${
                        p.postureStatus === 'unsafe'
                          ? 'bg-unsafe'
                          : p.postureStatus === 'adjust'
                            ? 'bg-adjust'
                            : 'bg-primary'
                      }`}
                      style={{ width: `${p.progress}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="xl:col-span-5">
          <CardHeader>
            <CardTitle>Recent Patient Activity</CardTitle>
            <CardDescription>Latest simulated session & safety events</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {[
              {
                name: 'Karthik Venkataraman',
                event: 'AI alert: Lumbar rounding detected during reach',
                time: '18 mins ago',
                status: 'unsafe',
              },
              {
                name: 'Ramesh Krishnan',
                event: 'Completed Seated Knee Extension (91% alignment)',
                time: '1 hour ago',
                status: 'correct',
              },
              {
                name: 'Lakshmi Narayanan',
                event: 'Shoulder wall slide showed mild shrug above 90°',
                time: '3 hours ago',
                status: 'adjust',
              },
              {
                name: 'Ananya Deshmukh',
                event: 'Wearable IMU synced 32 minutes of balance data',
                time: 'Today, 07:45 AM',
                status: 'ai',
              },
            ].map((item, idx) => (
              <div
                key={idx}
                className="flex items-start justify-between gap-3 rounded-xl border border-border bg-app/50 p-3.5"
              >
                <div className="space-y-1">
                  <p className="text-sm font-bold text-main">{item.name}</p>
                  <p className="text-xs text-secondary">{item.event}</p>
                  <p className="text-[11px] font-medium text-secondary">{item.time}</p>
                </div>
                <StatusBadge status={item.status} showIcon={false} className="shrink-0" />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
