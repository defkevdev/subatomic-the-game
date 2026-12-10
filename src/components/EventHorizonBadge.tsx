import React from 'react';
import { EventHorizonRankTier } from '../types/game';
import { EVENT_HORIZON_TIERS, getEventHorizonRankSnapshot } from '../utils/eventHorizonRank';

interface EventHorizonBadgeProps {
  rankStep: number;
  rp?: number;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  showText?: boolean;
  className?: string;
}

export const EventHorizonRankIcon: React.FC<{
  tierId: EventHorizonRankTier;
  isPrestige?: boolean;
  className?: string;
}> = ({ tierId, isPrestige = false, className = 'w-5 h-5' }) => {
  const tierMeta = EVENT_HORIZON_TIERS.find((t) => t.id === tierId) ?? EVENT_HORIZON_TIERS[0];
  const c1 = tierMeta.color;
  const c2 = tierMeta.secondaryColor;

  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {tierId === 'quark' && (
        <>
          <rect x="4" y="4" width="16" height="16" fill="#0B172B" stroke={c1} strokeWidth="2" />
          <rect x="10" y="7" width="4" height="4" fill={c1} />
          <rect x="7" y="13" width="4" height="4" fill={c2} />
          <rect x="13" y="13" width="4" height="4" fill="#E0F2FE" />
        </>
      )}
      {tierId === 'lepton' && (
        <>
          <polygon points="12,2 21,12 12,22 3,12" fill="#0B172B" stroke={c1} strokeWidth="2" />
          <rect x="10" y="10" width="4" height="4" fill="#A7F3D0" />
          <rect x="11" y="5" width="2" height="2" fill={c1} />
          <rect x="11" y="17" width="2" height="2" fill={c1} />
        </>
      )}
      {tierId === 'hadron' && (
        <>
          <polygon
            points="12,2 20,7 20,17 12,22 4,17 4,7"
            fill="#0B172B"
            stroke={c1}
            strokeWidth="2"
          />
          <rect x="8" y="8" width="3" height="3" fill={c1} />
          <rect x="13" y="8" width="3" height="3" fill="#DDD6FE" />
          <rect x="10" y="13" width="4" height="3" fill={c2} />
        </>
      )}
      {tierId === 'boson' && (
        <>
          <polygon
            points="12,2 15,8 22,9 17,14 18,21 12,18 6,21 7,14 2,9 9,8"
            fill="#0B172B"
            stroke={c1}
            strokeWidth="1.8"
          />
          <rect x="10" y="10" width="4" height="4" fill="#FCE7F3" />
        </>
      )}
      {tierId === 'neutron_star' && (
        <>
          <rect x="10" y="2" width="4" height="20" fill={c2} fillOpacity="0.45" />
          <rect x="2" y="10" width="20" height="4" fill={c1} fillOpacity="0.45" />
          <polygon points="12,4 20,12 12,20 4,12" fill="#1C0D04" stroke={c1} strokeWidth="2" />
          <rect x="9" y="9" width="6" height="6" fill="#FFEDD5" />
        </>
      )}
      {tierId === 'singularity' && (
        <>
          <rect x="2" y="10" width="20" height="4" fill={c2} fillOpacity="0.55" />
          <circle cx="12" cy="12" r="8" fill="#050814" stroke={c1} strokeWidth="2" />
          <circle cx="12" cy="12" r="4" fill="#000000" stroke="#FEF08A" strokeWidth="1.5" />
          {isPrestige && (
            <polygon
              points="12,1 13.5,4.5 17,4.5 14.2,6.8 15.2,10.2 12,8.1 8.8,10.2 9.8,6.8 7,4.5 10.5,4.5"
              fill="#FACC15"
            />
          )}
        </>
      )}
    </svg>
  );
};

export const EventHorizonBadge: React.FC<EventHorizonBadgeProps> = ({
  rankStep,
  rp = 0,
  size = 'sm',
  showText = true,
  className = '',
}) => {
  const snap = getEventHorizonRankSnapshot(rankStep, rp);

  const iconSize =
    size === 'xs'
      ? 'w-4 h-4'
      : size === 'sm'
      ? 'w-5 h-5'
      : size === 'md'
      ? 'w-6 h-6'
      : 'w-9 h-9';

  const textSize =
    size === 'xs'
      ? 'text-[10px]'
      : size === 'sm'
      ? 'text-[11px]'
      : size === 'md'
      ? 'text-xs'
      : 'text-sm';

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-pixel font-bold whitespace-nowrap shrink-0 ${className}`}
      style={{ color: snap.tierMeta.color }}
    >
      <EventHorizonRankIcon
        tierId={snap.tierId}
        isPrestige={snap.isPrestige}
        className={iconSize}
      />
      {showText && (
        <span className={textSize}>
          {snap.isPrestige ? (
            <span className="bg-gradient-to-r from-[#FACC15] via-[#FEF08A] to-[#C084FC] bg-clip-text text-transparent">
              {snap.displayLabel}
            </span>
          ) : (
            snap.displayLabel
          )}
        </span>
      )}
    </span>
  );
};
