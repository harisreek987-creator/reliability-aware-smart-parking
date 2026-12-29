# Experimental Results

All values below are taken verbatim from `results/experiment_summary.csv`, `results/experiment_results.json`, and `results/experiment_metadata.json` (`35` runs = `7` configurations × `5` seeds `[1001, 2002, 3003, 4004, 5005]`, `300` ticks per run, `student` driver role). Confusion-matrix counts are never pooled across seeds; means and sample standard deviations (`s`, `n - 1` denominator) are computed across the 5 per-seed runs.

---

## Summary Table (Mean ± Sample SD)

### False-Vacant Rate (FVR), F1-Score, and Precision

| Scenario | Error / Outage | Baseline FVR | RA FVR | Baseline F1 | RA F1 | Baseline Prec | RA Prec |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **S1** | 3%, None | 0.0304 ± 0.0010 | 0.0291 ± 0.0104 | 0.9668 ± 0.0119 | 0.9719 ± 0.0099 | 0.9641 ± 0.0235 | 0.9729 ± 0.0094 |
| **S2_5** | 5%, None | 0.0510 ± 0.0025 | 0.0312 ± 0.0096 | 0.9441 ± 0.0184 | 0.9709 ± 0.0093 | 0.9399 ± 0.0358 | 0.9730 ± 0.0091 |
| **S2_10** | 10%, None | 0.1028 ± 0.0032 | 0.0388 ± 0.0111 | 0.8894 ± 0.0353 | 0.9639 ± 0.0126 | 0.8837 ± 0.0667 | 0.9667 ± 0.0141 |
| **S2_15** | 15%, None | 0.1551 ± 0.0048 | 0.0457 ± 0.0130 | 0.8340 ± 0.0477 | 0.9556 ± 0.0131 | 0.8273 ± 0.0908 | 0.9569 ± 0.0134 |
| **S2_25** | 25%, None | 0.2517 ± 0.0040 | 0.0711 ± 0.0192 | 0.7325 ± 0.0683 | 0.9328 ± 0.0218 | 0.7265 ± 0.1282 | 0.9369 ± 0.0264 |
| **S3** | 10%, Global 100–160 | 0.1652 ± 0.0261 | 0.0310 ± 0.0086 | 0.8374 ± 0.0377 | 0.9657 ± 0.0102 | 0.8424 ± 0.0681 | 0.9682 ± 0.0121 |
| **S4** | 10%, Zone B 100–160 | 0.1263 ± 0.0115 | 0.0384 ± 0.0114 | 0.8689 ± 0.0325 | 0.9630 ± 0.0128 | 0.8665 ± 0.0663 | 0.9663 ± 0.0144 |

### Coverage (%), Update Latency (ticks), and Misleading Recommendations

| Scenario | Baseline Cov (%) | RA Cov (%) | Baseline Lat (t) | RA Lat (t) | Baseline Misleading | RA Misleading |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **S1** | 100.00 ± 0.00 | 99.99 ± 0.01 | 0.03 ± 0.01 | 1.20 ± 0.06 | 10.60 ± 2.70 | 2.00 ± 2.12 |
| **S2_5** | 100.00 ± 0.00 | 99.98 ± 0.01 | 0.04 ± 0.01 | 1.24 ± 0.05 | 15.80 ± 6.42 | 4.00 ± 2.83 |
| **S2_10** | 100.00 ± 0.00 | 99.97 ± 0.02 | 0.14 ± 0.02 | 1.41 ± 0.04 | 30.20 ± 12.36 | 3.80 ± 2.68 |
| **S2_15** | 100.00 ± 0.00 | 99.96 ± 0.03 | 0.18 ± 0.03 | 1.54 ± 0.08 | 37.40 ± 13.45 | 5.60 ± 4.51 |
| **S2_25** | 100.00 ± 0.00 | 99.94 ± 0.03 | 0.36 ± 0.05 | 2.02 ± 0.04 | 57.80 ± 20.07 | 9.20 ± 4.15 |
| **S3** | 100.00 ± 0.00 | 79.43 ± 0.05 | 1.77 ± 0.55 | 4.12 ± 0.78 | 25.80 ± 10.01 | 3.00 ± 2.35 |
| **S4** | 100.00 ± 0.00 | 94.20 ± 0.06 | 0.77 ± 0.23 | 2.39 ± 0.35 | 25.80 ± 10.01 | 3.60 ± 2.07 |

---

## Key Findings & Trade-Offs

1. **Substantial FVR Reduction Under Noise**: At 25% detection error (`S2_25`), Reliability-Aware reduces FVR from `0.2517` to `0.0711` (~3.5× lower). At 10% error (`S2_10`), FVR drops from `0.1028` to `0.0388`.
2. **Fewer Misleading Driver Recommendations**: Misleading recommendation events drop from `57.80` to `9.20` in `S2_25`, and from `25.80` to `3.00` during the `S3` global outage.
3. **Coverage Trade-Off During Outages**: Baseline retains `100.00%` coverage by latching stale states indefinitely, whereas Reliability-Aware withholds unverified data (`79.43%` coverage in `S3` global outage; `94.20%` in `S4` Zone B outage).
4. **Update Latency Overhead**: Two-frame temporal agreement and confidence gating add confirmation delay—`1.20–2.02` ticks in non-outage runs (`S1`–`S2_25`) and `4.12` ticks in `S3` (vs. `0.03–1.77` ticks for Baseline).
