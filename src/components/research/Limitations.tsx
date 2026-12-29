import React from 'react';
import { AlertTriangle } from 'lucide-react';

const LIMITATIONS: { title: string; body: string }[] = [
  {
    title: '1. Synthetic simulation only — no real camera hardware',
    body:
      'All ground truth and observations are synthetically generated. The camera noise model (Bernoulli misclassification with uniform confidence draws) is a deliberate simplification. Real CV detectors exhibit structured errors (lighting, occlusion, perspective), not independent per-frame Bernoulli noise.',
  },
  {
    title: '2. Fixed lot geometry and 30-space scale',
    body:
      'The simulation uses a fixed 30-space, three-zone lot layout. Scaling effects, inter-zone dependencies, entry/exit flow dynamics, and large-lot behaviour are not modelled. Results may not generalise to multi-level or high-occupancy facilities.',
  },
  {
    title: '3. Poisson arrival/departure model is idealized',
    body:
      'Vehicle arrivals and departures follow independent Poisson processes with fixed rates. Real campus lots exhibit strong temporal clustering (class-change peaks), spatial correlation across adjacent spaces, and driver behaviour effects (circling, waiting) that are absent from this model.',
  },
  {
    title: '4. Confidence scores are not calibrated probabilities',
    body:
      'Camera confidence values are drawn from truncated uniform distributions conditioned on correctness. They are not output-calibrated probabilities from a real neural network classifier. Reliability filters based on these values may need re-tuning for real sensor data.',
  },
  {
    title: '5. Single driver role and static threshold parameters',
    body:
      'Experiments use the student role with fixed hysteresis (75%), staleness TTL (10 t), and agreement window (6 t). Parameter sensitivity analysis (how results change as these thresholds vary) was not conducted. Optimal thresholds may differ for other driver roles, lot sizes, or detection architectures.',
  },
  {
    title: '6. Outage scenarios cover only one fixed window (ticks 100–160)',
    body:
      'S3 and S4 test a single 60-tick outage window in a 300-tick run. The timing, duration, frequency, and recovery pattern of real network outages are more variable. Recovery latency results (4.12 t for S3) are specific to the 60-tick outage length and may not hold for shorter or longer events.',
  },
  {
    title: '7. No multi-sensor fusion or redundancy',
    body:
      'Each space is served by exactly one camera with one confidence score per tick. Real deployments often combine multiple sensors (radar, ultrasonic, in-ground loops). The reliability-aware framework was not evaluated in a multi-source fusion context, and the agreement mechanism does not exploit spatial redundancy.',
  },
];

export const Limitations: React.FC = () => {
  return (
    <section
      id="limitations"
      className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md"
    >
      <div className="flex items-center gap-2 mb-1">
        <AlertTriangle size={18} className="text-uncertain" />
        <h2 className="font-headline text-xl text-navy">Limitations</h2>
      </div>
      <p className="text-sm text-light-on-surface-variant mb-4">
        The following limitations constrain the generalisability of these findings and must be
        considered when interpreting results or extrapolating to real deployments.
      </p>

      <div className="flex flex-col gap-3">
        {LIMITATIONS.map((lim, i) => (
          <div
            key={i}
            className="border border-uncertain-border bg-uncertain-bg/20 rounded-md px-4 py-3"
          >
            <h4 className="font-label text-sm text-navy mb-1">{lim.title}</h4>
            <p className="text-xs text-light-on-surface leading-relaxed">{lim.body}</p>
          </div>
        ))}
      </div>
    </section>
  );
};
