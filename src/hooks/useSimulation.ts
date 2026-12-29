import { useState, useEffect, useRef, useCallback } from 'react';
import {
  SimulationEngine,
  MetricsTracker,
  MisleadingRecommendationTracker,
  getDualRecommendations,
  PARKING_SPACES,
  MIN_DETECTION_ERROR_RATE,
  MAX_DETECTION_ERROR_RATE,
  BaselineSpaceState,
  ReliabilityAwareSpaceState,
  DualPipelineMetrics,
  DualRecommendationResult,
  ZoneId as EngineZoneId,
  DriverRole as EngineDriverRole,
} from '../engine';
import {
  DataSource,
  DriverRole,
  ScenarioPreset,
  SimSpeed,
  ZoneId,
} from '../types';

export interface SimulationSnapshot {
  tick: number;
  baseline: Record<string, BaselineSpaceState>;
  reliabilityAware: Record<string, ReliabilityAwareSpaceState>;
  metrics: DualPipelineMetrics;
  recommendations: DualRecommendationResult;
}

function createInitialSnapshot(
  engine: SimulationEngine,
  metricsTracker: MetricsTracker,
  driverRole: DriverRole
): SimulationSnapshot {
  const baseline = engine.getBaseline().getState();
  const reliabilityAware = engine.getReliabilityAware().getState();
  const metrics = metricsTracker.getMetrics();
  const recommendations = getDualRecommendations(
    baseline,
    reliabilityAware,
    driverRole as EngineDriverRole,
    0
  );

  return {
    tick: 0,
    baseline,
    reliabilityAware,
    metrics,
    recommendations,
  };
}

export function useSimulation(initialSeed = 4096) {
  const [running, setRunning] = useState<boolean>(true);
  const [speed, setSpeed] = useState<SimSpeed>(1);
  const [seed, setSeed] = useState<number>(initialSeed);
  const [seedInput, setSeedInput] = useState<string>(String(initialSeed));
  const [preset, setPreset] = useState<ScenarioPreset>('normal');
  const [dataSource, setDataSource] = useState<DataSource>('reliability-aware');
  const [driverRole, setDriverRole] = useState<DriverRole>('student');
  const [errorRatePercent, setErrorRatePercent] = useState<number>(10);
  const [globalOutage, setGlobalOutage] = useState<boolean>(false);
  const [zoneOutages, setZoneOutages] = useState<Record<ZoneId, boolean>>({
    A: false,
    B: false,
    C: false,
  });

  // Central engine & tracker refs kept outside React render cycle
  const engineRef = useRef<SimulationEngine>(new SimulationEngine(initialSeed));
  const metricsRef = useRef<MetricsTracker>(
    new MetricsTracker(engineRef.current.getGroundTruth().getState().occupancy)
  );
  const baseMisleadingRef = useRef<MisleadingRecommendationTracker>(
    new MisleadingRecommendationTracker()
  );
  const raMisleadingRef = useRef<MisleadingRecommendationTracker>(
    new MisleadingRecommendationTracker()
  );

  const [snapshot, setSnapshot] = useState<SimulationSnapshot>(() =>
    createInitialSnapshot(engineRef.current, metricsRef.current, 'student')
  );

  // Keep latest control values in refs for deterministic interval ticks without restarting timer
  const controlsRef = useRef({
    errorRatePercent,
    globalOutage,
    zoneOutages,
    driverRole,
  });
  controlsRef.current = {
    errorRatePercent,
    globalOutage,
    zoneOutages,
    driverRole,
  };

  const stepOneTick = useCallback(() => {
    const {
      errorRatePercent: errPct,
      globalOutage: gOut,
      zoneOutages: zOut,
      driverRole: role,
    } = controlsRef.current;

    const clampedRate = Math.min(
      MAX_DETECTION_ERROR_RATE,
      Math.max(MIN_DETECTION_ERROR_RATE, errPct / 100)
    );

    const tickResult = engineRef.current.tick({
      detectionErrorRate: clampedRate,
      globalOutage: gOut,
      zoneOutages: zOut as Record<EngineZoneId, boolean>,
    });

    const recommendations = getDualRecommendations(
      tickResult.baseline,
      tickResult.reliabilityAware,
      role as EngineDriverRole,
      tickResult.tick
    );

    const baseMisleading = baseMisleadingRef.current.evaluateTick(
      recommendations.baseline,
      tickResult.groundTruth.occupancy
    );
    const raMisleading = raMisleadingRef.current.evaluateTick(
      recommendations.reliabilityAware,
      tickResult.groundTruth.occupancy
    );

    const metrics = metricsRef.current.recordTick(
      tickResult.tick,
      tickResult.groundTruth.occupancy,
      tickResult.baseline,
      tickResult.reliabilityAware,
      baseMisleading,
      raMisleading
    );

    setSnapshot({
      tick: tickResult.tick,
      baseline: tickResult.baseline,
      reliabilityAware: tickResult.reliabilityAware,
      metrics,
      recommendations,
    });
  }, []);

  // Single-timer interval loop: speed only changes wall-clock interval (1000ms / speed)
  useEffect(() => {
    if (!running) return;
    const intervalMs = 1000 / speed;
    const id = setInterval(() => {
      stepOneTick();
    }, intervalMs);
    return () => clearInterval(id);
  }, [running, speed, stepOneTick]);

  const start = useCallback(() => {
    setRunning(true);
  }, []);

  const pause = useCallback(() => {
    setRunning(false);
  }, []);

  const resetWithSeed = useCallback(
    (targetSeed: number, keepPaused = true) => {
      if (keepPaused) {
        setRunning(false);
      }
      engineRef.current = new SimulationEngine(targetSeed);
      metricsRef.current = new MetricsTracker(
        engineRef.current.getGroundTruth().getState().occupancy
      );
      baseMisleadingRef.current = new MisleadingRecommendationTracker();
      raMisleadingRef.current = new MisleadingRecommendationTracker();

      setSnapshot(
        createInitialSnapshot(
          engineRef.current,
          metricsRef.current,
          controlsRef.current.driverRole
        )
      );
    },
    []
  );

  const reset = useCallback(() => {
    resetWithSeed(seed, true);
  }, [resetWithSeed, seed]);

  const applySeed = useCallback(() => {
    const parsed = parseInt(seedInput, 10);
    if (!Number.isNaN(parsed) && Number.isFinite(parsed) && parsed >= 1 && parsed <= 99999) {
      setSeed(parsed);
      resetWithSeed(parsed, true);
    }
  }, [seedInput, resetWithSeed]);

  const handleErrorRateChange = useCallback((ratePercent: number) => {
    if (!Number.isFinite(ratePercent)) return;
    const bounded = Math.min(40, Math.max(0, Math.round(ratePercent)));
    setErrorRatePercent(bounded);
  }, []);

  const handlePresetChange = useCallback((newPreset: ScenarioPreset) => {
    setPreset(newPreset);
    if (newPreset === 'normal') {
      setErrorRatePercent(10);
      setGlobalOutage(false);
      setZoneOutages({ A: false, B: false, C: false });
    } else if (newPreset === 'errors') {
      setErrorRatePercent(25);
      setGlobalOutage(false);
      setZoneOutages({ A: false, B: false, C: false });
    } else if (newPreset === 'outage') {
      setErrorRatePercent(10);
      setGlobalOutage(true);
      setZoneOutages({ A: false, B: true, C: true });
    }
  }, []);

  const toggleGlobalOutage = useCallback(() => {
    setGlobalOutage((prev) => !prev);
  }, []);

  const toggleZoneOutage = useCallback((zone: ZoneId) => {
    setZoneOutages((prev) => ({
      ...prev,
      [zone]: !prev[zone],
    }));
  }, []);

  const handleDriverRoleChange = useCallback((newRole: DriverRole) => {
    setDriverRole(newRole);
    setSnapshot((prev) => ({
      ...prev,
      recommendations: getDualRecommendations(
        prev.baseline,
        prev.reliabilityAware,
        newRole as EngineDriverRole,
        prev.tick
      ),
    }));
  }, []);

  return {
    running,
    speed,
    seed,
    seedInput,
    preset,
    dataSource,
    driverRole,
    errorRatePercent,
    globalOutage,
    zoneOutages,
    snapshot,
    spacesMeta: PARKING_SPACES,
    start,
    pause,
    reset,
    setSpeed,
    setSeedInput,
    applySeed,
    setPreset: handlePresetChange,
    setDataSource,
    setDriverRole: handleDriverRoleChange,
    setErrorRate: handleErrorRateChange,
    toggleGlobalOutage,
    toggleZoneOutage,
  };
}
