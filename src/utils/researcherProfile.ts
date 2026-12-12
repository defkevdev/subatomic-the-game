import {
  PixelAvatarId,
  PixelFrameId,
  PromptCategory,
  RarityTier,
  ResearcherProfile,
  ResearcherTitleId,
  RoundResult,
} from '../types/game';
import { QuantumRankId } from './quantumRank';

export const MAX_RESEARCHER_LEVEL = 333;

/**
 * Exponential/Polynomial XP requirement to advance from `level` to `level + 1`.
 */
export function requiredXP(level: number): number {
  const safe = Math.max(1, Math.min(MAX_RESEARCHER_LEVEL - 1, Math.floor(level)));
  return Math.floor(100 * Math.pow(safe, 1.35));
}

export interface LevelProgressState {
  level: number;
  totalXp: number;
  currentLevelXp: number;
  requiredForNext: number;
  progressPct: number;
  isMaxLevel: boolean;
}

export function getLevelStateFromTotalXp(totalXpInput: number): LevelProgressState {
  const totalXp = Math.max(0, Math.floor(totalXpInput));
  let remaining = totalXp;
  let level = 1;

  while (level < MAX_RESEARCHER_LEVEL) {
    const req = requiredXP(level);
    if (remaining >= req) {
      remaining -= req;
      level += 1;
    } else {
      return {
        level,
        totalXp,
        currentLevelXp: remaining,
        requiredForNext: req,
        progressPct: Math.min(100, Math.max(0, (remaining / req) * 100)),
        isMaxLevel: false,
      };
    }
  }

  return {
    level: MAX_RESEARCHER_LEVEL,
    totalXp,
    currentLevelXp: 0,
    requiredForNext: 0,
    progressPct: 100,
    isMaxLevel: true,
  };
}

export interface RunXpBreakdown {
  basePointsXp: number;
  depthBonusXp: number;
  rarityBonusXp: number;
  streakBonusXp: number;
  multiplier: number;
  totalEarnedXp: number;
}

export function calculateRunXpBreakdown(
  results: RoundResult[],
  totalPoints: number,
  scaleExponent: number,
  mode: 'classic' | 'endless' | 'event_horizon' = 'classic'
): RunXpBreakdown {
  const basePointsXp = Math.max(0, Math.round(totalPoints));
  const depthBonusXp = Math.max(0, Math.round(scaleExponent * 14));

  let rarityBonusXp = 0;
  let maxStreak = 0;
  for (const r of results) {
    if (r.tier === 'rare') rarityBonusXp += 15;
    else if (r.tier === 'deep_cut') rarityBonusXp += 35;
    else if (r.tier === 'krillion') rarityBonusXp += 65;
    if (r.streakCount && r.streakCount > maxStreak) {
      maxStreak = r.streakCount;
    }
  }

  const streakBonusXp = maxStreak >= 2 ? (maxStreak - 1) * 18 : 0;
  const rawTotal = basePointsXp + depthBonusXp + rarityBonusXp + streakBonusXp;
  const baseEarned = results.length > 0 ? Math.max(20, rawTotal) : 0;
  const multiplier = mode === 'event_horizon' ? 2.5 : 1;
  const totalEarnedXp = Math.round(baseEarned * multiplier);

  return {
    basePointsXp,
    depthBonusXp,
    rarityBonusXp,
    streakBonusXp,
    multiplier,
    totalEarnedXp,
  };
}

const TIER_ORDER: Record<RarityTier, number> = {
  miss: 0,
  plankton: 1,
  too_clever: 2,
  schooler: 3,
  rare: 4,
  deep_cut: 5,
  krillion: 6,
};

export function pickHigherTier(a: RarityTier, b: RarityTier): RarityTier {
  return TIER_ORDER[a] >= TIER_ORDER[b] ? a : b;
}

export function hasReachedTier(highest: RarityTier, target: RarityTier): boolean {
  return TIER_ORDER[highest] >= TIER_ORDER[target];
}

export interface ResearcherTitleMeta {
  id: ResearcherTitleId;
  titleEn: string;
  titleTh: string;
  titleZh: string;
  unlockHintTh: string;
  unlockHintEn: string;
  unlockHintZh: string;
  accentColor: string;
}

export const RESEARCHER_TITLES: ResearcherTitleMeta[] = [
  {
    id: 'lab_intern',
    titleEn: 'Lab Intern',
    titleTh: 'นักศึกษาฝึกงานห้องแล็บ',
    titleZh: '实验室见习生',
    unlockHintTh: 'ตำแหน่งเริ่มต้น',
    unlockHintEn: 'Starting Role',
    unlockHintZh: '初始头衔',
    accentColor: '#94A3B8',
  },
  {
    id: 'particle_analyst',
    titleEn: 'Field Particle Analyst',
    titleTh: 'นักวิเคราะห์อนุภาคภาคสนาม',
    titleZh: '外勤粒子分析员',
    unlockHintTh: 'ตอบระดับ Molecular ขึ้นไป',
    unlockHintEn: 'Reach Molecular tier',
    unlockHintZh: '达成“分子层级”及以上评级',
    accentColor: '#10B981',
  },
  {
    id: 'subatomic_specialist',
    titleEn: 'Subatomic Specialist',
    titleTh: 'ผู้เชี่ยวชาญด้านอนุภาคย่อย',
    titleZh: '亚原子专员',
    unlockHintTh: 'ตอบระดับ Subatomic ขึ้นไป',
    unlockHintEn: 'Reach Subatomic tier',
    unlockHintZh: '达成“亚原子级”及以上评级',
    accentColor: '#A78BFA',
  },
  {
    id: 'quark_architect_role',
    titleEn: 'Senior Quark Architect',
    titleTh: 'สถาปนิกควาร์กอาวุโส',
    titleZh: '高级夸克构筑师',
    unlockHintTh: 'ตอบระดับ Quark-Gluon ขึ้นไป',
    unlockHintEn: 'Reach Quark-Gluon tier',
    unlockHintZh: '达成“夸克胶子级”及以上评级',
    accentColor: '#F472B6',
  },
  {
    id: 'singularity_director',
    titleEn: 'Director of Quantum Singularity',
    titleTh: 'ผู้อำนวยการเอกฐานควอนตัม',
    titleZh: '量子奇点主管',
    unlockHintTh: 'ตอบระดับ Planck Singularity',
    unlockHintEn: 'Reach Planck Singularity tier',
    unlockHintZh: '达成“普朗克奇点”评级',
    accentColor: '#FACC15',
  },
  {
    id: 'grand_overseer',
    titleEn: 'Grand Overseer of the Matrix',
    titleTh: 'ผู้ควบคุมเมทริกซ์ระดับสูงสุด',
    titleZh: '矩阵最高监督者',
    unlockHintTh: 'ถึง Level 333',
    unlockHintEn: 'Reach Level 333',
    unlockHintZh: '达到 LV. 333',
    accentColor: '#C084FC',
  },
];

export function isTitleUnlocked(
  titleId: ResearcherTitleId,
  profile: Pick<ResearcherProfile, 'highestTier' | 'level'>
): boolean {
  switch (titleId) {
    case 'lab_intern':
      return true;
    case 'particle_analyst':
      return hasReachedTier(profile.highestTier, 'schooler');
    case 'subatomic_specialist':
      return hasReachedTier(profile.highestTier, 'rare');
    case 'quark_architect_role':
      return hasReachedTier(profile.highestTier, 'deep_cut');
    case 'singularity_director':
      return hasReachedTier(profile.highestTier, 'krillion');
    case 'grand_overseer':
      return profile.level >= MAX_RESEARCHER_LEVEL;
  }
}

export function getHighestUnlockedTitle(
  profile: Pick<ResearcherProfile, 'highestTier' | 'level'>
): ResearcherTitleId {
  for (let i = RESEARCHER_TITLES.length - 1; i >= 0; i--) {
    if (isTitleUnlocked(RESEARCHER_TITLES[i].id, profile)) {
      return RESEARCHER_TITLES[i].id;
    }
  }
  return 'lab_intern';
}

export function getTitleMeta(titleId: ResearcherTitleId): ResearcherTitleMeta {
  return RESEARCHER_TITLES.find((t) => t.id === titleId) ?? RESEARCHER_TITLES[0];
}

export interface PixelAvatarMeta {
  id: PixelAvatarId;
  code: string;
  nameEn: string;
  nameTh: string;
  nameZh: string;
  descTh: string;
  descEn: string;
  descZh: string;
  unlockHintTh?: string;
  unlockHintEn?: string;
  unlockHintZh?: string;
}

export const PIXEL_AVATARS: PixelAvatarMeta[] = [
  {
    id: 'scientist_01',
    code: '#01',
    nameEn: 'Dr. Amara',
    nameTh: 'ดร. อมรา (แว่นฟ้าเรืองแสง)',
    nameZh: '阿玛拉博士 (青蓝护目镜)',
    descTh: 'นักฟิสิกส์อนุภาคหญิง ผมแอฟโฟร แว่นสแกนสีฟ้า',
    descEn: 'Afro-hair researcher with cyan AR visor',
    descZh: '佩戴青蓝 AR 扫描护目镜的粒子物理学家',
  },
  {
    id: 'scientist_02',
    code: '#02',
    nameEn: 'Kenji Sato',
    nameTh: 'เคนจิ ซาโตะ (โค้ทแล็บเข้ม)',
    nameZh: '佐藤健司 (深色实验服)',
    descTh: 'นักวิจัยผมยาวมัดรวบ เสื้อโค้ทสีเข้มและหูฟัง',
    descEn: 'Tied-back dark hair, lab coat & headset',
    descZh: '束发深色实验服配通信耳机研究员',
  },
  {
    id: 'scientist_03',
    code: '#03',
    nameEn: 'Priya Nair',
    nameTh: 'ปรียา แนร์ (หน้ากากสแกน)',
    nameZh: '普里娅·奈尔 (扫描面罩)',
    descTh: 'นักวิจัยผมเปียยาว สวมหน้ากากสแกนอนุภาค',
    descEn: 'Long braid with particle scanner respirator',
    descZh: '长辫配粒子探测呼吸面罩研究员',
  },
  {
    id: 'scientist_04',
    code: '#04',
    nameEn: 'Prof. Henrik',
    nameTh: 'ศ. เฮนริก (แว่นกันลมไซไฟ)',
    nameZh: '亨里克教授 (科幻风镜)',
    descTh: 'นักวิจัยมีหนวดเครา สวมแว่น Goggles ไซไฟ',
    descEn: 'Bearded researcher with amber sci-fi goggles',
    descZh: '蓄须并佩戴琥珀色科幻护目镜的学者',
  },
  {
    id: 'scientist_05',
    code: '#05',
    nameEn: 'Valeria Cruz',
    nameTh: 'วาเลเรีย (ผมม่วงนีออน)',
    nameZh: '瓦莱丽亚 (霓虹紫发)',
    descTh: 'นักวิจัยผมสั้นประบ่าสีม่วงนีออน ชุดปฏิบัติการควอนตัม',
    descEn: 'Neon-violet hair in quantum ops suit',
    descZh: '霓虹紫齐肩短发配量子行动服研究员',
  },
  {
    id: 'scientist_06',
    code: '#06',
    nameEn: 'Marcus Vance',
    nameTh: 'มาร์คัส (เกราะพลังงาน)',
    nameZh: '马库斯·万斯 (能量护甲)',
    descTh: 'นักวิจัยผมเดรดล็อกส์ สวมชุดเกราะพลังงาน',
    descEn: 'Dreadlocks researcher in energy armor',
    descZh: '脏辫造型并身着能量装甲的研究员',
  },
  {
    id: 'scientist_07',
    code: '#07',
    nameEn: 'Min-ji Park',
    nameTh: 'มินจี (แว่นอัจฉริยะ)',
    nameZh: '朴敏智 (智能眼镜)',
    descTh: 'นักวิจัยผมบ๊อบสั้น สวมแว่นตาอัจฉริยะ',
    descEn: 'Short bob hair with emerald smart glasses',
    descZh: '波波头配翡翠智能分析眼镜的研究员',
  },
  {
    id: 'scientist_08',
    code: '#08',
    nameEn: 'Nova Reyes',
    nameTh: 'โนวา (ฮู้ดไซเบอร์ผมเงิน)',
    nameZh: '诺瓦·雷耶斯 (银发赛博兜帽)',
    descTh: 'นักวิจัย Non-binary ผมสีเงินอันเดอร์คัต ฮู้ดไซเบอร์',
    descEn: 'Silver undercut in neon-trimmed cyber hood',
    descZh: '银发铲青搭配霓虹赛博兜帽的研究员',
  },
  {
    id: 'scientist_09',
    code: '#09',
    nameEn: 'Prof. Albert V.',
    nameTh: 'ศ. อัลเบิร์ต (นักฟิสิกส์ทฤษฎี)',
    nameZh: '阿尔伯特教授 (理论物理泰斗)',
    descTh: 'ศาสตราจารย์สูงวัยผมขาวฟู สไตล์นักฟิสิกส์ทฤษฎี',
    descEn: 'Elder theoretical physicist with wild white hair',
    descZh: '一头蓬松白发的资深理论物理学教授',
  },
  {
    id: 'quantum_entity_10',
    code: '#10',
    nameEn: 'Quantum Entity',
    nameTh: 'ร่างพลังงานควอนตัม #10',
    nameZh: '量子能量体 #10',
    descTh: 'ร่างพลังงานมนุษย์โปร่งแสงเรืองแสงสีฟ้า-ม่วง',
    descEn: 'Translucent cyan-violet quantum energy being',
    descZh: '散发青紫色光芒的半透明高维量子生命体',
    unlockHintTh: 'ปลดล็อก: ถึง LV. 50 หรือตอบระดับ Planck ได้',
    unlockHintEn: 'Unlock: Reach LV. 50 or score a Planck Hit',
    unlockHintZh: '解锁条件：达到 LV. 50 或获得一次普朗克奇点命中',
  },
];

export function isAvatarUnlocked(
  avatarId: PixelAvatarId,
  profile: Pick<ResearcherProfile, 'level' | 'highestTier' | 'stats'>
): boolean {
  if (avatarId !== 'quantum_entity_10') return true;
  return (
    profile.level >= 50 ||
    profile.stats.totalPlanckHits > 0 ||
    profile.highestTier === 'krillion'
  );
}

export interface PixelFrameMeta {
  id: PixelFrameId;
  nameEn: string;
  nameTh: string;
  nameZh: string;
  accentColor: string;
  unlockHintTh: string;
  unlockHintEn: string;
  unlockHintZh: string;
}

export const PIXEL_FRAMES: PixelFrameMeta[] = [
  {
    id: 'standard_steel',
    nameEn: 'Standard Steel',
    nameTh: 'เหล็กห้องแล็บ',
    nameZh: '标准实验钢框',
    accentColor: '#94A3B8',
    unlockHintTh: 'ปลดล็อกเริ่มต้น',
    unlockHintEn: 'Default unlocked',
    unlockHintZh: '初始解锁',
  },
  {
    id: 'cyan_grid',
    nameEn: 'Cyan Grid',
    nameTh: 'กริดไซอันเรืองแสง',
    nameZh: '青蓝脉冲网格',
    accentColor: '#38BDF8',
    unlockHintTh: 'เล่นครบ 1 รอบ หรือ LV. 2',
    unlockHintEn: 'Complete 1 run or LV. 2',
    unlockHintZh: '完成 1 局实验或达到 LV. 2',
  },
  {
    id: 'emerald_lab',
    nameEn: 'Emerald Lab',
    nameTh: 'ผลึกมรกต',
    nameZh: '翡翠晶体框',
    accentColor: '#10B981',
    unlockHintTh: 'LV. 3 หรือระดับ Molecular',
    unlockHintEn: 'LV. 3 or Molecular tier',
    unlockHintZh: '达到 LV. 3 或“分子层级”评级',
  },
  {
    id: 'amber_warning',
    nameEn: 'Amber Warning',
    nameTh: 'แถบเตือนกัมมันตรังสี',
    nameZh: '琥珀辐射警戒',
    accentColor: '#F59E0B',
    unlockHintTh: 'ถึง LV. 5',
    unlockHintEn: 'Reach LV. 5',
    unlockHintZh: '达到 LV. 5',
  },
  {
    id: 'amethyst_orbit',
    nameEn: 'Amethyst Orbit',
    nameTh: 'อเมทิสต์โคจร',
    nameZh: '紫晶轨道环',
    accentColor: '#A855F7',
    unlockHintTh: 'LV. 8 หรือระดับ Subatomic',
    unlockHintEn: 'LV. 8 or Subatomic tier',
    unlockHintZh: '达到 LV. 8 或“亚原子级”评级',
  },
  {
    id: 'neon_glitch',
    nameEn: 'Neon Glitch',
    nameTh: 'นีออนกลิตช์',
    nameZh: '霓虹故障相位',
    accentColor: '#F472B6',
    unlockHintTh: 'ถึง LV. 12',
    unlockHintEn: 'Reach LV. 12',
    unlockHintZh: '达到 LV. 12',
  },
  {
    id: 'plasma_fire',
    nameEn: 'Plasma Fire',
    nameTh: 'เปลวไฟพลาสม่า',
    nameZh: '等离子焰流',
    accentColor: '#F97316',
    unlockHintTh: 'ถึง LV. 18',
    unlockHintEn: 'Reach LV. 18',
    unlockHintZh: '达到 LV. 18',
  },
  {
    id: 'void_horizon',
    nameEn: 'Void Horizon',
    nameTh: 'ขอบฟ้าหลุมดำ',
    nameZh: '虚空视界框',
    accentColor: '#C084FC',
    unlockHintTh: 'LV. 25 หรือระดับ Quark-Gluon',
    unlockHintEn: 'LV. 25 or Quark-Gluon tier',
    unlockHintZh: '达到 LV. 25 或“夸克胶子级”评级',
  },
  {
    id: 'golden_planck',
    nameEn: 'Golden Planck',
    nameTh: 'มงกุฎทองคำพลังค์',
    nameZh: '黄金普朗克桂冠',
    accentColor: '#FACC15',
    unlockHintTh: 'ตอบระดับ Planck หรือ LV. 35',
    unlockHintEn: 'Score Planck Hit or LV. 35',
    unlockHintZh: '达成普朗克奇点或达到 LV. 35',
  },
  {
    id: 'transcendent_333',
    nameEn: 'Transcendent 333',
    nameTh: 'ออร่าควอนตัม 333',
    nameZh: '超验光环 333',
    accentColor: '#FEF08A',
    unlockHintTh: 'ถึง LV. 333 หรือแรงก์ The Singularity',
    unlockHintEn: 'LV. 333 or The Singularity rank',
    unlockHintZh: '达到 LV. 333 或“奇点洞察者”段位',
  },
];

export function isFrameUnlocked(
  frameId: PixelFrameId,
  profile: Pick<ResearcherProfile, 'level' | 'highestTier' | 'stats' | 'unlockedRanks'>
): boolean {
  switch (frameId) {
    case 'standard_steel':
      return true;
    case 'cyan_grid':
      return profile.level >= 2 || profile.stats.totalRuns >= 1;
    case 'emerald_lab':
      return profile.level >= 3 || hasReachedTier(profile.highestTier, 'schooler');
    case 'amber_warning':
      return profile.level >= 5;
    case 'amethyst_orbit':
      return profile.level >= 8 || hasReachedTier(profile.highestTier, 'rare');
    case 'neon_glitch':
      return profile.level >= 12;
    case 'plasma_fire':
      return profile.level >= 18;
    case 'void_horizon':
      return profile.level >= 25 || hasReachedTier(profile.highestTier, 'deep_cut');
    case 'golden_planck':
      return (
        profile.level >= 35 ||
        profile.stats.totalPlanckHits > 0 ||
        profile.highestTier === 'krillion'
      );
    case 'transcendent_333':
      return (
        profile.level >= MAX_RESEARCHER_LEVEL ||
        profile.unlockedRanks.includes('singularity')
      );
  }
}

export function formatResearcherIdCode(uid: string): string {
  const cleaned = uid.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
  const six = (cleaned.slice(0, 6) || '000000').padEnd(6, '0');
  return `#Q-${six}`;
}

export const ALL_QUANTUM_RANK_ORDER: QuantumRankId[] = [
  'singularity',
  'quark_architect',
  'subatomic_explorer',
  'molecular_thinker',
  'observer_trapper',
  'macroscopic_citizen',
  'decoherence',
];

export function createDefaultResearcherProfile(
  uid: string,
  displayName: string
): ResearcherProfile {
  return {
    uid,
    displayName: (displayName.trim() || 'Quantum Researcher').slice(0, 40),
    xp: 0,
    level: 1,
    selectedAvatar: 'scientist_01',
    selectedFrame: 'standard_steel',
    equippedTitle: 'lab_intern',
    highestTier: 'miss',
    unlockedRanks: [],
    seenPromptIds: [],
    stats: {
      totalRuns: 0,
      bestClassicExponent: 0,
      bestEndlessExponent: 0,
      totalPlanckHits: 0,
      totalQuarkCuts: 0,
      totalCorrect: 0,
    },
    categoryStats: {},
    rarestAnswers: [],
    recentRuns: [],
    ehRankStep: 0,
    ehRp: 0,
    ehLastPlayedAtMs: 0,
    ehRuns: 0,
    ehPeakRankStep: 0,
    ehBestCorrect: 0,
    ehTotalAnswers: 0,
    ehTotalCorrect: 0,
    ehTotalDurationSec: 0,
  };
}

export function applyRunToResearcherProfile(
  prev: ResearcherProfile,
  params: {
    mode: 'classic' | 'endless' | 'event_horizon';
    category: PromptCategory;
    results: RoundResult[];
    totalPoints: number;
    scaleExponent: number;
    earnedRankId: QuantumRankId;
    runRecord: ResearcherProfile['recentRuns'][number];
    seenPromptIdsMerged: string[];
    ehNextRankStep?: number;
    ehNextRp?: number;
    ehLastPlayedAtMs?: number;
  }
): {
  nextProfile: ResearcherProfile;
  xpBreakdown: RunXpBreakdown;
  prevLevel: number;
  newLevel: number;
  leveledUp: boolean;
} {
  const {
    mode,
    category,
    results,
    totalPoints,
    scaleExponent,
    earnedRankId,
    runRecord,
    seenPromptIdsMerged,
    ehNextRankStep,
    ehNextRp,
    ehLastPlayedAtMs,
  } = params;

  const xpBreakdown = calculateRunXpBreakdown(results, totalPoints, scaleExponent, mode);
  const prevLevelState = getLevelStateFromTotalXp(prev.xp);
  const nextTotalXp = prev.xp + xpBreakdown.totalEarnedXp;
  const nextLevelState = getLevelStateFromTotalXp(nextTotalXp);

  let nextHighestTier = prev.highestTier;
  let quarkCount = 0;
  let planckCount = 0;
  let correctCount = 0;
  let runDurationSec = 0;
  const newRarest = [...prev.rarestAnswers];
  const seenAnswerKeys = new Set(
    newRarest.map((item) => `${item.promptId}::${item.answerLabel.toLowerCase()}`)
  );

  for (const r of results) {
    nextHighestTier = pickHigherTier(nextHighestTier, r.tier);
    if (r.tier !== 'miss') correctCount += 1;
    if (r.tier === 'deep_cut') quarkCount += 1;
    if (r.tier === 'krillion') planckCount += 1;
    runDurationSec += r.answerElapsedSec ?? 0;

    if ((r.tier === 'deep_cut' || r.tier === 'krillion') && r.matchedAnswer) {
      const key = `${r.prompt.id}::${r.matchedAnswer.label.toLowerCase()}`;
      if (!seenAnswerKeys.has(key)) {
        seenAnswerKeys.add(key);
        newRarest.unshift({
          promptId: r.prompt.id,
          promptText: r.prompt.prompt,
          answerLabel: r.matchedAnswer.label,
          tier: r.tier,
          sharePct: r.matchedAnswer.sharePct,
          unlockedAtIso: new Date().toISOString(),
        });
      }
    }
  }

  const nextUnlockedRanks = prev.unlockedRanks.includes(earnedRankId)
    ? prev.unlockedRanks
    : [...prev.unlockedRanks, earnedRankId];

  const prevHighestAutoTitle = getHighestUnlockedTitle({
    highestTier: prev.highestTier,
    level: prev.level,
  });
  const nextHighestAutoTitle = getHighestUnlockedTitle({
    highestTier: nextHighestTier,
    level: nextLevelState.level,
  });

  const nextEquippedTitle =
    prev.equippedTitle === prevHighestAutoTitle
      ? nextHighestAutoTitle
      : prev.equippedTitle;

  const prevCat = prev.categoryStats[category] ?? {
    runs: 0,
    prompts: 0,
    totalPoints: 0,
    bestExponent: 0,
  };

  const nextCategoryStats: ResearcherProfile['categoryStats'] = {
    ...prev.categoryStats,
    [category]: {
      runs: prevCat.runs + 1,
      prompts: prevCat.prompts + results.length,
      totalPoints: prevCat.totalPoints + totalPoints,
      bestExponent: Math.max(prevCat.bestExponent, scaleExponent),
    },
  };

  const nextEhRankStep = typeof ehNextRankStep === 'number' ? ehNextRankStep : prev.ehRankStep ?? 0;
  const nextEhRp = typeof ehNextRp === 'number' ? ehNextRp : prev.ehRp ?? 0;
  const isEh = mode === 'event_horizon';
  const nextEhRuns = isEh ? (prev.ehRuns ?? 0) + 1 : prev.ehRuns ?? 0;
  const nextEhPeakRankStep = Math.max(prev.ehPeakRankStep ?? 0, nextEhRankStep, prev.ehRankStep ?? 0);
  const nextEhBestCorrect = isEh ? Math.max(prev.ehBestCorrect ?? 0, correctCount) : (prev.ehBestCorrect ?? 0);
  const nextEhTotalAnswers = isEh ? (prev.ehTotalAnswers ?? 0) + results.length : (prev.ehTotalAnswers ?? 0);
  const nextEhTotalCorrect = isEh ? (prev.ehTotalCorrect ?? 0) + correctCount : (prev.ehTotalCorrect ?? 0);
  const nextEhTotalDurationSec = isEh ? (prev.ehTotalDurationSec ?? 0) + runDurationSec : (prev.ehTotalDurationSec ?? 0);

  const nextProfile: ResearcherProfile = {
    ...prev,
    xp: nextTotalXp,
    level: nextLevelState.level,
    highestTier: nextHighestTier,
    equippedTitle: nextEquippedTitle,
    unlockedRanks: nextUnlockedRanks.slice(0, 7),
    seenPromptIds: seenPromptIdsMerged.slice(-500),
    stats: {
      totalRuns: prev.stats.totalRuns + 1,
      bestClassicExponent:
        mode === 'classic'
          ? Math.max(prev.stats.bestClassicExponent, scaleExponent)
          : prev.stats.bestClassicExponent,
      bestEndlessExponent:
        mode === 'endless' || mode === 'event_horizon'
          ? Math.max(prev.stats.bestEndlessExponent, scaleExponent)
          : prev.stats.bestEndlessExponent,
      totalPlanckHits: prev.stats.totalPlanckHits + planckCount,
      totalQuarkCuts: prev.stats.totalQuarkCuts + quarkCount,
      totalCorrect: prev.stats.totalCorrect + correctCount,
    },
    categoryStats: nextCategoryStats,
    rarestAnswers: newRarest.slice(0, 60),
    recentRuns: [runRecord, ...prev.recentRuns].slice(0, 12),
    ehRankStep: nextEhRankStep,
    ehRp: nextEhRp,
    ehLastPlayedAtMs:
      typeof ehLastPlayedAtMs === 'number'
        ? ehLastPlayedAtMs
        : prev.ehLastPlayedAtMs ?? 0,
    ehRuns: nextEhRuns,
    ehPeakRankStep: nextEhPeakRankStep,
    ehBestCorrect: nextEhBestCorrect,
    ehTotalAnswers: nextEhTotalAnswers,
    ehTotalCorrect: nextEhTotalCorrect,
    ehTotalDurationSec: Number(nextEhTotalDurationSec.toFixed(2)),
  };

  return {
    nextProfile,
    xpBreakdown,
    prevLevel: prevLevelState.level,
    newLevel: nextLevelState.level,
    leveledUp: nextLevelState.level > prevLevelState.level,
  };
}
