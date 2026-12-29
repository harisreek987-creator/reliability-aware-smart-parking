# Limitations and Future Work

## Current Limitations

1. **Simulation-Only Evaluation**: No physical cameras, edge compute nodes, or field sensors were deployed. Results reflect synthetic simulation dynamics rather than real-world computer-vision accuracy.
2. **Synthetic Error & Confidence Distributions**: Camera misclassifications are modeled as independent symmetric Bernoulli errors (`ε ∈ [0.0, 0.40]`) with truncated uniform confidence draws. Real CV detectors exhibit correlated spatial/temporal errors (shadows, occlusion, weather).
3. **Fixed 30-Space Layout**: The lot is fixed at 30 bays across 3 zones (`P01`–`P30`). Multi-level structures, larger capacities, and cruising-induced contention are not modeled.
4. **Student-Only Experimental Runs**: All 35 executed runs in `results/` used the `student` driver role (Zones B & C only). Quantitative experimental runs for the `faculty` role (Zones A, B, & C) remain future work.
5. **Fixed Reliability Parameters & Outage Window**: Thresholds (`c > 0.75`, 2-frame agreement, `age > 10` stale TTL, `c >= 0.85` / 3-tick stability for recommendations) and the 60-tick outage window (`100–160`) were fixed rather than swept in a sensitivity study.

---

## Future Work

- **Physical Camera Dataset Validation**: Replay real labeled parking-lot video streams through the Reliability-Aware state machine to measure empirical FVR, latency, and coverage.
- **Faculty-Role & Multi-Driver Experimentation**: Execute the S1–S4 suite for the `faculty` role and mixed-role demand.
- **Sensitivity & Adaptive Thresholding**: Evaluate adaptive confidence thresholds and dynamic staleness TTLs under varying arrival/departure rates.
- **Multi-Sensor Fusion**: Combine overhead CV predictions with ultrasonic or magnetic loop sensors to reduce recovery latency after outages.
