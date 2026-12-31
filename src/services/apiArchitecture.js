/**
 * THERAPOSE Future Integration Architecture Layer
 * ------------------------------------------------
 * This service layer prepares clean adapters for:
 * 1. Supabase (Auth, PostgreSQL patient records, Storage for X-rays)
 * 2. AI Posture & X-ray Inference API (FastAPI / PyTorch / MediaPipe)
 * 3. IoT Wearable Telemetry Stream (MQTT / WebSockets / BLE Gateway)
 *
 * Currently running in DEMO MODE using fictional demonstration data.
 */

export const INTEGRATION_CONFIG = {
  mode: 'DEMO_PROTOTYPE',
  supabase: {
    url: import.meta.env.VITE_SUPABASE_URL || 'not-configured',
    anonKeyConfigured: Boolean(import.meta.env.VITE_SUPABASE_ANON_KEY),
    status: 'Placeholder (Demo Local Storage)',
  },
  aiVision: {
    endpoint: import.meta.env.VITE_AI_VISION_API || 'not-configured',
    model: 'PoseNet / MediaPipe BlazePose (Planned)',
    status: 'Simulated Preview',
  },
  iotGateway: {
    brokerUrl: import.meta.env.VITE_IOT_WS_URL || 'not-configured',
    protocol: 'BLE / MQTT IMU + FSR Sensors (Planned)',
    status: 'Simulated Telemetry',
  },
};

export const dataService = {
  async fetchPatients(demoPatients) {
    // Future: return supabase.from('patients').select('*')
    return Promise.resolve(demoPatients);
  },

  async submitPostureFrame() {
    // Future: POST frame/keypoints to FastAPI posture model
    return Promise.resolve({
      demo: true,
      message: 'Simulated AI posture telemetry — connect vision backend for live inference.',
    });
  },

  async uploadXrayForScreening(file) {
    // Future: Upload to Supabase Storage + trigger radiology screening model
    return Promise.resolve({
      demo: true,
      fileName: file?.name || 'sample-xray.png',
      note: 'Demo preview only. No clinical X-ray diagnosis is performed.',
    });
  },

  async uploadExerciseVideo({ file, exerciseName, bodyArea, patientId }) {
    // Future: Upload video to Supabase Storage, insert row in `video_submissions`,
    // and trigger FastAPI / MediaPipe pose estimation worker.
    return Promise.resolve({
      demo: true,
      fileName: file?.name || 'recorded-exercise.webm',
      exerciseName,
      bodyArea,
      patientId,
      note: 'Simulated upload only. Connect VITE_AI_VISION_API for real inference.',
    });
  },
};
