import React, { useMemo, useState } from 'react';
import {
  FileBarChart2,
  Download,
  Printer,
  CheckCircle2,
  UserCheck,
  FileJson,
} from 'lucide-react';
import { PageHeader, DemoBanner } from '@/components/common/StatCard';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/common/StatusBadge';
import { EmptyState } from '@/components/common/Modal';
import {
  PatientWeeklyActivityChart,
  RomProgressChart,
  RepetitionPerformanceChart,
} from '@/components/dashboard/Charts';
import { DEMO_REPORTS, WEEKLY_ACTIVITY_PATIENT } from '@/services/demoData';
import { usePatient, getPatientAffectedBodyPart } from '@/contexts/PatientContext';
import { useClinicalData } from '@/contexts/ClinicalDataContext';

function mapReviewKey(status) {
  if (status === 'Needs Review') return 'needs_review';
  if (status === 'Reviewed') return 'reviewed';
  return 'monitoring';
}

export function ReportsPage({ role = 'admin' }) {
  const { selectedPatient } = usePatient();
  const { sessions } = useClinicalData();
  const [downloadedId, setDownloadedId] = useState(null);

  const patientSessions = useMemo(() => {
    if (!selectedPatient) return sessions;
    return sessions.filter((s) => s.patientId === selectedPatient.id);
  }, [sessions, selectedPatient]);

  const romChartData = useMemo(
    () =>
      [...patientSessions].reverse().map((s) => ({
        label: s.date.slice(5),
        measuredRom: s.measuredRomDeg || 0,
        prescribedRom: s.prescribedRomDeg || 0,
      })),
    [patientSessions]
  );

  const repChartData = useMemo(
    () =>
      [...patientSessions].reverse().map((s) => ({
        label: s.date.slice(5),
        prescribedReps: s.prescribedReps || 0,
        completedReps: s.completedReps || 0,
      })),
    [patientSessions]
  );

  const handlePrintPdf = () => {
    window.print();
  };

  const handleExportClinicalReport = () => {
    if (!selectedPatient) return;
    const lines = [
      'THERAPOSE — Clinical Rehabilitation Progress Report',
      '====================================================',
      `Patient: ${selectedPatient.name} (${selectedPatient.id})`,
      `Diagnosis: ${selectedPatient.condition}`,
      `Affected Body Part: ${getPatientAffectedBodyPart(selectedPatient)}`,
      `Rehabilitation Stage: ${selectedPatient.stage}`,
      `Assigned Physiotherapist: ${selectedPatient.therapist}`,
      `Generated: ${new Date().toLocaleString()}`,
      '',
      'Session-Wise Measurements & Observations:',
      ...patientSessions.map(
        (s) =>
          `- [${s.date} ${s.time}] ${s.exerciseName} | Angle: ${s.measuredJointAngle} | ROM: ${s.romObservation} | Reps: ${s.completedReps}/${s.prescribedReps} | Deviations: ${(s.deviations || []).join(', ')} | Status: ${s.reviewStatus} | Notes: ${s.therapistComments || 'None'}`
      ),
      '',
      'Note: Report summarizes recorded session measurements and clinician observations only. No automated medical diagnosis or recovery date prediction is generated.',
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${selectedPatient.id}-progress-report.txt`;
    link.click();
    URL.revokeObjectURL(url);
    setDownloadedId('clinical-export');
    setTimeout(() => setDownloadedId(null), 2500);
  };

  const handleExportFhirBundle = () => {
    if (!selectedPatient) return;
    const fhirBundle = {
      resourceType: 'Bundle',
      id: `therapose-fhir-${selectedPatient.id.toLowerCase()}`,
      type: 'document',
      timestamp: new Date().toISOString(),
      meta: {
        profile: ['http://hl7.org/fhir/StructureDefinition/Bundle'],
        tag: [{ system: 'https://abdm.gov.in/fhir', code: 'ABDM-Rehab-Summary' }],
      },
      entry: [
        {
          resource: {
            resourceType: 'Patient',
            id: selectedPatient.id,
            name: [{ text: selectedPatient.name }],
            gender: (selectedPatient.gender || 'unknown').toLowerCase(),
            extension: [
              { url: 'https://therapose.org/fhir/rehab-stage', valueString: selectedPatient.stage },
              {
                url: 'https://therapose.org/fhir/affected-body-part',
                valueString: getPatientAffectedBodyPart(selectedPatient),
              },
            ],
          },
        },
        ...patientSessions.map((s) => ({
          resource: {
            resourceType: 'Observation',
            id: s.id,
            status: s.reviewStatus === 'Reviewed' ? 'final' : 'preliminary',
            category: [
              {
                coding: [
                  {
                    system: 'http://terminology.hl7.org/CodeSystem/observation-category',
                    code: 'therapy',
                    display: 'Physiotherapy Session Measurement',
                  },
                ],
              },
            ],
            code: {
              text: `${s.exerciseName} — Joint Range of Motion & Repetitions`,
            },
            subject: { reference: `Patient/${selectedPatient.id}` },
            effectiveDateTime: s.date,
            valueQuantity: {
              value: s.measuredRomDeg || 0,
              unit: 'deg',
              system: 'http://unitsofmeasure.org',
              code: 'deg',
            },
            component: [
              {
                code: { text: 'Completed Repetitions' },
                valueQuantity: { value: s.completedReps, unit: 'reps' },
              },
              {
                code: { text: 'Prescribed Repetitions' },
                valueQuantity: { value: s.prescribedReps, unit: 'reps' },
              },
            ],
            note: [
              { text: s.romObservation },
              ...(s.therapistComments ? [{ text: s.therapistComments }] : []),
            ],
          },
        })),
      ],
    };

    const blob = new Blob([JSON.stringify(fhirBundle, null, 2)], {
      type: 'application/fhir+json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${selectedPatient.id}-hl7-fhir-r4.json`;
    link.click();
    URL.revokeObjectURL(url);
    setDownloadedId('fhir-export');
    setTimeout(() => setDownloadedId(null), 2500);
  };

  // Patient role retains clean personal reports view
  if (role !== 'admin') {
    const visibleReports = DEMO_REPORTS.filter((r) => r.patientName === 'Ramesh Krishnan');
    const handleDownload = (report) => {
      const content = `THERAPOSE Demo Report\n\nTitle: ${report.title}\nPatient: ${report.patientName}\nDate: ${report.date}\nCompletion Rate: ${report.completionRate}\n`;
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
          title="My Reports"
          description="Inspect your exercise completion history and download session summaries."
        />
        <Card>
          <CardHeader>
            <CardTitle>My Weekly Activity</CardTitle>
            <CardDescription>Recorded active minutes and posture trend</CardDescription>
          </CardHeader>
          <CardContent>
            <PatientWeeklyActivityChart data={WEEKLY_ACTIVITY_PATIENT} />
          </CardContent>
        </Card>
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
                    <p className="text-xs text-secondary">{rep.date}</p>
                  </div>
                </div>
                <StatusBadge status={rep.status} showIcon={false} />
              </div>
              <Button
                variant={downloadedId === rep.id ? 'correct' : 'outline'}
                className="mt-4 w-full"
                onClick={() => handleDownload(rep)}
              >
                {downloadedId === rep.id ? (
                  <>
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Downloaded</span>
                  </>
                ) : (
                  <>
                    <Download className="h-4 w-4" />
                    <span>Download Summary</span>
                  </>
                )}
              </Button>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  // Physiotherapist / Admin Progress Reports Module
  return (
    <div className="space-y-6">
      <PageHeader
        title="Progress Reports"
        description="Session-wise and longitudinal patient rehabilitation reports with ROM trends, repetition performance, and printable clinical summaries."
        badge={
          selectedPatient ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
              <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
              {selectedPatient.id} • {selectedPatient.name}
            </span>
          ) : null
        }
        actions={
          <div className="flex flex-wrap items-center gap-2 print:hidden">
            <Button variant="outline" onClick={handleExportFhirBundle}>
              {downloadedId === 'fhir-export' ? (
                <>
                  <CheckCircle2 className="h-4 w-4 text-correct" />
                  <span>FHIR R4 Exported</span>
                </>
              ) : (
                <>
                  <FileJson className="h-4 w-4" />
                  <span>Export HL7 FHIR R4</span>
                </>
              )}
            </Button>
            <Button variant="outline" onClick={handleExportClinicalReport}>
              {downloadedId === 'clinical-export' ? (
                <>
                  <CheckCircle2 className="h-4 w-4 text-correct" />
                  <span>Summary Exported</span>
                </>
              ) : (
                <>
                  <Download className="h-4 w-4" />
                  <span>Export Summary</span>
                </>
              )}
            </Button>
            <Button onClick={handlePrintPdf}>
              <Printer className="h-4 w-4" aria-hidden="true" />
              <span>Print / Save PDF</span>
            </Button>
          </div>
        }
      />

      {/* Patient Information Summary */}
      {selectedPatient && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle>Patient Clinical Summary</CardTitle>
            <CardDescription>
              Measurements reflect recorded sessions only; no unsupported recovery percentages or predicted recovery dates are shown.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3 text-xs sm:grid-cols-2 lg:grid-cols-5">
            <div className="rounded-xl border border-border bg-app/70 p-3">
              <p className="text-secondary">Patient ID</p>
              <p className="mt-0.5 font-bold text-primary">{selectedPatient.id}</p>
            </div>
            <div className="rounded-xl border border-border bg-app/70 p-3">
              <p className="text-secondary">Patient Name</p>
              <p className="mt-0.5 font-bold text-main">{selectedPatient.name}</p>
            </div>
            <div className="rounded-xl border border-border bg-app/70 p-3">
              <p className="text-secondary">Diagnosis</p>
              <p className="mt-0.5 font-bold text-main">{selectedPatient.condition}</p>
            </div>
            <div className="rounded-xl border border-border bg-app/70 p-3">
              <p className="text-secondary">Affected Body Part</p>
              <p className="mt-0.5 font-bold text-main">
                {getPatientAffectedBodyPart(selectedPatient)}
              </p>
            </div>
            <div className="rounded-xl border border-border bg-app/70 p-3">
              <p className="text-secondary">Rehabilitation Stage</p>
              <p className="mt-0.5 font-bold text-main">{selectedPatient.stage}</p>
            </div>
          </CardContent>
        </Card>
      )}

      {patientSessions.length === 0 ? (
        <EmptyState
          title={`No recorded sessions for ${selectedPatient?.name || 'this patient'}`}
          description="Complete an exercise session in Live Exercise Analysis to generate ROM trend charts and session comparison tables."
        />
      ) : (
        <>
          {/* Longitudinal Charts */}
          <div className="grid gap-6 xl:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>ROM Progress Trend</CardTitle>
                <CardDescription>
                  Measured joint ROM (°) compared against clinician-prescribed target values
                </CardDescription>
              </CardHeader>
              <CardContent>
                <RomProgressChart data={romChartData} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Repetition Performance</CardTitle>
                <CardDescription>
                  Completed repetitions vs. prescribed target repetitions per session
                </CardDescription>
              </CardHeader>
              <CardContent>
                <RepetitionPerformanceChart data={repChartData} />
              </CardContent>
            </Card>
          </div>

          {/* Session-Wise Comparison Table */}
          <Card>
            <CardHeader className="border-b border-border pb-4">
              <CardTitle>Session-Wise Comparison & Clinician Observations</CardTitle>
              <CardDescription>
                Detailed breakdown of joint angle measurements, movement deviations, feedback delivered, and physiotherapist notes.
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-4">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[900px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-border text-xs font-semibold uppercase tracking-wider text-secondary">
                      <th className="py-3 pr-3">Session Date</th>
                      <th className="px-3 py-3">Exercise</th>
                      <th className="px-3 py-3">Joint Angle & ROM</th>
                      <th className="px-3 py-3">Repetitions</th>
                      <th className="px-3 py-3">Movement Deviations</th>
                      <th className="px-3 py-3">Feedback Provided</th>
                      <th className="px-3 py-3">Physiotherapist Observations</th>
                      <th className="py-3 pl-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {patientSessions.map((s) => (
                      <tr key={s.id} className="align-top hover:bg-app/60">
                        <td className="whitespace-nowrap py-3.5 pr-3 text-xs">
                          <p className="font-bold text-main">{s.date}</p>
                          <p className="text-secondary">{s.time}</p>
                        </td>
                        <td className="px-3 py-3.5 text-xs font-bold text-main">
                          {s.exerciseName}
                        </td>
                        <td className="px-3 py-3.5 text-xs">
                          <p className="font-bold text-main">{s.measuredJointAngle}</p>
                          <p className="text-secondary">{s.romObservation}</p>
                        </td>
                        <td className="whitespace-nowrap px-3 py-3.5 text-xs font-bold text-main">
                          {s.completedReps} / {s.prescribedReps}
                        </td>
                        <td className="max-w-[180px] px-3 py-3.5 text-xs text-secondary">
                          {(s.deviations || []).join('; ')}
                        </td>
                        <td className="max-w-[180px] px-3 py-3.5 text-xs text-secondary">
                          {(s.feedbackProvided || []).join('; ')}
                        </td>
                        <td className="max-w-[200px] px-3 py-3.5 text-xs text-main">
                          {s.therapistComments || 'Pending clinician notes'}
                        </td>
                        <td className="py-3.5 pl-3">
                          <StatusBadge status={mapReviewKey(s.reviewStatus)} showIcon={false} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
