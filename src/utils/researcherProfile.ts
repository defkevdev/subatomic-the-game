import {
  PixelAvatarId,
  PixelFrameId,
  PromptCategory,
  RarityTier,
  ResearcherProfile,
  ResearcherTitleId,
  RoundResult,
} from '../types/game';
import {
  DEFAULT_PROGRESSION_STATS,
  sanitizeProgressionStats,
} from './progression';
import { QuantumRankId } from './quantumRank';
import { DEFAULT_THEME_SKIN } from './themeSkins';

export const MAX_RESEARCHER_LEVEL = 333;

/**
 * Exponential/Polynomial XP requirement to advance from `level` to `level + 1`.
 */
export function requiredXP(level: number): number {
  const safe = Math.max(1, Math.min(MAX_RESEARCHER_LEVEL - 1, Math.floor(level)));
  return Math.floor(100 * Math.pow(safe, 1.35));
}

export function getMinTotalXpForLevel(level: number): number {
  const target = Math.max(1, Math.min(MAX_RESEARCHER_LEVEL, Math.floor(level)));
  let total = 0;
  for (let l = 1; l < target; l++) {
    total += requiredXP(l);
  }
  return total;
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
  isShopExclusive?: boolean;
  isMysteryReward?: boolean;
  isSeasonalFree?: boolean;
  isMilestone?: boolean;
  rarityRank?: number;
  tier?: 'standard' | 'limited' | 'gold_special' | 'seasonal_free';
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
  {
    id: 'quantum_collector',
    titleEn: 'Quantum Collector',
    titleTh: 'นักเก็บข้อมูลควอนตัม',
    titleZh: '量子数据收集者',
    unlockHintTh: 'ตอบถูกสะสมครบ 50 ข้อ',
    unlockHintEn: 'Answer 50 questions correctly',
    unlockHintZh: '累计答对 50 道题目',
    accentColor: '#E2E8F0',
    isMilestone: true,
    rarityRank: 1,
  },
  {
    id: 'tachyon_sprinter',
    titleEn: 'Tachyon Sprinter',
    titleTh: 'จอมสปีดอนุภาค',
    titleZh: '快子疾行者',
    unlockHintTh: 'Speed x2.0 สะสมครบ 10 ครั้ง',
    unlockHintEn: 'Accumulate 10 Speed x2.0 hits',
    unlockHintZh: '累计达成 10 次 Speed x2.0',
    accentColor: '#7DD3FC',
    isMilestone: true,
    rarityRank: 2,
  },
  {
    id: 'polyglot_explorer',
    titleEn: 'Polyglot Explorer',
    titleTh: 'นักสำรวจพหุภาษา',
    titleZh: '三语探索者',
    unlockHintTh: 'ตอบถูกครบทั้ง 3 ภาษา TH/EN/ZH ภาษาละ 10 ข้อ',
    unlockHintEn: 'Answer correctly in TH/EN/ZH (10 each / 30+ total)',
    unlockHintZh: '使用 TH/EN/ZH 三语各答对 10 题（累计 30+ 题）',
    accentColor: '#6EE7B7',
    isMilestone: true,
    rarityRank: 3,
  },
  {
    id: 'foam_survivor',
    titleEn: 'Foam Survivor',
    titleTh: 'ผู้รอดชีวิตจากโฟมควอนตัม',
    titleZh: '量子泡沫幸存者',
    unlockHintTh: 'Quantum Foam 30s ได้ 10 ข้อขึ้นไปในรอบเดียว',
    unlockHintEn: 'Score 10+ prompts in one Quantum Foam 30s run',
    unlockHintZh: '量子泡沫 30s 单局达成 10 题以上',
    accentColor: '#F0ABFC',
    isMilestone: true,
    rarityRank: 4,
  },
  {
    id: 'horizon_tactician',
    titleEn: 'Horizon Tactician',
    titleTh: 'นักวิเคราะห์ขอบฟ้าเหตุการณ์',
    titleZh: '视界战术师',
    unlockHintTh: 'เล่นจบ Event Horizon ครบ 5 รอบ',
    unlockHintEn: 'Complete 5 Event Horizon runs',
    unlockHintZh: '完成 5 局事件视界排位赛',
    accentColor: '#FDE68A',
    isMilestone: true,
    rarityRank: 5,
  },
  {
    id: 'abyssal_seeker',
    titleEn: 'Abyssal Seeker',
    titleTh: 'ผู้คลั่งไคล้ความลึก',
    titleZh: '深渊求索者',
    unlockHintTh: 'คำตอบระดับ Quark & Planck สะสมครบ 25 ข้อ',
    unlockHintEn: 'Collect 25 Quark & Planck answers',
    unlockHintZh: '累计获得 25 个夸克 & 普朗克级答案',
    accentColor: '#A5B4FC',
    isMilestone: true,
    rarityRank: 6,
  },
  {
    id: 'relativistic_master',
    titleEn: 'Relativistic Master',
    titleTh: 'ปรมาจารย์ความเร็วแสง',
    titleZh: '相对论宗师',
    unlockHintTh: 'Speed x2.0 ต่อเนื่อง 5 ข้อรวด หรือสะสมครบ 50 ครั้ง',
    unlockHintEn: '5 consecutive Speed x2.0 hits or 50 total',
    unlockHintZh: '连续 5 次或累计 50 次 Speed x2.0',
    accentColor: '#93C5FD',
    isMilestone: true,
    rarityRank: 7,
  },
  {
    id: 'event_horizon_breaker',
    titleEn: 'Event Horizon Breaker',
    titleTh: 'จอมทำลายขอบฟ้า',
    titleZh: '视界突破者',
    unlockHintTh: 'จบ Event Horizon แบบไม่ผิดเลย (Flawless) 1 ครั้ง',
    unlockHintEn: 'Complete 1 Flawless Event Horizon run',
    unlockHintZh: '零失误通关 1 局事件视界排位赛',
    accentColor: '#FDBA74',
    isMilestone: true,
    rarityRank: 8,
  },
  {
    id: 'atomic_encyclopedia',
    titleEn: 'Atomic Encyclopedia',
    titleTh: 'สารานุกรมระดับอะตอม',
    titleZh: '原子级百科全书',
    unlockHintTh: 'ค้นพบโจทย์ครบ 500 ข้อ หรือคำตอบระดับตำนานครบ 150 ข้อ',
    unlockHintEn: 'Discover 500 prompts or 150 legendary answers',
    unlockHintZh: '探索 500 道题目或收录 150 个传奇词条',
    accentColor: '#6EE7B7',
    isMilestone: true,
    rarityRank: 9,
  },
  {
    id: 'unbroken_singularity',
    titleEn: 'Unbroken Singularity',
    titleTh: 'เอกฐานผู้ไร้พ่าย',
    titleZh: '不败奇点',
    unlockHintTh: 'แตะแรงก์ Singularity หรือเก็บถ้วย/เหรียญตราครบ',
    unlockHintEn: 'Reach Singularity rank or unlock all trophies & medals',
    unlockHintZh: '达到奇点段位或集齐全部奖杯/徽章',
    accentColor: '#C4B5FD',
    isMilestone: true,
    rarityRank: 10,
  },
  {
    id: 'chaos_void',
    titleEn: 'THE CHAOS VOID',
    titleTh: 'โกลาหลแห่งความว่างเปล่า',
    titleZh: '混沌虚空',
    unlockHintTh: 'LIMITED EDITION · ซื้อในร้านค้าควอนตัม (33 Quanta Coin)',
    unlockHintEn: 'LIMITED EDITION · Purchase in Quantum Shop (33 Quanta Coin)',
    unlockHintZh: 'LIMITED EDITION · 量子典藏商店购买解锁 (33 量子币)',
    accentColor: '#00FF66',
    isShopExclusive: true,
    tier: 'limited',
  },
  {
    id: 'gratitude_gold',
    titleEn: 'SUBATOMIC PIONEER',
    titleTh: 'ผู้บุกเบิกแห่ง SUBATOMIC',
    titleZh: 'SUBATOMIC 先驱者',
    unlockHintTh: 'รางวัลพิเศษ · กดรับฟรีในร้านค้าควอนตัม',
    unlockHintEn: 'Special Reward · Claim free in Quantum Shop',
    unlockHintZh: '特别奖励 · 量子典藏商店免费领取',
    accentColor: '#FDE047',
    isMysteryReward: true,
    tier: 'gold_special',
  },
  {
    id: 'christmas_2027_title',
    titleEn: 'CHRISTMAS 2027',
    titleTh: 'ฉายาพิเศษวันคริสต์มาส 2027',
    titleZh: '2027 圣诞限定',
    unlockHintTh: 'รับฟรี 0 QC ในร้านค้าควอนตัม (เฉพาะผู้ล็อกอิน)',
    unlockHintEn: 'Free 0 QC claim in Quantum Shop (Signed-in only)',
    unlockHintZh: '量子典藏商店免费领取 (0 QC，登录专享)',
    accentColor: '#34D399',
    isSeasonalFree: true,
    tier: 'seasonal_free',
  },
];

export const MYSTERY_GOLD_TITLE_ID: ResearcherTitleId = 'gratitude_gold';

export function isTitleUnlocked(
  titleId: ResearcherTitleId,
  profile: Pick<ResearcherProfile, 'highestTier' | 'level'> &
    Partial<
      Pick<
        ResearcherProfile,
        | 'ownedShopItems'
        | 'mysteryRewardClaimed'
        | 'stats'
        | 'progressionStats'
        | 'recentRuns'
        | 'ehRuns'
        | 'ehRankStep'
        | 'ehPeakRankStep'
        | 'rarestAnswers'
        | 'seenPromptIds'
        | 'unlockedRanks'
        | 'unlockedAchievements'
      >
    >
): boolean {
  const prog = sanitizeProgressionStats(profile.progressionStats);
  const peakEh = Math.max(profile.ehPeakRankStep ?? 0, profile.ehRankStep ?? 0);
  const totalCorrect = profile.stats?.totalCorrect ?? 0;
  const rareTotal = (profile.stats?.totalQuarkCuts ?? 0) + (profile.stats?.totalPlanckHits ?? 0);
  const archiveCount = profile.rarestAnswers?.length ?? 0;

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
    case 'quantum_collector':
      return totalCorrect >= 50;
    case 'tachyon_sprinter':
      return prog.speed2xCount >= 10;
    case 'polyglot_explorer':
      return prog.correctLanguages.length >= 3 && totalCorrect >= 30;
    case 'foam_survivor':
      return (
        prog.quantumFoamNoHitBest >= 10 ||
        Boolean(profile.recentRuns?.some((r) => r.mode === 'endless' && r.promptsCount >= 10))
      );
    case 'horizon_tactician':
      return (profile.ehRuns ?? 0) >= 5;
    case 'abyssal_seeker':
      return rareTotal >= 25 || archiveCount >= 25;
    case 'relativistic_master':
      return prog.maxSpeed2xStreak >= 5 || prog.speed2xCount >= 50;
    case 'event_horizon_breaker':
      return (
        prog.eventHorizonFlawlessRuns >= 1 ||
        Boolean(profile.unlockedRanks?.includes('unbroken_anomaly'))
      );
    case 'atomic_encyclopedia':
      return (profile.seenPromptIds?.length ?? 0) >= 500 || archiveCount >= 150;
    case 'unbroken_singularity':
      return (
        peakEh >= 15 ||
        Boolean(profile.unlockedRanks?.includes('event_horizon_sovereign')) ||
        ((profile.unlockedRanks?.length ?? 0) >= 14 &&
          (profile.unlockedAchievements?.length ?? 0) >= 20)
      );
    case 'chaos_void':
      return Boolean(profile.ownedShopItems?.includes('chaos_void'));
    case 'gratitude_gold':
      return Boolean(profile.mysteryRewardClaimed);
    case 'christmas_2027_title':
      return Boolean(profile.ownedShopItems?.includes('christmas_2027_title'));
  }
}

export function getHighestUnlockedTitle(
  profile: Pick<ResearcherProfile, 'highestTier' | 'level'>
): ResearcherTitleId {
  for (let i = RESEARCHER_TITLES.length - 1; i >= 0; i--) {
    const candidate = RESEARCHER_TITLES[i];
    if (
      candidate.isShopExclusive ||
      candidate.isMysteryReward ||
      candidate.isSeasonalFree ||
      candidate.isMilestone
    ) continue;
    if (isTitleUnlocked(candidate.id, profile)) {
      return candidate.id;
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
    unlockHintTh: 'ถึง LV. 50 หรือตอบระดับ Planck ได้',
    unlockHintEn: 'Reach LV. 50 or score a Planck Hit',
    unlockHintZh: '达到 LV. 50 或命中普朗克奇点',
  },
  {
    id: 'chrono_walker_11',
    code: '#11',
    nameEn: 'Chrono Walker',
    nameTh: 'นักท่องมิติเวลา',
    nameZh: '时间漫步者',
    descTh: 'ผู้ควบคุมนาฬิกาควอนตัมแห่งมิติเวลาคู่ขนาน',
    descEn: 'Master of temporal acceleration across quantum timelines',
    descZh: '穿梭于平行时间线的极速量子掌控者',
    unlockHintTh: 'ทำ Speed x2.0 สะสมครบ 25 ครั้ง',
    unlockHintEn: 'Accumulate 25 Speed x2.0 hits',
    unlockHintZh: '累计完成 25 次 Speed x2.0',
  },
  {
    id: 'void_watcher_12',
    code: '#12',
    nameEn: 'Void Watcher',
    nameTh: 'ผู้เฝ้ามองหลุมดำ',
    nameZh: '虚空凝视者',
    descTh: 'ผู้สังเกตการณ์นิรนามที่จ้องมองเข้าสู่ใจกลางขอบฟ้าเหตุการณ์',
    descEn: 'Silent sentinel gazing into the event horizon abyss',
    descZh: '凝视事件视界深渊的无声守望者',
    unlockHintTh: 'แตะแรงก์ BOSON ใน Event Horizon',
    unlockHintEn: 'Reach BOSON rank in Event Horizon',
    unlockHintZh: '事件视界模式达到 BOSON 段位',
  },
  {
    id: 'quantum_cyborg_13',
    code: '#13',
    nameEn: 'Quantum Cyborg',
    nameTh: 'ไซบอร์กควอนตัม',
    nameZh: '量子义体改造人',
    descTh: 'นักวิจัยครึ่งจักรกลที่เชื่อมต่อประสาทเข้ากับเครื่องเร่งอนุภาค',
    descEn: 'Cybernetic researcher wired directly into the particle collider',
    descZh: '将神经直连对撞机的半机械实验员',
    unlockHintTh: 'ถึง LV. 50',
    unlockHintEn: 'Reach LV. 50',
    unlockHintZh: '等级达到 LV. 50',
  },
  {
    id: 'dark_alchemist_14',
    code: '#14',
    nameEn: 'Dark Alchemist',
    nameTh: 'นักเล่นแร่แปรธาตุ',
    nameZh: '暗物质炼金师',
    descTh: 'ผู้สกัดความลับแห่งสสารมืดและอนุภาคระดับพลังค์',
    descEn: 'Transmuter of dark matter and Planck-scale anomalies',
    descZh: '炼化暗物质与普朗克级奇点的秘术学者',
    unlockHintTh: 'สะสมคำตอบระดับ Planck ครบ 40 คำ',
    unlockHintEn: 'Collect 40 Planck-tier answers',
    unlockHintZh: '累计收集 40 个普朗克级答案',
  },
  {
    id: 'probability_king_15',
    code: '#15',
    nameEn: 'Probability King',
    nameTh: 'ราชันย์แห่งความน่าจะเป็น',
    nameZh: '概率之王',
    descTh: 'ราชาผู้คำนวณความน่าจะเป็นและเดิมพันแห่งโลกควอนตัม',
    descEn: 'Sovereign of quantum odds and high-stakes probability',
    descZh: '掌管量子概率与高风险博弈的王者',
    unlockHintTh: 'ทำคะแนนหมวด Poker ทะลุ 5,000 pts',
    unlockHintEn: 'Score over 5,000 pts in Poker',
    unlockHintZh: '扑克分类累计超过 5,000 分',
  },
  {
    id: 'horizon_warden_16',
    code: '#16',
    nameEn: 'Horizon Warden',
    nameTh: 'ผู้พิทักษ์ขอบฟ้าเหตุการณ์',
    nameZh: '视界守望者',
    descTh: 'อัศวินผู้เฝ้าประตูแรงโน้มถ่วงสูงสุดแห่งเอกฐาน',
    descEn: 'Armored guardian of the Singularity threshold',
    descZh: '守护奇点阈值之门的装甲哨卫',
    unlockHintTh: 'แตะแรงก์ SINGULARITY',
    unlockHintEn: 'Reach SINGULARITY rank',
    unlockHintZh: '达到 SINGULARITY 段位',
  },
  {
    id: 'pure_singularity_17',
    code: '#17',
    nameEn: 'Pure Singularity',
    nameTh: 'จิตสำนึกบริสุทธิ์',
    nameZh: '纯粹奇点意识',
    descTh: 'ตัวตนที่หลอมรวมกับแสงและสสารระดับพื้นฐานจนบริสุทธิ์',
    descEn: 'Ascended consciousness unified with pure photon light',
    descZh: '与纯粹光子及奇点能量融为一体的高维意识',
    unlockHintTh: 'ถึง LV. 150',
    unlockHintEn: 'Reach LV. 150',
    unlockHintZh: '等级达到 LV. 150',
  },
  {
    id: 'cosmic_architect_18',
    code: '#18',
    nameEn: 'Cosmic Architect',
    nameTh: 'สถาปนิกเอกภพ',
    nameZh: '宇宙架构师',
    descTh: 'ผู้ออกแบบโครงสร้างมิติทั้งมวลผู้ครอบครองถ้วยรางวัลสูงสุด',
    descEn: 'Grand designer of cosmic constants and quantum laws',
    descZh: '缔造宇宙常数与量子法则的最高设计者',
    unlockHintTh: 'ปลดล็อกถ้วยรางวัลครบ 12/14 ใบ',
    unlockHintEn: 'Unlock 12/14 trophies',
    unlockHintZh: '累计解锁 12/14 座荣誉奖杯',
  },
  {
    id: 'quantum_sovereign_19',
    code: 'EX-01',
    nameEn: 'Quantum Sovereign',
    nameTh: 'ราชันย์เอกภพควอนตัม',
    nameZh: '量子至尊',
    descTh: 'ตัวตนแห่งผู้พิทักษ์เอกฐานในชุดเกราะออบซิเดียนขลิบทองคำ พร้อมกระบังแสงควอนตัมเรืองรอง',
    descEn: 'Ascended obsidian-and-gold guardian clad in a radiant quantum singularity visor',
    descZh: '身披黑曜金甲与聚变光棱护目镜的高维量子至尊化身',
    unlockHintTh: 'ซื้อในร้านค้า (30 Quanta Coin)',
    unlockHintEn: 'Purchase in Shop (30 Quanta Coin)',
    unlockHintZh: '商店购买解锁 (30 量子币)',
  },
  {
    id: 'christmas_santa_avatar',
    code: 'XMAS',
    nameEn: 'Santa Researcher',
    nameTh: 'อวตาร์ซานต้า',
    nameZh: '圣诞老人研究员',
    descTh: 'นักวิจัยสวมหมวกซานต้าและเคราขาวรับเทศกาลคริสต์มาส 2027',
    descEn: 'Festive researcher in a crimson Santa hat for Christmas 2027',
    descZh: '头戴红白圣诞帽与白须的 2027 圣诞限定研究员头像',
    unlockHintTh: 'รับฟรี 0 QC ในร้านค้าควอนตัม (เฉพาะผู้ล็อกอิน)',
    unlockHintEn: 'Free 0 QC claim in Quantum Shop (Signed-in only)',
    unlockHintZh: '量子典藏商店免费领取 (0 QC，登录专享)',
  },
];

export function isAvatarUnlocked(
  avatarId: PixelAvatarId,
  profile: Pick<ResearcherProfile, 'level' | 'highestTier' | 'stats'> &
    Partial<
      Pick<
        ResearcherProfile,
        'categoryStats' | 'unlockedRanks' | 'ehPeakRankStep' | 'ehRankStep' | 'progressionStats' | 'ownedShopItems'
      >
    >
): boolean {
  const prog = sanitizeProgressionStats(profile.progressionStats);
  const peakEh = Math.max(profile.ehPeakRankStep ?? 0, profile.ehRankStep ?? 0);

  switch (avatarId) {
    case 'quantum_entity_10':
      return (
        profile.level >= 50 ||
        profile.stats.totalPlanckHits > 0 ||
        profile.highestTier === 'krillion'
      );
    case 'chrono_walker_11':
      return prog.speed2xCount >= 25;
    case 'void_watcher_12':
      return peakEh >= 9;
    case 'quantum_cyborg_13':
      return profile.level >= 50;
    case 'dark_alchemist_14':
      return profile.stats.totalPlanckHits >= 40;
    case 'probability_king_15':
      return (profile.categoryStats?.poker?.totalPoints ?? 0) >= 5000;
    case 'horizon_warden_16':
      return peakEh >= 15;
    case 'pure_singularity_17':
      return profile.level >= 150;
    case 'cosmic_architect_18':
      return (profile.unlockedRanks?.length ?? 0) >= 12;
    case 'quantum_sovereign_19':
      return Boolean(profile.ownedShopItems?.includes('quantum_sovereign_19'));
    case 'christmas_santa_avatar':
      return Boolean(profile.ownedShopItems?.includes('christmas_santa_avatar'));
    default:
      return true;
  }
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
  {
    id: 'tachyon_pulse',
    nameEn: 'Tachyon Pulse',
    nameTh: 'กรอบแสงความเร็วเหนือเสียง',
    nameZh: '超光速脉冲框',
    accentColor: '#22D3EE',
    unlockHintTh: 'ปลดล็อกถ้วย SPEED OF LIGHT',
    unlockHintEn: 'Unlock SPEED OF LIGHT trophy',
    unlockHintZh: '解锁“光速突破”奖杯',
  },
  {
    id: 'immortal_lattice',
    nameEn: 'Immortal Lattice',
    nameTh: 'กรอบผู้ไร้พ่าย',
    nameZh: '量子不朽晶格',
    accentColor: '#34D399',
    unlockHintTh: 'ปลดล็อกถ้วย QUANTUM IMMORTAL',
    unlockHintEn: 'Unlock QUANTUM IMMORTAL trophy',
    unlockHintZh: '解锁“量子不朽者”奖杯',
  },
  {
    id: 'omniscient_gold',
    nameEn: 'Omniscient Gold',
    nameTh: 'กรอบหอจดหมายเหตุทองคำ',
    nameZh: '全知黄金典藏框',
    accentColor: '#FACC15',
    unlockHintTh: 'สะสมคลังคำตอบตำนานครบ 100 คำ',
    unlockHintEn: 'Collect 100 legendary archive words',
    unlockHintZh: '档案馆收集满 100 个传奇词条',
  },
  {
    id: 'trilingual_prism',
    nameEn: 'Tri-Lingual Prism',
    nameTh: 'กรอบพหูสูตข้ามมิติ',
    nameZh: '三语棱镜框',
    accentColor: '#C084FC',
    unlockHintTh: 'ปลดล็อกถ้วย GRAND POLYGLOT',
    unlockHintEn: 'Unlock GRAND POLYGLOT trophy',
    unlockHintZh: '解锁“三语通晓宗师”奖杯',
  },
  {
    id: 'event_horizon_flare',
    nameEn: 'Event Horizon Flare',
    nameTh: 'กรอบขอบฟ้าเหตุการณ์',
    nameZh: '事件视界耀斑框',
    accentColor: '#F59E0B',
    unlockHintTh: 'แตะแรงก์ SINGULARITY',
    unlockHintEn: 'Reach SINGULARITY rank',
    unlockHintZh: '达到 SINGULARITY 段位',
  },
  {
    id: 'eternal_starlight',
    nameEn: 'Eternal Starlight',
    nameTh: 'กรอบดาราจักรนิรันดร์',
    nameZh: '永恒星辉框',
    accentColor: '#FEF08A',
    unlockHintTh: 'ถึง SINGULARITY ★ 1',
    unlockHintEn: 'Reach SINGULARITY ★ 1',
    unlockHintZh: '达成 SINGULARITY ★ 1',
  },
  {
    id: 'collector_slate',
    nameEn: 'Collector Slate',
    nameTh: 'กรอบผู้เก็บข้อมูล',
    nameZh: '数据收集者框',
    accentColor: '#CBD5E1',
    unlockHintTh: 'ตอบถูกสะสมครบ 50 ข้อ',
    unlockHintEn: 'Answer 50 questions correctly',
    unlockHintZh: '累计答对 50 道题目',
  },
  {
    id: 'tachyon_rim',
    nameEn: 'Tachyon Rim',
    nameTh: 'กรอบสปีดอนุภาค',
    nameZh: '快子疾行框',
    accentColor: '#7DD3FC',
    unlockHintTh: 'Speed x2.0 สะสมครบ 10 ครั้ง',
    unlockHintEn: 'Accumulate 10 Speed x2.0 hits',
    unlockHintZh: '累计达成 10 次 Speed x2.0',
  },
  {
    id: 'polyglot_arc',
    nameEn: 'Polyglot Arc',
    nameTh: 'กรอบพหุภาษา',
    nameZh: '三语探索框',
    accentColor: '#6EE7B7',
    unlockHintTh: 'ตอบถูกครบทั้ง 3 ภาษา TH/EN/ZH ภาษาละ 10 ข้อ',
    unlockHintEn: 'Answer correctly in TH/EN/ZH (10 each / 30+ total)',
    unlockHintZh: '使用 TH/EN/ZH 三语各答对 10 题（累计 30+ 题）',
  },
  {
    id: 'foam_ring',
    nameEn: 'Foam Ring',
    nameTh: 'กรอบโฟมควอนตัม',
    nameZh: '量子泡沫框',
    accentColor: '#F0ABFC',
    unlockHintTh: 'Quantum Foam 30s ได้ 10 ข้อขึ้นไปในรอบเดียว',
    unlockHintEn: 'Score 10+ prompts in one Quantum Foam 30s run',
    unlockHintZh: '量子泡沫 30s 单局达成 10 题以上',
  },
  {
    id: 'horizon_bezel',
    nameEn: 'Horizon Bezel',
    nameTh: 'กรอบขอบฟ้าเหตุการณ์',
    nameZh: '视界战术框',
    accentColor: '#F59E0B',
    unlockHintTh: 'เล่นจบ Event Horizon ครบ 5 รอบ',
    unlockHintEn: 'Complete 5 Event Horizon runs',
    unlockHintZh: '完成 5 局事件视界排位赛',
  },
  {
    id: 'abyssal_frame',
    nameEn: 'Abyssal Frame',
    nameTh: 'กรอบห้วงลึก',
    nameZh: '深渊求索框',
    accentColor: '#818CF8',
    unlockHintTh: 'คำตอบระดับ Quark & Planck สะสมครบ 25 ข้อ',
    unlockHintEn: 'Collect 25 Quark & Planck answers',
    unlockHintZh: '累计获得 25 个夸克 & 普朗克级答案',
  },
  {
    id: 'relativistic_halo',
    nameEn: 'Relativistic Halo',
    nameTh: 'กรอบความเร็วแสง',
    nameZh: '相对论光环框',
    accentColor: '#93C5FD',
    unlockHintTh: 'Speed x2.0 ต่อเนื่อง 5 ข้อรวด หรือสะสมครบ 50 ครั้ง',
    unlockHintEn: '5 consecutive Speed x2.0 hits or 50 total',
    unlockHintZh: '连续 5 次或累计 50 次 Speed x2.0',
  },
  {
    id: 'breaker_edge',
    nameEn: 'Breaker Edge',
    nameTh: 'กรอบผู้ทำลายขอบฟ้า',
    nameZh: '视界突破框',
    accentColor: '#FDBA74',
    unlockHintTh: 'จบ Event Horizon แบบไม่ผิดเลย (Flawless) 1 ครั้ง',
    unlockHintEn: 'Complete 1 Flawless Event Horizon run',
    unlockHintZh: '零失误通关 1 局事件视界排位赛',
  },
  {
    id: 'atomic_matrix',
    nameEn: 'Atomic Matrix',
    nameTh: 'กรอบสารานุกรมอะตอม',
    nameZh: '原子矩阵框',
    accentColor: '#6EE7B7',
    unlockHintTh: 'ค้นพบโจทย์ครบ 500 ข้อ หรือคำตอบระดับตำนานครบ 150 ข้อ',
    unlockHintEn: 'Discover 500 prompts or 150 legendary answers',
    unlockHintZh: '探索 500 道题目或收录 150 个传奇词条',
  },
  {
    id: 'singularity_crown',
    nameEn: 'Singularity Crown',
    nameTh: 'กรอบเอกฐานผู้ไร้พ่าย',
    nameZh: '不败奇点框',
    accentColor: '#C4B5FD',
    unlockHintTh: 'แตะแรงก์ Singularity หรือเก็บถ้วย/เหรียญตราครบ',
    unlockHintEn: 'Reach Singularity rank or unlock all trophies & medals',
    unlockHintZh: '达到奇点段位或集齐全部奖杯/徽章',
  },
  {
    id: 'quantum_aureole',
    nameEn: 'Quantum Aureole',
    nameTh: 'กรอบออร่าควอนตัมทองคำ',
    nameZh: '量子金辉御环',
    accentColor: '#FACC15',
    unlockHintTh: 'ซื้อในร้านค้า (20 Quanta Coin)',
    unlockHintEn: 'Purchase in Shop (20 Quanta Coin)',
    unlockHintZh: '商店购买解锁 (20 量子币)',
  },
  {
    id: 'christmas_candy_frame',
    nameEn: 'Candy Cane Frame',
    nameTh: 'กรอบรูปแคนดี้คริสต์มาส',
    nameZh: '圣诞糖果手杖框',
    accentColor: '#F43F5E',
    unlockHintTh: 'รับฟรี 0 QC ในร้านค้าควอนตัม (เฉพาะผู้ล็อกอิน)',
    unlockHintEn: 'Free 0 QC claim in Quantum Shop (Signed-in only)',
    unlockHintZh: '量子典藏商店免费领取 (0 QC，登录专享)',
  },
];

export function isFrameUnlocked(
  frameId: PixelFrameId,
  profile: Pick<ResearcherProfile, 'level' | 'highestTier' | 'stats' | 'unlockedRanks'> &
    Partial<
      Pick<
        ResearcherProfile,
        | 'rarestAnswers'
        | 'ehPeakRankStep'
        | 'ehRankStep'
        | 'ehRuns'
        | 'progressionStats'
        | 'ownedShopItems'
        | 'recentRuns'
        | 'seenPromptIds'
        | 'unlockedAchievements'
      >
    >
): boolean {
  const prog = sanitizeProgressionStats(profile.progressionStats);
  const peakEh = Math.max(profile.ehPeakRankStep ?? 0, profile.ehRankStep ?? 0);
  const totalCorrect = profile.stats?.totalCorrect ?? 0;
  const rareTotal = (profile.stats?.totalQuarkCuts ?? 0) + (profile.stats?.totalPlanckHits ?? 0);
  const archiveCount = profile.rarestAnswers?.length ?? 0;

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
    case 'tachyon_pulse':
      return (
        profile.unlockedRanks.includes('speed_of_light') || prog.maxSpeed2xStreak >= 5
      );
    case 'immortal_lattice':
      return (
        profile.unlockedRanks.includes('quantum_immortal') ||
        prog.quantumFoamNoHitBest >= 30
      );
    case 'omniscient_gold':
      return (
        profile.unlockedRanks.includes('omniscient_archivist') ||
        archiveCount >= 100
      );
    case 'trilingual_prism':
      return (
        profile.unlockedRanks.includes('grand_polyglot') ||
        prog.correctLanguages.length >= 3
      );
    case 'event_horizon_flare':
      return (
        profile.unlockedRanks.includes('event_horizon_sovereign') || peakEh >= 15
      );
    case 'eternal_starlight':
      return (
        profile.unlockedRanks.includes('eternal_singularity_star') || peakEh >= 18
      );
    case 'collector_slate':
      return totalCorrect >= 50;
    case 'tachyon_rim':
      return prog.speed2xCount >= 10;
    case 'polyglot_arc':
      return prog.correctLanguages.length >= 3 && totalCorrect >= 30;
    case 'foam_ring':
      return (
        prog.quantumFoamNoHitBest >= 10 ||
        Boolean(profile.recentRuns?.some((r) => r.mode === 'endless' && r.promptsCount >= 10))
      );
    case 'horizon_bezel':
      return (profile.ehRuns ?? 0) >= 5;
    case 'abyssal_frame':
      return rareTotal >= 25 || archiveCount >= 25;
    case 'relativistic_halo':
      return prog.maxSpeed2xStreak >= 5 || prog.speed2xCount >= 50;
    case 'breaker_edge':
      return (
        prog.eventHorizonFlawlessRuns >= 1 ||
        Boolean(profile.unlockedRanks?.includes('unbroken_anomaly'))
      );
    case 'atomic_matrix':
      return (profile.seenPromptIds?.length ?? 0) >= 500 || archiveCount >= 150;
    case 'singularity_crown':
      return (
        peakEh >= 15 ||
        Boolean(profile.unlockedRanks?.includes('event_horizon_sovereign')) ||
        ((profile.unlockedRanks?.length ?? 0) >= 14 &&
          (profile.unlockedAchievements?.length ?? 0) >= 20)
      );
    case 'quantum_aureole':
      return Boolean(profile.ownedShopItems?.includes('quantum_aureole'));
    case 'christmas_candy_frame':
      return Boolean(profile.ownedShopItems?.includes('christmas_candy_frame'));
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
    unlockedAchievements: [],
    progressionStats: { ...DEFAULT_PROGRESSION_STATS, correctLanguages: [] },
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
    pinnedShowcase: [],
    quantaCoins: 0,
    quantaWelcomeClaimed: false,
    lastDailyCoinClaimAtMs: 0,
    ownedShopItems: [],
    mysteryRewardClaimed: false,
    themeSkin: DEFAULT_THEME_SKIN,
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
    unlockedRanks: nextUnlockedRanks.slice(0, 24),
    unlockedAchievements: (prev.unlockedAchievements ?? []).slice(0, 20),
    progressionStats: sanitizeProgressionStats(prev.progressionStats),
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
    rarestAnswers: newRarest.slice(0, 150),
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
    pinnedShowcase: prev.pinnedShowcase ?? [],
    quantaCoins: prev.quantaCoins ?? 0,
    quantaWelcomeClaimed: Boolean(prev.quantaWelcomeClaimed),
    lastDailyCoinClaimAtMs: prev.lastDailyCoinClaimAtMs ?? 0,
    ownedShopItems: prev.ownedShopItems ?? [],
    mysteryRewardClaimed: Boolean(prev.mysteryRewardClaimed),
  };

  return {
    nextProfile,
    xpBreakdown,
    prevLevel: prevLevelState.level,
    newLevel: nextLevelState.level,
    leveledUp: nextLevelState.level > prevLevelState.level,
  };
}
