import { PARKING_SPACES, ROLLING_FVR_WINDOW_TICKS } from './constants';
import {
  BaselineSpaceState,
  BinaryState,
  ConfusionCounts,
  DisplayedStatus,
  DualPipelineMetrics,
  PipelineMetrics,
  ReliabilityAwareSpaceState,
} from './types';

interface PendingChange {
  tick: number;
  targetState: 'AVAILABLE' | 'OCCUPIED';
}

interface RollingFvrEntry {
  fn: number;
  nOcc: number;
}

class SinglePipelineMetricsTracker {
  private counts: ConfusionCounts = {
    tp: 0,
    fp: 0,
    fn: 0,
    tn: 0,
    wOcc: 0,
    wVac: 0,
  };
  private rollingWindow: RollingFvrEntry[] = [];
  private pendingChanges: Record<string, PendingChange | null> = {};
  private latencySum = 0;
  private confirmedChangeCount = 0;
  private misleadingCount = 0;

  constructor() {
    for (const space of PARKING_SPACES) {
      this.pendingChanges[space.id] = null;
    }
  }

  public recordTick(
    tick: number,
    prevOccupancy: Record<string, BinaryState>,
    currentOccupancy: Record<string, BinaryState>,
    displayedStates: Record<string, DisplayedStatus>,
    isNewMisleadingEvent: boolean
  ): void {
    let tickFn = 0;
    let tickNOcc = 0;

    for (const space of PARKING_SPACES) {
      const id = space.id;
      const gt = currentOccupancy[id];
      const prevGt = prevOccupancy[id];
      const displayed = displayedStates[id];

      // Track ground-truth change for update latency
      if (gt !== prevGt) {
        this.pendingChanges[id] = {
          tick,
          targetState: gt === 1 ? 'OCCUPIED' : 'AVAILABLE',
        };
      }

      // Check if pending ground-truth change is now confirmed with a definite matching display
      const pending = this.pendingChanges[id];
      if (
        pending !== null &&
        (displayed === 'AVAILABLE' || displayed === 'OCCUPIED') &&
        displayed === pending.targetState
      ) {
        this.latencySum += tick - pending.tick;
        this.confirmedChangeCount += 1;
        this.pendingChanges[id] = null;
      }

      // Update confusion matrix (OCCUPIED is the positive class)
      if (gt === 1) {
        tickNOcc += 1;
        if (displayed === 'OCCUPIED') {
          this.counts.tp += 1;
        } else if (displayed === 'AVAILABLE') {
          this.counts.fn += 1;
          tickFn += 1;
        } else {
          // UNCERTAIN, STALE, or OFFLINE
          this.counts.wOcc += 1;
        }
      } else {
        if (displayed === 'OCCUPIED') {
          this.counts.fp += 1;
        } else if (displayed === 'AVAILABLE') {
          this.counts.tn += 1;
        } else {
          // UNCERTAIN, STALE, or OFFLINE
          this.counts.wVac += 1;
        }
      }
    }

    // Update rolling 30-tick FVR window
    this.rollingWindow.push({ fn: tickFn, nOcc: tickNOcc });
    if (this.rollingWindow.length > ROLLING_FVR_WINDOW_TICKS) {
      this.rollingWindow.shift();
    }

    if (isNewMisleadingEvent) {
      this.misleadingCount += 1;
    }
  }

  public getMetrics(): PipelineMetrics {
    const { tp, fp, fn, tn, wOcc, wVac } = this.counts;
    const nOcc = tp + fn + wOcc;
    const nDef = tp + fp + fn + tn;
    const nTotal = nDef + wOcc + wVac;

    const precision = tp + fp > 0 ? tp / (tp + fp) : null;
    const recall = tp + fn > 0 ? tp / (tp + fn) : null;
    const f1 =
      precision !== null && recall !== null && precision + recall > 0
        ? (2 * precision * recall) / (precision + recall)
        : null;
    const fvr = nOcc > 0 ? fn / nOcc : null;
    const coverage = nTotal > 0 ? (nDef / nTotal) * 100 : null;

    let rollingFn = 0;
    let rollingNOcc = 0;
    for (const entry of this.rollingWindow) {
      rollingFn += entry.fn;
      rollingNOcc += entry.nOcc;
    }
    const rolling30Fvr = rollingNOcc > 0 ? rollingFn / rollingNOcc : null;

    const updateLatency =
      this.confirmedChangeCount > 0
        ? this.latencySum / this.confirmedChangeCount
        : null;

    return {
      counts: { ...this.counts },
      nOcc,
      nDef,
      nTotal,
      precision,
      recall,
      f1,
      fvr,
      rolling30Fvr,
      coverage,
      updateLatency,
      confirmedChangeCount: this.confirmedChangeCount,
      misleadingRecommendations: this.misleadingCount,
    };
  }
}

export class MetricsTracker {
  private prevOccupancy: Record<string, BinaryState>;
  private baselineTracker: SinglePipelineMetricsTracker;
  private raTracker: SinglePipelineMetricsTracker;

  constructor(initialOccupancy: Record<string, BinaryState>) {
    this.prevOccupancy = { ...initialOccupancy };
    this.baselineTracker = new SinglePipelineMetricsTracker();
    this.raTracker = new SinglePipelineMetricsTracker();
  }

  public recordTick(
    tick: number,
    currentOccupancy: Record<string, BinaryState>,
    baselineState: Record<string, BaselineSpaceState>,
    raState: Record<string, ReliabilityAwareSpaceState>,
    baselineMisleadingEvent: boolean = false,
    raMisleadingEvent: boolean = false
  ): DualPipelineMetrics {
    const baseDisplayed: Record<string, DisplayedStatus> = {};
    const raDisplayed: Record<string, DisplayedStatus> = {};

    for (const space of PARKING_SPACES) {
      baseDisplayed[space.id] = baselineState[space.id].displayedStatus;
      raDisplayed[space.id] = raState[space.id].displayedStatus;
    }

    this.baselineTracker.recordTick(
      tick,
      this.prevOccupancy,
      currentOccupancy,
      baseDisplayed,
      baselineMisleadingEvent
    );

    this.raTracker.recordTick(
      tick,
      this.prevOccupancy,
      currentOccupancy,
      raDisplayed,
      raMisleadingEvent
    );

    this.prevOccupancy = { ...currentOccupancy };
    return this.getMetrics();
  }

  public getMetrics(): DualPipelineMetrics {
    return {
      baseline: this.baselineTracker.getMetrics(),
      reliabilityAware: this.raTracker.getMetrics(),
    };
  }
}
