# Project Overview

## Title

**Reliability-Aware Real-Time Parking Occupancy Tracking Through a Simulation-Based Design Thinking Approach**

## Background & Motivation

Computer-vision (CV) smart parking systems estimate stall occupancy from overhead or pole-mounted camera feeds. In real deployments, raw CV inferences suffer from transient misclassifications (e.g., shadows, occlusion, weather, lighting shifts) and intermittent camera or network outages. When raw predictions are forwarded directly to drivers without verification, occupied stalls can be falsely reported as vacant (**False-Vacant** errors), leading to wasted cruising time, driver frustration, and loss of trust in the guidance system.

## Project Objective

This project evaluates whether a **reliability-aware verification layer** placed between raw CV predictions and the driver-facing interface improves occupancy trustworthiness and recommendation quality—and quantifies the resulting trade-offs in **coverage** and **update latency**.

## Scope

- **Simulation-Based Prototype**: Uses a deterministic, seeded discrete-tick simulation engine rather than physical camera hardware.
- **Controlled Lot Geometry**: Models a 30-space campus parking lot divided into three zones (Zone A, Zone B, Zone C) with distinct walking distances to the entrance.
- **Fair Dual-Pipeline Comparison**: Both the **Baseline** (raw CV) and **Reliability-Aware** pipelines consume the exact same synthetic observation stream on every tick.
- **Frontend-Only Architecture**: The simulation engine, pipelines, metrics tracker, recommendation engine, and interactive dashboard all execute in the browser (React + TypeScript + Vite).

## Key Features

1. **Deterministic Simulation Engine** (`src/engine/`): Canonical Mulberry32 PRNG with independent world and camera random streams.
2. **Baseline vs. Reliability-Aware Tracking**: Direct classification with outage latching (Baseline) compared against confidence gating, two-frame temporal agreement, freshness monitoring, and explicit outage states (Reliability-Aware).
3. **Driver-Facing Mobile Preview**: Interactive smartphone UI supporting **Student** (Zones B & C) and **Faculty** (Zones A, B, & C) roles with top/alternative recommendations and `Awaiting Verification` empty states.
4. **Live Metrics Comparison**: Real-time computation of Precision, Recall, F1-score, False-Vacant Rate (FVR), Rolling 30-tick FVR, Coverage, Update Latency, and Misleading Recommendation Events.
5. **Precomputed Experimental Suite**: 35 deterministic runs across 7 scenario configurations (S1–S4) and 5 seeds (`1001`, `2002`, `3003`, `4004`, `5005`), totalling 10,500 logical ticks.
