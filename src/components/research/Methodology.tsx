import React, { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

interface SubsectionProps {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}

function Subsection({ title, children, defaultOpen = false }: SubsectionProps) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border border-light-outline-variant rounded-md overflow-hidden">
      <button
        className="w-full flex items-center justify-between px-4 py-3 bg-light-surface-container hover:bg-light-surface-container-high transition-colors text-left"
        onClick={() => setOpen((p) => !p)}
        aria-expanded={open}
      >
        <span className="font-label text-sm text-navy">{title}</span>
        {open ? <ChevronUp size={16} className="text-light-on-surface-variant" /> : <ChevronDown size={16} className="text-light-on-surface-variant" />}
      </button>
      {open && (
        <div className="px-4 py-3 text-xs text-light-on-surface leading-relaxed bg-light-surface-container-lowest">
          {children}
        </div>
      )}
    </div>
  );
}

export const Methodology: React.FC = () => {
  return (
    <section
      id="methodology"
      className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md"
    >
      <h2 className="font-headline text-xl text-navy mb-1">Research Methodology</h2>
      <p className="text-sm text-light-on-surface-variant mb-4">
        A simulation-based prototype comparing a raw-CV baseline against a reliability-aware
        tracking framework over 35 deterministic runs. Expand each section for detail.
      </p>

      <div className="flex flex-col gap-2">
        <Subsection title="1. Ground Truth Model" defaultOpen>
          <p>
            Synthetic ground truth is generated independently from any camera observation. Each
            parking space starts vacant. Vehicle arrivals follow a Poisson process (λ = 0.35/tick)
            and departures follow an independent Poisson process (μ = 0.20/tick). Arrivals and
            departures are enforced arrival-before-departure per space per tick to prevent
            occupancy from going below 0 or above 1.
          </p>
          <p className="mt-2">
            All stochastic draws use a Mulberry32 seeded PRNG. World (ground truth) draws use a
            world seed derived as{' '}
            <code className="bg-light-surface-container px-1 rounded font-mono">
              seed ^ 0xDEAD_BEEF
            </code>{' '}
            . This ensures the ground truth sequence is completely independent of camera seed
            changes, so altering detection error rate or outage windows has zero effect on future
            ground-truth trajectories.
          </p>
        </Subsection>

        <Subsection title="2. Camera Observation Model">
          <p>
            For every space on every simulation tick, a camera observation is generated
            regardless of whether a network outage is active. The camera uses a separate Mulberry32
            PRNG seeded from{' '}
            <code className="bg-light-surface-container px-1 rounded font-mono">seed ^ 0xCAFE_BABE</code>.
            Independent camera streams ensure observations are never correlated with ground-truth draws.
          </p>
          <p className="mt-2">
            Each observation consists of a predicted occupancy state and a confidence score.
            With probability{' '}
            <code className="bg-light-surface-container px-1 rounded font-mono">detectionErrorRate ∈ [0.0, 0.40]</code>
            {' '}the camera misclassifies the true state. Confidence values are drawn from:
          </p>
          <ul className="list-disc ml-4 mt-1 space-y-1">
            <li>Correct classification: Uniform[0.70, 1.00]</li>
            <li>Misclassification: Uniform[0.50, 0.75]</li>
          </ul>
          <p className="mt-2">
            Outages (global or zone-specific) suppress <em>delivery</em> of observations to
            pipelines but do not suppress generation. This guarantees camera PRNG state is
            identical whether or not an outage is configured, preserving cross-configuration
            reproducibility.
          </p>
        </Subsection>

        <Subsection title="3. Baseline Pipeline">
          <p>
            The raw-CV baseline accepts every delivered observation immediately and updates the
            displayed state to the observation's predicted occupancy in that same tick.
            There is no confidence threshold, agreement requirement, or staleness tracking.
            During an outage, the baseline latches its last received state indefinitely.
            This is the common deployed approach in low-cost parking guidance systems.
          </p>
        </Subsection>

        <Subsection title="4. Reliability-Aware Pipeline">
          <p>
            The reliability-aware pipeline implements a multi-stage filter before accepting
            any state change:
          </p>
          <ol className="list-decimal ml-4 mt-1 space-y-1">
            <li>
              <strong>Confidence gate:</strong> observations with confidence ≤ 0.75 are
              discarded immediately.
            </li>
            <li>
              <strong>Agreement window (hysteresis):</strong> a confirmed state change requires
              ≥75% of the most recent 6 delivered high-confidence observations to agree on the
              new state. Single-frame confirmation is not permitted.
            </li>
            <li>
              <strong>Freshness / staleness:</strong> if a space receives no high-confidence
              observation for ≥10 ticks, its displayed status transitions to STALE.
            </li>
            <li>
              <strong>Outage handling:</strong> during a global or zone outage, affected spaces
              transition to OFFLINE. On recovery, spaces must satisfy the agreement window before
              any state is confirmed; unverifiable spaces remain UNCERTAIN and are withheld
              from recommendations.
            </li>
          </ol>
        </Subsection>

        <Subsection title="5. Confidence and Agreement Logic">
          <p>
            The confidence threshold (0.75) and agreement threshold (75% of a 6-tick window)
            are fixed parameters configured before each experiment. The agreement window stores
            the last N delivered observations per space. If the most recent observation flips
            the majority, the confirmed state updates immediately. If not, the confirmed state
            is preserved even if individual observations disagree.
          </p>
          <p className="mt-2">
            After a global outage recovery, the first high-confidence observation (c {'>'} 0.75)
            directly initialises state for a space with no prior confirmed state (UNCERTAIN
            before outage). A space with an existing confirmed state must satisfy the full
            two-frame transition requirement before switching.
          </p>
        </Subsection>

        <Subsection title="6. Freshness, Outage, and Coverage Metrics">
          <p>
            Coverage is defined as the percentage of parking spaces for which the pipeline
            can provide a definite (non-UNCERTAIN, non-OFFLINE) recommendation at the moment
            of evaluation. Baseline coverage is always 100% because it never withholds a
            recommendation; RA coverage reflects the fraction of spaces with a confirmed and
            fresh state.
          </p>
          <p className="mt-2">
            Update latency is computed per transition event: the number of ticks between when
            a ground-truth state change occurred and when the pipeline's displayed state
            first reflected it. For the baseline this is typically 1 t (next delivered frame).
            For RA it includes agreement window convergence time.
          </p>
        </Subsection>

        <Subsection title="7. Evaluation Metrics">
          <p>
            All metrics treat OCCUPIED as the positive class and are computed separately for
            each pipeline over the full 300-tick run. Withheld RA observations (UNCERTAIN /
            OFFLINE spaces) are excluded from the confusion matrix; a separate withheld count
            tracks how often RA defers a recommendation.
          </p>
          <ul className="list-disc ml-4 mt-1 space-y-0.5">
            <li>Precision = TP / (TP + FP)</li>
            <li>Recall = TP / (TP + FN)</li>
            <li>F1 = 2 × Precision × Recall / (Precision + Recall)</li>
            <li>FVR (False-Vacant Rate) = FP / (FP + TN) [misclassified occupied as vacant]</li>
            <li>Coverage = spaces with confirmed state / total spaces × 100</li>
            <li>Update Latency = mean ticks from GT change to pipeline recognition</li>
            <li>Misleading Recommendations = count of recommendations pointing to actually-occupied spaces</li>
          </ul>
        </Subsection>

        <Subsection title="8. Experimental Scenarios and Seeds">
          <p>
            Seven scenario configurations were tested with 5 independent seeds each
            (seeds 1001, 2002, 3003, 4004, 5005), yielding 35 runs of 300 ticks = 10,500
            total simulation ticks.
          </p>
          <ul className="list-disc ml-4 mt-1 space-y-0.5">
            <li>S1: 3% detection error, no outage</li>
            <li>S2_5 / S2_10 / S2_15 / S2_25: 5–25% detection error, no outage</li>
            <li>S3: 3% error, global outage ticks 100–160</li>
            <li>S4: 3% error, Zone B outage ticks 100–160</li>
          </ul>
          <p className="mt-2">
            Each run is fully deterministic: supplying the same seed and scenario configuration
            produces an identical tick-by-tick trajectory. Results files are saved to{' '}
            <code className="bg-light-surface-container px-1 rounded font-mono">results/</code>{' '}
            and must not be regenerated without re-executing the experiment runner.
          </p>
        </Subsection>
      </div>
    </section>
  );
};
