import React from 'react';
import { Radar, Activity, Hash } from 'lucide-react';

interface HeaderProps {
  running: boolean;
  tick: number;
  seed: number;
}

export const Header: React.FC<HeaderProps> = ({ running, tick, seed }) => {
  return (
    <header className="bg-light-surface-container-lowest border-b border-light-outline-variant sticky top-0 z-30">
      <div className="max-w-[1440px] mx-auto px-gutter-md lg:px-gutter-lg py-gutter-sm flex flex-col md:flex-row md:items-center md:justify-between gap-gutter-sm">
        <div className="flex items-center gap-gutter-sm">
          <div className="w-9 h-9 rounded-md bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
            <Radar className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h1 className="font-headline text-headline-md text-navy text-balance leading-tight">
              Reliability-Aware Parking Occupancy
            </h1>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Simulation Console · Engineering Block, North Lot · 30 spaces
            </p>
          </div>
        </div>

        {/* Status, Tick Counter, Seed Indicator */}
        <div className="flex flex-wrap items-center gap-gutter-sm">
          <span
            id="sim-status-badge"
            role="status"
            className={`inline-flex items-center gap-gutter-xs px-gutter-sm py-1 rounded-full border ${
              running
                ? 'bg-available-bg text-available border-available-border'
                : 'bg-uncertain-bg text-uncertain border-uncertain-border'
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                running ? 'bg-available animate-pulse' : 'bg-uncertain'
              }`}
            />
            <span className="font-label text-label-sm">
              {running ? 'Running' : 'Paused'}
            </span>
          </span>

          <div className="inline-flex items-center gap-gutter-xs px-gutter-sm py-1 rounded-full bg-light-surface-container-low border border-light-outline-variant text-navy">
            <Activity className="w-3.5 h-3.5 text-light-primary" aria-hidden="true" />
            <span className="font-label text-label-sm text-light-on-surface-variant">Tick</span>
            <span className="font-mono text-mono-sm text-navy tabular-nums">
              {String(tick).padStart(4, '0')}
            </span>
          </div>

          <div className="inline-flex items-center gap-gutter-xs px-gutter-sm py-1 rounded-full bg-light-surface-container-low border border-light-outline-variant text-navy">
            <Hash className="w-3.5 h-3.5 text-light-on-surface-variant" aria-hidden="true" />
            <span className="font-label text-label-sm text-light-on-surface-variant">Seed</span>
            <span className="font-mono text-mono-sm text-navy tabular-nums">
              {seed}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
};
