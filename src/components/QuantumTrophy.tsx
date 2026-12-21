import React from 'react';
import { TrophyId } from '../types/game';

interface TrophyPixelRect {
  x: number;
  y: number;
  w: number;
  h: number;
  fill: string;
  opacity?: number;
  pulse?: boolean;
}

const TROPHY_RECTS: Record<TrophyId, TrophyPixelRect[]> = {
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

  // 8. EVENT HORIZON SOVEREIGN (Black-hole accretion crown & polar beams)
  event_horizon_sovereign: [
    { x: 11, y: 1, w: 2, h: 4, fill: '#FEF08A', pulse: true },
    { x: 10, y: 5, w: 4, h: 2, fill: '#FACC15' },
    { x: 3, y: 10, w: 18, h: 2, fill: '#C084FC' },
    { x: 5, y: 9, w: 14, h: 4, fill: '#F59E0B' },
    { x: 7, y: 7, w: 10, h: 8, fill: '#7E22CE' },
    { x: 8, y: 8, w: 8, h: 6, fill: '#050814' },
    { x: 9, y: 9, w: 6, h: 4, fill: '#020617' },
    { x: 2, y: 11, w: 4, h: 1, fill: '#FEF08A' },
    { x: 18, y: 11, w: 4, h: 1, fill: '#FEF08A' },
    { x: 10, y: 15, w: 4, h: 3, fill: '#FACC15' },
    { x: 7, y: 18, w: 10, h: 2, fill: '#A855F7' },
    { x: 5, y: 20, w: 14, h: 2, fill: '#4C1D95' },
    { x: 6, y: 20, w: 12, h: 1, fill: '#FACC15' },
  ],

  // 9. ETERNAL SINGULARITY STAR (Golden prestige star crest over cosmic chalice)
  eternal_singularity_star: [
    { x: 11, y: 1, w: 2, h: 6, fill: '#FFFFFF', pulse: true },
    { x: 8, y: 3, w: 8, h: 2, fill: '#FEF08A', pulse: true },
    { x: 10, y: 2, w: 4, h: 4, fill: '#FACC15' },
    { x: 4, y: 4, w: 2, h: 2, fill: '#38BDF8', pulse: true },
    { x: 18, y: 4, w: 2, h: 2, fill: '#F472B6', pulse: true },
    { x: 7, y: 8, w: 10, h: 2, fill: '#FDE047' },
    { x: 8, y: 10, w: 8, h: 5, fill: '#CA8A04' },
    { x: 9, y: 10, w: 6, h: 4, fill: '#7C3AED' },
    { x: 11, y: 11, w: 2, h: 2, fill: '#FFFFFF' },
    { x: 6, y: 9, w: 2, h: 4, fill: '#FACC15' },
    { x: 16, y: 9, w: 2, h: 4, fill: '#FACC15' },
    { x: 10, y: 15, w: 4, h: 3, fill: '#FACC15' },
    { x: 7, y: 18, w: 10, h: 2, fill: '#EAB308' },
    { x: 5, y: 20, w: 14, h: 2, fill: '#312E81' },
    { x: 7, y: 20, w: 10, h: 1, fill: '#FEF08A' },
  ],

  // 10. SPEED OF LIGHT (Winged tachyon lightning bolt trophy)
  speed_of_light: [
    { x: 3, y: 5, w: 4, h: 2, fill: '#38BDF8' },
    { x: 4, y: 7, w: 4, h: 2, fill: '#22D3EE' },
    { x: 5, y: 9, w: 3, h: 2, fill: '#0284C7' },
    { x: 17, y: 5, w: 4, h: 2, fill: '#38BDF8' },
    { x: 16, y: 7, w: 4, h: 2, fill: '#22D3EE' },
    { x: 16, y: 9, w: 3, h: 2, fill: '#0284C7' },
    { x: 11, y: 2, w: 4, h: 3, fill: '#FFFFFF', pulse: true },
    { x: 10, y: 5, w: 4, h: 3, fill: '#BAE6FD' },
    { x: 9, y: 8, w: 6, h: 2, fill: '#22D3EE' },
    { x: 11, y: 10, w: 4, h: 3, fill: '#38BDF8' },
    { x: 10, y: 13, w: 3, h: 3, fill: '#0EA5E9' },
    { x: 9, y: 16, w: 6, h: 2, fill: '#BAE6FD' },
    { x: 7, y: 18, w: 10, h: 2, fill: '#0284C7' },
    { x: 6, y: 20, w: 12, h: 2, fill: '#082F49' },
    { x: 8, y: 20, w: 8, h: 1, fill: '#22D3EE' },
  ],

  // 11. QUANTUM IMMORTAL (Indestructible emerald crystal shield chalice)
  quantum_immortal: [
    { x: 6, y: 3, w: 12, h: 2, fill: '#A7F3D0' },
    { x: 5, y: 5, w: 14, h: 7, fill: '#10B981' },
    { x: 7, y: 6, w: 10, h: 5, fill: '#065F46' },
    { x: 11, y: 6, w: 2, h: 5, fill: '#ECFDF5' },
    { x: 9, y: 8, w: 6, h: 1, fill: '#ECFDF5' },
    { x: 7, y: 12, w: 10, h: 3, fill: '#059669' },
    { x: 9, y: 15, w: 6, h: 2, fill: '#34D399' },
    { x: 3, y: 6, w: 2, h: 2, fill: '#6EE7B7', pulse: true },
    { x: 19, y: 6, w: 2, h: 2, fill: '#6EE7B7', pulse: true },
    { x: 8, y: 17, w: 8, h: 2, fill: '#10B981' },
    { x: 6, y: 19, w: 12, h: 3, fill: '#064E3B' },
    { x: 7, y: 19, w: 10, h: 1, fill: '#A7F3D0' },
  ],

  // 12. OMNISCIENT ARCHIVIST (Radiant holographic archive codex on golden pedestal)
  omniscient_archivist: [
    { x: 11, y: 2, w: 2, h: 2, fill: '#FACC15', pulse: true },
    { x: 7, y: 4, w: 2, h: 2, fill: '#F472B6', pulse: true },
    { x: 15, y: 4, w: 2, h: 2, fill: '#38BDF8', pulse: true },
    { x: 4, y: 7, w: 7, h: 8, fill: '#BE185D' },
    { x: 13, y: 7, w: 7, h: 8, fill: '#9D174D' },
    { x: 5, y: 8, w: 5, h: 6, fill: '#FCE7F3' },
    { x: 14, y: 8, w: 5, h: 6, fill: '#FBCFE8' },
    { x: 11, y: 7, w: 2, h: 9, fill: '#FACC15' },
    { x: 6, y: 10, w: 3, h: 1, fill: '#EC4899' },
    { x: 15, y: 10, w: 3, h: 1, fill: '#EC4899' },
    { x: 6, y: 12, w: 3, h: 1, fill: '#A855F7' },
    { x: 15, y: 12, w: 3, h: 1, fill: '#A855F7' },
    { x: 9, y: 16, w: 6, h: 2, fill: '#FACC15' },
    { x: 7, y: 18, w: 10, h: 2, fill: '#B45309' },
    { x: 6, y: 20, w: 12, h: 2, fill: '#500724' },
    { x: 8, y: 20, w: 8, h: 1, fill: '#FACC15' },
  ],

  // 13. GRAND POLYGLOT (Tri-spectral obelisk crystal: Cyan / Emerald / Violet)
  grand_polyglot: [
    { x: 11, y: 2, w: 2, h: 3, fill: '#FFFFFF' },
    { x: 9, y: 5, w: 6, h: 3, fill: '#C084FC' },
    { x: 7, y: 8, w: 3, h: 7, fill: '#38BDF8' },
    { x: 10, y: 8, w: 4, h: 7, fill: '#10B981' },
    { x: 14, y: 8, w: 3, h: 7, fill: '#F472B6' },
    { x: 11, y: 9, w: 2, h: 5, fill: '#FFFFFF', opacity: 0.75 },
    { x: 4, y: 9, w: 2, h: 2, fill: '#38BDF8', pulse: true },
    { x: 18, y: 9, w: 2, h: 2, fill: '#F472B6', pulse: true },
    { x: 8, y: 15, w: 8, h: 2, fill: '#A855F7' },
    { x: 10, y: 17, w: 4, h: 2, fill: '#E2E8F0' },
    { x: 6, y: 19, w: 12, h: 3, fill: '#1E1B4B' },
    { x: 7, y: 19, w: 10, h: 1, fill: '#38BDF8' },
  ],

  // 14. UNBROKEN ANOMALY (Flawless crimson-gold diamond singularity containment)
  unbroken_anomaly: [
    { x: 10, y: 2, w: 4, h: 2, fill: '#FECDD3' },
    { x: 8, y: 4, w: 8, h: 2, fill: '#FB7185' },
    { x: 6, y: 6, w: 12, h: 6, fill: '#E11D48' },
    { x: 8, y: 7, w: 8, h: 4, fill: '#0F172A' },
    { x: 10, y: 8, w: 4, h: 2, fill: '#FACC15', pulse: true },
    { x: 11, y: 8, w: 2, h: 2, fill: '#FFFFFF' },
    { x: 8, y: 12, w: 8, h: 2, fill: '#BE123C' },
    { x: 10, y: 14, w: 4, h: 3, fill: '#FACC15' },
    { x: 3, y: 8, w: 2, h: 2, fill: '#FACC15', pulse: true },
    { x: 19, y: 8, w: 2, h: 2, fill: '#FACC15', pulse: true },
    { x: 8, y: 17, w: 8, h: 2, fill: '#FB7185' },
    { x: 6, y: 19, w: 12, h: 3, fill: '#4C0519' },
    { x: 7, y: 19, w: 10, h: 1, fill: '#FACC15' },
  ],

  // 15. DATA SCRIBE (RANK: Plain slate-silver tablet chalice, no glow)
  trophy_data_scribe: [
    { x: 7, y: 4, w: 10, h: 10, fill: '#475569' },
    { x: 8, y: 5, w: 8, h: 8, fill: '#1E293B' },
    { x: 9, y: 7, w: 6, h: 1, fill: '#CBD5E1' },
    { x: 9, y: 9, w: 4, h: 1, fill: '#94A3B8' },
    { x: 9, y: 11, w: 5, h: 1, fill: '#CBD5E1' },
    { x: 7, y: 4, w: 10, h: 1, fill: '#CBD5E1' },
    { x: 10, y: 14, w: 4, h: 3, fill: '#64748B' },
    { x: 8, y: 17, w: 8, h: 2, fill: '#475569' },
    { x: 6, y: 19, w: 12, h: 2, fill: '#334155' },
    { x: 7, y: 19, w: 10, h: 1, fill: '#94A3B8' },
  ],

  // 16. TACHYON PULSE (RANK: Subtle clear cyan speed chevron cup)
  trophy_tachyon_pulse: [
    { x: 5, y: 6, w: 2, h: 3, fill: '#38BDF8', opacity: 0.7 },
    { x: 17, y: 6, w: 2, h: 3, fill: '#38BDF8', opacity: 0.7 },
    { x: 8, y: 5, w: 8, h: 2, fill: '#BAE6FD' },
    { x: 7, y: 7, w: 10, h: 4, fill: '#0EA5E9' },
    { x: 10, y: 6, w: 4, h: 6, fill: '#E0F2FE' },
    { x: 9, y: 11, w: 6, h: 3, fill: '#0369A1' },
    { x: 11, y: 14, w: 2, h: 3, fill: '#7DD3FC' },
    { x: 8, y: 17, w: 8, h: 2, fill: '#0C4A6E' },
    { x: 6, y: 19, w: 12, h: 2, fill: '#0F172A' },
    { x: 7, y: 19, w: 10, h: 1, fill: '#7DD3FC' },
  ],

  // 17. POLYGLOT PRISM (RANK: Soft emerald-sky tri-faceted prism)
  trophy_polyglot_prism: [
    { x: 11, y: 3, w: 2, h: 2, fill: '#E2E8F0' },
    { x: 9, y: 5, w: 6, h: 3, fill: '#5EEAD4' },
    { x: 7, y: 8, w: 3, h: 5, fill: '#6EE7B7' },
    { x: 10, y: 8, w: 4, h: 6, fill: '#7DD3FC' },
    { x: 14, y: 8, w: 3, h: 5, fill: '#2DD4BF' },
    { x: 11, y: 7, w: 2, h: 5, fill: '#F0FDFA', opacity: 0.7 },
    { x: 9, y: 13, w: 6, h: 3, fill: '#0F766E' },
    { x: 11, y: 16, w: 2, h: 2, fill: '#5EEAD4' },
    { x: 7, y: 18, w: 10, h: 2, fill: '#115E59' },
    { x: 6, y: 20, w: 12, h: 2, fill: '#0F172A' },
    { x: 8, y: 20, w: 8, h: 1, fill: '#6EE7B7' },
  ],

  // 18. FOAM SURVIVOR (RANK: Soft neon magenta/pink Quantum Foam dome chalice)
  trophy_foam_survivor: [
    { x: 5, y: 5, w: 2, h: 2, fill: '#F5D0FE', opacity: 0.7 },
    { x: 17, y: 4, w: 2, h: 2, fill: '#F472B6', opacity: 0.7 },
    { x: 8, y: 5, w: 8, h: 2, fill: '#F5D0FE' },
    { x: 6, y: 7, w: 12, h: 6, fill: '#A21CAF' },
    { x: 7, y: 8, w: 10, h: 4, fill: '#E879F9' },
    { x: 9, y: 9, w: 3, h: 2, fill: '#FCE7F3' },
    { x: 14, y: 10, w: 2, h: 2, fill: '#F0ABFC' },
    { x: 9, y: 13, w: 6, h: 2, fill: '#86198F' },
    { x: 11, y: 15, w: 2, h: 3, fill: '#F0ABFC' },
    { x: 8, y: 18, w: 8, h: 2, fill: '#4A044E' },
    { x: 6, y: 20, w: 12, h: 2, fill: '#1E1B4B' },
    { x: 7, y: 20, w: 10, h: 1, fill: '#F472B6' },
  ],

  // 19. HORIZON SCOUT (RANK: Subtle amber ringed beacon cup)
  trophy_horizon_scout: [
    { x: 10, y: 4, w: 4, h: 2, fill: '#FEF3C7' },
    { x: 8, y: 6, w: 8, h: 6, fill: '#D97706' },
    { x: 9, y: 7, w: 6, h: 4, fill: '#1E1B24' },
    { x: 11, y: 8, w: 2, h: 2, fill: '#FDE68A' },
    { x: 4, y: 9, w: 16, h: 1, fill: '#F59E0B', opacity: 0.75 },
    { x: 9, y: 12, w: 6, h: 3, fill: '#92400E' },
    { x: 11, y: 15, w: 2, h: 2, fill: '#F59E0B' },
    { x: 8, y: 17, w: 8, h: 2, fill: '#451A03' },
    { x: 6, y: 19, w: 12, h: 2, fill: '#1C1917' },
    { x: 7, y: 19, w: 10, h: 1, fill: '#FDE68A' },
  ],

  // 20. ABYSSAL CORE (APEX: Deep indigo glowing orb vessel)
  trophy_abyssal_core: [
    { x: 5, y: 6, w: 2, h: 7, fill: '#4F46E5' },
    { x: 17, y: 6, w: 2, h: 7, fill: '#4F46E5' },
    { x: 9, y: 5, w: 6, h: 8, fill: '#312E81' },
    { x: 8, y: 6, w: 8, h: 6, fill: '#6366F1' },
    { x: 9, y: 7, w: 6, h: 4, fill: '#1E1B4B' },
    { x: 10, y: 8, w: 4, h: 2, fill: '#A5B4FC' },
    { x: 11, y: 8, w: 2, h: 1, fill: '#E0E7FF' },
    { x: 7, y: 13, w: 10, h: 2, fill: '#3730A3' },
    { x: 10, y: 15, w: 4, h: 2, fill: '#818CF8' },
    { x: 8, y: 17, w: 8, h: 2, fill: '#1E1B4B' },
    { x: 6, y: 19, w: 12, h: 2, fill: '#0F172A' },
    { x: 7, y: 19, w: 10, h: 1, fill: '#A5B4FC' },
  ],

  // 21. RELATIVISTIC ARC (APEX: Cool sky-violet curved twin-arc chalice)
  trophy_relativistic_arc: [
    { x: 4, y: 4, w: 3, h: 2, fill: '#7DD3FC' },
    { x: 17, y: 4, w: 3, h: 2, fill: '#A78BFA' },
    { x: 5, y: 6, w: 2, h: 5, fill: '#38BDF8' },
    { x: 17, y: 6, w: 2, h: 5, fill: '#8B5CF6' },
    { x: 9, y: 4, w: 6, h: 3, fill: '#BAE6FD' },
    { x: 8, y: 7, w: 8, h: 5, fill: '#2563EB' },
    { x: 10, y: 8, w: 4, h: 3, fill: '#DDD6FE' },
    { x: 7, y: 11, w: 10, h: 2, fill: '#6366F1' },
    { x: 10, y: 13, w: 4, h: 4, fill: '#93C5FD' },
    { x: 7, y: 17, w: 10, h: 2, fill: '#1E3A8A' },
    { x: 6, y: 19, w: 12, h: 2, fill: '#0F172A' },
    { x: 7, y: 19, w: 10, h: 1, fill: '#A78BFA' },
  ],

  // 22. HORIZON BREAKER (APEX: Muted cosmic orange-coral cracked ring lance)
  trophy_horizon_breaker: [
    { x: 11, y: 2, w: 2, h: 5, fill: '#FED7AA' },
    { x: 6, y: 6, w: 4, h: 2, fill: '#FB923C' },
    { x: 14, y: 6, w: 4, h: 2, fill: '#FB7185' },
    { x: 5, y: 8, w: 14, h: 2, fill: '#9A3412' },
    { x: 8, y: 7, w: 8, h: 5, fill: '#1C1014' },
    { x: 10, y: 8, w: 4, h: 3, fill: '#F97316' },
    { x: 11, y: 9, w: 2, h: 1, fill: '#FFF7ED' },
    { x: 8, y: 12, w: 8, h: 2, fill: '#BE123C' },
    { x: 10, y: 14, w: 4, h: 3, fill: '#FDBA74' },
    { x: 7, y: 17, w: 10, h: 2, fill: '#7C2D12' },
    { x: 6, y: 19, w: 12, h: 2, fill: '#1C1014' },
    { x: 7, y: 19, w: 10, h: 1, fill: '#FB7185' },
  ],

  // 23. ATOMIC CODEX (APEX: Indigo-emerald-silver atomic orbital codex)
  trophy_atomic_codex: [
    { x: 11, y: 2, w: 2, h: 2, fill: '#6EE7B7' },
    { x: 5, y: 5, w: 14, h: 10, fill: '#334155' },
    { x: 6, y: 6, w: 5, h: 8, fill: '#1E293B' },
    { x: 13, y: 6, w: 5, h: 8, fill: '#0F2A2E' },
    { x: 11, y: 5, w: 2, h: 10, fill: '#CBD5E1' },
    { x: 7, y: 8, w: 3, h: 1, fill: '#A5B4FC' },
    { x: 14, y: 8, w: 3, h: 1, fill: '#6EE7B7' },
    { x: 7, y: 11, w: 3, h: 1, fill: '#CBD5E1' },
    { x: 14, y: 11, w: 3, h: 1, fill: '#5EEAD4' },
    { x: 9, y: 15, w: 6, h: 2, fill: '#6EE7B7' },
    { x: 7, y: 17, w: 10, h: 2, fill: '#1E293B' },
    { x: 6, y: 19, w: 12, h: 2, fill: '#0F172A' },
    { x: 7, y: 19, w: 10, h: 1, fill: '#A5B4FC' },
  ],

  // 24. UNBROKEN CROWN (APEX: Refined violet-silver-aurora crown, calmer than Gold/Limited)
  trophy_unbroken_crown: [
    { x: 5, y: 4, w: 2, h: 4, fill: '#C4B5FD' },
    { x: 11, y: 2, w: 2, h: 6, fill: '#E2E8F0' },
    { x: 17, y: 4, w: 2, h: 4, fill: '#5EEAD4' },
    { x: 6, y: 8, w: 12, h: 4, fill: '#6D28D9' },
    { x: 7, y: 9, w: 10, h: 2, fill: '#C4B5FD' },
    { x: 11, y: 9, w: 2, h: 2, fill: '#5EEAD4' },
    { x: 8, y: 12, w: 8, h: 3, fill: '#475569' },
    { x: 10, y: 15, w: 4, h: 2, fill: '#E2E8F0' },
    { x: 7, y: 17, w: 10, h: 2, fill: '#312E81' },
    { x: 6, y: 19, w: 12, h: 2, fill: '#0F172A' },
    { x: 7, y: 19, w: 10, h: 1, fill: '#5EEAD4' },
  ],
};

/**
 * Generates standalone crisp-pixel SVG markup for Canvas Share Card rasterization.
 */
export function getQuantumTrophySvgMarkup(rankId: TrophyId, pixelSize = 216): string {
  const rects = TROPHY_RECTS[rankId]
    .map((r) => {
      const opacityAttr = r.opacity !== undefined ? ` fill-opacity="${r.opacity}"` : '';
      return `<rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" fill="${r.fill}"${opacityAttr}/>`;
    })
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${pixelSize}" height="${pixelSize}" viewBox="0 0 24 24" shape-rendering="crispEdges">${rects}</svg>`;
}

interface QuantumTrophyProps {
  rankId: TrophyId;
  className?: string;
}

const TROPHY_GLOW_COLORS: Record<TrophyId, string> = {
  decoherence: '#475569',
  macroscopic_citizen: '#38BDF8',
  observer_trapper: '#F59E0B',
  molecular_thinker: '#10B981',
  subatomic_explorer: '#A78BFA',
  quark_architect: '#F472B6',
  singularity: '#FACC15',
  event_horizon_sovereign: '#FACC15',
  eternal_singularity_star: '#FDE047',
  speed_of_light: '#22D3EE',
  quantum_immortal: '#34D399',
  omniscient_archivist: '#F472B6',
  grand_polyglot: '#C084FC',
  unbroken_anomaly: '#FB7185',
  trophy_data_scribe: '#64748B',
  trophy_tachyon_pulse: '#7DD3FC',
  trophy_polyglot_prism: '#6EE7B7',
  trophy_foam_survivor: '#F0ABFC',
  trophy_horizon_scout: '#FDE68A',
  trophy_abyssal_core: '#818CF8',
  trophy_relativistic_arc: '#93C5FD',
  trophy_horizon_breaker: '#FDBA74',
  trophy_atomic_codex: '#6EE7B7',
  trophy_unbroken_crown: '#C4B5FD',
};

const NO_GLOW_TROPHIES = new Set<TrophyId>(['decoherence', 'trophy_data_scribe']);
const SUBTLE_GLOW_TROPHIES = new Set<TrophyId>([
  'trophy_tachyon_pulse',
  'trophy_polyglot_prism',
  'trophy_foam_survivor',
  'trophy_horizon_scout',
  'trophy_abyssal_core',
  'trophy_relativistic_arc',
  'trophy_horizon_breaker',
  'trophy_atomic_codex',
  'trophy_unbroken_crown',
]);

/**
 * CrispEdges pixel-art trophies representing all 24 trophies (7 Quantum Ranks + 10 Milestone Trophies + 7 Apex Trophies).
 */
export const QuantumTrophy: React.FC<QuantumTrophyProps> = ({
  rankId,
  className = 'w-24 h-24',
}) => {
  const rects = TROPHY_RECTS[rankId];
  const floatClass = NO_GLOW_TROPHIES.has(rankId)
    ? ''
    : SUBTLE_GLOW_TROPHIES.has(rankId)
    ? rankId === 'trophy_relativistic_arc'
      ? 'milestone-pulse-subtle'
      : ''
    : 'animate-pixel-float';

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

  if (
    rankId === 'singularity' ||
    rankId === 'event_horizon_sovereign' ||
    rankId === 'eternal_singularity_star'
  ) {
    return (
      <div className="relative inline-flex items-center justify-center p-3">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-tr from-purple-600/35 via-amber-400/30 to-fuchsia-500/35 blur-xl pointer-events-none"
        />
        <span
          aria-hidden="true"
          className="absolute left-2 bottom-3 w-1.5 h-1.5 bg-[#FACC15] animate-pixel-rise pointer-events-none"
        />
        <span
          aria-hidden="true"
          className="absolute right-3 bottom-2 w-1.5 h-1.5 bg-[#FEF08A] animate-pixel-rise-delayed pointer-events-none"
        />
        {svgElement}
      </div>
    );
  }

  const showGlow = !NO_GLOW_TROPHIES.has(rankId);
  const glowClass = SUBTLE_GLOW_TROPHIES.has(rankId)
    ? rankId === 'trophy_unbroken_crown'
      ? 'absolute inset-1.5 blur-md opacity-20 pointer-events-none'
      : rankId === 'trophy_atomic_codex' || rankId === 'trophy_abyssal_core'
      ? 'absolute inset-1.5 blur-md opacity-18 pointer-events-none'
      : 'absolute inset-1.5 blur-md opacity-12 pointer-events-none'
    : 'absolute inset-1 blur-lg opacity-30 pointer-events-none';

  return (
    <div className="relative inline-flex items-center justify-center p-2">
      {showGlow && (
        <div
          aria-hidden="true"
          className={glowClass}
          style={{
            backgroundColor: TROPHY_GLOW_COLORS[rankId] ?? '#38BDF8',
          }}
        />
      )}
      {svgElement}
    </div>
  );
};
