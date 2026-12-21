import React from 'react';
import { PixelAvatarId, PixelFrameId } from '../types/game';
import { PixelAvatar, QuantumSovereignAura } from './PixelAvatar';

interface PixelRect {
  x: number;
  y: number;
  w: number;
  h: number;
  fill: string;
  opacity?: number;
}

/**
 * 32x32 frame overlay leaving inner 24x24 aperture open at x=4..28, y=4..28.
 */
const FRAME_RECTS: Record<PixelFrameId, PixelRect[]> = {
  // 1. Standard Steel
  standard_steel: [
    { x: 0, y: 0, w: 32, h: 4, fill: '#475569' },
    { x: 0, y: 28, w: 32, h: 4, fill: '#334155' },
    { x: 0, y: 4, w: 4, h: 24, fill: '#475569' },
    { x: 28, y: 4, w: 4, h: 24, fill: '#334155' },
    { x: 1, y: 1, w: 30, h: 1, fill: '#94A3B8' },
    { x: 1, y: 1, w: 1, h: 30, fill: '#94A3B8' },
    { x: 3, y: 3, w: 26, h: 1, fill: '#1E293B' },
    { x: 3, y: 28, w: 26, h: 1, fill: '#1E293B' },
    { x: 3, y: 3, w: 1, h: 26, fill: '#1E293B' },
    { x: 28, y: 3, w: 1, h: 26, fill: '#1E293B' },
    { x: 1, y: 1, w: 2, h: 2, fill: '#CBD5E1' },
    { x: 29, y: 1, w: 2, h: 2, fill: '#CBD5E1' },
    { x: 1, y: 29, w: 2, h: 2, fill: '#CBD5E1' },
    { x: 29, y: 29, w: 2, h: 2, fill: '#CBD5E1' },
  ],

  // 2. Cyan Grid
  cyan_grid: [
    { x: 0, y: 0, w: 32, h: 4, fill: '#082F49' },
    { x: 0, y: 28, w: 32, h: 4, fill: '#082F49' },
    { x: 0, y: 4, w: 4, h: 24, fill: '#082F49' },
    { x: 28, y: 4, w: 4, h: 24, fill: '#082F49' },
    { x: 0, y: 1, w: 32, h: 1, fill: '#38BDF8' },
    { x: 0, y: 30, w: 32, h: 1, fill: '#38BDF8' },
    { x: 1, y: 0, w: 1, h: 32, fill: '#38BDF8' },
    { x: 30, y: 0, w: 1, h: 32, fill: '#38BDF8' },
    { x: 6, y: 0, w: 2, h: 4, fill: '#22D3EE' },
    { x: 15, y: 0, w: 2, h: 4, fill: '#22D3EE' },
    { x: 24, y: 0, w: 2, h: 4, fill: '#22D3EE' },
    { x: 6, y: 28, w: 2, h: 4, fill: '#22D3EE' },
    { x: 15, y: 28, w: 2, h: 4, fill: '#22D3EE' },
    { x: 24, y: 28, w: 2, h: 4, fill: '#22D3EE' },
    { x: 0, y: 0, w: 4, h: 4, fill: '#BAE6FD' },
    { x: 28, y: 0, w: 4, h: 4, fill: '#BAE6FD' },
    { x: 0, y: 28, w: 4, h: 4, fill: '#BAE6FD' },
    { x: 28, y: 28, w: 4, h: 4, fill: '#BAE6FD' },
  ],

  // 3. Emerald Lab
  emerald_lab: [
    { x: 0, y: 0, w: 32, h: 4, fill: '#064E3B' },
    { x: 0, y: 28, w: 32, h: 4, fill: '#064E3B' },
    { x: 0, y: 4, w: 4, h: 24, fill: '#064E3B' },
    { x: 28, y: 4, w: 4, h: 24, fill: '#064E3B' },
    { x: 2, y: 1, w: 28, h: 2, fill: '#10B981' },
    { x: 2, y: 29, w: 28, h: 2, fill: '#10B981' },
    { x: 1, y: 2, w: 2, h: 28, fill: '#10B981' },
    { x: 29, y: 2, w: 2, h: 28, fill: '#10B981' },
    // Crystal facets at corners
    { x: 0, y: 0, w: 4, h: 4, fill: '#34D399' },
    { x: 28, y: 0, w: 4, h: 4, fill: '#34D399' },
    { x: 0, y: 28, w: 4, h: 4, fill: '#34D399' },
    { x: 28, y: 28, w: 4, h: 4, fill: '#34D399' },
    { x: 1, y: 1, w: 2, h: 2, fill: '#ECFDF5' },
    { x: 29, y: 1, w: 2, h: 2, fill: '#ECFDF5' },
    { x: 1, y: 29, w: 2, h: 2, fill: '#ECFDF5' },
    { x: 29, y: 29, w: 2, h: 2, fill: '#ECFDF5' },
  ],

  // 4. Amber Warning (Radiation black-orange hazard stripes)
  amber_warning: [
    { x: 0, y: 0, w: 32, h: 4, fill: '#0F172A' },
    { x: 0, y: 28, w: 32, h: 4, fill: '#0F172A' },
    { x: 0, y: 4, w: 4, h: 24, fill: '#0F172A' },
    { x: 28, y: 4, w: 4, h: 24, fill: '#0F172A' },
    // Alternating hazard stripes top/bottom/sides
    { x: 2, y: 0, w: 4, h: 4, fill: '#F59E0B' },
    { x: 10, y: 0, w: 4, h: 4, fill: '#F59E0B' },
    { x: 18, y: 0, w: 4, h: 4, fill: '#F59E0B' },
    { x: 26, y: 0, w: 4, h: 4, fill: '#F59E0B' },
    { x: 2, y: 28, w: 4, h: 4, fill: '#F59E0B' },
    { x: 10, y: 28, w: 4, h: 4, fill: '#F59E0B' },
    { x: 18, y: 28, w: 4, h: 4, fill: '#F59E0B' },
    { x: 26, y: 28, w: 4, h: 4, fill: '#F59E0B' },
    { x: 0, y: 6, w: 4, h: 4, fill: '#F59E0B' },
    { x: 0, y: 14, w: 4, h: 4, fill: '#F59E0B' },
    { x: 0, y: 22, w: 4, h: 4, fill: '#F59E0B' },
    { x: 28, y: 6, w: 4, h: 4, fill: '#F59E0B' },
    { x: 28, y: 14, w: 4, h: 4, fill: '#F59E0B' },
    { x: 28, y: 22, w: 4, h: 4, fill: '#F59E0B' },
    { x: 3, y: 3, w: 26, h: 1, fill: '#FDE68A' },
    { x: 3, y: 28, w: 26, h: 1, fill: '#FDE68A' },
  ],

  // 5. Amethyst Orbit (Purple frame with electron nodes at 4 corners)
  amethyst_orbit: [
    { x: 1, y: 1, w: 30, h: 3, fill: '#4C1D95' },
    { x: 1, y: 28, w: 30, h: 3, fill: '#4C1D95' },
    { x: 1, y: 4, w: 3, h: 24, fill: '#4C1D95' },
    { x: 28, y: 4, w: 3, h: 24, fill: '#4C1D95' },
    { x: 2, y: 2, w: 28, h: 1, fill: '#A855F7' },
    { x: 2, y: 29, w: 28, h: 1, fill: '#A855F7' },
    { x: 2, y: 2, w: 1, h: 28, fill: '#A855F7' },
    { x: 29, y: 2, w: 1, h: 28, fill: '#A855F7' },
    // Electron corner orbs
    { x: 0, y: 0, w: 4, h: 4, fill: '#C084FC' },
    { x: 1, y: 1, w: 2, h: 2, fill: '#FFFFFF' },
    { x: 28, y: 0, w: 4, h: 4, fill: '#C084FC' },
    { x: 29, y: 1, w: 2, h: 2, fill: '#FFFFFF' },
    { x: 0, y: 28, w: 4, h: 4, fill: '#C084FC' },
    { x: 1, y: 29, w: 2, h: 2, fill: '#FFFFFF' },
    { x: 28, y: 28, w: 4, h: 4, fill: '#C084FC' },
    { x: 29, y: 29, w: 2, h: 2, fill: '#FFFFFF' },
  ],

  // 6. Neon Glitch (Cyberpunk pink-cyan chromatic offset)
  neon_glitch: [
    { x: 0, y: 1, w: 31, h: 3, fill: '#EC4899' },
    { x: 1, y: 0, w: 31, h: 3, fill: '#22D3EE', opacity: 0.85 },
    { x: 0, y: 28, w: 31, h: 3, fill: '#22D3EE' },
    { x: 1, y: 29, w: 31, h: 3, fill: '#EC4899', opacity: 0.85 },
    { x: 0, y: 4, w: 3, h: 24, fill: '#EC4899' },
    { x: 1, y: 4, w: 3, h: 24, fill: '#22D3EE', opacity: 0.7 },
    { x: 29, y: 4, w: 3, h: 24, fill: '#22D3EE' },
    { x: 28, y: 4, w: 3, h: 24, fill: '#EC4899', opacity: 0.7 },
    // Glitch slice bars
    { x: 0, y: 9, w: 5, h: 2, fill: '#FFFFFF' },
    { x: 27, y: 21, w: 5, h: 2, fill: '#FFFFFF' },
    { x: 11, y: 0, w: 6, h: 2, fill: '#FCE7F3' },
    { x: 15, y: 30, w: 6, h: 2, fill: '#CFFAFE' },
  ],

  // 7. Plasma Fire (Red-orange-gold pixel flame edges)
  plasma_fire: [
    { x: 1, y: 1, w: 30, h: 3, fill: '#991B1B' },
    { x: 1, y: 28, w: 30, h: 3, fill: '#991B1B' },
    { x: 1, y: 4, w: 3, h: 24, fill: '#991B1B' },
    { x: 28, y: 4, w: 3, h: 24, fill: '#991B1B' },
    { x: 2, y: 2, w: 28, h: 2, fill: '#EF4444' },
    { x: 2, y: 28, w: 28, h: 2, fill: '#EF4444' },
    { x: 2, y: 2, w: 2, h: 28, fill: '#F97316' },
    { x: 28, y: 2, w: 2, h: 28, fill: '#F97316' },
    // Flame tips & sparks
    { x: 5, y: 0, w: 3, h: 2, fill: '#FACC15' },
    { x: 14, y: 0, w: 4, h: 3, fill: '#FACC15' },
    { x: 24, y: 0, w: 3, h: 2, fill: '#F97316' },
    { x: 0, y: 8, w: 2, h: 3, fill: '#FACC15' },
    { x: 30, y: 18, w: 2, h: 3, fill: '#FACC15' },
    { x: 7, y: 29, w: 4, h: 3, fill: '#FACC15' },
    { x: 20, y: 29, w: 5, h: 3, fill: '#FACC15' },
  ],

  // 8. Void Horizon (Pitch-black event horizon edged with violet photon rim)
  void_horizon: [
    { x: 0, y: 0, w: 32, h: 4, fill: '#020617' },
    { x: 0, y: 28, w: 32, h: 4, fill: '#020617' },
    { x: 0, y: 4, w: 4, h: 24, fill: '#020617' },
    { x: 28, y: 4, w: 4, h: 24, fill: '#020617' },
    { x: 0, y: 0, w: 32, h: 1, fill: '#A855F7' },
    { x: 0, y: 31, w: 32, h: 1, fill: '#A855F7' },
    { x: 0, y: 0, w: 1, h: 32, fill: '#A855F7' },
    { x: 31, y: 0, w: 1, h: 32, fill: '#A855F7' },
    { x: 3, y: 3, w: 26, h: 1, fill: '#E879F9' },
    { x: 3, y: 28, w: 26, h: 1, fill: '#E879F9' },
    { x: 3, y: 3, w: 1, h: 26, fill: '#E879F9' },
    { x: 28, y: 3, w: 1, h: 26, fill: '#E879F9' },
    { x: 1, y: 1, w: 2, h: 2, fill: '#C084FC' },
    { x: 29, y: 1, w: 2, h: 2, fill: '#C084FC' },
    { x: 1, y: 29, w: 2, h: 2, fill: '#C084FC' },
    { x: 29, y: 29, w: 2, h: 2, fill: '#C084FC' },
  ],

  // 9. Golden Planck (Royal gold quantum filigree + crown crest)
  golden_planck: [
    { x: 0, y: 1, w: 32, h: 3, fill: '#B45309' },
    { x: 0, y: 28, w: 32, h: 4, fill: '#B45309' },
    { x: 0, y: 4, w: 4, h: 24, fill: '#B45309' },
    { x: 28, y: 4, w: 4, h: 24, fill: '#B45309' },
    { x: 1, y: 2, w: 30, h: 2, fill: '#FACC15' },
    { x: 1, y: 28, w: 30, h: 2, fill: '#FACC15' },
    { x: 1, y: 2, w: 2, h: 28, fill: '#FACC15' },
    { x: 29, y: 2, w: 2, h: 28, fill: '#FACC15' },
    // Top crown center crest
    { x: 12, y: 0, w: 2, h: 3, fill: '#FEF08A' },
    { x: 15, y: 0, w: 2, h: 3, fill: '#FFFFFF' },
    { x: 18, y: 0, w: 2, h: 3, fill: '#FEF08A' },
    // Corner diamonds
    { x: 0, y: 0, w: 4, h: 4, fill: '#FEF08A' },
    { x: 28, y: 0, w: 4, h: 4, fill: '#FEF08A' },
    { x: 0, y: 28, w: 4, h: 4, fill: '#FEF08A' },
    { x: 28, y: 28, w: 4, h: 4, fill: '#FEF08A' },
    { x: 1, y: 1, w: 2, h: 2, fill: '#38BDF8' },
    { x: 29, y: 1, w: 2, h: 2, fill: '#38BDF8' },
  ],

  // 10. Transcendent 333 (Quantum prism rainbow aura + stardust)
  transcendent_333: [
    { x: 0, y: 1, w: 10, h: 3, fill: '#FACC15' },
    { x: 10, y: 1, w: 12, h: 3, fill: '#F472B6' },
    { x: 22, y: 1, w: 10, h: 3, fill: '#38BDF8' },
    { x: 0, y: 28, w: 10, h: 3, fill: '#10B981' },
    { x: 10, y: 28, w: 12, h: 3, fill: '#A855F7' },
    { x: 22, y: 28, w: 10, h: 3, fill: '#FACC15' },
    { x: 1, y: 4, w: 3, h: 12, fill: '#38BDF8' },
    { x: 1, y: 16, w: 3, h: 12, fill: '#10B981' },
    { x: 28, y: 4, w: 3, h: 12, fill: '#A855F7' },
    { x: 28, y: 16, w: 3, h: 12, fill: '#F472B6' },
    // Inner white crystalline rim
    { x: 3, y: 3, w: 26, h: 1, fill: '#FFFFFF' },
    { x: 3, y: 28, w: 26, h: 1, fill: '#FFFFFF' },
    { x: 3, y: 3, w: 1, h: 26, fill: '#FFFFFF' },
    { x: 28, y: 3, w: 1, h: 26, fill: '#FFFFFF' },
    // Corner starlight bursts
    { x: 0, y: 0, w: 4, h: 4, fill: '#FEF08A' },
    { x: 28, y: 0, w: 4, h: 4, fill: '#FEF08A' },
    { x: 0, y: 28, w: 4, h: 4, fill: '#FEF08A' },
    { x: 28, y: 28, w: 4, h: 4, fill: '#FEF08A' },
    { x: 15, y: 0, w: 2, h: 2, fill: '#FFFFFF' },
    { x: 15, y: 30, w: 2, h: 2, fill: '#FFFFFF' },
    { x: 0, y: 15, w: 2, h: 2, fill: '#FFFFFF' },
    { x: 30, y: 15, w: 2, h: 2, fill: '#FFFFFF' },
  ],

  // 11. Tachyon Pulse (Superluminal electric cyan chevrons & speed beams)
  tachyon_pulse: [
    { x: 0, y: 0, w: 32, h: 4, fill: '#082F49' },
    { x: 0, y: 28, w: 32, h: 4, fill: '#082F49' },
    { x: 0, y: 4, w: 4, h: 24, fill: '#082F49' },
    { x: 28, y: 4, w: 4, h: 24, fill: '#082F49' },
    { x: 0, y: 1, w: 32, h: 2, fill: '#22D3EE' },
    { x: 0, y: 29, w: 32, h: 2, fill: '#22D3EE' },
    { x: 1, y: 0, w: 2, h: 32, fill: '#0EA5E9' },
    { x: 29, y: 0, w: 2, h: 32, fill: '#0EA5E9' },
    { x: 5, y: 0, w: 5, h: 3, fill: '#FFFFFF' },
    { x: 14, y: 0, w: 6, h: 2, fill: '#BAE6FD' },
    { x: 22, y: 29, w: 5, h: 3, fill: '#FFFFFF' },
    { x: 12, y: 30, w: 6, h: 2, fill: '#BAE6FD' },
    { x: 0, y: 12, w: 3, h: 8, fill: '#FFFFFF' },
    { x: 29, y: 12, w: 3, h: 8, fill: '#FFFFFF' },
    { x: 0, y: 0, w: 4, h: 4, fill: '#67E8F9' },
    { x: 28, y: 0, w: 4, h: 4, fill: '#67E8F9' },
    { x: 0, y: 28, w: 4, h: 4, fill: '#67E8F9' },
    { x: 28, y: 28, w: 4, h: 4, fill: '#67E8F9' },
  ],

  // 12. Immortal Lattice (Emerald & silver crystal shield pillars)
  immortal_lattice: [
    { x: 0, y: 0, w: 32, h: 4, fill: '#064E3B' },
    { x: 0, y: 28, w: 32, h: 4, fill: '#064E3B' },
    { x: 0, y: 4, w: 4, h: 24, fill: '#064E3B' },
    { x: 28, y: 4, w: 4, h: 24, fill: '#064E3B' },
    { x: 2, y: 1, w: 28, h: 2, fill: '#34D399' },
    { x: 2, y: 29, w: 28, h: 2, fill: '#34D399' },
    { x: 1, y: 2, w: 2, h: 28, fill: '#10B981' },
    { x: 29, y: 2, w: 2, h: 28, fill: '#10B981' },
    // Silver lattice blocks
    { x: 8, y: 0, w: 2, h: 4, fill: '#E2E8F0' },
    { x: 15, y: 0, w: 2, h: 4, fill: '#ECFDF5' },
    { x: 22, y: 0, w: 2, h: 4, fill: '#E2E8F0' },
    { x: 8, y: 28, w: 2, h: 4, fill: '#E2E8F0' },
    { x: 15, y: 28, w: 2, h: 4, fill: '#ECFDF5' },
    { x: 22, y: 28, w: 2, h: 4, fill: '#E2E8F0' },
    { x: 0, y: 0, w: 4, h: 4, fill: '#A7F3D0' },
    { x: 28, y: 0, w: 4, h: 4, fill: '#A7F3D0' },
    { x: 0, y: 28, w: 4, h: 4, fill: '#A7F3D0' },
    { x: 28, y: 28, w: 4, h: 4, fill: '#A7F3D0' },
  ],

  // 13. Omniscient Gold (Royal archive gold + magenta jewel crests)
  omniscient_gold: [
    { x: 0, y: 0, w: 32, h: 4, fill: '#78350F' },
    { x: 0, y: 28, w: 32, h: 4, fill: '#78350F' },
    { x: 0, y: 4, w: 4, h: 24, fill: '#78350F' },
    { x: 28, y: 4, w: 4, h: 24, fill: '#78350F' },
    { x: 1, y: 1, w: 30, h: 2, fill: '#FACC15' },
    { x: 1, y: 29, w: 30, h: 2, fill: '#FACC15' },
    { x: 1, y: 1, w: 2, h: 30, fill: '#EAB308' },
    { x: 29, y: 1, w: 2, h: 30, fill: '#EAB308' },
    { x: 14, y: 0, w: 4, h: 4, fill: '#F472B6' },
    { x: 15, y: 1, w: 2, h: 2, fill: '#FFFFFF' },
    { x: 14, y: 28, w: 4, h: 4, fill: '#F472B6' },
    { x: 0, y: 14, w: 4, h: 4, fill: '#F472B6' },
    { x: 28, y: 14, w: 4, h: 4, fill: '#F472B6' },
    { x: 0, y: 0, w: 4, h: 4, fill: '#FEF08A' },
    { x: 28, y: 0, w: 4, h: 4, fill: '#FEF08A' },
    { x: 0, y: 28, w: 4, h: 4, fill: '#FEF08A' },
    { x: 28, y: 28, w: 4, h: 4, fill: '#FEF08A' },
  ],

  // 14. Tri-Lingual Prism (Cyan / Emerald / Magenta spectral bands)
  trilingual_prism: [
    { x: 0, y: 0, w: 11, h: 4, fill: '#38BDF8' },
    { x: 11, y: 0, w: 10, h: 4, fill: '#10B981' },
    { x: 21, y: 0, w: 11, h: 4, fill: '#F472B6' },
    { x: 0, y: 28, w: 11, h: 4, fill: '#F472B6' },
    { x: 11, y: 28, w: 10, h: 4, fill: '#10B981' },
    { x: 21, y: 28, w: 11, h: 4, fill: '#38BDF8' },
    { x: 0, y: 4, w: 4, h: 12, fill: '#10B981' },
    { x: 0, y: 16, w: 4, h: 12, fill: '#C084FC' },
    { x: 28, y: 4, w: 4, h: 12, fill: '#C084FC' },
    { x: 28, y: 16, w: 4, h: 12, fill: '#10B981' },
    { x: 3, y: 3, w: 26, h: 1, fill: '#FFFFFF' },
    { x: 3, y: 28, w: 26, h: 1, fill: '#FFFFFF' },
    { x: 3, y: 3, w: 1, h: 26, fill: '#FFFFFF' },
    { x: 28, y: 3, w: 1, h: 26, fill: '#FFFFFF' },
  ],

  // 15. Event Horizon Flare (Obsidian singularity rimmed with solar-amber & violet flare)
  event_horizon_flare: [
    { x: 0, y: 0, w: 32, h: 4, fill: '#090414' },
    { x: 0, y: 28, w: 32, h: 4, fill: '#090414' },
    { x: 0, y: 4, w: 4, h: 24, fill: '#090414' },
    { x: 28, y: 4, w: 4, h: 24, fill: '#090414' },
    { x: 0, y: 0, w: 32, h: 1, fill: '#FACC15' },
    { x: 0, y: 31, w: 32, h: 1, fill: '#FACC15' },
    { x: 0, y: 0, w: 1, h: 32, fill: '#F59E0B' },
    { x: 31, y: 0, w: 1, h: 32, fill: '#F59E0B' },
    { x: 3, y: 3, w: 26, h: 1, fill: '#C084FC' },
    { x: 3, y: 28, w: 26, h: 1, fill: '#C084FC' },
    { x: 3, y: 3, w: 1, h: 26, fill: '#C084FC' },
    { x: 28, y: 3, w: 1, h: 26, fill: '#C084FC' },
    { x: 13, y: 0, w: 6, h: 3, fill: '#FEF08A' },
    { x: 13, y: 29, w: 6, h: 3, fill: '#FEF08A' },
    { x: 0, y: 13, w: 3, h: 6, fill: '#A855F7' },
    { x: 29, y: 13, w: 3, h: 6, fill: '#A855F7' },
  ],

  // 16. Eternal Starlight (Prestige cosmic indigo + 4 radiant white-gold star corners)
  eternal_starlight: [
    { x: 0, y: 0, w: 32, h: 4, fill: '#1E1B4B' },
    { x: 0, y: 28, w: 32, h: 4, fill: '#1E1B4B' },
    { x: 0, y: 4, w: 4, h: 24, fill: '#1E1B4B' },
    { x: 28, y: 4, w: 4, h: 24, fill: '#1E1B4B' },
    { x: 2, y: 1, w: 28, h: 1, fill: '#FDE047' },
    { x: 2, y: 30, w: 28, h: 1, fill: '#FDE047' },
    { x: 1, y: 2, w: 1, h: 28, fill: '#FDE047' },
    { x: 30, y: 2, w: 1, h: 28, fill: '#FDE047' },
    { x: 3, y: 3, w: 26, h: 1, fill: '#F472B6' },
    { x: 3, y: 28, w: 26, h: 1, fill: '#38BDF8' },
    // 4 Prestige Star Corners
    { x: 0, y: 0, w: 4, h: 4, fill: '#FACC15' },
    { x: 1, y: 1, w: 2, h: 2, fill: '#FFFFFF' },
    { x: 28, y: 0, w: 4, h: 4, fill: '#FACC15' },
    { x: 29, y: 1, w: 2, h: 2, fill: '#FFFFFF' },
    { x: 0, y: 28, w: 4, h: 4, fill: '#FACC15' },
    { x: 1, y: 29, w: 2, h: 2, fill: '#FFFFFF' },
    { x: 28, y: 28, w: 4, h: 4, fill: '#FACC15' },
    { x: 29, y: 29, w: 2, h: 2, fill: '#FFFFFF' },
    { x: 15, y: 0, w: 2, h: 3, fill: '#FFFFFF' },
    { x: 15, y: 29, w: 2, h: 3, fill: '#FFFFFF' },
  ],

  // 17. Collector Slate (Thin slate-gray & white border, zero glow)
  collector_slate: [
    { x: 1, y: 1, w: 30, h: 1, fill: '#64748B' },
    { x: 1, y: 30, w: 30, h: 1, fill: '#475569' },
    { x: 1, y: 1, w: 1, h: 30, fill: '#64748B' },
    { x: 30, y: 1, w: 1, h: 30, fill: '#475569' },
    { x: 2, y: 2, w: 28, h: 1, fill: '#CBD5E1', opacity: 0.7 },
    { x: 2, y: 29, w: 28, h: 1, fill: '#94A3B8', opacity: 0.65 },
    { x: 2, y: 2, w: 1, h: 28, fill: '#CBD5E1', opacity: 0.7 },
    { x: 29, y: 2, w: 1, h: 28, fill: '#94A3B8', opacity: 0.65 },
    { x: 3, y: 3, w: 26, h: 1, fill: '#1E293B' },
    { x: 3, y: 28, w: 26, h: 1, fill: '#1E293B' },
    { x: 3, y: 3, w: 1, h: 26, fill: '#1E293B' },
    { x: 28, y: 3, w: 1, h: 26, fill: '#1E293B' },
    { x: 1, y: 1, w: 2, h: 2, fill: '#E2E8F0' },
    { x: 29, y: 1, w: 2, h: 2, fill: '#E2E8F0' },
    { x: 1, y: 29, w: 2, h: 2, fill: '#CBD5E1' },
    { x: 29, y: 29, w: 2, h: 2, fill: '#CBD5E1' },
  ],

  // 18. Tachyon Rim (Thin translucent sky-blue rim with crisp speed ticks)
  tachyon_rim: [
    { x: 1, y: 1, w: 30, h: 2, fill: '#0C4A6E', opacity: 0.85 },
    { x: 1, y: 29, w: 30, h: 2, fill: '#0C4A6E', opacity: 0.85 },
    { x: 1, y: 3, w: 2, h: 26, fill: '#0C4A6E', opacity: 0.85 },
    { x: 29, y: 3, w: 2, h: 26, fill: '#0C4A6E', opacity: 0.85 },
    { x: 2, y: 2, w: 28, h: 1, fill: '#38BDF8', opacity: 0.9 },
    { x: 2, y: 29, w: 28, h: 1, fill: '#38BDF8', opacity: 0.9 },
    { x: 2, y: 2, w: 1, h: 28, fill: '#7DD3FC', opacity: 0.85 },
    { x: 29, y: 2, w: 1, h: 28, fill: '#7DD3FC', opacity: 0.85 },
    { x: 7, y: 1, w: 3, h: 1, fill: '#BAE6FD', opacity: 0.8 },
    { x: 22, y: 30, w: 3, h: 1, fill: '#BAE6FD', opacity: 0.8 },
    { x: 1, y: 14, w: 1, h: 4, fill: '#7DD3FC', opacity: 0.75 },
    { x: 30, y: 14, w: 1, h: 4, fill: '#7DD3FC', opacity: 0.75 },
    { x: 3, y: 3, w: 26, h: 1, fill: '#082F49' },
    { x: 3, y: 28, w: 26, h: 1, fill: '#082F49' },
  ],

  // 19. Polyglot Arc (Thin emerald-to-sky stepped gradient)
  polyglot_arc: [
    { x: 1, y: 1, w: 10, h: 2, fill: '#10B981', opacity: 0.85 },
    { x: 11, y: 1, w: 10, h: 2, fill: '#2DD4BF', opacity: 0.85 },
    { x: 21, y: 1, w: 10, h: 2, fill: '#67E8F9', opacity: 0.85 },
    { x: 1, y: 29, w: 10, h: 2, fill: '#67E8F9', opacity: 0.85 },
    { x: 11, y: 29, w: 10, h: 2, fill: '#2DD4BF', opacity: 0.85 },
    { x: 21, y: 29, w: 10, h: 2, fill: '#10B981', opacity: 0.85 },
    { x: 1, y: 3, w: 2, h: 13, fill: '#34D399', opacity: 0.8 },
    { x: 1, y: 16, w: 2, h: 13, fill: '#7DD3FC', opacity: 0.8 },
    { x: 29, y: 3, w: 2, h: 13, fill: '#7DD3FC', opacity: 0.8 },
    { x: 29, y: 16, w: 2, h: 13, fill: '#34D399', opacity: 0.8 },
    { x: 3, y: 3, w: 26, h: 1, fill: '#064E3B' },
    { x: 3, y: 28, w: 26, h: 1, fill: '#083344' },
    { x: 3, y: 3, w: 1, h: 26, fill: '#064E3B' },
    { x: 28, y: 3, w: 1, h: 26, fill: '#083344' },
    { x: 1, y: 1, w: 2, h: 2, fill: '#A7F3D0' },
    { x: 29, y: 1, w: 2, h: 2, fill: '#BAE6FD' },
    { x: 1, y: 29, w: 2, h: 2, fill: '#BAE6FD' },
    { x: 29, y: 29, w: 2, h: 2, fill: '#A7F3D0' },
  ],

  // 20. Foam Ring (Soft violet-magenta Quantum Foam edge)
  foam_ring: [
    { x: 1, y: 1, w: 30, h: 2, fill: '#4A044E', opacity: 0.9 },
    { x: 1, y: 29, w: 30, h: 2, fill: '#4A044E', opacity: 0.9 },
    { x: 1, y: 3, w: 2, h: 26, fill: '#4A044E', opacity: 0.9 },
    { x: 29, y: 3, w: 2, h: 26, fill: '#4A044E', opacity: 0.9 },
    { x: 2, y: 2, w: 28, h: 1, fill: '#D946EF', opacity: 0.78 },
    { x: 2, y: 29, w: 28, h: 1, fill: '#E879F9', opacity: 0.78 },
    { x: 2, y: 2, w: 1, h: 28, fill: '#C084FC', opacity: 0.72 },
    { x: 29, y: 2, w: 1, h: 28, fill: '#F472B6', opacity: 0.72 },
    { x: 6, y: 1, w: 2, h: 1, fill: '#F0ABFC', opacity: 0.85 },
    { x: 15, y: 1, w: 2, h: 1, fill: '#FBCFE8', opacity: 0.85 },
    { x: 24, y: 1, w: 2, h: 1, fill: '#F0ABFC', opacity: 0.85 },
    { x: 6, y: 30, w: 2, h: 1, fill: '#F472B6', opacity: 0.85 },
    { x: 15, y: 30, w: 2, h: 1, fill: '#F0ABFC', opacity: 0.85 },
    { x: 24, y: 30, w: 2, h: 1, fill: '#F472B6', opacity: 0.85 },
    { x: 3, y: 3, w: 26, h: 1, fill: '#2E1065' },
    { x: 3, y: 28, w: 26, h: 1, fill: '#2E1065' },
  ],

  // 21. Horizon Bezel (Thin amber Event Horizon tactical frame)
  horizon_bezel: [
    { x: 1, y: 1, w: 30, h: 2, fill: '#451A03', opacity: 0.92 },
    { x: 1, y: 29, w: 30, h: 2, fill: '#451A03', opacity: 0.92 },
    { x: 1, y: 3, w: 2, h: 26, fill: '#451A03', opacity: 0.92 },
    { x: 29, y: 3, w: 2, h: 26, fill: '#451A03', opacity: 0.92 },
    { x: 2, y: 2, w: 28, h: 1, fill: '#D97706', opacity: 0.88 },
    { x: 2, y: 29, w: 28, h: 1, fill: '#F59E0B', opacity: 0.82 },
    { x: 2, y: 2, w: 1, h: 28, fill: '#D97706', opacity: 0.85 },
    { x: 29, y: 2, w: 1, h: 28, fill: '#B45309', opacity: 0.85 },
    { x: 1, y: 1, w: 3, h: 1, fill: '#FDE68A', opacity: 0.85 },
    { x: 1, y: 1, w: 1, h: 3, fill: '#FDE68A', opacity: 0.85 },
    { x: 28, y: 1, w: 3, h: 1, fill: '#FDE68A', opacity: 0.85 },
    { x: 30, y: 1, w: 1, h: 3, fill: '#FDE68A', opacity: 0.85 },
    { x: 1, y: 30, w: 3, h: 1, fill: '#FCD34D', opacity: 0.8 },
    { x: 1, y: 28, w: 1, h: 3, fill: '#FCD34D', opacity: 0.8 },
    { x: 28, y: 30, w: 3, h: 1, fill: '#FCD34D', opacity: 0.8 },
    { x: 30, y: 28, w: 1, h: 3, fill: '#FCD34D', opacity: 0.8 },
  ],

  // 22. Abyssal Frame (Deep indigo with soft ambient glow)
  abyssal_frame: [
    { x: 1, y: 1, w: 30, h: 3, fill: '#0F172A' },
    { x: 1, y: 28, w: 30, h: 3, fill: '#0F172A' },
    { x: 1, y: 4, w: 3, h: 24, fill: '#0F172A' },
    { x: 28, y: 4, w: 3, h: 24, fill: '#0F172A' },
    { x: 2, y: 2, w: 28, h: 1, fill: '#6366F1', opacity: 0.82 },
    { x: 2, y: 29, w: 28, h: 1, fill: '#4F46E5', opacity: 0.82 },
    { x: 2, y: 2, w: 1, h: 28, fill: '#6366F1', opacity: 0.82 },
    { x: 29, y: 2, w: 1, h: 28, fill: '#4F46E5', opacity: 0.82 },
    { x: 3, y: 3, w: 26, h: 1, fill: '#1E1B4B' },
    { x: 3, y: 28, w: 26, h: 1, fill: '#1E1B4B' },
    { x: 1, y: 1, w: 2, h: 2, fill: '#A5B4FC', opacity: 0.85 },
    { x: 29, y: 1, w: 2, h: 2, fill: '#A5B4FC', opacity: 0.85 },
    { x: 1, y: 29, w: 2, h: 2, fill: '#818CF8', opacity: 0.85 },
    { x: 29, y: 29, w: 2, h: 2, fill: '#818CF8', opacity: 0.85 },
  ],

  // 23. Relativistic Halo (Thin sky-violet stepped frame with slow subtle pulse)
  relativistic_halo: [
    { x: 1, y: 1, w: 30, h: 2, fill: '#1E1B4B', opacity: 0.92 },
    { x: 1, y: 29, w: 30, h: 2, fill: '#1E1B4B', opacity: 0.92 },
    { x: 1, y: 3, w: 2, h: 26, fill: '#1E1B4B', opacity: 0.92 },
    { x: 29, y: 3, w: 2, h: 26, fill: '#1E1B4B', opacity: 0.92 },
    { x: 2, y: 2, w: 14, h: 1, fill: '#38BDF8', opacity: 0.82 },
    { x: 16, y: 2, w: 14, h: 1, fill: '#818CF8', opacity: 0.82 },
    { x: 2, y: 29, w: 14, h: 1, fill: '#818CF8', opacity: 0.82 },
    { x: 16, y: 29, w: 14, h: 1, fill: '#A78BFA', opacity: 0.82 },
    { x: 2, y: 2, w: 1, h: 14, fill: '#38BDF8', opacity: 0.8 },
    { x: 2, y: 16, w: 1, h: 14, fill: '#818CF8', opacity: 0.8 },
    { x: 29, y: 2, w: 1, h: 14, fill: '#818CF8', opacity: 0.8 },
    { x: 29, y: 16, w: 1, h: 14, fill: '#A78BFA', opacity: 0.8 },
    { x: 14, y: 1, w: 4, h: 1, fill: '#BAE6FD', opacity: 0.72 },
    { x: 14, y: 30, w: 4, h: 1, fill: '#C4B5FD', opacity: 0.72 },
    { x: 1, y: 1, w: 2, h: 2, fill: '#7DD3FC', opacity: 0.85 },
    { x: 29, y: 29, w: 2, h: 2, fill: '#C4B5FD', opacity: 0.85 },
  ],

  // 24. Breaker Edge (Cosmic orange-red thin edge with light shimmer sweep)
  breaker_edge: [
    { x: 1, y: 1, w: 30, h: 3, fill: '#431407', opacity: 0.94 },
    { x: 1, y: 28, w: 30, h: 3, fill: '#431407', opacity: 0.94 },
    { x: 1, y: 4, w: 3, h: 24, fill: '#431407', opacity: 0.94 },
    { x: 28, y: 4, w: 3, h: 24, fill: '#431407', opacity: 0.94 },
    { x: 2, y: 2, w: 28, h: 1, fill: '#F97316', opacity: 0.86 },
    { x: 2, y: 29, w: 28, h: 1, fill: '#EF4444', opacity: 0.86 },
    { x: 2, y: 2, w: 1, h: 28, fill: '#EA580C', opacity: 0.84 },
    { x: 29, y: 2, w: 1, h: 28, fill: '#DC2626', opacity: 0.84 },
    { x: 1, y: 1, w: 3, h: 2, fill: '#FDBA74', opacity: 0.85 },
    { x: 28, y: 1, w: 3, h: 2, fill: '#FCA5A5', opacity: 0.85 },
    { x: 1, y: 29, w: 3, h: 2, fill: '#FCA5A5', opacity: 0.85 },
    { x: 28, y: 29, w: 3, h: 2, fill: '#FDBA74', opacity: 0.85 },
    { x: 14, y: 1, w: 4, h: 1, fill: '#FED7AA', opacity: 0.72 },
    { x: 14, y: 30, w: 4, h: 1, fill: '#FECACA', opacity: 0.72 },
  ],

  // 25. Atomic Matrix (Indigo-emerald-silver crisp matrix with soft glow)
  atomic_matrix: [
    { x: 1, y: 1, w: 30, h: 3, fill: '#0F172A' },
    { x: 1, y: 28, w: 30, h: 3, fill: '#0F172A' },
    { x: 1, y: 4, w: 3, h: 24, fill: '#0F172A' },
    { x: 28, y: 4, w: 3, h: 24, fill: '#0F172A' },
    { x: 2, y: 2, w: 10, h: 1, fill: '#818CF8', opacity: 0.85 },
    { x: 12, y: 2, w: 8, h: 1, fill: '#34D399', opacity: 0.85 },
    { x: 20, y: 2, w: 10, h: 1, fill: '#CBD5E1', opacity: 0.82 },
    { x: 2, y: 29, w: 10, h: 1, fill: '#CBD5E1', opacity: 0.82 },
    { x: 12, y: 29, w: 8, h: 1, fill: '#34D399', opacity: 0.85 },
    { x: 20, y: 29, w: 10, h: 1, fill: '#818CF8', opacity: 0.85 },
    { x: 2, y: 2, w: 1, h: 28, fill: '#34D399', opacity: 0.76 },
    { x: 29, y: 2, w: 1, h: 28, fill: '#818CF8', opacity: 0.76 },
    { x: 15, y: 1, w: 2, h: 2, fill: '#E2E8F0', opacity: 0.85 },
    { x: 15, y: 29, w: 2, h: 2, fill: '#E2E8F0', opacity: 0.85 },
    { x: 1, y: 1, w: 2, h: 2, fill: '#E2E8F0' },
    { x: 29, y: 1, w: 2, h: 2, fill: '#6EE7B7' },
    { x: 1, y: 29, w: 2, h: 2, fill: '#A5B4FC' },
    { x: 29, y: 29, w: 2, h: 2, fill: '#E2E8F0' },
  ],

  // 26. Singularity Crown (Deep violet-silver-aurora border, gentle running sweep)
  singularity_crown: [
    { x: 1, y: 1, w: 30, h: 3, fill: '#1E1B4B' },
    { x: 1, y: 28, w: 30, h: 3, fill: '#1E1B4B' },
    { x: 1, y: 4, w: 3, h: 24, fill: '#1E1B4B' },
    { x: 28, y: 4, w: 3, h: 24, fill: '#1E1B4B' },
    { x: 2, y: 2, w: 28, h: 1, fill: '#C4B5FD', opacity: 0.82 },
    { x: 2, y: 29, w: 28, h: 1, fill: '#5EEAD4', opacity: 0.78 },
    { x: 2, y: 2, w: 1, h: 28, fill: '#A78BFA', opacity: 0.8 },
    { x: 29, y: 2, w: 1, h: 28, fill: '#A78BFA', opacity: 0.8 },
    { x: 3, y: 3, w: 26, h: 1, fill: '#2E1065' },
    { x: 3, y: 28, w: 26, h: 1, fill: '#2E1065' },
    // Subtle silver crown accents at center top/bottom
    { x: 13, y: 1, w: 2, h: 1, fill: '#E2E8F0', opacity: 0.82 },
    { x: 15, y: 0, w: 2, h: 2, fill: '#F1F5F9', opacity: 0.85 },
    { x: 17, y: 1, w: 2, h: 1, fill: '#E2E8F0', opacity: 0.82 },
    { x: 14, y: 30, w: 4, h: 1, fill: '#99F6E4', opacity: 0.72 },
    { x: 1, y: 1, w: 2, h: 2, fill: '#E2E8F0', opacity: 0.88 },
    { x: 29, y: 1, w: 2, h: 2, fill: '#99F6E4', opacity: 0.85 },
    { x: 1, y: 29, w: 2, h: 2, fill: '#C4B5FD', opacity: 0.85 },
    { x: 29, y: 29, w: 2, h: 2, fill: '#E2E8F0', opacity: 0.88 },
  ],

  // 27. Quantum Aureole (Shop Exclusive: Gilded filigree frame with cyan quantum crests)
  quantum_aureole: [
    // Deep gilded obsidian base border
    { x: 0, y: 0, w: 32, h: 4, fill: '#451A03' },
    { x: 0, y: 28, w: 32, h: 4, fill: '#451A03' },
    { x: 0, y: 4, w: 4, h: 24, fill: '#451A03' },
    { x: 28, y: 4, w: 4, h: 24, fill: '#451A03' },
    // Outer gold trim
    { x: 1, y: 0, w: 30, h: 2, fill: '#FACC15' },
    { x: 1, y: 30, w: 30, h: 2, fill: '#EAB308' },
    { x: 0, y: 1, w: 2, h: 30, fill: '#FACC15' },
    { x: 30, y: 1, w: 2, h: 30, fill: '#EAB308' },
    // Bright inner quantum bevel
    { x: 3, y: 3, w: 26, h: 1, fill: '#FEF08A' },
    { x: 3, y: 28, w: 26, h: 1, fill: '#FEF08A' },
    { x: 3, y: 3, w: 1, h: 26, fill: '#FEF08A' },
    { x: 28, y: 3, w: 1, h: 26, fill: '#FEF08A' },
    // Cardinal quantum cyan gem nodes
    { x: 14, y: 0, w: 4, h: 3, fill: '#38BDF8' },
    { x: 15, y: 1, w: 2, h: 1, fill: '#E0F2FE' },
    { x: 14, y: 29, w: 4, h: 3, fill: '#38BDF8' },
    { x: 15, y: 30, w: 2, h: 1, fill: '#E0F2FE' },
    { x: 0, y: 14, w: 3, h: 4, fill: '#38BDF8' },
    { x: 1, y: 15, w: 1, h: 2, fill: '#E0F2FE' },
    { x: 29, y: 14, w: 3, h: 4, fill: '#38BDF8' },
    { x: 30, y: 15, w: 1, h: 2, fill: '#E0F2FE' },
    // Four radiant gold-diamond corners
    { x: 0, y: 0, w: 4, h: 4, fill: '#FEF08A' },
    { x: 1, y: 1, w: 2, h: 2, fill: '#38BDF8' },
    { x: 28, y: 0, w: 4, h: 4, fill: '#FEF08A' },
    { x: 29, y: 1, w: 2, h: 2, fill: '#38BDF8' },
    { x: 0, y: 28, w: 4, h: 4, fill: '#FEF08A' },
    { x: 1, y: 29, w: 2, h: 2, fill: '#38BDF8' },
    { x: 28, y: 28, w: 4, h: 4, fill: '#FEF08A' },
    { x: 29, y: 29, w: 2, h: 2, fill: '#38BDF8' },
  ],

  // 28. Candy Cane Frame (Christmas 2027 Free Pack: crisp red-white candy stripes, restrained below quantum_aureole)
  christmas_candy_frame: [
    // Deep pine-slate base border leaving inner 24x24 open (4..28)
    { x: 0, y: 0, w: 32, h: 4, fill: '#064E3B' },
    { x: 0, y: 28, w: 32, h: 4, fill: '#064E3B' },
    { x: 0, y: 4, w: 4, h: 24, fill: '#064E3B' },
    { x: 28, y: 4, w: 4, h: 24, fill: '#064E3B' },
    // Crisp white inner candy-rim bevel
    { x: 3, y: 3, w: 26, h: 1, fill: '#F1F5F9', opacity: 0.9 },
    { x: 3, y: 28, w: 26, h: 1, fill: '#F1F5F9', opacity: 0.9 },
    { x: 3, y: 3, w: 1, h: 26, fill: '#F1F5F9', opacity: 0.9 },
    { x: 28, y: 3, w: 1, h: 26, fill: '#F1F5F9', opacity: 0.9 },
    // Top candy cane alternating stripes
    { x: 4, y: 1, w: 3, h: 2, fill: '#EF4444' },
    { x: 7, y: 1, w: 3, h: 2, fill: '#F8FAFC' },
    { x: 10, y: 1, w: 3, h: 2, fill: '#DC2626' },
    { x: 13, y: 1, w: 3, h: 2, fill: '#F8FAFC' },
    { x: 16, y: 1, w: 3, h: 2, fill: '#EF4444' },
    { x: 19, y: 1, w: 3, h: 2, fill: '#F8FAFC' },
    { x: 22, y: 1, w: 3, h: 2, fill: '#DC2626' },
    { x: 25, y: 1, w: 3, h: 2, fill: '#F8FAFC' },
    // Bottom candy cane alternating stripes
    { x: 4, y: 29, w: 3, h: 2, fill: '#F8FAFC' },
    { x: 7, y: 29, w: 3, h: 2, fill: '#EF4444' },
    { x: 10, y: 29, w: 3, h: 2, fill: '#F8FAFC' },
    { x: 13, y: 29, w: 3, h: 2, fill: '#DC2626' },
    { x: 16, y: 29, w: 3, h: 2, fill: '#F8FAFC' },
    { x: 19, y: 29, w: 3, h: 2, fill: '#EF4444' },
    { x: 22, y: 29, w: 3, h: 2, fill: '#F8FAFC' },
    { x: 25, y: 29, w: 3, h: 2, fill: '#DC2626' },
    // Left candy cane alternating stripes
    { x: 1, y: 4, w: 2, h: 3, fill: '#F8FAFC' },
    { x: 1, y: 7, w: 2, h: 3, fill: '#EF4444' },
    { x: 1, y: 10, w: 2, h: 3, fill: '#F8FAFC' },
    { x: 1, y: 13, w: 2, h: 3, fill: '#DC2626' },
    { x: 1, y: 16, w: 2, h: 3, fill: '#F8FAFC' },
    { x: 1, y: 19, w: 2, h: 3, fill: '#EF4444' },
    { x: 1, y: 22, w: 2, h: 3, fill: '#F8FAFC' },
    { x: 1, y: 25, w: 2, h: 3, fill: '#DC2626' },
    // Right candy cane alternating stripes
    { x: 29, y: 4, w: 2, h: 3, fill: '#EF4444' },
    { x: 29, y: 7, w: 2, h: 3, fill: '#F8FAFC' },
    { x: 29, y: 10, w: 2, h: 3, fill: '#DC2626' },
    { x: 29, y: 13, w: 2, h: 3, fill: '#F8FAFC' },
    { x: 29, y: 16, w: 2, h: 3, fill: '#EF4444' },
    { x: 29, y: 19, w: 2, h: 3, fill: '#F8FAFC' },
    { x: 29, y: 22, w: 2, h: 3, fill: '#DC2626' },
    { x: 29, y: 25, w: 2, h: 3, fill: '#F8FAFC' },
    // Restrained holly-mint corner accents with tiny red berry
    { x: 0, y: 0, w: 4, h: 4, fill: '#10B981' },
    { x: 1, y: 1, w: 2, h: 2, fill: '#EF4444' },
    { x: 28, y: 0, w: 4, h: 4, fill: '#10B981' },
    { x: 29, y: 1, w: 2, h: 2, fill: '#EF4444' },
    { x: 0, y: 28, w: 4, h: 4, fill: '#10B981' },
    { x: 1, y: 29, w: 2, h: 2, fill: '#EF4444' },
    { x: 28, y: 28, w: 4, h: 4, fill: '#10B981' },
    { x: 29, y: 29, w: 2, h: 2, fill: '#EF4444' },
  ],
};

export function getPixelFrameSvgMarkup(frameId: PixelFrameId, pixelSize = 192): string {
  const rects = FRAME_RECTS[frameId]
    .map((r) => {
      const opacityAttr = r.opacity !== undefined ? ` fill-opacity="${r.opacity}"` : '';
      return `<rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" fill="${r.fill}"${opacityAttr}/>`;
    })
    .join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${pixelSize}" height="${pixelSize}" viewBox="0 0 32 32" shape-rendering="crispEdges">${rects}</svg>`;
}

interface PixelFrameProps {
  frameId: PixelFrameId;
  avatarId?: PixelAvatarId;
  sizeClass?: string;
}

const AUREOLE_BORDER_CLIP =
  'polygon(evenodd, 0% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 0%, 12.5% 12.5%, 87.5% 12.5%, 87.5% 87.5%, 12.5% 87.5%, 12.5% 12.5%)';

const MILESTONE_BORDER_CLIP =
  'polygon(evenodd, 3.125% 3.125%, 96.875% 3.125%, 96.875% 96.875%, 3.125% 96.875%, 3.125% 3.125%, 12.5% 12.5%, 87.5% 12.5%, 87.5% 87.5%, 12.5% 87.5%, 12.5% 12.5%)';

export const PixelFrame: React.FC<PixelFrameProps> = ({
  frameId,
  avatarId,
  sizeClass = 'w-20 h-20',
}) => {
  const rects = FRAME_RECTS[frameId];
  const isExclusive = frameId === 'quantum_aureole';
  const isAbyssal = frameId === 'abyssal_frame';
  const isRelativistic = frameId === 'relativistic_halo';
  const isBreaker = frameId === 'breaker_edge';
  const isAtomicMatrix = frameId === 'atomic_matrix';
  const isSingularityCrown = frameId === 'singularity_crown';
  const isChristmasCandy = frameId === 'christmas_candy_frame';
  const isSovereign = avatarId === 'quantum_sovereign_19';

  return (
    <div className={`relative inline-block shrink-0 ${sizeClass}`}>
      {/* Fixed dark aperture backdrop for floating Quantum Sovereign avatar */}
      {isSovereign && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-[12.5%] z-0 bg-[#060816]"
        />
      )}

      {/* Subtle ambient glows strictly lower than Quantum Aureole */}
      {isAbyssal && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-[3%] z-[1] shadow-[0_0_7px_rgba(99,102,241,0.24)]"
        />
      )}
      {isRelativistic && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-[2%] z-[1] border border-[#818CF8]/35 animate-frame-relativistic-pulse"
        />
      )}
      {isAtomicMatrix && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-[3%] z-[1] shadow-[0_0_7px_rgba(52,211,153,0.22),0_0_10px_rgba(129,140,248,0.16)]"
        />
      )}
      {isSingularityCrown && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-[3%] z-[1] shadow-[0_0_8px_rgba(167,139,250,0.24),0_0_12px_rgba(94,234,212,0.14)]"
        />
      )}
      {isChristmasCandy && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-[3%] z-[1] shadow-[0_0_6px_rgba(239,68,68,0.2),0_0_8px_rgba(16,185,129,0.12)]"
        />
      )}

      {/* Quantum Aureole: gently expanding & contracting golden aura rings around the frame */}
      {isExclusive && (
        <>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -inset-[8%] z-[1] border border-[#FACC15]/85 shadow-[0_0_12px_rgba(250,204,21,0.55),0_0_20px_rgba(56,189,248,0.28)] animate-aureole-ring"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -inset-[15%] z-[1] border border-[#FEF08A]/45 animate-aureole-ring-outer"
          />
        </>
      )}

      {/* Quantum Sovereign: radiating gold & cyan bursts strictly behind avatar and main frame */}
      {isSovereign && <QuantumSovereignAura className="-inset-[24%] z-[2]" />}

      {/* Inner 24x24 Avatar fits seamlessly inside 4..28 of 32x32 frame (12.5% inset) */}
      {avatarId && (
        <div className="absolute inset-[12.5%] z-10 overflow-hidden">
          <PixelAvatar
            avatarId={avatarId}
            inFrame={isSovereign}
            className="w-full h-full"
          />
        </div>
      )}

      {/* Main 32x32 pixel frame */}
      <svg
        viewBox="0 0 32 32"
        shapeRendering="crispEdges"
        className="relative z-20 w-full h-full pointer-events-none"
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
          />
        ))}
      </svg>

      {/* Breaker Edge: light shimmer sweep strictly on frame border */}
      {isBreaker && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[25] overflow-hidden"
          style={{ clipPath: MILESTONE_BORDER_CLIP }}
        >
          <span
            className="absolute w-[170%] h-[170%] -left-[35%] -top-[35%] animate-frame-breaker-shimmer"
            style={{
              background:
                'conic-gradient(from 0deg, transparent 0deg, rgba(251,146,60,0.16) 20deg, rgba(253,186,116,0.32) 34deg, rgba(239,68,68,0.2) 48deg, transparent 70deg, transparent 360deg)',
            }}
          />
        </span>
      )}

      {/* Singularity Crown: soft violet-silver-aurora running sweep strictly on frame border */}
      {isSingularityCrown && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[25] overflow-hidden"
          style={{ clipPath: MILESTONE_BORDER_CLIP }}
        >
          <span
            className="absolute w-[170%] h-[170%] -left-[35%] -top-[35%] animate-frame-singularity-aurora"
            style={{
              background:
                'conic-gradient(from 0deg, transparent 0deg, rgba(196,181,253,0.18) 22deg, rgba(226,232,240,0.34) 40deg, rgba(94,234,212,0.26) 58deg, transparent 84deg, transparent 180deg, rgba(196,181,253,0.14) 204deg, rgba(94,234,212,0.24) 228deg, transparent 256deg, transparent 360deg)',
            }}
          />
        </span>
      )}

      {/* Quantum Aureole: continuous rotating shimmer sweep masked strictly to the gold frame border */}
      {isExclusive && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[25] overflow-hidden"
          style={{ clipPath: AUREOLE_BORDER_CLIP }}
        >
          <span
            className="absolute w-[170%] h-[170%] -left-[35%] -top-[35%] animate-aureole-sweep"
            style={{
              background:
                'conic-gradient(from 0deg, transparent 0deg, rgba(250,204,21,0.22) 18deg, rgba(254,240,138,0.85) 36deg, rgba(255,255,255,0.95) 45deg, rgba(56,189,248,0.55) 56deg, transparent 78deg, transparent 180deg, rgba(250,204,21,0.18) 198deg, rgba(254,240,138,0.78) 216deg, rgba(255,255,255,0.9) 225deg, rgba(56,189,248,0.5) 236deg, transparent 258deg, transparent 360deg)',
            }}
          />
        </span>
      )}

      {/* Quantum Aureole: 4 cardinal blue quantum gems sparkling in alternating rhythm */}
      {isExclusive && (
        <svg
          viewBox="0 0 32 32"
          shapeRendering="crispEdges"
          className="pointer-events-none absolute inset-0 z-30 w-full h-full"
          aria-hidden="true"
        >
          {/* Top Gem */}
          <g className="animate-aureole-gem" style={{ animationDelay: '0s' }}>
            <rect x={14} y={0} width={4} height={3} fill="#7DD3FC" />
            <rect x={15} y={1} width={2} height={1} fill="#FFFFFF" />
          </g>
          {/* Right Gem */}
          <g className="animate-aureole-gem" style={{ animationDelay: '0.6s' }}>
            <rect x={29} y={14} width={3} height={4} fill="#7DD3FC" />
            <rect x={30} y={15} width={1} height={2} fill="#FFFFFF" />
          </g>
          {/* Bottom Gem */}
          <g className="animate-aureole-gem" style={{ animationDelay: '1.2s' }}>
            <rect x={14} y={29} width={4} height={3} fill="#7DD3FC" />
            <rect x={15} y={30} width={2} height={1} fill="#FFFFFF" />
          </g>
          {/* Left Gem */}
          <g className="animate-aureole-gem" style={{ animationDelay: '1.8s' }}>
            <rect x={0} y={14} width={3} height={4} fill="#7DD3FC" />
            <rect x={1} y={15} width={1} height={2} fill="#FFFFFF" />
          </g>
        </svg>
      )}
    </div>
  );
};
