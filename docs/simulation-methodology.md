# Simulation Methodology

All rules in this document reflect the frozen specification in `SIMULATION_LOGIC_SPEC.md` and its implementation in `src/engine/`.

---

## 1. Parking Lot Layout

- **Total Spaces**: 30 bays (`P01`–`P30`), divided into 3 zones of 10 bays each:
  - **Zone A** (`P01`–`P10`): 25.0 m to 43.0 m from entrance (2.0 m increments). **Faculty only**.
  - **Zone B** (`P11`–`P20`): 50.0 m to 72.5 m from entrance (2.5 m increments). **Student & Faculty**.
  - **Zone C** (`P21`–`P30`): 80.0 m to 107.0 m from entrance (3.0 m increments). **Student & Faculty**.

## 2. Deterministic Random Streams

- Uses the canonical **Mulberry32** 32-bit PRNG (`src/engine/random.ts`).
- Given a master seed `S`:
  - `worldSeed = S >>> 0`
  - `cameraSeed = (Math.imul(S, 1664525) + 1013904223) >>> 0`
- Changing `detectionErrorRate` or outage windows never alters `worldPRNG` draws or future `cameraPRNG` draws.

## 3. Ground-Truth Occupancy Dynamics

- **Initial State (`t = 0`)**: Exactly **12** of 30 spaces are uniformly selected without replacement as `OCCUPIED` (`1`); the remaining 18 are `VACANT` (`0`).
- **Per-Tick Transitions (`t >= 1`)**:
  1. **Arrival check** (evaluated first): With probability `0.35` and if `N_occ < 26`, one uniformly chosen vacant space becomes `OCCUPIED`.
  2. **Departure check** (evaluated after arrival): With probability `0.30` and if `N_occ > 4`, one uniformly chosen occupied space becomes `VACANT`.
- **Occupancy Bounds**: Strictly bounded to `[4, 26]` occupied spaces.

## 4. Synthetic Camera Observations & Outages

- Generated unconditionally for **all 30 spaces on every tick**, even during outages.
- **Detection Error Rate (`ε`)**: Validated to `[0.0, 0.40]` at the `SimulationEngine.tick()` boundary. With probability `ε`, the raw classification flips (`1 - G`).
- **Confidence Sampling**:
  - Correct detection (`y == G`): `95%` probability `Uniform(0.80, 0.99)`, `5%` probability `Uniform(0.50, 0.74)`.
  - Incorrect detection (`y != G`): `Uniform(0.45, 0.90)`.
- **Outages**: Suppress *delivery* of observations to both tracking pipelines without altering PRNG draws:
  - **Global Outage**: Suppresses delivery for all 30 spaces.
  - **Zone Outage**: Suppresses delivery only for spaces in the affected zone(s).

## 5. Experimental Scenarios & Seeds

- **Master Seeds**: `[1001, 2002, 3003, 4004, 5005]` (5 independent runs per configuration).
- **Run Length**: `300` logical ticks per run (`35` runs total = `10,500` logical ticks).
- **Driver Role**: `student` (Zones B and C eligible; Zone A prohibited).

| Scenario ID | Description | Detection Error (`ε`) | Outage Window |
| :--- | :--- | :---: | :--- |
| `S1` | Baseline Calibration | 3% | None |
| `S2_5` | Noise Sensitivity (5%) | 5% | None |
| `S2_10` | Noise Sensitivity (10%) | 10% | None |
| `S2_15` | Noise Sensitivity (15%) | 15% | None |
| `S2_25` | Noise Sensitivity (25%) | 25% | None |
| `S3` | Global Outage Stress Test | 10% | Global outage: ticks 100–160 |
| `S4` | Zone B Camera Failure Test | 10% | Zone B outage: ticks 100–160 |
