import React from 'react';
import { Crosshair, ScanSearch, Gauge, AlertTriangle, Layers, Timer, NavigationOff } from 'lucide-react';
import { MetricComparisonItem } from '../../types';

interface MetricsComparisonProps {
  metrics: MetricComparisonItem[];
  latencyBase: string;
  latencyRa: string;
  misleadingBase: string;
  misleadingRa: string;
  rollingFvrBase?: string;
  rollingFvrRa?: string;
  confusionBase?: string;
  confusionRa?: string;
  withheldRa?: string;
  statusNote?: string;
}

export const MetricsComparison: React.FC<MetricsComparisonProps> = ({
  metrics,
  latencyBase,
  latencyRa,
  misleadingBase,
  misleadingRa,
  rollingFvrBase = '—',
  rollingFvrRa = '—',
  confusionBase = '0 / 0 / 0 / 0',
  confusionRa = '0 / 0 / 0 / 0',
  withheldRa = '0 occ · 0 vac',
  statusNote = 'Dynamic run slots · awaiting simulation output',
}) => {
  const getIcon = (name: string) => {
    switch (name) {
      case 'crosshair':
        return <Crosshair className="w-3.5 h-3.5 text-light-primary shrink-0" aria-hidden="true" />;
      case 'scan-search':
        return <ScanSearch className="w-3.5 h-3.5 text-light-primary shrink-0" aria-hidden="true" />;
      case 'gauge':
        return <Gauge className="w-3.5 h-3.5 text-light-primary shrink-0" aria-hidden="true" />;
      case 'alert-triangle':
        return <AlertTriangle className="w-3.5 h-3.5 text-uncertain shrink-0" aria-hidden="true" />;
      case 'layers':
      default:
        return <Layers className="w-3.5 h-3.5 text-light-primary shrink-0" aria-hidden="true" />;
    }
  };

  return (
    <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md" aria-labelledby="metrics-heading">
      <header className="flex flex-wrap items-center justify-between gap-gutter-sm pb-gutter-xs mb-gutter-sm border-b border-light-outline-variant">
        <div className="flex items-baseline gap-gutter-sm">
          <h2 id="metrics-heading" className="font-headline text-headline-md text-navy">
            Evaluation Metrics Comparison
          </h2>
          <span id="metrics-status-note" className="font-body text-body-sm text-light-on-surface-variant hidden sm:inline">
            {statusNote}
          </span>
        </div>
        <div className="flex items-center gap-gutter-md">
          <span className="inline-flex items-center gap-gutter-xs">
            <span className="w-2.5 h-2.5 rounded-sm bg-light-surface-container-highest" />
            <span className="font-label text-label-sm text-light-on-surface-variant">Baseline</span>
          </span>
          <span className="inline-flex items-center gap-gutter-xs">
            <span className="w-2.5 h-2.5 rounded-sm bg-light-primary" />
            <span className="font-label text-label-sm text-navy">Reliability-Aware</span>
          </span>
        </div>
      </header>

      {/* Column Headers */}
      <div className="hidden sm:grid grid-cols-12 gap-gutter-sm px-gutter-sm pb-1 text-light-on-surface-variant border-b border-light-outline-variant mb-1.5">
        <div className="col-span-4"><span className="font-label text-label-sm">Metric</span></div>
        <div className="col-span-2 text-right"><span className="font-label text-label-sm">Baseline</span></div>
        <div className="col-span-2 text-right"><span className="font-label text-label-sm text-light-primary">Reliability-Aware</span></div>
        <div className="col-span-4"><span className="font-label text-label-sm">Comparison</span></div>
      </div>

      {/* Metric Rows */}
      <div className="flex flex-col gap-1.5">
        {metrics.map((m) => (
          <div
            key={m.id}
            className="grid grid-cols-1 sm:grid-cols-12 gap-gutter-xs sm:gap-gutter-sm items-center px-gutter-sm py-1.5 rounded bg-light-surface-container-low border border-light-outline-variant"
          >
            <div className="sm:col-span-4 flex items-center gap-gutter-xs">
              {getIcon(m.iconName)}
              <span className="font-label text-label-md text-navy">{m.name}</span>
            </div>
            <div className="sm:col-span-2 sm:text-right flex justify-between sm:block">
              <span className="sm:hidden font-label text-label-sm text-light-on-surface-variant">Baseline:</span>
              <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                {m.baselineVal}
              </span>
            </div>
            <div className="sm:col-span-2 sm:text-right flex justify-between sm:block">
              <span className="sm:hidden font-label text-label-sm text-light-primary">RA:</span>
              <span className={`font-mono text-mono-sm tabular-nums ${m.raColorCls || 'text-light-primary'}`}>
                {m.raVal}
              </span>
            </div>
            <div className="sm:col-span-4 flex flex-col gap-1">
              <div className="h-1.5 w-full rounded-full bg-light-surface-container overflow-hidden">
                <div
                  className="h-full bg-light-surface-container-highest rounded-full transition-all duration-state-change"
                  style={{ width: `${m.baselinePercent ?? 0}%` }}
                />
              </div>
              <div className="h-1.5 w-full rounded-full bg-light-surface-container overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-state-change ${
                    m.raColorCls?.includes('text-available')
                      ? 'bg-available'
                      : m.raColorCls?.includes('text-stale')
                      ? 'bg-stale'
                      : 'bg-light-primary'
                  }`}
                  style={{ width: `${m.raPercent ?? 0}%` }}
                />
              </div>
            </div>
          </div>
        ))}

        {/* Update Latency & Misleading Recommendations Compact Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm pt-0.5">
          <div className="px-gutter-sm py-1.5 rounded bg-light-surface-container-low border border-light-outline-variant flex items-center justify-between">
            <div className="flex items-center gap-gutter-xs">
              <Timer className="w-3.5 h-3.5 text-light-primary shrink-0" aria-hidden="true" />
              <span className="font-label text-label-md text-navy">Update Latency</span>
            </div>
            <div className="flex items-center gap-gutter-sm">
              <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                {latencyBase}
              </span>
              <span className="font-mono text-mono-sm text-light-primary tabular-nums">
                {latencyRa}
              </span>
            </div>
          </div>

          <div className="px-gutter-sm py-1.5 rounded bg-light-surface-container-low border border-light-outline-variant flex items-center justify-between">
            <div className="flex items-center gap-gutter-xs">
              <NavigationOff className="w-3.5 h-3.5 text-stale shrink-0" aria-hidden="true" />
              <span className="font-label text-label-md text-navy">Misleading Recommendations</span>
            </div>
            <div className="flex items-center gap-gutter-sm">
              <span className="font-mono text-mono-sm text-stale tabular-nums">
                {misleadingBase}
              </span>
              <span className="font-mono text-mono-sm text-available tabular-nums">
                {misleadingRa}
              </span>
            </div>
          </div>
        </div>

        {/* Confusion Matrix, Withheld Counts & Rolling 30-Tick FVR */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm">
          <div className="px-gutter-sm py-1.5 rounded bg-light-surface-container-low border border-light-outline-variant flex items-center justify-between gap-2">
            <span className="font-label text-label-sm text-navy">Rolling 30t FVR</span>
            <div className="flex items-center gap-2 font-mono text-mono-sm tabular-nums">
              <span className="text-stale">{rollingFvrBase}</span>
              <span className="text-available">{rollingFvrRa}</span>
            </div>
          </div>

          <div className="px-gutter-sm py-1.5 rounded bg-light-surface-container-low border border-light-outline-variant flex items-center justify-between gap-2">
            <span className="font-label text-label-sm text-navy">TP/FP/FN/TN</span>
            <div className="flex items-center gap-1.5 font-mono text-mono-sm tabular-nums">
              <span className="text-light-on-surface-variant" title="Baseline TP/FP/FN/TN">{confusionBase}</span>
              <span className="text-light-outline">|</span>
              <span className="text-light-primary" title="Reliability-Aware TP/FP/FN/TN">{confusionRa}</span>
            </div>
          </div>

          <div className="px-gutter-sm py-1.5 rounded bg-light-surface-container-low border border-light-outline-variant flex items-center justify-between gap-2">
            <span className="font-label text-label-sm text-navy">Withheld (RA)</span>
            <span className="font-mono text-mono-sm text-uncertain tabular-nums">
              {withheldRa}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
