import React from 'react';
import { TrendingUp, Award, CheckCircle2, Sparkles } from 'lucide-react';
import { PageHeader, DemoBanner, StatCard } from '@/components/common/StatCard';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { PatientWeeklyActivityChart } from '@/components/dashboard/Charts';
import { WEEKLY_ACTIVITY_PATIENT } from '@/services/demoData';

export function PatientProgressPage() {
  return (
    <div className="space-y-6">
      <DemoBanner />
      <PageHeader
        title="My Progress"
        description="Celebrate every step forward with simple, encouraging charts and milestone tracking."
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          title="Overall Recovery"
          value="76%"
          trend="+8% this fortnight"
          subtitle="demo milestone"
          icon={TrendingUp}
          accent="primary"
        />
        <StatCard
          title="Knee Bending Gain"
          value="+24°"
          subtitle="since Week 2"
          icon={Award}
          accent="correct"
        />
        <StatCard
          title="Average Form Score"
          value="91%"
          subtitle="simulated AI feedback"
          icon={Sparkles}
          accent="ai"
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Weekly Consistency & Posture Score</CardTitle>
          <CardDescription>Minutes exercised each day alongside alignment quality</CardDescription>
        </CardHeader>
        <CardContent>
          <PatientWeeklyActivityChart data={WEEKLY_ACTIVITY_PATIENT} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Recovery Milestones</CardTitle>
          <CardDescription>Your step-by-step rehabilitation journey</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {[
            { title: 'Week 2: Pain-free gentle heel slides', done: true },
            { title: 'Week 4: Reached 95° seated knee bending', done: true },
            { title: 'Week 6: Smooth alignment above 90% score', done: true },
            { title: 'Week 8: Confident stairs & 120° knee flexion', done: false },
          ].map((m) => (
            <div
              key={m.title}
              className="flex items-center gap-3 rounded-xl border border-border bg-app/60 p-4"
            >
              <CheckCircle2
                className={`h-5 w-5 shrink-0 ${m.done ? 'text-correct' : 'text-secondary/40'}`}
              />
              <span className={`text-sm font-semibold ${m.done ? 'text-main' : 'text-secondary'}`}>
                {m.title}
              </span>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
