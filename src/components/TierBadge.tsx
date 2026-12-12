import React from 'react';
import { Language, RarityTier } from '../types/game';
import { TIER_META } from '../data/prompts';
import { formatOrdersDelta } from '../utils/quantumScale';

interface TierIconProps {
  tier: RarityTier;
  className?: string;
}

/**
 * 16x16 crispEdges pixel-art SVG icons for each Quantum Rarity Tier.
 */
export const TierIcon: React.FC<TierIconProps> = ({ tier, className = 'w-5 h-5' }) => {
  switch (tier) {
    case 'krillion':
      // Pixel Planck Singularity Star + Orbit Corners
      return (
        <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
          <rect x="7" y="1" width="2" height="14" fill="currentColor" />
          <rect x="1" y="7" width="14" height="2" fill="currentColor" />
          <rect x="5" y="5" width="6" height="6" fill="currentColor" fillOpacity="0.45" />
          <rect x="6" y="6" width="4" height="4" fill="currentColor" />
          <rect x="3" y="3" width="2" height="2" fill="currentColor" />
          <rect x="11" y="3" width="2" height="2" fill="currentColor" />
          <rect x="3" y="11" width="2" height="2" fill="currentColor" />
          <rect x="11" y="11" width="2" height="2" fill="currentColor" />
        </svg>
      );
    case 'deep_cut':
      // Pixel Quark-Gluon Triangle
      return (
        <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
          <rect x="6" y="2" width="4" height="3" fill="currentColor" />
          <rect x="2" y="11" width="4" height="3" fill="currentColor" />
          <rect x="10" y="11" width="4" height="3" fill="currentColor" />
          <rect x="5" y="5" width="2" height="3" fill="currentColor" fillOpacity="0.65" />
          <rect x="9" y="5" width="2" height="3" fill="currentColor" fillOpacity="0.65" />
          <rect x="3" y="8" width="2" height="3" fill="currentColor" fillOpacity="0.65" />
          <rect x="11" y="8" width="2" height="3" fill="currentColor" fillOpacity="0.65" />
          <rect x="6" y="12" width="4" height="1" fill="currentColor" fillOpacity="0.7" />
        </svg>
      );
    case 'rare':
      // Pixel Atom Orbitals
      return (
        <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
          <rect x="6" y="6" width="4" height="4" fill="currentColor" />
          <rect x="3" y="2" width="3" height="2" fill="currentColor" fillOpacity="0.75" />
          <rect x="10" y="2" width="3" height="2" fill="currentColor" fillOpacity="0.75" />
          <rect x="1" y="4" width="2" height="3" fill="currentColor" fillOpacity="0.75" />
          <rect x="13" y="4" width="2" height="3" fill="currentColor" fillOpacity="0.75" />
          <rect x="1" y="9" width="2" height="3" fill="currentColor" fillOpacity="0.75" />
          <rect x="13" y="9" width="2" height="3" fill="currentColor" fillOpacity="0.75" />
          <rect x="3" y="12" width="3" height="2" fill="currentColor" fillOpacity="0.75" />
          <rect x="10" y="12" width="3" height="2" fill="currentColor" fillOpacity="0.75" />
        </svg>
      );
    case 'schooler':
      // Pixel Molecule Bonds
      return (
        <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
          <rect x="6" y="2" width="4" height="4" fill="currentColor" />
          <rect x="2" y="10" width="4" height="4" fill="currentColor" />
          <rect x="10" y="10" width="4" height="4" fill="currentColor" />
          <rect x="5" y="6" width="2" height="4" fill="currentColor" fillOpacity="0.6" />
          <rect x="9" y="6" width="2" height="4" fill="currentColor" fillOpacity="0.6" />
          <rect x="6" y="11" width="4" height="2" fill="currentColor" fillOpacity="0.6" />
        </svg>
      );
    case 'too_clever':
      // Pixel Observer Eye
      return (
        <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
          <rect x="4" y="3" width="8" height="2" fill="currentColor" />
          <rect x="2" y="5" width="2" height="2" fill="currentColor" />
          <rect x="12" y="5" width="2" height="2" fill="currentColor" />
          <rect x="1" y="7" width="2" height="2" fill="currentColor" />
          <rect x="13" y="7" width="2" height="2" fill="currentColor" />
          <rect x="2" y="9" width="2" height="2" fill="currentColor" />
          <rect x="12" y="9" width="2" height="2" fill="currentColor" />
          <rect x="4" y="11" width="8" height="2" fill="currentColor" />
          <rect x="6" y="6" width="4" height="4" fill="currentColor" />
        </svg>
      );
    case 'plankton':
      // Pixel Macroscopic Cube
      return (
        <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
          <rect x="3" y="3" width="10" height="10" fill="currentColor" fillOpacity="0.3" />
          <rect x="3" y="3" width="10" height="2" fill="currentColor" />
          <rect x="3" y="11" width="10" height="2" fill="currentColor" />
          <rect x="3" y="3" width="2" height="10" fill="currentColor" />
          <rect x="11" y="3" width="2" height="10" fill="currentColor" />
          <rect x="7" y="7" width="2" height="2" fill="currentColor" />
        </svg>
      );
    default:
      // Pixel Decoherence Broken Wave + X
      return (
        <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
          <rect x="1" y="8" width="2" height="2" fill="currentColor" />
          <rect x="3" y="6" width="2" height="2" fill="currentColor" />
          <rect x="5" y="8" width="2" height="2" fill="currentColor" />
          <rect x="9" y="4" width="2" height="2" fill="currentColor" />
          <rect x="13" y="4" width="2" height="2" fill="currentColor" />
          <rect x="11" y="6" width="2" height="2" fill="currentColor" />
          <rect x="9" y="8" width="2" height="2" fill="currentColor" />
          <rect x="13" y="8" width="2" height="2" fill="currentColor" />
        </svg>
      );
  }
};

interface TierBadgeProps {
  tier: RarityTier;
  language: Language;
  showPoints?: boolean;
}

export const TierBadge: React.FC<TierBadgeProps> = ({ tier, language, showPoints = true }) => {
  const meta = TIER_META[tier];
  const label =
    language === 'th'
      ? `${meta.labelEn} (${meta.labelTh})`
      : language === 'zh'
      ? `${meta.labelEn} (${meta.labelZh})`
      : meta.labelEn;

  return (
    <span
      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-none border-2 text-xs font-semibold whitespace-nowrap ${meta.bgClass} ${meta.borderClass} ${meta.textClass}`}
    >
      <TierIcon tier={tier} className="w-4 h-4 shrink-0" />
      <span className="font-pixel tracking-wide">{label}</span>
      {showPoints && (
        <span className="font-mono-num opacity-95">
          +{meta.points}pts · {formatOrdersDelta(meta.ordersShrunk, language)}
        </span>
      )}
    </span>
  );
};
