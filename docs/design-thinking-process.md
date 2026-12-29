# Design Thinking Process

This project follows the five-stage **Design Thinking** framework adapted for a simulation-based engineering study.

---

## 1. Empathize

- **Target Users**:
  - **Drivers (Students & Faculty)**: Need trustworthy, actionable guidance to an open parking bay without arriving at an occupied stall or being routed to a restricted zone.
  - **Parking Operations / Researchers**: Need visibility into sensor noise, network outages, and the trade-offs between accuracy, coverage, and latency.
- **Pain Points Identified from Problem Domain**:
  - Arriving at a recommended space only to find it occupied (False-Vacant error).
  - Receiving recommendations based on frozen camera feeds during network outages.
  - Lack of transparency when sensor data is uncertain or stale.

> *Note: This project is a simulation-based engineering prototype; no formal human-subject surveys, interviews, or field user-testing sessions were conducted.*

---

## 2. Define

**Point-of-View Statement**:
*Campus drivers need a parking guidance interface that withholds uncertain, stale, or offline spaces rather than displaying unverified raw camera predictions, because arriving at a falsely vacant stall erodes trust more than waiting briefly for verification.*

**Success Criteria**:
- Reduce False-Vacant Rate (FVR) and Misleading Recommendation Events under camera noise and outages.
- Maintain clear visual distinction between `AVAILABLE`, `OCCUPIED`, `UNCERTAIN`, `STALE`, and `OFFLINE` states.
- Keep the evaluation fair and reproducible via deterministic simulation.

---

## 3. Ideate

Key architectural ideas generated and selected:
1. **Dual-Pipeline Parallel Evaluation**: Run Baseline and Reliability-Aware models side by side on identical observations.
2. **Confidence Gating (`c > 0.75`)**: Reject low-confidence observations before they can trigger state transitions.
3. **Two-Frame Temporal Agreement**: Require two consecutive high-confidence agreeing frames to transition a confirmed state.
4. **Freshness TTL (`age > 10` ticks → `STALE`) & Outage State (`OFFLINE`)**: Explicitly surface feed health instead of latching stale predictions.
5. **Dual-Pane Researcher + Driver UI**: Pair a Researcher Simulation Console on the left with a Driver-Facing Mobile Preview on the right.

---

## 4. Prototype

- **Visual Prototype**: Designed in Google Stitch (`design-reference/extracted/code.html`) and specified in `DESIGN_SPEC.md`.
- **Simulation Specification**: Formalized in `SIMULATION_LOGIC_SPEC.md` before engine coding.
- **Implementation**: Built in TypeScript + React 18 + Tailwind CSS + Recharts, with a decoupled simulation engine under `src/engine/`.

---

## 5. Test

- **Automated Verification**: 74 unit and integration tests across Phase 1 (36 tests), Phase 2 (29 tests), and Phase 4 (9 tests).
- **Experimental Evaluation**: 35 deterministic simulation runs across 7 scenarios (S1, S2 at 5%/10%/15%/25%, S3 global outage, S4 Zone B outage) using 5 random seeds (`1001`, `2002`, `3003`, `4004`, `5005`), totalling 10,500 logical ticks.
