# Research Version Notes: Submitted IEEE Paper vs. Final Implementation

This document records the exact differences between the submitted IEEE research paper ([`paper/DT Final IEEE paper (2).pdf`](<../paper/DT Final IEEE paper (2).pdf>)) and the final implemented software and saved experimental results (`SIMULATION_LOGIC_SPEC.md`, `src/engine/`, and `results/`).

The submitted IEEE paper is preserved untouched as an academic submission artifact. The `results/` files and `SIMULATION_LOGIC_SPEC.md` are the authoritative source for the implemented software.

---

## 1. Parking-Zone Layout and Walking Distances

| Attribute | Submitted IEEE Paper (Table I) | Final Implementation (`SIMULATION_LOGIC_SPEC.md` & `src/engine/constants.ts`) |
| :--- | :--- | :--- |
| **Zone A (Faculty)** | `P01`–`P06` (6 spaces), `12 m – 18 m` | `P01`–`P10` (10 spaces), `25.0 m – 43.0 m` |
| **Zone B (Students)** | `P07`–`P18` (12 spaces), `36 m – 90 m` | `P11`–`P20` (10 spaces), `50.0 m – 72.5 m` |
| **Zone C (Students)** | `P19`–`P30` (12 spaces), `36 m – 90 m` | `P21`–`P30` (10 spaces), `80.0 m – 107.0 m` |

The final implementation follows the approved Google Stitch UI specification (`DESIGN_SPEC.md`) with 10 spaces per zone.

---

## 2. Detection Error Rate Upper Bound & UI Controls

- **Detection Error Range**: The IEEE paper (Section IV-C, V-B, Table II) describes a `0%–25%` detection error range, whereas the final implementation (`SIMULATION_LOGIC_SPEC.md` Section 5.2) supports `0%–40%` (`0.0–0.40`), while Scenario `S2` tests up to `25%`.
- **Recommendation Anti-Flicker**: Section V-F of the IEEE paper states that an already-recommended eligible space is held to prevent flicker. In the final implementation (`src/engine/recommendations.ts`), all eligible spaces are sorted on each tick by ascending walking distance (tie-broken by `spaceId`) without holding a farther previous recommendation when a closer eligible bay becomes available.
- **Researcher Console Visuals**: Section IV-C of the IEEE paper mentions a live FVR line graph, a ground-truth lot monitor toggle with error highlighting, and a timestamped event log. The final UI implements the approved Stitch design (`DESIGN_SPEC.md`): comparative metric bars, rolling 30-tick FVR readout, TP/FP/FN/TN confusion counts, withheld counts, and Baseline vs. Reliability-Aware lot views (ground truth remains internal).

---

## 3. Experimental Results Comparison

The IEEE paper reports earlier/illustrative figures in its Abstract, Table IV, Section VIII-A, and Section IX, and omits quantitative table rows for `S2_5`, `S2_10`, `S2_15`, and `S4`. The final deterministic 35-run execution (`results/experiment_summary.csv`, `results/experiment_results.json`) produced the following measured values:

| Scenario & Pipeline | Metric | IEEE Paper Reported Value | Final Saved Result (`results/experiment_summary.csv`) |
| :--- | :--- | :---: | :---: |
| **S1 (3%) — Baseline** | FVR | `3.1%` | `3.04% ± 0.10%` |
| **S1 (3%) — RA** | FVR | `0.0%` | `2.91% ± 1.04%` |
| **S1 (3%) — RA** | Coverage | `99.1%` | `99.99% ± 0.01%` |
| **S1 (3%) — RA** | Latency / Misleading | `2.1 ± 0.3 t` / `0.0 ± 0.0` | `1.20 ± 0.06 t` / `2.00 ± 2.12` |
| **S2 (25%) — Baseline** | FVR | `25.2%` | `25.17% ± 0.40%` |
| **S2 (25%) — RA** | FVR | `0.7%` | `7.11% ± 1.92%` |
| **S2 (25%) — RA** | Coverage | `84.5%` | `99.94% ± 0.03%` |
| **S2 (25%) — RA** | Latency / Misleading | `3.8 ± 0.9 t` / `0.4 ± 0.5` | `2.02 ± 0.04 t` / `9.20 ± 4.15` |
| **S3 (Global 100–160) — Baseline** | FVR / Latency | `18.5%` / `14.5 ± 4.2 t` | `16.52% ± 2.61%` / `1.77 ± 0.55 t` |
| **S3 (Global 100–160) — RA** | FVR | `0.1%` | `3.10% ± 0.86%` |
| **S3 (Global 100–160) — RA** | Coverage | `78.4%` | `79.43% ± 0.05%` |
| **S3 (Global 100–160) — RA** | Latency / Misleading | `2.5 ± 0.5 t` / `0.0 ± 0.0` | `4.12 ± 0.78 t` / `3.00 ± 2.35` |
| **S4 (Zone B 100–160) — Baseline / RA** | FVR | *Omitted from Table IV / VIII-A* | `12.63% ± 1.15%` / `3.84% ± 1.14%` |

Both the IEEE paper and the final saved results support the same qualitative conclusions: Reliability-Aware tracking substantially reduces False-Vacant classifications and misleading recommendations under noise and outages, at the cost of higher update latency and lower coverage during outages.
