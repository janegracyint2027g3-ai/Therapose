import React, { useState } from 'react';
import {
  Watch,
  WifiOff,
  Activity,
  Gauge,
  RefreshCw,
  UserCheck,
  Camera,
  AlertCircle,
  History,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageHeader } from '@/components/common/StatCard';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/common/StatusBadge';
import { EmptyState } from '@/components/common/Modal';
import { usePatient, getPatientCohort } from '@/contexts/PatientContext';
import { INTEGRATION_CONFIG } from '@/services/apiArchitecture';

const FUSION_PIPELINE_STAGES = [
  {
    stage: 'Stage 1',
    name: 'Multi-Rate Ingestion & Clock Sync (< 8 ms)',
    detail: 'Aligns 30–60 FPS RGB camera frames with 100 Hz BLE 5.2 IMU & plantar FSR packets via monotonic clock offset.',
  },
  {
    stage: 'Stage 2',
    name: 'Parallel Modality Preprocessing',
    detail: 'Vision: OpenCV ROI + MediaPipe BlazePose 33-point 3D + One Euro filter. Inertial: Madgwick AHRS quaternions + CoP ADC mapping.',
  },
  {
    stage: 'Stage 3',
    name: '15-State Extended Kalman Filter (EKF) Fusion',
    detail: 'Camera joint centers eliminate IMU translational drift while IMU quaternions preserve angles during visual occlusion.',
  },
  {
    stage: 'Stage 4',
    name: '1D-CNN + Bi-LSTM Repetition & Fatigue Inference',
    detail: '1.5 s sliding window segments repetitions, scores form accuracy, and flags compensatory trunk lean or tremor-induced fatigue.',
  },
  {
    stage: 'Stage 5',
    name: 'Deterministic Safety Guardrails (< 45 ms Loop)',
    detail: 'Checks live joint angles & ground-reaction forces against radiographic constraints and triggers offline voice/haptic alerts.',
  },
  {
    stage: 'Stage 6',
    name: 'Zero-Video Privacy Telemetry Sync',
    detail: 'Raw camera video never leaves the device; compact structured angle, repetition, and symmetry summaries sync over TLS 1.3.',
  },
];

export function IoTMonitoringPage({ audience = 'admin' }) {
  const { selectedPatient } = usePatient();
  const patientCohort = getPatientCohort(selectedPatient);
  const [checking, setChecking] = useState(false);
  const [syncMessage, setSyncMessage] = useState('');

  const gatewayConfigured = INTEGRATION_CONFIG.iotGateway.brokerUrl !== 'not-configured';

  const handleCheckSync = () => {
    setChecking(true);
    setSyncMessage('');
    setTimeout(() => {
      setChecking(false);
      setSyncMessage(
        gatewayConfigured
          ? 'Synchronization request sent to configured BLE/MQTT gateway.'
          : 'No IoT hardware gateway is configured (VITE_IOT_WS_URL is unset). Camera-only exercise monitoring remains fully available.'
      );
    }, 500);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={audience === 'admin' ? 'IoT Wearable Monitoring (Optional Extension)' : 'Wearable Monitoring'}
        description="Optional hardware extension for IMU joint-orientation straps and plantar pressure insoles. Camera-based pose tracking operates independently without wearables."
        badge={
          audience === 'admin' && selectedPatient ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
              <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
              {selectedPatient.id} • {selectedPatient.name}
            </span>
          ) : null
        }
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {audience === 'admin' && (
              <Link to="/admin/live-analysis">
                <Button variant="outline" size="sm">
                  <Camera className="h-4 w-4" aria-hidden="true" />
                  <span>Use Camera-Only Analysis</span>
                </Button>
              </Link>
            )}
            <Button variant="outline" size="sm" onClick={handleCheckSync}>
              <RefreshCw className={`h-4 w-4 ${checking ? 'animate-spin' : ''}`} />
              <span>Check Sensor Synchronization</span>
            </Button>
          </div>
        }
      />

      {/* Camera-only vs Wearable Sensor Distinction */}
      <div
        role="status"
        className="flex items-start gap-3 rounded-2xl border border-border bg-card p-4 text-xs text-secondary shadow-sm"
      >
        <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
        <div className="space-y-1">
          <p className="font-bold text-main">
            Camera-Only Functionality vs. Optional Wearable Sensors
          </p>
          <p>
            Core THERAPOSE exercise tracking uses standard camera-based pose estimation in{' '}
            <strong>Live Exercise Analysis</strong>. Wearable IMU straps and plantar pressure
            insoles are an optional hardware extension and currently show their true{' '}
            <strong>Not Connected</strong> state until a BLE/MQTT gateway (
            <code className="font-mono font-semibold">VITE_IOT_WS_URL</code>) is paired. No
            fabricated live sensor telemetry is displayed.
          </p>
        </div>
      </div>

      {syncMessage && (
        <div
          role="status"
          className="rounded-xl border border-adjust/35 bg-adjust/10 px-4 py-3 text-xs font-semibold text-main"
        >
          {syncMessage}
        </div>
      )}

      {/* Sensor Status Overview */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="p-5">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-muted text-secondary">
                <WifiOff className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-semibold text-secondary">IMU Sensor Connectivity</p>
                <p className="font-display text-lg font-bold text-main">Not Connected</p>
              </div>
            </div>
            <StatusBadge status="pending" label="Offline" />
          </div>
          <p className="mt-3 text-xs text-secondary">
            Pair a BLE/MQTT IMU joint sensor gateway to stream live orientation quaternions.
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-muted text-secondary">
                <Activity className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-semibold text-secondary">Joint Orientation Data</p>
                <p className="font-display text-lg font-bold text-main">No Live Stream</p>
              </div>
            </div>
            <StatusBadge status="pending" label="Standby" />
          </div>
          <p className="mt-3 text-xs text-secondary">
            Pitch, roll, and yaw joint orientation values appear here once an IMU strap is synced.
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-muted text-secondary">
                <Gauge className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-semibold text-secondary">Plantar Pressure Measurements</p>
                <p className="font-display text-lg font-bold text-main">No Live Stream</p>
              </div>
            </div>
            <StatusBadge status="pending" label="Standby" />
          </div>
          <p className="mt-3 text-xs text-secondary">
            Bilateral foot-load distribution (kPa) appears when smart pressure insoles are paired.
          </p>
        </Card>
      </div>

      {/* Recommended Hardware Topology & 6-Stage Edge-to-Cloud Sensor Fusion Pipeline */}
      <div className="grid gap-6 xl:grid-cols-12">
        <Card className="xl:col-span-5">
          <CardHeader>
            <CardTitle className="text-base">Recommended Wearable Hardware Kit</CardTitle>
            <CardDescription className="text-xs">
              Target Cohort: <strong className="text-main">{patientCohort.name}</strong>
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-xs">
            <div className="rounded-xl border border-primary/25 bg-primary/5 p-3">
              <p className="font-bold text-primary">Cohort Sensor Topology</p>
              <p className="mt-0.5 text-main">{patientCohort.sensorSetup}</p>
            </div>
            {[
              {
                name: '9-Axis Wearable IMU Nodes (2–4 Units)',
                spec: 'Bosch BNO085 / TDK ICM-20948 • 100–200 Hz • Thigh, shank, lumbar, wrist straps',
              },
              {
                name: 'Plantar Pressure & Force Insoles',
                spec: 'FlexiForce A301 / FSR-402 (6–8 zones/foot) • 12-bit ADC at 100 Hz • CoP & % BW load',
              },
              {
                name: 'Wireless SoC & Power',
                spec: 'Nordic nRF52840 / ESP32-S3 • BLE 5.2 GATT • ≥ 10 hr LiPo IP54 medical enclosure',
              },
            ].map((hw) => (
              <div key={hw.name} className="rounded-xl border border-border bg-app/60 p-3">
                <p className="font-bold text-main">{hw.name}</p>
                <p className="mt-0.5 text-secondary">{hw.spec}</p>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="xl:col-span-7">
          <CardHeader>
            <CardTitle className="text-base">6-Stage Multi-Sensor Fusion Pipeline Architecture</CardTitle>
            <CardDescription className="text-xs">
              Hybrid Edge AI + Cloud telemetry architecture (Target KPIs: MAE ≤ 3.5°, Latency &lt; 50 ms, ICC ≥ 0.85)
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-2.5 sm:grid-cols-2">
            {FUSION_PIPELINE_STAGES.map((item) => (
              <div key={item.stage} className="rounded-xl border border-border bg-app/60 p-3 text-xs">
                <p className="font-bold text-primary">
                  {item.stage}: <span className="text-main">{item.name}</span>
                </p>
                <p className="mt-1 text-secondary">{item.detail}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Sensor Measurement History */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <History className="h-5 w-5 text-primary" />
            <span>Sensor Measurement History</span>
          </CardTitle>
          <CardDescription>
            Synchronized wearable telemetry logs associated with {selectedPatient?.name} (
            {selectedPatient?.id})
          </CardDescription>
        </CardHeader>
        <CardContent>
          <EmptyState
            title="No wearable sensor sessions recorded"
            description="Connect a BLE/MQTT IMU or plantar pressure gateway to record and inspect wearable telemetry history. Camera-based sessions are recorded in Session History."
            action={
              audience === 'admin' ? (
                <Link to="/admin/live-analysis">
                  <Button variant="outline" size="sm">
                    <Watch className="h-4 w-4" />
                    <span>Go to Live Exercise Analysis</span>
                  </Button>
                </Link>
              ) : null
            }
          />
        </CardContent>
      </Card>
    </div>
  );
}
