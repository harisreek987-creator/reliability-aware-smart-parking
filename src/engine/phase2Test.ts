import {
  EMPTY_RECOMMENDATION_LABEL,
  EXPERIMENT_SEEDS,
  PARKING_SPACES,
} from './constants';
import {
  computeMetricStats,
  getScenarioConfig,
  PLANNED_SCENARIOS,
  runScenarioExperiment,
  runSingleSeedExperiment,
} from './experiments';
import { MetricsTracker } from './metrics';
import {
  getBaselineRecommendations,
  getReliabilityAwareRecommendations,
  MisleadingRecommendationTracker,
} from './recommendations';
import {
  BaselineSpaceState,
  BinaryState,
  DisplayedStatus,
  ReliabilityAwareSpaceState,
} from './types';

let passedTests = 0;
let failedTests = 0;

function assert(condition: boolean, testName: string, detail?: string): void {
  if (condition) {
    passedTests += 1;
    console.log(`  [PASS] ${testName}`);
  } else {
    failedTests += 1;
    console.error(`  [FAIL] ${testName}: ${detail || 'Assertion failed'}`);
  }
}

function approxEqual(a: number | null, b: number, eps = 1e-9): boolean {
  return a !== null && Math.abs(a - b) < eps;
}

function makeOccupancy(val: BinaryState): Record<string, BinaryState> {
  const occ: Record<string, BinaryState> = {};
  for (const s of PARKING_SPACES) occ[s.id] = val;
  return occ;
}

function makeBaselineState(
  defaultStatus: 'AVAILABLE' | 'OCCUPIED' = 'OCCUPIED'
): Record<string, BaselineSpaceState> {
  const st: Record<string, BaselineSpaceState> = {};
  for (const s of PARKING_SPACES) {
    st[s.id] = {
      spaceId: s.id,
      displayedStatus: defaultStatus,
      lastObservedTick: 1,
    };
  }
  return st;
}

function makeRaState(
  defaultStatus: DisplayedStatus = 'UNCERTAIN'
): Record<string, ReliabilityAwareSpaceState> {
  const st: Record<string, ReliabilityAwareSpaceState> = {};
  for (const s of PARKING_SPACES) {
    st[s.id] = {
      spaceId: s.id,
      displayedStatus: defaultStatus,
      confirmedState:
        defaultStatus === 'AVAILABLE' || defaultStatus === 'OCCUPIED'
          ? defaultStatus
          : null,
      agreementCandidate: null,
      agreementCount: 0,
      lastAcceptedConfidence: defaultStatus === 'AVAILABLE' ? 0.90 : 0,
      lastAcceptedTick: 1,
      confirmedSinceTick: 1,
      age: 0,
    };
  }
  return st;
}

export function runPhase2Tests(): { passed: number; failed: number } {
  console.log('--- RUNNING PHASE 2 METRICS, RECOMMENDATIONS & EXPERIMENTS TESTS ---');

  // 1 & 2 & 3 & 4 & 6. Confusion matrix, Withheld, FVR, Precision, Recall, F1, Coverage
  {
    const initialGt = makeOccupancy(0);
    const tracker = new MetricsTracker(initialGt);

    // Construct a deterministic tick 1:
    // Ground Truth: 15 occupied (P01..P15 = 1), 15 vacant (P16..P30 = 0)
    const gt = makeOccupancy(0);
    for (let i = 0; i < 15; i++) gt[PARKING_SPACES[i].id] = 1;

    const base = makeBaselineState('AVAILABLE');
    // For Baseline:
    // P01..P06 (gt=1) displayed OCCUPIED -> TP = 6
    // P07..P15 (gt=1) displayed AVAILABLE -> FN = 9
    // P16..P18 (gt=0) displayed OCCUPIED -> FP = 3
    // P19..P30 (gt=0) displayed AVAILABLE -> TN = 12
    for (let i = 0; i < 6; i++) base[PARKING_SPACES[i].id].displayedStatus = 'OCCUPIED';
    for (let i = 15; i < 18; i++) base[PARKING_SPACES[i].id].displayedStatus = 'OCCUPIED';

    // For RA:
    // P01..P06 (gt=1) displayed OCCUPIED -> TP = 6
    // P07..P08 (gt=1) displayed AVAILABLE -> FN = 2
    // P09..P15 (gt=1) displayed UNCERTAIN/STALE/OFFLINE -> Wocc = 7
    // P16..P17 (gt=0) displayed OCCUPIED -> FP = 2
    // P18..P25 (gt=0) displayed AVAILABLE -> TN = 8
    // P26..P30 (gt=0) displayed UNCERTAIN/STALE/OFFLINE -> Wvac = 5
    const ra = makeRaState('AVAILABLE');
    for (let i = 0; i < 6; i++) {
      ra[PARKING_SPACES[i].id].displayedStatus = 'OCCUPIED';
    }
    ra['P09'].displayedStatus = 'UNCERTAIN';
    ra['P10'].displayedStatus = 'STALE';
    for (let i = 10; i < 15; i++) ra[PARKING_SPACES[i].id].displayedStatus = 'OFFLINE';
    ra['P16'].displayedStatus = 'OCCUPIED';
    ra['P17'].displayedStatus = 'OCCUPIED';
    for (let i = 25; i < 30; i++) ra[PARKING_SPACES[i].id].displayedStatus = 'UNCERTAIN';

    const res = tracker.recordTick(1, gt, base, ra, false, false);

    // Baseline checks: TP=6, FP=3, FN=9, TN=12, Wocc=0, Wvac=0
    const b = res.baseline;
    assert(
      b.counts.tp === 6 &&
        b.counts.fp === 3 &&
        b.counts.fn === 9 &&
        b.counts.tn === 12 &&
        b.counts.wOcc === 0 &&
        b.counts.wVac === 0,
      '1. Confusion matrix counts exact for Baseline (OCCUPIED = positive)'
    );

    // RA checks: TP=6, FP=2, FN=2, TN=8, Wocc=7, Wvac=5
    const r = res.reliabilityAware;
    assert(
      r.counts.tp === 6 &&
        r.counts.fp === 2 &&
        r.counts.fn === 2 &&
        r.counts.tn === 8 &&
        r.counts.wOcc === 7 &&
        r.counts.wVac === 5,
      '2. Withheld classifications (UNCERTAIN/STALE/OFFLINE) counted in Wocc/Wvac and excluded from TP/FP/FN/TN'
    );

    // FVR = FN / (TP + FN + Wocc) = 2 / 15
    assert(
      approxEqual(r.fvr, 2 / 15) && r.nOcc === 15,
      '3. FVR = FN / (TP + FN + Wocc) accounts for withheld occupied spaces'
    );

    // Precision = 6 / (6 + 2) = 0.75, Recall = 6 / (6 + 2) = 0.75, F1 = 0.75
    assert(
      approxEqual(r.precision, 0.75) &&
        approxEqual(r.recall, 0.75) &&
        approxEqual(r.f1, 0.75),
      '4. Precision, Recall, and F1 computed accurately'
    );

    // Coverage = Ndef / Ntotal * 100 = 18 / 30 * 100 = 60%
    assert(
      r.nDef === 18 && r.nTotal === 30 && approxEqual(r.coverage, 60),
      '6. Coverage = Ndef / Ntotal * 100%'
    );
  }

  // 5. Zero-denominator handling
  {
    const gt = makeOccupancy(0); // All vacant -> Nocc = 0
    const tracker = new MetricsTracker(gt);
    const base = makeBaselineState('AVAILABLE'); // TP=0, FP=0, FN=0, TN=30
    const ra = makeRaState('UNCERTAIN'); // All withheld -> Ndef=0

    const res = tracker.recordTick(1, gt, base, ra, false, false);
    assert(
      res.baseline.precision === null &&
        res.baseline.recall === null &&
        res.baseline.f1 === null &&
        res.baseline.fvr === null &&
        res.baseline.updateLatency === null,
      '5a. Zero denominators return explicit null (never NaN, Infinity, or forced 1.0/0.0)'
    );
    assert(
      res.reliabilityAware.coverage === 0 &&
        res.reliabilityAware.precision === null &&
        res.reliabilityAware.f1 === null,
      '5b. All-withheld tick yields 0% coverage and null precision/F1'
    );
  }

  // 7. Rolling 30-tick FVR
  {
    const gt = makeOccupancy(1); // All 30 occupied every tick -> tickNOcc = 30
    const tracker = new MetricsTracker(gt);
    const base = makeBaselineState('OCCUPIED'); // 0 FN by default
    const ra = makeRaState('OCCUPIED');

    // Tick 1: 15 FN in Baseline (50% FVR)
    for (let i = 0; i < 15; i++) base[PARKING_SPACES[i].id].displayedStatus = 'AVAILABLE';
    tracker.recordTick(1, gt, base, ra, false, false);
    assert(
      approxEqual(tracker.getMetrics().baseline.rolling30Fvr, 0.5),
      '7a. Rolling 30-tick FVR at tick 1 equals 0.5'
    );

    // Ticks 2..30: 0 FN
    for (let i = 0; i < 15; i++) base[PARKING_SPACES[i].id].displayedStatus = 'OCCUPIED';
    for (let t = 2; t <= 30; t++) {
      tracker.recordTick(t, gt, base, ra, false, false);
    }
    // Over ticks 1..30: 15 FN / (30 * 30) = 15 / 900
    assert(
      approxEqual(tracker.getMetrics().baseline.rolling30Fvr, 15 / 900),
      '7b. Rolling 30-tick FVR includes tick 1 across ticks 1..30'
    );

    // Tick 31: 0 FN -> tick 1 drops out of window -> rolling 30-tick FVR becomes 0, while cumulative FVR remains 15/930
    const res31 = tracker.recordTick(31, gt, base, ra, false, false);
    assert(
      approxEqual(res31.baseline.rolling30Fvr, 0) &&
        approxEqual(res31.baseline.fvr, 15 / 930),
      '7c. At tick 31, tick 1 drops from rolling 30-tick window (rolling=0, cumulative=15/930)'
    );
  }

  // 8. Update latency
  {
    const initialGt = makeOccupancy(0);
    const tracker = new MetricsTracker(initialGt);

    // Tick 1: P01 changes to occupied (gt=1)
    const gt1 = makeOccupancy(0);
    gt1['P01'] = 1;
    const base1 = makeBaselineState('AVAILABLE');
    base1['P01'].displayedStatus = 'OCCUPIED'; // Baseline confirms at tick 1 -> latency = 0
    const ra1 = makeRaState('AVAILABLE');
    ra1['P01'].displayedStatus = 'UNCERTAIN'; // RA is UNCERTAIN -> does NOT count as confirmation!

    const r1 = tracker.recordTick(1, gt1, base1, ra1);
    assert(
      r1.baseline.updateLatency === 0 && r1.reliabilityAware.updateLatency === null,
      '8a. Zero latency (0) distinguished from unavailable latency (null); UNCERTAIN does not confirm'
    );

    // Tick 2: RA is STALE -> still unconfirmed
    const ra2 = makeRaState('AVAILABLE');
    ra2['P01'].displayedStatus = 'STALE';
    const r2 = tracker.recordTick(2, gt1, base1, ra2);
    assert(
      r2.reliabilityAware.updateLatency === null,
      '8b. STALE does not count as confirmation'
    );

    // Tick 3: RA confirms OCCUPIED -> latency = 3 - 1 = 2 ticks
    const ra3 = makeRaState('AVAILABLE');
    ra3['P01'].displayedStatus = 'OCCUPIED';
    const r3 = tracker.recordTick(3, gt1, base1, ra3);
    assert(
      r3.reliabilityAware.updateLatency === 2 &&
        r3.reliabilityAware.confirmedChangeCount === 1,
      '8c. Update latency measured accurately from change tick (1) to confirmation tick (3) = 2'
    );
  }

  // 9 & 10 & 11 & 12 & 13 & 14. Recommendations
  {
    // Student Zone A exclusion (both pipelines)
    const base = makeBaselineState('AVAILABLE'); // All 30 available
    const ra = makeRaState('AVAILABLE');
    for (const s of PARKING_SPACES) {
      ra[s.id].lastAcceptedConfidence = 0.90;
      ra[s.id].confirmedSinceTick = 1;
      ra[s.id].age = 0;
    }

    const stuBase = getBaselineRecommendations(base, 'student');
    const stuRa = getReliabilityAwareRecommendations(ra, 'student', 10);
    assert(
      stuBase.top?.spaceId === 'P11' &&
        stuBase.alternative?.spaceId === 'P12' &&
        stuRa.top?.spaceId === 'P11' &&
        stuRa.alternative?.spaceId === 'P12',
      '9. Student Zone A strictly prohibited in both Baseline and RA (top=P11, alt=P12)'
    );

    // Faculty eligibility (Zones A, B, C)
    const facBase = getBaselineRecommendations(base, 'faculty');
    const facRa = getReliabilityAwareRecommendations(ra, 'faculty', 10);
    assert(
      facBase.top?.spaceId === 'P01' &&
        facBase.alternative?.spaceId === 'P02' &&
        facRa.top?.spaceId === 'P01' &&
        facRa.alternative?.spaceId === 'P02',
      '10. Faculty eligible for Zones A, B, C ranked by distance (top=P01, alt=P02)'
    );

    // Baseline ignores confidence/stability/age filters
    const raLowConf = makeRaState('OCCUPIED');
    raLowConf['P11'].displayedStatus = 'AVAILABLE';
    raLowConf['P11'].lastAcceptedConfidence = 0.76; // < 0.85
    raLowConf['P11'].confirmedSinceTick = 9; // stability = 1 < 3 at tick 10
    raLowConf['P11'].age = 4; // age = 4 > 3
    const baseOnlyP11 = makeBaselineState('OCCUPIED');
    baseOnlyP11['P11'].displayedStatus = 'AVAILABLE';
    assert(
      getBaselineRecommendations(baseOnlyP11, 'student').top?.spaceId === 'P11',
      '11. Baseline recommends raw AVAILABLE without confidence/stability/age filters'
    );

    // Test all 5 RA conditions individually:
    const raTest = makeRaState('OCCUPIED');
    raTest['P11'] = {
      spaceId: 'P11',
      displayedStatus: 'AVAILABLE',
      confirmedState: 'AVAILABLE',
      agreementCandidate: null,
      agreementCount: 0,
      lastAcceptedConfidence: 0.84, // fails condition 2 (< 0.85)
      lastAcceptedTick: 10,
      confirmedSinceTick: 1,
      age: 0,
    };
    assert(
      getReliabilityAwareRecommendations(raTest, 'student', 10).top === null,
      '12a. RA rejects confidence 0.84 (< 0.85)'
    );

    raTest['P11'].lastAcceptedConfidence = 0.85;
    raTest['P11'].confirmedSinceTick = 8; // at tick 10, stability = 2 < 3
    assert(
      getReliabilityAwareRecommendations(raTest, 'student', 10).top === null,
      '12b. RA rejects stability 2 ticks (< 3)'
    );

    raTest['P11'].confirmedSinceTick = 7; // at tick 10, stability = 3 >= 3
    raTest['P11'].age = 4; // age = 4 > 3
    assert(
      getReliabilityAwareRecommendations(raTest, 'student', 10).top === null,
      '12c. RA rejects age 4 ticks (> 3)'
    );

    raTest['P11'].age = 3; // age = 3 <= 3 -> all 5 conditions satisfied!
    assert(
      getReliabilityAwareRecommendations(raTest, 'student', 10).top?.spaceId === 'P11',
      '12d. RA accepts space meeting all 5 conditions (AVAILABLE, conf>=0.85, stability>=3, age<=3, zone eligible)'
    );

    // Distance ranking & ID tie-breaking (P15 = 60m, P12 = 52.5m)
    const baseTie = makeBaselineState('OCCUPIED');
    baseTie['P15'].displayedStatus = 'AVAILABLE';
    baseTie['P12'].displayedStatus = 'AVAILABLE';
    const ranked = getBaselineRecommendations(baseTie, 'student');
    assert(
      ranked.top?.spaceId === 'P12' && ranked.alternative?.spaceId === 'P15',
      '13. Distance ranking orders closer space first (P12 at 52.5m before P15 at 60.0m)'
    );

    // Empty recommendation state
    const emptyBase = makeBaselineState('OCCUPIED');
    const emptyRec = getBaselineRecommendations(emptyBase, 'faculty');
    assert(
      emptyRec.top === null &&
        emptyRec.alternative === null &&
        emptyRec.emptyLabel === EMPTY_RECOMMENDATION_LABEL,
      '14. Empty recommendation returns "Awaiting Verification"'
    );
  }

  // 15. Misleading recommendation event deduplication
  {
    const tracker = new MisleadingRecommendationTracker();
    const gt = makeOccupancy(0);
    gt['P11'] = 1; // P11 is occupied in ground truth
    gt['P12'] = 0; // P12 is vacant

    const recP11 = {
      top: { spaceId: 'P11', zone: 'B' as const, distance: 50.0 },
      alternative: null,
      emptyLabel: null,
    };
    const recP12 = {
      top: { spaceId: 'P12', zone: 'B' as const, distance: 52.5 },
      alternative: null,
      emptyLabel: null,
    };
    const recEmpty = {
      top: null,
      alternative: null,
      emptyLabel: EMPTY_RECOMMENDATION_LABEL,
    };

    const e1 = tracker.evaluateTick(recP11, gt);
    const e2 = tracker.evaluateTick(recP11, gt); // same occupied space -> no increment
    const e3 = tracker.evaluateTick(recP11, gt); // same occupied space -> no increment
    assert(
      e1 === true && e2 === false && e3 === false && tracker.getCount() === 1,
      '15a. Misleading event counted once on transition to occupied bay, not on consecutive ticks'
    );

    const e4 = tracker.evaluateTick(recP12, gt); // switch to vacant P12
    const e5 = tracker.evaluateTick(recP11, gt); // return to occupied P11 -> new event!
    assert(
      e4 === false && e5 === true && tracker.getCount() === 2,
      '15b. Switching away and returning to same occupied bay counts new misleading event'
    );

    const e6 = tracker.evaluateTick(recEmpty, gt); // switch to empty
    const e7 = tracker.evaluateTick(recP11, gt); // return to occupied P11 -> new event!
    assert(
      e6 === false && e7 === true && tracker.getCount() === 3,
      '15c. Switching to empty and returning to occupied bay counts new misleading event'
    );
  }

  // 16 & 17 & 18. Experiments: reproducibility, S1-S4 configs, mean/stdDev across seeds
  {
    // Verify S1-S4 configs
    const s1 = getScenarioConfig('S1');
    const s2_5 = getScenarioConfig('S2_5');
    const s2_10 = getScenarioConfig('S2_10');
    const s2_15 = getScenarioConfig('S2_15');
    const s2_25 = getScenarioConfig('S2_25');
    const s3 = getScenarioConfig('S3');
    const s4 = getScenarioConfig('S4');

    assert(
      PLANNED_SCENARIOS.length === 7 &&
        s1.detectionErrorRate === 0.03 &&
        s2_5.detectionErrorRate === 0.05 &&
        s2_10.detectionErrorRate === 0.10 &&
        s2_15.detectionErrorRate === 0.15 &&
        s2_25.detectionErrorRate === 0.25 &&
        s3.detectionErrorRate === 0.10 &&
        s3.globalOutageWindow?.startTick === 100 &&
        s3.globalOutageWindow?.endTick === 160 &&
        s4.detectionErrorRate === 0.10 &&
        s4.zoneOutageWindows.B?.startTick === 100 &&
        s4.zoneOutageWindows.B?.endTick === 160 &&
        s1.totalTicks === 300 &&
        s1.status === 'planned' &&
        EXPERIMENT_SEEDS.join(',') === '1001,2002,3003,4004,5005',
      '17. S1-S4 configurations, 300 ticks, planned status, and 5-seed protocol match spec'
    );

    // Reproducibility of single seed run
    const runA = runSingleSeedExperiment(s1, 1001, 'student');
    const runB = runSingleSeedExperiment(s1, 1001, 'student');
    assert(
      runA.metrics.reliabilityAware.counts.tp === runB.metrics.reliabilityAware.counts.tp &&
        runA.metrics.reliabilityAware.fvr === runB.metrics.reliabilityAware.fvr &&
        runA.metrics.baseline.misleadingRecommendations ===
          runB.metrics.baseline.misleadingRecommendations,
      '16. Experiment runs with identical seed and scenario produce identical results'
    );

    // Mean and standard deviation calculation
    const stats = computeMetricStats([2, 4, 4, 4, 5, 5, 7, 9]);
    // Mean = 5, sample variance = 32 / 7, stdDev = sqrt(32/7)
    assert(
      approxEqual(stats.mean, 5.0) &&
        approxEqual(stats.stdDev, Math.sqrt(32 / 7)) &&
        stats.definedCount === 8,
      '18a. computeMetricStats computes exact mean and sample stdDev'
    );

    // Full 5-seed scenario execution on S3 (verifies non-pooled per-seed aggregation)
    const expS3 = runScenarioExperiment('S3', EXPERIMENT_SEEDS, 'student');
    assert(
      expS3.executed === true &&
        expS3.seedRuns.length === 5 &&
        expS3.summary.reliabilityAware.fvr.definedCount === 5 &&
        expS3.summary.reliabilityAware.coverage.mean !== null,
      '18b. 5-seed S3 experiment executes cleanly and aggregates per-seed mean and stdDev'
    );
  }

  console.log(`--- PHASE 2 TEST RESULTS: ${passedTests} PASSED, ${failedTests} FAILED ---`);
  return { passed: passedTests, failed: failedTests };
}
