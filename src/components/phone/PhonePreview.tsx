import React from 'react';
import { Smartphone } from 'lucide-react';
import { DataSource, DriverRole, ParkingSpace } from '../../types';
import { RecommendationCard } from './RecommendationCard';
import { ParkingGrid } from '../parking/ParkingGrid';

interface PhonePreviewProps {
  dataSource: DataSource;
  driverRole: DriverRole;
  onRoleChange: (role: DriverRole) => void;
  spaces: ParkingSpace[];
  feedHealth: {
    label: string;
    badgeCls: string;
    dotCls: string;
    freshnessText: string;
  };
  recommendation: {
    spaceId: string;
    zoneText: string;
    reasonText: string;
    distanceText: string;
    durationText: string;
    alternativeText: string;
    badgeText: string;
    badgeCls: string;
  };
  freeSpacesCount: number;
}

export const PhonePreview: React.FC<PhonePreviewProps> = ({
  dataSource,
  driverRole,
  onRoleChange,
  spaces,
  feedHealth,
  recommendation,
  freeSpacesCount,
}) => {
  return (
    <aside className="lg:col-span-5 flex flex-col items-center" aria-label="Driver-facing mobile phone preview">
      <div className="w-full max-w-[500px] flex flex-col items-center gap-gutter-xs">

        {/* Exact Required Heading Above Phone */}
        <div className="w-full flex items-center justify-between px-1">
          <div className="flex items-center gap-gutter-xs">
            <Smartphone className="w-4 h-4 text-light-primary shrink-0" aria-hidden="true" />
            <h2 className="font-label text-label-lg text-navy tracking-wide">
              WHAT THE CUSTOMER SEES
            </h2>
          </div>
          <span
            id="preview-mode-pill"
            className="font-mono text-mono-sm px-gutter-sm py-0.5 rounded-full bg-teal-soft text-light-primary border border-teal-accent"
          >
            {dataSource === 'reliability-aware' ? 'Reliability-Aware Feed' : 'Baseline Raw Feed'}
          </span>
        </div>

        {/* Slim Modern Smartphone Frame */}
        <div className="w-full rounded-xl bg-light-inverse-surface p-1.5 shadow-lg border border-light-surface-container-high">
          {/* Minimal Top Camera Dot */}
          <div className="flex items-center justify-center py-1">
            <span className="w-2 h-2 rounded-full bg-light-surface-container-highest" />
          </div>

          {/* Mobile App Viewport */}
          <div className="bg-light-surface rounded-lg overflow-hidden border border-light-outline-variant flex flex-col">

            {/* Mobile App Top Bar */}
            <div className="bg-light-surface-container-lowest px-gutter-md py-gutter-sm border-b border-light-outline-variant">
              <div className="flex items-center justify-between gap-gutter-sm mb-gutter-xs">
                <div>
                  <h3 className="font-headline text-headline-md text-navy">
                    Engineering North Lot
                  </h3>
                  <div className="flex items-center gap-gutter-xs mt-0.5">
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border font-label text-label-sm ${feedHealth.badgeCls}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${feedHealth.dotCls}`} />
                      <span>{feedHealth.label}</span>
                    </span>
                    <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                      {feedHealth.freshnessText}
                    </span>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="font-mono text-mono-md text-available tabular-nums">
                    {freeSpacesCount} free
                  </div>
                  <div className="font-body text-body-sm text-light-on-surface-variant">of 30 spaces</div>
                </div>
              </div>

              {/* Student / Faculty Selector */}
              <div className="grid grid-cols-2 rounded bg-light-surface-container-low p-0.5 border border-light-outline-variant" role="group" aria-label="Permit type">
                <button
                  id="role-student"
                  type="button"
                  onClick={() => onRoleChange('student')}
                  className={`py-1 rounded-sm font-label text-label-md transition-colors duration-state-change ${
                    driverRole === 'student'
                      ? 'bg-light-primary text-light-on-primary'
                      : 'text-light-on-surface-variant hover:text-navy'
                  }`}
                >
                  Student
                </button>
                <button
                  id="role-faculty"
                  type="button"
                  onClick={() => onRoleChange('faculty')}
                  className={`py-1 rounded-sm font-label text-label-md transition-colors duration-state-change ${
                    driverRole === 'faculty'
                      ? 'bg-light-primary text-light-on-primary'
                      : 'text-light-on-surface-variant hover:text-navy'
                  }`}
                >
                  Faculty
                </button>
              </div>
            </div>

            {/* Mobile Body */}
            <div className="p-gutter-sm flex flex-col gap-gutter-sm">
              <RecommendationCard {...recommendation} />
              <ParkingGrid spaces={spaces} recommendedId={recommendation.spaceId} />
            </div>
          </div>

          {/* Minimal Home Indicator */}
          <div className="flex justify-center py-1">
            <div className="w-20 h-1 rounded-full bg-light-surface-container-high" />
          </div>
        </div>
      </div>
    </aside>
  );
};
