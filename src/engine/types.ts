export type ZoneId = 'A' | 'B' | 'C';

export type DisplayedStatus = 'AVAILABLE' | 'OCCUPIED' | 'UNCERTAIN' | 'STALE' | 'OFFLINE';

export type BinaryState = 0 | 1; // 0 = VACANT, 1 = OCCUPIED

export interface ParkingSpaceMetadata {
  id: string;
  zone: ZoneId;
  distance: number; // in meters to Engineering Block Entrance
}

export interface CameraObservation {
  spaceId: string;
  zone: ZoneId;
  rawClassification: BinaryState; // 0 = VACANT, 1 = OCCUPIED
  confidence: number;
  tick: number;
}

export interface GroundTruthState {
  occupancy: Record<string, BinaryState>; // spaceId -> 0 or 1
  occupiedCount: number;
  lastChangedTick: Record<string, number>;
}

export interface BaselineSpaceState {
  spaceId: string;
  displayedStatus: 'AVAILABLE' | 'OCCUPIED';
  lastObservedTick: number;
}

export interface ReliabilityAwareSpaceState {
  spaceId: string;
  displayedStatus: DisplayedStatus;
  confirmedState: 'AVAILABLE' | 'OCCUPIED' | null;
  agreementCandidate: 'AVAILABLE' | 'OCCUPIED' | null;
  agreementCount: number;
  lastAcceptedConfidence: number;
  lastAcceptedTick: number;
  confirmedSinceTick: number;
  age: number; // ticks since last accepted update
}

export interface SimulationTickInput {
  detectionErrorRate: number; // 0.0 to 0.40
  globalOutage: boolean;
  zoneOutages: Record<ZoneId, boolean>;
}

export interface SimulationTickResult {
  tick: number;
  groundTruth: GroundTruthState;
  rawObservations: Record<string, CameraObservation>;
  deliveredObservations: Record<string, CameraObservation>;
  baseline: Record<string, BaselineSpaceState>;
  reliabilityAware: Record<string, ReliabilityAwareSpaceState>;
}

export type DriverRole = 'student' | 'faculty';

export interface ConfusionCounts {
  tp: number;
  fp: number;
  fn: number;
  tn: number;
  wOcc: number;
  wVac: number;
}

export interface PipelineMetrics {
  counts: ConfusionCounts;
  nOcc: number;
  nDef: number;
  nTotal: number;
  precision: number | null;
  recall: number | null;
  f1: number | null;
  fvr: number | null;
  rolling30Fvr: number | null;
  coverage: number | null;
  updateLatency: number | null;
  confirmedChangeCount: number;
  misleadingRecommendations: number;
}

export interface DualPipelineMetrics {
  baseline: PipelineMetrics;
  reliabilityAware: PipelineMetrics;
}

export interface RecommendationItem {
  spaceId: string;
  zone: ZoneId;
  distance: number;
}

export interface RecommendationResult {
  top: RecommendationItem | null;
  alternative: RecommendationItem | null;
  emptyLabel: string | null;
}

export interface DualRecommendationResult {
  baseline: RecommendationResult;
  reliabilityAware: RecommendationResult;
}

export type ExperimentScenarioId =
  | 'S1'
  | 'S2_5'
  | 'S2_10'
  | 'S2_15'
  | 'S2_25'
  | 'S3'
  | 'S4';

export interface OutageWindow {
  startTick: number;
  endTick: number;
}

export interface ExperimentScenarioConfig {
  id: ExperimentScenarioId;
  name: string;
  description: string;
  detectionErrorRate: number;
  totalTicks: number;
  globalOutageWindow: OutageWindow | null;
  zoneOutageWindows: Partial<Record<ZoneId, OutageWindow>>;
  status: 'planned';
}

export interface SeedRunResult {
  seed: number;
  scenarioId: ExperimentScenarioId;
  totalTicks: number;
  driverRole: DriverRole;
  metrics: DualPipelineMetrics;
}

export interface MetricSummaryStats {
  mean: number | null;
  stdDev: number | null;
  definedCount: number;
}

export interface PipelineSummaryStats {
  precision: MetricSummaryStats;
  recall: MetricSummaryStats;
  f1: MetricSummaryStats;
  fvr: MetricSummaryStats;
  rolling30Fvr: MetricSummaryStats;
  coverage: MetricSummaryStats;
  updateLatency: MetricSummaryStats;
  misleadingRecommendations: MetricSummaryStats;
}

export interface ScenarioExperimentResult {
  scenario: ExperimentScenarioConfig;
  seeds: readonly number[];
  driverRole: DriverRole;
  executed: true;
  seedRuns: SeedRunResult[];
  summary: {
    baseline: PipelineSummaryStats;
    reliabilityAware: PipelineSummaryStats;
  };
}
