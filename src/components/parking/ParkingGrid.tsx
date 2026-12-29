import React from 'react';
import { Building2, ArrowUp } from 'lucide-react';
import { ParkingSpace } from '../../types';
import { ParkingSpaceCell } from './ParkingSpaceCell';

interface ParkingGridProps {
  spaces: ParkingSpace[];
  recommendedId: string;
}

export const ParkingGrid: React.FC<ParkingGridProps> = ({ spaces, recommendedId }) => {
  const zoneA = spaces.filter((s) => s.zone === 'A');
  const zoneB = spaces.filter((s) => s.zone === 'B');
  const zoneC = spaces.filter((s) => s.zone === 'C');

  return (
    <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-sm">
      {/* Campus Entrance Banner */}
      <div className="flex items-center justify-between px-gutter-sm py-1.5 rounded bg-light-surface-container-low border border-light-outline-variant mb-gutter-xs">
        <div className="flex items-center gap-1.5">
          <Building2 className="w-4 h-4 text-navy" aria-hidden="true" />
          <span className="font-label text-label-md text-navy">Engineering Block Entrance</span>
        </div>
        <span className="inline-flex items-center gap-1 font-label text-label-sm text-light-primary">
          <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
          Walkway
        </span>
      </div>

      {/* Zone A (P01 - P10) */}
      <div className="mb-gutter-xs">
        <div className="flex items-center justify-between mb-1 px-0.5">
          <span className="font-label text-label-sm text-navy">Zone A · Closest (P01–P10)</span>
          <span className="font-mono text-mono-sm text-light-on-surface-variant">25–45m</span>
        </div>
        <div id="zone-a-grid" className="grid grid-cols-5 gap-1.5">
          {zoneA.map((sp) => (
            <ParkingSpaceCell
              key={sp.id}
              space={sp}
              isRecommended={sp.id === recommendedId}
            />
          ))}
        </div>
      </div>

      {/* Aisle / Entry Drive */}
      <div className="my-1 py-1 px-gutter-sm rounded bg-light-surface-container-low border border-dashed border-light-outline-variant flex items-center justify-between">
        <span className="font-mono text-mono-sm text-light-on-surface-variant">← North Entry Drive</span>
        <span className="font-mono text-mono-sm text-light-on-surface-variant">Aisle 1 →</span>
      </div>

      {/* Zone B (P11 - P20) */}
      <div className="my-gutter-xs">
        <div className="flex items-center justify-between mb-1 px-0.5">
          <span className="font-label text-label-sm text-navy">Zone B · Central (P11–P20)</span>
          <span className="font-mono text-mono-sm text-light-on-surface-variant">50–75m</span>
        </div>
        <div id="zone-b-grid" className="grid grid-cols-5 gap-1.5">
          {zoneB.map((sp) => (
            <ParkingSpaceCell
              key={sp.id}
              space={sp}
              isRecommended={sp.id === recommendedId}
            />
          ))}
        </div>
      </div>

      {/* Aisle 2 */}
      <div className="my-1 py-1 px-gutter-sm rounded bg-light-surface-container-low border border-dashed border-light-outline-variant flex items-center justify-between">
        <span className="font-mono text-mono-sm text-light-on-surface-variant">Aisle 2</span>
        <span className="font-mono text-mono-sm text-light-on-surface-variant">Loop Turn →</span>
      </div>

      {/* Zone C (P21 - P30) */}
      <div className="mt-gutter-xs">
        <div className="flex items-center justify-between mb-1 px-0.5">
          <span className="font-label text-label-sm text-navy">Zone C · Outer (P21–P30)</span>
          <span className="font-mono text-mono-sm text-light-on-surface-variant">80–110m</span>
        </div>
        <div id="zone-c-grid" className="grid grid-cols-5 gap-1.5">
          {zoneC.map((sp) => (
            <ParkingSpaceCell
              key={sp.id}
              space={sp}
              isRecommended={sp.id === recommendedId}
            />
          ))}
        </div>
      </div>

      {/* Readable Map Legend */}
      <div className="mt-gutter-sm pt-gutter-xs border-t border-light-outline-variant flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
        <span className="inline-flex items-center gap-1 text-available font-label text-label-sm">
          <span className="w-2.5 h-2.5 rounded-sm bg-available-bg border border-available-border" /> Available
        </span>
        <span className="inline-flex items-center gap-1 text-occupied font-label text-label-sm">
          <span className="w-2.5 h-2.5 rounded-sm bg-occupied-bg border border-occupied-border" /> Occupied
        </span>
        <span className="inline-flex items-center gap-1 text-uncertain font-label text-label-sm">
          <span className="w-2.5 h-2.5 rounded-sm bg-uncertain-bg border border-uncertain-border" /> Uncertain
        </span>
        <span className="inline-flex items-center gap-1 text-stale font-label text-label-sm">
          <span className="w-2.5 h-2.5 rounded-sm bg-stale-bg border border-stale-border" /> Stale
        </span>
        <span className="inline-flex items-center gap-1 text-navy font-label text-label-sm">
          <span className="w-2.5 h-2.5 rounded-sm bg-offline-bg border border-offline-border" /> Offline
        </span>
      </div>
    </div>
  );
};
