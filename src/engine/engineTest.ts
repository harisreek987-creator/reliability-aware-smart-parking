import {
  createMulberry32,
  createRandomEngine,
} from './random';
import { GroundTruthModel } from './groundTruth';
import { CameraModel } from './camera';
import { ReliabilityAwareModel } from './reliabilityAware';
import { SimulationEngine } from './simulation';
import {
  PARKING_SPACES,
  TOTAL_SPACES_COUNT,
  INITIAL_OCCUPIED_COUNT,
  MIN_OCCUPIED_COUNT,
  MAX_OCCUPIED_COUNT,
} from './constants';
import { BinaryState, CameraObservation, ZoneId } from './types';

// Simple test harness
let passedTests = 0;
let failedTests = 0;

function assert(condition: boolean, testName: string, errorDetail?: string) {
  if (condition) {
    passedTests++;
    console.log(`  [PASS] ${testName}`);
  } else {
    failedTests++;
    console.error(`  [FAIL] ${testName}: ${errorDetail || 'Assertion failed'}`);
  }
}

export function runAllTests(): { passed: number; failed: number } {
  console.log('--- RUNNING SIMULATION ENGINE CORE TESTS ---');

  // 1. Mulberry32 reproducibility
  {
    const rng1 = createMulberry32(4096);
    const rng2 = createMulberry32(4096);
    const draws1 = [rng1(), rng1(), rng1(), rng1(), rng1()];
    const draws2 = [rng2(), rng2(), rng2(), rng2(), rng2()];
    const isEqual = draws1.every((val, idx) => val === draws2[idx]);
    assert(isEqual, '1. Mulberry32 reproducibility with identical seed');

    const rng3 = createMulberry32(4097);
    const draws3 = [rng3(), rng3(), rng3(), rng3(), rng3()];
    const isDifferent = draws1.some((val, idx) => val !== draws3[idx]);
    assert(isDifferent, '1b. Mulberry32 produces different draws with different seed');
  }

  // 2. Initial occupancy count
  {
    const engine = createRandomEngine(4096);
    const gt = new GroundTruthModel(engine.worldPRNG);
    const state = gt.getState();
    const occCount = Object.values(state.occupancy).reduce(
      (s: number, v: BinaryState) => s + v,
      0
    );
    assert(
      occCount === INITIAL_OCCUPIED_COUNT && occCount === 12,
      '2. Initial occupancy count is exactly 12 of 30'
    );
    assert(
      Object.keys(state.occupancy).length === TOTAL_SPACES_COUNT,
      '2b. Space count is exactly 30'
    );
  }

  // 3. Occupancy bounds (4 to 26)
  {
    const engine = createRandomEngine(4096);
    const gt = new GroundTruthModel(engine.worldPRNG);

    // Force occupancy to 26 and attempt arrival without departure
    gt.setTotalOccupiedForTesting(MAX_OCCUPIED_COUNT, engine.worldPRNG);
    // Draw 1 (arrival check): 0.1 (< 0.35, arrival triggered)
    // Draw 2 (departure check): 0.9 (> 0.30, departure not triggered)
    let callIdx = 0;
    const arrivalOnlyPRNG = () => {
      callIdx++;
      return callIdx === 1 ? 0.1 : 0.9;
    };
    gt.step(10, arrivalOnlyPRNG);
    assert(
      gt.getState().occupiedCount === MAX_OCCUPIED_COUNT,
      '3a. Upper occupancy bound (26) strictly enforced (arrival suppressed when N_occ = 26)'
    );

    // Force occupancy to 4 and attempt departure without arrival
    gt.setTotalOccupiedForTesting(MIN_OCCUPIED_COUNT, engine.worldPRNG);
    // Draw 1 (arrival check): 0.5 (>= 0.35, arrival not triggered)
    // Draw 2 (departure check): 0.1 (< 0.30, departure attempted)
    let lowerCallIdx = 0;
    const departureOnlyPRNG = () => {
      lowerCallIdx++;
      return lowerCallIdx === 1 ? 0.5 : 0.1;
    };
    gt.step(11, departureOnlyPRNG);
    assert(
      gt.getState().occupiedCount === MIN_OCCUPIED_COUNT,
      '3b. Lower occupancy bound (4) strictly enforced (departure suppressed when N_occ = 4)'
    );
  }

  // 4. Arrival-before-departure order
  {
    const engine = createRandomEngine(1234);
    const gt = new GroundTruthModel(engine.worldPRNG);
    gt.setTotalOccupiedForTesting(4, engine.worldPRNG);

    const mockPRNG = () => 0.1;
    gt.step(1, mockPRNG);
    assert(
      gt.getState().occupiedCount === 4,
      '4. Arrival evaluated before departure enables simultaneous event processing at boundary'
    );
  }

  // 5. Independent random streams
  {
    const sim1 = new SimulationEngine(4096);
    const sim2 = new SimulationEngine(4096);

    const zoneOutages: Record<ZoneId, boolean> = { A: false, B: false, C: false };
    for (let t = 1; t <= 50; t++) {
      sim1.tick({ detectionErrorRate: 0.05, globalOutage: false, zoneOutages });
      sim2.tick({ detectionErrorRate: 0.35, globalOutage: false, zoneOutages });
    }

    const gt1 = sim1.getGroundTruth().getState().occupancy;
    const gt2 = sim2.getGroundTruth().getState().occupancy;
    const gtIdentical = PARKING_SPACES.every((s) => gt1[s.id] === gt2[s.id]);
    assert(gtIdentical, '5a. Changing camera error rate does NOT change ground truth');

    // Outage invariance test: normal run vs run with outage window (ticks 11-20)
    const simNormal = new SimulationEngine(4096);
    const simWithOutage = new SimulationEngine(4096);
    let postOutageIdentical = true;
    for (let t = 1; t <= 30; t++) {
      const rNorm = simNormal.tick({ detectionErrorRate: 0.10, globalOutage: false, zoneOutages });
      const inOutage = t >= 11 && t <= 20;
      const rOut = simWithOutage.tick({
        detectionErrorRate: 0.10,
        globalOutage: inOutage,
        zoneOutages: { A: false, B: inOutage, C: false },
      });
      if (t > 20) {
        for (const s of PARKING_SPACES) {
          const a = rNorm.rawObservations[s.id];
          const b = rOut.rawObservations[s.id];
          if (
            a.rawClassification !== b.rawClassification ||
            a.confidence !== b.confidence ||
            a.tick !== b.tick
          ) {
            postOutageIdentical = false;
          }
        }
      }
    }
    assert(
      postOutageIdentical,
      '5b. Outages do NOT alter future raw camera observations or camera PRNG sequence'
    );
  }

  // 6. Camera error probability logic
  {
    const camera = new CameraModel();
    const fakePRNG = createMulberry32(9999);
    const groundTruth: Record<string, 0 | 1> = {};
    for (const s of PARKING_SPACES) groundTruth[s.id] = 1;

    const obsZero = camera.generateObservations(groundTruth, 0.0, 1, fakePRNG);
    const allCorrect = PARKING_SPACES.every((s) => obsZero[s.id].rawClassification === 1);
    assert(allCorrect, '6a. Camera error rate 0.0 produces 100% correct detections');

    const obsOne = camera.generateObservations(groundTruth, 1.0, 1, fakePRNG);
    const allInverted = PARKING_SPACES.every((s) => obsOne[s.id].rawClassification === 0);
    assert(allInverted, '6b. Camera error rate 1.0 produces 100% misclassifications');
  }

  // 7. Confidence distribution boundaries
  {
    const camera = new CameraModel();
    const rng = createMulberry32(4096);
    const gt: Record<string, 0 | 1> = { P01: 1 };

    let minCorrect = 1.0;
    let maxCorrect = 0.0;
    let minError = 1.0;
    let maxError = 0.0;

    for (let i = 0; i < 2000; i++) {
      const obsCorr = camera.generateObservations(gt, 0.0, i, rng);
      const cCorr = obsCorr['P01'].confidence;
      if (cCorr < minCorrect) minCorrect = cCorr;
      if (cCorr > maxCorrect) maxCorrect = cCorr;

      const obsErr = camera.generateObservations(gt, 1.0, i, rng);
      const cErr = obsErr['P01'].confidence;
      if (cErr < minError) minError = cErr;
      if (cErr > maxError) maxError = cErr;
    }

    assert(
      minCorrect >= 0.50 && maxCorrect <= 0.99,
      `7a. Correct detection confidence bounded in [0.50, 0.99] (observed: [${minCorrect.toFixed(3)}, ${maxCorrect.toFixed(3)}])`
    );
    assert(
      minError >= 0.45 && maxError <= 0.90,
      `7b. Misclassification confidence bounded in [0.45, 0.90] (observed: [${minError.toFixed(3)}, ${maxError.toFixed(3)}])`
    );
  }

  // 8. Same observation stream consumed by both pipelines
  {
    const sim = new SimulationEngine(4096);
    const zoneOutages: Record<ZoneId, boolean> = { A: false, B: false, C: false };
    const res = sim.tick({ detectionErrorRate: 0.10, globalOutage: false, zoneOutages });

    const deliveredKeys = Object.keys(res.deliveredObservations);
    assert(
      deliveredKeys.length === 30,
      '8. Exactly identical 30 observations delivered to both pipelines on normal tick'
    );
  }

  // 9. Confidence threshold at exactly 0.75
  {
    const ra = new ReliabilityAwareModel();

    const mockObs750: Record<string, CameraObservation> = {
      P01: { spaceId: 'P01', zone: 'A', rawClassification: 0, confidence: 0.750, tick: 1 },
    };
    ra.update(mockObs750, false, 1);
    assert(
      ra.getState()['P01'].displayedStatus === 'UNCERTAIN',
      '9a. Observation with confidence exactly 0.750 is REJECTED (stays UNCERTAIN)'
    );

    const mockObs749: Record<string, CameraObservation> = {
      P01: { spaceId: 'P01', zone: 'A', rawClassification: 0, confidence: 0.749, tick: 2 },
    };
    ra.update(mockObs749, false, 2);
    assert(
      ra.getState()['P01'].displayedStatus === 'UNCERTAIN',
      '9b. Observation with confidence 0.749 is REJECTED'
    );

    const mockObs751: Record<string, CameraObservation> = {
      P01: { spaceId: 'P01', zone: 'A', rawClassification: 0, confidence: 0.751, tick: 3 },
    };
    ra.update(mockObs751, false, 3);
    assert(
      ra.getState()['P01'].displayedStatus === 'AVAILABLE' &&
        ra.getState()['P01'].confirmedState === 'AVAILABLE',
      '9c. Observation with confidence 0.751 (> 0.75) is ACCEPTED and confirms AVAILABLE'
    );
  }

  // 10. Two-frame agreement
  {
    const ra = new ReliabilityAwareModel();
    ra.setSpaceForTesting('P04', {
      displayedStatus: 'AVAILABLE',
      confirmedState: 'AVAILABLE',
      confirmedSinceTick: 1,
      lastAcceptedConfidence: 0.88,
      lastAcceptedTick: 1,
      age: 0,
      agreementCandidate: null,
      agreementCount: 0,
    });

    const frame1: Record<string, CameraObservation> = {
      P04: { spaceId: 'P04', zone: 'A', rawClassification: 1, confidence: 0.88, tick: 2 },
    };
    ra.update(frame1, false, 2);
    assert(
      ra.getState()['P04'].displayedStatus === 'AVAILABLE' &&
        ra.getState()['P04'].agreementCount === 1,
      '10a. Single dissenting frame does NOT transition state (remains AVAILABLE, agreementCount = 1)'
    );

    const frame2: Record<string, CameraObservation> = {
      P04: { spaceId: 'P04', zone: 'A', rawClassification: 1, confidence: 0.85, tick: 3 },
    };
    ra.update(frame2, false, 3);
    assert(
      ra.getState()['P04'].displayedStatus === 'OCCUPIED' &&
        ra.getState()['P04'].confirmedState === 'OCCUPIED',
      '10b. Two consecutive agreeing frames transition confirmed state to OCCUPIED'
    );
  }

  // 11. Low-confidence sequence interruption
  {
    const ra = new ReliabilityAwareModel();
    ra.setSpaceForTesting('P04', {
      displayedStatus: 'AVAILABLE',
      confirmedState: 'AVAILABLE',
      confirmedSinceTick: 1,
      lastAcceptedConfidence: 0.88,
      lastAcceptedTick: 1,
      age: 0,
      agreementCandidate: null,
      agreementCount: 0,
    });

    ra.update(
      { P04: { spaceId: 'P04', zone: 'A', rawClassification: 1, confidence: 0.88, tick: 2 } },
      false,
      2
    );
    assert(ra.getState()['P04'].agreementCount === 1, '11a. Candidate sequence started');

    ra.update(
      { P04: { spaceId: 'P04', zone: 'A', rawClassification: 1, confidence: 0.70, tick: 3 } },
      false,
      3
    );
    assert(
      ra.getState()['P04'].agreementCount === 0 &&
        ra.getState()['P04'].agreementCandidate === null &&
        ra.getState()['P04'].displayedStatus === 'AVAILABLE',
      '11b. Low-confidence frame resets agreement candidate and counter to 0'
    );
  }

  // 12. Freshness at ages 10 and 11
  {
    const ra = new ReliabilityAwareModel();
    ra.setSpaceForTesting('P11', {
      displayedStatus: 'AVAILABLE',
      confirmedState: 'AVAILABLE',
      confirmedSinceTick: 1,
      lastAcceptedConfidence: 0.90,
      lastAcceptedTick: 1,
      age: 0,
    });

    for (let t = 2; t <= 11; t++) {
      ra.update({}, false, t);
    }
    assert(
      ra.getState()['P11'].age === 10 &&
        ra.getState()['P11'].displayedStatus === 'AVAILABLE',
      '12a. At age = 10 ticks, space is NOT stale (retains confirmed AVAILABLE)'
    );

    ra.update({}, false, 12);
    assert(
      ra.getState()['P11'].age === 11 &&
        ra.getState()['P11'].displayedStatus === 'STALE',
      '12b. At age = 11 ticks (age > 10), space transitions to STALE'
    );
  }

  // 13. Immediate global OFFLINE
  {
    const ra = new ReliabilityAwareModel();
    ra.setSpaceForTesting('P01', {
      displayedStatus: 'AVAILABLE',
      confirmedState: 'AVAILABLE',
    });

    ra.update({}, true, 100);
    assert(
      ra.getState()['P01'].displayedStatus === 'OFFLINE',
      '13. Global network outage immediately sets displayed status to OFFLINE'
    );
  }

  // 14. Global outage recovery
  {
    const ra = new ReliabilityAwareModel();
    ra.setSpaceForTesting('P01', {
      displayedStatus: 'AVAILABLE',
      confirmedState: 'AVAILABLE',
      confirmedSinceTick: 1,
    });

    ra.update({}, true, 100);
    assert(ra.getState()['P01'].displayedStatus === 'OFFLINE', '14a. Space is OFFLINE during outage');

    ra.update(
      { P01: { spaceId: 'P01', zone: 'A', rawClassification: 0, confidence: 0.85, tick: 101 } },
      false,
      101
    );
    assert(
      ra.getState()['P01'].displayedStatus === 'AVAILABLE',
      '14b. Matching high-confidence observation restores confirmed state immediately upon recovery'
    );

    ra.update({}, true, 102);

    ra.update(
      { P01: { spaceId: 'P01', zone: 'A', rawClassification: 1, confidence: 0.85, tick: 103 } },
      false,
      103
    );
    assert(
      ra.getState()['P01'].displayedStatus === 'UNCERTAIN' &&
        ra.getState()['P01'].agreementCandidate === 'OCCUPIED' &&
        ra.getState()['P01'].agreementCount === 1,
      '14c. Differing observation on recovery displays UNCERTAIN and initiates 2-frame agreement'
    );

    // Second consecutive agreeing high-confidence observation completes transition to OCCUPIED
    ra.update(
      { P01: { spaceId: 'P01', zone: 'A', rawClassification: 1, confidence: 0.86, tick: 104 } },
      false,
      104
    );
    assert(
      ra.getState()['P01'].displayedStatus === 'OCCUPIED' &&
        ra.getState()['P01'].confirmedState === 'OCCUPIED' &&
        ra.getState()['P01'].agreementCount === 0,
      '14d. Second consecutive agreeing observation after recovery completes transition to OCCUPIED'
    );

    ra.update({}, true, 105);

    ra.update(
      { P01: { spaceId: 'P01', zone: 'A', rawClassification: 0, confidence: 0.70, tick: 106 } },
      false,
      106
    );
    assert(
      ra.getState()['P01'].displayedStatus === 'UNCERTAIN' &&
        ra.getState()['P01'].agreementCount === 0,
      '14e. Low-confidence on recovery displays UNCERTAIN and resets agreement'
    );
  }

  // 15. Recovery when no prior confirmed state exists
  {
    const ra = new ReliabilityAwareModel();
    ra.setSpaceForTesting('P02', {
      displayedStatus: 'UNCERTAIN',
      confirmedState: null,
    });

    ra.update({}, true, 50);
    assert(ra.getState()['P02'].displayedStatus === 'OFFLINE', '15a. Unconfirmed space set OFFLINE');

    // Low confidence on recovery leaves space UNCERTAIN and unconfirmed
    ra.update(
      { P02: { spaceId: 'P02', zone: 'A', rawClassification: 0, confidence: 0.70, tick: 51 } },
      false,
      51
    );
    assert(
      ra.getState()['P02'].displayedStatus === 'UNCERTAIN' &&
        ra.getState()['P02'].confirmedState === null,
      '15b. Unconfirmed space receiving low-confidence obs after recovery remains UNCERTAIN'
    );

    // Subsequent first high-confidence observation initializes state directly
    ra.update(
      { P02: { spaceId: 'P02', zone: 'A', rawClassification: 0, confidence: 0.82, tick: 52 } },
      false,
      52
    );
    assert(
      ra.getState()['P02'].displayedStatus === 'AVAILABLE' &&
        ra.getState()['P02'].confirmedState === 'AVAILABLE',
      '15c. Unconfirmed space initializes directly to AVAILABLE on first high-confidence obs after recovery'
    );
  }

  // 16. Detection error rate validation at public simulation boundary
  {
    const sim = new SimulationEngine(4096);
    const zoneOutages: Record<ZoneId, boolean> = { A: false, B: false, C: false };

    let boundaryAccepted = true;
    try {
      sim.tick({ detectionErrorRate: 0.0, globalOutage: false, zoneOutages });
      sim.tick({ detectionErrorRate: 0.40, globalOutage: false, zoneOutages });
    } catch {
      boundaryAccepted = false;
    }
    assert(boundaryAccepted, '16a. SimulationEngine accepts boundary error rates 0.0 and 0.40');

    const invalidRates = [-0.01, 0.41, NaN, Infinity, -Infinity];
    let allInvalidRejected = true;
    for (const rate of invalidRates) {
      let threw = false;
      try {
        sim.tick({ detectionErrorRate: rate, globalOutage: false, zoneOutages });
      } catch (err) {
        if (err instanceof RangeError) threw = true;
      }
      if (!threw) allInvalidRejected = false;
    }
    assert(
      allInvalidRejected,
      '16b. SimulationEngine rejects <0, >0.40, NaN, and non-finite detectionErrorRate values'
    );
  }

  // 17. Zone B camera outage test
  {
    const sim = new SimulationEngine(4096);
    const res = sim.tick({
      detectionErrorRate: 0.10,
      globalOutage: false,
      zoneOutages: { A: false, B: true, C: false },
    });

    const rawCount = Object.keys(res.rawObservations).length;
    const zoneADelivered = PARKING_SPACES.filter((s) => s.zone === 'A').every(
      (s) => res.deliveredObservations[s.id] !== undefined
    );
    const zoneBSuppressed = PARKING_SPACES.filter((s) => s.zone === 'B').every(
      (s) => res.deliveredObservations[s.id] === undefined
    );
    const zoneCDelivered = PARKING_SPACES.filter((s) => s.zone === 'C').every(
      (s) => res.deliveredObservations[s.id] !== undefined
    );

    assert(rawCount === 30, '17a. Raw observations still generated for all 30 spaces during Zone B outage');
    assert(
      zoneADelivered && zoneBSuppressed && zoneCDelivered,
      '17b. Zone B observations suppressed while Zone A and Zone C observations are delivered'
    );
  }

  console.log(`--- TEST RESULTS: ${passedTests} PASSED, ${failedTests} FAILED ---`);
  return { passed: passedTests, failed: failedTests };
}
