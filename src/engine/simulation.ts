import { createRandomEngine, RandomEngine } from './random';
import { GroundTruthModel } from './groundTruth';
import { CameraModel } from './camera';
import { BaselineModel } from './baseline';
import { ReliabilityAwareModel } from './reliabilityAware';
import {
  MIN_DETECTION_ERROR_RATE,
  MAX_DETECTION_ERROR_RATE,
} from './constants';
import {
  SimulationTickInput,
  SimulationTickResult,
} from './types';

export class SimulationEngine {
  private randomEngine: RandomEngine;
  private groundTruth: GroundTruthModel;
  private camera: CameraModel;
  private baseline: BaselineModel;
  private reliabilityAware: ReliabilityAwareModel;
  private currentTick: number;

  constructor(masterSeed: number = 4096) {
    this.randomEngine = createRandomEngine(masterSeed);
    this.groundTruth = new GroundTruthModel(this.randomEngine.worldPRNG);
    this.camera = new CameraModel();
    this.baseline = new BaselineModel();
    this.reliabilityAware = new ReliabilityAwareModel();
    this.currentTick = 0;
  }

  /**
   * Resets the entire simulation to tick 0 with a given master seed.
   */
  public reset(masterSeed: number): void {
    this.randomEngine = createRandomEngine(masterSeed);
    this.groundTruth = new GroundTruthModel(this.randomEngine.worldPRNG);
    this.camera = new CameraModel();
    this.baseline = new BaselineModel();
    this.reliabilityAware = new ReliabilityAwareModel();
    this.currentTick = 0;
  }

  /**
   * Advances the simulation by exactly one discrete tick (Section 3.1 & 4.3).
   */
  public tick(input: SimulationTickInput): SimulationTickResult {
    if (
      !Number.isFinite(input.detectionErrorRate) ||
      input.detectionErrorRate < MIN_DETECTION_ERROR_RATE ||
      input.detectionErrorRate > MAX_DETECTION_ERROR_RATE
    ) {
      throw new RangeError(
        `detectionErrorRate must be a finite number between ${MIN_DETECTION_ERROR_RATE} and ${MAX_DETECTION_ERROR_RATE}, received ${input.detectionErrorRate}`
      );
    }

    this.currentTick += 1;

    // 1. Advance Ground Truth using world PRNG stream
    this.groundTruth.step(this.currentTick, this.randomEngine.worldPRNG);
    const gtState = this.groundTruth.getState();

    // 2. Generate Camera Observations unconditionally using camera PRNG stream
    const rawObservations = this.camera.generateObservations(
      gtState.occupancy,
      input.detectionErrorRate,
      this.currentTick,
      this.randomEngine.cameraPRNG
    );

    // 3. Filter delivered observations based on outage status
    const deliveredObservations = this.camera.filterDeliveredObservations(
      rawObservations,
      input.globalOutage,
      input.zoneOutages
    );

    // 4. Update Baseline Tracking Pipeline
    const baselineState = this.baseline.update(
      deliveredObservations,
      this.currentTick
    );

    // 5. Update Reliability-Aware Tracking Pipeline
    const raState = this.reliabilityAware.update(
      deliveredObservations,
      input.globalOutage,
      this.currentTick
    );

    return {
      tick: this.currentTick,
      groundTruth: gtState,
      rawObservations,
      deliveredObservations,
      baseline: baselineState,
      reliabilityAware: raState,
    };
  }

  public getCurrentTick(): number {
    return this.currentTick;
  }

  public getGroundTruth(): GroundTruthModel {
    return this.groundTruth;
  }

  public getCamera(): CameraModel {
    return this.camera;
  }

  public getBaseline(): BaselineModel {
    return this.baseline;
  }

  public getReliabilityAware(): ReliabilityAwareModel {
    return this.reliabilityAware;
  }
}
