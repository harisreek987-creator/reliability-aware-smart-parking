# Design Specification: Reliability-Aware Parking Occupancy System

## 1. Design Overview
The **Reliability-Aware Parking Occupancy System** interface is an interactive dual-panel simulation and evaluation dashboard designed for intelligent transportation and computer vision research. It demonstrates how reliability filters (temporal consistency, confidence hysteresis, and feed freshness / heartbeat tracking) overcome detection errors, false vacants, and network outages that afflict raw computer vision parking estimates.

The design is split into two primary panels:
- **Left Panel (Researcher Simulation Console, ~58% width / 7 cols)**: Allows research operators to control playback speed, inject synthetic CV noise and network faults, tune reliability algorithms, and evaluate real-time quantitative comparison metrics against ground truth.
- **Right Panel (Driver-Facing Mobile Phone Preview, ~42% width / 5 cols)**: Renders a smartphone viewport depicting "What the Customer Sees," showing driver navigation guidance, slot recommendations, feed health badges, and an interactive 30-space parking lot map across three zones.

---

## 2. Layout Structure & Responsive Hierarchy
- **Header**:
  - Full-width sticky top navigation bar (`bg-light-surface-container-lowest`, `border-b border-light-outline-variant`).
  - Max container width: `max-w-[1440px]`.
  - Left: System logo/icon (`radar` icon inside a teal badge `bg-light-primary`), title `"Reliability-Aware Parking Occupancy"`, subtitle `"Simulation Console · Engineering Block, North Lot · 30 spaces"`.
  - Right: Simulation status badge (`sim-status-badge` with active green dot), Tick counter badge (`activity` icon + tabular numbers), Seed indicator badge (`hash` icon + tabular seed `4096`).
- **Main Container**:
  - CSS Grid with `grid-cols-1 lg:grid-cols-12 gap-gutter-md (16px)`.
  - Column 1–7 (Desktop: 7 cols): Researcher Simulation Console.
  - Column 8–12 (Desktop: 5 cols): Driver-Facing Mobile Phone Preview.
- **Breakpoints**:
  - Mobile (`<640px`): Single column stacked layout. Metrics comparison switches from 12-column inline table rows to compact stacked card representations.
  - Tablet (`640px - 1024px`): Single column with responsive 2-column internal cards.
  - Desktop (`>=1024px`): 12-column grid splitting researcher tools (7 cols) and mobile phone preview (5 cols).

---

## 3. Component Inventory
1. **Simulation Status & Telemetry Header Badges**:
   - Status badge (`Running` / `Paused` with animated/static colored dot).
   - Tick badge (`Tick: 0142`).
   - Random seed badge (`Seed: 4096`).
2. **Simulation Controls Card (`card-outlined`)**:
   - Header with title, descriptive subtitle, and quick scenario preset toggle (`Normal Operation`, `Detection Errors`, `Network Outage`).
   - Playback control button group (`Start` [primary], `Pause` [secondary], `Reset` [secondary with rotate icon]).
   - Speed multiplier pill toggle (`1x`, `2x`, `4x`).
   - Random seed input field + `Apply` button + explanation text.
   - Driver App Data Source toggle (`Reliability-Aware` vs `Baseline`) + descriptive tooltip icon.
   - Detection Error Rate continuous slider (`0%` to `40%`, default `10%`) + value display + tooltip.
   - Fault Injection panel:
     - Global Network Outage toggle switch (`role="switch"`).
     - Camera Outage zone selector pills (`Zone A`, `Zone B`, `Zone C`).
   - Collapsible Advanced Settings panel (`Window (ticks)`, `Stale TTL (s)`, `Hysteresis (%)`, `Arrival (veh/m)`).
3. **Metrics Comparison Panel (`card-outlined`)**:
   - Header with legend indicators (`Baseline` [slate dot] vs `Reliability-Aware` [teal dot]).
   - Table headers: Metric, Baseline, Reliability-Aware, Comparison bar.
   - Metric rows:
     - Precision (`crosshair` icon)
     - Recall (`scan-search` icon)
     - F1-score (`gauge` icon)
     - False-Vacant Rate (`alert-triangle` icon)
     - Coverage (`layers` icon)
   - Dual progress bar comparison visualizations (Baseline bar in slate, RA bar in teal/red/green).
   - Summary cards:
     - Update Latency (`timer` icon)
     - Misleading Recommendations (`navigation-off` icon)
4. **Driver Smartphone Frame (`max-w-[500px]`)**:
   - Section header: `"WHAT THE CUSTOMER SEES"` with smartphone icon and active mode pill (`Reliability-Aware Feed` vs `Baseline Raw Feed`).
   - Outer smartphone bezel (`bg-light-inverse-surface`, rounded corners `rounded-xl`, top camera dot, bottom home indicator).
   - Phone inner viewport:
     - App header: Lot title `"Engineering North Lot"`, Feed health pill (`LIVE`, `UNCERTAIN`, `STALE`, `OFFLINE`), Freshness timestamp (`Updated 4s ago`), Available count (`12 free of 30 spaces`).
     - Driver permit selector tab (`Student` vs `Faculty`).
     - Featured recommendation card (`border-2 border-teal-accent`): Recommended bay ID (`P04`), zone info, verification reason, walking distance, stability duration, and alternative recommendation (`P09`).
     - Parking Lot Map:
       - Engineering Block Entrance banner + walkway indicator.
       - Zone A grid: 5-column grid for P01–P10 (Distance: 25–45m).
       - Aisle 1 / North Entry Drive divider.
       - Zone B grid: 5-column grid for P11–P20 (Distance: 50–75m).
       - Aisle 2 / Loop Turn divider.
       - Zone C grid: 5-column grid for P21–P30 (Distance: 80–110m).
       - Status Legend: Available, Occupied, Uncertain, Stale, Offline.

---

## 4. Colour Palette and Design Tokens

### Tailwind Custom Tokens (from export config)
- **Primary & Accent Colours**:
  - `navy`: `#0F2744` (Primary text, headers, dark UI elements)
  - `teal-accent`: `#0D9488` (Primary brand accent, highlight rings, active outlines)
  - `teal-soft`: `#CCFBF1` (Light teal container background)
  - `light-primary`: `#005C55` (Active buttons, primary indicators)
  - `light-primary-container`: `#0F766E`
- **Parking Status Tokens**:
  - **Available**: text `#15803D`, bg `#DCFCE7`, border `#86EFAC` (Green)
  - **Occupied**: text `#475569`, bg `#F1F5F9`, border `#CBD5E1` (Slate/Neutral)
  - **Uncertain**: text `#B45309`, bg `#FEF3C7`, border `#FCD34D` (Amber)
  - **Stale**: text `#C2410C`, bg `#FFEDD5`, border `#FDBA74` (Orange)
  - **Offline**: text `#F8FAFC`, bg `#334155`, border `#1E293B` (Dark Slate/Charcoal)
- **Surfaces & Containers**:
  - `light-surface`: `#F8FAFC`
  - `light-surface-container-lowest`: `#FFFFFF`
  - `light-surface-container-low`: `#F1F5F9`
  - `light-surface-container`: `#E2E8F0`
  - `light-surface-container-high`: `#CBD5E1`
  - `light-surface-container-highest`: `#94A3B8`
  - `light-outline-variant`: `#CBD5E1`
  - `light-inverse-surface`: `#1E293B`
- **Typography & Font Tokens**:
  - `display`: `"Schibsted Grotesk", sans-serif`
  - `headline`: `"Schibsted Grotesk", sans-serif` (Weights: 600, 700)
  - `body` & `label`: `"PT Sans", sans-serif` (Weights: 400, 700)
  - `mono`: `"Source Code Pro", monospace` (Weight: 600)
- **Spacing Tokens**:
  - `gutter-xs`: `4px`
  - `gutter-sm`: `8px`
  - `gutter-md`: `16px`
  - `gutter-lg`: `24px`
  - `gutter-xl`: `32px`

---

## 5. UI Behaviour & State Model
- **Playback Loop**:
  - Starts running by default (`state.running = true`, tick interval `1000ms / speed`).
  - `Start`: Sets running to true, increments tick.
  - `Pause`: Halts incrementing tick, changes badge to amber "Paused".
  - `Reset`: Pauses loop, resets tick to `0000`, clears metrics slots to `—`.
- **Speed Multiplier**:
  - `1x` (1 tick/sec), `2x` (2 ticks/sec), `4x` (4 ticks/sec).
- **Scenario Presets**:
  - `Normal Operation`: Error rate = 10%, Global outage = false, Zone outages = all false.
  - `Detection Errors`: Error rate = 25%, Global outage = false, Zone outages = all false.
  - `Network Outage`: Error rate = 10%, Global outage = true, Zone outages = B & C true.
- **Data Source Switch**:
  - `Reliability-Aware`: Maps noisy frames to `uncertain`, outages to `offline`, and updates recommendation to verified stable spaces.
  - `Baseline`: Strips uncertainty/staleness; presents raw CV predictions as `available`, causing misleading guidance during noise and stalls during outages.
- **Role Toggle**:
  - `Student`: Recommends `P04` (~28m).
  - `Faculty`: Recommends `P06` (~24m).

---

## 6. Phone Preview & Parking Grid Specifications
- **Grid Layout**: 30 parking spaces arranged in three distinct sections:
  - **Zone A (P01–P10)**: Closest to Engineering Block Entrance (25–45m walk). 2 rows of 5 spaces.
  - **Zone B (P11–P20)**: Central lot area (50–75m walk). 2 rows of 5 spaces separated by Aisle 1.
  - **Zone C (P21–P30)**: Outer lot area (80–110m walk). 2 rows of 5 spaces separated by Aisle 2.
- **Space Cell Component**:
  - Dimensions: Compact rounded block with border, flex column centering.
  - Sub-elements: Icon (Lucide `car`, `check-circle-2`, `help-circle`, `clock`, `wifi-off`, or `star` for recommended) + space ID (e.g. `P04`).
  - Active recommendation styling: Highlighted with `ring-2 ring-teal-accent border-teal-accent shadow-sm`.
- **Recommendation Card Component**:
  - Elevated card with teal border.
  - Badges: Verified status (`Verified 12s`, `Unverified`, `Feed Offline`).
  - Bay ID callout (e.g., `P04`), zone label, verification explanation, distance estimation, stability time, and fallback alternative space.

---

## 7. Metrics Panel Specifications & Dynamic Readiness
- The prototype design provides dynamic-ready display slots initialized to `—` (dash):
  1. **Precision**: $\frac{TP}{TP + FP}$ for occupancy/vacancy inference.
  2. **Recall**: $\frac{TP}{TP + FN}$ across all bays.
  3. **F1-score**: Harmonic mean of Precision and Recall.
  4. **False-Vacant Rate (FVR)**: Critical safety metric representing the fraction of occupied bays falsely reported as available (causing driver frustration/cruising).
  5. **Coverage**: Percentage of bays with valid confidence output.
  6. **Update Latency**: End-to-end delay (in seconds or ticks) between real ground-truth changes and UI reflection.
  7. **Misleading Recommendations**: Cumulative count or percentage of times the driver was directed to an occupied bay.
- Dual visual comparison bars:
  - Baseline bar (`bg-light-surface-container-highest`)
  - Reliability-Aware bar (`bg-light-primary` or metric status color)

---

## 8. Existing Prototype Limitations in Exported HTML
1. **Mock State Mutation**: The prototype script uses hardcoded conditional overrides on a fixed static array (`baseSpaces`) instead of a discrete-event or stochastic simulation.
2. **Static Metrics**: The metrics slots are unpopulated (`—`) because no quantitative evaluation harness is executed.
3. **No True Ground Truth vs Observation Separation**: The prototype conflates space status with displayed status rather than running an independent synthetic ground truth generator evaluated against a noisy detector.
4. **Hardcoded Recommendations**: Recommendations are hardcoded switches (`P04`, `P06`, `P03`) rather than being computed by a shortest-distance pathfinder among verified-vacant bays.
5. **No Seeded PRNG Engine**: Changing the seed updates the label but does not feed into a pseudo-random number generator (e.g., Mulberry32 or PCG).

---

## 9. Recommended React Component Architecture
When Phase 2 begins, the React implementation should decompose the monolithic HTML into clean, typed components:
```text
src/
├── types/
│   ├── simulation.ts        # Space, Zone, Status, Metric, Preset types
│   └── telemetry.ts         # Simulation state, seed, tick types
├── context/
│   └── SimulationContext.tsx# Central simulation state & dispatch
├── engine/                  # Pure TypeScript simulation logic (separate from UI)
│   ├── prng.ts              # Seeded PRNG (Mulberry32)
│   ├── groundTruth.ts       # True vehicle occupancy simulator
│   ├── detector.ts          # Camera prediction generator with noise/outages
│   ├── reliabilityFilter.ts # Temporal consistency & confidence gating
│   └── metrics.ts           # Real-time Precision, Recall, F1, FVR calculator
├── components/
│   ├── layout/
│   │   ├── Header.tsx       # Top bar with status, tick, and seed
│   │   └── Shell.tsx        # Responsive 12-column workspace container
│   ├── console/
│   │   ├── SimulationControls.tsx # Playback, speed, presets, seed
│   │   ├── FaultInjection.tsx     # Noise slider, global & zone outages
│   │   ├── AdvancedSettings.tsx   # Collapsible parameter inputs
│   │   └── MetricsComparison.tsx  # Dynamic metrics table & bars
│   └── mobile/
│       ├── PhoneFrame.tsx         # Mobile bezel & status bar
│       ├── LotHeader.tsx          # Feed health & permit selector
│       ├── RecommendationCard.tsx # Verified bay recommendation
│       └── ParkingGrid.tsx        # Zone A, B, C map & legend
```

---

## 10. Elements That Must Remain Visually Unchanged
- **Visual styling**: Tailwind color palette (`navy`, `teal-accent`, `teal-soft`, status greens, ambers, oranges, slates).
- **Typography hierarchy**: `Schibsted Grotesk`, `PT Sans`, and `Source Code Pro`.
- **Top Header**: Logo icon, exact text, and arrangement of badges.
- **Split Ratio**: Left researcher console (approx. 58%) and right phone preview (approx. 42%).
- **Mobile Preview**: Exact phone frame design, `"WHAT THE CUSTOMER SEES"` header, 30-space lot layout (P01–P30 across Zone A, B, C), and map legends.
- **Controls & Metrics Layout**: The exact arrangement of playback buttons, speed selectors, sliders, toggles, and metrics table rows.
