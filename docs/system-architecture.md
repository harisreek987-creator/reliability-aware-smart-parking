# System Architecture

## Overview

The application is a **frontend-only, browser-based simulation and visualization system** built with React 18, TypeScript, Vite, Tailwind CSS, and Recharts. All simulation logic, tracking pipelines, metrics evaluation, and recommendation filtering execute client-side inside a decoupled TypeScript engine (`src/engine/`). There is no external backend server or database.

## High-Level Data Flow

```text
Master Seed (S)
   │
   ├──► World PRNG (Mulberry32, seed = S)
   │       └──► GroundTruthModel (30 spaces, 12 initial occupied, bounds [4, 26])
   │
   └──► Camera PRNG (Mulberry32, seed = LCG(S))
           └──► CameraModel.generateObservations()  [all 30 spaces every tick]
                   └──► CameraModel.filterDeliveredObservations()  [outage suppression]
                           │
                           ├───────────────────────────┐
                           ▼                           ▼
                    BaselineModel              ReliabilityAwareModel
                 (raw classification          (conf > 0.75, 2-frame
                   + outage latch)             agreement, age > 10 STALE,
                           │                   global outage OFFLINE)
                           │                           │
                           ▼                           ▼
                  getDualRecommendations() + MisleadingRecommendationTracker
                           │                           │
                           └─────────────┬─────────────┘
                                         ▼
                                  MetricsTracker
                   (TP, FP, FN, TN, Wocc, Wvac, FVR, Precision,
                    Recall, F1, Coverage, Latency, Rolling 30-tick FVR)
                                         │
                                         ▼
                           useSimulation Hook ──► React UI
```

## Module Responsibilities

### 1. Simulation Engine (`src/engine/`)
- `constants.ts` — Lot layout (30 spaces across Zones A, B, C), probabilities, thresholds, and experiment seeds.
- `types.ts` — Strict TypeScript interfaces for simulation state, observations, metrics, recommendations, and experiments.
- `random.ts` — Canonical Mulberry32 PRNG and independent world/camera stream derivation.
- `groundTruth.ts` — Lot initialization and per-tick arrival-before-departure occupancy transitions.
- `camera.ts` — Symmetric detection error model, conditional confidence sampling, and outage delivery filtering.
- `baseline.ts` — Baseline raw-CV classification and indefinite outage latching.
- `reliabilityAware.ts` — Confidence gating, two-frame temporal agreement, staleness aging, and global outage recovery.
- `simulation.ts` — `SimulationEngine` orchestrating one complete discrete tick and validating `detectionErrorRate ∈ [0.0, 0.40]`.
- `metrics.ts` — `MetricsTracker` computing independent confusion matrices, withheld counts, FVR, Precision, Recall, F1, Coverage, Latency, and Rolling 30-tick FVR.
- `recommendations.ts` — Zone eligibility (Student vs. Faculty), distance sorting, 5-condition Reliability-Aware filtering, and `MisleadingRecommendationTracker`.
- `experiments.ts` — Batch runner for S1–S4 across the 5-seed protocol with sample mean and sample standard deviation aggregation.

### 2. React Integration Layer (`src/hooks/useSimulation.ts`)
- Holds `SimulationEngine`, `MetricsTracker`, and `MisleadingRecommendationTracker` instances in React refs outside render cycles.
- Drives fixed 1-tick logical steps via a single `setInterval` timer (`1000 ms / speed` for `1×`, `2×`, `4×`).
- Guarantees pause/resume preserves state and reset restores a fresh deterministic run.

### 3. Presentation Layer (`src/components/`)
- **Researcher Simulation Console** (left pane): `SimulationControls` + `MetricsComparison`.
- **Driver-Facing Mobile Preview** (right pane): `PhonePreview` + `ParkingGrid` + `ParkingSpaceCell` + `RecommendationCard`.
- **Precomputed Research Results** (below dashboard): `ExperimentResultsChart`, `ScenarioCard`, `ResearchFindings`, `Methodology`, `Limitations`, reading typed constants from `src/data/experimentData.ts`.
