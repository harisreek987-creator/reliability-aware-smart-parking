import React from 'react';
import { Star, Footprints, ShieldCheck } from 'lucide-react';

interface RecommendationCardProps {
  spaceId: string;
  zoneText: string;
  reasonText: string;
  distanceText: string;
  durationText: string;
  alternativeText: string;
  badgeText: string;
  badgeCls: string;
}

export const RecommendationCard: React.FC<RecommendationCardProps> = ({
  spaceId,
  zoneText,
  reasonText,
  distanceText,
  durationText,
  alternativeText,
  badgeText,
  badgeCls,
}) => {
  return (
    <article className="bg-light-surface-container-lowest border-2 border-teal-accent rounded-md p-gutter-md shadow-sm">
      <div className="flex items-center justify-between gap-gutter-sm mb-gutter-xs">
        <div className="flex items-center gap-1.5">
          <Star className="w-4 h-4 text-teal-accent fill-teal-accent shrink-0" aria-hidden="true" />
          <span className="font-label text-label-lg text-light-primary">Recommended Space</span>
        </div>
        <span className={`font-label text-label-sm px-2.5 py-0.5 rounded-full border tabular-nums shrink-0 ${badgeCls}`}>
          {badgeText}
        </span>
      </div>

      <div className="flex items-center gap-gutter-md mb-gutter-sm">
        <div className="w-12 h-12 rounded-md bg-teal-soft text-light-primary border border-teal-accent flex items-center justify-center font-mono text-headline-lg tabular-nums shrink-0">
          {spaceId}
        </div>
        <div className="min-w-0">
          <div className="font-headline text-headline-md text-navy truncate">
            {zoneText}
          </div>
          <div className="font-body text-body-sm text-light-on-surface-variant line-clamp-2">
            {reasonText}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-gutter-sm pt-gutter-xs border-t border-light-outline-variant text-light-on-surface-variant">
        <div className="flex items-center gap-1.5">
          <Footprints className="w-4 h-4 text-light-primary shrink-0" aria-hidden="true" />
          <span className="font-body text-body-md tabular-nums">{distanceText}</span>
        </div>
        <div className="flex items-center gap-1.5 justify-end">
          <ShieldCheck className="w-4 h-4 text-light-primary shrink-0" aria-hidden="true" />
          <span className="font-body text-body-md tabular-nums">{durationText}</span>
        </div>
      </div>

      {/* Alternative Recommendation */}
      <div className="mt-gutter-xs pt-gutter-xs border-t border-light-outline-variant flex items-center justify-between">
        <span className="font-body text-body-sm text-light-on-surface-variant">Alternative recommendation:</span>
        <span className="font-mono text-mono-md text-navy tabular-nums truncate max-w-[55%] text-right">
          {alternativeText}
        </span>
      </div>
    </article>
  );
};
