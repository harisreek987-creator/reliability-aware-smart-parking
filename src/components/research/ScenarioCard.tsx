import React from 'react';
import { getBaselineRow, getRaRow, SCENARIO_LABELS } from '../../data/experimentData';

interface ScenarioSpec {
  id: string;
  detectionError: string;
  outage: string;
  ticks: string;
  seeds: string;
}

const SCENARIO_SPECS: ScenarioSpec[] = [
  { id: 'S1',    detectionError: '3%',  outage: 'None',                        ticks: '300', seeds: '5' },
  { id: 'S2_5',  detectionError: '5%',  outage: 'None',                        ticks: '300', seeds: '5' },
  { id: 'S2_10', detectionError: '10%', outage: 'None',                        ticks: '300', seeds: '5' },
  { id: 'S2_15', detectionError: '15%', outage: 'None',                        ticks: '300', seeds: '5' },
  { id: 'S2_25', detectionError: '25%', outage: 'None',                        ticks: '300', seeds: '5' },
  { id: 'S3',    detectionError: '10%', outage: 'Global outage ticks 100–160', ticks: '300', seeds: '5' },
  { id: 'S4',    detectionError: '10%', outage: 'Zone B outage ticks 100–160', ticks: '300', seeds: '5' },
];

function interpretScenario(id: string): { headline: string; detail: string } {
  switch (id) {
    case 'S1':
      return {
        headline: 'Minimal noise — near-equivalent performance.',
        detail:
          'At 3% detection error, both pipelines achieve high F1 (≈97%). RA reduces misleading recommendations by ~5× (10.6→2.0) at the cost of a minor latency increase (0.03→1.20 ticks). Coverage is effectively identical (99.99%).',
      };
    case 'S2_5':
      return {
        headline: 'Modest noise — RA advantage emerges.',
        detail:
          'FVR increases ~1.7× for Baseline (5.1%) while RA holds at 3.1%. RA misleading recommendations drop from 15.8 to 4.0 on average, with no meaningful coverage penalty.',
      };
    case 'S2_10':
      return {
        headline: 'Moderate noise — large FVR divergence.',
        detail:
          'Baseline FVR reaches 10.3% vs RA at 3.9%. Baseline misleading recommendations average 30.2 vs RA at 3.8. The RA F1 (96.4%) substantially exceeds Baseline (88.9%).',
      };
    case 'S2_15':
      return {
        headline: 'High noise — significant Baseline degradation.',
        detail:
          'Baseline FVR climbs to 15.5%, misleading recommendations to 37.4. RA limits FVR to 4.6% and misleading to 5.6, maintaining F1 at 95.6% vs Baseline 83.4%.',
      };
    case 'S2_25':
      return {
        headline: 'Severe noise — RA filters aggressively.',
        detail:
          'At 25% error rate Baseline FVR hits 25.2% and 57.8 misleading recommendations. RA holds FVR at 7.1% and misleading at 9.2, though latency rises to 2.0 ticks and coverage dips to 99.94%.',
      };
    case 'S3':
      return {
        headline: 'Global outage — RA withholds unverified spaces; coverage drops.',
        detail:
          'The reliability-aware filter withholds spaces whose state cannot be re-verified after recovery. Coverage falls to 79.43% (vs Baseline 100%) while FVR drops dramatically from 16.5% to 3.1%. This is the core reliability–coverage trade-off: RA never recommends unverified spaces even when that means fewer recommendations.',
      };
    case 'S4':
      return {
        headline: 'Zone B outage — partial coverage reduction.',
        detail:
          'Only Zone B spaces are withheld during the outage. RA coverage is 94.20% (Baseline 100%). FVR reduces from 12.6% to 3.8%, misleading from 25.8 to 3.6. Zones A and C remain fully covered throughout.',
      };
    default:
      return { headline: '', detail: '' };
  }
}

function MetricCell({ label, base, ra, lowerBetter = false }: { label: string; base: string; ra: string; lowerBetter?: boolean }) {
  return (
    <div className="flex justify-between text-xs font-mono py-1 border-b border-light-outline-variant last:border-0">
      <span className="text-light-on-surface-variant w-32 shrink-0">{label}</span>
      <span className="text-light-on-surface w-20 text-center">{base}</span>
      <span className={`w-20 text-center font-semibold ${lowerBetter ? 'text-available' : 'text-teal-accent'}`}>{ra}</span>
    </div>
  );
}

interface ScenarioCardProps {
  spec: ScenarioSpec;
}

function ScenarioCard({ spec }: ScenarioCardProps) {
  const b = getBaselineRow(spec.id);
  const r = getRaRow(spec.id);
  const { headline, detail } = interpretScenario(spec.id);

  const fmtPct = (v: number, sd: number) => `${(v * 100).toFixed(2)}% ±${(sd * 100).toFixed(2)}`;
  const fmtCov = (v: number, sd: number) => `${v.toFixed(2)}% ±${sd.toFixed(2)}`;
  const fmtLat = (v: number, sd: number) => `${v.toFixed(2)} ±${sd.toFixed(2)} t`;
  const fmtMis = (v: number, sd: number) => `${v.toFixed(1)} ±${sd.toFixed(1)}`;

  return (
    <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4">
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div>
          <span className="inline-block font-mono text-xs bg-navy text-white px-2 py-0.5 rounded mb-1">
            {spec.id}
          </span>
          <h3 className="font-headline text-base text-navy">{SCENARIO_LABELS[spec.id]}</h3>
        </div>
        <div className="text-right text-xs text-light-on-surface-variant font-mono">
          <div>{spec.detectionError} error</div>
          {spec.outage !== 'None' && (
            <div className="text-stale">{spec.outage}</div>
          )}
        </div>
      </div>

      {/* Conditions */}
      <div className="flex gap-3 text-xs font-mono text-light-on-surface-variant mb-3">
        <span>Ticks: {spec.ticks}</span>
        <span>Seeds: {spec.seeds}</span>
        <span>Outage: {spec.outage}</span>
      </div>

      {/* Measured results table */}
      <div className="mb-3">
        <div className="flex justify-between text-xs font-label text-light-on-surface-variant mb-1">
          <span className="w-32">Metric (mean±SD)</span>
          <span className="w-20 text-center text-light-on-surface">Baseline</span>
          <span className="w-20 text-center text-teal-accent">RA</span>
        </div>
        <MetricCell label="FVR" base={fmtPct(b.fvrMean, b.fvrSd)} ra={fmtPct(r.fvrMean, r.fvrSd)} lowerBetter />
        <MetricCell label="F1" base={fmtPct(b.f1Mean, b.f1Sd)} ra={fmtPct(r.f1Mean, r.f1Sd)} />
        <MetricCell label="Precision" base={fmtPct(b.precisionMean, b.precisionSd)} ra={fmtPct(r.precisionMean, r.precisionSd)} />
        <MetricCell label="Recall" base={fmtPct(b.recallMean, b.recallSd)} ra={fmtPct(r.recallMean, r.recallSd)} />
        <MetricCell label="Coverage" base={fmtCov(b.coverageMean, b.coverageSd)} ra={fmtCov(r.coverageMean, r.coverageSd)} />
        <MetricCell label="Latency" base={fmtLat(b.latencyMean, b.latencySd)} ra={fmtLat(r.latencyMean, r.latencySd)} lowerBetter />
        <MetricCell label="Misleading" base={fmtMis(b.misleadingMean, b.misleadingSd)} ra={fmtMis(r.misleadingMean, r.misleadingSd)} lowerBetter />
      </div>

      {/* Interpretation note */}
      <div className="bg-light-surface-container border border-light-outline-variant rounded px-3 py-2 text-xs text-light-on-surface-variant">
        <span className="font-semibold text-navy block mb-0.5">Interpretation</span>
        <span className="font-semibold">{headline}</span> {detail}
      </div>
    </div>
  );
}

export const ScenarioAnalysis: React.FC = () => {
  return (
    <section id="scenario-analysis" className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md">
      <h2 className="font-headline text-xl text-navy mb-1">Scenario Analysis</h2>
      <p className="text-sm text-light-on-surface-variant mb-4">
        Per-scenario breakdown of experimental conditions and measured outcomes.
        Measured results are computed from actual simulation runs; interpretations are qualitative summaries.
      </p>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {SCENARIO_SPECS.map((spec) => (
          <ScenarioCard key={spec.id} spec={spec} />
        ))}
      </div>
    </section>
  );
};
