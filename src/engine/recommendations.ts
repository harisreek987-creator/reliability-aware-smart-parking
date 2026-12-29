import {
  EMPTY_RECOMMENDATION_LABEL,
  PARKING_SPACES,
  RECOMMENDATION_MAX_AGE_TICKS,
  RECOMMENDATION_MIN_CONFIDENCE,
  RECOMMENDATION_MIN_STABILITY_TICKS,
} from './constants';
import {
  BaselineSpaceState,
  BinaryState,
  DriverRole,
  DualRecommendationResult,
  ParkingSpaceMetadata,
  RecommendationItem,
  RecommendationResult,
  ReliabilityAwareSpaceState,
  ZoneId,
} from './types';

export function isZoneEligible(zone: ZoneId, role: DriverRole): boolean {
  if (role === 'student') {
    // Students: Zones B and C only. Zone A is strictly prohibited.
    return zone === 'B' || zone === 'C';
  }
  // Faculty: Zones A, B, and C.
  return true;
}

function sortAndFormatRecommendations(
  eligibleSpaces: ParkingSpaceMetadata[]
): RecommendationResult {
  if (eligibleSpaces.length === 0) {
    return {
      top: null,
      alternative: null,
      emptyLabel: EMPTY_RECOMMENDATION_LABEL,
    };
  }

  const sorted = [...eligibleSpaces].sort((a, b) => {
    if (a.distance !== b.distance) {
      return a.distance - b.distance;
    }
    return a.id.localeCompare(b.id);
  });

  const toItem = (s: ParkingSpaceMetadata): RecommendationItem => ({
    spaceId: s.id,
    zone: s.zone,
    distance: s.distance,
  });

  return {
    top: toItem(sorted[0]),
    alternative: sorted.length > 1 ? toItem(sorted[1]) : null,
    emptyLabel: null,
  };
}

export function getBaselineRecommendations(
  baselineState: Record<string, BaselineSpaceState>,
  role: DriverRole
): RecommendationResult {
  const eligible = PARKING_SPACES.filter((space) => {
    if (!isZoneEligible(space.zone, role)) return false;
    return baselineState[space.id]?.displayedStatus === 'AVAILABLE';
  });

  return sortAndFormatRecommendations(eligible);
}

export function getReliabilityAwareRecommendations(
  raState: Record<string, ReliabilityAwareSpaceState>,
  role: DriverRole,
  currentTick: number
): RecommendationResult {
  const eligible = PARKING_SPACES.filter((space) => {
    // 5. Driver is eligible for that zone
    if (!isZoneEligible(space.zone, role)) return false;

    const s = raState[space.id];
    if (!s) return false;

    // 1. Displayed state is exactly AVAILABLE
    if (s.displayedStatus !== 'AVAILABLE') return false;

    // 2. Latest accepted confidence >= 0.85
    if (s.lastAcceptedConfidence < RECOMMENDATION_MIN_CONFIDENCE) return false;

    // 3. Confirmed AVAILABLE continuously for at least 3 ticks
    const stabilityTicks = currentTick - s.confirmedSinceTick;
    if (stabilityTicks < RECOMMENDATION_MIN_STABILITY_TICKS) return false;

    // 4. Last accepted update age <= 3 ticks
    if (s.age > RECOMMENDATION_MAX_AGE_TICKS) return false;

    return true;
  });

  return sortAndFormatRecommendations(eligible);
}

export function getDualRecommendations(
  baselineState: Record<string, BaselineSpaceState>,
  raState: Record<string, ReliabilityAwareSpaceState>,
  role: DriverRole,
  currentTick: number
): DualRecommendationResult {
  return {
    baseline: getBaselineRecommendations(baselineState, role),
    reliabilityAware: getReliabilityAwareRecommendations(raState, role, currentTick),
  };
}

export class MisleadingRecommendationTracker {
  private lastTopId: string | null = null;
  private count = 0;

  /**
   * Evaluates whether the current tick produces a new misleading recommendation event.
   * Counts once when Top recommendation changes to a different nonempty space
   * that is currently occupied in ground truth.
   */
  public evaluateTick(
    recommendation: RecommendationResult,
    groundTruthOccupancy: Record<string, BinaryState>
  ): boolean {
    const currentTopId = recommendation.top ? recommendation.top.spaceId : null;
    const isNewEvent =
      currentTopId !== null &&
      currentTopId !== this.lastTopId &&
      groundTruthOccupancy[currentTopId] === 1;

    if (isNewEvent) {
      this.count += 1;
    }

    this.lastTopId = currentTopId;
    return isNewEvent;
  }

  public getCount(): number {
    return this.count;
  }
}
