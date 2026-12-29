import {
  PARKING_SPACES,
  CONFIDENCE_THRESHOLD,
  REQUIRED_AGREEMENT_COUNT,
  STALE_AGE_THRESHOLD,
} from './constants';
import {
  CameraObservation,
  ReliabilityAwareSpaceState,
} from './types';

export class ReliabilityAwareModel {
  private state: Record<string, ReliabilityAwareSpaceState>;

  constructor() {
    this.state = {};
    for (const space of PARKING_SPACES) {
      // Section 7.3: All spaces start with displayed status UNCERTAIN at t = 0
      this.state[space.id] = {
        spaceId: space.id,
        displayedStatus: 'UNCERTAIN',
        confirmedState: null,
        agreementCandidate: null,
        agreementCount: 0,
        lastAcceptedConfidence: 0,
        lastAcceptedTick: 0,
        confirmedSinceTick: 0,
        age: 0,
      };
    }
  }

  /**
   * Process delivered observations (Section 7).
   * Rules:
   * 1. Global outage: immediately reports OFFLINE for all spaces.
   * 2. Global outage recovery:
   *    - If no prior confirmed state: first high-confidence obs (c > 0.75) initializes directly.
   *    - If prior confirmed state exists:
   *      - If first high-confidence obs matches confirmed state: restored immediately.
   *      - If it differs: displays UNCERTAIN and starts 2-frame agreement.
   *      - If low-confidence (c <= 0.75): displays UNCERTAIN, leaves unconfirmed, resets agreement.
   * 3. Normal / Live feed:
   *    - c > 0.75 required for confirmation & transitions.
   *    - c <= 0.75 breaks any pending agreement candidate & resets agreement count to 0.
   *    - 2 consecutive high-confidence agreeing frames required to transition.
   * 4. Freshness:
   *    - age <= 10 not stale.
   *    - age > 10 (11+) transitions to STALE (e.g. zone camera silence).
   */
  public update(
    deliveredObservations: Record<string, CameraObservation>,
    globalOutage: boolean,
    tick: number
  ): Record<string, ReliabilityAwareSpaceState> {
    if (globalOutage) {
      // Immediate OFFLINE for all spaces (Section 7.5 item 3)
      for (const space of PARKING_SPACES) {
        const s = this.state[space.id];
        s.displayedStatus = 'OFFLINE';
        // Age increments while offline/undelivered
        s.age += 1;
        // Agreement counter is reset
        s.agreementCandidate = null;
        s.agreementCount = 0;
      }
      return this.getState();
    }

    for (const space of PARKING_SPACES) {
      const s = this.state[space.id];
      const obs = deliveredObservations[space.id];
      const wasOffline = s.displayedStatus === 'OFFLINE';

      if (obs) {
        // Observation delivered for this space
        const observedState = obs.rawClassification === 0 ? 'AVAILABLE' : 'OCCUPIED';
        const isHighConfidence = obs.confidence > CONFIDENCE_THRESHOLD; // strict: c > 0.75

        if (wasOffline) {
          // Recovering from Global Outage (Section 7.5 item 4)
          if (!s.confirmedState) {
            // No prior confirmed state existed before outage
            if (isHighConfidence) {
              s.confirmedState = observedState;
              s.displayedStatus = observedState;
              s.confirmedSinceTick = tick;
              s.lastAcceptedConfidence = obs.confidence;
              s.lastAcceptedTick = tick;
              s.age = 0;
              s.agreementCandidate = null;
              s.agreementCount = 0;
            } else {
              s.displayedStatus = 'UNCERTAIN';
              s.age += 1;
              s.agreementCandidate = null;
              s.agreementCount = 0;
            }
          } else {
            // Space had a prior confirmed state
            if (isHighConfidence) {
              if (observedState === s.confirmedState) {
                // Matches prior confirmed state -> restore immediately
                s.displayedStatus = observedState;
                s.lastAcceptedConfidence = obs.confidence;
                s.lastAcceptedTick = tick;
                s.age = 0;
                s.agreementCandidate = null;
                s.agreementCount = 0;
              } else {
                // Differs from prior confirmed state -> display UNCERTAIN, start 2-frame agreement
                s.displayedStatus = 'UNCERTAIN';
                s.lastAcceptedConfidence = obs.confidence;
                s.lastAcceptedTick = tick;
                s.age = 0;
                s.agreementCandidate = observedState;
                s.agreementCount = 1;
              }
            } else {
              // Low confidence on recovery -> display UNCERTAIN, reset agreement
              s.displayedStatus = 'UNCERTAIN';
              s.age += 1;
              s.agreementCandidate = null;
              s.agreementCount = 0;
            }
          }
        } else {
          // Normal Live Update (not recovering from global outage on this tick)
          if (!s.confirmedState) {
            // Space has not yet confirmed an initial state (Section 7.3)
            if (isHighConfidence) {
              s.confirmedState = observedState;
              s.displayedStatus = observedState;
              s.confirmedSinceTick = tick;
              s.lastAcceptedConfidence = obs.confidence;
              s.lastAcceptedTick = tick;
              s.age = 0;
              s.agreementCandidate = null;
              s.agreementCount = 0;
            } else {
              // Low confidence leaves it UNCERTAIN
              s.displayedStatus = 'UNCERTAIN';
              s.age += 1;
              s.agreementCandidate = null;
              s.agreementCount = 0;
            }
          } else {
            // Space already has an established confirmedState
            if (isHighConfidence) {
              s.lastAcceptedConfidence = obs.confidence;
              s.lastAcceptedTick = tick;
              s.age = 0;

              if (observedState === s.confirmedState) {
                // Observation agrees with current confirmed state
                // Refresh confirmed state (recovers from STALE or pending uncertainty)
                s.displayedStatus = observedState;
                s.agreementCandidate = null;
                s.agreementCount = 0;
              } else {
                // Observation dissents from current confirmed state
                if (s.agreementCandidate === observedState) {
                  s.agreementCount += 1;
                } else {
                  s.agreementCandidate = observedState;
                  s.agreementCount = 1;
                }

                // Transition requires 2 consecutive high-confidence agreeing observations
                if (s.agreementCount >= REQUIRED_AGREEMENT_COUNT) {
                  s.confirmedState = observedState;
                  s.displayedStatus = observedState;
                  s.confirmedSinceTick = tick;
                  s.agreementCandidate = null;
                  s.agreementCount = 0;
                }
              }
            } else {
              // Low-confidence observation (c <= 0.75):
              // Section 7.4: breaks consecutive agreement sequence, resets candidate & counter
              s.agreementCandidate = null;
              s.agreementCount = 0;
              s.age += 1; // age increments since update wasn't accepted
              // Confirmed state does not change, but check staleness if age exceeds threshold
              if (s.age > STALE_AGE_THRESHOLD) {
                s.displayedStatus = 'STALE';
              }
            }
          }
        }
      } else {
        // No observation delivered for this space (e.g. Zone Camera Silence)
        s.age += 1;
        s.agreementCandidate = null;
        s.agreementCount = 0;

        // Freshness boundary (Section 7.5): age <= 10 not stale, age > 10 (11+) is STALE
        if (s.age > STALE_AGE_THRESHOLD && s.confirmedState !== null) {
          s.displayedStatus = 'STALE';
        }
      }
    }

    return this.getState();
  }

  public getState(): Record<string, ReliabilityAwareSpaceState> {
    const copy: Record<string, ReliabilityAwareSpaceState> = {};
    for (const id in this.state) {
      copy[id] = { ...this.state[id] };
    }
    return copy;
  }

  // Testing helpers
  public setSpaceForTesting(
    spaceId: string,
    updates: Partial<ReliabilityAwareSpaceState>
  ): void {
    if (this.state[spaceId]) {
      this.state[spaceId] = { ...this.state[spaceId], ...updates };
    }
  }
}
