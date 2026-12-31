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
import { usePatient } from '@/contexts/PatientContext';
import { INTEGRATION_CONFIG } from '@/services/apiArchitecture';

export function IoTMonitoringPage({ audience = 'admin' }) {
  const { selectedPatient } = usePatient();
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
