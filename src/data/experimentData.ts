/**
 * Pre-processed experiment results derived verbatim from results/experiment_summary.csv.
 * All values are actual means and sample standard deviations from 35 completed runs
 * (5 seeds × 7 scenario configurations, 300 ticks each).
 * DO NOT fabricate or edit these values manually.
 */

export type Pipeline = 'baseline' | 'reliabilityAware';

export interface ScenarioMetricRow {
  scenarioId: string;
  pipeline: Pipeline;
  fvrMean: number;
  fvrSd: number;
  precisionMean: number;
  precisionSd: number;
  recallMean: number;
  recallSd: number;
  f1Mean: number;
  f1Sd: number;
  coverageMean: number;
  coverageSd: number;
  latencyMean: number;
  latencySd: number;
  misleadingMean: number;
  misleadingSd: number;
}

/** Human-readable labels for each scenario */
export const SCENARIO_LABELS: Record<string, string> = {
  S1: 'S1 (3% noise)',
  S2_5: 'S2 (5% noise)',
  S2_10: 'S2 (10% noise)',
  S2_15: 'S2 (15% noise)',
  S2_25: 'S2 (25% noise)',
  S3: 'S3 (Global outage)',
  S4: 'S4 (Zone B outage)',
};

/** Short x-axis tick labels */
export const SCENARIO_SHORT_LABELS: Record<string, string> = {
  S1: 'S1\n3%',
  S2_5: 'S2\n5%',
  S2_10: 'S2\n10%',
  S2_15: 'S2\n15%',
  S2_25: 'S2\n25%',
  S3: 'S3\nGlobal',
  S4: 'S4\nZone B',
};

/**
 * Verbatim from results/experiment_summary.csv (14 data rows).
 * Ordered baseline then reliabilityAware per scenario.
 */
export const EXPERIMENT_ROWS: ScenarioMetricRow[] = [
  // S1 — 3% detection error rate, no outage
  { scenarioId: 'S1', pipeline: 'baseline',         fvrMean: 0.0304, fvrSd: 0.0010, precisionMean: 0.9641, precisionSd: 0.0235, recallMean: 0.9696, recallSd: 0.0010, f1Mean: 0.9668, f1Sd: 0.0119, coverageMean: 100.00, coverageSd: 0.00, latencyMean: 0.03, latencySd: 0.01, misleadingMean: 10.60, misleadingSd: 2.70 },
  { scenarioId: 'S1', pipeline: 'reliabilityAware',  fvrMean: 0.0291, fvrSd: 0.0104, precisionMean: 0.9729, precisionSd: 0.0094, recallMean: 0.9709, recallSd: 0.0104, f1Mean: 0.9719, f1Sd: 0.0099, coverageMean: 99.99,  coverageSd: 0.01, latencyMean: 1.20, latencySd: 0.06, misleadingMean: 2.00,  misleadingSd: 2.12 },
  // S2_5 — 5% detection error rate, no outage
  { scenarioId: 'S2_5', pipeline: 'baseline',       fvrMean: 0.0510, fvrSd: 0.0025, precisionMean: 0.9399, precisionSd: 0.0358, recallMean: 0.9490, recallSd: 0.0025, f1Mean: 0.9441, f1Sd: 0.0184, coverageMean: 100.00, coverageSd: 0.00, latencyMean: 0.04, latencySd: 0.01, misleadingMean: 15.80, misleadingSd: 6.42 },
  { scenarioId: 'S2_5', pipeline: 'reliabilityAware', fvrMean: 0.0312, fvrSd: 0.0096, precisionMean: 0.9730, precisionSd: 0.0091, recallMean: 0.9687, recallSd: 0.0097, f1Mean: 0.9709, f1Sd: 0.0093, coverageMean: 99.98,  coverageSd: 0.01, latencyMean: 1.24, latencySd: 0.05, misleadingMean: 4.00,  misleadingSd: 2.83 },
  // S2_10 — 10% detection error rate, no outage
  { scenarioId: 'S2_10', pipeline: 'baseline',      fvrMean: 0.1028, fvrSd: 0.0032, precisionMean: 0.8837, precisionSd: 0.0667, recallMean: 0.8972, recallSd: 0.0032, f1Mean: 0.8894, f1Sd: 0.0353, coverageMean: 100.00, coverageSd: 0.00, latencyMean: 0.14, latencySd: 0.02, misleadingMean: 30.20, misleadingSd: 12.36 },
  { scenarioId: 'S2_10', pipeline: 'reliabilityAware', fvrMean: 0.0388, fvrSd: 0.0111, precisionMean: 0.9667, precisionSd: 0.0141, recallMean: 0.9612, recallSd: 0.0111, f1Mean: 0.9639, f1Sd: 0.0126, coverageMean: 99.97,  coverageSd: 0.02, latencyMean: 1.41, latencySd: 0.04, misleadingMean: 3.80,  misleadingSd: 2.68 },
  // S2_15 — 15% detection error rate, no outage
  { scenarioId: 'S2_15', pipeline: 'baseline',      fvrMean: 0.1551, fvrSd: 0.0048, precisionMean: 0.8273, precisionSd: 0.0908, recallMean: 0.8449, recallSd: 0.0048, f1Mean: 0.8340, f1Sd: 0.0477, coverageMean: 100.00, coverageSd: 0.00, latencyMean: 0.18, latencySd: 0.03, misleadingMean: 37.40, misleadingSd: 13.45 },
  { scenarioId: 'S2_15', pipeline: 'reliabilityAware', fvrMean: 0.0457, fvrSd: 0.0130, precisionMean: 0.9569, precisionSd: 0.0134, recallMean: 0.9543, recallSd: 0.0130, f1Mean: 0.9556, f1Sd: 0.0131, coverageMean: 99.96,  coverageSd: 0.03, latencyMean: 1.54, latencySd: 0.08, misleadingMean: 5.60,  misleadingSd: 4.51 },
  // S2_25 — 25% detection error rate, no outage
  { scenarioId: 'S2_25', pipeline: 'baseline',      fvrMean: 0.2517, fvrSd: 0.0040, precisionMean: 0.7265, precisionSd: 0.1282, recallMean: 0.7483, recallSd: 0.0040, f1Mean: 0.7325, f1Sd: 0.0683, coverageMean: 100.00, coverageSd: 0.00, latencyMean: 0.36, latencySd: 0.05, misleadingMean: 57.80, misleadingSd: 20.07 },
  { scenarioId: 'S2_25', pipeline: 'reliabilityAware', fvrMean: 0.0711, fvrSd: 0.0192, precisionMean: 0.9369, precisionSd: 0.0264, recallMean: 0.9288, recallSd: 0.0192, f1Mean: 0.9328, f1Sd: 0.0218, coverageMean: 99.94,  coverageSd: 0.03, latencyMean: 2.02, latencySd: 0.04, misleadingMean: 9.20,  misleadingSd: 4.15 },
  // S3 — 10% error rate, global outage ticks 100–160
  { scenarioId: 'S3', pipeline: 'baseline',         fvrMean: 0.1652, fvrSd: 0.0261, precisionMean: 0.8424, precisionSd: 0.0681, recallMean: 0.8348, recallSd: 0.0261, f1Mean: 0.8374, f1Sd: 0.0377, coverageMean: 100.00, coverageSd: 0.00, latencyMean: 1.77, latencySd: 0.55, misleadingMean: 25.80, misleadingSd: 10.01 },
  { scenarioId: 'S3', pipeline: 'reliabilityAware',  fvrMean: 0.0310, fvrSd: 0.0086, precisionMean: 0.9682, precisionSd: 0.0121, recallMean: 0.9632, recallSd: 0.0085, f1Mean: 0.9657, f1Sd: 0.0102, coverageMean: 79.43,  coverageSd: 0.05, latencyMean: 4.12, latencySd: 0.78, misleadingMean: 3.00,  misleadingSd: 2.35 },
  // S4 — 10% error rate, Zone B outage ticks 100–160
  { scenarioId: 'S4', pipeline: 'baseline',         fvrMean: 0.1263, fvrSd: 0.0115, precisionMean: 0.8665, precisionSd: 0.0663, recallMean: 0.8737, recallSd: 0.0115, f1Mean: 0.8689, f1Sd: 0.0325, coverageMean: 100.00, coverageSd: 0.00, latencyMean: 0.77, latencySd: 0.23, misleadingMean: 25.80, misleadingSd: 10.01 },
  { scenarioId: 'S4', pipeline: 'reliabilityAware',  fvrMean: 0.0384, fvrSd: 0.0114, precisionMean: 0.9663, precisionSd: 0.0144, recallMean: 0.9598, recallSd: 0.0114, f1Mean: 0.9630, f1Sd: 0.0128, coverageMean: 94.20,  coverageSd: 0.06, latencyMean: 2.39, latencySd: 0.35, misleadingMean: 3.60,  misleadingSd: 2.07 },
];

/** Unique ordered scenario IDs */
export const SCENARIO_IDS = ['S1', 'S2_5', 'S2_10', 'S2_15', 'S2_25', 'S3', 'S4'] as const;
export type ScenarioId = (typeof SCENARIO_IDS)[number];

/** Helper: get baseline row for a scenario */
export function getBaselineRow(scenarioId: string): ScenarioMetricRow {
  const row = EXPERIMENT_ROWS.find(
    (r) => r.scenarioId === scenarioId && r.pipeline === 'baseline'
  );
  if (!row) throw new Error(`No baseline row for ${scenarioId}`);
  return row;
}

/** Helper: get RA row for a scenario */
export function getRaRow(scenarioId: string): ScenarioMetricRow {
  const row = EXPERIMENT_ROWS.find(
    (r) => r.scenarioId === scenarioId && r.pipeline === 'reliabilityAware'
  );
  if (!row) throw new Error(`No RA row for ${scenarioId}`);
  return row;
}

/**
 * Chart-friendly combined rows: one entry per scenario with both baseline and RA values.
 * Used by grouped bar charts.
 */
export interface ScenarioChartPoint {
  scenarioId: string;
  label: string;
  baseFvr: number;      baseFvrSd: number;
  raFvr: number;        raFvrSd: number;
  baseF1: number;       baseF1Sd: number;
  raF1: number;         raF1Sd: number;
  baseCoverage: number; baseCoverageSd: number;
  raCoverage: number;   raCoverageSd: number;
  baseLatency: number;  baseLatencySd: number;
  raLatency: number;    raLatencySd: number;
  baseMisleading: number; baseMisleadingSd: number;
  raMisleading: number;   raMisleadingSd: number;
  basePrecision: number;  basePrecisionSd: number;
  raPrecision: number;    raPrecisionSd: number;
}

export const SCENARIO_CHART_DATA: ScenarioChartPoint[] = SCENARIO_IDS.map((id) => {
  const b = getBaselineRow(id);
  const r = getRaRow(id);
  return {
    scenarioId: id,
    label: SCENARIO_LABELS[id],
    baseFvr: b.fvrMean,         baseFvrSd: b.fvrSd,
    raFvr: r.fvrMean,           raFvrSd: r.fvrSd,
    baseF1: b.f1Mean,           baseF1Sd: b.f1Sd,
    raF1: r.f1Mean,             raF1Sd: r.f1Sd,
    baseCoverage: b.coverageMean, baseCoverageSd: b.coverageSd,
    raCoverage: r.coverageMean,   raCoverageSd: r.coverageSd,
    baseLatency: b.latencyMean,   baseLatencySd: b.latencySd,
    raLatency: r.latencyMean,     raLatencySd: r.latencySd,
    baseMisleading: b.misleadingMean, baseMisleadingSd: b.misleadingSd,
    raMisleading: r.misleadingMean,   raMisleadingSd: r.misleadingSd,
    basePrecision: b.precisionMean,   basePrecisionSd: b.precisionSd,
    raPrecision: r.precisionMean,     raPrecisionSd: r.precisionSd,
  };
});
