import { ParkingSpaceMetadata, ZoneId } from './types';

// Authoritative Parking Spaces (Section 2.2 of SIMULATION_LOGIC_SPEC.md)
export const PARKING_SPACES: readonly ParkingSpaceMetadata[] = [
  { id: 'P01', zone: 'A', distance: 25.0 },
  { id: 'P02', zone: 'A', distance: 27.0 },
  { id: 'P03', zone: 'A', distance: 29.0 },
  { id: 'P04', zone: 'A', distance: 31.0 },
  { id: 'P05', zone: 'A', distance: 33.0 },
  { id: 'P06', zone: 'A', distance: 35.0 },
  { id: 'P07', zone: 'A', distance: 37.0 },
  { id: 'P08', zone: 'A', distance: 39.0 },
  { id: 'P09', zone: 'A', distance: 41.0 },
  { id: 'P10', zone: 'A', distance: 43.0 },
  { id: 'P11', zone: 'B', distance: 50.0 },
  { id: 'P12', zone: 'B', distance: 52.5 },
  { id: 'P13', zone: 'B', distance: 55.0 },
  { id: 'P14', zone: 'B', distance: 57.5 },
  { id: 'P15', zone: 'B', distance: 60.0 },
  { id: 'P16', zone: 'B', distance: 62.5 },
  { id: 'P17', zone: 'B', distance: 65.0 },
  { id: 'P18', zone: 'B', distance: 67.5 },
  { id: 'P19', zone: 'B', distance: 70.0 },
  { id: 'P20', zone: 'B', distance: 72.5 },
  { id: 'P21', zone: 'C', distance: 80.0 },
  { id: 'P22', zone: 'C', distance: 83.0 },
  { id: 'P23', zone: 'C', distance: 86.0 },
  { id: 'P24', zone: 'C', distance: 89.0 },
  { id: 'P25', zone: 'C', distance: 92.0 },
  { id: 'P26', zone: 'C', distance: 95.0 },
  { id: 'P27', zone: 'C', distance: 98.0 },
  { id: 'P28', zone: 'C', distance: 101.0 },
  { id: 'P29', zone: 'C', distance: 104.0 },
  { id: 'P30', zone: 'C', distance: 107.0 },
] as const;

export const TOTAL_SPACES_COUNT = 30;
export const INITIAL_OCCUPIED_COUNT = 12;
export const MIN_OCCUPIED_COUNT = 4;
export const MAX_OCCUPIED_COUNT = 26;

// Arrival and Departure Probabilities per tick (Section 4.3)
export const ARRIVAL_PROBABILITY = 0.35;
export const DEPARTURE_PROBABILITY = 0.30;

// Camera Error Rate Bounds (Section 5.2)
export const MIN_DETECTION_ERROR_RATE = 0.0;
export const MAX_DETECTION_ERROR_RATE = 0.40;

// Reliability-Aware Constants (Section 7)
export const CONFIDENCE_THRESHOLD = 0.75; // strict inequality: c > 0.75
export const REQUIRED_AGREEMENT_COUNT = 2; // two consecutive high-confidence observations
export const STALE_AGE_THRESHOLD = 10; // age <= 10 not stale, age > 10 (11+) is STALE

// Recommendation Constants (Section 8)
export const RECOMMENDATION_MIN_CONFIDENCE = 0.85;
export const RECOMMENDATION_MIN_STABILITY_TICKS = 3;
export const RECOMMENDATION_MAX_AGE_TICKS = 3;
export const EMPTY_RECOMMENDATION_LABEL = 'Awaiting Verification';

// Metrics & Experiment Constants (Sections 9 & 10)
export const ROLLING_FVR_WINDOW_TICKS = 30;
export const EXPERIMENT_SEEDS: readonly number[] = [1001, 2002, 3003, 4004, 5005] as const;
export const DEFAULT_EXPERIMENT_TICKS = 300;

export const ZONES: readonly ZoneId[] = ['A', 'B', 'C'] as const;
