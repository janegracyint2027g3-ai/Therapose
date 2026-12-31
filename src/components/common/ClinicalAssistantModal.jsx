import React, { useMemo, useState } from 'react';
import { Sparkles, Send, ShieldCheck, BookOpen } from 'lucide-react';
import { Modal } from '@/components/common/Modal';
import { Button } from '@/components/ui/Button';
import {
  usePatient,
  getPatientAffectedBodyPart,
  getPatientCohort,
} from '@/contexts/PatientContext';
import { useClinicalData } from '@/contexts/ClinicalDataContext';

const QUICK_PROMPTS = [
  'What are the active radiographic safety guardrails?',
  'Summarize prescribed ROM and weight-bearing limits.',
  'What movement deviations were flagged in recent sessions?',
  'What is the recommended sensor topology for this patient?',
];

export function ClinicalAssistantModal({ open, onClose }) {
  const { selectedPatient } = usePatient();
  const { prescriptions, sessions, radiographicConstraints } = useClinicalData();

  const [query, setQuery] = useState('');
  const [messages, setMessages] = useState([]);

  const patientRx = useMemo(
    () => prescriptions.filter((rx) => rx.patientId === selectedPatient?.id),
    [prescriptions, selectedPatient?.id]
  );

  const patientSessions = useMemo(
    () => sessions.filter((s) => s.patientId === selectedPatient?.id),
    [sessions, selectedPatient?.id]
  );

  const constraint = radiographicConstraints[selectedPatient?.id] || null;
  const cohort = getPatientCohort(selectedPatient);

  const generateGroundedReply = (question) => {
    const q = question.toLowerCase();
    if (!selectedPatient) {
      return {
        text: 'Select a patient first to query their clinical records.',
        source: 'System',
      };
    }

    if (q.includes('x-ray') || q.includes('radiographic') || q.includes('guardrail') || q.includes('safe')) {
      if (!constraint) {
        return {
          text: `No radiographic constraints are currently stored for ${selectedPatient.name} (${selectedPatient.id}). Open X-ray Analysis to record fracture union stage, Max Safe ROM, and weight-bearing limits.`,
          source: 'Radiographic Constraint Store',
        };
      }
      return {
        text: `For ${selectedPatient.name} (${selectedPatient.id}): ${constraint.studyType} — ${constraint.fractureUnionStage}; Alignment: ${constraint.implantAlignment}; Joint Space: ${constraint.jointSpaceStatus}. Max Safe ROM: ${constraint.maxSafeRomDeg}°, Weight-Bearing Limit: ${constraint.weightBearingLimitPct}% BW. Notes: ${constraint.clinicianClearanceNotes}`,
        source: `Radiographic Constraint Record (Updated ${constraint.updatedAt})`,
      };
    }

    if (q.includes('rom') || q.includes('prescri') || q.includes('weight') || q.includes('limit')) {
      if (patientRx.length === 0) {
        return {
          text: `No active exercise prescriptions are configured yet for ${selectedPatient.name} (${selectedPatient.id}).`,
          source: 'Rehabilitation Plans Store',
        };
      }
      const summary = patientRx
        .map(
          (rx) =>
            `${rx.exerciseName} (${rx.targetJoint}): Target ROM ${rx.targetRom}, ${rx.sets}×${rx.reps} reps, ${rx.holdSec}s hold, WB limit ${rx.weightBearingLimitPct ?? constraint?.weightBearingLimitPct ?? 100}% BW. Restriction: ${rx.movementRestrictions}`
        )
        .join(' | ');
      return {
        text: summary,
        source: `Active Prescriptions (${patientRx.length} protocol${patientRx.length === 1 ? '' : 's'})`,
      };
    }

    if (q.includes('deviation') || q.includes('session') || q.includes('posture') || q.includes('compensat')) {
      if (patientSessions.length === 0) {
        return {
          text: `No exercise sessions have been recorded yet for ${selectedPatient.name} (${selectedPatient.id}).`,
          source: 'Session History Store',
        };
      }
      const latest = patientSessions[0];
      return {
        text: `Latest session (${latest.date}, ${latest.exerciseName}): Measured ${latest.measuredJointAngle} (${latest.romObservation}), ${latest.completedReps}/${latest.prescribedReps} reps. Flagged deviations: ${(latest.deviations || []).join('; ')}. Review status: ${latest.reviewStatus}.`,
        source: `Session Record ${latest.id}`,
      };
    }

    if (q.includes('sensor') || q.includes('imu') || q.includes('hardware') || q.includes('cohort')) {
      return {
        text: `${selectedPatient.name} (${selectedPatient.id}) belongs to the "${cohort.name}" cohort (${getPatientAffectedBodyPart(selectedPatient)}). Recommended sensor topology: ${cohort.sensorSetup}.`,
        source: 'THERAPOSE Clinical Cohort Blueprint',
      };
    }

    return {
      text: `Patient ${selectedPatient.name} (${selectedPatient.id}) — ${selectedPatient.condition} (${selectedPatient.stage}), affected part: ${getPatientAffectedBodyPart(selectedPatient)}. Active prescriptions: ${patientRx.length}. Recorded sessions: ${patientSessions.length}. Radiographic guardrail: ${constraint ? `Max ROM ${constraint.maxSafeRomDeg}°, WB ${constraint.weightBearingLimitPct}% BW` : 'Not set'}.`,
      source: 'Patient Clinical Summary Store',
    };
  };

  const handleAsk = (promptText) => {
    const text = (promptText ?? query).trim();
    if (!text) return;
    const reply = generateGroundedReply(text);
    setMessages((prev) => [
      ...prev,
      { role: 'user', text },
      { role: 'assistant', text: reply.text, source: reply.source },
    ]);
    setQuery('');
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Clinical Protocol Assistant (Record-Grounded)"
      description={
        selectedPatient
          ? `Querying stored records for ${selectedPatient.name} (${selectedPatient.id}) — no automated medical diagnoses.`
          : 'Select a patient to query clinical records.'
      }
      className="max-w-2xl"
    >
      <div className="space-y-4">
        <div className="flex items-start gap-2 rounded-xl border border-primary/25 bg-primary/5 p-3 text-xs text-secondary">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
          <span>
            Strictly grounded in stored patient prescriptions, radiographic constraints, and recorded session logs. Connect a LangGraph + pgvector backend for full clinical guideline RAG retrieval.
          </span>
        </div>

        {/* Quick clinical query buttons */}
        <div className="flex flex-wrap gap-2">
          {QUICK_PROMPTS.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => handleAsk(q)}
              className="rounded-full border border-border bg-app px-3 py-1.5 text-xs font-semibold text-main transition-colors hover:border-primary/40 hover:bg-primary/5"
            >
              {q}
            </button>
          ))}
        </div>

        {/* Conversation history */}
        <div className="max-h-72 space-y-3 overflow-y-auto rounded-xl border border-border bg-app/50 p-3.5">
          {messages.length === 0 ? (
            <div className="py-6 text-center text-xs text-secondary">
              <Sparkles className="mx-auto mb-2 h-6 w-6 text-primary" />
              Select a quick clinical question above or ask about this patient&apos;s ROM targets, radiographic limits, or recent deviations.
            </div>
          ) : (
            messages.map((m, idx) => (
              <div
                key={idx}
                className={`rounded-xl p-3 text-xs ${
                  m.role === 'user'
                    ? 'ml-8 bg-primary text-primary-foreground'
                    : 'mr-4 border border-border bg-card text-main'
                }`}
              >
                <p className="leading-relaxed">{m.text}</p>
                {m.source && (
                  <p className="mt-1.5 flex items-center gap-1 text-[10px] font-semibold text-primary">
                    <BookOpen className="h-3 w-3" /> Source: {m.source}
                  </p>
                )}
              </div>
            ))
          )}
        </div>

        {/* Input form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleAsk();
          }}
          className="flex gap-2"
        >
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ask about ROM targets, X-ray guardrails, deviations, or sensor setup…"
            className="h-11 flex-1 rounded-xl border border-border bg-app px-3.5 text-sm text-main focus:border-primary focus:outline-none"
          />
          <Button type="submit">
            <Send className="h-4 w-4" aria-hidden="true" />
            <span>Ask</span>
          </Button>
        </form>
      </div>
    </Modal>
  );
}
