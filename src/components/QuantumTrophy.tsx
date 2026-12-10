import React from 'react';
import { QuantumRankId } from '../utils/quantumRank';

interface TrophyPixelRect {
  x: number;
  y: number;
  w: number;
  h: number;
  fill: string;
  opacity?: number;
  pulse?: boolean;
}

const TROPHY_RECTS: Record<QuantumRankId, TrophyPixelRect[]> = {
  decoherence: [
    { x: 5, y: 5, w: 2, h: 2, fill: '#475569' },
    { x: 11, y: 4, w: 3, h: 2, fill: '#64748B' },
    { x: 17, y: 6, w: 2, h: 2, fill: '#94A3B8' },
    { x: 7, y: 10, w: 2, h: 3, fill: '#64748B' },
    { x: 11, y: 10, w: 2, h: 2, fill: '#334155' },
    { x: 14, y: 11, w: 3, h: 2, fill: '#64748B' },
    { x: 4, y: 15, w: 2, h: 2, fill: '#334155' },
    { x: 10, y: 16, w: 2, h: 2, fill: '#94A3B8' },
    { x: 16, y: 15, w: 2, h: 2, fill: '#475569' },
    { x: 12, y: 19, w: 2, h: 1, fill: '#475569' },
  ],
  macroscopic_citizen: [
    { x: 7, y: 6, w: 10, h: 2, fill: '#BAE6FD' },
    { x: 8, y: 8, w: 8, h: 5, fill: '#38BDF8' },
    { x: 9, y: 13, w: 6, h: 2, fill: '#0284C7' },
    { x: 9, y: 8, w: 2, h: 4, fill: '#E0F2FE' },
    { x: 6, y: 8, w: 2, h: 3, fill: '#0284C7' },
    { x: 16, y: 8, w: 2, h: 3, fill: '#0284C7' },
    { x: 11, y: 15, w: 2, h: 3, fill: '#0369A1' },
    { x: 8, y: 18, w: 8, h: 2, fill: '#38BDF8' },
    { x: 7, y: 20, w: 10, h: 2, fill: '#1E293B' },
  ],
  observer_trapper: [
    { x: 9, y: 2, w: 2, h: 4, fill: '#92400E' },
    { x: 13, y: 2, w: 2, h: 4, fill: '#B45309' },
    { x: 10, y: 5, w: 4, h: 1, fill: '#FDE68A' },
    { x: 7, y: 6, w: 10, h: 12, fill: '#B45309' },
    { x: 5, y: 8, w: 14, h: 8, fill: '#B45309' },
    { x: 7, y: 7, w: 10, h: 10, fill: '#F59E0B' },
    { x: 6, y: 9, w: 12, h: 6, fill: '#F59E0B' },
    { x: 8, y: 8, w: 8, h: 8, fill: '#78350F' },
    { x: 7, y: 11, w: 10, h: 2, fill: '#FEF3C7' },
    { x: 9, y: 10, w: 6, h: 4, fill: '#FEF3C7' },
    { x: 11, y: 10, w: 2, h: 4, fill: '#0F172A' },
    { x: 11, y: 11, w: 1, h: 1, fill: '#FACC15' },
    { x: 4, y: 6, w: 2, h: 2, fill: '#FDE68A', pulse: true },
    { x: 18, y: 16, w: 2, h: 2, fill: '#FDE68A', pulse: true },
  ],
  molecular_thinker: [
    { x: 11, y: 2, w: 2, h: 2, fill: '#ECFDF5' },
    { x: 9, y: 4, w: 6, h: 2, fill: '#6EE7B7' },
    { x: 7, y: 6, w: 10, h: 6, fill: '#10B981' },
    { x: 8, y: 6, w: 3, h: 6, fill: '#34D399' },
    { x: 9, y: 7, w: 1, h: 4, fill: '#ECFDF5' },
    { x: 13, y: 6, w: 4, h: 6, fill: '#059669' },
    { x: 9, y: 12, w: 6, h: 3, fill: '#047857' },
    { x: 11, y: 15, w: 2, h: 2, fill: '#34D399' },
    { x: 7, y: 17, w: 10, h: 2, fill: '#1E293B' },
    { x: 8, y: 17, w: 8, h: 1, fill: '#10B981' },
    { x: 6, y: 19, w: 12, h: 3, fill: '#0F172A' },
    { x: 6, y: 19, w: 12, h: 1, fill: '#475569' },
  ],
  subatomic_explorer: [
    { x: 4, y: 7, w: 2, h: 1, fill: '#DDD6FE' },
    { x: 18, y: 11, w: 2, h: 1, fill: '#DDD6FE' },
    { x: 6, y: 5, w: 12, h: 1, fill: '#C4B5FD', opacity: 0.6 },
    { x: 6, y: 13, w: 12, h: 1, fill: '#C4B5FD', opacity: 0.6 },
    { x: 3, y: 9, w: 2, h: 2, fill: '#38BDF8', pulse: true },
    { x: 19, y: 8, w: 2, h: 2, fill: '#F472B6', pulse: true },
    { x: 9, y: 5, w: 6, h: 9, fill: '#7C3AED' },
    { x: 7, y: 7, w: 10, h: 5, fill: '#7C3AED' },
    { x: 8, y: 6, w: 8, h: 7, fill: '#A78BFA' },
    { x: 9, y: 7, w: 3, h: 3, fill: '#EDE9FE' },
    { x: 11, y: 9, w: 2, h: 2, fill: '#FFFFFF' },
    { x: 10, y: 15, w: 4, h: 1, fill: '#A78BFA', opacity: 0.65 },
    { x: 7, y: 17, w: 10, h: 2, fill: '#4C1D95' },
    { x: 6, y: 19, w: 12, h: 3, fill: '#1E1B4B' },
    { x: 8, y: 19, w: 8, h: 1, fill: '#A78BFA' },
  ],
  quark_architect: [
    { x: 3, y: 4, w: 2, h: 1, fill: '#FACC15', pulse: true },
    { x: 2, y: 5, w: 2, h: 2, fill: '#FACC15' },
    { x: 19, y: 3, w: 2, h: 2, fill: '#FACC15', pulse: true },
    { x: 20, y: 5, w: 2, h: 1, fill: '#F9A8D4' },
    { x: 3, y: 13, w: 2, h: 2, fill: '#38BDF8', pulse: true },
    { x: 19, y: 12, w: 2, h: 2, fill: '#38BDF8', pulse: true },
    { x: 6, y: 3, w: 12, h: 2, fill: '#FCE7F3' },
    { x: 7, y: 5, w: 10, h: 7, fill: '#EC4899' },
    { x: 8, y: 5, w: 3, h: 6, fill: '#F9A8D4' },
    { x: 9, y: 12, w: 6, h: 3, fill: '#BE185D' },
    { x: 4, y: 5, w: 3, h: 2, fill: '#F472B6' },
    { x: 4, y: 7, w: 2, h: 3, fill: '#DB2777' },
    { x: 5, y: 10, w: 3, h: 1, fill: '#F472B6' },
    { x: 17, y: 5, w: 3, h: 2, fill: '#F472B6' },
    { x: 18, y: 7, w: 2, h: 3, fill: '#DB2777' },
    { x: 16, y: 10, w: 3, h: 1, fill: '#F472B6' },
    { x: 11, y: 15, w: 2, h: 3, fill: '#F472B6' },
    { x: 7, y: 18, w: 10, h: 2, fill: '#EC4899' },
    { x: 6, y: 20, w: 12, h: 2, fill: '#831843' },
  ],
  singularity: [
    { x: 5, y: 3, w: 2, h: 4, fill: '#FACC15' },
    { x: 11, y: 2, w: 2, h: 4, fill: '#FEF08A' },
    { x: 17, y: 3, w: 2, h: 4, fill: '#FACC15' },
    { x: 5, y: 3, w: 1, h: 1, fill: '#FFFFFF' },
    { x: 11, y: 2, w: 1, h: 1, fill: '#FFFFFF' },
    { x: 17, y: 3, w: 1, h: 1, fill: '#FFFFFF' },
    { x: 5, y: 7, w: 14, h: 9, fill: '#CA8A04' },
    { x: 6, y: 6, w: 12, h: 9, fill: '#FACC15' },
    { x: 4, y: 9, w: 16, h: 5, fill: '#FACC15' },
    { x: 8, y: 7, w: 8, h: 7, fill: '#A855F7' },
    { x: 9, y: 8, w: 6, h: 5, fill: '#C084FC' },
    { x: 10, y: 9, w: 4, h: 3, fill: '#050814' },
    { x: 11, y: 10, w: 2, h: 1, fill: '#1E1B4B' },
    { x: 8, y: 10, w: 1, h: 1, fill: '#FEF08A' },
    { x: 15, y: 10, w: 1, h: 1, fill: '#FEF08A' },
    { x: 7, y: 16, w: 10, h: 2, fill: '#EAB308' },
    { x: 9, y: 18, w: 6, h: 2, fill: '#C084FC' },
    { x: 6, y: 20, w: 12, h: 2, fill: '#78350F' },
    { x: 7, y: 20, w: 10, h: 1, fill: '#FACC15' },
  ],
};

/**
 * Generates standalone crisp-pixel SVG markup for Canvas Share Card rasterization.
 */
export function getQuantumTrophySvgMarkup(rankId: QuantumRankId, pixelSize = 216): string {
  const rects = TROPHY_RECTS[rankId]
    .map((r) => {
      const opacityAttr = r.opacity !== undefined ? ` fill-opacity="${r.opacity}"` : '';
      return `<rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" fill="${r.fill}"${opacityAttr}/>`;
    })
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${pixelSize}" height="${pixelSize}" viewBox="0 0 24 24" shape-rendering="crispEdges">${rects}</svg>`;
}

interface QuantumTrophyProps {
  rankId: QuantumRankId;
  className?: string;
}

/**
 * 96x96 crispEdges pixel-art trophies representing each of the 7 Quantum Ranks.
 */
export const QuantumTrophy: React.FC<QuantumTrophyProps> = ({
  rankId,
  className = 'w-24 h-24',
}) => {
  const rects = TROPHY_RECTS[rankId];
  const floatClass = rankId === 'decoherence' ? '' : 'animate-pixel-float';

  const svgElement = (
    <svg
      viewBox="0 0 24 24"
      shapeRendering="crispEdges"
      className={`${className} relative z-10 ${floatClass}`}
      aria-hidden="true"
    >
      {rects.map((r, idx) => (
        <rect
          key={idx}
          x={r.x}
          y={r.y}
          width={r.w}
          height={r.h}
          fill={r.fill}
          fillOpacity={r.opacity}
          className={r.pulse ? 'animate-pulse' : undefined}
        />
      ))}
    </svg>
  );

  if (rankId === 'singularity') {
    return (
      <div className="relative inline-flex items-center justify-center p-3">
        {/* Aura Glow */}
        <div
          aria-hidden="true"
          className="absolute inset-0 rounded-full bg-gradient-to-tr from-purple-600/35 via-amber-400/30 to-fuchsia-500/35 blur-xl pointer-events-none"
        />
        {/* Rotating Dual Orbital Rings */}
        <div
          aria-hidden="true"
          className="absolute inset-0 border border-dashed border-[#FACC15]/55 rounded-full animate-spin-slow pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute inset-2 border border-dotted border-[#C084FC]/65 rounded-full animate-spin-reverse-slow pointer-events-none"
        />
        {/* Rising Golden Pixel Star Particles */}
        <span
          aria-hidden="true"
          className="absolute left-2 bottom-3 w-1.5 h-1.5 bg-[#FACC15] animate-pixel-rise pointer-events-none"
        />
        <span
          aria-hidden="true"
          className="absolute right-3 bottom-2 w-1.5 h-1.5 bg-[#FEF08A] animate-pixel-rise-delayed pointer-events-none"
        />
        <span
          aria-hidden="true"
          className="absolute left-1/2 -translate-x-8 bottom-1 w-1 h-1 bg-[#C084FC] animate-pixel-rise-delayed pointer-events-none"
        />
        {svgElement}
      </div>
    );
  }

  return (
    <div className="relative inline-flex items-center justify-center p-2">
      {rankId !== 'decoherence' && (
        <div
          aria-hidden="true"
          className="absolute inset-1 rounded-full blur-lg opacity-30 pointer-events-none"
          style={{
            backgroundColor:
              rankId === 'quark_architect'
                ? '#F472B6'
                : rankId === 'subatomic_explorer'
                ? '#A78BFA'
                : rankId === 'molecular_thinker'
                ? '#10B981'
                : rankId === 'observer_trapper'
                ? '#F59E0B'
                : '#38BDF8',
          }}
        />
      )}
      {svgElement}
    </div>
  );
};
