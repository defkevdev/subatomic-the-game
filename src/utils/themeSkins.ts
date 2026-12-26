import { ThemeSkinId } from '../types/game';

export const DEFAULT_THEME_SKIN: ThemeSkinId = 'christmas-lab';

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
  {
    id: 'cryo-chamber',
    labelTh: 'Cryo Chamber',
    labelEn: 'Cryo Chamber',
    labelZh: '低温冷冻舱',
    descTh: 'น้ำเงินเย็นจัด · ฟ้า/เงิน',
    descEn: 'Subzero Blue · Ice/Silver',
    descZh: '极寒深蓝 · 冰蓝银边',
    swatches: ['#030914', '#67E8F9', '#CBD5E1'],
    canvas: {
      titleGradient: ['#030914', '#08182E', '#02060F'],
      gridRgb: [148, 210, 235],
      primaryHex: '#67E8F9',
      primaryRgb: [103, 232, 249],
      secondaryHex: '#CBD5E1',
      secondaryRgb: [203, 213, 225],
      particleTint: 'rgba(226, 232, 240, 0.6)',
      hues: [190, 205, 215],
      scalePalettes: [
        { exp: 0, inner: [8, 24, 46], outer: [3, 9, 20] },
        { exp: 3, inner: [10, 32, 58], outer: [3, 10, 24] },
        { exp: 6, inner: [14, 38, 66], outer: [4, 12, 28] },
        { exp: 9, inner: [16, 30, 56], outer: [4, 9, 22] },
        { exp: 12, inner: [10, 20, 40], outer: [2, 5, 14] },
        { exp: 14, inner: [4, 9, 20], outer: [1, 3, 8] },
      ],
    },
  },
  {
    id: 'plasma-core',
    labelTh: 'Plasma Core',
    labelEn: 'Plasma Core',
    labelZh: '等离子核心',
    descTh: 'ม่วงเข้ม · มาเจนต้าเรืองแสง',
    descEn: 'Deep Violet · Soft Magenta',
    descZh: '深紫核心 · 柔光品红',
    swatches: ['#0B0516', '#C084FC', '#E879F9'],
    canvas: {
      titleGradient: ['#0B0516', '#1B0B36', '#070310'],
      gridRgb: [192, 132, 252],
      primaryHex: '#C084FC',
      primaryRgb: [192, 132, 252],
      secondaryHex: '#E879F9',
      secondaryRgb: [232, 121, 249],
      particleTint: 'rgba(245, 208, 254, 0.55)',
      hues: [282, 314, 262],
      scalePalettes: [
        { exp: 0, inner: [27, 11, 54], outer: [11, 5, 22] },
        { exp: 3, inner: [38, 12, 66], outer: [12, 5, 24] },
        { exp: 6, inner: [50, 14, 70], outer: [14, 4, 24] },
        { exp: 9, inner: [54, 12, 56], outer: [13, 3, 18] },
        { exp: 12, inner: [34, 8, 40], outer: [8, 2, 12] },
        { exp: 14, inner: [14, 4, 18], outer: [3, 1, 6] },
      ],
    },
  },
  {
    id: 'singularity-gold',
    labelTh: 'Singularity Gold',
    labelEn: 'Singularity Gold',
    labelZh: '奇点曜金',
    descTh: 'ดำสนิท · ทอง/อำพันเส้นบาง',
    descEn: 'Pure Black · Gold/Amber',
    descZh: '极夜纯黑 · 金珀细线',
    swatches: ['#050505', '#EAB308', '#F59E0B'],
    canvas: {
      titleGradient: ['#040404', '#13100A', '#020202'],
      gridRgb: [234, 179, 8],
      primaryHex: '#EAB308',
      primaryRgb: [234, 179, 8],
      secondaryHex: '#F59E0B',
      secondaryRgb: [245, 158, 11],
      particleTint: 'rgba(254, 243, 199, 0.55)',
      hues: [44, 34, 50],
      scalePalettes: [
        { exp: 0, inner: [19, 16, 10], outer: [4, 4, 4] },
        { exp: 3, inner: [28, 22, 10], outer: [5, 4, 3] },
        { exp: 6, inner: [36, 26, 10], outer: [6, 5, 3] },
        { exp: 9, inner: [32, 22, 8], outer: [5, 4, 2] },
        { exp: 12, inner: [20, 14, 6], outer: [3, 2, 1] },
        { exp: 14, inner: [8, 6, 3], outer: [1, 1, 1] },
      ],
    },
  },
  {
    id: 'christmas-lab',
    labelTh: 'คริสต์มาสแล็บ',
    labelEn: 'Christmas Lab',
    labelZh: '圣诞实验室',
    descTh: 'เขียวไพน์เข้ม · แดง/มรกต/ทอง',
    descEn: 'Dark Pine · Red/Emerald/Gold',
    descZh: '深松墨绿 · 红绿金霓虹',
    swatches: ['#070F0B', '#E11D48', '#10B981'],
    canvas: {
      titleGradient: ['#1C070D', '#07160F', '#040907'],
      gridRgb: [16, 185, 129],
      primaryHex: '#10B981',
      primaryRgb: [16, 185, 129],
      secondaryHex: '#E11D48',
      secondaryRgb: [225, 29, 72],
      particleTint: 'rgba(254, 226, 226, 0.56)',
      hues: [348, 156, 44],
      scalePalettes: [
        { exp: 0, inner: [10, 36, 24], outer: [26, 6, 12] },
        { exp: 3, inner: [42, 10, 19], outer: [7, 22, 15] },
        { exp: 6, inner: [12, 42, 27], outer: [24, 6, 11] },
        { exp: 9, inner: [46, 11, 21], outer: [6, 18, 12] },
        { exp: 12, inner: [10, 30, 20], outer: [20, 5, 9] },
        { exp: 14, inner: [22, 6, 11], outer: [3, 10, 6] },
      ],
    },
  },
];

export const THEME_SKIN_MAP: Record<ThemeSkinId, ThemeSkinMeta> = {
  'quantum-void': THEME_SKINS[0],
  'event-horizon': THEME_SKINS[1],
  'planck-lattice': THEME_SKINS[2],
  'cryo-chamber': THEME_SKINS[3],
  'plasma-core': THEME_SKINS[4],
  'singularity-gold': THEME_SKINS[5],
  'christmas-lab': THEME_SKINS[6],
};

export function isValidThemeSkin(val: unknown): val is ThemeSkinId {
  return (
    val === 'quantum-void' ||
    val === 'event-horizon' ||
    val === 'planck-lattice' ||
    val === 'cryo-chamber' ||
    val === 'plasma-core' ||
    val === 'singularity-gold' ||
    val === 'christmas-lab'
  );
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
