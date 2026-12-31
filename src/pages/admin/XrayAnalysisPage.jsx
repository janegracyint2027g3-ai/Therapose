import React, { useEffect, useMemo, useState } from 'react';
import {
  UploadCloud,
  FileImage,
  ShieldAlert,
  UserCheck,
  Save,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
} from 'lucide-react';
import { PageHeader, DemoBanner } from '@/components/common/StatCard';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/common/StatusBadge';
import { EmptyState } from '@/components/common/Modal';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { usePatient, getPatientAffectedBodyPart } from '@/contexts/PatientContext';
import { useClinicalData } from '@/contexts/ClinicalDataContext';

function mapReviewKey(status) {
  if (status === 'Needs Review') return 'needs_review';
  if (status === 'Reviewed') return 'reviewed';
  return 'monitoring';
}

export function XrayAnalysisPage() {
  const { patients, selectedPatient, selectedPatientId, selectPatient } = usePatient();
  const { radiographicConstraints, saveRadiographicConstraint } = useClinicalData();
  const [history, setHistory] = useLocalStorage('therapose_xray_records_v2', []);

  const [previewUrl, setPreviewUrl] = useState(null);
  const [fileName, setFileName] = useState('');
  const [fileType, setFileType] = useState('');
  const [clinicalNotes, setClinicalNotes] = useState('');
  const [reviewStatus, setReviewStatus] = useState('Needs Review');
  const [scope, setScope] = useState('selected'); // 'selected' | 'all'
  const [notice, setNotice] = useState(null);

  // Radiographic Constraint Engine fields (anchored to Live Exercise Analysis & Rehab Plans)
  const existingConstraint = radiographicConstraints[selectedPatientId] || null;
  const [fractureUnionStage, setFractureUnionStage] = useState(
    existingConstraint?.fractureUnionStage || ''
  );
  const [implantAlignment, setImplantAlignment] = useState(
    existingConstraint?.implantAlignment || ''
  );
  const [jointSpaceStatus, setJointSpaceStatus] = useState(
    existingConstraint?.jointSpaceStatus || ''
  );
  const [maxSafeRomDeg, setMaxSafeRomDeg] = useState(
    existingConstraint?.maxSafeRomDeg ?? 115
  );
  const [weightBearingLimitPct, setWeightBearingLimitPct] = useState(
    existingConstraint?.weightBearingLimitPct ?? 100
  );

  useEffect(() => {
    const c = radiographicConstraints[selectedPatientId];
    setFractureUnionStage(c?.fractureUnionStage || '');
    setImplantAlignment(c?.implantAlignment || '');
    setJointSpaceStatus(c?.jointSpaceStatus || '');
    setMaxSafeRomDeg(c?.maxSafeRomDeg ?? 115);
    setWeightBearingLimitPct(c?.weightBearingLimitPct ?? 100);
  }, [selectedPatientId, radiographicConstraints]);

  const handleSaveConstraints = (e) => {
    e.preventDefault();
    if (!selectedPatient) return;
    saveRadiographicConstraint(selectedPatient.id, selectedPatient.name, {
      studyType: fileName ? `${affectedPart} — ${fileName}` : `${affectedPart} Radiograph`,
      fractureUnionStage: fractureUnionStage.trim() || 'Clinician reviewed',
      implantAlignment: implantAlignment.trim() || 'Verified',
      jointSpaceStatus: jointSpaceStatus.trim() || 'Reviewed',
      maxSafeRomDeg: Number(maxSafeRomDeg) || 0,
      weightBearingLimitPct: Number(weightBearingLimitPct) || 100,
      clinicianClearanceNotes:
        clinicalNotes.trim() ||
        existingConstraint?.clinicianClearanceNotes ||
        'Radiographic safety boundaries saved for live exercise guardrails.',
    });
    setNotice({
      type: 'success',
      message: `Radiographic safety constraints updated for ${selectedPatient.name} (${selectedPatient.id}): Max Safe ROM ${maxSafeRomDeg}° • Weight-Bearing Limit ${weightBearingLimitPct}% BW.`,
    });
  };

  const affectedPart = getPatientAffectedBodyPart(selectedPatient);

  const visibleHistory = useMemo(() => {
    if (scope === 'all' || !selectedPatient) return history;
    return history.filter((item) => item.patientId === selectedPatient.id);
  }, [history, scope, selectedPatient]);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const lower = file.name.toLowerCase();
    const isDicom = lower.endsWith('.dcm');
    const isImage = lower.endsWith('.png') || lower.endsWith('.jpg') || lower.endsWith('.jpeg');

    if (!isDicom && !isImage) {
      setNotice({
        type: 'error',
        message: 'Unsupported format. Please select a PNG, JPG, or DICOM (.dcm) radiograph file.',
      });
      return;
    }

    setFileName(file.name);
    setFileType(isDicom ? 'DICOM' : lower.endsWith('.png') ? 'PNG' : 'JPG');
    setNotice(null);

    if (isDicom) {
      setPreviewUrl(null);
    } else {
      const reader = new FileReader();
      reader.onload = () => setPreviewUrl(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleSaveXrayRecord = (e) => {
    e.preventDefault();
    if (!fileName) {
      setNotice({
        type: 'error',
        message: 'Please select an X-ray image (PNG, JPG, or DICOM) before saving.',
      });
      return;
    }

    const entry = {
      id: `XR-${Date.now().toString().slice(-4)}`,
      patientId: selectedPatient?.id || 'PT-2041',
      patientName: selectedPatient?.name || 'Patient',
      region: `${affectedPart} — ${fileName}`,
      fileName,
      fileType,
      uploadedAt: new Date().toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
      reviewStatus,
      clinicalNotes: clinicalNotes.trim() || 'No clinician notes entered yet.',
    };

    setHistory((prev) => [entry, ...prev]);
    setClinicalNotes('');
    setNotice({
      type: 'success',
      message: `Saved X-ray study "${fileName}" for ${entry.patientName} (${entry.patientId}).`,
    });
  };

  return (
    <div className="space-y-6">
      <DemoBanner message="X-ray Analysis is an independent radiographic review workspace. Automated radiology interpretation is not enabled; no automated diagnosis is performed." />

      <PageHeader
        title="X-ray Analysis"
        description="Separate radiographic image review module for attaching patient X-rays, recording physiotherapist clinical notes, and tracking review status."
        badge={
          selectedPatient ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
              <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
              {selectedPatient.id} • {selectedPatient.name}
            </span>
          ) : null
        }
      />

      {notice && (
        <div
          role={notice.type === 'error' ? 'alert' : 'status'}
          className={`flex items-center gap-2 rounded-2xl border px-4 py-3 text-sm font-semibold ${
            notice.type === 'error'
              ? 'border-unsafe/35 bg-unsafe/10 text-unsafe'
              : 'border-correct/35 bg-correct/10 text-correct'
          }`}
        >
          {notice.type === 'error' ? (
            <AlertCircle className="h-4 w-4 shrink-0" />
          ) : (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          )}
          <span>{notice.message}</span>
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-12">
        {/* Upload & Preview */}
        <Card className="xl:col-span-7">
          <CardHeader>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <CardTitle>X-ray Image Upload & Preview</CardTitle>
                <CardDescription>
                  Supports PNG, JPG, and DICOM (.dcm) files independently from camera exercise metrics
                </CardDescription>
              </div>
              <select
                aria-label="Select patient for X-ray"
                value={selectedPatientId}
                onChange={(e) => selectPatient(e.target.value)}
                className="h-10 rounded-xl border border-border bg-app px-3 text-xs font-semibold text-main"
              >
                {patients.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.id} — {p.name}
                  </option>
                ))}
              </select>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <label
              htmlFor="xray-upload"
              className="flex min-h-[260px] cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-border bg-app/70 p-6 text-center transition-colors hover:border-primary hover:bg-primary/5"
            >
              {previewUrl ? (
                <div className="space-y-3">
                  <img
                    src={previewUrl}
                    alt="Uploaded X-ray preview"
                    className="mx-auto max-h-64 rounded-xl border border-border object-contain"
                  />
                  <p className="text-sm font-semibold text-main">{fileName}</p>
                  <p className="text-xs text-secondary">Click to choose a different image</p>
                </div>
              ) : fileName && fileType === 'DICOM' ? (
                <div className="space-y-2">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/12 text-primary">
                    <FileImage className="h-7 w-7" />
                  </div>
                  <p className="text-sm font-bold text-main">{fileName}</p>
                  <p className="text-xs text-secondary">
                    DICOM file attached. Inline pixel decoding requires a DICOM viewer backend.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/12 text-primary">
                    <UploadCloud className="h-7 w-7" />
                  </div>
                  <p className="text-base font-bold text-main">Upload patient X-ray study</p>
                  <p className="max-w-sm text-xs text-secondary">
                    PNG, JPG, or DICOM (.dcm) • Associated with {selectedPatient?.name} ({selectedPatient?.id})
                  </p>
                </div>
              )}
              <input
                id="xray-upload"
                type="file"
                accept=".png,.jpg,.jpeg,.dcm,image/png,image/jpeg"
                onChange={handleFileChange}
                className="sr-only"
              />
            </label>

            <div className="flex items-center gap-2 text-xs text-secondary">
              <ShieldAlert className="h-4 w-4 text-adjust" />
              <span>Radiographic review only — not an automated diagnostic system.</span>
            </div>
          </CardContent>
        </Card>

        {/* Clinical Notes & Review Status */}
        <Card className="xl:col-span-5">
          <CardHeader>
            <CardTitle>Clinical Notes & Review Status</CardTitle>
            <CardDescription>
              Document physiotherapist observations and associate this radiograph with {selectedPatient?.id}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSaveXrayRecord} className="space-y-4">
              <div className="rounded-xl border border-border bg-app/60 p-3 text-xs">
                <p className="text-secondary">
                  <strong className="text-main">Patient:</strong> {selectedPatient?.name} (
                  {selectedPatient?.id})
                </p>
                <p className="mt-1 text-secondary">
                  <strong className="text-main">Affected Region:</strong> {affectedPart}
                </p>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="xray-notes" className="text-xs font-semibold text-secondary">
                  Physiotherapist Clinical Notes
                </label>
                <textarea
                  id="xray-notes"
                  rows={5}
                  value={clinicalNotes}
                  onChange={(e) => setClinicalNotes(e.target.value)}
                  placeholder="Enter radiographic correlation notes, orthopedic clearance details, or range-of-motion precautions…"
                  className="w-full rounded-xl border border-border bg-app p-3.5 text-sm text-main focus:border-primary focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-secondary">Physiotherapist Review Status</p>
                <div className="flex flex-wrap gap-2">
                  {['Needs Review', 'Monitoring', 'Reviewed'].map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setReviewStatus(st)}
                      className={`h-9 rounded-full border px-3.5 text-xs font-semibold transition-colors ${
                        reviewStatus === st
                          ? 'border-primary bg-primary text-primary-foreground'
                          : 'border-border bg-card text-secondary hover:bg-muted'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              <Button type="submit" className="w-full">
                <Save className="h-4 w-4" aria-hidden="true" />
                <span>Save X-ray Record</span>
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>

      {/* Radiographic Constraint Engine — Anchors Live Exercise Guardrails & Rehab Plans */}
      <Card className="border-primary/30">
        <CardHeader className="border-b border-border pb-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-primary" aria-hidden="true" />
                <span>Radiographic Constraint Engine (Anatomical Safety Guardrails)</span>
              </CardTitle>
              <CardDescription>
                Define clinician-verified anatomical boundaries from pre/post-op radiographs. These constraints automatically anchor Live Exercise Analysis safety guardrails and Rehabilitation Plans for {selectedPatient?.name} ({selectedPatient?.id}).
              </CardDescription>
            </div>
            {existingConstraint?.updatedAt && (
              <span className="rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                Active Guardrail • Updated {existingConstraint.updatedAt}
              </span>
            )}
          </div>
        </CardHeader>
        <CardContent className="pt-5">
          <form onSubmit={handleSaveConstraints} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-secondary">
                  Fracture Union / Stage
                </label>
                <input
                  value={fractureUnionStage}
                  onChange={(e) => setFractureUnionStage(e.target.value)}
                  placeholder="e.g., Prosthesis Stable (Wk 6)"
                  className="h-11 w-full rounded-xl border border-border bg-app px-3 text-sm text-main"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-secondary">
                  Implant / Axis Alignment
                </label>
                <input
                  value={implantAlignment}
                  onChange={(e) => setImplantAlignment(e.target.value)}
                  placeholder="e.g., Symmetric neutral axis"
                  className="h-11 w-full rounded-xl border border-border bg-app px-3 text-sm text-main"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-secondary">
                  Joint Space Status
                </label>
                <input
                  value={jointSpaceStatus}
                  onChange={(e) => setJointSpaceStatus(e.target.value)}
                  placeholder="e.g., Joint line preserved"
                  className="h-11 w-full rounded-xl border border-border bg-app px-3 text-sm text-main"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-secondary">
                  Max Safe ROM Limit (°)
                </label>
                <input
                  type="number"
                  min="0"
                  max="180"
                  value={maxSafeRomDeg}
                  onChange={(e) => setMaxSafeRomDeg(e.target.value)}
                  className="h-11 w-full rounded-xl border border-primary/40 bg-app px-3 text-sm font-bold text-primary"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-secondary">
                  Weight-Bearing Limit (% BW)
                </label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={weightBearingLimitPct}
                  onChange={(e) => setWeightBearingLimitPct(e.target.value)}
                  className="h-11 w-full rounded-xl border border-primary/40 bg-app px-3 text-sm font-bold text-primary"
                />
              </div>
            </div>
            <div className="flex justify-end">
              <Button type="submit">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                <span>Apply Radiographic Safety Guardrails</span>
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Upload History */}
      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>X-ray Upload History</CardTitle>
            <CardDescription>
              Saved radiographic records associated with patient IDs
            </CardDescription>
          </div>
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
              All Patients ({history.length})
            </button>
          </div>
        </CardHeader>
        <CardContent>
          {visibleHistory.length === 0 ? (
            <EmptyState
              title="No X-ray uploads saved yet"
              description={`Upload a PNG, JPG, or DICOM file above and click "Save X-ray Record" for ${selectedPatient?.name}.`}
            />
          ) : (
            <div className="grid gap-3 md:grid-cols-3">
              {visibleHistory.map((item) => (
                <div
                  key={item.id}
                  className="space-y-2 rounded-xl border border-border bg-app/60 p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-primary">
                      <FileImage className="h-4 w-4" />
                      {item.id} ({item.fileType})
                    </span>
                    <StatusBadge status={mapReviewKey(item.reviewStatus)} showIcon={false} />
                  </div>
                  <p className="font-bold text-main">
                    {item.patientName}{' '}
                    <span className="text-xs font-semibold text-primary">({item.patientId})</span>
                  </p>
                  <p className="text-xs font-medium text-secondary">
                    {item.region} • {item.uploadedAt}
                  </p>
                  <p className="text-xs text-secondary">{item.clinicalNotes}</p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
