/**
 * THERAPOSE Video Processing & AI Analysis Service Layer
 * ------------------------------------------------------
 * Keeps video validation, metadata extraction, thumbnail generation,
 * and future AI backend communication cleanly separated from React UI.
 *
 * NOTE: Real AI pose estimation is NOT yet connected. All analysis outputs
 * returned here are clearly labelled simulated placeholders prepared for
 * future FastAPI / PyTorch / MediaPipe integration.
 */

export const VIDEO_PROCESSING_STATES = {
  UPLOADED: 'uploaded',
  READY: 'ready',
  PROCESSING: 'processing',
  COMPLETED: 'completed',
  FAILED: 'failed',
};

export const PROCESSING_STATE_META = {
  uploaded: {
    label: 'Uploaded',
    description: 'Your video has been saved in this session and is awaiting review.',
  },
  ready: {
    label: 'Ready for analysis',
    description: 'Video checks passed. Ready to queue for posture assessment.',
  },
  processing: {
    label: 'Processing',
    description: 'Simulated pose estimation pipeline is preparing placeholder results…',
  },
  completed: {
    label: 'Analysis completed',
    description: 'Demo posture assessment summary is ready to view.',
  },
  failed: {
    label: 'Failed',
    description: 'Demo processing encountered a simulated issue. You can retry safely.',
  },
};

export const SUPPORTED_VIDEO_MIME_TYPES = [
  'video/mp4',
  'video/webm',
  'video/quicktime',
  'video/x-matroska',
  'video/ogg',
];

export const SUPPORTED_VIDEO_EXTENSIONS = ['.mp4', '.webm', '.mov', '.mkv', '.ogv'];

export const MAX_VIDEO_FILE_SIZE_BYTES = 150 * 1024 * 1024; // 150 MB

export const BODY_AREAS = [
  'Knee (Right)',
  'Knee (Left)',
  'Shoulder (Right)',
  'Shoulder (Left)',
  'Lower Back / Lumbar Spine',
  'Hip & Pelvis',
  'Neck / Cervical Spine',
  'Ankle & Balance',
  'Full Body Posture',
];

export function formatBytes(bytes) {
  if (!bytes || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const i = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
  const value = bytes / Math.pow(1024, i);
  return `${value >= 10 || i === 0 ? value.toFixed(0) : value.toFixed(1)} ${units[i]}`;
}

export function formatDuration(seconds) {
  if (seconds === null || seconds === undefined || Number.isNaN(seconds) || !Number.isFinite(seconds)) {
    return '00:00';
  }
  const safe = Math.max(0, Math.round(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

/**
 * Validate a user-selected video file against supported formats and size limit.
 */
export function validateVideoFile(file) {
  if (!file) {
    return { valid: false, error: 'Please choose a video file first.' };
  }

  const nameLower = (file.name || '').toLowerCase();
  const hasValidExt = SUPPORTED_VIDEO_EXTENSIONS.some((ext) => nameLower.endsWith(ext));
  const hasValidMime =
    Boolean(file.type) &&
    (SUPPORTED_VIDEO_MIME_TYPES.includes(file.type) || file.type.startsWith('video/'));

  if (!hasValidMime && !hasValidExt) {
    return {
      valid: false,
      error: `This file format is not supported. Please choose an ${SUPPORTED_VIDEO_EXTENSIONS.join(', ').toUpperCase()} video.`,
    };
  }

  if (file.size === 0) {
    return {
      valid: false,
      error: 'The selected video file appears to be empty. Please try another file.',
    };
  }

  if (file.size > MAX_VIDEO_FILE_SIZE_BYTES) {
    return {
      valid: false,
      error: `This video is ${formatBytes(file.size)}, which exceeds the ${formatBytes(MAX_VIDEO_FILE_SIZE_BYTES)} demo upload limit.`,
    };
  }

  return { valid: true, error: null };
}

/**
 * Pick the best MIME type supported by the current browser's MediaRecorder.
 */
export function getPreferredRecorderMimeType() {
  if (typeof window === 'undefined' || typeof window.MediaRecorder === 'undefined') {
    return '';
  }
  const candidates = [
    'video/webm;codecs=vp9,opus',
    'video/webm;codecs=vp8,opus',
    'video/webm',
    'video/mp4',
  ];
  return candidates.find((type) => window.MediaRecorder.isTypeSupported(type)) || '';
}

/**
 * Extract duration and dimensions from a local video Blob/File.
 * Always cleans up its temporary object URL.
 */
export function extractVideoMetadata(fileOrBlob) {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(fileOrBlob);
    const video = document.createElement('video');
    video.preload = 'metadata';
    video.muted = true;
    video.playsInline = true;

    let settled = false;
    const finish = (meta) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      video.onloadedmetadata = null;
      video.onerror = null;
      video.removeAttribute('src');
      video.load();
      URL.revokeObjectURL(url);
      resolve(meta);
    };

    const timer = setTimeout(() => finish({ duration: null, width: null, height: null }), 4000);

    video.onloadedmetadata = () => {
      finish({
        duration: Number.isFinite(video.duration) ? video.duration : null,
        width: video.videoWidth || null,
        height: video.videoHeight || null,
      });
    };

    video.onerror = () => finish({ duration: null, width: null, height: null });
    video.src = url;
  });
}

/**
 * Capture a lightweight JPEG thumbnail data URL from a local video Blob/File.
 * Returns null gracefully if frame decoding is unsupported.
 */
export function generateVideoThumbnail(fileOrBlob) {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(fileOrBlob);
    const video = document.createElement('video');
    video.preload = 'auto';
    video.muted = true;
    video.playsInline = true;

    let settled = false;
    const finish = (result) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      video.onloadeddata = null;
      video.onseeked = null;
      video.onerror = null;
      video.removeAttribute('src');
      video.load();
      URL.revokeObjectURL(url);
      resolve(result);
    };

    const timer = setTimeout(() => finish(null), 5000);

    const drawFrame = () => {
      try {
        const canvas = document.createElement('canvas');
        const targetWidth = 480;
        const ratio = video.videoWidth && video.videoHeight ? video.videoHeight / video.videoWidth : 9 / 16;
        canvas.width = targetWidth;
        canvas.height = Math.round(targetWidth * ratio);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        finish(canvas.toDataURL('image/jpeg', 0.72));
      } catch {
        finish(null);
      }
    };

    video.onloadeddata = () => {
      if (video.duration && Number.isFinite(video.duration) && video.duration > 0.6) {
        video.currentTime = Math.min(0.8, video.duration / 3);
      } else {
        drawFrame();
      }
    };

    video.onseeked = drawFrame;
    video.onerror = () => finish(null);
    video.src = url;
  });
}

/**
 * Produce realistic, clearly labelled simulated posture analysis results.
 * Used ONLY in demo mode until the AI vision backend endpoint is configured.
 */
export function buildSimulatedAnalysisResult({ exerciseName = 'Exercise', bodyArea = 'Knee (Right)', notes = '' }) {
  const areaLower = bodyArea.toLowerCase();
  const isShoulder = areaLower.includes('shoulder');
  const isSpine = areaLower.includes('spine') || areaLower.includes('back') || areaLower.includes('lumbar');

  if (isSpine) {
    return {
      isDemoPlaceholder: true,
      modelName: 'THERAPOSE Pose Pipeline (Simulated Placeholder)',
      analyzedAt: new Date().toISOString(),
      postureStatus: 'unsafe',
      overallScore: 58,
      poseConfidence: 91,
      activeJoint: 'Lumbar Spine',
      kneeAngle: 78,
      shoulderAngle: 76,
      spineTilt: 17,
      reps: {
        detected: 6,
        target: 10,
        complete: 4,
        partial: 2,
      },
      jointMeasurements: [
        { label: 'Lumbar Spine Tilt', value: '17°', target: '< 8°', status: 'unsafe', note: 'Excessive forward rounding detected in demo trace.' },
        { label: 'Hip Hinge Angle', value: '62°', target: '70° – 90°', status: 'adjust', note: 'Slightly shallow hip bend during reach.' },
        { label: 'Shoulder Level', value: '82°', target: '75° – 95°', status: 'correct', note: 'Shoulders stayed evenly balanced.' },
        { label: 'Symmetry Index', value: '71%', target: '> 85%', status: 'unsafe', note: 'Left-right load shifted during late reps.' },
      ],
      correctIndicators: [
        'Steady breathing cadence maintained at the start of the movement.',
        'Both feet stayed firmly planted on the floor throughout.',
      ],
      adjustmentIndicators: [
        'Engage abdominal muscles gently before starting each repetition.',
        'Pause 2 seconds between repetitions to reset spine posture.',
      ],
      unsafeWarnings: [
        'Simulated lumbar flexion exceeded safe demo threshold (17° vs < 8° target). Review with physiotherapist before continuing.',
      ],
      aiFeedback: [
        {
          status: 'unsafe',
          title: 'Reduce lower-back bending',
          message: 'Placeholder feedback: A slight spine rounding pattern was simulated in repetitions 4–6. Try moving through a smaller, pain-free range.',
        },
        {
          status: 'adjust',
          title: 'Use gentle chair support',
          message: 'Keep your chest comfortably lifted and hinge softly from your hips instead of rounding your waist.',
        },
        {
          status: 'ai',
          title: 'Clinician Review Recommended',
          message: 'Connect a live AI vision backend to verify true landmark angles prior to clinical guidance.',
        },
      ],
      summary: `Simulated analysis for ${exerciseName} (${bodyArea}) indicates 4 steady repetitions and 2 repetitions needing safety review due to forward spinal rounding.${notes ? ' User notes were attached for clinician context.' : ''}`,
    };
  }

  if (isShoulder) {
    return {
      isDemoPlaceholder: true,
      modelName: 'THERAPOSE Pose Pipeline (Simulated Placeholder)',
      analyzedAt: new Date().toISOString(),
      postureStatus: 'adjust',
      overallScore: 76,
      poseConfidence: 93,
      activeJoint: 'Right Shoulder',
      kneeAngle: 92,
      shoulderAngle: 102,
      spineTilt: 8,
      reps: {
        detected: 8,
        target: 8,
        complete: 6,
        partial: 2,
      },
      jointMeasurements: [
        { label: 'Shoulder Elevation', value: '102°', target: '85° – 120°', status: 'correct', note: 'Smooth upward reach within comfortable range.' },
        { label: 'Upper Trapezius Lift', value: '11°', target: '< 6°', status: 'adjust', note: 'Mild shrugging appeared above 90° elevation.' },
        { label: 'Elbow Alignment', value: '158°', target: '150° – 170°', status: 'correct', note: 'Arm stayed nicely extended during slide.' },
        { label: 'Trunk Lean', value: '8°', target: '< 6°', status: 'adjust', note: 'Small lean away from active shoulder.' },
      ],
      correctIndicators: [
        'Consistent slow tempo across all 8 repetitions.',
        'Good wrist and forearm contact maintained during the upward glide.',
      ],
      adjustmentIndicators: [
        'Relax the top of your shoulder downward as your arm passes chest height.',
        'Keep your torso tall and avoid leaning back near peak height.',
      ],
      unsafeWarnings: [],
      aiFeedback: [
        {
          status: 'correct',
          title: 'Encouraging mobility gain',
          message: 'Placeholder feedback: Smooth shoulder elevation reached 102° with calm, controlled lowering.',
        },
        {
          status: 'adjust',
          title: 'Relax shoulder shrugging',
          message: 'On the final 2 repetitions, your shoulder lifted slightly toward your ear. Stop just before tension builds.',
        },
        {
          status: 'ai',
          title: 'Demo Processing Notice',
          message: 'Values shown are simulated placeholders ready to be replaced by live BlazePose / PyTorch keypoints.',
        },
      ],
      summary: `Simulated analysis for ${exerciseName} (${bodyArea}) logged 8 repetitions (6 aligned, 2 showing mild shoulder shrug). Great control overall—focus on keeping shoulders relaxed.${notes ? ' Attached notes recorded.' : ''}`,
    };
  }

  return {
    isDemoPlaceholder: true,
    modelName: 'THERAPOSE Pose Pipeline (Simulated Placeholder)',
    analyzedAt: new Date().toISOString(),
    postureStatus: 'correct',
    overallScore: 91,
    poseConfidence: 95,
    activeJoint: bodyArea.includes('Left') ? 'Left Knee' : 'Right Knee',
    kneeAngle: 112,
    shoulderAngle: 86,
    spineTilt: 3,
    reps: {
      detected: 10,
      target: 10,
      complete: 9,
      partial: 1,
    },
    jointMeasurements: [
      { label: 'Knee Flexion / Extension', value: '112°', target: '95° – 120°', status: 'correct', note: 'Smooth controlled reach inside target zone.' },
      { label: 'Hip Alignment', value: '90°', target: '85° – 98°', status: 'correct', note: 'Pelvis stayed level with no hiking.' },
      { label: 'Spine Lateral Tilt', value: '3°', target: '< 8°', status: 'correct', note: 'Upright, relaxed posture maintained.' },
      { label: 'Movement Tempo', value: '3.2s', target: '2.5s – 4.0s', status: 'correct', note: 'Calm pace ideal for joint recovery.' },
    ],
    correctIndicators: [
      'Knee tracked cleanly in line with hip and ankle on 9 of 10 repetitions.',
      'Gentle 3-second hold achieved without locking the knee joint.',
      'Upright, comfortable upper-body posture throughout the entire clip.',
    ],
    adjustmentIndicators: [
      'Final repetition lowered slightly faster than earlier reps—keep lowering slowly.',
    ],
    unsafeWarnings: [],
    aiFeedback: [
      {
        status: 'correct',
        title: 'Strong, steady alignment',
        message: 'Placeholder feedback: Joint angles remained comfortably within the Week 6 target window for nearly the entire session.',
      },
      {
        status: 'adjust',
        title: 'Slow the final repetition',
        message: 'Take a calm 3 seconds to bring your foot back down on the last rep for even better control.',
      },
      {
        status: 'ai',
        title: 'Placeholder Model Note',
        message: 'No live video frames were sent to an AI server. Connect the configured API endpoint for real pose estimation.',
      },
    ],
    summary: `Simulated analysis for ${exerciseName} (${bodyArea}) indicates an encouraging 91% alignment score across 10 repetitions with zero unsafe movement warnings.${notes ? ' User notes saved with this assessment.' : ''}`,
  };
}

/**
 * Future Backend Adapter:
 * When VITE_AI_VISION_API is configured, replace the simulated timeout
 * with a multipart POST upload to your FastAPI / Supabase Edge Function.
 */
export async function submitVideoForAnalysis(submission, { onStageChange } = {}) {
  const endpoint = import.meta.env.VITE_AI_VISION_API;

  if (endpoint && submission.file) {
    // Architectural placeholder for live backend integration:
    // const formData = new FormData();
    // formData.append('video', submission.file);
    // formData.append('exerciseName', submission.exerciseName);
    // formData.append('bodyArea', submission.bodyArea);
    // formData.append('patientId', submission.patientId);
    // return fetch(`${endpoint}/analyze-video`, { method: 'POST', body: formData }).then(r => r.json());
  }

  // Demo simulation sequence: Uploaded -> Ready -> Processing -> Completed
  onStageChange?.(VIDEO_PROCESSING_STATES.UPLOADED);
  await delay(450);
  onStageChange?.(VIDEO_PROCESSING_STATES.READY);
  await delay(550);
  onStageChange?.(VIDEO_PROCESSING_STATES.PROCESSING);
  await delay(1400);

  return {
    status: VIDEO_PROCESSING_STATES.COMPLETED,
    results: buildSimulatedAnalysisResult({
      exerciseName: submission.exerciseName,
      bodyArea: submission.bodyArea,
      notes: submission.notes,
    }),
  };
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
