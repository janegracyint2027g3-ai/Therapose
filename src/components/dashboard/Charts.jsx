import React from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { useTheme } from '@/contexts/ThemeContext';

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-border bg-card p-3 text-xs shadow-lg">
      <p className="mb-1.5 font-bold text-main">{label}</p>
      {payload.map((entry) => (
        <div key={entry.dataKey} className="flex items-center gap-2 py-0.5 text-secondary">
          <span
            className="h-2.5 w-2.5 rounded-full"
            style={{ backgroundColor: entry.color }}
          />
          <span>{entry.name}:</span>
          <strong className="text-main">{entry.value}</strong>
        </div>
      ))}
    </div>
  );
}

export function AdminWeeklyActivityChart({ data }) {
  const { chartColors } = useTheme();
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 8, left: -16, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={chartColors.grid} vertical={false} />
          <XAxis dataKey="day" stroke={chartColors.secondary} fontSize={12} tickLine={false} axisLine={false} />
          <YAxis stroke={chartColors.secondary} fontSize={12} tickLine={false} axisLine={false} />
          <Tooltip content={<CustomTooltip />} />
          <Legend wrapperStyle={{ fontSize: '12px', color: chartColors.secondary }} />
          <Bar dataKey="sessions" name="Completed Sessions" fill={chartColors.primary} radius={[6, 6, 0, 0]} />
          <Bar dataKey="assessments" name="AI Assessments" fill={chartColors.ai} radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function PatientWeeklyActivityChart({ data }) {
  const { chartColors } = useTheme();
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 8, left: -16, bottom: 0 }}>
          <defs>
            <linearGradient id="primaryGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={chartColors.primary} stopOpacity={0.35} />
              <stop offset="95%" stopColor={chartColors.primary} stopOpacity={0.02} />
            </linearGradient>
            <linearGradient id="aiGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={chartColors.ai} stopOpacity={0.3} />
              <stop offset="95%" stopColor={chartColors.ai} stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke={chartColors.grid} vertical={false} />
          <XAxis dataKey="day" stroke={chartColors.secondary} fontSize={12} tickLine={false} axisLine={false} />
          <YAxis stroke={chartColors.secondary} fontSize={12} tickLine={false} axisLine={false} />
          <Tooltip content={<CustomTooltip />} />
          <Legend wrapperStyle={{ fontSize: '12px' }} />
          <Area
            type="monotone"
            dataKey="minutes"
            name="Active Minutes"
            stroke={chartColors.primary}
            strokeWidth={2.5}
            fill="url(#primaryGrad)"
          />
          <Area
            type="monotone"
            dataKey="postureScore"
            name="Posture Score (%)"
            stroke={chartColors.ai}
            strokeWidth={2.5}
            fill="url(#aiGrad)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function SensorTelemetryChart({ data }) {
  const { chartColors } = useTheme();
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 10, right: 8, left: -16, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={chartColors.grid} vertical={false} />
          <XAxis dataKey="time" stroke={chartColors.secondary} fontSize={12} tickLine={false} axisLine={false} />
          <YAxis stroke={chartColors.secondary} fontSize={12} tickLine={false} axisLine={false} />
          <Tooltip content={<CustomTooltip />} />
          <Legend wrapperStyle={{ fontSize: '12px' }} />
          <Line
            type="monotone"
            dataKey="kneeAngle"
            name="Knee Angle (°)"
            stroke={chartColors.primary}
            strokeWidth={2.5}
            dot={{ r: 4 }}
          />
          <Line
            type="monotone"
            dataKey="footPressure"
            name="Foot Pressure (kPa)"
            stroke={chartColors.adjust}
            strokeWidth={2.5}
            dot={{ r: 4 }}
          />
          <Line
            type="monotone"
            dataKey="stability"
            name="Stability Score (%)"
            stroke={chartColors.correct}
            strokeWidth={2.5}
            dot={{ r: 4 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function RomProgressChart({ data }) {
  const { chartColors } = useTheme();
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={chartColors.grid} vertical={false} />
          <XAxis dataKey="label" stroke={chartColors.secondary} fontSize={12} tickLine={false} axisLine={false} />
          <YAxis stroke={chartColors.secondary} fontSize={12} tickLine={false} axisLine={false} unit="°" />
          <Tooltip content={<CustomTooltip />} />
          <Legend wrapperStyle={{ fontSize: '12px' }} />
          <Line
            type="monotone"
            dataKey="measuredRom"
            name="Measured ROM (°)"
            stroke={chartColors.primary}
            strokeWidth={2.5}
            dot={{ r: 4 }}
          />
          <Line
            type="monotone"
            dataKey="prescribedRom"
            name="Prescribed Target (°)"
            stroke={chartColors.secondary}
            strokeDasharray="5 5"
            strokeWidth={2}
            dot={{ r: 3 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function RepetitionPerformanceChart({ data }) {
  const { chartColors } = useTheme();
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={chartColors.grid} vertical={false} />
          <XAxis dataKey="label" stroke={chartColors.secondary} fontSize={12} tickLine={false} axisLine={false} />
          <YAxis stroke={chartColors.secondary} fontSize={12} tickLine={false} axisLine={false} />
          <Tooltip content={<CustomTooltip />} />
          <Legend wrapperStyle={{ fontSize: '12px' }} />
          <Bar dataKey="prescribedReps" name="Prescribed Reps" fill={chartColors.grid} radius={[6, 6, 0, 0]} />
          <Bar dataKey="completedReps" name="Completed Reps" fill={chartColors.primary} radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function DeviationTrendChart({ data }) {
  const { chartColors } = useTheme();
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={chartColors.grid} vertical={false} />
          <XAxis dataKey="label" stroke={chartColors.secondary} fontSize={12} tickLine={false} axisLine={false} />
          <YAxis stroke={chartColors.secondary} fontSize={12} tickLine={false} axisLine={false} allowDecimals={false} />
          <Tooltip content={<CustomTooltip />} />
          <Legend wrapperStyle={{ fontSize: '12px' }} />
          <Bar dataKey="deviations" name="Detected Deviations" fill={chartColors.adjust} radius={[6, 6, 0, 0]} />
          <Bar dataKey="durationMin" name="Session Duration (min)" fill={chartColors.ai} radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function CaseloadRegionChart({ data }) {
  const { chartColors } = useTheme();
  const palette = [
    chartColors.primary,
    chartColors.ai,
    chartColors.correct,
    chartColors.adjust,
    chartColors.unsafe,
  ];

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey="count"
            nameKey="region"
            cx="50%"
            cy="50%"
            innerRadius={52}
            outerRadius={84}
            paddingAngle={3}
          >
            {data.map((entry, idx) => (
              <Cell key={entry.region} fill={palette[idx % palette.length]} />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
          <Legend wrapperStyle={{ fontSize: '12px' }} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

export function CommonDeviationsChart({ data }) {
  const { chartColors } = useTheme();
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 8, right: 16, left: 16, bottom: 0 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke={chartColors.grid} horizontal={false} />
          <XAxis
            type="number"
            allowDecimals={false}
            stroke={chartColors.secondary}
            fontSize={12}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            type="category"
            dataKey="category"
            width={118}
            stroke={chartColors.secondary}
            fontSize={11}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip content={<CustomTooltip />} />
          <Bar
            dataKey="count"
            name="Sessions Flagged"
            fill={chartColors.adjust}
            radius={[0, 6, 6, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
