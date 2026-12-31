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

function CustomTooltip({ active, payload, label, hint }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-border bg-card p-3 text-xs shadow-lg">
      <p className="mb-1.5 font-bold text-main">{label || payload[0]?.name}</p>
      {payload.map((entry) => (
        <div key={entry.dataKey || entry.name} className="flex items-center gap-2 py-0.5 text-secondary">
          <span
            className="h-2.5 w-2.5 rounded-full"
            style={{ backgroundColor: entry.color || entry.payload?.fill }}
          />
          <span>{entry.name}:</span>
          <strong className="text-main">{entry.value}</strong>
        </div>
      ))}
      {hint && <p className="mt-1.5 border-t border-border pt-1 text-[10px] font-semibold text-primary">{hint}</p>}
    </div>
  );
}

export function AdminWeeklyActivityChart({ data, activeDay, onSelectDay }) {
  const { chartColors } = useTheme();
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          margin={{ top: 10, right: 8, left: -16, bottom: 0 }}
          onClick={(state) => {
            if (onSelectDay && state?.activeLabel) {
              onSelectDay(state.activeLabel);
            }
          }}
          className={onSelectDay ? 'cursor-pointer' : undefined}
        >
          <CartesianGrid strokeDasharray="3 3" stroke={chartColors.grid} vertical={false} />
          <XAxis dataKey="day" stroke={chartColors.secondary} fontSize={12} tickLine={false} axisLine={false} />
          <YAxis stroke={chartColors.secondary} fontSize={12} tickLine={false} axisLine={false} />
          <Tooltip
            content={
              <CustomTooltip hint={onSelectDay ? 'Click a day bar to inspect breakdown' : undefined} />
            }
          />
          <Legend wrapperStyle={{ fontSize: '12px', color: chartColors.secondary }} />
          <Bar dataKey="sessions" name="Completed Sessions" radius={[6, 6, 0, 0]}>
            {data.map((entry) => (
              <Cell
                key={entry.day}
                fill={chartColors.primary}
                fillOpacity={!activeDay || activeDay === entry.day ? 1 : 0.35}
              />
            ))}
          </Bar>
          <Bar dataKey="assessments" name="Reviewed Assessments" radius={[6, 6, 0, 0]}>
            {data.map((entry) => (
              <Cell
                key={entry.day}
                fill={chartColors.ai}
                fillOpacity={!activeDay || activeDay === entry.day ? 1 : 0.35}
              />
            ))}
          </Bar>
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

export function RomProgressChart({ data, activeSessionId, onSelectSession }) {
  const { chartColors } = useTheme();
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={data}
          margin={{ top: 10, right: 12, left: -16, bottom: 0 }}
          onClick={(state) => {
            const payload = state?.activePayload?.[0]?.payload;
            if (onSelectSession && payload?.sessionId) {
              onSelectSession(payload.sessionId);
            }
          }}
          className={onSelectSession ? 'cursor-pointer' : undefined}
        >
          <CartesianGrid strokeDasharray="3 3" stroke={chartColors.grid} vertical={false} />
          <XAxis dataKey="label" stroke={chartColors.secondary} fontSize={12} tickLine={false} axisLine={false} />
          <YAxis stroke={chartColors.secondary} fontSize={12} tickLine={false} axisLine={false} unit="°" />
          <Tooltip
            content={
              <CustomTooltip
                hint={onSelectSession ? 'Click point to drill down into session details' : undefined}
              />
            }
          />
          <Legend wrapperStyle={{ fontSize: '12px' }} />
          <Line
            type="monotone"
            dataKey="measuredRom"
            name="Measured ROM (°)"
            stroke={chartColors.primary}
            strokeWidth={2.5}
            dot={(props) => {
              const { cx, cy, payload } = props;
              const isSelected = activeSessionId && payload?.sessionId === activeSessionId;
              return (
                <circle
                  key={payload?.sessionId || payload?.label}
                  cx={cx}
                  cy={cy}
                  r={isSelected ? 7 : 4.5}
                  fill={isSelected ? chartColors.ai : chartColors.primary}
                  stroke="#ffffff"
                  strokeWidth={2}
                  style={{ cursor: onSelectSession ? 'pointer' : 'default' }}
                  onClick={() => onSelectSession && payload?.sessionId && onSelectSession(payload.sessionId)}
                />
              );
            }}
            activeDot={{ r: 7 }}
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

export function RepetitionPerformanceChart({ data, activeSessionId, onSelectSession }) {
  const { chartColors } = useTheme();
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          margin={{ top: 10, right: 12, left: -16, bottom: 0 }}
          onClick={(state) => {
            const payload = state?.activePayload?.[0]?.payload;
            if (onSelectSession && payload?.sessionId) {
              onSelectSession(payload.sessionId);
            }
          }}
          className={onSelectSession ? 'cursor-pointer' : undefined}
        >
          <CartesianGrid strokeDasharray="3 3" stroke={chartColors.grid} vertical={false} />
          <XAxis dataKey="label" stroke={chartColors.secondary} fontSize={12} tickLine={false} axisLine={false} />
          <YAxis stroke={chartColors.secondary} fontSize={12} tickLine={false} axisLine={false} />
          <Tooltip
            content={
              <CustomTooltip
                hint={onSelectSession ? 'Click bar to drill down into session details' : undefined}
              />
            }
          />
          <Legend wrapperStyle={{ fontSize: '12px' }} />
          <Bar dataKey="prescribedReps" name="Prescribed Reps" radius={[6, 6, 0, 0]}>
            {data.map((entry) => (
              <Cell
                key={entry.sessionId || entry.label}
                fill={chartColors.grid}
                fillOpacity={!activeSessionId || entry.sessionId === activeSessionId ? 1 : 0.4}
              />
            ))}
          </Bar>
          <Bar dataKey="completedReps" name="Completed Reps" radius={[6, 6, 0, 0]}>
            {data.map((entry) => (
              <Cell
                key={entry.sessionId || entry.label}
                fill={
                  activeSessionId && entry.sessionId === activeSessionId
                    ? chartColors.ai
                    : chartColors.primary
                }
                fillOpacity={!activeSessionId || entry.sessionId === activeSessionId ? 1 : 0.45}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function DeviationTrendChart({ data, activeSessionId, onSelectSession }) {
  const { chartColors } = useTheme();
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          margin={{ top: 10, right: 12, left: -16, bottom: 0 }}
          onClick={(state) => {
            const payload = state?.activePayload?.[0]?.payload;
            if (onSelectSession && payload?.sessionId) {
              onSelectSession(payload.sessionId);
            }
          }}
          className={onSelectSession ? 'cursor-pointer' : undefined}
        >
          <CartesianGrid strokeDasharray="3 3" stroke={chartColors.grid} vertical={false} />
          <XAxis dataKey="label" stroke={chartColors.secondary} fontSize={12} tickLine={false} axisLine={false} />
          <YAxis stroke={chartColors.secondary} fontSize={12} tickLine={false} axisLine={false} allowDecimals={false} />
          <Tooltip
            content={
              <CustomTooltip
                hint={onSelectSession ? 'Click bar to drill down into session details' : undefined}
              />
            }
          />
          <Legend wrapperStyle={{ fontSize: '12px' }} />
          <Bar dataKey="deviations" name="Detected Deviations" radius={[6, 6, 0, 0]}>
            {data.map((entry) => (
              <Cell
                key={entry.sessionId || entry.label}
                fill={chartColors.adjust}
                fillOpacity={!activeSessionId || entry.sessionId === activeSessionId ? 1 : 0.4}
              />
            ))}
          </Bar>
          <Bar dataKey="durationMin" name="Session Duration (min)" radius={[6, 6, 0, 0]}>
            {data.map((entry) => (
              <Cell
                key={entry.sessionId || entry.label}
                fill={chartColors.ai}
                fillOpacity={!activeSessionId || entry.sessionId === activeSessionId ? 1 : 0.4}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function CaseloadRegionChart({ data, activeRegion, onSelectRegion }) {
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
            innerRadius={50}
            outerRadius={82}
            paddingAngle={3}
            onClick={(entry) => {
              if (onSelectRegion && entry?.region) {
                onSelectRegion(entry.region);
              }
            }}
            className={onSelectRegion ? 'cursor-pointer' : undefined}
          >
            {data.map((entry, idx) => {
              const isSelected = activeRegion === entry.region;
              return (
                <Cell
                  key={entry.region}
                  fill={palette[idx % palette.length]}
                  fillOpacity={!activeRegion || isSelected ? 1 : 0.35}
                  stroke={isSelected ? '#102A33' : '#ffffff'}
                  strokeWidth={isSelected ? 2.5 : 1}
                />
              );
            })}
          </Pie>
          <Tooltip
            content={
              <CustomTooltip
                hint={onSelectRegion ? 'Click a region slice to filter patients & charts' : undefined}
              />
            }
          />
          <Legend wrapperStyle={{ fontSize: '12px' }} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

export function CommonDeviationsChart({ data, activeDeviation, onSelectDeviation }) {
  const { chartColors } = useTheme();
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 8, right: 16, left: 16, bottom: 0 }}
          onClick={(state) => {
            const payload = state?.activePayload?.[0]?.payload;
            if (onSelectDeviation && payload?.category) {
              onSelectDeviation(payload.category);
            }
          }}
          className={onSelectDeviation ? 'cursor-pointer' : undefined}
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
          <Tooltip
            content={
              <CustomTooltip
                hint={
                  onSelectDeviation ? 'Click a bar to filter patients with this deviation' : undefined
                }
              />
            }
          />
          <Bar dataKey="count" name="Sessions Flagged" radius={[0, 6, 6, 0]}>
            {data.map((entry) => {
              const isSelected = activeDeviation === entry.category;
              return (
                <Cell
                  key={entry.category}
                  fill={isSelected ? chartColors.primary : chartColors.adjust}
                  fillOpacity={!activeDeviation || isSelected ? 1 : 0.35}
                />
              );
            })}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
