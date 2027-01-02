import React from 'react';
import { Link } from 'react-router-dom';
import {
  Camera,
  CheckCircle2,
  CalendarDays,
  Dumbbell,
  HeartHandshake,
  TrendingUp,
  ArrowRight,
  Clock,
} from 'lucide-react';
import { StatCard, DemoBanner } from '@/components/common/StatCard';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/common/StatusBadge';
import { PatientWeeklyActivityChart } from '@/components/dashboard/Charts';
import {
  DEMO_EXERCISES,
  WEEKLY_ACTIVITY_PATIENT,
  DEMO_APPOINTMENTS,
} from '@/services/demoData';
import { useAuth } from '@/contexts/AuthContext';
import { useExerciseAssignments } from '@/contexts/ExerciseAssignmentContext';

export function PatientDashboard() {
  const { user } = useAuth();
  const { getAssignmentsForPatient } = useExerciseAssignments();
  const firstName = user?.name?.split(' ')[0] || 'Ramesh';
  const assignedVideos = getAssignmentsForPatient(user?.id, {
    requesterRole: user?.role || 'patient',
    requesterId: user?.id,
  });
  const pendingAssignedCount = assignedVideos.filter((a) => a.status !== 'completed').length;
  const todaysPlan = DEMO_EXERCISES.slice(0, 3);
  const nextAppointment =
    DEMO_APPOINTMENTS.find((a) => a.patientId === user?.id) ||
    DEMO_APPOINTMENTS.find((a) => a.patientId === 'PT-2041') ||
    DEMO_APPOINTMENTS[2];

  return (
    <div className="space-y-6">
      <DemoBanner message="Showing a friendly demo patient dashboard. All progress figures, exercises, and AI guidance are simulated." />

      {/* Warm, all-age friendly welcome banner */}
      <Card className="overflow-hidden border-primary/25 bg-card p-6 sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2.5">
            <div className="inline-flex items-center gap-2 rounded-full bg-correct/12 px-3.5 py-1 text-xs font-bold text-correct">
              <HeartHandshake className="h-4 w-4" aria-hidden="true" />
              <span>You are doing great this week!</span>
            </div>
            <h1 className="font-display text-2xl font-extrabold tracking-tight text-main sm:text-3xl">
              Good morning, {firstName}
            </h1>
            <p className="max-w-2xl text-sm text-secondary sm:text-base">
              Your recovery is progressing smoothly (<strong>76%</strong> complete for Week 6). Take your time with today&apos;s gentle knee exercises—comfort and safe posture come first.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/patient/ai-assistant">
              <Button size="lg" variant="ai">
                <Camera className="h-5 w-5" aria-hidden="true" />
                <span>Start Guided Exercise</span>
              </Button>
            </Link>
            <Link to="/patient/assigned-exercises">
              <Button size="lg" variant="outline">
                <span>My Assigned Exercises ({assignedVideos.length})</span>
              </Button>
            </Link>
          </div>
        </div>
      </Card>

      {/* Friendly stat cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Link to="/patient/assigned-exercises" className="block">
          <StatCard
            title="My Assigned Videos"
            value={`${assignedVideos.length} Assigned`}
            subtitle={
              pendingAssignedCount > 0
                ? `${pendingAssignedCount} ready to complete`
                : 'all assigned videos completed'
            }
            icon={Dumbbell}
            accent="primary"
          />
        </Link>
        <StatCard
          title="Completed Sessions"
          value="18"
          trend="+4 this week"
          subtitle="steady routine"
          icon={CheckCircle2}
          accent="correct"
        />
        <StatCard
          title="Recovery Progress"
          value="76%"
          trend="Week 6 of 12"
          subtitle="right knee mobility"
          icon={TrendingUp}
          accent="ai"
        />
        <StatCard
          title="Posture Safety Score"
          value="91%"
          subtitle="aligned movement"
          icon={HeartHandshake}
          accent="correct"
        />
      </div>

      {/* Today's plan + Upcoming appointment */}
      <div className="grid gap-6 xl:grid-cols-12">
        <Card className="xl:col-span-7">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Today&apos;s Rehabilitation Plan</CardTitle>
              <CardDescription>Simple, comfortable steps chosen by Dr. Meera</CardDescription>
            </div>
            <StatusBadge status="correct" label="On Track" />
          </CardHeader>
          <CardContent className="space-y-3">
            {todaysPlan.map((ex) => (
              <div
                key={ex.id}
                className="flex flex-col gap-3 rounded-2xl border border-border bg-app/60 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-bold text-main">{ex.name}</h3>
                    <StatusBadge status={ex.status} showIcon={false} />
                  </div>
                  <p className="text-sm text-secondary">
                    {ex.reps} • {ex.duration} • {ex.difficulty} pace
                  </p>
                </div>
                <Link to="/patient/ai-assistant">
                  <Button variant={ex.status === 'completed' ? 'outline' : 'default'}>
                    {ex.status === 'completed' ? 'Practice Again' : 'Start Now'}
                  </Button>
                </Link>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="xl:col-span-5">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Upcoming Appointment</CardTitle>
              <CalendarDays className="h-5 w-5 text-primary" />
            </div>
            <CardDescription>Your next check-in with your physiotherapist</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-2xl border border-primary/25 bg-primary/8 p-5 space-y-2.5">
              <StatusBadge status={nextAppointment.status} label="Confirmed Check-in" />
              <p className="font-display text-lg font-bold text-main">{nextAppointment.type}</p>
              <p className="text-sm font-semibold text-main">{nextAppointment.therapist}</p>
              <p className="flex items-center gap-2 text-sm text-secondary">
                <Clock className="h-4 w-4 text-primary" />
                {nextAppointment.date} at {nextAppointment.time}
              </p>
              <p className="text-xs text-secondary">{nextAppointment.notes}</p>
            </div>
            <Link to="/patient/appointments" className="block">
              <Button variant="outline" className="w-full">
                <span>View All Appointments</span>
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>

      {/* Weekly Activity Chart */}
      <Card>
        <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>My Weekly Activity</CardTitle>
            <CardDescription>Active exercise minutes and simulated posture alignment scores</CardDescription>
          </div>
          <StatusBadge status="correct" label="5-Day Streak" />
        </CardHeader>
        <CardContent>
          <PatientWeeklyActivityChart data={WEEKLY_ACTIVITY_PATIENT} />
        </CardContent>
      </Card>
    </div>
  );
}
