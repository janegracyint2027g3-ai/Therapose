import React from 'react';
import { ClipboardList, Calendar, Target, CheckCircle2 } from 'lucide-react';
import { PageHeader, DemoBanner } from '@/components/common/StatCard';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { StatusBadge } from '@/components/common/StatusBadge';
import { DEMO_REHAB_PLANS } from '@/services/demoData';

export function RehabPlansPage() {
  return (
    <div className="space-y-6">
      <DemoBanner />
      <PageHeader
        title="Rehabilitation Plans"
        description="Structured multi-week physiotherapy treatment plans, schedules, and recovery milestones."
      />

      <div className="grid gap-5 md:grid-cols-2">
        {DEMO_REHAB_PLANS.map((plan) => (
          <Card key={plan.id} className="hover:shadow-card-hover">
            <CardHeader>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/12 text-primary">
                    <ClipboardList className="h-5 w-5" />
                  </div>
                  <div>
                    <CardTitle>{plan.title}</CardTitle>
                    <CardDescription>
                      {plan.patientName} ({plan.patientId})
                    </CardDescription>
                  </div>
                </div>
                <StatusBadge status={plan.status} />
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-2.5 rounded-xl bg-app/70 p-3.5 text-sm">
                <p className="font-semibold text-main">{plan.phase}</p>
                <p className="flex items-center gap-2 text-xs text-secondary">
                  <Calendar className="h-4 w-4 text-primary" />
                  {plan.schedule} • {plan.duration}
                </p>
                <p className="flex items-center gap-2 text-xs text-secondary">
                  <Target className="h-4 w-4 text-ai" />
                  Next Milestone: <strong className="text-main">{plan.nextMilestone}</strong>
                </p>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between text-xs font-semibold">
                  <span className="text-secondary">
                    Plan Completion ({plan.exercisesCount} assigned exercises)
                  </span>
                  <span className="text-main">{plan.progress}%</span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
                  <div
                    className={`h-full rounded-full ${
                      plan.status === 'unsafe'
                        ? 'bg-unsafe'
                        : plan.status === 'adjust'
                          ? 'bg-adjust'
                          : 'bg-primary'
                    }`}
                    style={{ width: `${plan.progress}%` }}
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 text-xs font-medium text-correct">
                <CheckCircle2 className="h-4 w-4" />
                <span>Clinician-reviewed demo treatment protocol</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
