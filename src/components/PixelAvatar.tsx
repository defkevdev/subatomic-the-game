import React from 'react';
import { PixelAvatarId } from '../types/game';

interface PixelRect {
  x: number;
  y: number;
  w: number;
  h: number;
  fill: string;
  opacity?: number;
}

const AVATAR_RECTS: Record<PixelAvatarId, PixelRect[]> = {
  // 1. Dark-skinned female researcher, afro hair, glowing cyan AR glasses, white/cyan lab coat
  scientist_01: [
    // Background
    { x: 0, y: 0, w: 24, h: 24, fill: '#081326' },
    { x: 2, y: 2, w: 2, h: 1, fill: '#1E3A5F' },
    { x: 19, y: 3, w: 2, h: 1, fill: '#38BDF8', opacity: 0.4 },
    // Afro hair silhouette
    { x: 5, y: 2, w: 14, h: 3, fill: '#18181B' },
    { x: 4, y: 4, w: 16, h: 8, fill: '#18181B' },
    { x: 6, y: 3, w: 4, h: 2, fill: '#27272A' },
    { x: 14, y: 4, w: 3, h: 2, fill: '#27272A' },
    // Neck & Face (deep rich brown)
    { x: 8, y: 6, w: 8, h: 9, fill: '#6B3E26' },
    { x: 8, y: 12, w: 8, h: 3, fill: '#57311D' },
    { x: 10, y: 15, w: 4, h: 2, fill: '#57311D' },
    // Cyan glowing visor glasses
    { x: 7, y: 8, w: 10, h: 3, fill: '#0F172A' },
    { x: 8, y: 9, w: 3, h: 2, fill: '#38BDF8' },
    { x: 13, y: 9, w: 3, h: 2, fill: '#38BDF8' },
    { x: 9, y: 9, w: 1, h: 1, fill: '#E0F2FE' },
    { x: 14, y: 9, w: 1, h: 1, fill: '#E0F2FE' },
    // Smile
    { x: 10, y: 13, w: 4, h: 1, fill: '#F8FAFC' },
    // Lab coat & cyan collar
    { x: 5, y: 17, w: 14, h: 7, fill: '#E2E8F0' },
    { x: 9, y: 17, w: 6, h: 7, fill: '#0284C7' },
    { x: 10, y: 17, w: 4, h: 5, fill: '#0EA5E9' },
    { x: 7, y: 17, w: 2, h: 4, fill: '#CBD5E1' },
    { x: 15, y: 17, w: 2, h: 4, fill: '#CBD5E1' },
    { x: 6, y: 20, w: 2, h: 1, fill: '#38BDF8' },
  ],

  // 2. East Asian male researcher, tied-back long dark hair, dark lab coat & headphones
  scientist_02: [
    { x: 0, y: 0, w: 24, h: 24, fill: '#091124' },
    // Hair bun & swept bangs
    { x: 10, y: 1, w: 4, h: 3, fill: '#0F172A' },
    { x: 7, y: 4, w: 10, h: 4, fill: '#0F172A' },
    { x: 8, y: 4, w: 5, h: 2, fill: '#1E293B' },
    // Face & Neck
    { x: 8, y: 7, w: 8, h: 8, fill: '#F3D2B3' },
    { x: 8, y: 13, w: 8, h: 2, fill: '#E0B48F' },
    { x: 10, y: 15, w: 4, h: 2, fill: '#E0B48F' },
    // Headphones band & earcups
    { x: 7, y: 3, w: 10, h: 2, fill: '#475569' },
    { x: 6, y: 8, w: 2, h: 4, fill: '#334155' },
    { x: 16, y: 8, w: 2, h: 4, fill: '#334155' },
    { x: 6, y: 9, w: 1, h: 2, fill: '#38BDF8' },
    { x: 17, y: 9, w: 1, h: 2, fill: '#38BDF8' },
    // Eyes & expression
    { x: 9, y: 10, w: 2, h: 1, fill: '#0F172A' },
    { x: 13, y: 10, w: 2, h: 1, fill: '#0F172A' },
    { x: 11, y: 13, w: 3, h: 1, fill: '#9A6B52' },
    // Dark lab coat + cyan turtleneck
    { x: 4, y: 17, w: 16, h: 7, fill: '#1E293B' },
    { x: 9, y: 17, w: 6, h: 7, fill: '#0F172A' },
    { x: 10, y: 17, w: 4, h: 3, fill: '#38BDF8' },
    { x: 6, y: 18, w: 2, h: 5, fill: '#334155' },
    { x: 16, y: 18, w: 2, h: 5, fill: '#334155' },
  ],

  // 3. South Asian female researcher, long braid, particle scanner mask
  scientist_03: [
    { x: 0, y: 0, w: 24, h: 24, fill: '#0B1326' },
    // Dark hair & braid on right side
    { x: 7, y: 3, w: 10, h: 5, fill: '#111827' },
    { x: 6, y: 6, w: 12, h: 6, fill: '#111827' },
    { x: 16, y: 11, w: 3, h: 8, fill: '#111827' },
    { x: 17, y: 12, w: 1, h: 2, fill: '#374151' },
    { x: 17, y: 15, w: 1, h: 2, fill: '#374151' },
    { x: 16, y: 19, w: 2, h: 2, fill: '#22D3EE' },
    // Face & Neck (warm South Asian brown)
    { x: 8, y: 6, w: 8, h: 9, fill: '#B5764A' },
    { x: 10, y: 15, w: 4, h: 2, fill: '#8F5731' },
    // Bindi / forehead sensor dot + expressive eyes
    { x: 11, y: 7, w: 2, h: 1, fill: '#22D3EE' },
    { x: 9, y: 9, w: 2, h: 2, fill: '#0F172A' },
    { x: 13, y: 9, w: 2, h: 2, fill: '#0F172A' },
    { x: 9, y: 9, w: 1, h: 1, fill: '#FFFFFF' },
    { x: 13, y: 9, w: 1, h: 1, fill: '#FFFFFF' },
    // Particle scanner mask over lower face
    { x: 8, y: 11, w: 8, h: 4, fill: '#1E293B' },
    { x: 9, y: 12, w: 6, h: 2, fill: '#0E7490' },
    { x: 10, y: 12, w: 4, h: 1, fill: '#22D3EE' },
    // Suit
    { x: 5, y: 17, w: 14, h: 7, fill: '#0F172A' },
    { x: 7, y: 17, w: 10, h: 7, fill: '#1E293B' },
    { x: 10, y: 18, w: 4, h: 4, fill: '#22D3EE', opacity: 0.8 },
  ],

  // 4. White bearded male researcher, amber sci-fi goggles
  scientist_04: [
    { x: 0, y: 0, w: 24, h: 24, fill: '#111428' },
    // Brown hair
    { x: 7, y: 3, w: 10, h: 4, fill: '#78350F' },
    { x: 8, y: 3, w: 6, h: 2, fill: '#92400E' },
    // Face & Beard
    { x: 8, y: 6, w: 8, h: 8, fill: '#FBD7C4' },
    { x: 8, y: 11, w: 8, h: 5, fill: '#78350F' },
    { x: 9, y: 12, w: 6, h: 3, fill: '#92400E' },
    { x: 10, y: 12, w: 4, h: 1, fill: '#FBD7C4' },
    // Amber Sci-Fi Goggles (on eyes)
    { x: 6, y: 7, w: 12, h: 4, fill: '#334155' },
    { x: 8, y: 8, w: 3, h: 2, fill: '#F59E0B' },
    { x: 13, y: 8, w: 3, h: 2, fill: '#F59E0B' },
    { x: 8, y: 8, w: 1, h: 1, fill: '#FEF08A' },
    { x: 13, y: 8, w: 1, h: 1, fill: '#FEF08A' },
    // Jacket & lab strap
    { x: 4, y: 17, w: 16, h: 7, fill: '#475569' },
    { x: 8, y: 17, w: 8, h: 7, fill: '#CBD5E1' },
    { x: 6, y: 17, w: 2, h: 7, fill: '#D97706' },
    { x: 16, y: 17, w: 2, h: 7, fill: '#D97706' },
  ],

  // 5. Latina female researcher, shoulder-length neon-purple hair, quantum ops suit
  scientist_05: [
    { x: 0, y: 0, w: 24, h: 24, fill: '#120826' },
    // Neon purple shoulder-length hair
    { x: 6, y: 3, w: 12, h: 5, fill: '#7E22CE' },
    { x: 5, y: 6, w: 3, h: 10, fill: '#9333EA' },
    { x: 16, y: 6, w: 3, h: 10, fill: '#9333EA' },
    { x: 8, y: 4, w: 8, h: 3, fill: '#A855F7' },
    // Face & Neck
    { x: 8, y: 6, w: 8, h: 9, fill: '#D89A6C' },
    { x: 10, y: 15, w: 4, h: 2, fill: '#B6784B' },
    // Eyes & Smile
    { x: 9, y: 9, w: 2, h: 2, fill: '#1E1B4B' },
    { x: 13, y: 9, w: 2, h: 2, fill: '#1E1B4B' },
    { x: 9, y: 9, w: 1, h: 1, fill: '#F0ABFC' },
    { x: 13, y: 9, w: 1, h: 1, fill: '#F0ABFC' },
    { x: 10, y: 13, w: 4, h: 1, fill: '#9D174D' },
    // Quantum ops suit
    { x: 5, y: 17, w: 14, h: 7, fill: '#1E1B4B' },
    { x: 9, y: 17, w: 6, h: 7, fill: '#312E81' },
    { x: 11, y: 18, w: 2, h: 4, fill: '#E879F9' },
    { x: 6, y: 18, w: 2, h: 2, fill: '#C084FC' },
    { x: 16, y: 18, w: 2, h: 2, fill: '#C084FC' },
  ],

  // 6. Dark-skinned male researcher, dreadlocks, energy armor
  scientist_06: [
    { x: 0, y: 0, w: 24, h: 24, fill: '#071422' },
    // Dreadlocks crown & sides
    { x: 6, y: 2, w: 2, h: 9, fill: '#1C1917' },
    { x: 9, y: 2, w: 2, h: 4, fill: '#292524' },
    { x: 12, y: 2, w: 2, h: 4, fill: '#1C1917' },
    { x: 15, y: 2, w: 3, h: 9, fill: '#292524' },
    { x: 5, y: 7, w: 2, h: 8, fill: '#1C1917' },
    { x: 17, y: 7, w: 2, h: 8, fill: '#1C1917' },
    // Face & Neck
    { x: 8, y: 6, w: 8, h: 9, fill: '#5C331D' },
    { x: 10, y: 15, w: 4, h: 2, fill: '#3E2111' },
    // Eyes & Goatee
    { x: 9, y: 9, w: 2, h: 2, fill: '#0F172A' },
    { x: 13, y: 9, w: 2, h: 2, fill: '#0F172A' },
    { x: 9, y: 9, w: 1, h: 1, fill: '#FFFFFF' },
    { x: 13, y: 9, w: 1, h: 1, fill: '#FFFFFF' },
    { x: 10, y: 13, w: 4, h: 2, fill: '#1C1917' },
    // Energy armor with glowing cyan core
    { x: 4, y: 16, w: 16, h: 8, fill: '#334155' },
    { x: 4, y: 16, w: 4, h: 3, fill: '#475569' },
    { x: 16, y: 16, w: 4, h: 3, fill: '#475569' },
    { x: 10, y: 18, w: 4, h: 4, fill: '#0284C7' },
    { x: 11, y: 19, w: 2, h: 2, fill: '#38BDF8' },
  ],

  // 7. East Asian female researcher, short bob hair, emerald smart glasses
  scientist_07: [
    { x: 0, y: 0, w: 24, h: 24, fill: '#071B1A' },
    // Bob hair silhouette
    { x: 6, y: 3, w: 12, h: 5, fill: '#0F172A' },
    { x: 6, y: 7, w: 2, h: 8, fill: '#0F172A' },
    { x: 16, y: 7, w: 2, h: 8, fill: '#0F172A' },
    { x: 8, y: 4, w: 8, h: 2, fill: '#1E293B' },
    // Face & Neck
    { x: 8, y: 6, w: 8, h: 9, fill: '#F5D6B8' },
    { x: 10, y: 15, w: 4, h: 2, fill: '#DFB690' },
    // Smart glasses (emerald lens HUD)
    { x: 8, y: 9, w: 8, h: 2, fill: '#064E3B' },
    { x: 8, y: 9, w: 3, h: 2, fill: '#10B981' },
    { x: 13, y: 9, w: 3, h: 2, fill: '#10B981' },
    { x: 9, y: 9, w: 1, h: 1, fill: '#D1FAE5' },
    { x: 14, y: 9, w: 1, h: 1, fill: '#D1FAE5' },
    // Subtle smile
    { x: 10, y: 13, w: 4, h: 1, fill: '#B45309' },
    // Sleek white-emerald lab jacket
    { x: 5, y: 17, w: 14, h: 7, fill: '#F1F5F9' },
    { x: 9, y: 17, w: 6, h: 7, fill: '#065F46' },
    { x: 11, y: 18, w: 2, h: 4, fill: '#34D399' },
  ],

  // 8. Mixed-race Non-binary researcher, silver undercut hair, cyber hood
  scientist_08: [
    { x: 0, y: 0, w: 24, h: 24, fill: '#140B24' },
    // Cyber hood outer frame
    { x: 5, y: 12, w: 14, h: 12, fill: '#312E81' },
    { x: 6, y: 14, w: 12, h: 10, fill: '#1E1B4B' },
    // Silver undercut swept hair
    { x: 7, y: 3, w: 10, h: 4, fill: '#E2E8F0' },
    { x: 9, y: 2, w: 7, h: 2, fill: '#F8FAFC' },
    { x: 7, y: 6, w: 1, h: 4, fill: '#64748B' },
    { x: 16, y: 6, w: 1, h: 4, fill: '#64748B' },
    // Face (warm mixed caramel)
    { x: 8, y: 6, w: 8, h: 9, fill: '#C68B59' },
    { x: 10, y: 15, w: 4, h: 2, fill: '#9E693D' },
    // Eyes & neon pink cheek stripe
    { x: 9, y: 9, w: 2, h: 2, fill: '#0F172A' },
    { x: 13, y: 9, w: 2, h: 2, fill: '#0F172A' },
    { x: 9, y: 9, w: 1, h: 1, fill: '#38BDF8' },
    { x: 13, y: 9, w: 1, h: 1, fill: '#38BDF8' },
    { x: 10, y: 13, w: 4, h: 1, fill: '#7C2D12' },
    // Pink trim on cyber hood
    { x: 6, y: 17, w: 2, h: 6, fill: '#F472B6' },
    { x: 16, y: 17, w: 2, h: 6, fill: '#F472B6' },
    { x: 10, y: 18, w: 4, h: 4, fill: '#38BDF8' },
  ],

  // 9. Elder professor with wild white hair, round spectacles, theoretical physicist coat
  scientist_09: [
    { x: 0, y: 0, w: 24, h: 24, fill: '#0D1322' },
    // Wild fluffy white hair
    { x: 4, y: 3, w: 16, h: 4, fill: '#F8FAFC' },
    { x: 5, y: 2, w: 14, h: 2, fill: '#FFFFFF' },
    { x: 4, y: 6, w: 4, h: 5, fill: '#E2E8F0' },
    { x: 16, y: 6, w: 4, h: 5, fill: '#E2E8F0' },
    // Face & Neck
    { x: 8, y: 6, w: 8, h: 9, fill: '#F2CBB6' },
    { x: 10, y: 15, w: 4, h: 2, fill: '#D9AE97' },
    // White mustache & round glasses
    { x: 8, y: 9, w: 3, h: 2, fill: '#0F172A' },
    { x: 13, y: 9, w: 3, h: 2, fill: '#0F172A' },
    { x: 11, y: 9, w: 2, h: 1, fill: '#94A3B8' },
    { x: 9, y: 9, w: 1, h: 1, fill: '#BAE6FD' },
    { x: 14, y: 9, w: 1, h: 1, fill: '#BAE6FD' },
    { x: 9, y: 12, w: 6, h: 2, fill: '#F8FAFC' },
    // Professor blazer + bowtie/collar
    { x: 5, y: 17, w: 14, h: 7, fill: '#475569' },
    { x: 9, y: 17, w: 6, h: 7, fill: '#E2E8F0' },
    { x: 10, y: 17, w: 4, h: 2, fill: '#F59E0B' },
    { x: 11, y: 19, w: 2, h: 5, fill: '#1E293B' },
  ],

  // 10. Translucent glowing cyan-violet Quantum Energy Being (Unlocked LV 50 or Planck Hit)
  quantum_entity_10: [
    { x: 0, y: 0, w: 24, h: 24, fill: '#050814' },
    // Ambient quantum aura pixels
    { x: 4, y: 4, w: 2, h: 2, fill: '#38BDF8', opacity: 0.5 },
    { x: 18, y: 5, w: 2, h: 2, fill: '#C084FC', opacity: 0.5 },
    { x: 3, y: 13, w: 1, h: 2, fill: '#FACC15', opacity: 0.7 },
    { x: 19, y: 14, w: 2, h: 2, fill: '#38BDF8', opacity: 0.6 },
    // Translucent cosmic head & halo
    { x: 8, y: 3, w: 8, h: 2, fill: '#7C3AED', opacity: 0.75 },
    { x: 7, y: 5, w: 10, h: 9, fill: '#38BDF8', opacity: 0.65 },
    { x: 8, y: 6, w: 8, h: 7, fill: '#A855F7', opacity: 0.75 },
    { x: 9, y: 7, w: 6, h: 5, fill: '#E0F2FE', opacity: 0.85 },
    // Glowing pure photon eyes
    { x: 9, y: 9, w: 2, h: 2, fill: '#FFFFFF' },
    { x: 13, y: 9, w: 2, h: 2, fill: '#FFFFFF' },
    // Energy neck & astral shoulders
    { x: 10, y: 14, w: 4, h: 2, fill: '#38BDF8', opacity: 0.8 },
    { x: 5, y: 16, w: 14, h: 8, fill: '#6D28D9', opacity: 0.7 },
    { x: 7, y: 17, w: 10, h: 7, fill: '#0EA5E9', opacity: 0.65 },
    { x: 10, y: 18, w: 4, h: 4, fill: '#FACC15' },
    { x: 11, y: 19, w: 2, h: 2, fill: '#FFFFFF' },
  ],

  // 11. Chrono Walker (Temporal hood + asymmetric cyan/gold chrono visor + hourglass core)
  chrono_walker_11: [
    { x: 0, y: 0, w: 24, h: 24, fill: '#061420' },
    { x: 3, y: 3, w: 2, h: 1, fill: '#22D3EE', opacity: 0.6 },
    { x: 19, y: 4, w: 2, h: 2, fill: '#FACC15', opacity: 0.5 },
    // Temporal cowl/hood
    { x: 6, y: 2, w: 12, h: 4, fill: '#0E7490' },
    { x: 5, y: 4, w: 14, h: 11, fill: '#155E75' },
    { x: 7, y: 3, w: 10, h: 2, fill: '#22D3EE' },
    // Shadowed inner face + chrono visor
    { x: 7, y: 6, w: 10, h: 9, fill: '#09111E' },
    { x: 8, y: 9, w: 3, h: 2, fill: '#22D3EE' },
    { x: 13, y: 9, w: 3, h: 2, fill: '#FACC15' },
    { x: 9, y: 9, w: 1, h: 1, fill: '#FFFFFF' },
    { x: 14, y: 9, w: 1, h: 1, fill: '#FEF08A' },
    // Temporal scarf & suit
    { x: 5, y: 15, w: 14, h: 3, fill: '#164E63' },
    { x: 7, y: 15, w: 10, h: 2, fill: '#F59E0B' },
    { x: 4, y: 18, w: 16, h: 6, fill: '#0F172A' },
    { x: 10, y: 18, w: 4, h: 5, fill: '#0891B2' },
    { x: 11, y: 19, w: 2, h: 1, fill: '#FEF08A' },
    { x: 11, y: 21, w: 2, h: 1, fill: '#22D3EE' },
  ],

  // 12. Void Watcher (Obsidian hooded sentinel with single luminous violet-gold event horizon eye)
  void_watcher_12: [
    { x: 0, y: 0, w: 24, h: 24, fill: '#070312' },
    { x: 3, y: 5, w: 2, h: 1, fill: '#A855F7', opacity: 0.6 },
    { x: 19, y: 6, w: 2, h: 1, fill: '#C084FC', opacity: 0.6 },
    // Void Halo
    { x: 7, y: 1, w: 10, h: 2, fill: '#6B21A8', opacity: 0.7 },
    // Obsidian Hood
    { x: 5, y: 3, w: 14, h: 13, fill: '#1E1B4B' },
    { x: 6, y: 4, w: 12, h: 11, fill: '#09061A' },
    { x: 5, y: 4, w: 1, h: 11, fill: '#7E22CE' },
    { x: 18, y: 4, w: 1, h: 11, fill: '#7E22CE' },
    // Single Singularity Eye Slit
    { x: 8, y: 9, w: 8, h: 2, fill: '#581C87' },
    { x: 10, y: 8, w: 4, h: 4, fill: '#C084FC' },
    { x: 11, y: 9, w: 2, h: 2, fill: '#FACC15' },
    // Mantle
    { x: 4, y: 16, w: 16, h: 8, fill: '#0F0A24' },
    { x: 6, y: 16, w: 12, h: 2, fill: '#7E22CE' },
    { x: 10, y: 18, w: 4, h: 5, fill: '#312E81' },
    { x: 11, y: 19, w: 2, h: 2, fill: '#F472B6' },
  ],

  // 13. Quantum Cyborg (Chrome steel cranial plating + crimson-cyan visor + circuit jaw)
  quantum_cyborg_13: [
    { x: 0, y: 0, w: 24, h: 24, fill: '#09101D' },
    // Antenna & Chrome Skull
    { x: 6, y: 3, w: 1, h: 5, fill: '#38BDF8' },
    { x: 8, y: 3, w: 8, h: 12, fill: '#CBD5E1' },
    { x: 9, y: 3, w: 6, h: 3, fill: '#F8FAFC' },
    { x: 7, y: 6, w: 1, h: 7, fill: '#64748B' },
    { x: 16, y: 6, w: 1, h: 7, fill: '#64748B' },
    // Dual-spectrum Cybernetic Visor
    { x: 8, y: 8, w: 8, h: 3, fill: '#0F172A' },
    { x: 9, y: 9, w: 4, h: 2, fill: '#EF4444' },
    { x: 13, y: 9, w: 2, h: 2, fill: '#38BDF8' },
    { x: 9, y: 9, w: 1, h: 1, fill: '#FCA5A5' },
    // Circuit Jaw & Vent
    { x: 9, y: 12, w: 6, h: 3, fill: '#475569' },
    { x: 10, y: 13, w: 4, h: 1, fill: '#38BDF8' },
    { x: 10, y: 15, w: 4, h: 2, fill: '#334155' },
    // Titanium Chassis Shoulders
    { x: 4, y: 17, w: 16, h: 7, fill: '#475569' },
    { x: 6, y: 17, w: 12, h: 7, fill: '#1E293B' },
    { x: 10, y: 18, w: 4, h: 4, fill: '#0EA5E9' },
    { x: 11, y: 19, w: 2, h: 2, fill: '#FFFFFF' },
  ],

  // 14. Dark Alchemist (Plum robe, golden alchemical monocle, glowing Planck elixir emblem)
  dark_alchemist_14: [
    { x: 0, y: 0, w: 24, h: 24, fill: '#13071E' },
    // Pointed/layered Alchemist Hood
    { x: 9, y: 1, w: 6, h: 2, fill: '#701A75' },
    { x: 6, y: 3, w: 12, h: 4, fill: '#581C87' },
    { x: 5, y: 6, w: 14, h: 9, fill: '#3B0764' },
    // Face inside hood
    { x: 8, y: 6, w: 8, h: 8, fill: '#9A6B52' },
    { x: 9, y: 9, w: 2, h: 2, fill: '#F8FAFC' },
    // Golden Alchemist Monocle
    { x: 12, y: 8, w: 4, h: 4, fill: '#FACC15' },
    { x: 13, y: 9, w: 2, h: 2, fill: '#F472B6' },
    // Dark beard/mask collar
    { x: 8, y: 12, w: 8, h: 3, fill: '#1F122B' },
    // Robe & Elixir Crest
    { x: 4, y: 16, w: 16, h: 8, fill: '#4A044E' },
    { x: 7, y: 16, w: 10, h: 8, fill: '#2E1065' },
    { x: 10, y: 17, w: 4, h: 1, fill: '#FACC15' },
    { x: 10, y: 19, w: 4, h: 3, fill: '#EC4899' },
    { x: 11, y: 20, w: 2, h: 1, fill: '#FEF08A' },
  ],

  // 15. Probability King (Royal crimson-gold crown, high-roller visor, diamond crest)
  probability_king_15: [
    { x: 0, y: 0, w: 24, h: 24, fill: '#160916' },
    // Golden Pixel Crown
    { x: 7, y: 1, w: 2, h: 3, fill: '#FACC15' },
    { x: 11, y: 1, w: 2, h: 3, fill: '#FEF08A' },
    { x: 15, y: 1, w: 2, h: 3, fill: '#FACC15' },
    { x: 7, y: 3, w: 10, h: 2, fill: '#EAB308' },
    { x: 11, y: 3, w: 2, h: 1, fill: '#EF4444' },
    // Hair & Face
    { x: 7, y: 5, w: 10, h: 3, fill: '#1E293B' },
    { x: 8, y: 7, w: 8, h: 8, fill: '#E5B88B' },
    { x: 9, y: 9, w: 2, h: 2, fill: '#0F172A' },
    { x: 13, y: 9, w: 2, h: 2, fill: '#0F172A' },
    { x: 9, y: 9, w: 1, h: 1, fill: '#FACC15' },
    { x: 13, y: 9, w: 1, h: 1, fill: '#FACC15' },
    { x: 10, y: 13, w: 4, h: 1, fill: '#991B1B' },
    // Royal Crimson Suit + Gold Lapels
    { x: 4, y: 16, w: 16, h: 8, fill: '#991B1B' },
    { x: 8, y: 16, w: 8, h: 8, fill: '#F8FAFC' },
    { x: 7, y: 16, w: 2, h: 6, fill: '#FACC15' },
    { x: 15, y: 16, w: 2, h: 6, fill: '#FACC15' },
    { x: 11, y: 17, w: 2, h: 4, fill: '#EF4444' },
    { x: 10, y: 18, w: 4, h: 2, fill: '#10B981' },
  ],

  // 16. Horizon Warden (White-gold sentinel armor & blazing golden V-visor)
  horizon_warden_16: [
    { x: 0, y: 0, w: 24, h: 24, fill: '#0B0617' },
    // Sentinel Crest & Helmet
    { x: 11, y: 1, w: 2, h: 3, fill: '#FACC15' },
    { x: 7, y: 3, w: 10, h: 11, fill: '#E2E8F0' },
    { x: 8, y: 3, w: 8, h: 2, fill: '#FFFFFF' },
    { x: 6, y: 5, w: 2, h: 7, fill: '#94A3B8' },
    { x: 16, y: 5, w: 2, h: 7, fill: '#94A3B8' },
    // Blazing Gold V-Visor
    { x: 8, y: 7, w: 8, h: 4, fill: '#0F172A' },
    { x: 8, y: 8, w: 3, h: 2, fill: '#FACC15' },
    { x: 13, y: 8, w: 3, h: 2, fill: '#FACC15' },
    { x: 11, y: 9, w: 2, h: 2, fill: '#FEF08A' },
    // Heavy Warden Pauldrons & Chest
    { x: 3, y: 15, w: 18, h: 9, fill: '#1E1B4B' },
    { x: 3, y: 15, w: 4, h: 4, fill: '#FACC15' },
    { x: 17, y: 15, w: 4, h: 4, fill: '#FACC15' },
    { x: 8, y: 16, w: 8, h: 8, fill: '#F1F5F9' },
    { x: 10, y: 18, w: 4, h: 4, fill: '#A855F7' },
    { x: 11, y: 19, w: 2, h: 2, fill: '#FEF08A' },
  ],

  // 17. Pure Singularity (Ascended white-gold radiant astral consciousness)
  pure_singularity_17: [
    { x: 0, y: 0, w: 24, h: 24, fill: '#070414' },
    // Radiant Halo Ring
    { x: 7, y: 1, w: 10, h: 1, fill: '#FEF08A' },
    { x: 5, y: 2, w: 2, h: 2, fill: '#FACC15' },
    { x: 17, y: 2, w: 2, h: 2, fill: '#FACC15' },
    // Pure White-Gold Astral Head
    { x: 8, y: 4, w: 8, h: 10, fill: '#FFFFFF' },
    { x: 7, y: 6, w: 10, h: 6, fill: '#FEF9C3' },
    { x: 9, y: 5, w: 6, h: 8, fill: '#FFFFFF' },
    // Third-Eye Singularity Star + Photon Eyes
    { x: 11, y: 6, w: 2, h: 2, fill: '#A855F7' },
    { x: 9, y: 9, w: 2, h: 2, fill: '#38BDF8' },
    { x: 13, y: 9, w: 2, h: 2, fill: '#38BDF8' },
    // Floating Astral Body & Starburst Core
    { x: 10, y: 14, w: 4, h: 2, fill: '#FEF08A' },
    { x: 5, y: 16, w: 14, h: 8, fill: '#7C3AED', opacity: 0.75 },
    { x: 7, y: 16, w: 10, h: 8, fill: '#FACC15', opacity: 0.8 },
    { x: 9, y: 18, w: 6, h: 5, fill: '#FFFFFF' },
    { x: 11, y: 19, w: 2, h: 2, fill: '#38BDF8' },
  ],

  // 18. Cosmic Architect (Celestial astrolabe ring + nebula visage + golden geometric mantle)
  cosmic_architect_18: [
    { x: 0, y: 0, w: 24, h: 24, fill: '#040615' },
    // Outer Astrolabe Celestial Arcs
    { x: 4, y: 2, w: 16, h: 1, fill: '#FACC15' },
    { x: 3, y: 3, w: 2, h: 10, fill: '#F59E0B' },
    { x: 19, y: 3, w: 2, h: 10, fill: '#F59E0B' },
    { x: 11, y: 1, w: 2, h: 2, fill: '#FFFFFF' },
    { x: 2, y: 7, w: 2, h: 2, fill: '#38BDF8' },
    { x: 20, y: 7, w: 2, h: 2, fill: '#F472B6' },
    // Nebula Visage
    { x: 7, y: 5, w: 10, h: 10, fill: '#312E81' },
    { x: 8, y: 6, w: 8, h: 8, fill: '#6D28D9' },
    { x: 9, y: 7, w: 6, h: 6, fill: '#0F172A' },
    // Celestial Starlight Eyes & Crown Dot
    { x: 11, y: 7, w: 2, h: 1, fill: '#FACC15' },
    { x: 9, y: 9, w: 2, h: 2, fill: '#22D3EE' },
    { x: 13, y: 9, w: 2, h: 2, fill: '#F472B6' },
    { x: 10, y: 12, w: 4, h: 1, fill: '#FEF08A' },
    // Architect Nebula Mantle & Prism Core
    { x: 4, y: 16, w: 16, h: 8, fill: '#1E1B4B' },
    { x: 5, y: 16, w: 14, h: 2, fill: '#FACC15' },
    { x: 8, y: 18, w: 8, h: 6, fill: '#0EA5E9' },
    { x: 10, y: 19, w: 4, h: 4, fill: '#F472B6' },
    { x: 11, y: 20, w: 2, h: 2, fill: '#FFFFFF' },
  ],

  // 19. Quantum Sovereign (Shop Exclusive: Obsidian-gold guardian with cyan singularity visor)
  quantum_sovereign_19: [
    { x: 0, y: 0, w: 24, h: 24, fill: '#060816' },
    // Ambient gold & cyan quantum stardust
    { x: 2, y: 3, w: 2, h: 1, fill: '#FACC15', opacity: 0.7 },
    { x: 20, y: 4, w: 2, h: 1, fill: '#38BDF8', opacity: 0.75 },
    { x: 3, y: 12, w: 1, h: 2, fill: '#38BDF8', opacity: 0.65 },
    { x: 20, y: 13, w: 1, h: 2, fill: '#FACC15', opacity: 0.65 },
    // Radiant Sovereign Crown & Gold Crest
    { x: 11, y: 1, w: 2, h: 2, fill: '#38BDF8' },
    { x: 7, y: 2, w: 2, h: 2, fill: '#FACC15' },
    { x: 15, y: 2, w: 2, h: 2, fill: '#FACC15' },
    { x: 6, y: 3, w: 12, h: 2, fill: '#EAB308' },
    { x: 9, y: 3, w: 6, h: 1, fill: '#FEF08A' },
    // Obsidian Sovereign Helm & Gilded Trim
    { x: 6, y: 5, w: 12, h: 10, fill: '#0F172A' },
    { x: 7, y: 5, w: 10, h: 2, fill: '#1E293B' },
    { x: 6, y: 6, w: 1, h: 8, fill: '#FACC15' },
    { x: 17, y: 6, w: 1, h: 8, fill: '#FACC15' },
    // Luminous Singularity Visor (Cyan-Gold Fusion)
    { x: 7, y: 8, w: 10, h: 3, fill: '#020617' },
    { x: 8, y: 8, w: 3, h: 2, fill: '#38BDF8' },
    { x: 13, y: 8, w: 3, h: 2, fill: '#38BDF8' },
    { x: 11, y: 8, w: 2, h: 2, fill: '#FEF08A' },
    { x: 9, y: 8, w: 1, h: 1, fill: '#FFFFFF' },
    { x: 14, y: 8, w: 1, h: 1, fill: '#FFFFFF' },
    // Chin plate & gold jawline
    { x: 8, y: 12, w: 8, h: 3, fill: '#1E293B' },
    { x: 10, y: 13, w: 4, h: 1, fill: '#FACC15' },
    { x: 10, y: 15, w: 4, h: 2, fill: '#0F172A' },
    // Gilded Obsidian Mantle & Sovereign Quantum Core
    { x: 3, y: 16, w: 18, h: 8, fill: '#0F172A' },
    { x: 3, y: 16, w: 4, h: 3, fill: '#FACC15' },
    { x: 17, y: 16, w: 4, h: 3, fill: '#FACC15' },
    { x: 4, y: 17, w: 2, h: 1, fill: '#FEF08A' },
    { x: 18, y: 17, w: 2, h: 1, fill: '#FEF08A' },
    { x: 7, y: 17, w: 10, h: 7, fill: '#1E1B4B' },
    { x: 9, y: 18, w: 6, h: 5, fill: '#0284C7' },
    { x: 10, y: 19, w: 4, h: 3, fill: '#38BDF8' },
    { x: 11, y: 20, w: 2, h: 1, fill: '#FEF08A' },
  ],

  // 20. Santa Researcher (Christmas 2027 Free Pack: restrained static pixel Santa)
  christmas_santa_avatar: [
    // Deep pine-night lab backdrop
    { x: 0, y: 0, w: 24, h: 24, fill: '#071512' },
    // Subtle pixel snowfall flecks
    { x: 2, y: 3, w: 1, h: 1, fill: '#E2E8F0', opacity: 0.55 },
    { x: 20, y: 5, w: 1, h: 1, fill: '#E2E8F0', opacity: 0.45 },
    { x: 3, y: 14, w: 1, h: 1, fill: '#BAE6FD', opacity: 0.4 },
    { x: 21, y: 13, w: 1, h: 1, fill: '#E2E8F0', opacity: 0.4 },
    // Santa hat (crimson body + tilted tip + white pom-pom)
    { x: 8, y: 1, w: 7, h: 2, fill: '#DC2626' },
    { x: 15, y: 2, w: 3, h: 2, fill: '#B91C1C' },
    { x: 17, y: 4, w: 2, h: 2, fill: '#F8FAFC' },
    { x: 7, y: 3, w: 9, h: 2, fill: '#EF4444' },
    { x: 6, y: 5, w: 12, h: 2, fill: '#F8FAFC' },
    { x: 6, y: 6, w: 12, h: 1, fill: '#E2E8F0' },
    // Face & warm cheeks
    { x: 8, y: 7, w: 8, h: 6, fill: '#F5C9A8' },
    { x: 8, y: 10, w: 2, h: 1, fill: '#F4A6A6', opacity: 0.65 },
    { x: 14, y: 10, w: 2, h: 1, fill: '#F4A6A6', opacity: 0.65 },
    // Crisp dark eyes with tiny highlight
    { x: 9, y: 8, w: 2, h: 2, fill: '#0F172A' },
    { x: 13, y: 8, w: 2, h: 2, fill: '#0F172A' },
    { x: 9, y: 8, w: 1, h: 1, fill: '#FFFFFF' },
    { x: 13, y: 8, w: 1, h: 1, fill: '#FFFFFF' },
    // Cozy round glasses rim (subtle gold lab accent)
    { x: 11, y: 9, w: 2, h: 1, fill: '#B45309' },
    // White mustache & fluffy pixel beard
    { x: 7, y: 11, w: 10, h: 2, fill: '#FFFFFF' },
    { x: 7, y: 13, w: 10, h: 3, fill: '#F1F5F9' },
    { x: 9, y: 16, w: 6, h: 1, fill: '#CBD5E1' },
    // Rosy smile peeking subtly under mustache
    { x: 11, y: 11, w: 2, h: 1, fill: '#E11D48', opacity: 0.65 },
    // Crimson Santa coat shoulders
    { x: 4, y: 17, w: 16, h: 7, fill: '#DC2626' },
    { x: 4, y: 17, w: 2, h: 7, fill: '#B91C1C' },
    { x: 18, y: 17, w: 2, h: 7, fill: '#B91C1C' },
    // White fur coat trim
    { x: 11, y: 17, w: 2, h: 7, fill: '#F8FAFC' },
    // Belt & modest gold buckle
    { x: 4, y: 21, w: 16, h: 2, fill: '#1E293B' },
    { x: 10, y: 21, w: 4, h: 2, fill: '#D97706' },
    { x: 11, y: 21, w: 2, h: 2, fill: '#FDE68A' },
    // Tiny emerald lab pin
    { x: 7, y: 18, w: 2, h: 2, fill: '#10B981' },
  ],
};

export function getPixelAvatarSvgMarkup(avatarId: PixelAvatarId, pixelSize = 144): string {
  const rects = AVATAR_RECTS[avatarId]
    .map((r) => {
      const opacityAttr = r.opacity !== undefined ? ` fill-opacity="${r.opacity}"` : '';
      return `<rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" fill="${r.fill}"${opacityAttr}/>`;
    })
    .join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${pixelSize}" height="${pixelSize}" viewBox="0 0 24 24" shape-rendering="crispEdges">${rects}</svg>`;
}

interface PixelAvatarProps {
  avatarId: PixelAvatarId;
  className?: string;
  inFrame?: boolean;
}

export const QuantumSovereignAura: React.FC<{ className?: string }> = ({
  className = '-inset-[26%]',
}) => (
  <span
    aria-hidden="true"
    className={`pointer-events-none absolute ${className} flex items-center justify-center`}
  >
    <span
      className="absolute inset-[14%] animate-sovereign-core"
      style={{
        background:
          'radial-gradient(circle, rgba(250,204,21,0.34) 0%, rgba(56,189,248,0.22) 45%, transparent 72%)',
      }}
    />
    <svg
      viewBox="0 0 64 64"
      className="absolute inset-0 w-full h-full animate-sovereign-burst-a"
    >
      <g transform="translate(32 32)">
        {[
          { angle: 0, fill: '#FACC15' },
          { angle: 45, fill: '#38BDF8' },
          { angle: 90, fill: '#FEF08A' },
          { angle: 135, fill: '#38BDF8' },
          { angle: 180, fill: '#FACC15' },
          { angle: 225, fill: '#7DD3FC' },
          { angle: 270, fill: '#FEF08A' },
          { angle: 315, fill: '#38BDF8' },
        ].map((ray, i) => (
          <polygon
            key={i}
            points="-1.1,-10 1.1,-10 0.35,-30 -0.35,-30"
            fill={ray.fill}
            fillOpacity={0.85}
            transform={`rotate(${ray.angle})`}
          />
        ))}
      </g>
    </svg>
    <svg
      viewBox="0 0 64 64"
      className="absolute inset-0 w-full h-full animate-sovereign-burst-b"
    >
      <g transform="translate(32 32)">
        {[
          { angle: 22.5, fill: '#38BDF8' },
          { angle: 67.5, fill: '#FACC15' },
          { angle: 112.5, fill: '#7DD3FC' },
          { angle: 157.5, fill: '#FEF08A' },
          { angle: 202.5, fill: '#38BDF8' },
          { angle: 247.5, fill: '#FACC15' },
          { angle: 292.5, fill: '#7DD3FC' },
          { angle: 337.5, fill: '#FEF08A' },
        ].map((ray, i) => (
          <polygon
            key={i}
            points="-0.9,-11 0.9,-11 0.25,-28 -0.25,-28"
            fill={ray.fill}
            fillOpacity={0.78}
            transform={`rotate(${ray.angle})`}
          />
        ))}
      </g>
    </svg>
  </span>
);

export const PixelAvatar: React.FC<PixelAvatarProps> = ({
  avatarId,
  className = 'w-16 h-16',
  inFrame = false,
}) => {
  const rects = AVATAR_RECTS[avatarId];
  const isExclusive = avatarId === 'quantum_sovereign_19';

  if (!isExclusive) {
    return (
      <svg
        viewBox="0 0 24 24"
        shapeRendering="crispEdges"
        className={className}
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
    );
  }

  // Split quantum_sovereign_19: [0] backdrop, [1..4] ambient pixel dust, [5..] character
  const dustA = [rects[1], rects[4]];
  const dustB = [rects[2], rects[3]];
  const bodyRects = rects.slice(5);

  return (
    <span className={`relative inline-block ${className}`}>
      {!inFrame && (
        <>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0 bg-[#060816]"
          />
          <QuantumSovereignAura className="-inset-[26%] z-[2]" />
        </>
      )}

      {/* Clipped 24x24 stage for floating character, pulsing crown/visor, and alternating dust */}
      <span className="relative z-10 block w-full h-full overflow-hidden">
        {/* Character body floating smoothly -2px to 2px */}
        <span className="block w-full h-full animate-sovereign-float">
          <svg
            viewBox="0 0 24 24"
            shapeRendering="crispEdges"
            className="w-full h-full"
            aria-hidden="true"
          >
            {bodyRects.map((r, idx) => (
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

            {/* Gold crown + cyan crest rhythmic glow */}
            <g className="animate-sovereign-crown">
              <rect x={11} y={1} width={2} height={2} fill="#BAE6FD" />
              <rect x={7} y={2} width={2} height={2} fill="#FEF9C3" />
              <rect x={15} y={2} width={2} height={2} fill="#FEF9C3" />
              <rect x={9} y={3} width={6} height={1} fill="#FFFFFF" />
            </g>

            {/* Cyan singularity visor rhythmic blink/glow */}
            <g>
              <rect x={8} y={8} width={3} height={2} fill="#0284C7" />
              <rect x={13} y={8} width={3} height={2} fill="#0284C7" />
              <g className="animate-sovereign-visor">
                <rect x={8} y={8} width={3} height={2} fill="#38BDF8" />
                <rect x={13} y={8} width={3} height={2} fill="#38BDF8" />
                <rect x={11} y={8} width={2} height={2} fill="#FEF9C3" />
                <rect x={9} y={8} width={1} height={1} fill="#FFFFFF" />
                <rect x={14} y={8} width={1} height={1} fill="#FFFFFF" />
              </g>
            </g>
          </svg>
        </span>

        {/* Alternating pixel stardust layers */}
        <svg
          viewBox="0 0 24 24"
          shapeRendering="crispEdges"
          className="pointer-events-none absolute inset-0 w-full h-full animate-sovereign-dust-a"
          aria-hidden="true"
        >
          {dustA.map((r, idx) => (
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

        <svg
          viewBox="0 0 24 24"
          shapeRendering="crispEdges"
          className="pointer-events-none absolute inset-0 w-full h-full animate-sovereign-dust-b"
          aria-hidden="true"
        >
          {dustB.map((r, idx) => (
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
      </span>
    </span>
  );
};
