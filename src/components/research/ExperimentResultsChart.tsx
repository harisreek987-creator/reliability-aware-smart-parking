import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ErrorBar,
  ResponsiveContainer,
} from 'recharts';
import { SCENARIO_CHART_DATA, ScenarioChartPoint } from '../../data/experimentData';

// Design token colours
const COLOR_BASELINE = '#64748B';   // slate-500 / light-surface-container-highest
const COLOR_RA = '#0097A7';         // teal-accent
const GRID_COLOR = '#E2E8F0';

type TooltipProps = {
  active?: boolean;
  payload?: Array<{ name: string; value: number; color: string }>;
  label?: string;
};

function ChartTooltip({ active, payload, label }: TooltipProps) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-light-outline-variant rounded-md p-3 text-xs font-mono shadow-lg">
      <p className="font-label text-light-on-surface mb-1">{label}</p>
      {payload.map((p) => (
        <p key={p.name} style={{ color: p.color }}>
          {p.name}: {p.value.toFixed(4)}
        </p>
      ))}
    </div>
  );
}

interface ChartProps {
  data: ScenarioChartPoint[];
}

function FvrChart({ data }: ChartProps) {
  const chartData = data.map((d) => ({
    name: SCENARIO_CHART_DATA.find(s => s.scenarioId === d.scenarioId)?.label ?? d.scenarioId,
    Baseline: d.baseFvr,
    'Reliability-Aware': d.raFvr,
    baseErr: [[0], [d.baseFvrSd]] as [[number], [number]],
    raErr: [[0], [d.raFvrSd]] as [[number], [number]],
  }));

  return (
    <div>
      <p className="text-sm font-label text-light-on-surface-variant mb-2">
        False-Vacant Rate (FVR) — lower is better
      </p>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 40 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={GRID_COLOR} />
          <XAxis dataKey="name" tick={{ fontSize: 10 }} angle={-30} textAnchor="end" interval={0} />
          <YAxis tickFormatter={(v) => `${(v * 100).toFixed(0)}%`} tick={{ fontSize: 10 }} />
          <Tooltip content={<ChartTooltip />} />
          <Legend wrapperStyle={{ fontSize: 11 }} />
          <Bar dataKey="Baseline" fill={COLOR_BASELINE} maxBarSize={28}>
            <ErrorBar dataKey="baseErr" width={4} strokeWidth={1.5} stroke={COLOR_BASELINE} />
          </Bar>
          <Bar dataKey="Reliability-Aware" fill={COLOR_RA} maxBarSize={28}>
            <ErrorBar dataKey="raErr" width={4} strokeWidth={1.5} stroke={COLOR_RA} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

function F1Chart({ data }: ChartProps) {
  const chartData = data.map((d) => ({
    name: d.label,
    Baseline: d.baseF1,
    'Reliability-Aware': d.raF1,
    baseErr: [[0], [d.baseF1Sd]] as [[number], [number]],
    raErr: [[0], [d.raF1Sd]] as [[number], [number]],
  }));

  return (
    <div>
      <p className="text-sm font-label text-light-on-surface-variant mb-2">
        F1-Score — higher is better
      </p>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 40 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={GRID_COLOR} />
          <XAxis dataKey="name" tick={{ fontSize: 10 }} angle={-30} textAnchor="end" interval={0} />
          <YAxis domain={[0.6, 1.0]} tickFormatter={(v) => `${(v * 100).toFixed(0)}%`} tick={{ fontSize: 10 }} />
          <Tooltip content={<ChartTooltip />} />
          <Legend wrapperStyle={{ fontSize: 11 }} />
          <Bar dataKey="Baseline" fill={COLOR_BASELINE} maxBarSize={28}>
            <ErrorBar dataKey="baseErr" width={4} strokeWidth={1.5} stroke={COLOR_BASELINE} />
          </Bar>
          <Bar dataKey="Reliability-Aware" fill={COLOR_RA} maxBarSize={28}>
            <ErrorBar dataKey="raErr" width={4} strokeWidth={1.5} stroke={COLOR_RA} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

function CoverageChart({ data }: ChartProps) {
  const chartData = data.map((d) => ({
    name: d.label,
    Baseline: d.baseCoverage,
    'Reliability-Aware': d.raCoverage,
  }));

  return (
    <div>
      <p className="text-sm font-label text-light-on-surface-variant mb-2">
        Coverage (%) — % of spaces with a recommendation
      </p>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 40 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={GRID_COLOR} />
          <XAxis dataKey="name" tick={{ fontSize: 10 }} angle={-30} textAnchor="end" interval={0} />
          <YAxis domain={[60, 101]} tickFormatter={(v) => `${v.toFixed(0)}%`} tick={{ fontSize: 10 }} />
          <Tooltip content={<ChartTooltip />} />
          <Legend wrapperStyle={{ fontSize: 11 }} />
          <Bar dataKey="Baseline" fill={COLOR_BASELINE} maxBarSize={28} />
          <Bar dataKey="Reliability-Aware" fill={COLOR_RA} maxBarSize={28} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

function LatencyChart({ data }: ChartProps) {
  const chartData = data.map((d) => ({
    name: d.label,
    Baseline: d.baseLatency,
    'Reliability-Aware': d.raLatency,
    baseErr: [[0], [d.baseLatencySd]] as [[number], [number]],
    raErr: [[0], [d.raLatencySd]] as [[number], [number]],
  }));

  return (
    <div>
      <p className="text-sm font-label text-light-on-surface-variant mb-2">
        Update Latency (ticks) — lower is better
      </p>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 40 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={GRID_COLOR} />
          <XAxis dataKey="name" tick={{ fontSize: 10 }} angle={-30} textAnchor="end" interval={0} />
          <YAxis tick={{ fontSize: 10 }} />
          <Tooltip content={<ChartTooltip />} />
          <Legend wrapperStyle={{ fontSize: 11 }} />
          <Bar dataKey="Baseline" fill={COLOR_BASELINE} maxBarSize={28}>
            <ErrorBar dataKey="baseErr" width={4} strokeWidth={1.5} stroke={COLOR_BASELINE} />
          </Bar>
          <Bar dataKey="Reliability-Aware" fill={COLOR_RA} maxBarSize={28}>
            <ErrorBar dataKey="raErr" width={4} strokeWidth={1.5} stroke={COLOR_RA} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

function MisleadingChart({ data }: ChartProps) {
  const chartData = data.map((d) => ({
    name: d.label,
    Baseline: d.baseMisleading,
    'Reliability-Aware': d.raMisleading,
    baseErr: [[0], [d.baseMisleadingSd]] as [[number], [number]],
    raErr: [[0], [d.raMisleadingSd]] as [[number], [number]],
  }));

  return (
    <div>
      <p className="text-sm font-label text-light-on-surface-variant mb-2">
        Misleading Recommendations — lower is better
      </p>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 40 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={GRID_COLOR} />
          <XAxis dataKey="name" tick={{ fontSize: 10 }} angle={-30} textAnchor="end" interval={0} />
          <YAxis tick={{ fontSize: 10 }} />
          <Tooltip content={<ChartTooltip />} />
          <Legend wrapperStyle={{ fontSize: 11 }} />
          <Bar dataKey="Baseline" fill={COLOR_BASELINE} maxBarSize={28}>
            <ErrorBar dataKey="baseErr" width={4} strokeWidth={1.5} stroke={COLOR_BASELINE} />
          </Bar>
          <Bar dataKey="Reliability-Aware" fill={COLOR_RA} maxBarSize={28}>
            <ErrorBar dataKey="raErr" width={4} strokeWidth={1.5} stroke={COLOR_RA} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export const ExperimentResultsChart: React.FC = () => {
  return (
    <section
      id="experiment-results-charts"
      className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md"
    >
      <h2 className="font-headline text-xl text-navy mb-1">
        Experimental Results
      </h2>
      <p className="text-sm text-light-on-surface-variant mb-4">
        Means ± sample standard deviations from 35 completed runs (5 seeds × 7 scenarios, 300 ticks each).
        OCCUPIED is the positive class. Error bars show ±1 SD.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <FvrChart data={SCENARIO_CHART_DATA} />
        <F1Chart data={SCENARIO_CHART_DATA} />
        <CoverageChart data={SCENARIO_CHART_DATA} />
        <LatencyChart data={SCENARIO_CHART_DATA} />
        <div className="md:col-span-2">
          <MisleadingChart data={SCENARIO_CHART_DATA} />
        </div>
      </div>
    </section>
  );
};
