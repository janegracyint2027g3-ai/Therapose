import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  CalendarDays,
  Repeat,
  Layers,
  Stethoscope,
  Search,
  Sparkles,
  ChevronDown,
  ChevronUp,
  History,
  Video,
  MessageSquareHeart,
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Modal, EmptyState } from '@/components/common/Modal';
import { AssignedVideoPlayer } from '@/components/video/AssignedVideoPlayer';
import { useAuth } from '@/contexts/AuthContext';
import { useExerciseAssignments } from '@/contexts/ExerciseAssignmentContext';
import { cn } from '@/lib/utils';

function formatDate(iso) {
  if (!iso) return '—';
  try {
    return new Date(iso).toLocaleDateString(undefined, {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return iso;
  }
}

function formatDateTime(iso) {
  if (!iso) return '—';
  try {
    return new Date(iso).toLocaleString(undefined, {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

export function MyAssignedExercisesPage() {
  const { user } = useAuth();
  const {
    getAssignmentsForPatient,
    getCompletionsForAssignment,
    markAssignmentViewed,
    markAssignmentCompleted,
  } = useExerciseAssignments();

  const [statusFilter, setStatusFilter] = useState('all'); // all | pending | completed
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [expandedHistoryId, setExpandedHistoryId] = useState(null);
  const [completingTarget, setCompletingTarget] = useState(null);
  const [feedbackNote, setFeedbackNote] = useState('');
  const [completionBanner, setCompletionBanner] = useState(null);

  // Strictly scoped to the logged-in patient's own account ID
  const myAssignments = useMemo(
    () =>
      getAssignmentsForPatient(user?.id, {
        requesterRole: user?.role || 'patient',
        requesterId: user?.id,
      }),
    [getAssignmentsForPatient, user]
  );

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(myAssignments.map((a) => a.exerciseCategory)))],
    [myAssignments]
  );

  const filteredAssignments = useMemo(() => {
    const q = search.trim().toLowerCase();
    return myAssignments.filter((item) => {
      if (statusFilter === 'pending' && item.status === 'completed') return false;
      if (statusFilter === 'completed' && item.status !== 'completed') return false;
      if (categoryFilter !== 'All' && item.exerciseCategory !== categoryFilter) return false;
      if (
        q &&
        !item.exerciseName.toLowerCase().includes(q) &&
        !item.exerciseCategory.toLowerCase().includes(q) &&
        !item.instructions.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [myAssignments, statusFilter, categoryFilter, search]);

  const completedCount = myAssignments.filter((a) => a.status === 'completed').length;
  const pendingCount = myAssignments.length - completedCount;

  const handleOpenCompleteModal = (assignment) => {
    setCompletingTarget(assignment);
    setFeedbackNote('');
  };

  const handleConfirmComplete = (e) => {
    e.preventDefault();
    if (!completingTarget || !user?.id) return;
    markAssignmentCompleted(completingTarget.id, user.id, feedbackNote);
    setCompletionBanner(
      `Great job! "${completingTarget.exerciseName}" has been marked as completed and shared with ${completingTarget.therapistName}.`
    );
    setCompletingTarget(null);
    setFeedbackNote('');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-main sm:text-3xl">
            My Assigned Exercises
          </h1>
          <p className="mt-1 text-sm text-secondary">
            Personalized exercise videos shared by your physiotherapist exclusively for{' '}
            <strong className="text-main">
              {user?.name} ({user?.id})
            </strong>
            .
          </p>
        </div>

        <div className="flex flex-wrap gap-2 text-xs font-bold">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3.5 py-1.5 text-main">
            <Video className="h-3.5 w-3.5 text-primary" />
            {myAssignments.length} Total
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-adjust/30 bg-adjust/10 px-3.5 py-1.5 text-adjust">
            {pendingCount} To Do
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-correct/30 bg-correct/10 px-3.5 py-1.5 text-correct">
            <CheckCircle2 className="h-3.5 w-3.5" />
            {completedCount} Completed
          </span>
        </div>
      </div>

      {/* Completion confirmation banner */}
      {completionBanner && (
        <div
          role="status"
          className="flex items-start justify-between gap-3 rounded-2xl border border-correct/35 bg-correct/10 p-4 text-sm"
        >
          <div className="flex items-start gap-2.5">
            <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-correct" />
            <p className="font-semibold text-main">{completionBanner}</p>
          </div>
          <button
            type="button"
            onClick={() => setCompletionBanner(null)}
            className="text-xs font-semibold text-secondary hover:text-main"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Filter & Search Bar */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-wrap gap-2">
              {[
                { id: 'all', label: `All (${myAssignments.length})` },
                { id: 'pending', label: `To Do (${pendingCount})` },
                { id: 'completed', label: `Completed (${completedCount})` },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusFilter(tab.id)}
                  className={cn(
                    'rounded-xl px-3.5 py-2 text-xs font-bold transition-colors',
                    statusFilter === tab.id
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-app text-secondary hover:bg-muted hover:text-main'
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              {categories.length > 2 && (
                <select
                  aria-label="Filter by exercise category"
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="h-10 rounded-xl border border-border bg-app px-3 text-xs font-semibold text-main focus:border-primary focus:outline-none"
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat === 'All' ? 'All Categories' : cat}
                    </option>
                  ))}
                </select>
              )}

              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-secondary" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search assigned exercises…"
                  className="h-10 w-full rounded-xl border border-border bg-app pl-9 pr-3 text-xs text-main placeholder:text-secondary/70 focus:border-primary focus:outline-none sm:w-56"
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Assigned Exercise Video Cards */}
      {filteredAssignments.length === 0 ? (
        <EmptyState
          title={
            myAssignments.length === 0
              ? 'No exercise videos assigned yet'
              : 'No matching exercises found'
          }
          description={
            myAssignments.length === 0
              ? 'When your physiotherapist assigns a personalized exercise video to your account, it will appear right here automatically.'
              : 'Try clearing your search or switching the status filter to view all assigned exercises.'
          }
          action={
            myAssignments.length > 0 ? (
              <Button
                variant="outline"
                onClick={() => {
                  setStatusFilter('all');
                  setCategoryFilter('All');
                  setSearch('');
                }}
              >
                Show All Exercises
              </Button>
            ) : null
          }
        />
      ) : (
        <div className="grid gap-6 xl:grid-cols-2">
          {filteredAssignments.map((item) => {
            const history = getCompletionsForAssignment(item.id);
            const isExpanded = expandedHistoryId === item.id;
            const isCompleted = item.status === 'completed';

            return (
              <Card key={item.id} className="flex flex-col overflow-hidden">
                <CardContent className="flex flex-1 flex-col gap-4 p-5">
                  {/* Top Title & Status */}
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-display text-lg font-extrabold text-main">
                          {item.exerciseName}
                        </h2>
                        <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-bold text-primary">
                          {item.exerciseCategory}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-secondary">
                        <span className="inline-flex items-center gap-1 font-semibold text-main">
                          <Stethoscope className="h-3.5 w-3.5 text-primary" />
                          {item.therapistName}
                        </span>
                        <span>Assigned {formatDate(item.assignedAt)}</span>
                      </div>
                    </div>

                    <StatusBadge
                      status={isCompleted ? 'correct' : item.status === 'viewed' ? 'ai' : 'adjust'}
                      label={
                        isCompleted
                          ? `Completed (${history.length}x)`
                          : item.status === 'viewed'
                            ? 'In Progress'
                            : 'New'
                      }
                    />
                  </div>

                  {/* Video Player */}
                  <AssignedVideoPlayer
                    assignment={item}
                    compact
                    onPlayTracked={() => {
                      if (user?.id) {
                        markAssignmentViewed(item.id, user.id);
                      }
                    }}
                  />

                  {/* Prescription Grid */}
                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                    <div className="rounded-xl border border-border bg-app/70 p-2.5">
                      <p className="flex items-center gap-1 text-[11px] font-semibold text-secondary">
                        <Repeat className="h-3 w-3 text-primary" />
                        Reps
                      </p>
                      <p className="mt-0.5 text-sm font-bold text-main">{item.repetitions}</p>
                    </div>
                    <div className="rounded-xl border border-border bg-app/70 p-2.5">
                      <p className="flex items-center gap-1 text-[11px] font-semibold text-secondary">
                        <Layers className="h-3 w-3 text-primary" />
                        Sets
                      </p>
                      <p className="mt-0.5 text-sm font-bold text-main">{item.sets}</p>
                    </div>
                    <div className="rounded-xl border border-border bg-app/70 p-2.5">
                      <p className="flex items-center gap-1 text-[11px] font-semibold text-secondary">
                        <Clock className="h-3 w-3 text-ai" />
                        Duration
                      </p>
                      <p className="mt-0.5 text-sm font-bold text-main">{item.duration}</p>
                    </div>
                    <div className="rounded-xl border border-border bg-app/70 p-2.5">
                      <p className="flex items-center gap-1 text-[11px] font-semibold text-secondary">
                        <CalendarDays className="h-3 w-3 text-correct" />
                        Frequency
                      </p>
                      <p className="mt-0.5 text-sm font-bold text-main">{item.frequency}</p>
                    </div>
                  </div>

                  {/* Instructions */}
                  <div className="space-y-1.5 rounded-xl border border-border bg-app/50 p-3.5">
                    <p className="text-xs font-bold uppercase tracking-wider text-secondary">
                      Exercise Instructions
                    </p>
                    <p className="text-sm leading-relaxed text-main">{item.instructions}</p>
                  </div>

                  {/* Therapist Notes */}
                  {item.therapistNotes && (
                    <div className="flex items-start gap-2.5 rounded-xl border border-primary/25 bg-primary/5 p-3.5 text-xs text-main">
                      <MessageSquareHeart className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                      <div>
                        <p className="font-bold text-primary">Therapist Notes</p>
                        <p className="mt-0.5 leading-relaxed">{item.therapistNotes}</p>
                      </div>
                    </div>
                  )}

                  {/* Footer actions: Mark Completed + Completion History */}
                  <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3.5">
                    <button
                      type="button"
                      onClick={() => setExpandedHistoryId(isExpanded ? null : item.id)}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-secondary hover:text-primary"
                    >
                      <History className="h-3.5 w-3.5" />
                      <span>
                        Completed {history.length} {history.length === 1 ? 'time' : 'times'}
                      </span>
                      {isExpanded ? (
                        <ChevronUp className="h-3.5 w-3.5" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5" />
                      )}
                    </button>

                    <Button
                      size="default"
                      variant={isCompleted ? 'outline' : 'default'}
                      onClick={() => handleOpenCompleteModal(item)}
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      <span>{isCompleted ? 'Log Another Completion' : 'Mark as Completed'}</span>
                    </Button>
                  </div>

                  {isExpanded && (
                    <div className="space-y-1.5 rounded-xl border border-border bg-app/60 p-3 text-xs">
                      {history.length === 0 ? (
                        <p className="text-secondary">
                          Not completed yet. Watch the video above and click &ldquo;Mark as Completed&rdquo; when finished.
                        </p>
                      ) : (
                        history.map((rec) => (
                          <div
                            key={rec.id}
                            className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 pb-1.5 last:border-b-0 last:pb-0"
                          >
                            <span className="font-semibold text-main">
                              {formatDateTime(rec.completedAt)}
                            </span>
                            {rec.patientFeedback && (
                              <span className="italic text-secondary">
                                &ldquo;{rec.patientFeedback}&rdquo;
                              </span>
                            )}
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Mark as Completed Modal */}
      <Modal
        open={Boolean(completingTarget)}
        onClose={() => setCompletingTarget(null)}
        title="Mark Exercise as Completed"
        description={
          completingTarget
            ? `Log your completed session for ${completingTarget.exerciseName}.`
            : ''
        }
      >
        {completingTarget && (
          <form onSubmit={handleConfirmComplete} className="space-y-4">
            <div className="rounded-xl border border-border bg-app/70 p-3.5 text-xs text-secondary">
              Prescribed:{' '}
              <strong className="text-main">
                {completingTarget.repetitions} • {completingTarget.sets} •{' '}
                {completingTarget.duration}
              </strong>
            </div>

            <div>
              <label
                htmlFor="patient-completion-note"
                className="mb-1.5 block text-sm font-semibold text-main"
              >
                How did it feel? (Optional note for {completingTarget.therapistName})
              </label>
              <textarea
                id="patient-completion-note"
                rows={3}
                value={feedbackNote}
                onChange={(e) => setFeedbackNote(e.target.value)}
                placeholder="e.g., Comfortable range of motion, mild stiffness on first set…"
                className="w-full rounded-xl border border-border bg-app p-3 text-sm text-main placeholder:text-secondary/70 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
              />
            </div>

            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setCompletingTarget(null)}
              >
                Cancel
              </Button>
              <Button type="submit">
                <CheckCircle2 className="h-4 w-4" />
                <span>Confirm Completed</span>
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
