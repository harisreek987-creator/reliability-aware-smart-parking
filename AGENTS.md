# AGENTS.md — Persistent Project Instructions

## Project: Reliability-Aware Parking Occupancy Tracking

This document defines mandatory guidelines, architecture principles, and constraints for all AI coding agents working on this project across all development phases.

---

### 1. Visual Integrity & Design Fidelity
- **Preserve the Approved Google Stitch Design**: The design extracted from `design-reference/extracted/code.html` is the definitive visual specification.
- **No Unsolicited Redesigns**: Do NOT change color palettes, typography, layout hierarchy, component positions, margins, or padding without explicit user permission.
- **Design Tokens**: Adhere strictly to the Tailwind tokens defined in `DESIGN_SPEC.md` (`navy`, `teal-accent`, `teal-soft`, status palettes for available, occupied, uncertain, stale, offline).
- **Dual-Pane Balance**: Maintain the two-column split: Researcher Simulation Console on the left (~58% / 7 cols) and Driver-Facing Mobile Phone Preview on the right (~42% / 5 cols).

---

### 2. Code Quality & Architecture
- **TypeScript First**: All production application code must be written in strict TypeScript with explicit interfaces and zero unverified `any` types.
- **Clean Component Separation**:
  - Keep UI view components distinct from simulation and algorithmic logic.
  - Do not embed stochastic simulation formulas or state machine logic inside React JSX presentation components.
  - Use modular state management (e.g. React Context + useReducer or dedicated hooks) cleanly interfacing with pure simulation functions.
- **Dependency Discipline**:
  - Avoid unnecessary third-party dependencies.
  - Stick to standard modern React + Tailwind CSS + Lucide icons.
  - Do not introduce heavy state management or animation libraries unless explicitly requested.

---

### 3. Research Integrity & Scientific Rigor
- **Simulation-Based Prototype**: This is a research simulation prototype comparing a baseline raw-CV heuristic with a reliability-aware tracking framework. It is NOT a live hardware camera deployment.
- **Separate Ground Truth from Observations**:
  - Synthetic ground truth (true vehicle occupancy state) must exist independently of camera observations.
  - Camera predictions are derived by applying synthetic noise (false vacant, false occupied, occlusion, dropouts) to the ground truth.
  - The Baseline and Reliability-Aware models must ingest the **exact same synthetic observation stream** to ensure fair evaluation.
- **Zero Result Fabrication**: Never hardcode or fabricate metrics (Precision, Recall, F1, False-Vacant Rate, Latency). All reported metrics must be mathematically computed from real simulation counts over identical evaluation windows.
- **Reproducible Seeded PRNG**: All stochastic vehicle arrivals, departures, sensor noise, and network packet dropouts must run through a deterministic seeded pseudo-random number generator (e.g., Mulberry32). Changing the seed or restarting with the same seed must produce reproducible sequences.

---

### 4. Operational & Workflow Rules
- **Phase Gate Enforcement**: Do not skip ahead or implement phases not authorized by the user. In Phase 1, no application initialization or simulation code is permitted.
- **Inspect Before Modifying**: Always read and verify existing files before executing modifications or replacements.
- **Protect Original Assets**: The contents of `design-reference/original-export/` and `design-reference/extracted/` are immutable reference materials. Never modify, overwrite, or delete them.
