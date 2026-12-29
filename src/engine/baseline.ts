import { PARKING_SPACES } from './constants';
import { BaselineSpaceState, CameraObservation } from './types';

export class BaselineModel {
  private state: Record<string, BaselineSpaceState>;

  constructor() {
    this.state = {};
    for (const space of PARKING_SPACES) {
      // Prior to receiving observations, default initial state is AVAILABLE
      this.state[space.id] = {
        spaceId: space.id,
        displayedStatus: 'AVAILABLE',
        lastObservedTick: 0,
      };
    }
  }

  /**
   * Process delivered observations (Section 6).
   * Maps raw classification directly to AVAILABLE (0) or OCCUPIED (1).
   * Latching: When delivery is suppressed, holds previous state indefinitely.
   */
  public update(
    deliveredObservations: Record<string, CameraObservation>,
    tick: number
  ): Record<string, BaselineSpaceState> {
    for (const space of PARKING_SPACES) {
      const obs = deliveredObservations[space.id];
      if (obs) {
        this.state[space.id] = {
          spaceId: space.id,
          displayedStatus: obs.rawClassification === 0 ? 'AVAILABLE' : 'OCCUPIED',
          lastObservedTick: tick,
        };
      }
      // If no observation delivered (outage), retain previous state (latched)
    }

    return this.getState();
  }

  public getState(): Record<string, BaselineSpaceState> {
    const copy: Record<string, BaselineSpaceState> = {};
    for (const id in this.state) {
      copy[id] = { ...this.state[id] };
    }
    return copy;
  }
}
