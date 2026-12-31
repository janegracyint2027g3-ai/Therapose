import React, { useState } from 'react';
import { CalendarDays, Clock, Video, Building2, CheckCircle2, Plus, UserCheck } from 'lucide-react';
import { PageHeader, DemoBanner } from '@/components/common/StatCard';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Modal, EmptyState } from '@/components/common/Modal';
import { DEMO_APPOINTMENTS } from '@/services/demoData';
import { usePatient } from '@/contexts/PatientContext';

export function AppointmentsPage({ role = 'admin' }) {
  const { selectedPatient } = usePatient();
  const [appointments, setAppointments] = useState(DEMO_APPOINTMENTS);
  const [selectedDate, setSelectedDate] = useState('All');
  const [scope, setScope] = useState('selected'); // 'selected' | 'all'
  const [open, setOpen] = useState(false);
  const [newType, setNewType] = useState('Video Tele-Rehab Check-in');
  const [newDate, setNewDate] = useState('04 Jan 2027');
  const [newTime, setNewTime] = useState('10:00 AM');

  const dates = ['All', ...Array.from(new Set(appointments.map((a) => a.date)))];
  const visible = appointments.filter((a) => {
    const matchRole =
      role === 'admin'
        ? scope === 'all' || !selectedPatient || a.patientId === selectedPatient.id
        : a.patientId === 'PT-2041';
    const matchDate = selectedDate === 'All' || a.date === selectedDate;
    return matchRole && matchDate;
  });

  const handleBook = (e) => {
    e.preventDefault();
    setAppointments((prev) => [
      {
        id: `APT-50${prev.length + 1}`,
        patientName:
          role === 'admin' ? selectedPatient?.name || 'Ananya Deshmukh' : 'Ramesh Krishnan',
        patientId: role === 'admin' ? selectedPatient?.id || 'PT-2042' : 'PT-2041',
        therapist: 'Dr. Meera Subramanian',
        date: newDate,
        time: newTime,
        type: newType,
        status: 'upcoming',
        notes: 'Demo appointment added locally.',
      },
      ...prev,
    ]);
    setOpen(false);
  };

  return (
    <div className="space-y-6">
      <DemoBanner />
      <PageHeader
        title="Appointments"
        description={
          role === 'admin' && selectedPatient
            ? `Active patient: ${selectedPatient.name} (${selectedPatient.id}) — schedule clinic visits and tele-rehabilitation sessions.`
            : role === 'admin'
            ? 'Review upcoming clinic visits and tele-rehabilitation video sessions.'
            : 'Check your upcoming physiotherapy sessions or request a new demo slot.'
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
          <div className="flex flex-wrap items-center gap-2">
            {role === 'admin' && (
              <>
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
                  All Patients
                </button>
              </>
            )}
            <Button onClick={() => setOpen(true)}>
              <Plus className="h-4 w-4" />
              <span>{role === 'admin' ? 'Schedule Session' : 'Request Appointment'}</span>
            </Button>
          </div>
        }
      />

      {/* Calendar date chips */}
      <Card className="p-4">
        <div className="flex flex-wrap items-center gap-2">
          <CalendarDays className="mr-1 h-5 w-5 text-primary" />
          {dates.map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setSelectedDate(d)}
              className={`h-9 rounded-full border px-4 text-xs font-semibold transition-colors ${
                selectedDate === d
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-border bg-card text-secondary hover:bg-muted hover:text-main'
              }`}
            >
              {d}
            </button>
          ))}
        </div>
      </Card>

      {visible.length === 0 ? (
        <EmptyState
          title="No appointments scheduled"
          description={
            role === 'admin' && selectedPatient
              ? `No appointments found for ${selectedPatient.name}. Click "Schedule Session" to add one or switch to "All Patients".`
              : 'No appointments match the selected date.'
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {visible.map((apt) => (
          <Card key={apt.id} className="hover:shadow-card-hover">
            <CardHeader>
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/12 text-primary">
                    {apt.type.toLowerCase().includes('video') ? (
                      <Video className="h-5 w-5" />
                    ) : (
                      <Building2 className="h-5 w-5" />
                    )}
                  </div>
                  <div>
                    <CardTitle>{apt.type}</CardTitle>
                    <CardDescription>
                      {role === 'admin' ? apt.patientName : apt.therapist}
                    </CardDescription>
                  </div>
                </div>
                <StatusBadge status={apt.status} />
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex flex-wrap items-center gap-4 rounded-xl bg-app p-3 text-sm font-semibold text-main">
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays className="h-4 w-4 text-primary" /> {apt.date}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-ai" /> {apt.time}
                </span>
              </div>
              <p className="text-sm text-secondary">{apt.notes}</p>
            </CardContent>
          </Card>
        ))}
        </div>
      )}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Schedule Demo Appointment"
        description="Adds a sample appointment to your local browser view."
      >
        <form onSubmit={handleBook} className="space-y-4">
          <div>
            <label htmlFor="apt-type" className="mb-1.5 block text-sm font-semibold text-main">
              Session Type
            </label>
            <select
              id="apt-type"
              value={newType}
              onChange={(e) => setNewType(e.target.value)}
              className="h-11 w-full rounded-xl border border-border bg-app px-3 text-sm text-main"
            >
              <option>Video Tele-Rehab Check-in</option>
              <option>In-Clinic Posture Review</option>
              <option>Mobility Progress Assessment</option>
            </select>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="apt-date" className="mb-1.5 block text-sm font-semibold text-main">
                Date
              </label>
              <input
                id="apt-date"
                value={newDate}
                onChange={(e) => setNewDate(e.target.value)}
                className="h-11 w-full rounded-xl border border-border bg-app px-3 text-sm text-main"
              />
            </div>
            <div>
              <label htmlFor="apt-time" className="mb-1.5 block text-sm font-semibold text-main">
                Time
              </label>
              <input
                id="apt-time"
                value={newTime}
                onChange={(e) => setNewTime(e.target.value)}
                className="h-11 w-full rounded-xl border border-border bg-app px-3 text-sm text-main"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">
              <CheckCircle2 className="h-4 w-4" />
              <span>Confirm Demo Slot</span>
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
