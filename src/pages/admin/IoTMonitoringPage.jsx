import React, { useMemo, useState } from 'react';
import { Watch, Wifi, WifiOff, BatteryCharging, Activity, Gauge, RefreshCw, UserCheck } from 'lucide-react';
import { PageHeader, DemoBanner, StatCard } from '@/components/common/StatCard';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/common/StatusBadge';
import { SensorTelemetryChart } from '@/components/dashboard/Charts';
import { IOT_TELEMETRY_SERIES } from '@/services/demoData';
import { usePatient, getPatientAffectedBodyPart } from '@/contexts/PatientContext';

const DEVICES = [
  {
    id: 'TP-IMU-04',
    name: 'Right Knee IMU Strap',
    patient: 'Ramesh Krishnan',
    connected: true,
    battery: '86%',
    signal: 'Strong BLE',
    reading: '112° flexion • Smooth',
    status: 'correct',
  },
  {
    id: 'TP-FSR-09',
    name: 'Smart Pressure Insole (Pair)',
    patient: 'Ramesh Krishnan',
    connected: true,
    battery: '74%',
    signal: 'Strong BLE',
    reading: '49 kPa • Balanced 51/49',
    status: 'correct',
  },
  {
    id: 'TP-IMU-12',
    name: 'Shoulder Motion Patch',
    patient: 'Lakshmi Narayanan',
    connected: true,
    battery: '52%',
    signal: 'Moderate BLE',
    reading: '96° abduction • Mild drift',
    status: 'adjust',
  },
  {
    id: 'TP-IMU-07',
    name: 'Lumbar Posture Belt Sensor',
    patient: 'Karthik Venkataraman',
    connected: false,
    battery: '18%',
    signal: 'Disconnected',
    reading: 'Last sync: Yesterday 09:00 AM',
    status: 'unsafe',
  },
];

export function IoTMonitoringPage({ audience = 'admin' }) {
  const { selectedPatient } = usePatient();
  const [refreshing, setRefreshing] = useState(false);
  const [scope, setScope] = useState('selected'); // 'selected' | 'all'

  const patientSpecificDevices = useMemo(() => {
    if (!selectedPatient) return DEVICES;
    const matched = DEVICES.filter((d) => d.patient === selectedPatient.name);
    if (matched.length > 0) return matched;
    const bodyPart = getPatientAffectedBodyPart(selectedPatient);
    return [
      {
        id: `TP-IMU-${selectedPatient.id.slice(-2)}`,
        name: `${bodyPart} IMU Motion Strap`,
        patient: selectedPatient.name,
        connected: Boolean(selectedPatient.wearableConnected),
        battery: selectedPatient.wearableConnected ? '82%' : '—',
        signal: selectedPatient.wearableConnected ? 'Strong BLE' : 'Offline',
        reading: selectedPatient.assessments?.[0]
          ? `${selectedPatient.assessments[0].angle} • ${selectedPatient.assessments[0].summary}`
          : `Last session: ${selectedPatient.lastSession}`,
        status: selectedPatient.postureStatus || 'correct',
      },
    ];
  }, [selectedPatient]);

  const visibleDevices =
    audience === 'patient'
      ? DEVICES.filter((d) => d.patient === 'Ramesh Krishnan')
      : scope === 'selected'
      ? patientSpecificDevices
      : DEVICES;

  const connectedCount = visibleDevices.filter((d) => d.connected).length;
  const peakAngleDisplay =
    audience === 'admin' && scope === 'selected' && selectedPatient?.assessments?.[0]?.angle
      ? selectedPatient.assessments[0].angle
      : '112°';
  const stabilityDisplay =
    audience === 'admin' && scope === 'selected' && selectedPatient?.adherence
      ? `${selectedPatient.adherence}%`
      : '94%';

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 600);
  };

  return (
    <div className="space-y-6">
      <DemoBanner message="Sensor charts and wearable connectivity represent simulated telemetry placeholders for future BLE/MQTT hardware integration." />

      <PageHeader
        title={audience === 'admin' ? 'IoT Wearable Monitoring' : 'Wearable Monitoring'}
        description={
          audience === 'admin' && selectedPatient
            ? `Monitoring simulated wearables for ${selectedPatient.name} (${selectedPatient.id}) — ${selectedPatient.condition}.`
            : 'Track simulated IMU joint-angle straps, foot pressure insoles, battery health, and wireless connectivity.'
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
          <div className="flex flex-wrap items-center gap-2">
            {audience === 'admin' && (
              <>
                <button
                  type="button"
                  onClick={() => setScope('selected')}
                  className={`h-9 rounded-full border px-3.5 text-xs font-semibold transition-colors ${
                    scope === 'selected'
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'border-border bg-card text-secondary hover:bg-muted hover:text-main'
                  }`}
                >
                  Selected Patient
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
                  All Devices
                </button>
              </>
            )}
            <Button variant="outline" onClick={handleRefresh}>
              <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
              <span>Sync Demo Sensors</span>
            </Button>
          </div>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Connected Devices"
          value={`${connectedCount} / ${visibleDevices.length}`}
          subtitle="simulated BLE gateway"
          icon={Wifi}
          accent="correct"
        />
        <StatCard
          title="Latest Joint Angle"
          value={peakAngleDisplay}
          trend="+4° vs last week"
          subtitle={
            audience === 'admin' && selectedPatient
              ? getPatientAffectedBodyPart(selectedPatient)
              : 'right knee IMU'
          }
          icon={Activity}
          accent="primary"
        />
        <StatCard
          title="Avg. Foot Pressure"
          value="47.6 kPa"
          subtitle="symmetrical load"
          icon={Gauge}
          accent="adjust"
        />
        <StatCard
          title="Stability Index"
          value={stabilityDisplay}
          subtitle="AI-assisted smoothing"
          icon={Watch}
          accent="ai"
        />
      </div>

      <Card>
        <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Live Sensor Telemetry (Simulated)</CardTitle>
            <CardDescription>Knee angle (°), foot pressure (kPa), and stability score (%)</CardDescription>
          </div>
          <StatusBadge status="ai" label="Simulated Stream" />
        </CardHeader>
        <CardContent>
          <SensorTelemetryChart data={IOT_TELEMETRY_SERIES} />
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        {visibleDevices.map((d) => (
          <Card key={d.id} className="p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/12 text-primary">
                  <Watch className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="font-display text-base font-bold text-main">{d.name}</h3>
                  <p className="text-xs text-secondary">
                    {d.id} • {d.patient}
                  </p>
                </div>
              </div>
              <StatusBadge status={d.status} showIcon={false} />
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-app p-3 text-xs font-medium">
              <div className="flex items-center gap-1.5 text-main">
                {d.connected ? (
                  <Wifi className="h-4 w-4 text-correct" />
                ) : (
                  <WifiOff className="h-4 w-4 text-unsafe" />
                )}
                <span>{d.signal}</span>
              </div>
              <div className="flex items-center gap-1.5 text-main">
                <BatteryCharging className="h-4 w-4 text-primary" />
                <span>{d.battery}</span>
              </div>
              <div className="truncate text-secondary">{d.connected ? 'Active' : 'Needs charge'}</div>
            </div>
            <p className="mt-3 text-sm font-medium text-main">{d.reading}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}
