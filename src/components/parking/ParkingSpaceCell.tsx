import React from 'react';
import { Star, CheckCircle2, Car, HelpCircle, Clock, WifiOff } from 'lucide-react';
import { ParkingSpace, ParkingStatus } from '../../types';

interface ParkingSpaceCellProps {
  space: ParkingSpace;
  isRecommended: boolean;
  statusOverride?: ParkingStatus;
}

export const ParkingSpaceCell: React.FC<ParkingSpaceCellProps> = ({
  space,
  isRecommended,
  statusOverride,
}) => {
  const effectiveStatus = statusOverride || space.status;

  const styleMap: Record<ParkingStatus, { cls: string; icon: React.ReactNode }> = {
    available: {
      cls: 'bg-available-bg text-available border-available-border',
      icon: <CheckCircle2 className="w-4 h-4" aria-hidden="true" />,
    },
    occupied: {
      cls: 'bg-occupied-bg text-occupied border-occupied-border',
      icon: <Car className="w-4 h-4" aria-hidden="true" />,
    },
    uncertain: {
      cls: 'bg-uncertain-bg text-uncertain border-uncertain-border',
      icon: <HelpCircle className="w-4 h-4" aria-hidden="true" />,
    },
    stale: {
      cls: 'bg-stale-bg text-stale border-stale-border',
      icon: <Clock className="w-4 h-4" aria-hidden="true" />,
    },
    offline: {
      cls: 'bg-offline-bg text-offline border-offline-border',
      icon: <WifiOff className="w-4 h-4" aria-hidden="true" />,
    },
  };

  const st = styleMap[effectiveStatus] || styleMap.occupied;
  const ringCls = isRecommended ? 'ring-2 ring-teal-accent border-teal-accent shadow-sm' : '';

  return (
    <div
      className={`rounded border py-2 px-1 flex flex-col items-center justify-center gap-1 transition-all duration-state-change ${st.cls} ${ringCls}`}
      title={`${space.id}: ${effectiveStatus}${isRecommended ? ' (Recommended)' : ''}`}
    >
      {isRecommended ? (
        <Star className="w-4 h-4 text-teal-accent fill-teal-accent" aria-hidden="true" />
      ) : (
        st.icon
      )}
      <span className="font-mono text-mono-md leading-none tabular-nums">{space.id}</span>
    </div>
  );
};
