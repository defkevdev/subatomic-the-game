import React, { useEffect, useState } from 'react';
import { DiveDirection, Language } from '../types/game';

export type LandmarkBandId =
  | 'skyscraper'
  | 'human'
  | 'sand'
  | 'hair'
  | 'blood_cell'
  | 'dna_virus'
  | 'hydrogen_atom'
  | 'quantum_quarks';

export interface ScaleLandmarkBand {
  id: LandmarkBandId;
  minExp: number;
  maxExp: number;
  rangeLabel: string;
  shortTh: string;
  shortEn: string;
  shortZh: string;
  labelTh: string;
  labelEn: string;
  labelZh: string;
  accentHex: string;
}

/**
 * 8 Depth-Matched Pixel Art Scale Landmark Bands
 * Formula in SUBATOMIC: meters = 10^(3 - scaleExponent)
 *   0  -> 1 km
 *   2  -> 10 m
 *   4  -> 10 cm
 *   6  -> 1 mm
 *   8  -> 10 µm
 *   9  -> 1 µm
 *   11 -> 10 nm
 *   13 -> 0.1 nm
 */
export const SCALE_LANDMARK_BANDS: ScaleLandmarkBand[] = [
  {
    id: 'skyscraper',
    minExp: 0,
    maxExp: 2,
    rangeLabel: '1 km – 10 m',
    shortTh: 'ตึกระฟ้า & หอส่งสัญญาณ',
    shortEn: 'SKYSCRAPER & ANTENNA',
    shortZh: '摩天大楼与信号塔',
    labelTh: 'เทียบเท่า: ตึกระฟ้า & หอส่งสัญญาณ (~100 m)',
    labelEn: 'EQUIV: SKYSCRAPER & ANTENNA (~100 m)',
    labelZh: '参照尺度：摩天大楼与信号塔 (~100 m)',
    accentHex: '#38BDF8',
  },
  {
    id: 'human',
    minExp: 2,
    maxExp: 4,
    rangeLabel: '10 m – 10 cm',
    shortTh: 'ร่างมนุษย์ & ลูกบาศก์',
    shortEn: 'HUMAN & 1M CUBE',
    shortZh: '人体与标准立方体',
    labelTh: 'เทียบเท่า: ร่างมนุษย์ & ลูกบาศก์มาตรฐาน (~1.7 m)',
    labelEn: 'EQUIV: HUMAN SILHOUETTE & 1m CUBE (~1.7 m)',
    labelZh: '参照尺度：人体身高与标准立方体 (~1.7 m)',
    accentHex: '#22D3EE',
  },
  {
    id: 'sand',
    minExp: 4,
    maxExp: 6,
    rangeLabel: '10 cm – 1 mm',
    shortTh: 'เมล็ดทราย & ปลายเข็ม',
    shortEn: 'GRAIN OF SAND & NEEDLE',
    shortZh: '细沙粒与缝衣针尖',
    labelTh: 'เทียบเท่า: เมล็ดทราย & ปลายเข็ม (~1.5 mm)',
    labelEn: 'EQUIV: GRAIN OF SAND & NEEDLE TIP (~1.5 mm)',
    labelZh: '参照尺度：细沙粒与缝衣针尖 (~1.5 mm)',
    accentHex: '#34D399',
  },
  {
    id: 'hair',
    minExp: 6,
    maxExp: 8,
    rangeLabel: '1 mm – 10 µm',
    shortTh: 'เส้นผมมนุษย์ & เกสร',
    shortEn: 'HUMAN HAIR & POLLEN',
    shortZh: '人类发丝与花粉',
    labelTh: 'เทียบเท่า: เส้นผมมนุษย์ & ละอองเกสร (~70 µm)',
    labelEn: 'EQUIV: HUMAN HAIR & POLLEN (~70 µm)',
    labelZh: '参照尺度：人类发丝与花粉微粒 (~70 µm)',
    accentHex: '#818CF8',
  },
  {
    id: 'blood_cell',
    minExp: 8,
    maxExp: 9,
    rangeLabel: '10 µm – 1 µm',
    shortTh: 'เม็ดเลือดแดง & แบคทีเรีย',
    shortEn: 'RED BLOOD CELL',
    shortZh: '红细胞与细菌',
    labelTh: 'เทียบเท่า: เซลล์เม็ดเลือดแดง & แบคทีเรีย (~7 µm)',
    labelEn: 'EQUIV: RED BLOOD CELL & BACTERIA (~7 µm)',
    labelZh: '参照尺度：红细胞与杆状细菌 (~7 µm)',
    accentHex: '#F472B6',
  },
  {
    id: 'dna_virus',
    minExp: 9,
    maxExp: 11,
    rangeLabel: '1 µm – 10 nm',
    shortTh: 'เกลียว DNA & ไวรัส',
    shortEn: 'DNA HELIX & VIRUS',
    shortZh: 'DNA 双螺旋与病毒',
    labelTh: 'เทียบเท่า: เกลียว DNA & ไวรัสทรงเหลี่ยม (~2.5 nm)',
    labelEn: 'EQUIV: DNA HELIX & VIRAL CAPSID (~2.5 nm)',
    labelZh: '参照尺度：DNA 双螺旋与病毒衣壳 (~2.5 nm)',
    accentHex: '#C084FC',
  },
  {
    id: 'hydrogen_atom',
    minExp: 11,
    maxExp: 13,
    rangeLabel: '10 nm – 0.1 nm',
    shortTh: 'อะตอมไฮโดรเจน',
    shortEn: 'HYDROGEN ATOM',
    shortZh: '氢原子与轨道',
    labelTh: 'เทียบเท่า: อะตอมไฮโดรเจน & วงโคจร (~0.1 nm)',
    labelEn: 'EQUIV: HYDROGEN ATOM & ORBITALS (~0.1 nm)',
    labelZh: '参照尺度：氢原子与电子轨道 (~0.1 nm)',
    accentHex: '#38BDF8',
  },
  {
    id: 'quantum_quarks',
    minExp: 13,
    maxExp: Infinity,
    rangeLabel: '< 0.1 nm',
    shortTh: 'ควาร์ก & โครงข่ายควอนตัม',
    shortEn: 'QUARKS & QUANTUM GRID',
    shortZh: '夸克与量子网格',
    labelTh: 'เทียบเท่า: กลุ่มก้อนควาร์ก & โครงข่ายควอนตัม (< 0.1 nm)',
    labelEn: 'EQUIV: QUARKS & QUANTUM GRID (< 0.1 nm)',
    labelZh: '参照尺度：夸克粒子与量子网格 (< 0.1 nm)',
    accentHex: '#FACC15',
  },
];

export function getScaleLandmarkBand(scaleExponent: number): ScaleLandmarkBand {
  const safe = Math.max(0, scaleExponent);
  for (const band of SCALE_LANDMARK_BANDS) {
    if (safe >= band.minExp && safe < band.maxExp) {
      return band;
    }
  }
  return SCALE_LANDMARK_BANDS[SCALE_LANDMARK_BANDS.length - 1];
}

interface PixelBlock {
  x: number;
  y: number;
  w: number;
  h: number;
  fill: string;
  opacity?: number;
}

const PixelSprite: React.FC<{
  viewBox: string;
  blocks: PixelBlock[];
  className?: string;
}> = ({ viewBox, blocks, className }) => (
  <svg
    viewBox={viewBox}
    shapeRendering="crispEdges"
    style={{ imageRendering: 'pixelated' }}
    className={className}
    aria-hidden="true"
  >
    {blocks.map((b, i) => (
      <rect
        key={i}
        x={b.x}
        y={b.y}
        width={b.w}
        height={b.h}
        fill={b.fill}
        fillOpacity={b.opacity}
      />
    ))}
  </svg>
);

// === 1. 1 km - 10 m: Pixel Skyscraper & Antenna Tower ===
const SKYSCRAPER_LEFT: PixelBlock[] = [
  // Central spire
  { x: 15, y: 1, w: 2, h: 5, fill: '#38BDF8' },
  { x: 15, y: 1, w: 2, h: 1, fill: '#F472B6' },
  { x: 13, y: 6, w: 6, h: 3, fill: '#0EA5E9' },
  { x: 11, y: 9, w: 10, h: 4, fill: '#1E3A5F' },
  { x: 11, y: 9, w: 10, h: 1, fill: '#38BDF8' },
  // Main skyscraper shaft
  { x: 9, y: 13, w: 14, h: 25, fill: '#0F2544' },
  { x: 9, y: 13, w: 1, h: 25, fill: '#38BDF8' },
  { x: 22, y: 13, w: 1, h: 25, fill: '#0284C7' },
  // Left adjacent mid-rise tower
  { x: 2, y: 20, w: 7, h: 18, fill: '#0B1D36' },
  { x: 2, y: 20, w: 7, h: 1, fill: '#22D3EE' },
  { x: 4, y: 22, w: 1, h: 2, fill: '#38BDF8' },
  { x: 6, y: 22, w: 1, h: 2, fill: '#FACC15' },
  { x: 4, y: 26, w: 1, h: 2, fill: '#38BDF8' },
  { x: 6, y: 29, w: 1, h: 2, fill: '#38BDF8' },
  { x: 4, y: 33, w: 1, h: 2, fill: '#E0F2FE' },
  // Right adjacent tower
  { x: 23, y: 17, w: 7, h: 21, fill: '#0D2240' },
  { x: 23, y: 17, w: 7, h: 1, fill: '#38BDF8' },
  { x: 25, y: 19, w: 1, h: 2, fill: '#FACC15' },
  { x: 27, y: 23, w: 1, h: 2, fill: '#38BDF8' },
  { x: 25, y: 27, w: 1, h: 2, fill: '#38BDF8' },
  { x: 27, y: 31, w: 1, h: 2, fill: '#F472B6' },
  // Lit pixel window grid on main tower
  { x: 11, y: 15, w: 2, h: 2, fill: '#38BDF8' },
  { x: 15, y: 15, w: 2, h: 2, fill: '#E0F2FE' },
  { x: 19, y: 15, w: 2, h: 2, fill: '#38BDF8' },
  { x: 11, y: 19, w: 2, h: 2, fill: '#FACC15' },
  { x: 15, y: 19, w: 2, h: 2, fill: '#38BDF8' },
  { x: 19, y: 19, w: 2, h: 2, fill: '#1E3A5F' },
  { x: 11, y: 23, w: 2, h: 2, fill: '#38BDF8' },
  { x: 15, y: 23, w: 2, h: 2, fill: '#FACC15' },
  { x: 19, y: 23, w: 2, h: 2, fill: '#38BDF8' },
  { x: 11, y: 27, w: 2, h: 2, fill: '#1E3A5F' },
  { x: 15, y: 27, w: 2, h: 2, fill: '#38BDF8' },
  { x: 19, y: 27, w: 2, h: 2, fill: '#E0F2FE' },
  { x: 11, y: 31, w: 2, h: 2, fill: '#38BDF8' },
  { x: 15, y: 31, w: 2, h: 2, fill: '#38BDF8' },
  { x: 19, y: 31, w: 2, h: 2, fill: '#FACC15' },
  // Ground horizon bar
  { x: 0, y: 38, w: 32, h: 2, fill: '#38BDF8' },
];

const ANTENNA_RIGHT: PixelBlock[] = [
  // Blinking pixel beacon
  { x: 15, y: 2, w: 2, h: 2, fill: '#F472B6' },
  // Pixel signal waves (stepped blocks, zero curves)
  { x: 11, y: 2, w: 2, h: 1, fill: '#38BDF8' },
  { x: 10, y: 3, w: 1, h: 3, fill: '#38BDF8' },
  { x: 11, y: 6, w: 2, h: 1, fill: '#38BDF8' },
  { x: 19, y: 2, w: 2, h: 1, fill: '#38BDF8' },
  { x: 21, y: 3, w: 1, h: 3, fill: '#38BDF8' },
  { x: 19, y: 6, w: 2, h: 1, fill: '#38BDF8' },
  { x: 7, y: 1, w: 2, h: 1, fill: '#22D3EE', opacity: 0.7 },
  { x: 6, y: 2, w: 1, h: 5, fill: '#22D3EE', opacity: 0.7 },
  { x: 7, y: 7, w: 2, h: 1, fill: '#22D3EE', opacity: 0.7 },
  { x: 23, y: 1, w: 2, h: 1, fill: '#22D3EE', opacity: 0.7 },
  { x: 25, y: 2, w: 1, h: 5, fill: '#22D3EE', opacity: 0.7 },
  { x: 23, y: 7, w: 2, h: 1, fill: '#22D3EE', opacity: 0.7 },
  // Mast
  { x: 15, y: 4, w: 2, h: 10, fill: '#94A3B8' },
  // Dish platform
  { x: 11, y: 12, w: 10, h: 2, fill: '#38BDF8' },
  { x: 13, y: 14, w: 6, h: 2, fill: '#1E3A5F' },
  // Stepped lattice legs
  { x: 13, y: 16, w: 2, h: 4, fill: '#38BDF8' },
  { x: 17, y: 16, w: 2, h: 4, fill: '#38BDF8' },
  { x: 12, y: 20, w: 2, h: 5, fill: '#0EA5E9' },
  { x: 18, y: 20, w: 2, h: 5, fill: '#0EA5E9' },
  { x: 10, y: 25, w: 2, h: 6, fill: '#0EA5E9' },
  { x: 20, y: 25, w: 2, h: 6, fill: '#0EA5E9' },
  { x: 8, y: 31, w: 2, h: 7, fill: '#0284C7' },
  { x: 22, y: 31, w: 2, h: 7, fill: '#0284C7' },
  // Cross braces
  { x: 13, y: 19, w: 6, h: 1, fill: '#38BDF8' },
  { x: 12, y: 24, w: 8, h: 1, fill: '#38BDF8' },
  { x: 10, y: 29, w: 12, h: 1, fill: '#38BDF8' },
  { x: 8, y: 34, w: 16, h: 1, fill: '#22D3EE' },
  // Diagonal lattice pixels
  { x: 15, y: 21, w: 2, h: 2, fill: '#FACC15' },
  { x: 15, y: 26, w: 2, h: 2, fill: '#38BDF8' },
  { x: 15, y: 31, w: 2, h: 2, fill: '#38BDF8' },
  // Base pad
  { x: 5, y: 38, w: 22, h: 2, fill: '#38BDF8' },
];

// === 2. 10 m - 10 cm: Pixel Human Silhouette & 1m Calibration Cube ===
const HUMAN_LEFT: PixelBlock[] = [
  // Side height measurement ruler
  { x: 2, y: 4, w: 1, h: 32, fill: '#22D3EE', opacity: 0.7 },
  { x: 2, y: 4, w: 4, h: 1, fill: '#22D3EE' },
  { x: 2, y: 12, w: 3, h: 1, fill: '#22D3EE' },
  { x: 2, y: 20, w: 4, h: 1, fill: '#22D3EE' },
  { x: 2, y: 28, w: 3, h: 1, fill: '#22D3EE' },
  { x: 2, y: 35, w: 4, h: 1, fill: '#22D3EE' },
  // Pixel human head + visor
  { x: 14, y: 4, w: 6, h: 6, fill: '#38BDF8' },
  { x: 15, y: 6, w: 4, h: 2, fill: '#E0F2FE' },
  // Neck
  { x: 16, y: 10, w: 2, h: 2, fill: '#0EA5E9' },
  // Shoulders & Torso
  { x: 10, y: 12, w: 14, h: 3, fill: '#38BDF8' },
  { x: 12, y: 15, w: 10, h: 9, fill: '#0284C7' },
  { x: 14, y: 16, w: 6, h: 4, fill: '#22D3EE' },
  { x: 16, y: 17, w: 2, h: 2, fill: '#FACC15' },
  // Arms
  { x: 9, y: 15, w: 2, h: 9, fill: '#38BDF8' },
  { x: 23, y: 15, w: 2, h: 9, fill: '#38BDF8' },
  { x: 9, y: 24, w: 2, h: 2, fill: '#E0F2FE' },
  { x: 23, y: 24, w: 2, h: 2, fill: '#E0F2FE' },
  // Legs
  { x: 12, y: 24, w: 4, h: 10, fill: '#0EA5E9' },
  { x: 18, y: 24, w: 4, h: 10, fill: '#0EA5E9' },
  // Boots
  { x: 11, y: 34, w: 5, h: 2, fill: '#38BDF8' },
  { x: 18, y: 34, w: 5, h: 2, fill: '#38BDF8' },
  // Floor baseline
  { x: 6, y: 37, w: 22, h: 1, fill: '#22D3EE', opacity: 0.7 },
];

const STANDARD_CUBE_RIGHT: PixelBlock[] = [
  // Isometric stepped-pixel standard cube (top face)
  { x: 14, y: 6, w: 4, h: 1, fill: '#E0F2FE' },
  { x: 12, y: 7, w: 8, h: 1, fill: '#38BDF8' },
  { x: 10, y: 8, w: 12, h: 1, fill: '#38BDF8' },
  { x: 8, y: 9, w: 16, h: 1, fill: '#22D3EE' },
  { x: 6, y: 10, w: 20, h: 1, fill: '#22D3EE' },
  { x: 8, y: 11, w: 16, h: 1, fill: '#38BDF8' },
  { x: 10, y: 12, w: 12, h: 1, fill: '#38BDF8' },
  { x: 12, y: 13, w: 8, h: 1, fill: '#E0F2FE' },
  { x: 14, y: 14, w: 4, h: 1, fill: '#E0F2FE' },
  // Left face
  { x: 6, y: 11, w: 2, h: 15, fill: '#0284C7' },
  { x: 8, y: 12, w: 2, h: 15, fill: '#0284C7' },
  { x: 10, y: 13, w: 2, h: 15, fill: '#0369A1' },
  { x: 12, y: 14, w: 2, h: 15, fill: '#0369A1' },
  { x: 14, y: 15, w: 2, h: 15, fill: '#075985' },
  // Right face
  { x: 16, y: 15, w: 2, h: 15, fill: '#0EA5E9' },
  { x: 18, y: 14, w: 2, h: 15, fill: '#0EA5E9' },
  { x: 20, y: 13, w: 2, h: 15, fill: '#38BDF8' },
  { x: 22, y: 12, w: 2, h: 15, fill: '#38BDF8' },
  { x: 24, y: 11, w: 2, h: 15, fill: '#22D3EE' },
  // Center vertical spine highlight
  { x: 15, y: 15, w: 2, h: 15, fill: '#E0F2FE' },
  // Calibration brackets
  { x: 4, y: 32, w: 24, h: 1, fill: '#FACC15' },
  { x: 4, y: 30, w: 1, h: 4, fill: '#FACC15' },
  { x: 27, y: 30, w: 1, h: 4, fill: '#FACC15' },
];

// === 3. 10 cm - 1 mm: Pixel Grain of Sand & Sewing Needle Tip ===
const SAND_GRAIN_LEFT: PixelBlock[] = [
  // Primary faceted pixel sand crystal
  { x: 12, y: 8, w: 8, h: 2, fill: '#6EE7B7' },
  { x: 9, y: 10, w: 14, h: 3, fill: '#34D399' },
  { x: 7, y: 13, w: 18, h: 5, fill: '#10B981' },
  { x: 6, y: 18, w: 20, h: 6, fill: '#059669' },
  { x: 8, y: 24, w: 16, h: 4, fill: '#047857' },
  { x: 11, y: 28, w: 10, h: 2, fill: '#065F46' },
  // Crystalline pixel highlight facets
  { x: 11, y: 10, w: 5, h: 3, fill: '#A7F3D0' },
  { x: 9, y: 14, w: 4, h: 4, fill: '#6EE7B7' },
  { x: 16, y: 16, w: 5, h: 4, fill: '#34D399' },
  { x: 12, y: 20, w: 4, h: 3, fill: '#FACC15', opacity: 0.7 },
  // Companion micro sand specks
  { x: 3, y: 29, w: 3, h: 3, fill: '#34D399' },
  { x: 25, y: 8, w: 4, h: 3, fill: '#6EE7B7' },
  { x: 26, y: 28, w: 3, h: 2, fill: '#10B981' },
  { x: 5, y: 7, w: 2, h: 2, fill: '#38BDF8' },
];

const NEEDLE_TIP_RIGHT: PixelBlock[] = [
  // Diagonal stepped-pixel metallic needle shaft from top-right to sharp bottom-left tip
  { x: 24, y: 3, w: 5, h: 5, fill: '#94A3B8' },
  { x: 22, y: 6, w: 5, h: 5, fill: '#CBD5E1' },
  { x: 20, y: 9, w: 5, h: 5, fill: '#E2E8F0' },
  // Needle eye cutout
  { x: 24, y: 5, w: 2, h: 3, fill: '#050814' },
  { x: 18, y: 12, w: 5, h: 4, fill: '#38BDF8' },
  { x: 16, y: 15, w: 4, h: 4, fill: '#CBD5E1' },
  { x: 14, y: 18, w: 4, h: 4, fill: '#94A3B8' },
  { x: 12, y: 21, w: 3, h: 4, fill: '#E2E8F0' },
  { x: 10, y: 24, w: 3, h: 3, fill: '#38BDF8' },
  { x: 8, y: 27, w: 2, h: 3, fill: '#CBD5E1' },
  { x: 6, y: 30, w: 2, h: 2, fill: '#E0F2FE' },
  { x: 4, y: 32, w: 2, h: 2, fill: '#FFFFFF' },
  { x: 3, y: 34, w: 1, h: 1, fill: '#38BDF8' },
  // Crosshair reticle around tip
  { x: 1, y: 34, w: 1, h: 1, fill: '#34D399' },
  { x: 3, y: 36, w: 1, h: 1, fill: '#34D399' },
  { x: 5, y: 34, w: 1, h: 1, fill: '#34D399' },
];

// === 4. 1 mm - 10 µm: Pixel Human Hair Cross-Section & Pollen Grain ===
const HUMAN_HAIR_LEFT: PixelBlock[] = [
  // Stepped pixel cross-section rings of human hair (~70 µm)
  { x: 10, y: 5, w: 12, h: 2, fill: '#818CF8' },
  { x: 7, y: 7, w: 18, h: 2, fill: '#818CF8' },
  { x: 5, y: 9, w: 22, h: 4, fill: '#6366F1' },
  { x: 4, y: 13, w: 24, h: 10, fill: '#4F46E5' },
  { x: 5, y: 23, w: 22, h: 4, fill: '#6366F1' },
  { x: 7, y: 27, w: 18, h: 2, fill: '#818CF8' },
  { x: 10, y: 29, w: 12, h: 2, fill: '#818CF8' },
  // Cortex inner ring
  { x: 9, y: 10, w: 14, h: 16, fill: '#312E81' },
  { x: 7, y: 13, w: 18, h: 10, fill: '#312E81' },
  // Keratin scale ridges
  { x: 10, y: 11, w: 12, h: 1, fill: '#A5B4FC' },
  { x: 8, y: 15, w: 2, h: 6, fill: '#A5B4FC' },
  { x: 22, y: 15, w: 2, h: 6, fill: '#A5B4FC' },
  { x: 10, y: 24, w: 12, h: 1, fill: '#A5B4FC' },
  // Medulla central core
  { x: 13, y: 15, w: 6, h: 6, fill: '#38BDF8' },
  { x: 15, y: 17, w: 2, h: 2, fill: '#E0F2FE' },
  // Width caliper line underneath (~70 µm)
  { x: 4, y: 34, w: 24, h: 1, fill: '#38BDF8' },
  { x: 4, y: 32, w: 1, h: 5, fill: '#38BDF8' },
  { x: 27, y: 32, w: 1, h: 5, fill: '#38BDF8' },
];

const POLLEN_RIGHT: PixelBlock[] = [
  // Spiky pixel pollen exine spikes (N, S, E, W, diagonals)
  { x: 15, y: 3, w: 2, h: 4, fill: '#FACC15' },
  { x: 15, y: 29, w: 2, h: 4, fill: '#FACC15' },
  { x: 3, y: 17, w: 4, h: 2, fill: '#FACC15' },
  { x: 25, y: 17, w: 4, h: 2, fill: '#FACC15' },
  { x: 7, y: 7, w: 3, h: 3, fill: '#FDE047' },
  { x: 22, y: 7, w: 3, h: 3, fill: '#FDE047' },
  { x: 7, y: 26, w: 3, h: 3, fill: '#FDE047' },
  { x: 22, y: 26, w: 3, h: 3, fill: '#FDE047' },
  // Core blocky pollen body
  { x: 11, y: 7, w: 10, h: 22, fill: '#818CF8' },
  { x: 7, y: 11, w: 18, h: 14, fill: '#818CF8' },
  { x: 9, y: 9, w: 14, h: 18, fill: '#A5B4FC' },
  // Surface pixel pores
  { x: 11, y: 13, w: 2, h: 2, fill: '#312E81' },
  { x: 19, y: 13, w: 2, h: 2, fill: '#312E81' },
  { x: 15, y: 17, w: 2, h: 2, fill: '#FACC15' },
  { x: 12, y: 21, w: 2, h: 2, fill: '#312E81' },
  { x: 18, y: 21, w: 2, h: 2, fill: '#312E81' },
];

// === 5. 10 µm - 1 µm: Pixel Red Blood Cell & Bacteria ===
const BLOOD_CELL_LEFT: PixelBlock[] = [
  // Biconcave Red Blood Cell (stepped pixel ring)
  { x: 10, y: 7, w: 12, h: 2, fill: '#FB7185' },
  { x: 7, y: 9, w: 18, h: 2, fill: '#F43F5E' },
  { x: 5, y: 11, w: 22, h: 3, fill: '#E11D48' },
  { x: 4, y: 14, w: 24, h: 8, fill: '#E11D48' },
  { x: 5, y: 22, w: 22, h: 3, fill: '#BE123C' },
  { x: 7, y: 25, w: 18, h: 2, fill: '#BE123C' },
  { x: 10, y: 27, w: 12, h: 2, fill: '#9F1239' },
  // Rim specular highlight pixels
  { x: 10, y: 9, w: 6, h: 2, fill: '#FDA4AF' },
  { x: 7, y: 12, w: 2, h: 4, fill: '#FDA4AF' },
  // Recessed center dimple
  { x: 11, y: 13, w: 10, h: 10, fill: '#881337' },
  { x: 13, y: 15, w: 6, h: 6, fill: '#4C0519' },
  { x: 14, y: 16, w: 3, h: 2, fill: '#9F1239' },
  // Secondary smaller tilted RBC floating below
  { x: 20, y: 31, w: 10, h: 4, fill: '#F43F5E' },
  { x: 22, y: 32, w: 6, h: 2, fill: '#881337' },
];

const BACTERIA_RIGHT: PixelBlock[] = [
  // Pixel capsule body (rod bacterium)
  { x: 10, y: 8, w: 12, h: 2, fill: '#38BDF8' },
  { x: 8, y: 10, w: 16, h: 12, fill: '#0EA5E9' },
  { x: 10, y: 22, w: 12, h: 2, fill: '#38BDF8' },
  // Inner cytoplasm
  { x: 10, y: 11, w: 12, h: 10, fill: '#0F2544' },
  // Coiled pixel nucleoid DNA
  { x: 12, y: 13, w: 4, h: 2, fill: '#F472B6' },
  { x: 15, y: 15, w: 5, h: 2, fill: '#F472B6' },
  { x: 12, y: 17, w: 4, h: 2, fill: '#38BDF8' },
  { x: 18, y: 12, w: 2, h: 2, fill: '#FACC15' },
  // Outer pili hairs
  { x: 6, y: 11, w: 2, h: 1, fill: '#22D3EE' },
  { x: 24, y: 12, w: 2, h: 1, fill: '#22D3EE' },
  { x: 6, y: 19, w: 2, h: 1, fill: '#22D3EE' },
  { x: 24, y: 18, w: 2, h: 1, fill: '#22D3EE' },
  // Stepped pixel flagellum tail
  { x: 15, y: 24, w: 2, h: 3, fill: '#38BDF8' },
  { x: 17, y: 27, w: 2, h: 3, fill: '#22D3EE' },
  { x: 14, y: 30, w: 3, h: 2, fill: '#38BDF8' },
  { x: 12, y: 32, w: 2, h: 3, fill: '#22D3EE' },
  { x: 14, y: 35, w: 3, h: 2, fill: '#38BDF8' },
];

// === 6. 1 µm - 10 nm: Pixel Viral Capsid & Stepped DNA Double Helix ===
const VIRAL_CAPSID_LEFT: PixelBlock[] = [
  // Icosahedral pixel capsid head
  { x: 13, y: 3, w: 6, h: 2, fill: '#C084FC' },
  { x: 10, y: 5, w: 12, h: 2, fill: '#A855F7' },
  { x: 8, y: 7, w: 16, h: 8, fill: '#7E22CE' },
  { x: 10, y: 15, w: 12, h: 2, fill: '#A855F7' },
  { x: 13, y: 17, w: 6, h: 2, fill: '#C084FC' },
  // Facet highlight lines
  { x: 10, y: 7, w: 2, h: 8, fill: '#D8B4FE' },
  { x: 15, y: 5, w: 2, h: 12, fill: '#C084FC' },
  // Glowing viral genome core
  { x: 13, y: 9, w: 6, h: 4, fill: '#38BDF8' },
  { x: 15, y: 10, w: 2, h: 2, fill: '#E0F2FE' },
  // Collar & Sheath
  { x: 14, y: 19, w: 4, h: 2, fill: '#38BDF8' },
  { x: 14, y: 21, w: 4, h: 7, fill: '#A855F7' },
  { x: 14, y: 23, w: 4, h: 1, fill: '#E0F2FE' },
  { x: 14, y: 26, w: 4, h: 1, fill: '#E0F2FE' },
  // Baseplate
  { x: 11, y: 28, w: 10, h: 2, fill: '#38BDF8' },
  // Stepped pixel tail fibers (legs)
  { x: 9, y: 30, w: 2, h: 3, fill: '#C084FC' },
  { x: 7, y: 33, w: 2, h: 4, fill: '#A855F7' },
  { x: 12, y: 30, w: 2, h: 5, fill: '#C084FC' },
  { x: 18, y: 30, w: 2, h: 5, fill: '#C084FC' },
  { x: 21, y: 30, w: 2, h: 3, fill: '#C084FC' },
  { x: 23, y: 33, w: 2, h: 4, fill: '#A855F7' },
];

const DNA_HELIX_RIGHT: PixelBlock[] = [
  // Stepped pixel double helix (Cyan strand + Magenta strand + horizontal base pairs)
  // Row 1
  { x: 9, y: 2, w: 3, h: 3, fill: '#38BDF8' },
  { x: 20, y: 2, w: 3, h: 3, fill: '#F472B6' },
  { x: 12, y: 3, w: 8, h: 1, fill: '#E0F2FE' },
  // Row 2
  { x: 11, y: 5, w: 3, h: 3, fill: '#38BDF8' },
  { x: 18, y: 5, w: 3, h: 3, fill: '#F472B6' },
  { x: 14, y: 6, w: 4, h: 1, fill: '#FACC15' },
  // Crossover 1
  { x: 14, y: 8, w: 4, h: 3, fill: '#C084FC' },
  // Row 3 (swapped)
  { x: 18, y: 11, w: 3, h: 3, fill: '#38BDF8' },
  { x: 11, y: 11, w: 3, h: 3, fill: '#F472B6' },
  { x: 14, y: 12, w: 4, h: 1, fill: '#34D399' },
  // Row 4
  { x: 20, y: 14, w: 3, h: 3, fill: '#38BDF8' },
  { x: 9, y: 14, w: 3, h: 3, fill: '#F472B6' },
  { x: 12, y: 15, w: 8, h: 1, fill: '#E0F2FE' },
  // Row 5
  { x: 18, y: 17, w: 3, h: 3, fill: '#38BDF8' },
  { x: 11, y: 17, w: 3, h: 3, fill: '#F472B6' },
  { x: 14, y: 18, w: 4, h: 1, fill: '#FACC15' },
  // Crossover 2
  { x: 14, y: 20, w: 4, h: 3, fill: '#C084FC' },
  // Row 6
  { x: 11, y: 23, w: 3, h: 3, fill: '#38BDF8' },
  { x: 18, y: 23, w: 3, h: 3, fill: '#F472B6' },
  { x: 14, y: 24, w: 4, h: 1, fill: '#34D399' },
  // Row 7
  { x: 9, y: 26, w: 3, h: 3, fill: '#38BDF8' },
  { x: 20, y: 26, w: 3, h: 3, fill: '#F472B6' },
  { x: 12, y: 27, w: 8, h: 1, fill: '#E0F2FE' },
  // Row 8
  { x: 11, y: 29, w: 3, h: 3, fill: '#38BDF8' },
  { x: 18, y: 29, w: 3, h: 3, fill: '#F472B6' },
  { x: 14, y: 30, w: 4, h: 1, fill: '#FACC15' },
  // Crossover 3
  { x: 14, y: 32, w: 4, h: 3, fill: '#C084FC' },
  // Row 9
  { x: 18, y: 35, w: 3, h: 3, fill: '#38BDF8' },
  { x: 11, y: 35, w: 3, h: 3, fill: '#F472B6' },
];

// === 7. 10 nm - 0.1 nm: Pixel Hydrogen Atom & Stepped Electron Orbitals ===
const HYDROGEN_ATOM_LEFT: PixelBlock[] = [
  // Outer stepped octagonal pixel orbital ring
  { x: 11, y: 3, w: 10, h: 1, fill: '#38BDF8' },
  { x: 8, y: 4, w: 3, h: 1, fill: '#38BDF8' },
  { x: 21, y: 4, w: 3, h: 1, fill: '#38BDF8' },
  { x: 6, y: 5, w: 2, h: 2, fill: '#38BDF8' },
  { x: 24, y: 5, w: 2, h: 2, fill: '#38BDF8' },
  { x: 4, y: 7, w: 2, h: 3, fill: '#38BDF8' },
  { x: 26, y: 7, w: 2, h: 3, fill: '#38BDF8' },
  { x: 3, y: 10, w: 1, h: 16, fill: '#38BDF8' },
  { x: 28, y: 10, w: 1, h: 16, fill: '#38BDF8' },
  { x: 4, y: 26, w: 2, h: 3, fill: '#38BDF8' },
  { x: 26, y: 26, w: 2, h: 3, fill: '#38BDF8' },
  { x: 6, y: 29, w: 2, h: 2, fill: '#38BDF8' },
  { x: 24, y: 29, w: 2, h: 2, fill: '#38BDF8' },
  { x: 8, y: 31, w: 3, h: 1, fill: '#38BDF8' },
  { x: 21, y: 31, w: 3, h: 1, fill: '#38BDF8' },
  { x: 11, y: 32, w: 10, h: 1, fill: '#38BDF8' },
  // Inner tilted stepped pixel orbital
  { x: 8, y: 10, w: 4, h: 1, fill: '#F472B6' },
  { x: 12, y: 11, w: 4, h: 1, fill: '#F472B6' },
  { x: 16, y: 12, w: 4, h: 1, fill: '#F472B6' },
  { x: 20, y: 14, w: 4, h: 2, fill: '#F472B6' },
  { x: 22, y: 16, w: 2, h: 4, fill: '#F472B6' },
  { x: 20, y: 20, w: 4, h: 2, fill: '#F472B6' },
  { x: 16, y: 22, w: 4, h: 1, fill: '#F472B6' },
  { x: 12, y: 23, w: 4, h: 1, fill: '#F472B6' },
  { x: 8, y: 24, w: 4, h: 1, fill: '#F472B6' },
  { x: 8, y: 16, w: 2, h: 4, fill: '#F472B6' },
  // Orbiting bright pixel electrons
  { x: 25, y: 6, w: 4, h: 4, fill: '#FFFFFF' },
  { x: 26, y: 7, w: 2, h: 2, fill: '#22D3EE' },
  { x: 5, y: 28, w: 3, h: 3, fill: '#FACC15' },
  // Central proton nucleus
  { x: 14, y: 16, w: 4, h: 4, fill: '#F472B6' },
  { x: 15, y: 17, w: 2, h: 2, fill: '#FFFFFF' },
];

const ORBITAL_CLOUD_RIGHT: PixelBlock[] = [
  // Symmetric stepped pixel probability orbital lobes (p-orbital / s-shell)
  { x: 13, y: 4, w: 6, h: 2, fill: '#38BDF8' },
  { x: 11, y: 6, w: 10, h: 6, fill: '#0EA5E9' },
  { x: 13, y: 12, w: 6, h: 3, fill: '#38BDF8' },
  { x: 13, y: 23, w: 6, h: 3, fill: '#38BDF8' },
  { x: 11, y: 26, w: 10, h: 6, fill: '#0EA5E9' },
  { x: 13, y: 32, w: 6, h: 2, fill: '#38BDF8' },
  // Horizontal orbital lobes
  { x: 4, y: 16, w: 2, h: 6, fill: '#C084FC' },
  { x: 6, y: 14, w: 6, h: 10, fill: '#A855F7' },
  { x: 20, y: 14, w: 6, h: 10, fill: '#A855F7' },
  { x: 26, y: 16, w: 2, h: 6, fill: '#C084FC' },
  // Core pixel nucleus
  { x: 14, y: 17, w: 4, h: 4, fill: '#FFFFFF' },
  { x: 15, y: 18, w: 2, h: 2, fill: '#FACC15' },
  // Scattered electron probability dots
  { x: 8, y: 8, w: 2, h: 2, fill: '#E0F2FE' },
  { x: 22, y: 8, w: 2, h: 2, fill: '#E0F2FE' },
  { x: 8, y: 28, w: 2, h: 2, fill: '#E0F2FE' },
  { x: 22, y: 28, w: 2, h: 2, fill: '#E0F2FE' },
];

// === 8. < 0.1 nm (Subatomic / Foam): Pixel Quarks & Quantum Energy Grid ===
const QUARK_CLUSTER_LEFT: PixelBlock[] = [
  // Confinement boundary (pixelated box frame)
  { x: 6, y: 6, w: 20, h: 1, fill: '#FACC15', opacity: 0.7 },
  { x: 6, y: 31, w: 20, h: 1, fill: '#FACC15', opacity: 0.7 },
  { x: 6, y: 6, w: 1, h: 26, fill: '#FACC15', opacity: 0.7 },
  { x: 25, y: 6, w: 1, h: 26, fill: '#FACC15', opacity: 0.7 },
  // Stepped gluon zigzag bridges connecting 3 quarks
  { x: 14, y: 14, w: 2, h: 2, fill: '#FACC15' },
  { x: 16, y: 16, w: 2, h: 2, fill: '#FFFFFF' },
  { x: 12, y: 18, w: 2, h: 2, fill: '#FACC15' },
  { x: 18, y: 18, w: 2, h: 2, fill: '#FACC15' },
  { x: 14, y: 24, w: 4, h: 2, fill: '#FACC15' },
  // Top Quark (Magenta / Up)
  { x: 13, y: 9, w: 6, h: 6, fill: '#F472B6' },
  { x: 14, y: 10, w: 4, h: 4, fill: '#FBCFE8' },
  { x: 15, y: 11, w: 2, h: 2, fill: '#FFFFFF' },
  // Bottom-Left Quark (Cyan / Up)
  { x: 8, y: 22, w: 6, h: 6, fill: '#38BDF8' },
  { x: 9, y: 23, w: 4, h: 4, fill: '#BAE6FD' },
  { x: 10, y: 24, w: 2, h: 2, fill: '#FFFFFF' },
  // Bottom-Right Quark (Gold / Down)
  { x: 18, y: 22, w: 6, h: 6, fill: '#FACC15' },
  { x: 19, y: 23, w: 4, h: 4, fill: '#FEF08A' },
  { x: 20, y: 24, w: 2, h: 2, fill: '#FFFFFF' },
  // Virtual particle sparks
  { x: 2, y: 12, w: 2, h: 2, fill: '#38BDF8' },
  { x: 28, y: 15, w: 2, h: 2, fill: '#F472B6' },
  { x: 15, y: 34, w: 2, h: 2, fill: '#FACC15' },
];

const QUANTUM_GRID_RIGHT: PixelBlock[] = [
  // Stepped pixel Quantum Foam spacetime lattice
  { x: 2, y: 6, w: 28, h: 1, fill: '#38BDF8', opacity: 0.7 },
  { x: 2, y: 14, w: 28, h: 1, fill: '#38BDF8', opacity: 0.8 },
  { x: 2, y: 22, w: 28, h: 1, fill: '#F472B6', opacity: 0.8 },
  { x: 2, y: 30, w: 28, h: 1, fill: '#38BDF8', opacity: 0.7 },
  { x: 6, y: 2, w: 1, h: 34, fill: '#38BDF8', opacity: 0.7 },
  { x: 14, y: 2, w: 1, h: 34, fill: '#F472B6', opacity: 0.8 },
  { x: 22, y: 2, w: 1, h: 34, fill: '#38BDF8', opacity: 0.7 },
  // Warped energy fluctuation nodes at intersections
  { x: 5, y: 5, w: 3, h: 3, fill: '#38BDF8' },
  { x: 13, y: 13, w: 3, h: 3, fill: '#FACC15' },
  { x: 21, y: 21, w: 3, h: 3, fill: '#F472B6' },
  { x: 13, y: 29, w: 3, h: 3, fill: '#22D3EE' },
  { x: 21, y: 5, w: 3, h: 3, fill: '#C084FC' },
  { x: 5, y: 21, w: 3, h: 3, fill: '#FACC15' },
  // Planck singularity diamond pixels
  { x: 14, y: 14, w: 1, h: 1, fill: '#FFFFFF' },
  { x: 10, y: 18, w: 2, h: 2, fill: '#FACC15' },
  { x: 18, y: 10, w: 2, h: 2, fill: '#FFFFFF' },
  { x: 26, y: 14, w: 2, h: 2, fill: '#F472B6' },
];

const LANDMARK_SPRITES: Record<
  LandmarkBandId,
  { left: PixelBlock[]; right: PixelBlock[]; viewBox: string }
> = {
  skyscraper: { left: SKYSCRAPER_LEFT, right: ANTENNA_RIGHT, viewBox: '0 0 32 40' },
  human: { left: HUMAN_LEFT, right: STANDARD_CUBE_RIGHT, viewBox: '0 0 32 40' },
  sand: { left: SAND_GRAIN_LEFT, right: NEEDLE_TIP_RIGHT, viewBox: '0 0 32 38' },
  hair: { left: HUMAN_HAIR_LEFT, right: POLLEN_RIGHT, viewBox: '0 0 32 38' },
  blood_cell: { left: BLOOD_CELL_LEFT, right: BACTERIA_RIGHT, viewBox: '0 0 32 38' },
  dna_virus: { left: VIRAL_CAPSID_LEFT, right: DNA_HELIX_RIGHT, viewBox: '0 0 32 40' },
  hydrogen_atom: { left: HYDROGEN_ATOM_LEFT, right: ORBITAL_CLOUD_RIGHT, viewBox: '0 0 32 38' },
  quantum_quarks: { left: QUARK_CLUSTER_LEFT, right: QUANTUM_GRID_RIGHT, viewBox: '0 0 32 38' },
};

interface ScaleLandmarksProps {
  scaleExponent: number;
  previousExponent?: number;
  language: Language;
  diveDirection?: DiveDirection;
  diveKey?: number;
  isEntering?: boolean;
  isLobbyPreview?: boolean;
  previewActive?: boolean;
  visible?: boolean;
}

export const ScaleLandmarks: React.FC<ScaleLandmarksProps> = React.memo(
  ({
    scaleExponent,
    previousExponent,
    language,
    diveDirection = 'idle',
    diveKey = 0,
    isEntering = false,
    isLobbyPreview = false,
    previewActive = false,
    visible = true,
  }) => {
    const [parallaxOffset, setParallaxOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
    const [displayedExp, setDisplayedExp] = useState<number>(scaleExponent);

    useEffect(() => {
      if (isLobbyPreview) {
        setDisplayedExp(scaleExponent);
        return;
      }
      if (
        diveDirection === 'down' &&
        previousExponent !== undefined &&
        previousExponent !== scaleExponent
      ) {
        setDisplayedExp(previousExponent);
        const timer = window.setTimeout(() => {
          setDisplayedExp(scaleExponent);
        }, 480);
        return () => window.clearTimeout(timer);
      }
      setDisplayedExp(scaleExponent);
    }, [scaleExponent, previousExponent, diveDirection, diveKey, isLobbyPreview]);

    useEffect(() => {
      if (!visible) return;
      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (prefersReduced) return;

      const onPointerMove = (e: PointerEvent) => {
        const nx = e.clientX / Math.max(1, window.innerWidth) - 0.5;
        const ny = e.clientY / Math.max(1, window.innerHeight) - 0.5;
        // Snap parallax offset to crisp 4px pixel increments
        const px = Math.round((nx * -24) / 4) * 4;
        const py = Math.round((ny * -16) / 4) * 4;
        setParallaxOffset((prev) => (prev.x === px && prev.y === py ? prev : { x: px, y: py }));
      };

      window.addEventListener('pointermove', onPointerMove, { passive: true });
      return () => window.removeEventListener('pointermove', onPointerMove);
    }, [visible]);

    if (!visible) return null;

    const band = getScaleLandmarkBand(displayedExp);
    const sprites = LANDMARK_SPRITES[band.id];
    const th = language === 'th';
    const zh = language === 'zh';

    const panClass =
      !isLobbyPreview && diveDirection === 'down'
        ? 'animate-landmark-pan-up'
        : !isLobbyPreview && diveDirection === 'recoil_up'
        ? 'animate-landmark-pan-down'
        : '';

    // In Lobby preview, objects gently emerge behind the locked UI as the player explores down.
    const lobbyReveal = isLobbyPreview
      ? Math.min(1, Math.max(0.45, (displayedExp / 1.4) * 0.55 + (previewActive ? 0.35 : 0)))
      : 1;
    const lobbyScale = isLobbyPreview
      ? 0.94 + ((displayedExp % 2) / 2) * 0.14
      : 1;

    // Strictly 15% - 25% opacity during gameplay so question readability is never impaired;
    // heightened during Lobby interactive preview so scale objects shine through the floating HUD.
    const primaryOpacity = isLobbyPreview
      ? Math.min(0.56, (previewActive ? 0.52 : 0.34) * lobbyReveal)
      : diveDirection === 'down'
      ? 0.36
      : diveDirection === 'recoil_up'
      ? 0.3
      : 0.22;

    const farOpacity = isLobbyPreview
      ? Math.min(0.32, (previewActive ? 0.3 : 0.2) * lobbyReveal)
      : diveDirection === 'down'
      ? 0.22
      : 0.15;

    return (
      <div
        aria-hidden="true"
        className={`fixed inset-0 z-0 pointer-events-none overflow-hidden select-none ${
          isEntering ? 'animate-longtake-landmarks-enter' : ''
        }`}
      >
        {/* Parallax Camera Pan Wrapper (keyed by diveKey so midpoint landmark swap stays seamless) */}
        <div
          key={`pan-${isLobbyPreview ? 'lobby' : diveKey}`}
          className={`absolute inset-0 ${panClass}`}
        >
          {/* Far Background Echo Silhouette (slower parallax) */}
          <div
            className="hidden md:block absolute top-[14%] left-[22%] transition-[transform,opacity] duration-300 ease-out"
            style={{
              opacity: farOpacity,
              transform: `translate3d(${Math.round(parallaxOffset.x * 0.5)}px, ${Math.round(
                parallaxOffset.y * 0.5
              )}px, 0) scale(${lobbyScale.toFixed(3)})`,
            }}
          >
            <div className="animate-landmark-float-b">
              <PixelSprite
                key={`echo-r-${band.id}`}
                viewBox={sprites.viewBox}
                blocks={sprites.right}
                className={`w-28 h-36 lg:w-36 lg:h-44 ${isLobbyPreview ? 'animate-landmark-reveal' : ''}`}
              />
            </div>
          </div>

          <div
            className="hidden md:block absolute bottom-[16%] right-[22%] transition-[transform,opacity] duration-300 ease-out"
            style={{
              opacity: farOpacity,
              transform: `translate3d(${Math.round(parallaxOffset.x * -0.5)}px, ${Math.round(
                parallaxOffset.y * 0.5
              )}px, 0) scale(${lobbyScale.toFixed(3)})`,
            }}
          >
            <div className="animate-landmark-float-a">
              <PixelSprite
                key={`echo-l-${band.id}`}
                viewBox={sprites.viewBox}
                blocks={sprites.left}
                className={`w-28 h-36 lg:w-36 lg:h-44 ${isLobbyPreview ? 'animate-landmark-reveal' : ''}`}
              />
            </div>
          </div>

          {/* Left Flank Primary Pixel Landmark */}
          <div
            className="absolute left-2 sm:left-6 lg:left-12 top-1/2 transition-[transform,opacity] duration-200 ease-out"
            style={{
              opacity: primaryOpacity,
              transform: `translate3d(${parallaxOffset.x}px, calc(-50% + ${parallaxOffset.y}px), 0) scale(${lobbyScale.toFixed(3)})`,
            }}
          >
            <div className="animate-landmark-float-a">
              <PixelSprite
                key={`main-l-${band.id}`}
                viewBox={sprites.viewBox}
                blocks={sprites.left}
                className={`w-36 h-44 sm:w-52 sm:h-64 lg:w-64 lg:h-80 ${
                  isLobbyPreview ? 'animate-landmark-reveal' : ''
                }`}
              />
            </div>
          </div>

          {/* Right Flank Companion Pixel Landmark (clear of right metric ruler) */}
          <div
            className="absolute right-8 sm:right-14 lg:right-20 top-1/2 transition-[transform,opacity] duration-200 ease-out"
            style={{
              opacity: primaryOpacity,
              transform: `translate3d(${Math.round(parallaxOffset.x * 1.15)}px, calc(-50% + ${Math.round(
                parallaxOffset.y * -0.85
              )}px), 0) scale(${lobbyScale.toFixed(3)})`,
            }}
          >
            <div className="animate-landmark-float-b">
              <PixelSprite
                key={`main-r-${band.id}`}
                viewBox={sprites.viewBox}
                blocks={sprites.right}
                className={`w-36 h-44 sm:w-52 sm:h-64 lg:w-64 lg:h-80 ${
                  isLobbyPreview ? 'animate-landmark-reveal' : ''
                }`}
              />
            </div>
          </div>
        </div>

        {/* Small Corner Pixel Scale Landmark Label (gameplay only; Lobby uses the scale thumb tooltip) */}
        {!isLobbyPreview && (
          <div className="fixed bottom-16 left-4 sm:left-6 z-0 max-w-[calc(100vw-2rem)] sm:max-w-md">
            <div className="inline-flex flex-col gap-0.5 bg-[#050B18]/75 border border-cyan-500/25 px-2.5 py-1.5">
              <div className="flex items-center gap-2">
                <span
                  className="inline-block w-2 h-2 shrink-0"
                  style={{ backgroundColor: band.accentHex }}
                />
                <span className="font-pixel text-[9px] sm:text-[10px] tracking-wide text-cyan-200/85 truncate">
                  {th ? band.labelTh : zh ? band.labelZh : band.labelEn}
                </span>
              </div>
              <div className="font-mono-num text-[9px] text-slate-400/80 pl-4">
                {th
                  ? `ช่วงความลึก: ${band.rangeLabel}`
                  : zh
                  ? `深度区间: ${band.rangeLabel}`
                  : `DEPTH BAND: ${band.rangeLabel}`}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }
);
