# Reliability-Aware Real-Time Parking Occupancy Tracking Through a Simulation-Based Design Thinking Approach

![React](https://img.shields.io/badge/React-18.3-61DAFB?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6.0-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?logo=tailwindcss&logoColor=white)
![Recharts](https://img.shields.io/badge/Recharts-2.15-22B5BF)

**Project Owner**
 -Danah Raj K

**Contributors**
- Akula Nikhil
- Komal Verma
- Diganth K

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Problem Statement & Research Motivation](#2-problem-statement--research-motivation)
3. [Proposed Solution & Key Features](#3-proposed-solution--key-features)
4. [Design Thinking Methodology](#4-design-thinking-methodology)
5. [System Architecture](#5-system-architecture)
6. [Simulation Model & Reliability-Aware Algorithms](#6-simulation-model--reliability-aware-algorithms)
7. [Technology Stack](#7-technology-stack)
8. [Experimental Methodology & Results](#8-experimental-methodology--results)
9. [Main Findings, Limitations & Future Scope](#9-main-findings-limitations--future-scope)
10. [Installation, Execution & Tests](#10-installation-execution--tests)
11. [Project Folder Structure](#11-project-folder-structure)
12. [Research Paper Reference](#12-research-paper-reference)
13. [Screenshots & Demo](#13-screenshots--demo)
14. [License & Acknowledgements](#14-license--acknowledgements)

---

## 1. Project Overview

This B.Tech Design Thinking research project is a **browser-based smart parking occupancy simulation and evaluation platform** that compares a naive **Baseline** (raw computer-vision) pipeline against a **Reliability-Aware** tracking and recommendation framework.

The entire simulation engine, tracking state machines, metrics evaluator, recommendation engine, and interactive dashboard execute inside the frontend application—there is no separate backend server or external database.

> Detailed overview: [`docs/project-overview.md`](docs/project-overview.md)

---

## 2. Problem Statement & Research Motivation

Camera-based smart parking systems frequently suffer from transient computer-vision misclassifications (e.g., shadows, occlusion, lighting changes) and intermittent network or camera dropouts. When raw predictions are forwarded directly to drivers:

- **False-Vacant Errors** send drivers to stalls that are actually occupied, causing wasted cruising time and frustration.
- **Single-Frame Flicker** destabilizes driver recommendations.
- **Silent Outage Latching** displays frozen historical states as if they were live during camera/network failures.

This project investigates how confidence gating, temporal consistency, freshness monitoring, and explicit outage states (`UNCERTAIN`, `STALE`, `OFFLINE`) improve recommendation trustworthiness—and measures the resulting trade-offs in **coverage** and **update latency**.

> Detailed problem statement: [`docs/problem-statement.md`](docs/problem-statement.md)

---

## 3. Proposed Solution & Key Features

- **30 Simulated Parking Spaces** across three zones (`Zone A`: P01–P10, `Zone B`: P11–P20, `Zone C`: P21–P30).
- **Independent Ground-Truth & Synthetic Camera Streams**: Canonical Mulberry32 PRNG with separate world and camera streams so sensor noise and outages never alter ground truth.
- **Dual-Pipeline Fair Evaluation**: Baseline and Reliability-Aware models ingest the exact same delivered observation stream on every logical tick.
- **Reliability-Aware Verification**: Confidence gating (`c > 0.75`), two-frame temporal agreement, freshness TTL (`age > 10` ticks → `STALE`), and immediate global outage handling (`OFFLINE`).
- **Role-Based Driver Recommendations**: Interactive mobile preview supporting **Student** (Zones B & C only) and **Faculty** (Zones A, B, & C) with distance ranking and `Awaiting Verification` empty state.
- **Live Metrics & Precomputed Research Dashboard**: Real-time Precision, Recall, F1, FVR, Rolling 30-tick FVR, Coverage, Update Latency, and Misleading Recommendation Events, alongside precomputed charts from 35 experimental runs.

---

## 4. Design Thinking Methodology

| Stage | Application in This Project |
| :--- | :--- |
| **Empathize** | Identified driver frustration from false-vacant guidance and researcher need to inspect noise/outage trade-offs. *(Simulation-based study; no human-subject surveys or interviews were conducted.)* |
| **Define** | Framed the core trade-off: withholding uncertain/stale bays improves trustworthiness even if it reduces coverage or adds confirmation latency. |
| **Ideate** | Designed parallel Baseline vs. Reliability-Aware pipelines, confidence gating, 2-frame agreement, freshness TTL, and a dual-pane researcher + driver UI. |
| **Prototype** | Authored `SIMULATION_LOGIC_SPEC.md` and `DESIGN_SPEC.md`, then built the TypeScript simulation engine and React dashboard. |
| **Test** | Verified with 74 automated tests (Phase 1, Phase 2, Phase 4) and 35 deterministic experiment runs across 7 scenarios (S1–S4). |

> Full documentation: [`docs/design-thinking-process.md`](docs/design-thinking-process.md)

---

## 5. System Architecture

```text
Master Seed (S)
 ├── World PRNG (Mulberry32)  ──► GroundTruthModel (30 bays, 12 initial occ, bounds [4, 26])
 └── Camera PRNG (Mulberry32) ──► CameraModel (30 observations/tick) ──► Outage Filter
                                                                           │
                                              ┌────────────────────────────┴────────────────────────────┐
                                              ▼                                                         ▼
                                       BaselineModel                                         ReliabilityAwareModel
                                 (raw + outage latching)                              (c > 0.75, 2-frame, age > 10, OFFLINE)
                                              │                                                         │
                                              ▼                                                         ▼
                                                   MetricsTracker & getDualRecommendations()
                                                                           │
                                                                           ▼
                                                          useSimulation Hook ──► React UI
```

> Detailed architecture: [`docs/system-architecture.md`](docs/system-architecture.md)

---

## 6. Simulation Model & Reliability-Aware Algorithms

- **Ground Truth**: 30 bays (`P01`–`P30`), 12 initially occupied, occupancy clamped to `[4, 26]`, arrival probability `0.35` evaluated before departure probability `0.30`.
- **Camera Model**: Error rate `ε ∈ [0.0, 0.40]`. Correct predictions sample confidence from `U(0.80, 0.99)` (95%) or `U(0.50, 0.74)` (5%); misclassifications sample from `U(0.45, 0.90)`.
- **Reliability-Aware Filter**: Requires `c > 0.75` and `2` consecutive agreeing high-confidence frames to transition state; transitions to `STALE` when `age > 10` ticks; transitions immediately to `OFFLINE` on global outage.
- **Recommendations**: Reliability-Aware recommendations require `AVAILABLE`, `lastAcceptedConfidence >= 0.85`, stability `>= 3` ticks, `age <= 3` ticks, and driver zone eligibility.

> Detailed methodology & algorithms: [`docs/simulation-methodology.md`](docs/simulation-methodology.md) | [`docs/algorithms.md`](docs/algorithms.md)

---

## 7. Technology Stack

| Layer | Technology |
| :--- | :--- |
| **UI Framework** | React 18 (`^18.3.1`) |
| **Language** | TypeScript (`^5.7.2`, strict mode) |
| **Build Tool** | Vite (`^6.0.7`) |
| **Styling** | Tailwind CSS (`^3.4.17`) |
| **Charts** | Recharts (`^2.15.0`) |
| **Icons** | Lucide React (`^1.16.0`) |
| **Experiment Runner** | Node.js + Vite SSR (`scripts/runExperiments.mjs`) |

---

## 8. Experimental Methodology & Results

The experiment runner executed **35 independent runs** (`7` configurations × `5` seeds: `1001, 2002, 3003, 4004, 5005`), `300` logical ticks per run (`10,500` total ticks), using the **Student** driver role.

| Scenario | Config | Baseline FVR | RA FVR | Baseline F1 | RA F1 | RA Coverage (%) | Baseline Misleading | RA Misleading |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **S1** | 3% err, no outage | 0.0304 ± 0.0010 | 0.0291 ± 0.0104 | 0.9668 ± 0.0119 | 0.9719 ± 0.0099 | 99.99 ± 0.01 | 10.60 ± 2.70 | 2.00 ± 2.12 |
| **S2_5** | 5% err, no outage | 0.0510 ± 0.0025 | 0.0312 ± 0.0096 | 0.9441 ± 0.0184 | 0.9709 ± 0.0093 | 99.98 ± 0.01 | 15.80 ± 6.42 | 4.00 ± 2.83 |
| **S2_10** | 10% err, no outage | 0.1028 ± 0.0032 | 0.0388 ± 0.0111 | 0.8894 ± 0.0353 | 0.9639 ± 0.0126 | 99.97 ± 0.02 | 30.20 ± 12.36 | 3.80 ± 2.68 |
| **S2_15** | 15% err, no outage | 0.1551 ± 0.0048 | 0.0457 ± 0.0130 | 0.8340 ± 0.0477 | 0.9556 ± 0.0131 | 99.96 ± 0.03 | 37.40 ± 13.45 | 5.60 ± 4.51 |
| **S2_25** | 25% err, no outage | 0.2517 ± 0.0040 | 0.0711 ± 0.0192 | 0.7325 ± 0.0683 | 0.9328 ± 0.0218 | 99.94 ± 0.03 | 57.80 ± 20.07 | 9.20 ± 4.15 |
| **S3** | 10% err, Global 100–160 | 0.1652 ± 0.0261 | 0.0310 ± 0.0086 | 0.8374 ± 0.0377 | 0.9657 ± 0.0102 | 79.43 ± 0.05 | 25.80 ± 10.01 | 3.00 ± 2.35 |
| **S4** | 10% err, Zone B 100–160 | 0.1263 ± 0.0115 | 0.0384 ± 0.0114 | 0.8689 ± 0.0325 | 0.9630 ± 0.0128 | 94.20 ± 0.06 | 25.80 ± 10.01 | 3.60 ± 2.07 |

*Authoritative data files:* `results/experiment_summary.csv`, `results/experiment_results.json`, `results/experiment_metadata.json`.
> Full experimental breakdown: [`docs/experimental-results.md`](docs/experimental-results.md)

---

## 9. Main Findings, Limitations & Future Scope

- **Main Findings**: Reliability-Aware tracking consistently lowers FVR (e.g., `25.17%` → `7.11%` at 25% error) and misleading recommendations (`57.8` → `9.2`), at the cost of higher update latency (`1.20–4.12` ticks vs. `0.03–1.77` ticks) and lower coverage during outages (`79.43%` in `S3`, `94.20%` in `S4`) because unverified spaces are withheld rather than latched.
- **Limitations**: Synthetic simulation only (no physical camera hardware), simplified symmetric Bernoulli noise and uniform confidence distributions, fixed 30-space lot, student-only experimental runs, and fixed threshold parameters.
- **Future Scope**: Validation on real labeled parking-lot video datasets, faculty-role experimental runs, adaptive threshold tuning, and multi-sensor fusion.

> Full discussion: [`docs/limitations-and-future-work.md`](docs/limitations-and-future-work.md)

---

## 10. Installation, Execution & Tests

### Prerequisites

- Node.js ≥ 18
- npm

### Installation & Local Execution

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Type-check and create production build (outputs to dist/)
npm run build

# Preview production build locally
npm run preview
```

### Automated Tests

The test suites are located in `src/engine/` (`engineTest.ts`, `phase2Test.ts`, `integrationTest.ts`) and can be executed via Vite SSR:

```bash
node --input-type=module -e "
import { createServer } from 'vite';
const s = await createServer({ server: { middlewareMode: true } });
const r1 = (await s.ssrLoadModule('./src/engine/engineTest.ts')).runAllTests();
const r2 = (await s.ssrLoadModule('./src/engine/phase2Test.ts')).runPhase2Tests();
const r3 = (await s.ssrLoadModule('./src/engine/integrationTest.ts')).runIntegrationSmokeTests();
await s.close();
console.log('Phase 1:', r1, 'Phase 2:', r2, 'Phase 4:', r3);
if (r1.failed + r2.failed + r3.failed > 0) process.exit(1);
"
```

*Previously reported test totals:* Phase 1 (`36 passed`), Phase 2 (`29 passed`), Phase 4 integration (`9 passed`) — `74 passed, 0 failed`.

---

## 11. Project Folder Structure

```text
parking-reliability-system/
├── README.md
├── .gitignore
├── SIMULATION_LOGIC_SPEC.md          # Frozen simulation specification
├── DESIGN_SPEC.md                    # Approved UI specification
├── AGENTS.md                         # Project guidelines
├── package.json
├── tsconfig.json
├── vite.config.ts
├── tailwind.config.js
│
├── paper/
│   └── DT Final IEEE paper (2).pdf   # Submitted IEEE research paper (preserved as supplied)
│
├── docs/
│   ├── project-overview.md
│   ├── problem-statement.md
│   ├── design-thinking-process.md
│   ├── system-architecture.md
│   ├── simulation-methodology.md
│   ├── algorithms.md
│   ├── experimental-results.md
│   ├── limitations-and-future-work.md
│   └── screenshots/                  # Genuine UI screenshots
│
├── src/
│   ├── engine/                       # Simulation engine, pipelines, metrics, tests
│   ├── hooks/                        # React simulation controller (useSimulation.ts)
│   ├── components/                   # Dashboard, mobile preview, and research UI
│   ├── data/                         # Precomputed CSV summary constants
│   ├── types/                        # UI TypeScript interfaces
│   ├── App.tsx
│   └── main.tsx
│
├── results/
│   ├── experiment_results.json       # Full 35-run per-seed JSON outputs
│   ├── experiment_summary.csv        # Mean ± sample SD summary table
│   └── experiment_metadata.json      # Seeds, scenarios, and execution metadata
│
├── scripts/
│   └── runExperiments.mjs            # Deterministic 35-run batch script
│
└── design-reference/                 # Immutable Google Stitch reference export
```

---

## 12. Research Paper Reference

- **Paper File**: [`paper/DT Final IEEE paper (2).pdf`](<paper/DT Final IEEE paper (2).pdf>)
- **Paper vs. Final Implementation Note**: The submitted IEEE paper is preserved untouched as an academic artifact. Differences between the submitted paper and the final software implementation/saved results (parking-zone layout, error-rate bounds, anti-flicker rule, and updated numerical results) are documented in [`docs/research-version-notes.md`](docs/research-version-notes.md). Where they differ, `results/` and `SIMULATION_LOGIC_SPEC.md` are the authoritative source for the implemented software.

---

## 13. Screenshots & Demo

### Full Simulation Dashboard
![Simulation Dashboard Overview](docs/screenshots/dashboard-overview.png)

### Driver-Facing Mobile Interface
![Driver Mobile Interface](docs/screenshots/driver-mobile-interface.png)

---

## 14. License & Acknowledgements

- **License**: No `LICENSE` file has been added yet pending project owner approval (MIT License is recommended for open-source academic software).
- **Acknowledgements**: Developed as a B.Tech Design Thinking research project by Danah Raj K, Akula Nikhil, Komal Verma, and Diganth K.
