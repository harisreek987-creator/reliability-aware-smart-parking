import { PRNG } from './random';
import { PARKING_SPACES } from './constants';
import { BinaryState, CameraObservation, ZoneId } from './types';

export class CameraModel {
  /**
   * Generates camera observations unconditionally for all 30 spaces (Section 5).
   * Symmetric error model:
   *   P(y = 1 - G | G) = epsilon
   * Confidence distributions (Section 5.3):
   *   When correct (y == G):
   *     95% probability: Uniform(0.80, 0.99)
   *      5% probability: Uniform(0.50, 0.74)
   *   When incorrect (y != G):
   *     Uniform(0.45, 0.90)
   */
  public generateObservations(
    groundTruth: Record<string, BinaryState>,
    detectionErrorRate: number,
    tick: number,
    prng: PRNG
  ): Record<string, CameraObservation> {
    const observations: Record<string, CameraObservation> = {};

    for (const space of PARKING_SPACES) {
      const g = groundTruth[space.id];

      // Error evaluation
      const uErr = prng();
      const isError = uErr < detectionErrorRate;
      const rawClassification: BinaryState = isError ? ((1 - g) as BinaryState) : g;

      // Confidence evaluation
      let confidence: number;
      if (!isError) {
        // Correct detection
        const uSplit = prng();
        if (uSplit < 0.95) {
          // 95% probability: Uniform(0.80, 0.99)
          confidence = 0.80 + prng() * (0.99 - 0.80);
        } else {
          // 5% probability: Uniform(0.50, 0.74)
          confidence = 0.50 + prng() * (0.74 - 0.50);
        }
      } else {
        // Incorrect detection: Uniform(0.45, 0.90)
        confidence = 0.45 + prng() * (0.90 - 0.45);
      }

      observations[space.id] = {
        spaceId: space.id,
        zone: space.zone,
        rawClassification,
        confidence,
        tick,
      };
    }

    return observations;
  }

  /**
   * Filters delivered observations based on outage state (Section 3.4 & Section 5.4).
   * Note: Outages strictly suppress delivery without affecting the PRNG draws.
   */
  public filterDeliveredObservations(
    rawObservations: Record<string, CameraObservation>,
    globalOutage: boolean,
    zoneOutages: Record<ZoneId, boolean>
  ): Record<string, CameraObservation> {
    if (globalOutage) {
      // Global outage suppresses all delivery
      return {};
    }

    const delivered: Record<string, CameraObservation> = {};
    for (const space of PARKING_SPACES) {
      if (!zoneOutages[space.zone]) {
        delivered[space.id] = rawObservations[space.id];
      }
    }

    return delivered;
  }
}
