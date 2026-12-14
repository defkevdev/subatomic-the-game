import { RarityTier } from '../types/game';

export type AnswerColorKey =
  | 'default'
  | 'miss'
  | 'gray'
  | 'green'
  | 'blue'
  | 'purple'
  | 'gold'
  | 'rainbow'
  | 'recoil'
  | 'foam';

export interface AnswerVisualTheme {
  key: AnswerColorKey;
  isRainbow: boolean;
  primary: string;
  light: string;
  mid: string;
  dark: string;
  rgb: [number, number, number];
  voidInner: [number, number, number];
  voidOuter: [number, number, number];
  suitPrimary: string;
  suitDark: string;
  suitHighlight: string;
  nozzleColor: string;
  trailOuter: string;
  trailMid: string;
  trailCore: string;
  speedLineColors: string[];
  glowRgba: string;
  scrimBg: string;
}

export const RAINBOW_PALETTE = [
  '#EF4444', // Red
  '#F97316', // Orange
  '#FACC15', // Yellow/Gold
  '#22C55E', // Green
  '#38BDF8', // Cyan-Blue
  '#3B82F6', // Blue
  '#A855F7', // Purple
  '#EC4899', // Magenta
];

const THEMES: Record<AnswerColorKey, AnswerVisualTheme> = {
  default: {
    key: 'default',
    isRainbow: false,
    primary: '#38BDF8',
    light: '#BAE6FD',
    mid: '#38BDF8',
    dark: '#0284C7',
    rgb: [56, 189, 248],
    voidInner: [11, 17, 36],
    voidOuter: [5, 8, 20],
    suitPrimary: '#0EA5E9',
    suitDark: '#0F2544',
    suitHighlight: '#BAE6FD',
    nozzleColor: '#38BDF8',
    trailOuter: '#0284C7',
    trailMid: '#38BDF8',
    trailCore: '#22D3EE',
    speedLineColors: ['#38BDF8', '#E0F2FE', '#22D3EE', '#7DD3FC'],
    glowRgba: 'rgba(56, 189, 248, 0.38)',
    scrimBg: 'rgba(14, 165, 233, 0.14)',
  },
  miss: {
    key: 'miss',
    isRainbow: false,
    primary: '#64748B',
    light: '#CBD5E1',
    mid: '#94A3B8',
    dark: '#334155',
    rgb: [100, 116, 139],
    voidInner: [18, 22, 32],
    voidOuter: [6, 8, 14],
    suitPrimary: '#475569',
    suitDark: '#1E293B',
    suitHighlight: '#CBD5E1',
    nozzleColor: '#64748B',
    trailOuter: '#334155',
    trailMid: '#64748B',
    trailCore: '#94A3B8',
    speedLineColors: ['#64748B', '#94A3B8', '#475569', '#CBD5E1'],
    glowRgba: 'rgba(100, 116, 139, 0.32)',
    scrimBg: 'rgba(51, 65, 85, 0.16)',
  },
  gray: {
    key: 'gray',
    isRainbow: false,
    primary: '#94A3B8',
    light: '#E2E8F0',
    mid: '#94A3B8',
    dark: '#475569',
    rgb: [148, 163, 184],
    voidInner: [30, 36, 48],
    voidOuter: [8, 10, 16],
    suitPrimary: '#64748B',
    suitDark: '#1E293B',
    suitHighlight: '#E2E8F0',
    nozzleColor: '#CBD5E1',
    trailOuter: '#475569',
    trailMid: '#94A3B8',
    trailCore: '#E2E8F0',
    speedLineColors: ['#94A3B8', '#E2E8F0', '#64748B', '#CBD5E1'],
    glowRgba: 'rgba(148, 163, 184, 0.42)',
    scrimBg: 'rgba(148, 163, 184, 0.16)',
  },
  green: {
    key: 'green',
    isRainbow: false,
    primary: '#22C55E',
    light: '#86EFAC',
    mid: '#4ADE80',
    dark: '#15803D',
    rgb: [34, 197, 94],
    voidInner: [10, 44, 26],
    voidOuter: [4, 14, 9],
    suitPrimary: '#16A34A',
    suitDark: '#052E16',
    suitHighlight: '#86EFAC',
    nozzleColor: '#4ADE80',
    trailOuter: '#15803D',
    trailMid: '#22C55E',
    trailCore: '#86EFAC',
    speedLineColors: ['#22C55E', '#86EFAC', '#4ADE80', '#16A34A'],
    glowRgba: 'rgba(34, 197, 94, 0.45)',
    scrimBg: 'rgba(34, 197, 94, 0.18)',
  },
  blue: {
    key: 'blue',
    isRainbow: false,
    primary: '#3B82F6',
    light: '#BFDBFE',
    mid: '#60A5FA',
    dark: '#1D4ED8',
    rgb: [59, 130, 246],
    voidInner: [12, 28, 68],
    voidOuter: [4, 9, 24],
    suitPrimary: '#2563EB',
    suitDark: '#0F172A',
    suitHighlight: '#93C5FD',
    nozzleColor: '#60A5FA',
    trailOuter: '#1D4ED8',
    trailMid: '#3B82F6',
    trailCore: '#93C5FD',
    speedLineColors: ['#3B82F6', '#93C5FD', '#60A5FA', '#BFDBFE'],
    glowRgba: 'rgba(59, 130, 246, 0.48)',
    scrimBg: 'rgba(59, 130, 246, 0.2)',
  },
  purple: {
    key: 'purple',
    isRainbow: false,
    primary: '#A855F7',
    light: '#E9D5FF',
    mid: '#C084FC',
    dark: '#7E22CE',
    rgb: [168, 85, 247],
    voidInner: [38, 14, 68],
    voidOuter: [10, 4, 22],
    suitPrimary: '#9333EA',
    suitDark: '#2E1065',
    suitHighlight: '#E9D5FF',
    nozzleColor: '#C084FC',
    trailOuter: '#7E22CE',
    trailMid: '#A855F7',
    trailCore: '#E9D5FF',
    speedLineColors: ['#A855F7', '#E9D5FF', '#C084FC', '#D8B4FE'],
    glowRgba: 'rgba(168, 85, 247, 0.5)',
    scrimBg: 'rgba(168, 85, 247, 0.22)',
  },
  gold: {
    key: 'gold',
    isRainbow: false,
    primary: '#FACC15',
    light: '#FEF9C3',
    mid: '#FBBF24',
    dark: '#B45309',
    rgb: [250, 204, 21],
    voidInner: [54, 38, 8],
    voidOuter: [16, 11, 4],
    suitPrimary: '#EAB308',
    suitDark: '#422006',
    suitHighlight: '#FEF08A',
    nozzleColor: '#FDE047',
    trailOuter: '#D97706',
    trailMid: '#FACC15',
    trailCore: '#FEF9C3',
    speedLineColors: ['#FACC15', '#FEF08A', '#FBBF24', '#F59E0B'],
    glowRgba: 'rgba(250, 204, 21, 0.52)',
    scrimBg: 'rgba(250, 204, 21, 0.2)',
  },
  rainbow: {
    key: 'rainbow',
    isRainbow: true,
    primary: '#FACC15',
    light: '#FFFFFF',
    mid: '#38BDF8',
    dark: '#A855F7',
    rgb: [244, 114, 182],
    voidInner: [34, 16, 56],
    voidOuter: [8, 6, 20],
    suitPrimary: '#EC4899',
    suitDark: '#1E1B4B',
    suitHighlight: '#FEF08A',
    nozzleColor: '#38BDF8',
    trailOuter: '#A855F7',
    trailMid: '#22C55E',
    trailCore: '#FACC15',
    speedLineColors: RAINBOW_PALETTE,
    glowRgba: 'rgba(236, 72, 153, 0.55)',
    scrimBg: 'rgba(168, 85, 247, 0.22)',
  },
  recoil: {
    key: 'recoil',
    isRainbow: false,
    primary: '#EF4444',
    light: '#FCA5A5',
    mid: '#F87171',
    dark: '#991B1B',
    rgb: [239, 68, 68],
    voidInner: [52, 10, 16],
    voidOuter: [16, 4, 8],
    suitPrimary: '#991B1B',
    suitDark: '#450A0A',
    suitHighlight: '#FCA5A5',
    nozzleColor: '#EF4444',
    trailOuter: '#EF4444',
    trailMid: '#F87171',
    trailCore: '#FEE2E2',
    speedLineColors: ['#EF4444', '#FF3B7F'],
    glowRgba: 'rgba(239, 68, 68, 0.5)',
    scrimBg: 'rgba(185, 28, 28, 0.35)',
  },
  foam: {
    key: 'foam',
    isRainbow: false,
    primary: '#F472B6',
    light: '#FBCFE8',
    mid: '#EC4899',
    dark: '#BE185D',
    rgb: [244, 114, 182],
    voidInner: [36, 10, 42],
    voidOuter: [9, 4, 16],
    suitPrimary: '#EC4899',
    suitDark: '#500724',
    suitHighlight: '#FBCFE8',
    nozzleColor: '#F472B6',
    trailOuter: '#BE185D',
    trailMid: '#EC4899',
    trailCore: '#FBCFE8',
    speedLineColors: ['#F472B6', '#FBCFE8', '#EC4899', '#E879F9'],
    glowRgba: 'rgba(244, 114, 182, 0.45)',
    scrimBg: 'rgba(236, 72, 153, 0.18)',
  },
};

export function getAnswerVisualTheme(
  tier?: RarityTier | null,
  isRecoil = false,
  isQuantumFoam = false
): AnswerVisualTheme {
  if (isRecoil) return THEMES.recoil;
  switch (tier) {
    case 'plankton':
      return THEMES.gray;
    case 'too_clever':
      return THEMES.green;
    case 'schooler':
      return THEMES.blue;
    case 'rare':
      return THEMES.purple;
    case 'deep_cut':
      return THEMES.gold;
    case 'krillion':
      return THEMES.rainbow;
    case 'miss':
      return THEMES.miss;
    default:
      return isQuantumFoam ? THEMES.foam : THEMES.default;
  }
}

export function getAnswerThemeByKey(key: AnswerColorKey): AnswerVisualTheme {
  return THEMES[key] ?? THEMES.default;
}
