import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  UploadCloud,
  FileText,
  FileImage,
  Eye,
  RefreshCw,
  Trash2,
  Save,
  RotateCcw,
  FolderOpen,
  CheckCircle2,
  AlertCircle,
  X,
  UserCheck,
  ClipboardPlus,
  Ruler,
  Dumbbell,
  ScanLine,
  TrendingUp,
  FileCheck2,
  ExternalLink,
  ShieldCheck,
} from 'lucide-react';
import { PageHeader } from '@/components/common/StatCard';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Modal, EmptyState } from '@/components/common/Modal';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { usePatient, getPatientAffectedBodyPart } from '@/contexts/PatientContext';
import { useClinicalData } from '@/contexts/ClinicalDataContext';
import { cn } from '@/lib/utils';

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB
const ACCEPTED_MIME_TYPES = ['application/pdf', 'image/png', 'image/jpeg'];
const ACCEPTED_EXTENSIONS = ['.pdf', '.png', '.jpg', '.jpeg'];
const ACCEPT_ATTR = '.pdf,.png,.jpg,.jpeg,application/pdf,image/png,image/jpeg';

const CLINICAL_DOCUMENT_TYPES = [
  {
    id: 'patient-assessment',
    title: 'Patient Assessment Report',
    description: 'Diagnosis, medical history, initial assessment and mobility limitations.',
    icon: FileText,
  },
  {
    id: 'physio-prescription',
    title: 'Physiotherapy Prescription',
    description: 'Prescribed exercises, sets, repetitions, duration and frequency.',
    icon: ClipboardPlus,
  },
  {
    id: 'rom-assessment',
    title: 'ROM Assessment Report',
    description:
      'Joint range of motion measurements, current values and clinician-prescribed target values.',
    icon: Ruler,
  },
  {
    id: 'muscle-strength',
    title: 'Muscle Strength Assessment',
    description: 'Muscle strength grading and functional limitations.',
    icon: Dumbbell,
  },
  {
    id: 'postural-assessment',
    title: 'Postural Assessment Report',
    description: 'Posture deviations, alignment issues and compensatory movement observations.',
    icon: ScanLine,
  },
  {
    id: 'previous-progress',
    title: 'Previous Progress Report',
    description:
      'Previous assessment values, rehabilitation improvements and physiotherapist observations.',
    icon: TrendingUp,
  },
];

function formatFileSize(bytes) {
  if (!Number.isFinite(bytes) || bytes < 0) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function getFileTypeLabel(fileName = '', mimeType = '') {
  const lowerName = fileName.toLowerCase();
  if (mimeType === 'application/pdf' || lowerName.endsWith('.pdf')) return 'PDF';
  if (mimeType === 'image/png' || lowerName.endsWith('.png')) return 'PNG';
  if (mimeType === 'image/jpeg' || lowerName.endsWith('.jpg') || lowerName.endsWith('.jpeg')) {
    return 'JPG';
  }
  return 'FILE';
}

function validateClinicalFile(file) {
  if (!file) {
    return { valid: false, error: 'No file selected.' };
  }
  const lowerName = file.name.toLowerCase();
  const hasValidExt = ACCEPTED_EXTENSIONS.some((ext) => lowerName.endsWith(ext));
  const hasValidMime = !file.type || ACCEPTED_MIME_TYPES.includes(file.type);

  if (!hasValidExt || !hasValidMime) {
    return {
      valid: false,
      error: `Unsupported file format for "${file.name}". Please upload a PDF, PNG, or JPG file.`,
    };
  }

  if (file.size === 0) {
    return {
      valid: false,
      error: `The file "${file.name}" is empty. Please choose a valid clinical document.`,
    };
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return {
      valid: false,
      error: `"${file.name}" exceeds the 10 MB size limit (${formatFileSize(file.size)}).`,
    };
  }

  return { valid: true };
}

function buildPatientInfo(patient) {
  if (!patient) {
    return {
      patientId: '',
      patientName: '',
      diagnosis: '',
      affectedBodyPart: '',
      rehabStage: '',
    };
  }
  return {
    patientId: patient.id,
    patientName: patient.name,
    diagnosis: patient.condition,
    affectedBodyPart: getPatientAffectedBodyPart(patient),
    rehabStage: patient.stage,
  };
}

function formatUploadTimestamp(isoString) {
  if (!isoString) return '—';
  try {
    return new Date(isoString).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return isoString;
  }
}

function DocumentUploadCard({
  docType,
  uploadedDoc,
  isDragging,
  onDragOver,
  onDragLeave,
  onDrop,
  onFileSelect,
  onPreview,
  onRemove,
}) {
  const inputRef = useRef(null);
  const Icon = docType.icon;
  const isPdf = uploadedDoc?.fileType === 'PDF';

  const triggerFilePicker = () => {
    if (inputRef.current) {
      inputRef.current.value = '';
      inputRef.current.click();
    }
  };

  return (
    <Card
      className={cn(
        'flex flex-col justify-between transition-all',
        uploadedDoc ? 'border-primary/40' : 'hover:border-primary/30'
      )}
    >
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div
              className={cn(
                'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl',
                uploadedDoc ? 'bg-primary text-primary-foreground' : 'bg-primary/12 text-primary'
              )}
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <CardTitle className="text-base leading-snug">{docType.title}</CardTitle>
              <CardDescription className="text-xs leading-relaxed">
                {docType.description}
              </CardDescription>
            </div>
          </div>
        </div>
        <div className="pt-2">
          {uploadedDoc ? (
            <StatusBadge
              status={uploadedDoc.status === 'saved' ? 'completed' : 'uploaded'}
              label={uploadedDoc.status === 'saved' ? 'Saved' : 'Uploaded'}
            />
          ) : (
            <StatusBadge status="pending" label="Not Uploaded" />
          )}
        </div>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col justify-between gap-3 pt-0">
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPT_ATTR}
          aria-label={`Upload ${docType.title}`}
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) onFileSelect(docType.id, file);
          }}
          className="sr-only"
        />

        {/* Drag-and-drop area */}
        <div
          role="button"
          tabIndex={0}
          onClick={triggerFilePicker}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              triggerFilePicker();
            }
          }}
          onDragOver={(e) => onDragOver(e, docType.id)}
          onDragLeave={(e) => onDragLeave(e, docType.id)}
          onDrop={(e) => onDrop(e, docType.id)}
          className={cn(
            'flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-5 text-center transition-colors',
            isDragging
              ? 'border-primary bg-primary/10'
              : uploadedDoc
              ? 'border-primary/35 bg-primary/5 hover:border-primary/60'
              : 'border-border bg-app/70 hover:border-primary/60 hover:bg-primary/5'
          )}
        >
          {uploadedDoc ? (
            <div className="w-full space-y-2">
              <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-card text-primary shadow-sm border border-border">
                {isPdf ? (
                  <FileText className="h-5 w-5" aria-hidden="true" />
                ) : (
                  <FileImage className="h-5 w-5" aria-hidden="true" />
                )}
              </div>
              <p
                className="truncate text-sm font-semibold text-main"
                title={uploadedDoc.fileName}
              >
                {uploadedDoc.fileName}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-secondary">
                <span className="rounded-md bg-muted px-2 py-0.5 font-semibold text-main">
                  {uploadedDoc.fileType}
                </span>
                <span>{formatFileSize(uploadedDoc.fileSize)}</span>
              </div>
            </div>
          ) : (
            <div className="space-y-1.5">
              <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-primary/12 text-primary">
                <UploadCloud className="h-5 w-5" aria-hidden="true" />
              </div>
              <p className="text-sm font-semibold text-main">
                {isDragging ? 'Drop file to upload' : 'Drag & drop or click to upload'}
              </p>
              <p className="text-xs text-secondary">PDF, PNG, JPG • Max 10 MB</p>
            </div>
          )}
        </div>

        {/* Card actions */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          {uploadedDoc ? (
            <>
              <Button
                variant="outline"
                size="sm"
                className="flex-1"
                onClick={() => onPreview(uploadedDoc)}
              >
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Preview</span>
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="flex-1"
                onClick={triggerFilePicker}
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Replace</span>
              </Button>
              <Button
                variant="ghost"
                size="sm"
                aria-label={`Remove ${docType.title}`}
                onClick={() => onRemove(docType.id)}
                className="text-unsafe hover:bg-unsafe/10 hover:text-unsafe"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="sr-only sm:not-sr-only">Remove</span>
              </Button>
            </>
          ) : (
            <Button variant="subtle" size="sm" className="w-full" onClick={triggerFilePicker}>
              <UploadCloud className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Select Document</span>
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export function ClinicalReportsPage() {
  const { patients, selectedPatientId, selectedPatient, selectPatient } = usePatient();
  const { logActivity } = useClinicalData();

  // Persisted metadata & patient associations across reloads
  const [savedReports, setSavedReports] = useLocalStorage('therapose_clinical_reports_v1', []);
  const [savedNotesByPatient, setSavedNotesByPatient] = useLocalStorage(
    'therapose_clinical_notes_v1',
    {}
  );
  const [savedPatientOverrides, setSavedPatientOverrides] = useLocalStorage(
    'therapose_clinical_patient_info_v1',
    {}
  );

  // In-memory preview object URLs keyed by report id so PDFs & images can be previewed cleanly
  const [previewUrlsById, setPreviewUrlsById] = useState({});
  const objectUrlsRef = useRef([]);

  // Active form state for the selected patient
  const [patientInfo, setPatientInfo] = useState(() =>
    buildPatientInfo(selectedPatient)
  );
  const [stagedDocs, setStagedDocs] = useState({});
  const [clinicalNotes, setClinicalNotes] = useState('');
  const [draggingDocId, setDraggingDocId] = useState(null);

  // Notifications & modals
  const [notification, setNotification] = useState(null);
  const [previewDoc, setPreviewDoc] = useState(null);
  const [historyFilter, setHistoryFilter] = useState('selected'); // 'selected' | 'all'
  const [highlightHistory, setHighlightHistory] = useState(false);

  const historySectionRef = useRef(null);
  const tableReplaceInputRef = useRef(null);
  const [replacingReportId, setReplacingReportId] = useState(null);

  // Cleanup object URLs on unmount
  useEffect(() => {
    return () => {
      objectUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  // Sync patient info, notes, and saved docs when switching selected patient
  useEffect(() => {
    const basePatient = patients.find((p) => p.id === selectedPatientId) || selectedPatient;
    const override = savedPatientOverrides[selectedPatientId];
    setPatientInfo(override || buildPatientInfo(basePatient));
    setClinicalNotes(savedNotesByPatient[selectedPatientId]?.notes || '');

    // Populate upload cards with the latest saved documents for this patient
    const patientSavedDocs = {};
    savedReports
      .filter((r) => r.patientId === selectedPatientId)
      .forEach((report) => {
        if (!patientSavedDocs[report.docTypeId]) {
          patientSavedDocs[report.docTypeId] = {
            ...report,
            previewUrl: previewUrlsById[report.id] || null,
          };
        }
      });
    setStagedDocs(patientSavedDocs);
  }, [selectedPatientId]); // eslint-disable-line react-hooks/exhaustive-deps

  const showNotification = (type, message) => {
    setNotification({ type, message, id: Date.now() });
  };

  const createTrackedObjectUrl = (file) => {
    const url = URL.createObjectURL(file);
    objectUrlsRef.current.push(url);
    return url;
  };

  const handleFileForCard = (docTypeId, file) => {
    const validation = validateClinicalFile(file);
    if (!validation.valid) {
      showNotification('error', validation.error);
      return;
    }

    const docMeta = CLINICAL_DOCUMENT_TYPES.find((d) => d.id === docTypeId);
    const previewUrl = createTrackedObjectUrl(file);
    const tempId = `DOC-${Date.now()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;

    const entry = {
      id: tempId,
      docTypeId,
      docTitle: docMeta?.title || 'Clinical Document',
      patientId: patientInfo.patientId || selectedPatientId,
      patientName: patientInfo.patientName,
      fileName: file.name,
      fileSize: file.size,
      fileType: getFileTypeLabel(file.name, file.type),
      mimeType: file.type,
      uploadedAt: new Date().toISOString(),
      status: 'uploaded',
      previewUrl,
    };

    setPreviewUrlsById((prev) => ({ ...prev, [tempId]: previewUrl }));
    setStagedDocs((prev) => ({ ...prev, [docTypeId]: entry }));
    showNotification(
      'success',
      `"${file.name}" attached to ${docMeta?.title || 'document slot'}. Click "Save Clinical Records" to save.`
    );
  };

  const handleDragOver = (e, docTypeId) => {
    e.preventDefault();
    e.stopPropagation();
    if (draggingDocId !== docTypeId) {
      setDraggingDocId(docTypeId);
    }
  };

  const handleDragLeave = (e, docTypeId) => {
    e.preventDefault();
    e.stopPropagation();
    if (draggingDocId === docTypeId) {
      setDraggingDocId(null);
    }
  };

  const handleDrop = (e, docTypeId) => {
    e.preventDefault();
    e.stopPropagation();
    setDraggingDocId(null);
    const file = e.dataTransfer?.files?.[0];
    if (file) {
      handleFileForCard(docTypeId, file);
    }
  };

  const handleRemoveFromCard = (docTypeId) => {
    const existing = stagedDocs[docTypeId];
    if (!existing) return;
    setStagedDocs((prev) => {
      const next = { ...prev };
      delete next[docTypeId];
      return next;
    });
    showNotification('success', `Removed "${existing.fileName}" from ${existing.docTitle}.`);
  };

  const handleOpenPreview = (doc) => {
    const resolvedUrl = doc.previewUrl || previewUrlsById[doc.id] || null;
    setPreviewDoc({ ...doc, previewUrl: resolvedUrl });
  };

  const handleSaveClinicalRecords = () => {
    if (!patientInfo.patientId.trim() || !patientInfo.patientName.trim()) {
      showNotification('error', 'Patient ID and Patient Name are required before saving records.');
      return;
    }

    const activeDocs = Object.values(stagedDocs);
    const hasNotes = clinicalNotes.trim().length > 0;

    if (activeDocs.length === 0 && !hasNotes) {
      showNotification(
        'error',
        'Please upload at least one clinical document or enter clinical notes before saving.'
      );
      return;
    }

    const nowIso = new Date().toISOString();

    // Update patient info & clinical notes associations
    setSavedPatientOverrides((prev) => ({
      ...prev,
      [selectedPatientId]: { ...patientInfo },
    }));

    setSavedNotesByPatient((prev) => ({
      ...prev,
      [selectedPatientId]: {
        notes: clinicalNotes.trim(),
        updatedAt: nowIso,
      },
    }));

    // Merge saved documents into Previously Uploaded Reports (updating existing by id or adding new)
    if (activeDocs.length > 0) {
      const updatedStaged = {};
      const recordsToUpsert = activeDocs.map((doc) => {
        const savedRecord = {
          id: doc.id,
          docTypeId: doc.docTypeId,
          docTitle: doc.docTitle,
          patientId: patientInfo.patientId.trim(),
          patientName: patientInfo.patientName.trim(),
          diagnosis: patientInfo.diagnosis.trim(),
          affectedBodyPart: patientInfo.affectedBodyPart.trim(),
          rehabStage: patientInfo.rehabStage.trim(),
          fileName: doc.fileName,
          fileSize: doc.fileSize,
          fileType: doc.fileType,
          mimeType: doc.mimeType,
          uploadedAt: doc.uploadedAt || nowIso,
          savedAt: nowIso,
          status: 'saved',
        };
        updatedStaged[doc.docTypeId] = {
          ...savedRecord,
          previewUrl: doc.previewUrl || previewUrlsById[doc.id] || null,
        };
        return savedRecord;
      });

      setStagedDocs(updatedStaged);

      setSavedReports((prev) => {
        const upsertedIds = new Set(recordsToUpsert.map((r) => r.id));
        const upsertedDocTypesForPatient = new Set(
          recordsToUpsert.map((r) => `${r.patientId}::${r.docTypeId}`)
        );
        // Keep older reports for other patients or other doc types, and replace matching active slots cleanly
        const remaining = prev.filter(
          (item) =>
            !upsertedIds.has(item.id) &&
            !upsertedDocTypesForPatient.has(`${item.patientId}::${item.docTypeId}`)
        );
        return [...recordsToUpsert, ...remaining];
      });
    }

    logActivity({
      type: 'report_uploaded',
      patientId: patientInfo.patientId.trim(),
      patientName: patientInfo.patientName.trim(),
      title: 'New clinical report uploaded',
      detail: `${activeDocs.length} clinical document${activeDocs.length === 1 ? '' : 's'} saved for ${patientInfo.patientName.trim()}.`,
      reviewStatus: 'Reviewed',
    });

    showNotification(
      'success',
      `Clinical records saved for ${patientInfo.patientName} (${patientInfo.patientId}) — ${activeDocs.length} document${
        activeDocs.length === 1 ? '' : 's'
      } associated.`
    );
  };

  const handleClearAll = () => {
    const hadItems = Object.keys(stagedDocs).length > 0 || clinicalNotes.trim().length > 0;
    setStagedDocs({});
    setClinicalNotes('');
    if (hadItems) {
      showNotification(
        'success',
        'Cleared all staged document uploads and clinical notes from the current workspace.'
      );
    } else {
      showNotification('success', 'Workspace is already clear.');
    }
  };

  const handleViewUploadedReports = () => {
    if (historySectionRef.current) {
      historySectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setHighlightHistory(true);
      setTimeout(() => setHighlightHistory(false), 1800);
    }
  };

  const handleTriggerTableReplace = (reportId) => {
    setReplacingReportId(reportId);
    if (tableReplaceInputRef.current) {
      tableReplaceInputRef.current.value = '';
      tableReplaceInputRef.current.click();
    }
  };

  const handleTableReplaceFile = (e) => {
    const file = e.target.files?.[0];
    if (!file || !replacingReportId) return;

    const validation = validateClinicalFile(file);
    if (!validation.valid) {
      showNotification('error', validation.error);
      setReplacingReportId(null);
      return;
    }

    const previewUrl = createTrackedObjectUrl(file);
    const nowIso = new Date().toISOString();
    let replacedTitle = 'document';

    setSavedReports((prev) =>
      prev.map((item) => {
        if (item.id !== replacingReportId) return item;
        replacedTitle = item.docTitle;
        return {
          ...item,
          fileName: file.name,
          fileSize: file.size,
          fileType: getFileTypeLabel(file.name, file.type),
          mimeType: file.type,
          uploadedAt: nowIso,
          savedAt: nowIso,
          status: 'saved',
        };
      })
    );

    setPreviewUrlsById((prev) => ({ ...prev, [replacingReportId]: previewUrl }));

    // Also update staged card if this report belongs to the currently selected patient
    setStagedDocs((prev) => {
      const next = { ...prev };
      Object.keys(next).forEach((key) => {
        if (next[key]?.id === replacingReportId) {
          next[key] = {
            ...next[key],
            fileName: file.name,
            fileSize: file.size,
            fileType: getFileTypeLabel(file.name, file.type),
            mimeType: file.type,
            uploadedAt: nowIso,
            status: 'saved',
            previewUrl,
          };
        }
      });
      return next;
    });

    showNotification('success', `Replaced ${replacedTitle} with "${file.name}".`);
    setReplacingReportId(null);
  };

  const handleDeleteSavedReport = (report) => {
    setSavedReports((prev) => prev.filter((item) => item.id !== report.id));
    setStagedDocs((prev) => {
      if (prev[report.docTypeId]?.id === report.id) {
        const next = { ...prev };
        delete next[report.docTypeId];
        return next;
      }
      return prev;
    });
    showNotification('success', `Deleted "${report.fileName}" from saved clinical reports.`);
  };

  const uploadedCount = Object.keys(stagedDocs).length;
  const filteredReports = useMemo(() => {
    if (historyFilter === 'all') return savedReports;
    return savedReports.filter((r) => r.patientId === selectedPatientId);
  }, [savedReports, historyFilter, selectedPatientId]);

  const lastNotesUpdatedAt = savedNotesByPatient[selectedPatientId]?.updatedAt;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <PageHeader
        title="Clinical Reports & Uploads"
        description="Upload and manage patient clinical assessments and rehabilitation records."
        badge={
          <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            Pre-Analysis Documentation
          </span>
        }
        actions={
          <div className="flex items-center gap-2 text-xs font-semibold text-secondary">
            <span className="rounded-xl border border-border bg-card px-3 py-2 text-main">
              {uploadedCount} / {CLINICAL_DOCUMENT_TYPES.length} Documents Attached
            </span>
          </div>
        }
      />

      {/* Notification Banner */}
      {notification && (
        <div
          role={notification.type === 'error' ? 'alert' : 'status'}
          className={cn(
            'flex items-start justify-between gap-3 rounded-2xl border px-4 py-3.5 text-sm font-medium shadow-sm',
            notification.type === 'error'
              ? 'border-unsafe/35 bg-unsafe/10 text-unsafe'
              : 'border-correct/35 bg-correct/10 text-correct'
          )}
        >
          <div className="flex items-start gap-2.5">
            {notification.type === 'error' ? (
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
            ) : (
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
            )}
            <span>{notification.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setNotification(null)}
            aria-label="Dismiss notification"
            className="rounded-lg p-1 opacity-75 transition-opacity hover:opacity-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Patient Information Section */}
      <Card>
        <CardHeader className="border-b border-border pb-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/12 text-primary">
                <UserCheck className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <CardTitle>Patient Information</CardTitle>
                <CardDescription>
                  Select a patient record to associate uploaded clinical documents before exercise analysis.
                </CardDescription>
              </div>
            </div>

            <div className="w-full sm:w-72">
              <label
                htmlFor="patient-selector"
                className="mb-1 block text-xs font-semibold uppercase tracking-wide text-secondary"
              >
                Select Patient
              </label>
              <select
                id="patient-selector"
                value={selectedPatientId}
                onChange={(e) => {
                  selectPatient(e.target.value);
                  setNotification(null);
                }}
                className="h-11 w-full rounded-xl border border-border bg-app px-3.5 text-sm font-semibold text-main focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
              >
                {patients.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.id} — {p.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </CardHeader>

        <CardContent className="pt-5">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <div className="space-y-1.5">
              <label htmlFor="patient-id" className="text-xs font-semibold text-secondary">
                Patient ID
              </label>
              <input
                id="patient-id"
                type="text"
                value={patientInfo.patientId}
                readOnly
                className="h-11 w-full rounded-xl border border-border bg-muted/60 px-3.5 text-sm font-bold text-primary focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="patient-name" className="text-xs font-semibold text-secondary">
                Patient Name
              </label>
              <input
                id="patient-name"
                type="text"
                value={patientInfo.patientName}
                onChange={(e) =>
                  setPatientInfo((prev) => ({ ...prev, patientName: e.target.value }))
                }
                className="h-11 w-full rounded-xl border border-border bg-app px-3.5 text-sm font-medium text-main focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2 lg:col-span-1">
              <label htmlFor="patient-diagnosis" className="text-xs font-semibold text-secondary">
                Diagnosis / Condition
              </label>
              <input
                id="patient-diagnosis"
                type="text"
                value={patientInfo.diagnosis}
                onChange={(e) =>
                  setPatientInfo((prev) => ({ ...prev, diagnosis: e.target.value }))
                }
                className="h-11 w-full rounded-xl border border-border bg-app px-3.5 text-sm font-medium text-main focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="affected-body-part" className="text-xs font-semibold text-secondary">
                Affected Body Part
              </label>
              <input
                id="affected-body-part"
                type="text"
                value={patientInfo.affectedBodyPart}
                onChange={(e) =>
                  setPatientInfo((prev) => ({ ...prev, affectedBodyPart: e.target.value }))
                }
                className="h-11 w-full rounded-xl border border-border bg-app px-3.5 text-sm font-medium text-main focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="rehab-stage" className="text-xs font-semibold text-secondary">
                Rehabilitation Stage
              </label>
              <input
                id="rehab-stage"
                type="text"
                value={patientInfo.rehabStage}
                onChange={(e) =>
                  setPatientInfo((prev) => ({ ...prev, rehabStage: e.target.value }))
                }
                className="h-11 w-full rounded-xl border border-border bg-app px-3.5 text-sm font-medium text-main focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Clinical Document Upload Cards */}
      <section aria-labelledby="upload-cards-heading" className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2
              id="upload-cards-heading"
              className="font-display text-lg font-bold tracking-tight text-main"
            >
              Clinical Assessment Documents
            </h2>
            <p className="text-sm text-secondary">
              Upload each clinical report separately in PDF, PNG, or JPG format (up to 10 MB per file).
            </p>
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {CLINICAL_DOCUMENT_TYPES.map((docType) => (
            <DocumentUploadCard
              key={docType.id}
              docType={docType}
              uploadedDoc={stagedDocs[docType.id] || null}
              isDragging={draggingDocId === docType.id}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onFileSelect={handleFileForCard}
              onPreview={handleOpenPreview}
              onRemove={handleRemoveFromCard}
            />
          ))}
        </div>
      </section>

      {/* Physiotherapist's Clinical Notes & Action Buttons */}
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle>Physiotherapist&apos;s Clinical Notes</CardTitle>
              <CardDescription>
                Document additional clinical observations, precautions, and patient-specific instructions.
              </CardDescription>
            </div>
            {lastNotesUpdatedAt && (
              <span className="text-xs font-medium text-secondary">
                Last saved: {formatUploadTimestamp(lastNotesUpdatedAt)}
              </span>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-5">
          <div>
            <label htmlFor="clinical-notes" className="sr-only">
              Physiotherapist&apos;s Clinical Notes
            </label>
            <textarea
              id="clinical-notes"
              rows={4}
              value={clinicalNotes}
              onChange={(e) => setClinicalNotes(e.target.value)}
              placeholder="Enter clinical observations, movement precautions, pain thresholds, or patient-specific instructions for upcoming rehabilitation sessions..."
              className="w-full rounded-xl border border-border bg-app p-4 text-sm text-main placeholder:text-secondary/70 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
            <div className="mt-1.5 flex items-center justify-between text-xs text-secondary">
              <span>
                Uploaded documents and notes are stored strictly for clinician reference; no automated
                diagnosis is generated.
              </span>
              <span>{clinicalNotes.length} chars</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
            <div className="flex flex-wrap items-center gap-3">
              <Button onClick={handleSaveClinicalRecords}>
                <Save className="h-4 w-4" aria-hidden="true" />
                <span>Save Clinical Records</span>
              </Button>
              <Button variant="outline" onClick={handleClearAll}>
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Clear All</span>
              </Button>
            </div>

            <Button variant="subtle" onClick={handleViewUploadedReports}>
              <FolderOpen className="h-4 w-4" aria-hidden="true" />
              <span>View Uploaded Reports</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Previously Uploaded Reports Section */}
      <div ref={historySectionRef} className="scroll-mt-24">
        <Card
          className={cn(
            'transition-all',
            highlightHistory && 'ring-2 ring-primary ring-offset-2 ring-offset-app'
          )}
        >
          <CardHeader className="border-b border-border pb-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/12 text-primary">
                  <FileCheck2 className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <CardTitle>Previously Uploaded Reports</CardTitle>
                  <CardDescription>
                    Saved clinical documents and patient record associations.
                  </CardDescription>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setHistoryFilter('selected')}
                  className={cn(
                    'h-9 rounded-full border px-3.5 text-xs font-semibold transition-colors',
                    historyFilter === 'selected'
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'border-border bg-card text-secondary hover:bg-muted hover:text-main'
                  )}
                >
                  Selected Patient ({selectedPatientId})
                </button>
                <button
                  type="button"
                  onClick={() => setHistoryFilter('all')}
                  className={cn(
                    'h-9 rounded-full border px-3.5 text-xs font-semibold transition-colors',
                    historyFilter === 'all'
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'border-border bg-card text-secondary hover:bg-muted hover:text-main'
                  )}
                >
                  All Patients ({savedReports.length})
                </button>
              </div>
            </div>
          </CardHeader>

          <CardContent className="pt-5">
            {/* Hidden file input for replacing directly from the table */}
            <input
              ref={tableReplaceInputRef}
              type="file"
              accept={ACCEPT_ATTR}
              aria-label="Replace uploaded clinical document"
              onChange={handleTableReplaceFile}
              className="sr-only"
            />

            {filteredReports.length === 0 ? (
              <EmptyState
                title="No uploaded reports yet"
                description={
                  historyFilter === 'selected'
                    ? `No clinical documents have been saved for ${patientInfo.patientName || selectedPatientId} yet. Upload documents above and click "Save Clinical Records".`
                    : 'No clinical documents have been saved yet. Upload documents above and click "Save Clinical Records".'
                }
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[720px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-border text-xs font-semibold uppercase tracking-wider text-secondary">
                      <th className="py-3 pr-4">Document Name</th>
                      <th className="px-4 py-3">Patient</th>
                      <th className="px-4 py-3">Upload Date</th>
                      <th className="px-4 py-3">File Type</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="py-3 pl-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {filteredReports.map((report) => {
                      const isPdf = report.fileType === 'PDF';
                      return (
                        <tr
                          key={report.id}
                          className="transition-colors hover:bg-app/70"
                        >
                          <td className="py-3.5 pr-4">
                            <div className="flex items-center gap-3">
                              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                                {isPdf ? (
                                  <FileText className="h-4 w-4" aria-hidden="true" />
                                ) : (
                                  <FileImage className="h-4 w-4" aria-hidden="true" />
                                )}
                              </div>
                              <div className="min-w-0">
                                <p className="font-semibold text-main">{report.docTitle}</p>
                                <p
                                  className="max-w-[240px] truncate text-xs text-secondary"
                                  title={report.fileName}
                                >
                                  {report.fileName} • {formatFileSize(report.fileSize)}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3.5">
                            <p className="font-semibold text-main">{report.patientName}</p>
                            <p className="text-xs font-medium text-primary">{report.patientId}</p>
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5 text-xs text-secondary">
                            {formatUploadTimestamp(report.uploadedAt)}
                          </td>
                          <td className="px-4 py-3.5">
                            <span className="inline-flex items-center rounded-lg border border-border bg-muted/70 px-2.5 py-1 text-xs font-bold text-main">
                              {report.fileType}
                            </span>
                          </td>
                          <td className="px-4 py-3.5">
                            <StatusBadge
                              status={report.status === 'saved' ? 'completed' : 'uploaded'}
                              label={report.status === 'saved' ? 'Saved' : 'Uploaded'}
                            />
                          </td>
                          <td className="py-3.5 pl-4 text-right">
                            <div className="inline-flex items-center justify-end gap-1.5">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleOpenPreview(report)}
                              >
                                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Preview</span>
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleTriggerTableReplace(report.id)}
                              >
                                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Replace</span>
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                aria-label={`Delete ${report.fileName}`}
                                onClick={() => handleDeleteSavedReport(report)}
                                className="text-unsafe hover:bg-unsafe/10 hover:text-unsafe"
                              >
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              </Button>
                            </div>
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
      </div>

      {/* Document Preview Modal */}
      <Modal
        open={Boolean(previewDoc)}
        onClose={() => setPreviewDoc(null)}
        title={previewDoc?.docTitle || 'Document Preview'}
        description={
          previewDoc
            ? `${previewDoc.fileName} • ${formatFileSize(previewDoc.fileSize)} • Patient ${previewDoc.patientId}`
            : ''
        }
        className="max-w-4xl"
      >
        {previewDoc && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-app px-4 py-2.5 text-xs text-secondary">
              <div className="flex flex-wrap items-center gap-3">
                <span>
                  <strong className="text-main">Patient:</strong> {previewDoc.patientName} (
                  {previewDoc.patientId})
                </span>
                <span>
                  <strong className="text-main">Format:</strong> {previewDoc.fileType}
                </span>
                <span>
                  <strong className="text-main">Uploaded:</strong>{' '}
                  {formatUploadTimestamp(previewDoc.uploadedAt)}
                </span>
              </div>
              {previewDoc.previewUrl && (
                <a
                  href={previewDoc.previewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-primary hover:underline"
                >
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Open in New Tab</span>
                </a>
              )}
            </div>

            {previewDoc.previewUrl ? (
              previewDoc.fileType === 'PDF' ? (
                <div className="overflow-hidden rounded-xl border border-border bg-app">
                  <iframe
                    src={previewDoc.previewUrl}
                    title={`Preview of ${previewDoc.fileName}`}
                    className="h-[60vh] w-full"
                  />
                </div>
              ) : (
                <div className="flex max-h-[65vh] items-center justify-center overflow-auto rounded-xl border border-border bg-app p-4">
                  <img
                    src={previewDoc.previewUrl}
                    alt={previewDoc.fileName}
                    className="max-h-[58vh] rounded-lg object-contain"
                  />
                </div>
              )
            ) : (
              <div className="rounded-xl border border-dashed border-border bg-app p-8 text-center">
                <FileText className="mx-auto mb-3 h-10 w-10 text-secondary" aria-hidden="true" />
                <p className="text-sm font-semibold text-main">
                  File preview is unavailable after a browser reload
                </p>
                <p className="mx-auto mt-1 max-w-md text-xs text-secondary">
                  Document metadata and patient associations are preserved locally. Use{' '}
                  <strong>Replace</strong> to re-attach the file if you need to inspect its contents
                  again in this session.
                </p>
              </div>
            )}

            <div className="flex justify-end">
              <Button variant="outline" onClick={() => setPreviewDoc(null)}>
                Close Preview
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
