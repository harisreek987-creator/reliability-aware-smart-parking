# Problem Statement

## The Smart Parking Reliability Gap

Smart parking applications aim to reduce urban and campus cruising by directing drivers straight to vacant stalls. However, camera-based occupancy detection is inherently noisy:

1. **False-Vacant Classifications (FN when OCCUPIED is positive)**: An occupied space is misclassified as `AVAILABLE`. A driver routed to that bay arrives to find it taken, causing immediate frustration, extra cruising, and congestion.
2. **Single-Frame Flicker**: Transient detection errors cause stall statuses to flip rapidly between `AVAILABLE` and `OCCUPIED`, making driver recommendations unstable.
3. **Silent Outage Latching**: During camera or network dropouts, naive systems continue displaying the last received occupancy state indefinitely as if it were live. Drivers have no indication that the data is stale or offline.
4. **Unfiltered Recommendations**: Recommending spaces purely by shortest distance without checking prediction confidence, temporal stability, or data freshness exposes drivers to unreliable guidance.

## Core Research Question

> *Can a lightweight, deterministic reliability-aware verification layer (confidence gating, two-frame temporal agreement, freshness TTL, and explicit outage handling) substantially reduce False-Vacant classifications and misleading driver recommendations compared to a raw-CV baseline, and at what cost to coverage and update latency?*

## Design Requirements Derived from the Problem

- Separate **ground truth** from **noisy camera observations** so evaluation is unbiased.
- Feed **identical observations** to both pipelines to ensure a fair comparison.
- Replace blind confidence in stale/noisy data with explicit uncertainty states (`UNCERTAIN`, `STALE`, `OFFLINE`).
- Enforce strict eligibility criteria before recommending a parking bay to a driver.
- Quantify not only accuracy gains (FVR, Precision, F1) but also operational costs (Coverage loss during outages and Update Latency overhead).
