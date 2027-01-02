import React from 'react';
import { UserCircle2, Phone, Mail, HeartPulse, ShieldCheck, Stethoscope } from 'lucide-react';
import { PageHeader, DemoBanner } from '@/components/common/StatCard';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { StatusBadge } from '@/components/common/StatusBadge';
import { PatientAvatar } from '@/components/common/PatientAvatar';
import { useAuth } from '@/contexts/AuthContext';

export function PatientProfilePage() {
  const { user } = useAuth();
  return (
    <div className="space-y-6">
      <DemoBanner />
      <PageHeader
        title="My Profile"
        description="Your personal rehabilitation summary, assigned physiotherapist, and health preferences."
      />

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="p-6 lg:col-span-5">
          <div className="flex flex-col items-center text-center">
            <PatientAvatar
              src={user?.avatarUrl}
              name={user?.name}
              initials={user?.avatarInitials}
              size="xl"
              active
              className="mb-4"
            />
            <h2 className="font-display text-2xl font-extrabold text-main">{user?.name}</h2>
            <p className="mt-1 text-sm text-secondary">
              Patient ID: {user?.id || 'PT-2041'} • Age {user?.age || 64}
            </p>
            <StatusBadge status="correct" label="Active Rehabilitation" className="mt-3" />

            <div className="mt-6 w-full space-y-2.5 text-left text-sm">
              <div className="flex items-center gap-3 rounded-xl bg-app p-3">
                <Mail className="h-4 w-4 text-primary" />
                <span className="truncate text-main">{user?.email}</span>
              </div>
              <div className="flex items-center gap-3 rounded-xl bg-app p-3">
                <Phone className="h-4 w-4 text-primary" />
                <span className="text-main">{user?.phone || '+91 98402 88194'}</span>
              </div>
            </div>
          </div>
        </Card>

        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle>Rehabilitation Information</CardTitle>
            <CardDescription>Updated in collaboration with your care team</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            {[
              { icon: HeartPulse, label: 'Current Focus', value: user?.condition || 'Post-Total Knee Replacement (Right)' },
              { icon: Stethoscope, label: 'Physiotherapist', value: user?.therapist || 'Dr. Meera Subramanian' },
              { icon: UserCircle2, label: 'Programme Stage', value: 'Week 6 of 12 (76% Progress)' },
              { icon: ShieldCheck, label: 'Blood Group / Allergies', value: 'O+ • None reported' },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.label} className="rounded-xl border border-border bg-app/60 p-4">
                  <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-secondary">
                    <Icon className="h-4 w-4 text-primary" />
                    <span>{item.label}</span>
                  </div>
                  <p className="text-sm font-bold text-main">{item.value}</p>
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
