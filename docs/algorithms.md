# Algorithms

This document summarizes the exact algorithms implemented in `src/engine/`.

---

## 1. Mulberry32 Seeded PRNG (`src/engine/random.ts`)

```ts
a = (a + 0x6D2B79F5) >>> 0;
let t = Math.imul(a ^ (a >>> 15), 1 | a);
t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
```

## 2. Baseline Pipeline (`src/engine/baseline.ts`)

- **Initial state (`t = 0`)**: All spaces default to `AVAILABLE`.
- **Per-tick update**:
  - If an observation is delivered for space `i`, `displayedStatus` is set directly to `AVAILABLE` (`rawClassification === 0`) or `OCCUPIED` (`rawClassification === 1`), ignoring confidence.
  - If no observation is delivered (outage), the space **latches** its previous `displayedStatus` indefinitely.

## 3. Reliability-Aware Pipeline (`src/engine/reliabilityAware.ts`)

- **Initial state (`t = 0`)**: All spaces start with `displayedStatus = 'UNCERTAIN'` and `confirmedState = null`.
- **Global Outage (`globalOutage === true`)**:
  - Immediately sets `displayedStatus = 'OFFLINE'` for all 30 spaces, increments `age += 1`, and resets `agreementCandidate = null`, `agreementCount = 0`.
- **Global Outage Recovery** (`wasOffline === true` and observation delivered):
  - **No prior `confirmedState`**: First high-confidence observation (`c > 0.75`) initializes `confirmedState` and `displayedStatus` directly; low-confidence (`c <= 0.75`) leaves `UNCERTAIN`.
  - **Prior `confirmedState` exists**:
    - High-confidence matching `confirmedState` → restores immediately.
    - High-confidence differing from `confirmedState` → displays `UNCERTAIN`, sets `agreementCandidate = observedState`, `agreementCount = 1`.
    - Low-confidence (`c <= 0.75`) → displays `UNCERTAIN` and resets agreement.
- **Normal Live Update** (observation delivered):
  - Strict confidence threshold: `c > 0.75` (`CONFIDENCE_THRESHOLD = 0.75`).
  - Low-confidence (`c <= 0.75`): resets `agreementCandidate = null`, `agreementCount = 0`, increments `age += 1`. If `age > 10` (`STALE_AGE_THRESHOLD = 10`), displays `STALE`; otherwise retains current confirmed display (or `UNCERTAIN` if unconfirmed).
  - High-confidence (`c > 0.75`): resets `age = 0`. Transitioning from an existing `confirmedState` to a different state requires `REQUIRED_AGREEMENT_COUNT = 2` consecutive high-confidence agreeing observations.
- **Undelivered Observation (Zone Outage)**:
  - Increments `age += 1` and resets agreement. When `age > 10` (i.e., `age >= 11`), transitions `displayedStatus` to `STALE`.

## 4. Recommendation Engine (`src/engine/recommendations.ts`)

Returns at most 2 spaces (`top`, `alternative`) sorted by ascending `distance` (tie-broken by `spaceId.localeCompare`), or `emptyLabel = 'Awaiting Verification'`.

- **Zone Eligibility**:
  - `student`: Zones `B` and `C` only (Zone `A` strictly prohibited).
  - `faculty`: Zones `A`, `B`, and `C`.
- **Baseline**: Any zone-eligible space with `displayedStatus === 'AVAILABLE'`.
- **Reliability-Aware**: Space must satisfy **all 5 conditions**:
  1. `displayedStatus === 'AVAILABLE'`
  2. `lastAcceptedConfidence >= 0.85`
  3. `currentTick - confirmedSinceTick >= 3`
  4. `age <= 3`
  5. Driver is eligible for that zone
- **Misleading Recommendation Tracking**: Increments once when `top.spaceId` changes to a different non-null bay whose ground-truth occupancy is `1` (`OCCUPIED`).

## 5. Evaluation Metrics (`src/engine/metrics.ts`)

`OCCUPIED` is the positive class. `UNCERTAIN`, `STALE`, and `OFFLINE` are withheld (`wOcc`, `wVac`) and excluded from `TP/FP/FN/TN`.

- `nOcc = TP + FN + wOcc`, `nDef = TP + FP + FN + TN`, `nTotal = nDef + wOcc + wVac`
- `Precision = TP / (TP + FP)`
- `Recall = TP / (TP + FN)`
- `F1 = 2 * Precision * Recall / (Precision + Recall)`
- `FVR = FN / nOcc`
- `Coverage = (nDef / nTotal) * 100`
- `Rolling 30-tick FVR`: `sum(FN) / sum(nOcc)` over the last 30 ticks.
- `Update Latency`: Mean ticks between a ground-truth state change and the first matching definite (`AVAILABLE` or `OCCUPIED`) display.
- Zero denominators return `null` (never `NaN`, `Infinity`, or forced `0`).
