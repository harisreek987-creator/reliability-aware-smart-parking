import React from 'react';
import { AlertTriangle, TrendingUp, Shield, Clock, BarChart2, Info } from 'lucide-react';

interface FindingProps {
  icon: React.ReactNode;
  title: string;
  body: React.ReactNode;
  variant?: 'positive' | 'caution' | 'neutral';
}

function Finding({ icon, title, body, variant = 'neutral' }: FindingProps) {
  const borderCls =
    variant === 'positive'
      ? 'border-available-border bg-available-bg/30'
      : variant === 'caution'
      ? 'border-uncertain-border bg-uncertain-bg/30'
      : 'border-light-outline-variant bg-light-surface-container';

  return (
    <div className={`border rounded-md px-4 py-3 ${borderCls}`}>
      <div className="flex items-start gap-3">
        <div className="mt-0.5 shrink-0 text-navy">{icon}</div>
        <div>
          <h4 className="font-headline text-sm text-navy mb-1">{title}</h4>
          <div className="text-xs text-light-on-surface leading-relaxed">{body}</div>
        </div>
      </div>
    </div>
  );
}

export const ResearchFindings: React.FC = () => {
  return (
    <section
      id="research-findings"
      className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md"
    >
      <h2 className="font-headline text-xl text-navy mb-1">Research Findings</h2>
      <p className="text-sm text-light-on-surface-variant mb-4">
        Key findings from the 35-run experiment (5 seeds × 7 scenario configurations, 300 ticks each).
        All numbers are measured outcomes; none are fabricated or extrapolated.
      </p>

      <div className="flex flex-col gap-3">
        <Finding
          icon={<Shield size={18} />}
          variant="positive"
          title="Finding 1 — FVR reduction is consistent and substantial across noise levels"
          body={
            <>
              The reliability-aware pipeline reduces False-Vacant Rate in every tested scenario.
              At 25% detection error (S2_25) baseline FVR reached <strong>25.17%</strong> while RA held at{' '}
              <strong>7.11%</strong> — a 3.5× reduction. At 10% error (S2_10) the ratio was
              10.28% vs 3.88%. Even at the near-ideal 3% scenario (S1), RA slightly outperforms
              (3.04% vs 2.91%, though within SD). The filter consistently prevents occupied spaces
              from being reported vacant to drivers.
            </>
          }
        />

        <Finding
          icon={<BarChart2 size={18} />}
          variant="positive"
          title="Finding 2 — Misleading recommendation reduction scales with noise severity"
          body={
            <>
              Baseline misleading recommendations grow rapidly with detection error (10.6→57.8 from
              S1→S2_25). The RA pipeline suppresses this growth: misleading counts range from 2.0 to
              9.2 across the same span, a <strong>6× reduction at peak noise</strong>. During outage
              scenarios (S3, S4), RA withholds unverified recommendations rather than propagating
              stale or low-confidence data, yielding 25.8→3.0 and 25.8→3.6 reductions respectively.
            </>
          }
        />

        <Finding
          icon={<AlertTriangle size={18} />}
          variant="caution"
          title="Finding 3 — Coverage drops meaningfully during global outages"
          body={
            <>
              The reliability-aware filter's correct safety behaviour has an observable cost: during a
              global network outage (S3, ticks 100–160), RA coverage falls to{' '}
              <strong>79.43%</strong> compared to Baseline's 100%. The baseline continues
              recommending from stale latched data — which has lower accuracy (FVR 16.52%) but higher
              availability. Under a Zone B outage (S4), RA coverage is <strong>94.20%</strong>.
              This coverage–reliability trade-off is inherent to the filter design: RA never
              recommends a space it cannot verify, even if that means no recommendation.
            </>
          }
        />

        <Finding
          icon={<Clock size={18} />}
          variant="caution"
          title="Finding 4 — RA introduces consistent update latency overhead"
          body={
            <>
              The two-frame confirmation window and confidence threshold impose a latency cost: RA
              latency is always higher than Baseline. Under normal conditions this ranges from
              1.20 t (S1) to 2.02 t (S2_25). During and after a global outage (S3), recovery
              latency reaches <strong>4.12 ± 0.78 t</strong> as spaces must re-establish confirmed
              state from UNCERTAIN. At the 1 t/s default simulation rate this represents 1–4 seconds,
              which is acceptable for a parking guidance use case.
            </>
          }
        />

        <Finding
          icon={<TrendingUp size={18} />}
          variant="positive"
          title="Finding 5 — F1-score and precision remain high under RA across all scenarios"
          body={
            <>
              F1 for RA never falls below 93.3% (S2_25: 93.28%), while Baseline F1 degrades to
              73.25% under the same conditions. In outage scenarios RA F1 (96.57%, 96.30%) far
              exceeds Baseline (83.74%, 86.89%). The RA pipeline achieves higher precision and F1
              in every scenario tested, demonstrating that the confidence and agreement filters
              improve classification quality, not just safety metrics.
            </>
          }
        />

        {/* Explicit trade-off summary */}
        <div className="border border-light-outline-variant bg-light-surface-container rounded-md px-4 py-3">
          <div className="flex items-start gap-3">
            <Info size={18} className="mt-0.5 shrink-0 text-navy" />
            <div>
              <h4 className="font-headline text-sm text-navy mb-1">Explicit Trade-Off Summary</h4>
              <table className="text-xs font-mono w-full border-collapse">
                <thead>
                  <tr className="text-light-on-surface-variant">
                    <th className="text-left pb-1 pr-4">Metric</th>
                    <th className="text-left pb-1 pr-4">Baseline</th>
                    <th className="text-left pb-1">Reliability-Aware</th>
                  </tr>
                </thead>
                <tbody>
                  <tr><td className="pr-4 py-0.5">FVR</td><td className="pr-4 text-occupied">Higher</td><td className="text-available">Lower ✓</td></tr>
                  <tr><td className="pr-4 py-0.5">F1 / Precision</td><td className="pr-4 text-occupied">Lower at high noise</td><td className="text-available">Consistently higher ✓</td></tr>
                  <tr><td className="pr-4 py-0.5">Coverage</td><td className="pr-4 text-available">Always 100% ✓</td><td className="text-uncertain">Drops during outage (79–94%)</td></tr>
                  <tr><td className="pr-4 py-0.5">Update Latency</td><td className="pr-4 text-available">Near-zero (0.03–1.77 t) ✓</td><td className="text-uncertain">Higher (1.2–4.12 t)</td></tr>
                  <tr><td className="pr-4 py-0.5">Misleading Recs</td><td className="pr-4 text-occupied">High at noise/outage</td><td className="text-available">Low across all scenarios ✓</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
