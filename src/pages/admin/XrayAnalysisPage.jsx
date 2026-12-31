import React, { useState } from 'react';
import { UploadCloud, FileImage, Sparkles, ShieldAlert } from 'lucide-react';
import { PageHeader, DemoBanner } from '@/components/common/StatCard';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/common/StatusBadge';
import { DEMO_XRAY_HISTORY } from '@/services/demoData';

export function XrayAnalysisPage() {
  const [previewUrl, setPreviewUrl] = useState(null);
  const [fileName, setFileName] = useState('');
  const [history, setHistory] = useState(DEMO_XRAY_HISTORY);
  const [analyzed, setAnalyzed] = useState(false);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      setPreviewUrl(reader.result);
      setAnalyzed(false);
    };
    reader.readAsDataURL(file);
  };

  const handleSimulateObservation = () => {
    setAnalyzed(true);
    setHistory((prev) => [
      {
        id: `XR-90${prev.length + 1}`,
        patientName: 'Uploaded Demo Image',
        region: fileName || 'Selected X-ray Study',
        uploadedAt: 'Just now',
        status: 'ai',
        aiSummary:
          'Simulated placeholder observation only: Ready to connect to a validated radiology AI backend in future work.',
        confidence: 'Demo Preview Only',
      },
      ...prev,
    ]);
  };

  return (
    <div className="space-y-6">
      <DemoBanner message="X-ray screening is strictly a visual UI placeholder. No real medical image interpretation or diagnosis is performed." />

      <PageHeader
        title="X-ray Analysis (Placeholder)"
        description="Upload a sample X-ray image to preview the future AI-assisted radiology correlation workspace."
      />

      <div className="grid gap-6 xl:grid-cols-12">
        <Card className="xl:col-span-7">
          <CardHeader>
            <CardTitle>X-ray Image Upload & Preview</CardTitle>
            <CardDescription>Supports PNG, JPG, or sample radiograph images locally in your browser</CardDescription>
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
              ) : (
                <div className="space-y-3">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/12 text-primary">
                    <UploadCloud className="h-7 w-7" />
                  </div>
                  <p className="text-base font-bold text-main">Upload a demo X-ray image</p>
                  <p className="max-w-sm text-xs text-secondary">
                    Your image stays completely local in this browser tab and is never sent to any external server.
                  </p>
                </div>
              )}
              <input
                id="xray-upload"
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="sr-only"
              />
            </label>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs text-secondary">
                <ShieldAlert className="h-4 w-4 text-adjust" />
                <span>Not a diagnostic medical tool</span>
              </div>
              <Button variant="ai" onClick={handleSimulateObservation}>
                <Sparkles className="h-4 w-4" />
                <span>Generate Placeholder Observation</span>
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="border-ai/30 xl:col-span-5">
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <CardTitle>AI Observation Placeholder</CardTitle>
              <StatusBadge status="ai" label="Simulated" />
            </div>
            <CardDescription>Architectural slot for future vision-language X-ray backend</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-xl border border-ai/25 bg-ai/10 p-4 text-sm text-main">
              {analyzed ? (
                <p>
                  <strong>Placeholder result recorded:</strong> Image preview loaded locally (
                  {fileName || 'Sample'}). In production, this panel will display clinician-verified
                  joint spacing metrics, alignment landmarks, and confidence intervals returned by a
                  dedicated radiology API.
                </p>
              ) : (
                <p>
                  Upload an image and click <strong>Generate Placeholder Observation</strong> to
                  preview how structured AI findings will appear alongside physiotherapist notes.
                </p>
              )}
            </div>

            <div className="space-y-2.5 text-xs text-secondary">
              <p className="font-bold uppercase tracking-wide text-main">Planned Pipeline</p>
              <ul className="space-y-1.5">
                <li>1. Secure upload to Supabase encrypted storage bucket.</li>
                <li>2. DICOM / PNG preprocessing & region-of-interest detection.</li>
                <li>3. Clinician-in-the-loop review before sharing with patient.</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Analysis history */}
      <Card>
        <CardHeader>
          <CardTitle>Sample Analysis History</CardTitle>
          <CardDescription>Fictional historical X-ray preview records</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3 md:grid-cols-3">
          {history.map((item) => (
            <div key={item.id} className="rounded-xl border border-border bg-app/60 p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-primary">
                  <FileImage className="h-4 w-4" />
                  {item.id}
                </span>
                <StatusBadge status={item.status} showIcon={false} />
              </div>
              <p className="font-bold text-main">{item.patientName}</p>
              <p className="text-xs font-medium text-secondary">
                {item.region} • {item.uploadedAt}
              </p>
              <p className="text-xs text-secondary">{item.aiSummary}</p>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
