import { DEFAULT_EXPERIMENT_TICKS, EXPERIMENT_SEEDS } from './constants';
import { MetricsTracker } from './metrics';
import {
  getDualRecommendations,
  MisleadingRecommendationTracker,
} from './recommendations';
import { SimulationEngine } from './simulation';
import {
  DriverRole,
  ExperimentScenarioConfig,
  ExperimentScenarioId,
  MetricSummaryStats,
  OutageWindow,
  PipelineMetrics,
  PipelineSummaryStats,
  ScenarioExperimentResult,
  SeedRunResult,
  ZoneId,
} from './types';

export const PLANNED_SCENARIOS: readonly ExperimentScenarioConfig[] = [
  {
    id: 'S1',
    name: 'S1 — Baseline Calibration',
    description: '3% detection error, no outage, 300 ticks',
    detectionErrorRate: 0.03,
    totalTicks: DEFAULT_EXPERIMENT_TICKS,
    globalOutageWindow: null,
    zoneOutageWindows: {},
    status: 'planned',
  },
  {
    id: 'S2_5',
    name: 'S2 (5%) — Noise Sensitivity',
    description: '5% detection error, no outage, 300 ticks',
    detectionErrorRate: 0.05,
    totalTicks: DEFAULT_EXPERIMENT_TICKS,
    globalOutageWindow: null,
    zoneOutageWindows: {},
    status: 'planned',
  },
  {
    id: 'S2_10',
    name: 'S2 (10%) — Noise Sensitivity',
    description: '10% detection error, no outage, 300 ticks',
    detectionErrorRate: 0.10,
    totalTicks: DEFAULT_EXPERIMENT_TICKS,
    globalOutageWindow: null,
    zoneOutageWindows: {},
    status: 'planned',
  },
  {
    id: 'S2_15',
    name: 'S2 (15%) — Noise Sensitivity',
    description: '15% detection error, no outage, 300 ticks',
    detectionErrorRate: 0.15,
    totalTicks: DEFAULT_EXPERIMENT_TICKS,
    globalOutageWindow: null,
    zoneOutageWindows: {},
    status: 'planned',
  },
  {
    id: 'S2_25',
    name: 'S2 (25%) — Noise Sensitivity',
    description: '25% detection error, no outage, 300 ticks',
    detectionErrorRate: 0.25,
    totalTicks: DEFAULT_EXPERIMENT_TICKS,
    globalOutageWindow: null,
    zoneOutageWindows: {},
    status: 'planned',
  },
  {
    id: 'S3',
    name: 'S3 — Global Outage Stress Test',
    description: '10% detection error, global outage ticks 100–160, 300 ticks',
    detectionErrorRate: 0.10,
    totalTicks: DEFAULT_EXPERIMENT_TICKS,
    globalOutageWindow: { startTick: 100, endTick: 160 },
    zoneOutageWindows: {},
    status: 'planned',
  },
  {
    id: 'S4',
    name: 'S4 — Zone B Camera Failure Test',
    description: '10% detection error, Zone B outage ticks 100–160, 300 ticks',
    detectionErrorRate: 0.10,
    totalTicks: DEFAULT_EXPERIMENT_TICKS,
    globalOutageWindow: null,
    zoneOutageWindows: { B: { startTick: 100, endTick: 160 } },
    status: 'planned',
  },
] as const;

function isTickInWindow(tick: number, window: OutageWindow | null | undefined): boolean {
  if (!window) return false;
  return tick >= window.startTick && tick <= window.endTick;
}

export function getScenarioConfig(id: ExperimentScenarioId): ExperimentScenarioConfig {
  const found = PLANNED_SCENARIOS.find((s) => s.id === id);
  if (!found) {
    throw new Error(`Unknown experiment scenario id: ${id}`);
  }
  return found;
}

export function runSingleSeedExperiment(
  scenario: ExperimentScenarioConfig,
  seed: number,
  driverRole: DriverRole = 'student'
): SeedRunResult {
  const engine = new SimulationEngine(seed);
  const initialGt = engine.getGroundTruth().getState().occupancy;
  const metricsTracker = new MetricsTracker(initialGt);
  const baseMisleadingTracker = new MisleadingRecommendationTracker();
  const raMisleadingTracker = new MisleadingRecommendationTracker();

  for (let tick = 1; tick <= scenario.totalTicks; tick++) {
    const globalOutage = isTickInWindow(tick, scenario.globalOutageWindow);
    const zoneOutages: Record<ZoneId, boolean> = {
      A: isTickInWindow(tick, scenario.zoneOutageWindows.A),
      B: isTickInWindow(tick, scenario.zoneOutageWindows.B),
      C: isTickInWindow(tick, scenario.zoneOutageWindows.C),
    };

    const tickResult = engine.tick({
      detectionErrorRate: scenario.detectionErrorRate,
      globalOutage,
      zoneOutages,
    });

    const recs = getDualRecommendations(
      tickResult.baseline,
      tickResult.reliabilityAware,
      driverRole,
      tick
    );

    const baseMisleadingEvent = baseMisleadingTracker.evaluateTick(
      recs.baseline,
      tickResult.groundTruth.occupancy
    );
    const raMisleadingEvent = raMisleadingTracker.evaluateTick(
      recs.reliabilityAware,
      tickResult.groundTruth.occupancy
    );

    metricsTracker.recordTick(
      tick,
      tickResult.groundTruth.occupancy,
      tickResult.baseline,
      tickResult.reliabilityAware,
      baseMisleadingEvent,
      raMisleadingEvent
    );
  }

  return {
    seed,
    scenarioId: scenario.id,
    totalTicks: scenario.totalTicks,
    driverRole,
    metrics: metricsTracker.getMetrics(),
  };
}

export function computeMetricStats(values: Array<number | null>): MetricSummaryStats {
  const defined = values.filter((v): v is number => v !== null && Number.isFinite(v));
  const n = defined.length;
  if (n === 0) {
    return { mean: null, stdDev: null, definedCount: 0 };
  }

  const mean = defined.reduce((acc, v) => acc + v, 0) / n;
  if (n === 1) {
    return { mean, stdDev: 0, definedCount: 1 };
  }

  // Sample standard deviation across runs
  const variance =
    defined.reduce((acc, v) => acc + (v - mean) * (v - mean), 0) / (n - 1);
  return {
    mean,
    stdDev: Math.sqrt(variance),
    definedCount: n,
  };
}

function summarizePipelineRuns(runs: PipelineMetrics[]): PipelineSummaryStats {
  return {
    precision: computeMetricStats(runs.map((r) => r.precision)),
    recall: computeMetricStats(runs.map((r) => r.recall)),
    f1: computeMetricStats(runs.map((r) => r.f1)),
    fvr: computeMetricStats(runs.map((r) => r.fvr)),
    rolling30Fvr: computeMetricStats(runs.map((r) => r.rolling30Fvr)),
    coverage: computeMetricStats(runs.map((r) => r.coverage)),
    updateLatency: computeMetricStats(runs.map((r) => r.updateLatency)),
    misleadingRecommendations: computeMetricStats(
      runs.map((r) => r.misleadingRecommendations)
    ),
  };
}

export function runScenarioExperiment(
  scenarioId: ExperimentScenarioId,
  seeds: readonly number[] = EXPERIMENT_SEEDS,
  driverRole: DriverRole = 'student'
): ScenarioExperimentResult {
  const scenario = getScenarioConfig(scenarioId);
  const seedRuns = seeds.map((seed) =>
    runSingleSeedExperiment(scenario, seed, driverRole)
  );

  return {
    scenario,
    seeds: [...seeds],
    driverRole,
    executed: true,
    seedRuns,
    summary: {
      baseline: summarizePipelineRuns(seedRuns.map((r) => r.metrics.baseline)),
      reliabilityAware: summarizePipelineRuns(
        seedRuns.map((r) => r.metrics.reliabilityAware)
      ),
    },
  };
}
