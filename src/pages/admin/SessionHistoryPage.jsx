import React, { useMemo, useState } from 'react';
import {
  Search,
  Eye,
  GitCompareArrows,
  UserCheck,
  Filter,
  Clock,
  Calendar,
} from 'lucide-react';
import { PageHeader } from '@/components/common/StatCard';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Modal, EmptyState } from '@/components/common/Modal';
import { usePatient } from '@/contexts/PatientContext';
import { useClinicalData } from '@/contexts/ClinicalDataContext';

function mapReviewKey(status) {
  if (status === 'Needs Review') return 'needs_review';
  if (status === 'Reviewed') return 'reviewed';
  return 'monitoring';
}

function formatDurationMinSec(sec = 0) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}m ${String(s).padStart(2, '0')}s`;
}

export function SessionHistoryPage() {
  const { selectedPatient } = usePatient();
  const { sessions } = useClinicalData();

  const [scope, setScope] = useState('selected'); // 'selected' | 'all'
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [detailSession, setDetailSession] = useState(null);
  const [compareIds, setCompareIds] = useState([]);
  const [compareOpen, setCompareOpen] = useState(false);

  const filtered = useMemo(() => {
    return sessions.filter((s) => {
      const matchScope =
        scope === 'all' || !selectedPatient || s.patientId === selectedPatient.id;
      const q = search.toLowerCase().trim();
      const matchSearch =
        !q ||
        s.patientName.toLowerCase().includes(q) ||
        s.patientId.toLowerCase().includes(q) ||
        s.exerciseName.toLowerCase().includes(q) ||
        s.id.toLowerCase().includes(q);
      const matchStatus = statusFilter === 'All' || s.reviewStatus === statusFilter;
      return matchScope && matchSearch && matchStatus;
    });
  }, [sessions, scope, selectedPatient, search, statusFilter]);

  const toggleCompare = (sessionId) => {
    setCompareIds((prev) => {
      if (prev.includes(sessionId)) return prev.filter((id) => id !== sessionId);
      if (prev.length >= 2) return [prev[1], sessionId];
      return [...prev, sessionId];
    });
  };

  const comparedSessions = useMemo(
    () => compareIds.map((id) => sessions.find((s) => s.id === id)).filter(Boolean),
    [compareIds, sessions]
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Session History"
        description="Search recorded rehabilitation sessions, inspect joint angle and ROM measurements, and compare previous sessions side-by-side."
        badge={
          selectedPatient ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
              <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
              {selectedPatient.id} • {selectedPatient.name}
            </span>
          ) : null
        }
        actions={
          <Button
            variant={compareIds.length === 2 ? 'default' : 'outline'}
            disabled={compareIds.length !== 2}
            onClick={() => setCompareOpen(true)}
          >
            <GitCompareArrows className="h-4 w-4" aria-hidden="true" />
            <span>Compare Selected ({compareIds.length}/2)</span>
          </Button>
        }
      />

      {/* Search & Filter Bar */}
      <Card className="p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-secondary" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by patient ID, name, exercise, or session ID…"
              className="h-11 w-full rounded-xl border border-border bg-app pl-10 pr-4 text-sm text-main focus:border-primary focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setScope('selected')}
              className={`h-9 rounded-full border px-3.5 text-xs font-semibold transition-colors ${
                scope === 'selected'
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-border bg-card text-secondary hover:bg-muted hover:text-main'
              }`}
            >
              Selected Patient ({selectedPatient?.id})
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
              All Patients ({sessions.length})
            </button>
            <Filter className="ml-1 h-4 w-4 text-secondary" aria-hidden="true" />
            {['All', 'Needs Review', 'Monitoring', 'Reviewed'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`h-9 rounded-full border px-3 text-xs font-semibold transition-colors ${
                  statusFilter === st
                    ? 'border-primary bg-primary/15 text-primary'
                    : 'border-border bg-card text-secondary hover:bg-muted'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>
      </Card>

      {/* Session History Table */}
      <Card>
        <CardHeader className="border-b border-border pb-4">
          <CardTitle>Recorded Exercise Sessions</CardTitle>
          <CardDescription>
            Select any two sessions using the checkboxes to compare joint angle, ROM, and repetition performance.
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-4">
          {filtered.length === 0 ? (
            <EmptyState
              title="No matching exercise sessions"
              description="Try clearing filters or switch to All Patients."
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[960px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-border text-xs font-semibold uppercase tracking-wider text-secondary">
                    <th className="py-3 pr-2">Compare</th>
                    <th className="px-3 py-3">Patient</th>
                    <th className="px-3 py-3">Date & Time</th>
                    <th className="px-3 py-3">Exercise</th>
                    <th className="px-3 py-3">Reps (Done / Rx)</th>
                    <th className="px-3 py-3">Joint Angle & ROM</th>
                    <th className="px-3 py-3">Detected Deviations</th>
                    <th className="px-3 py-3">Duration</th>
                    <th className="px-3 py-3">Review Status</th>
                    <th className="py-3 pl-3 text-right">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filtered.map((s) => {
                    const checked = compareIds.includes(s.id);
                    return (
                      <tr key={s.id} className="transition-colors hover:bg-app/70">
                        <td className="py-3.5 pr-2">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleCompare(s.id)}
                            aria-label={`Select session ${s.id} for comparison`}
                            className="h-4 w-4 rounded border-border accent-primary"
                          />
                        </td>
                        <td className="px-3 py-3.5">
                          <p className="font-bold text-main">{s.patientName}</p>
                          <p className="text-xs font-semibold text-primary">{s.patientId}</p>
                        </td>
                        <td className="whitespace-nowrap px-3 py-3.5 text-xs text-secondary">
                          <p className="font-medium text-main">{s.date}</p>
                          <p>{s.time}</p>
                        </td>
                        <td className="px-3 py-3.5 font-semibold text-main">{s.exerciseName}</td>
                        <td className="px-3 py-3.5 text-xs font-bold text-main">
                          {s.completedReps} / {s.prescribedReps}
                        </td>
                        <td className="px-3 py-3.5 text-xs">
                          <p className="font-bold text-main">{s.measuredJointAngle}</p>
                          <p className="text-secondary">{s.romObservation}</p>
                        </td>
                        <td className="max-w-[200px] px-3 py-3.5 text-xs text-secondary">
                          {s.deviations?.[0] || 'None'}
                        </td>
                        <td className="whitespace-nowrap px-3 py-3.5 text-xs text-main">
                          {formatDurationMinSec(s.durationSec)}
                        </td>
                        <td className="px-3 py-3.5">
                          <StatusBadge status={mapReviewKey(s.reviewStatus)} showIcon={false} />
                        </td>
                        <td className="py-3.5 pl-3 text-right">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setDetailSession(s)}
                          >
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>View</span>
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Individual Session Details Modal */}
      <Modal
        open={Boolean(detailSession)}
        onClose={() => setDetailSession(null)}
        title={detailSession ? `${detailSession.exerciseName} (${detailSession.id})` : ''}
        description={
          detailSession
            ? `${detailSession.patientName} (${detailSession.patientId}) • ${detailSession.date} at ${detailSession.time}`
            : ''
        }
        className="max-w-3xl"
      >
        {detailSession && (
          <div className="space-y-4 text-sm">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl border border-border bg-app p-3">
                <p className="text-xs text-secondary">Completed / Prescribed</p>
                <p className="mt-0.5 font-bold text-main">
                  {detailSession.completedReps} / {detailSession.prescribedReps} reps
                </p>
              </div>
              <div className="rounded-xl border border-border bg-app p-3">
                <p className="text-xs text-secondary">Joint Angle</p>
                <p className="mt-0.5 font-bold text-main">{detailSession.measuredJointAngle}</p>
              </div>
              <div className="rounded-xl border border-border bg-app p-3">
                <p className="text-xs text-secondary">Duration</p>
                <p className="mt-0.5 font-bold text-main">
                  {formatDurationMinSec(detailSession.durationSec)}
                </p>
              </div>
              <div className="rounded-xl border border-border bg-app p-3">
                <p className="text-xs text-secondary">Review Status</p>
                <div className="mt-1">
                  <StatusBadge status={mapReviewKey(detailSession.reviewStatus)} showIcon={false} />
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-border bg-app/60 p-4 space-y-2 text-xs">
              <p>
                <strong className="text-main">ROM Observation:</strong>{' '}
                <span className="text-secondary">{detailSession.romObservation}</span>
              </p>
              <p>
                <strong className="text-main">Detected Deviations:</strong>{' '}
                <span className="text-secondary">
                  {(detailSession.deviations || []).join('; ')}
                </span>
              </p>
              <p>
                <strong className="text-main">Feedback Provided:</strong>{' '}
                <span className="text-secondary">
                  {(detailSession.feedbackProvided || []).join('; ')}
                </span>
              </p>
              <p>
                <strong className="text-main">Physiotherapist Comments:</strong>{' '}
                <span className="text-secondary">
                  {detailSession.therapistComments || 'No clinician comments recorded yet.'}
                </span>
              </p>
            </div>
          </div>
        )}
      </Modal>

      {/* Side-by-Side Session Comparison Modal */}
      <Modal
        open={compareOpen && comparedSessions.length === 2}
        onClose={() => setCompareOpen(false)}
        title="Side-by-Side Session Comparison"
        description="Compare joint angle measurements, ROM observations, repetition performance, and detected movement deviations."
        className="max-w-4xl"
      >
        {comparedSessions.length === 2 && (
          <div className="grid gap-4 md:grid-cols-2">
            {comparedSessions.map((s) => (
              <div
                key={s.id}
                className="space-y-3 rounded-2xl border border-border bg-app/60 p-4 text-xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-bold text-primary">
                      {s.id} • {s.patientId}
                    </p>
                    <h4 className="font-display text-base font-bold text-main">
                      {s.exerciseName}
                    </h4>
                    <p className="flex items-center gap-2 text-secondary">
                      <Calendar className="h-3.5 w-3.5" /> {s.date} •{' '}
                      <Clock className="h-3.5 w-3.5" /> {formatDurationMinSec(s.durationSec)}
                    </p>
                  </div>
                  <StatusBadge status={mapReviewKey(s.reviewStatus)} showIcon={false} />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="rounded-xl border border-border bg-card p-2.5">
                    <p className="text-secondary">Repetitions</p>
                    <p className="font-bold text-main">
                      {s.completedReps} / {s.prescribedReps}
                    </p>
                  </div>
                  <div className="rounded-xl border border-border bg-card p-2.5">
                    <p className="text-secondary">Joint Angle</p>
                    <p className="font-bold text-main">{s.measuredJointAngle}</p>
                  </div>
                </div>

                <p className="text-secondary">
                  <strong className="text-main">ROM:</strong> {s.romObservation}
                </p>
                <p className="text-secondary">
                  <strong className="text-main">Deviations:</strong>{' '}
                  {(s.deviations || []).join('; ')}
                </p>
                <p className="text-secondary">
                  <strong className="text-main">Clinician Notes:</strong>{' '}
                  {s.therapistComments || 'None recorded'}
                </p>
              </div>
            ))}
          </div>
        )}
      </Modal>
    </div>
  );
}
