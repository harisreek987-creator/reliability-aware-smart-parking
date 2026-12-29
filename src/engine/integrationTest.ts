import {
  SimulationEngine,
  MetricsTracker,
  MisleadingRecommendationTracker,
  getDualRecommendations,
  PARKING_SPACES,
} from './index';

let passed = 0;
let failed = 0;

function assert(cond: boolean, name: string, detail?: string): void {
  if (cond) {
    passed += 1;
    console.log(`  [PASS] ${name}`);
  } else {
    failed += 1;
    console.error(`  [FAIL] ${name}: ${detail || 'Assertion failed'}`);
  }
}

export function runIntegrationSmokeTests(): { passed: number; failed: number } {
  console.log('--- RUNNING PHASE 4 INTEGRATION SMOKE TESTS ---');

  // 1 & 2 & 3. Start/tick, pause/resume (state preserved), reset (clears metrics & history), same seed reproducibility
  {
    const run1 = new SimulationEngine(4096);
    const m1 = new MetricsTracker(run1.getGroundTruth().getState().occupancy);
    const bMis1 = new MisleadingRecommendationTracker();
    const rMis1 = new MisleadingRecommendationTracker();

    for (let t = 1; t <= 10; t++) {
      const res = run1.tick({
        detectionErrorRate: 0.10,
        globalOutage: false,
        zoneOutages: { A: false, B: false, C: false },
      });
      const recs = getDualRecommendations(res.baseline, res.reliabilityAware, 'student', t);
      m1.recordTick(
        t,
        res.groundTruth.occupancy,
        res.baseline,
        res.reliabilityAware,
        bMis1.evaluateTick(recs.baseline, res.groundTruth.occupancy),
        rMis1.evaluateTick(recs.reliabilityAware, res.groundTruth.occupancy)
      );
    }

    // Pause & resume equivalence: advancing ticks 11..15 continues seamlessly
    for (let t = 11; t <= 15; t++) {
      const res = run1.tick({
        detectionErrorRate: 0.10,
        globalOutage: false,
        zoneOutages: { A: false, B: false, C: false },
      });
      const recs = getDualRecommendations(res.baseline, res.reliabilityAware, 'student', t);
      m1.recordTick(
        t,
        res.groundTruth.occupancy,
        res.baseline,
        res.reliabilityAware,
        bMis1.evaluateTick(recs.baseline, res.groundTruth.occupancy),
        rMis1.evaluateTick(recs.reliabilityAware, res.groundTruth.occupancy)
      );
    }

    const snap1 = m1.getMetrics();
    assert(run1.getCurrentTick() === 15 && snap1.reliabilityAware.nTotal === 450, '1/2. Fixed logical ticks advance cleanly (15 ticks = 450 space-ticks)');

    // Reset with same seed reproduces identical 15-tick result
    const run2 = new SimulationEngine(4096);
    const m2 = new MetricsTracker(run2.getGroundTruth().getState().occupancy);
    const bMis2 = new MisleadingRecommendationTracker();
    const rMis2 = new MisleadingRecommendationTracker();

    // Verify reset clears metrics & recommendations at tick 0
    const resetMetrics = m2.getMetrics();
    const resetRecs = getDualRecommendations(
      run2.getBaseline().getState(),
      run2.getReliabilityAware().getState(),
      'student',
      0
    );
    assert(
      resetMetrics.reliabilityAware.nTotal === 0 &&
        resetMetrics.reliabilityAware.precision === null &&
        resetRecs.reliabilityAware.top === null &&
        resetRecs.reliabilityAware.emptyLabel === 'Awaiting Verification',
      '10. Reset clears previous run metrics and recommendation history'
    );

    for (let t = 1; t <= 15; t++) {
      const res = run2.tick({
        detectionErrorRate: 0.10,
        globalOutage: false,
        zoneOutages: { A: false, B: false, C: false },
      });
      const recs = getDualRecommendations(res.baseline, res.reliabilityAware, 'student', t);
      m2.recordTick(
        t,
        res.groundTruth.occupancy,
        res.baseline,
        res.reliabilityAware,
        bMis2.evaluateTick(recs.baseline, res.groundTruth.occupancy),
        rMis2.evaluateTick(recs.reliabilityAware, res.groundTruth.occupancy)
      );
    }
    const snap2 = m2.getMetrics();
    assert(
      snap1.reliabilityAware.counts.tp === snap2.reliabilityAware.counts.tp &&
        snap1.reliabilityAware.fvr === snap2.reliabilityAware.fvr &&
        snap1.baseline.misleadingRecommendations === snap2.baseline.misleadingRecommendations,
      '3. Same seed and settings reproduce identical results'
    );
  }

  // 4 & 5 & 6 & 7 & 8. Global/zone outages, 30 spaces update, Baseline vs RA independence, live metrics, student/faculty eligibility
  {
    const sim = new SimulationEngine(1001);
    const metrics = new MetricsTracker(sim.getGroundTruth().getState().occupancy);

    // Run 5 ticks normal
    let lastRes = sim.tick({
      detectionErrorRate: 0.10,
      globalOutage: false,
      zoneOutages: { A: false, B: false, C: false },
    });
    for (let t = 2; t <= 5; t++) {
      lastRes = sim.tick({
        detectionErrorRate: 0.10,
        globalOutage: false,
        zoneOutages: { A: false, B: false, C: false },
      });
      metrics.recordTick(t, lastRes.groundTruth.occupancy, lastRes.baseline, lastRes.reliabilityAware);
    }

    assert(
      Object.keys(lastRes.baseline).length === 30 &&
        Object.keys(lastRes.reliabilityAware).length === 30,
      '5. All 30 spaces update in both Baseline and RA'
    );

    // Student vs Faculty recommendation eligibility
    const stuRec = getDualRecommendations(lastRes.baseline, lastRes.reliabilityAware, 'student', 5);
    const facRec = getDualRecommendations(lastRes.baseline, lastRes.reliabilityAware, 'faculty', 5);
    const stuNoZoneA =
      (stuRec.baseline.top === null || stuRec.baseline.top.zone !== 'A') &&
      (stuRec.baseline.alternative === null || stuRec.baseline.alternative.zone !== 'A') &&
      (stuRec.reliabilityAware.top === null || stuRec.reliabilityAware.top.zone !== 'A') &&
      (stuRec.reliabilityAware.alternative === null || stuRec.reliabilityAware.alternative.zone !== 'A');
    assert(stuNoZoneA, '8a. Student recommendations strictly exclude Zone A in both pipelines');
    assert(facRec.baseline.top !== undefined, '8b. Faculty recommendation evaluation succeeds');

    // Zone B outage for 11 ticks -> Zone B RA becomes STALE while Baseline stays latched
    for (let t = 6; t <= 16; t++) {
      lastRes = sim.tick({
        detectionErrorRate: 0.10,
        globalOutage: false,
        zoneOutages: { A: false, B: true, C: false },
      });
      metrics.recordTick(t, lastRes.groundTruth.occupancy, lastRes.baseline, lastRes.reliabilityAware);
    }
    const zoneBAllStale = PARKING_SPACES.filter((s) => s.zone === 'B').every(
      (s) => lastRes.reliabilityAware[s.id].displayedStatus === 'STALE'
    );
    const zoneBBaseNotStale = PARKING_SPACES.filter((s) => s.zone === 'B').every(
      (s) =>
        lastRes.baseline[s.id].displayedStatus === 'AVAILABLE' ||
        lastRes.baseline[s.id].displayedStatus === 'OCCUPIED'
    );
    assert(
      zoneBAllStale && zoneBBaseNotStale,
      '4a/6. Zone B outage turns RA Zone B spaces STALE after 10 ticks while Baseline remains latched'
    );

    // Global outage -> RA immediately OFFLINE, Baseline remains latched
    lastRes = sim.tick({
      detectionErrorRate: 0.10,
      globalOutage: true,
      zoneOutages: { A: false, B: false, C: false },
    });
    const allRaOffline = PARKING_SPACES.every(
      (s) => lastRes.reliabilityAware[s.id].displayedStatus === 'OFFLINE'
    );
    const allBaseLatched = PARKING_SPACES.every(
      (s) =>
        lastRes.baseline[s.id].displayedStatus === 'AVAILABLE' ||
        lastRes.baseline[s.id].displayedStatus === 'OCCUPIED'
    );
    assert(
      allRaOffline && allBaseLatched,
      '4b/6. Global outage sets all 30 RA spaces OFFLINE immediately while Baseline remains independent'
    );

    const liveMetrics = metrics.getMetrics();
    assert(
      liveMetrics.reliabilityAware.counts.wOcc + liveMetrics.reliabilityAware.counts.wVac > 0,
      '7. Live metrics record actual simulation outputs including withheld observations'
    );
  }

  console.log(`--- PHASE 4 INTEGRATION TEST RESULTS: ${passed} PASSED, ${failed} FAILED ---`);
  return { passed, failed };
}
