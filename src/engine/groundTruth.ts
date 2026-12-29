import { PRNG } from './random';
import {
  PARKING_SPACES,
  INITIAL_OCCUPIED_COUNT,
  MIN_OCCUPIED_COUNT,
  MAX_OCCUPIED_COUNT,
  ARRIVAL_PROBABILITY,
  DEPARTURE_PROBABILITY,
} from './constants';
import { BinaryState, GroundTruthState } from './types';

export class GroundTruthModel {
  private occupancy: Record<string, BinaryState>;
  private occupiedCount: number;
  private lastChangedTick: Record<string, number>;

  constructor(prng: PRNG) {
    this.occupancy = {};
    this.lastChangedTick = {};
    this.occupiedCount = 0;
    this.initialize(prng);
  }

  private initialize(prng: PRNG): void {
    // Initialize all 30 spaces to 0 (VACANT)
    const spaceIds = PARKING_SPACES.map((s) => s.id);
    for (const id of spaceIds) {
      this.occupancy[id] = 0;
      this.lastChangedTick[id] = 0;
    }

    // Select exactly 12 distinct spaces uniformly without replacement using world PRNG
    const pool = [...spaceIds];
    for (let i = 0; i < INITIAL_OCCUPIED_COUNT; i++) {
      const idx = Math.floor(prng() * pool.length);
      const chosen = pool.splice(idx, 1)[0];
      this.occupancy[chosen] = 1;
    }
    this.occupiedCount = INITIAL_OCCUPIED_COUNT;
  }

  /**
   * Deterministic per-tick event processing (Section 4.3):
   * 1. Arrival check (P = 0.35, N_occ < 26)
   * 2. Departure check (P = 0.30, N_occ > 4 evaluated after arrival)
   */
  public step(tick: number, prng: PRNG): void {
    // 1. Arrival Evaluation
    const uArr = prng();
    if (uArr < ARRIVAL_PROBABILITY && this.occupiedCount < MAX_OCCUPIED_COUNT) {
      const vacantBays = PARKING_SPACES.map((s) => s.id).filter(
        (id) => this.occupancy[id] === 0
      );
      if (vacantBays.length > 0) {
        const k = Math.floor(prng() * vacantBays.length);
        const bayToOccupy = vacantBays[k];
        this.occupancy[bayToOccupy] = 1;
        this.occupiedCount += 1;
        this.lastChangedTick[bayToOccupy] = tick;
      }
    }

    // 2. Departure Evaluation (occupancy evaluated after arrival step)
    const uDep = prng();
    if (uDep < DEPARTURE_PROBABILITY && this.occupiedCount > MIN_OCCUPIED_COUNT) {
      const occupiedBays = PARKING_SPACES.map((s) => s.id).filter(
        (id) => this.occupancy[id] === 1
      );
      if (occupiedBays.length > 0) {
        const m = Math.floor(prng() * occupiedBays.length);
        const bayToVacate = occupiedBays[m];
        this.occupancy[bayToVacate] = 0;
        this.occupiedCount -= 1;
        this.lastChangedTick[bayToVacate] = tick;
      }
    }
  }

  public getState(): GroundTruthState {
    return {
      occupancy: { ...this.occupancy },
      occupiedCount: this.occupiedCount,
      lastChangedTick: { ...this.lastChangedTick },
    };
  }

  // Helper for test injections
  public setOccupancyForTesting(
    spaceId: string,
    state: BinaryState,
    tick: number = 0
  ): void {
    if (this.occupancy[spaceId] !== state) {
      this.occupancy[spaceId] = state;
      this.lastChangedTick[spaceId] = tick;
      this.occupiedCount = Object.values(this.occupancy).reduce(
        (sum: number, s: BinaryState) => sum + s,
        0
      );
    }
  }

  public setTotalOccupiedForTesting(count: number, prng: PRNG): void {
    const spaceIds = PARKING_SPACES.map((s) => s.id);
    for (const id of spaceIds) {
      this.occupancy[id] = 0;
    }
    const pool = [...spaceIds];
    for (let i = 0; i < count; i++) {
      const idx = Math.floor(prng() * pool.length);
      const chosen = pool.splice(idx, 1)[0];
      this.occupancy[chosen] = 1;
    }
    this.occupiedCount = count;
  }
}
