import React, { useEffect, useMemo, useState } from 'react';
import { ScanLine, RefreshCw, Ruler, History, UserCheck } from 'lucide-react';
import { PageHeader, DemoBanner } from '@/components/common/StatCard';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/common/StatusBadge';
import { SkeletonVisualizer } from '@/components/analysis/SkeletonVisualizer';
import { FeedbackPanel } from '@/components/common/FeedbackPanel';
import { usePatient, getPatientAffectedBodyPart } from '@/contexts/PatientContext';

const SCENARIOS = [
  {
    id: 'correct',
    label: 'Aligned Knee Extension',
    patient: 'Ramesh Krishnan (PT-2041)',
    joint: 'Right Knee',
    kneeAngle: 112,
    shoulderAngle: 88,
    spineTilt: 3,
    status: 'correct',
    feedback: [
      {
        status: 'correct',
        title: 'Optimal knee tracking',
        message: 'Simulated knee angle (112°) sits within the safe Week 6 target window (95°–118°).',
      },
      {
        status: 'ai',
        title: 'Balanced trunk alignment',
        message: 'Minimal spine tilt (3°). Continue maintaining steady breathing during holds.',
      },
    ],
  },
  {
    id: 'adjust',
    label: 'Mild Shoulder Compensation',
    patient: 'Lakshmi Narayanan (PT-2043)',
    joint: 'Right Shoulder',
    kneeAngle: 94,
    shoulderAngle: 102,
    spineTilt: 9,
    status: 'adjust',
    feedback: [
      {
        status: 'adjust',
        title: 'Upper shoulder shrug noticed',
        message: 'Encourage relaxing the right shoulder blade downward above 90° elevation.',
      },
      {
        status: 'ai',
        title: 'Suggested cue',
        message: 'Slow movement tempo by 2 seconds per repetition and reduce target height slightly.',
      },
    ],
  },
  {
    id: 'unsafe',
    label: 'Excessive Spine Rounding',
    patient: 'Karthik Venkataraman (PT-2044)',
    joint: 'Lumbar Spine',
    kneeAngle: 76,
    shoulderAngle: 74,
    spineTilt: 18,
    status: 'unsafe',
    feedback: [
      {
        status: 'unsafe',
        title: 'Unsafe lumbar flexion flagged',
        message: 'Simulated spine tilt reached 18°. Session paused automatically in demo workflow.',
      },
      {
        status: 'adjust',
        title: 'Recommended clinician action',
        message: 'Switch to supported supine core bracing and review form before resuming.',
      },
    ],
  },
];

export function AIAnalysisPage({ audience = 'admin' }) {
  const { selectedPatient } = usePatient();
  const [activeId, setActiveId] = useState(
    audience === 'admin' ? selectedPatient?.postureStatus || 'correct' : 'correct'
  );

  useEffect(() => {
    if (audience === 'admin' && selectedPatient?.postureStatus) {
      setActiveId(selectedPatient.postureStatus);
    }
  }, [audience, selectedPatient?.id, selectedPatient?.postureStatus]);

  const baseScenario = SCENARIOS.find((s) => s.id === activeId) || SCENARIOS[0];

  const scenario = useMemo(() => {
    if (audience !== 'admin' || !selectedPatient) return baseScenario;
    const primaryJoint = getPatientAffectedBodyPart(selectedPatient);
    const parsedAngle = parseInt(selectedPatient.assessments?.[0]?.angle || '', 10);
    const kneeAngle =
      primaryJoint.toLowerCase().includes('knee') && Number.isFinite(parsedAngle)
        ? parsedAngle
        : baseScenario.kneeAngle;
    const shoulderAngle =
      primaryJoint.toLowerCase().includes('shoulder') && Number.isFinite(parsedAngle)
        ? parsedAngle
        : baseScenario.shoulderAngle;

    return {
      ...baseScenario,
      patient: `${selectedPatient.name} (${selectedPatient.id})`,
      joint: primaryJoint,
      kneeAngle,
      shoulderAngle,
      feedback: [
        {
          status: baseScenario.status,
          title: `${selectedPatient.condition} — ${baseScenario.label}`,
          message:
            selectedPatient.assessments?.[0]?.summary ||
            baseScenario.feedback[0].message,
        },
        baseScenario.feedback[1],
      ],
    };
  }, [audience, selectedPatient, baseScenario]);

  const cycleScenario = () => {
    const idx = SCENARIOS.findIndex((s) => s.id === activeId);
    setActiveId(SCENARIOS[(idx + 1) % SCENARIOS.length].id);
  };

  return (
    <div className="space-y-6">
      <DemoBanner message="Posture skeleton overlay and joint measurements are simulated UI placeholders for future MediaPipe / PyTorch computer-vision integration." />

      <PageHeader
        title={audience === 'admin' ? 'AI Posture Analysis' : 'My Posture Analysis'}
        description={
          audience === 'admin' && selectedPatient
            ? `Active patient: ${selectedPatient.name} (${selectedPatient.id}) — ${selectedPatient.condition} (${selectedPatient.stage}).`
            : 'Visualize simulated joint alignment, angle measurements, and colour-coded posture safety feedback.'
        }
        badge={
          audience === 'admin' && selectedPatient ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
              <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
              {selectedPatient.id} • {selectedPatient.name}
            </span>
          ) : null
        }
        actions={
          <Button variant="ai" onClick={cycleScenario}>
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            <span>Switch Demo Posture State</span>
          </Button>
        }
      />

      {/* Scenario switcher */}
      <div className="flex flex-wrap gap-2.5">
        {SCENARIOS.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => setActiveId(s.id)}
            className={`inline-flex h-11 items-center gap-2 rounded-xl border px-4 text-sm font-semibold transition-colors ${
              activeId === s.id
                ? 'border-primary bg-primary text-primary-foreground shadow-sm'
                : 'border-border bg-card text-main hover:bg-muted'
            }`}
          >
            <ScanLine className="h-4 w-4" aria-hidden="true" />
            <span>{s.label}</span>
          </button>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-12">
        <Card className="xl:col-span-7">
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <CardTitle>{scenario.patient}</CardTitle>
                <CardDescription>Tracked joint focus: {scenario.joint}</CardDescription>
              </div>
              <StatusBadge status={scenario.status} />
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <SkeletonVisualizer
              status={scenario.status}
              activeJoint={scenario.joint}
              kneeAngle={scenario.kneeAngle}
              shoulderAngle={scenario.shoulderAngle}
              spineTilt={scenario.spineTilt}
              heightClass="h-96"
            />
          </CardContent>
        </Card>

        <div className="space-y-6 xl:col-span-5">
          {/* Joint angle measurements */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Ruler className="h-5 w-5 text-primary" aria-hidden="true" />
                <CardTitle>Joint Alignment Measurements</CardTitle>
              </div>
              <CardDescription>Simulated real-time goniometry readouts</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3 sm:grid-cols-2">
              {[
                { label: 'Knee Flexion', value: `${scenario.kneeAngle}°`, target: '95° – 120°', status: scenario.kneeAngle >= 95 ? 'correct' : 'adjust' },
                { label: 'Shoulder Angle', value: `${scenario.shoulderAngle}°`, target: '75° – 95°', status: scenario.shoulderAngle > 95 ? 'adjust' : 'correct' },
                { label: 'Spine Lateral Tilt', value: `${scenario.spineTilt}°`, target: '< 8°', status: scenario.spineTilt > 12 ? 'unsafe' : scenario.spineTilt > 6 ? 'adjust' : 'correct' },
                { label: 'Symmetry Index', value: scenario.status === 'unsafe' ? '68%' : scenario.status === 'adjust' ? '81%' : '94%', target: '> 88%', status: scenario.status },
              ].map((m) => (
                <div key={m.label} className="rounded-xl border border-border bg-app/70 p-3.5">
                  <p className="text-xs font-medium text-secondary">{m.label}</p>
                  <p className="mt-1 font-display text-2xl font-extrabold text-main">{m.value}</p>
                  <p className="mt-1 text-xs text-secondary">Target: {m.target}</p>
                </div>
              ))}
            </CardContent>
          </Card>

          <FeedbackPanel items={scenario.feedback} />
        </div>
      </div>

      {/* Assessment history */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <History className="h-5 w-5 text-primary" aria-hidden="true" />
            <CardTitle>
              {audience === 'admin' && selectedPatient
                ? `Assessment History — ${selectedPatient.name}`
                : 'Assessment History'}
            </CardTitle>
          </div>
          <CardDescription>Recent simulated posture evaluations</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3 md:grid-cols-3">
          {audience === 'admin' && selectedPatient?.assessments?.length > 0
            ? selectedPatient.assessments.map((a, idx) => (
                <div key={idx} className="rounded-xl border border-border bg-app/60 p-4">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-secondary">{a.joint} ({a.angle})</span>
                    <StatusBadge status={a.status} showIcon={false} />
                  </div>
                  <p className="font-bold text-main">Score {a.score}% — {a.date}</p>
                  <p className="mt-1 text-xs text-secondary">{a.summary}</p>
                </div>
              ))
            : SCENARIOS.map((s) => (
                <div key={s.id} className="rounded-xl border border-border bg-app/60 p-4">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-secondary">{s.joint}</span>
                    <StatusBadge status={s.status} showIcon={false} />
                  </div>
                  <p className="font-bold text-main">{s.label}</p>
                  <p className="mt-1 text-xs text-secondary">{s.patient}</p>
                </div>
              ))}
        </CardContent>
      </Card>
    </div>
  );
}
