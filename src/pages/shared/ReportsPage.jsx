import React, { useMemo, useState } from 'react';
import { FileBarChart2, Download, CheckCircle2, UserCheck } from 'lucide-react';
import { PageHeader, DemoBanner } from '@/components/common/StatCard';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/common/StatusBadge';
import { EmptyState } from '@/components/common/Modal';
import { AdminWeeklyActivityChart, PatientWeeklyActivityChart } from '@/components/dashboard/Charts';
import {
  DEMO_REPORTS,
  WEEKLY_ACTIVITY_ADMIN,
  WEEKLY_ACTIVITY_PATIENT,
} from '@/services/demoData';
import { usePatient } from '@/contexts/PatientContext';

export function ReportsPage({ role = 'admin' }) {
  const { selectedPatient } = usePatient();
  const [downloadedId, setDownloadedId] = useState(null);
  const [scope, setScope] = useState('selected'); // 'selected' | 'all'

  const visibleReports = useMemo(() => {
    if (role !== 'admin') {
      return DEMO_REPORTS.filter((r) => r.patientName === 'Ramesh Krishnan');
    }
    if (scope === 'all' || !selectedPatient) return DEMO_REPORTS;
    return DEMO_REPORTS.filter((r) => r.patientName === selectedPatient.name);
  }, [role, scope, selectedPatient]);

  const handleDownload = (report) => {
    const content = `THERAPOSE Demo Report\n\nTitle: ${report.title}\nPatient: ${report.patientName}\nDate: ${report.date}\nCompletion Rate: ${report.completionRate}\nPosture Score: ${report.postureScore}\n\nNote: Fictional demonstration data generated locally.`;
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${report.id}-therapose-demo.txt`;
    link.click();
    URL.revokeObjectURL(url);
    setDownloadedId(report.id);
    setTimeout(() => setDownloadedId(null), 2500);
  };

  return (
    <div className="space-y-6">
      <DemoBanner />
      <PageHeader
        title={role === 'admin' ? 'Rehabilitation Reports' : 'My Reports'}
        description={
          role === 'admin' && selectedPatient
            ? `Active patient: ${selectedPatient.name} (${selectedPatient.id}) — ${selectedPatient.condition}.`
            : 'Inspect exercise completion history, progress summaries, and download demo report files.'
        }
        badge={
          role === 'admin' && selectedPatient ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
              <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
              {selectedPatient.id} • {selectedPatient.name}
            </span>
          ) : null
        }
        actions={
          role === 'admin' && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setScope('selected')}
                className={`h-9 rounded-full border px-3.5 text-xs font-semibold transition-colors ${
                  scope === 'selected'
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-border bg-card text-secondary hover:bg-muted hover:text-main'
                }`}
              >
                Selected Patient
              </button>
              <button
                type="button"
                onClick={() => setScope('all')}
                className={`h-9 rounded-full border px-3.5 text-xs font-semibold transition-colors ${
                  scope === 'all'
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-border bg-card text-secondary hover:bg-muted hover:text-main'
                }`}
              >
                All Reports ({DEMO_REPORTS.length})
              </button>
            </div>
          )
        }
      />

      <Card>
        <CardHeader>
          <CardTitle>{role === 'admin' ? 'Clinic-Wide Completion Overview' : 'My Recovery Trend'}</CardTitle>
          <CardDescription>Interactive chart built with fictional demonstration data</CardDescription>
        </CardHeader>
        <CardContent>
          {role === 'admin' ? (
            <AdminWeeklyActivityChart data={WEEKLY_ACTIVITY_ADMIN} />
          ) : (
            <PatientWeeklyActivityChart data={WEEKLY_ACTIVITY_PATIENT} />
          )}
        </CardContent>
      </Card>

      {visibleReports.length === 0 ? (
        <EmptyState
          title={`No generated reports for ${selectedPatient?.name || 'this patient'} yet`}
          description='Switch to "All Reports" to view clinic-wide reports, or upload clinical documents in Clinical Reports & Uploads.'
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {visibleReports.map((rep) => (
          <Card key={rep.id} className="p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/12 text-primary">
                  <FileBarChart2 className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-primary">
                    {rep.id} • {rep.type}
                  </p>
                  <h3 className="font-display text-base font-bold text-main">{rep.title}</h3>
                  <p className="text-xs text-secondary">
                    {rep.patientName} • {rep.date}
                  </p>
                </div>
              </div>
              <StatusBadge status={rep.status} showIcon={false} />
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-app p-3 text-xs font-semibold">
              <span className="text-secondary">
                Completion: <strong className="text-main">{rep.completionRate}</strong>
              </span>
              <span className="text-secondary">
                Posture Score: <strong className="text-main">{rep.postureScore}</strong>
              </span>
            </div>

            <Button
              variant={downloadedId === rep.id ? 'correct' : 'outline'}
              className="mt-4 w-full"
              onClick={() => handleDownload(rep)}
            >
              {downloadedId === rep.id ? (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Demo Report Downloaded</span>
                </>
              ) : (
                <>
                  <Download className="h-4 w-4" />
                  <span>Download Report (.txt demo)</span>
                </>
              )}
            </Button>
          </Card>
        ))}
        </div>
      )}
    </div>
  );
}
