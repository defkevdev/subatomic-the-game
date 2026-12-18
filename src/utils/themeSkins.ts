import { ThemeSkinId } from '../types/game';

export const DEFAULT_THEME_SKIN: ThemeSkinId = 'quantum-void';

export interface ThemeSkinMeta {
  id: ThemeSkinId;
  labelTh: string;
  labelEn: string;
  labelZh: string;
  descTh: string;
  descEn: string;
  descZh: string;
  swatches: [string, string, string];
  canvas: {
    titleGradient: [string, string, string];
    gridRgb: [number, number, number];
    primaryHex: string;
    primaryRgb: [number, number, number];
    secondaryHex: string;
    secondaryRgb: [number, number, number];
    particleTint: string;
    hues: [number, number, number];
    scalePalettes: Array<{
      exp: number;
      inner: [number, number, number];
      outer: [number, number, number];
    }>;
  };
}

export const THEME_SKINS: ThemeSkinMeta[] = [
  {
    id: 'quantum-void',
    labelTh: 'Quantum Void',
    labelEn: 'Quantum Void',
    labelZh: '量子虚空',
    descTh: 'ดำลึก · ฟ้า/ม่วง/ทอง',
    descEn: 'Deep Void · Cyan/Purple',
    descZh: '深黑基底 · 蓝紫金微光',
    swatches: ['#050814', '#38BDF8', '#A855F7'],
    canvas: {
      titleGradient: ['#050814', '#0B1124', '#040711'],
      gridRgb: [56, 189, 248],
      primaryHex: '#38BDF8',
      primaryRgb: [56, 189, 248],
      secondaryHex: '#F472B6',
      secondaryRgb: [244, 114, 182],
      particleTint: 'rgba(186, 230, 253, 0.55)',
      hues: [194, 332, 46],
      scalePalettes: [
        { exp: 0, inner: [11, 17, 36], outer: [5, 8, 20] },
        { exp: 3, inner: [14, 24, 52], outer: [5, 8, 22] },
        { exp: 6, inner: [24, 18, 60], outer: [7, 6, 22] },
        { exp: 9, inner: [40, 12, 48], outer: [9, 4, 18] },
        { exp: 12, inner: [20, 8, 34], outer: [4, 2, 12] },
        { exp: 14, inner: [6, 4, 16], outer: [1, 1, 6] },
      ],
    },
  },
  {
    id: 'event-horizon',
    labelTh: 'Event Horizon',
    labelEn: 'Event Horizon',
    labelZh: '事件视界',
    descTh: 'น้ำเงินเข้ม · ส้มอำพัน/แดง',
    descEn: 'Abyss Blue · Amber/Red',
    descZh: '深蓝夜幕 · 琥珀橙红',
    swatches: ['#050919', '#F97316', '#EF4444'],
    canvas: {
      titleGradient: ['#040817', '#0D142E', '#030510'],
      gridRgb: [249, 115, 22],
      primaryHex: '#F97316',
      primaryRgb: [249, 115, 22],
      secondaryHex: '#EF4444',
      secondaryRgb: [239, 68, 68],
      particleTint: 'rgba(254, 215, 170, 0.55)',
      hues: [25, 4, 38],
      scalePalettes: [
        { exp: 0, inner: [13, 20, 46], outer: [4, 8, 23] },
        { exp: 3, inner: [22, 22, 54], outer: [5, 8, 22] },
        { exp: 6, inner: [36, 18, 42], outer: [8, 6, 20] },
        { exp: 9, inner: [46, 14, 24], outer: [10, 4, 14] },
        { exp: 12, inner: [28, 8, 16], outer: [5, 2, 10] },
        { exp: 14, inner: [12, 3, 8], outer: [2, 1, 5] },
      ],
    },
  },
  {
    id: 'planck-lattice',
    labelTh: 'Planck Lattice',
    labelEn: 'Planck Lattice',
    labelZh: '普朗克晶格',
    descTh: 'กราไฟต์ · มรกต/ไซยาไนต์',
    descEn: 'Graphite · Emerald/Cyan',
    descZh: '深石墨灰 · 翡翠青实验室',
    swatches: ['#0B0E11', '#10B981', '#22D3EE'],
    canvas: {
      titleGradient: ['#0B0E11', '#141B22', '#080B0E'],
      gridRgb: [16, 185, 129],
      primaryHex: '#10B981',
      primaryRgb: [16, 185, 129],
      secondaryHex: '#22D3EE',
      secondaryRgb: [34, 211, 238],
      particleTint: 'rgba(167, 243, 208, 0.55)',
      hues: [160, 188, 145],
      scalePalettes: [
        { exp: 0, inner: [20, 27, 34], outer: [11, 14, 17] },
        { exp: 3, inner: [18, 34, 38], outer: [10, 15, 18] },
        { exp: 6, inner: [14, 38, 40], outer: [8, 15, 17] },
        { exp: 9, inner: [12, 34, 34], outer: [7, 13, 14] },
        { exp: 12, inner: [9, 24, 25], outer: [5, 10, 11] },
        { exp: 14, inner: [5, 12, 13], outer: [2, 6, 7] },
      ],
    },
  },
];

export const THEME_SKIN_MAP: Record<ThemeSkinId, ThemeSkinMeta> = {
  'quantum-void': THEME_SKINS[0],
  'event-horizon': THEME_SKINS[1],
  'planck-lattice': THEME_SKINS[2],
};

export function isValidThemeSkin(val: unknown): val is ThemeSkinId {
  return val === 'quantum-void' || val === 'event-horizon' || val === 'planck-lattice';
}

export function getThemeSkinMeta(skin?: ThemeSkinId | null): ThemeSkinMeta {
  return isValidThemeSkin(skin) ? THEME_SKIN_MAP[skin] : THEME_SKIN_MAP[DEFAULT_THEME_SKIN];
}

export function applyThemeSkinToRoot(skin?: ThemeSkinId | null): ThemeSkinId {
  const validSkin = isValidThemeSkin(skin) ? skin : DEFAULT_THEME_SKIN;
  if (typeof document !== 'undefined') {
    document.documentElement.setAttribute('data-theme', validSkin);
  }
  return validSkin;
}
