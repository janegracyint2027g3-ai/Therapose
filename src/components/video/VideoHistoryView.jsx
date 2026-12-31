import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  Filter,
  CalendarDays,
  Eye,
  Plus,
  RotateCcw,
  User,
  Dumbbell,
} from 'lucide-react';
import { PageHeader, DemoBanner } from '@/components/common/StatCard';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/common/StatusBadge';
import { EmptyState } from '@/components/common/Modal';
import { VideoThumbnail } from '@/components/video/VideoThumbnail';
import { useVideos } from '@/contexts/VideoContext';
import { useAuth } from '@/contexts/AuthContext';
import { usePatient } from '@/contexts/PatientContext';
import { formatDuration } from '@/services/videoAnalysisService';

export function VideoHistoryView({ role = 'admin' }) {
  const { videos } = useVideos();
  const { user } = useAuth();
  const { selectedPatient } = usePatient();

  const [search, setSearch] = useState('');
  const [patientFilter, setPatientFilter] = useState(
    role === 'admin' && selectedPatient ? selectedPatient.name : 'All'
  );
  const [exerciseFilter, setExerciseFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [dateFilter, setDateFilter] = useState('');

  useEffect(() => {
    if (role === 'admin' && selectedPatient?.name) {
      setPatientFilter(selectedPatient.name);
    }
  }, [role, selectedPatient?.id, selectedPatient?.name]);

  const scopedVideos = useMemo(() => {
    if (role === 'patient') {
      const patientId = user?.id || 'PT-2041';
      return videos.filter((v) => v.patientId === patientId || v.submittedByRole === 'patient' && v.patientName === user?.name);
    }
    return videos;
  }, [videos, role, user]);

  const patientOptions = useMemo(() => {
    const names = new Set(scopedVideos.map((v) => v.patientName));
    if (role === 'admin' && selectedPatient?.name) {
      names.add(selectedPatient.name);
    }
    return ['All', ...Array.from(names)];
  }, [scopedVideos, role, selectedPatient?.name]);

  const exerciseOptions = useMemo(
    () => ['All', ...Array.from(new Set(scopedVideos.map((v) => v.exerciseName)))],
    [scopedVideos]
  );

  const filtered = useMemo(() => {
    return scopedVideos.filter((v) => {
      const q = search.toLowerCase().trim();
      const matchSearch =
        !q ||
        v.exerciseName.toLowerCase().includes(q) ||
        v.patientName.toLowerCase().includes(q) ||
        v.fileName.toLowerCase().includes(q) ||
        v.id.toLowerCase().includes(q);
      const matchPatient = patientFilter === 'All' || v.patientName === patientFilter;
      const matchExercise = exerciseFilter === 'All' || v.exerciseName === exerciseFilter;
      const matchStatus = statusFilter === 'All' || v.processingStatus === statusFilter;
      const matchDate = !dateFilter || v.submittedAt.slice(0, 10) === dateFilter;
      return matchSearch && matchPatient && matchExercise && matchStatus && matchDate;
    });
  }, [scopedVideos, search, patientFilter, exerciseFilter, statusFilter, dateFilter]);

  const clearFilters = () => {
    setSearch('');
    setPatientFilter('All');
    setExerciseFilter('All');
    setStatusFilter('All');
    setDateFilter('');
  };

  const resultsBasePath = role === 'admin' ? '/admin/video-results' : '/patient/video-results';
  const uploadPath = role === 'admin' ? '/admin/video-analysis' : '/patient/ai-assistant';

  const statusCounts = useMemo(() => {
    return {
      all: scopedVideos.length,
      completed: scopedVideos.filter((v) => v.processingStatus === 'completed').length,
      processing: scopedVideos.filter((v) => v.processingStatus === 'processing').length,
      ready: scopedVideos.filter((v) => v.processingStatus === 'ready').length,
      uploaded: scopedVideos.filter((v) => v.processingStatus === 'uploaded').length,
      failed: scopedVideos.filter((v) => v.processingStatus === 'failed').length,
    };
  }, [scopedVideos]);

  return (
    <div className="space-y-6">
      <DemoBanner message="Video assessment history combines pre-loaded demo entries with videos you record or upload during this session. No real AI backend is connected." />

      <PageHeader
        title="Video Assessment History"
        description={
          role === 'admin'
            ? 'Review patient video submissions, monitor processing status, and open posture analysis results.'
            : 'Browse all of your recorded and uploaded exercise videos and review their assessment status.'
        }
        actions={
          <Link to={uploadPath}>
            <Button size="lg">
              <Plus className="h-5 w-5" aria-hidden="true" />
              <span>{role === 'admin' ? 'New Video Analysis' : 'Record / Upload Video'}</span>
            </Button>
          </Link>
        }
      />

      {/* Quick processing-state summary pills */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'All', label: `All (${statusCounts.all})` },
          { id: 'completed', label: `Completed (${statusCounts.completed})` },
          { id: 'processing', label: `Processing (${statusCounts.processing})` },
          { id: 'ready', label: `Ready (${statusCounts.ready})` },
          { id: 'uploaded', label: `Uploaded (${statusCounts.uploaded})` },
          { id: 'failed', label: `Failed (${statusCounts.failed})` },
        ].map((chip) => (
          <button
            key={chip.id}
            type="button"
            onClick={() => setStatusFilter(chip.id)}
            className={`h-10 rounded-full border px-4 text-xs font-semibold transition-colors ${
              statusFilter === chip.id
                ? 'border-primary bg-primary text-primary-foreground shadow-sm'
                : 'border-border bg-card text-secondary hover:bg-muted hover:text-main'
            }`}
          >
            {chip.label}
          </button>
        ))}
      </div>

      {/* Filters card */}
      <Card className="p-4">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-12">
          <div className="relative xl:col-span-4">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-secondary"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search exercise, patient, or ID…"
              aria-label="Search video history"
              className="h-11 w-full rounded-xl border border-border bg-app pl-10 pr-4 text-sm text-main placeholder:text-secondary/70 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
          </div>

          {role === 'admin' && (
            <div className="xl:col-span-2">
              <label htmlFor="vh-patient" className="sr-only">
                Filter by patient
              </label>
              <select
                id="vh-patient"
                value={patientFilter}
                onChange={(e) => setPatientFilter(e.target.value)}
                className="h-11 w-full rounded-xl border border-border bg-app px-3 text-sm text-main"
              >
                {patientOptions.map((name) => (
                  <option key={name} value={name}>
                    {name === 'All' ? 'All Patients' : name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className={role === 'admin' ? 'xl:col-span-2' : 'xl:col-span-3'}>
            <label htmlFor="vh-exercise" className="sr-only">
              Filter by exercise
            </label>
            <select
              id="vh-exercise"
              value={exerciseFilter}
              onChange={(e) => setExerciseFilter(e.target.value)}
              className="h-11 w-full rounded-xl border border-border bg-app px-3 text-sm text-main"
            >
              {exerciseOptions.map((name) => (
                <option key={name} value={name}>
                  {name === 'All' ? 'All Exercises' : name}
                </option>
              ))}
            </select>
          </div>

          <div className={role === 'admin' ? 'xl:col-span-2' : 'xl:col-span-3'}>
            <label htmlFor="vh-date" className="sr-only">
              Filter by submission date
            </label>
            <div className="relative">
              <CalendarDays
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-secondary"
                aria-hidden="true"
              />
              <input
                id="vh-date"
                type="date"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="h-11 w-full rounded-xl border border-border bg-app pl-9 pr-3 text-sm text-main"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 xl:col-span-2">
            <Button variant="outline" className="w-full" onClick={clearFilters}>
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Reset</span>
            </Button>
          </div>
        </div>
      </Card>

      {/* Results count */}
      <div className="flex items-center justify-between text-xs font-semibold text-secondary">
        <span className="inline-flex items-center gap-1.5">
          <Filter className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
          Showing {filtered.length} of {scopedVideos.length} video submission(s)
        </span>
      </div>

      {/* Video grid */}
      {filtered.length === 0 ? (
        <EmptyState
          title="No videos match your filters"
          description="Try resetting your filters or record/upload a new exercise video."
          action={
            <div className="flex flex-wrap justify-center gap-2">
              <Button variant="outline" onClick={clearFilters}>
                Clear Filters
              </Button>
              <Link to={uploadPath}>
                <Button>Add New Video</Button>
              </Link>
            </div>
          }
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((video) => {
            const submittedLabel = new Date(video.submittedAt).toLocaleDateString('en-IN', {
              day: '2-digit',
              month: 'short',
              year: 'numeric',
            });

            return (
              <Card key={video.id} className="flex flex-col overflow-hidden p-4 hover:shadow-card-hover">
                <VideoThumbnail video={video} className="h-44" />

                <div className="mt-4 flex flex-1 flex-col gap-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-primary">{video.id}</span>
                    <StatusBadge status={video.processingStatus} />
                  </div>

                  <div>
                    <h3 className="flex items-center gap-1.5 font-display text-base font-bold text-main">
                      <Dumbbell className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                      <span className="truncate">{video.exerciseName}</span>
                    </h3>
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-secondary">
                      <User className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>
                        {video.patientName} • {video.bodyArea}
                      </span>
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-app px-3 py-2 text-xs font-medium text-secondary">
                    <span>{submittedLabel}</span>
                    <span>Duration: <strong className="text-main">{formatDuration(video.duration)}</strong></span>
                  </div>

                  {/* Analysis posture status */}
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-secondary">Posture Status:</span>
                    {video.postureStatus ? (
                      <StatusBadge status={video.postureStatus} />
                    ) : (
                      <span className="text-secondary">
                        {video.processingStatus === 'failed' ? 'Unavailable' : 'Pending analysis'}
                      </span>
                    )}
                  </div>

                  <Link to={`${resultsBasePath}/${video.id}`} className="mt-auto pt-1">
                    <Button
                      variant={video.processingStatus === 'completed' ? 'default' : 'outline'}
                      className="w-full"
                    >
                      <Eye className="h-4 w-4" aria-hidden="true" />
                      <span>
                        {video.processingStatus === 'completed' ? 'View Results' : 'View Details'}
                      </span>
                    </Button>
                  </Link>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
