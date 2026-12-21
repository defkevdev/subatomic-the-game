import {
  AchievementBranch,
  AchievementId,
  ApexTrophyId,
  GameMode,
  Language,
  MilestoneTrophyId,
  ProgressionStats,
  ResearcherProfile,
  RoundResult,
  TrophyId,
} from '../types/game';
import { QuantumRankId } from './quantumRank';

export const DEFAULT_PROGRESSION_STATS: ProgressionStats = {
  speed2xCount: 0,
  maxSpeed2xStreak: 0,
  currentSpeed2xStreak: 0,
  fastestAnswerSec: 0,
  correctLanguages: [],
  quantumFoamNoHitBest: 0,
  eventHorizonFlawlessRuns: 0,
  secretWitchingHour: false,
  secretPokerPlanckBlitz: false,
  secretBuzzerBeater: false,
};

export function sanitizeProgressionStats(raw: unknown): ProgressionStats {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_PROGRESSION_STATS, correctLanguages: [] };
  }
  const obj = raw as Record<string, unknown>;
  const rawLangs = Array.isArray(obj.correctLanguages) ? obj.correctLanguages : [];
  const validLangs: Language[] = [];
  for (const item of rawLangs) {
    if ((item === 'th' || item === 'en' || item === 'zh') && !validLangs.includes(item)) {
      validLangs.push(item);
    }
  }
  return {
    speed2xCount: Math.max(0, Math.min(1000000, Math.floor(Number(obj.speed2xCount ?? 0)))),
    maxSpeed2xStreak: Math.max(0, Math.min(100000, Math.floor(Number(obj.maxSpeed2xStreak ?? 0)))),
    currentSpeed2xStreak: Math.max(
      0,
      Math.min(100000, Math.floor(Number(obj.currentSpeed2xStreak ?? 0)))
    ),
    fastestAnswerSec: Math.max(0, Math.min(999, Number(obj.fastestAnswerSec ?? 0))),
    correctLanguages: validLangs,
    quantumFoamNoHitBest: Math.max(
      0,
      Math.min(100000, Math.floor(Number(obj.quantumFoamNoHitBest ?? 0)))
    ),
    eventHorizonFlawlessRuns: Math.max(
      0,
      Math.min(100000, Math.floor(Number(obj.eventHorizonFlawlessRuns ?? 0)))
    ),
    secretWitchingHour: Boolean(obj.secretWitchingHour),
    secretPokerPlanckBlitz: Boolean(obj.secretPokerPlanckBlitz),
    secretBuzzerBeater: Boolean(obj.secretBuzzerBeater),
  };
}

export function mergeProgressionStats(
  a?: ProgressionStats | null,
  b?: ProgressionStats | null
): ProgressionStats {
  const sa = sanitizeProgressionStats(a);
  const sb = sanitizeProgressionStats(b);
  const langSet = new Set<Language>([...sa.correctLanguages, ...sb.correctLanguages]);
  let fastest = 0;
  if (sa.fastestAnswerSec > 0 && sb.fastestAnswerSec > 0) {
    fastest = Math.min(sa.fastestAnswerSec, sb.fastestAnswerSec);
  } else {
    fastest = Math.max(sa.fastestAnswerSec, sb.fastestAnswerSec);
  }
  return {
    speed2xCount: Math.max(sa.speed2xCount, sb.speed2xCount),
    maxSpeed2xStreak: Math.max(sa.maxSpeed2xStreak, sb.maxSpeed2xStreak),
    currentSpeed2xStreak: Math.max(sa.currentSpeed2xStreak, sb.currentSpeed2xStreak),
    fastestAnswerSec: Number(fastest.toFixed(2)),
    correctLanguages: Array.from(langSet),
    quantumFoamNoHitBest: Math.max(sa.quantumFoamNoHitBest, sb.quantumFoamNoHitBest),
    eventHorizonFlawlessRuns: Math.max(
      sa.eventHorizonFlawlessRuns,
      sb.eventHorizonFlawlessRuns
    ),
    secretWitchingHour: sa.secretWitchingHour || sb.secretWitchingHour,
    secretPokerPlanckBlitz: sa.secretPokerPlanckBlitz || sb.secretPokerPlanckBlitz,
    secretBuzzerBeater: sa.secretBuzzerBeater || sb.secretBuzzerBeater,
  };
}

export interface ApexTrophyMeta {
  id: ApexTrophyId;
  titleEn: string;
  titleTh: string;
  titleZh: string;
  descTh: string;
  descEn: string;
  descZh: string;
  color: string;
}

export const APEX_TROPHIES: Record<ApexTrophyId, ApexTrophyMeta> = {
  event_horizon_sovereign: {
    id: 'event_horizon_sovereign',
    titleEn: 'EVENT HORIZON SOVEREIGN',
    titleTh: 'ราชันย์ขอบฟ้าเหตุการณ์',
    titleZh: '事件视界主宰',
    descTh: 'แตะแรงก์ SINGULARITY ในโหมดจัดอันดับ 15 วินาที',
    descEn: 'Reach SINGULARITY rank in 15s Event Horizon mode',
    descZh: '在 15 秒事件视界排位模式达到奇点段位',
    color: '#FACC15',
  },
  eternal_singularity_star: {
    id: 'eternal_singularity_star',
    titleEn: 'ETERNAL SINGULARITY ★',
    titleTh: 'เอกฐานนิรันดร์ ★',
    titleZh: '永恒奇点 ★',
    descTh: 'ปลดล็อก Prestige Star ดวงแรก (SINGULARITY ★ 1)',
    descEn: 'Unlock your first Prestige Star (SINGULARITY ★ 1)',
    descZh: '解锁首颗巅峰星徽 (SINGULARITY ★ 1)',
    color: '#FDE047',
  },
  speed_of_light: {
    id: 'speed_of_light',
    titleEn: 'SPEED OF LIGHT',
    titleTh: 'ความเร็วแสง',
    titleZh: '光速突破',
    descTh: 'ตอบถูกด้วยโบนัส Speed x2.0 ติดต่อกัน 5 ข้อรวด',
    descEn: 'Score 5 consecutive answers with Speed x2.0 bonus',
    descZh: '连续 5 题以 Speed x2.0 极速加成作答命中',
    color: '#22D3EE',
  },
  quantum_immortal: {
    id: 'quantum_immortal',
    titleEn: 'QUANTUM IMMORTAL',
    titleTh: 'อมตะแห่งควอนตัม',
    titleZh: '量子不朽者',
    descTh: 'เล่นโหมด Quantum Foam ทะลุ 30 ข้อโดยไม่เสียชีวิตเลย',
    descEn: 'Clear 30 Quantum Foam prompts without losing a life',
    descZh: '在量子泡沫模式中无失误连续突破 30 题',
    color: '#34D399',
  },
  omniscient_archivist: {
    id: 'omniscient_archivist',
    titleEn: 'OMNISCIENT ARCHIVIST',
    titleTh: 'บรรณารักษ์สรรพสิ่ง',
    titleZh: '全知档案守护者',
    descTh: 'สะสมคลังคำตอบระดับตำนาน (Quark & Planck) ครบ 100 คำ',
    descEn: 'Collect 100 legendary answers (Quark & Planck)',
    descZh: '在档案馆收录满 100 个传奇词条（夸克 & 普朗克）',
    color: '#F472B6',
  },
  grand_polyglot: {
    id: 'grand_polyglot',
    titleEn: 'GRAND POLYGLOT',
    titleTh: 'มหาปราชญ์พหูสูต',
    titleZh: '三语通晓宗师',
    descTh: 'ตอบคำถามถูกต้องครบทั้ง 3 ภาษา (TH / EN / ZH)',
    descEn: 'Answer correctly in all 3 languages (TH / EN / ZH)',
    descZh: '使用全部 3 种语言（泰/英/中）成功答对题目',
    color: '#C084FC',
  },
  unbroken_anomaly: {
    id: 'unbroken_anomaly',
    titleEn: 'UNBROKEN ANOMALY',
    titleTh: 'ความผิดปกติไร้เทียมทาน',
    titleZh: '完美无瑕异象',
    descTh: 'จบโหมด Event Horizon โดยไม่ตอบผิดหรือหมดเวลาเลยตลอดทั้งรอบ',
    descEn: 'Complete Event Horizon with zero misses or timeouts',
    descZh: '在事件视界模式全场零失误零超时通关',
    color: '#FB7185',
  },
};

export interface MilestoneTrophyMeta {
  id: MilestoneTrophyId;
  badge: 'RANK' | 'APEX';
  rarityRank: number;
  titleEn: string;
  titleTh: string;
  titleZh: string;
  descTh: string;
  descEn: string;
  descZh: string;
  color: string;
  effect: 'none' | 'subtle' | 'indigo' | 'pulse' | 'shimmer' | 'soft_glow' | 'aurora';
}

export const MILESTONE_TROPHIES: Record<MilestoneTrophyId, MilestoneTrophyMeta> = {
  trophy_data_scribe: {
    id: 'trophy_data_scribe',
    badge: 'RANK',
    rarityRank: 1,
    titleEn: 'DATA SCRIBE',
    titleTh: 'ถ้วยผู้จดบันทึก',
    titleZh: '数据记录杯',
    descTh: 'ตอบคำถามถูกต้องสะสมครบ 50 ข้อ',
    descEn: 'Answer 50 questions correctly across all modes',
    descZh: '累计答对 50 道题目',
    color: '#CBD5E1',
    effect: 'none',
  },
  trophy_tachyon_pulse: {
    id: 'trophy_tachyon_pulse',
    badge: 'RANK',
    rarityRank: 2,
    titleEn: 'TACHYON PULSE',
    titleTh: 'ถ้วยชีพจรความเร็ว',
    titleZh: '快子脉冲杯',
    descTh: 'ตอบถูกด้วยโบนัส Speed x2.0 สะสมครบ 10 ครั้ง',
    descEn: 'Accumulate 10 Speed x2.0 answers',
    descZh: '累计达成 10 次 Speed x2.0 极速作答',
    color: '#7DD3FC',
    effect: 'subtle',
  },
  trophy_polyglot_prism: {
    id: 'trophy_polyglot_prism',
    badge: 'RANK',
    rarityRank: 3,
    titleEn: 'POLYGLOT PRISM',
    titleTh: 'ถ้วยปริซึมพหุภาษา',
    titleZh: '三语棱镜杯',
    descTh: 'ตอบถูกครบ TH/EN/ZH ภาษาละ 10 ข้อ (สะสม 30+ ข้อ)',
    descEn: 'Answer correctly in TH/EN/ZH (10 each / 30+ total)',
    descZh: '使用 TH/EN/ZH 三语各答对 10 题（累计 30+ 题）',
    color: '#6EE7B7',
    effect: 'subtle',
  },
  trophy_foam_survivor: {
    id: 'trophy_foam_survivor',
    badge: 'RANK',
    rarityRank: 4,
    titleEn: 'FOAM SURVIVOR',
    titleTh: 'ถ้วยผู้รอดชีวิตโฟม',
    titleZh: '泡沫幸存杯',
    descTh: 'Quantum Foam 30s ตอบได้ 10 ข้อขึ้นไปในรอบเดียว',
    descEn: 'Clear 10+ prompts in a single Quantum Foam 30s run',
    descZh: '量子泡沫 30s 单局达成 10 题以上',
    color: '#F0ABFC',
    effect: 'subtle',
  },
  trophy_horizon_scout: {
    id: 'trophy_horizon_scout',
    badge: 'RANK',
    rarityRank: 5,
    titleEn: 'HORIZON SCOUT',
    titleTh: 'ถ้วยหน่วยลาดตระเวนขอบฟ้า',
    titleZh: '视界侦察杯',
    descTh: 'เล่นจบโหมด Event Horizon สะสมครบ 5 รอบ',
    descEn: 'Complete 5 Event Horizon ranked runs',
    descZh: '累计完成 5 局事件视界排位赛',
    color: '#FDE68A',
    effect: 'subtle',
  },
  trophy_abyssal_core: {
    id: 'trophy_abyssal_core',
    badge: 'APEX',
    rarityRank: 6,
    titleEn: 'ABYSSAL CORE',
    titleTh: 'ถ้วยแกนห้วงลึก',
    titleZh: '深渊核心杯',
    descTh: 'คำตอบระดับ Quark & Planck สะสมครบ 25 ข้อ',
    descEn: 'Collect 25 Quark & Planck answers',
    descZh: '累计获得 25 个夸克 & 普朗克级答案',
    color: '#A5B4FC',
    effect: 'indigo',
  },
  trophy_relativistic_arc: {
    id: 'trophy_relativistic_arc',
    badge: 'APEX',
    rarityRank: 7,
    titleEn: 'RELATIVISTIC ARC',
    titleTh: 'ถ้วยโค้งความเร็วแสง',
    titleZh: '相对论光弧杯',
    descTh: 'Speed x2.0 ต่อเนื่อง 5 ข้อ หรือสะสมครบ 50 ครั้ง',
    descEn: 'Reach a 5 Speed x2.0 streak or 50 total hits',
    descZh: '达成 5 连 Speed x2.0 或累计 50 次',
    color: '#93C5FD',
    effect: 'pulse',
  },
  trophy_horizon_breaker: {
    id: 'trophy_horizon_breaker',
    badge: 'APEX',
    rarityRank: 8,
    titleEn: 'HORIZON BREAKER',
    titleTh: 'ถ้วยผู้ทลายขอบฟ้า',
    titleZh: '视界突破杯',
    descTh: 'จบ Event Horizon แบบ Flawless 1 ครั้ง',
    descEn: 'Complete 1 flawless Event Horizon run',
    descZh: '零失误通关 1 局事件视界排位赛',
    color: '#FDBA74',
    effect: 'shimmer',
  },
  trophy_atomic_codex: {
    id: 'trophy_atomic_codex',
    badge: 'APEX',
    rarityRank: 9,
    titleEn: 'ATOMIC CODEX',
    titleTh: 'ถ้วยบันทึกอะตอม',
    titleZh: '原子典籍杯',
    descTh: 'ค้นพบ 500 โจทย์ หรือคำตอบระดับตำนานครบ 150 ข้อ',
    descEn: 'Discover 500 prompts or 150 legendary answers',
    descZh: '探索 500 道题目或收录 150 个传奇词条',
    color: '#6EE7B7',
    effect: 'soft_glow',
  },
  trophy_unbroken_crown: {
    id: 'trophy_unbroken_crown',
    badge: 'APEX',
    rarityRank: 10,
    titleEn: 'UNBROKEN CROWN',
    titleTh: 'ถ้วยเอกฐานไร้พ่าย',
    titleZh: '不败奇点冠',
    descTh: 'แตะแรงก์ Singularity หรือเก็บถ้วย/เหรียญตราครบ',
    descEn: 'Reach Singularity rank or unlock all other trophies & medals',
    descZh: '达到奇点段位或集齐全部其余奖杯与徽章',
    color: '#C4B5FD',
    effect: 'aurora',
  },
};

export const MILESTONE_TROPHY_ORDER: MilestoneTrophyId[] = [
  'trophy_data_scribe',
  'trophy_tachyon_pulse',
  'trophy_polyglot_prism',
  'trophy_foam_survivor',
  'trophy_horizon_scout',
  'trophy_abyssal_core',
  'trophy_relativistic_arc',
  'trophy_horizon_breaker',
  'trophy_atomic_codex',
  'trophy_unbroken_crown',
];

export const APEX_TROPHY_ORDER: ApexTrophyId[] = [
  'event_horizon_sovereign',
  'eternal_singularity_star',
  'speed_of_light',
  'quantum_immortal',
  'omniscient_archivist',
  'grand_polyglot',
  'unbroken_anomaly',
];

export const ALL_TROPHY_ORDER: TrophyId[] = [
  'singularity',
  'quark_architect',
  'subatomic_explorer',
  'molecular_thinker',
  'observer_trapper',
  'macroscopic_citizen',
  'decoherence',
  ...MILESTONE_TROPHY_ORDER,
  ...APEX_TROPHY_ORDER,
];

export const MAX_TROPHY_COUNT = ALL_TROPHY_ORDER.length;

export function isApexTrophyId(id: string): id is ApexTrophyId {
  return id in APEX_TROPHIES;
}

export function isMilestoneTrophyId(id: string): id is MilestoneTrophyId {
  return id in MILESTONE_TROPHIES;
}

export function isTrophyApexBadge(id: TrophyId): boolean {
  if (isApexTrophyId(id)) return true;
  if (isMilestoneTrophyId(id)) return MILESTONE_TROPHIES[id].badge === 'APEX';
  return false;
}

export function isApexTrophyUnlocked(
  trophyId: ApexTrophyId,
  profile: Pick<
    ResearcherProfile,
    'unlockedRanks' | 'ehPeakRankStep' | 'ehRankStep' | 'rarestAnswers' | 'progressionStats'
  >
): boolean {
  if (profile.unlockedRanks.includes(trophyId)) return true;
  const prog = sanitizeProgressionStats(profile.progressionStats);
  const peakEh = Math.max(profile.ehPeakRankStep ?? 0, profile.ehRankStep ?? 0);

  switch (trophyId) {
    case 'event_horizon_sovereign':
      return peakEh >= 15;
    case 'eternal_singularity_star':
      return peakEh >= 18;
    case 'speed_of_light':
      return prog.maxSpeed2xStreak >= 5;
    case 'quantum_immortal':
      return prog.quantumFoamNoHitBest >= 30;
    case 'omniscient_archivist':
      return profile.rarestAnswers.length >= 100;
    case 'grand_polyglot':
      return prog.correctLanguages.length >= 3;
    case 'unbroken_anomaly':
      return prog.eventHorizonFlawlessRuns >= 1;
  }
}

export function isMilestoneTrophyUnlocked(
  trophyId: MilestoneTrophyId,
  profile: Pick<
    ResearcherProfile,
    'unlockedRanks' | 'ehPeakRankStep' | 'ehRankStep' | 'rarestAnswers' | 'progressionStats'
  > &
    Partial<
      Pick<
        ResearcherProfile,
        'stats' | 'recentRuns' | 'ehRuns' | 'seenPromptIds' | 'unlockedAchievements'
      >
    >,
  resolvedRankSet?: Set<string>
): boolean {
  if (profile.unlockedRanks.includes(trophyId) || resolvedRankSet?.has(trophyId)) return true;
  const prog = sanitizeProgressionStats(profile.progressionStats);
  const peakEh = Math.max(profile.ehPeakRankStep ?? 0, profile.ehRankStep ?? 0);
  const totalCorrect = profile.stats?.totalCorrect ?? 0;
  const rareTotal = (profile.stats?.totalQuarkCuts ?? 0) + (profile.stats?.totalPlanckHits ?? 0);
  const archiveCount = profile.rarestAnswers?.length ?? 0;
  const rankCheck = (id: string) =>
    Boolean(profile.unlockedRanks?.includes(id) || resolvedRankSet?.has(id));

  switch (trophyId) {
    case 'trophy_data_scribe':
      return totalCorrect >= 50;
    case 'trophy_tachyon_pulse':
      return prog.speed2xCount >= 10;
    case 'trophy_polyglot_prism':
      return prog.correctLanguages.length >= 3 && totalCorrect >= 30;
    case 'trophy_foam_survivor':
      return (
        prog.quantumFoamNoHitBest >= 10 ||
        Boolean(profile.recentRuns?.some((r) => r.mode === 'endless' && r.promptsCount >= 10))
      );
    case 'trophy_horizon_scout':
      return (profile.ehRuns ?? 0) >= 5;
    case 'trophy_abyssal_core':
      return rareTotal >= 25 || archiveCount >= 25;
    case 'trophy_relativistic_arc':
      return prog.maxSpeed2xStreak >= 5 || prog.speed2xCount >= 50;
    case 'trophy_horizon_breaker':
      return prog.eventHorizonFlawlessRuns >= 1 || rankCheck('unbroken_anomaly');
    case 'trophy_atomic_codex':
      return (profile.seenPromptIds?.length ?? 0) >= 500 || archiveCount >= 150;
    case 'trophy_unbroken_crown': {
      const otherTrophyIds = ALL_TROPHY_ORDER.filter((id) => id !== 'trophy_unbroken_crown');
      const otherUnlockedCount = otherTrophyIds.filter((id) => rankCheck(id)).length;
      const achCount = profile.unlockedAchievements?.length ?? 0;
      return (
        peakEh >= 15 ||
        rankCheck('event_horizon_sovereign') ||
        (otherUnlockedCount >= otherTrophyIds.length && achCount >= ACHIEVEMENTS.length)
      );
    }
  }
}

export interface AchievementMeta {
  id: AchievementId;
  branch: AchievementBranch;
  titleTh: string;
  titleEn: string;
  titleZh: string;
  descTh: string;
  descEn: string;
  descZh: string;
  target: number;
  expReward: number;
  accentColor: string;
  isSecret?: boolean;
  getCurrent: (profile: ResearcherProfile) => number;
  isConditionMet: (profile: ResearcherProfile) => boolean;
}

const getPeakEhStep = (p: ResearcherProfile) =>
  Math.max(p.ehPeakRankStep ?? 0, p.ehRankStep ?? 0);

const getBestExp = (p: ResearcherProfile) =>
  Math.max(p.stats.bestClassicExponent, p.stats.bestEndlessExponent);

const getProg = (p: ResearcherProfile) => sanitizeProgressionStats(p.progressionStats);

export const ACHIEVEMENTS: AchievementMeta[] = [
  // 1. Speed Branch (5)
  {
    id: 'spd_first_light',
    branch: 'speed',
    titleTh: 'ประกายแสงแรก',
    titleEn: 'FIRST PHOTON FLASH',
    titleZh: '初道光闪',
    descTh: 'ตอบถูกด้วยโบนัส Speed x2.0 เป็นครั้งแรก',
    descEn: 'Score your first Speed x2.0 answer in Event Horizon',
    descZh: '首次在事件视界中打出 Speed x2.0 极速加成',
    target: 1,
    expReward: 100,
    accentColor: '#38BDF8',
    getCurrent: (p) => Math.min(1, getProg(p).speed2xCount),
    isConditionMet: (p) => getProg(p).speed2xCount >= 1,
  },
  {
    id: 'spd_triple_warp',
    branch: 'speed',
    titleTh: 'วาร์ปความเร็วสามจังหวะ',
    titleEn: 'TRIPLE TACHYON WARP',
    titleZh: '三重超光速跃迁',
    descTh: 'ตอบถูกด้วย Speed x2.0 ติดต่อกัน 3 ข้อรวด',
    descEn: 'Hit Speed x2.0 bonus 3 times in a row',
    descZh: '连续 3 题触发 Speed x2.0 加成',
    target: 3,
    expReward: 350,
    accentColor: '#22D3EE',
    getCurrent: (p) => Math.min(3, getProg(p).maxSpeed2xStreak),
    isConditionMet: (p) => getProg(p).maxSpeed2xStreak >= 3,
  },
  {
    id: 'spd_tachyon_25',
    branch: 'speed',
    titleTh: 'ผู้ควบคุมทาไคออน',
    titleEn: 'TACHYON NAVIGATOR',
    titleZh: '快子导航员',
    descTh: 'ทำ Speed x2.0 สะสมครบ 25 ครั้ง',
    descEn: 'Accumulate 25 Speed x2.0 answers',
    descZh: '累计达成 25 次 Speed x2.0 极速作答',
    target: 25,
    expReward: 750,
    accentColor: '#06B6D4',
    getCurrent: (p) => Math.min(25, getProg(p).speed2xCount),
    isConditionMet: (p) => getProg(p).speed2xCount >= 25,
  },
  {
    id: 'spd_photon_50',
    branch: 'speed',
    titleTh: 'ชีพจรความเร็วเหนือแสง',
    titleEn: 'SUPERLUMINAL PULSE',
    titleZh: '超光速脉冲',
    descTh: 'ทำ Speed x2.0 สะสมครบ 50 ครั้ง',
    descEn: 'Accumulate 50 Speed x2.0 answers',
    descZh: '累计达成 50 次 Speed x2.0 极速作答',
    target: 50,
    expReward: 1500,
    accentColor: '#67E8F9',
    getCurrent: (p) => Math.min(50, getProg(p).speed2xCount),
    isConditionMet: (p) => getProg(p).speed2xCount >= 50,
  },
  {
    id: 'spd_sub_second_reflex',
    branch: 'speed',
    titleTh: 'ปฏิกิริยาเสี้ยววินาที',
    titleEn: 'SUB-1.5s REFLEX',
    titleZh: '瞬时量子反射',
    descTh: 'ตอบคำถามถูกต้องภายในเวลาไม่เกิน 1.5 วินาที',
    descEn: 'Submit a correct answer within 1.5 seconds',
    descZh: '在 1.5 秒以内快速给出正确答案',
    target: 1,
    expReward: 400,
    accentColor: '#38BDF8',
    getCurrent: (p) => {
      const f = getProg(p).fastestAnswerSec;
      return f > 0 && f <= 1.5 ? 1 : 0;
    },
    isConditionMet: (p) => {
      const f = getProg(p).fastestAnswerSec;
      return f > 0 && f <= 1.5;
    },
  },

  // 2. Depth Branch (5)
  {
    id: 'dep_atomic_barrier',
    branch: 'depth',
    titleTh: 'ทะลุกำแพงอะตอม',
    titleEn: 'ATOMIC BREACH',
    titleZh: '原子壁垒突破',
    descTh: 'ย่อสเกลลงลึกถึงระดับ 10^-10 m ใน 1 รอบ',
    descEn: 'Dive down to 10^-10 m in a single run',
    descZh: '单局潜跃突破至 10^-10 m 深度',
    target: 10,
    expReward: 150,
    accentColor: '#10B981',
    getCurrent: (p) => Math.min(10, Math.floor(getBestExp(p))),
    isConditionMet: (p) => getBestExp(p) >= 10,
  },
  {
    id: 'dep_planck_10',
    branch: 'depth',
    titleTh: 'ผู้สัมผัสเอกฐานพลังค์',
    titleEn: 'PLANCK INITIATE',
    titleZh: '普朗克初探者',
    descTh: 'ตอบคำตอบระดับ Planck Singularity สะสมครบ 10 ครั้ง',
    descEn: 'Score 10 Planck Singularity answers',
    descZh: '累计命中 10 次普朗克奇点级答案',
    target: 10,
    expReward: 400,
    accentColor: '#A855F7',
    getCurrent: (p) => Math.min(10, p.stats.totalPlanckHits),
    isConditionMet: (p) => p.stats.totalPlanckHits >= 10,
  },
  {
    id: 'dep_planck_40',
    branch: 'depth',
    titleTh: 'นักเล่นแร่ความมืดระดับพลังค์',
    titleEn: 'PLANCK ALCHEMIST',
    titleZh: '普朗克炼金师',
    descTh: 'ตอบคำตอบระดับ Planck Singularity สะสมครบ 40 ครั้ง',
    descEn: 'Score 40 Planck Singularity answers',
    descZh: '累计命中 40 次普朗克奇点级答案',
    target: 40,
    expReward: 1200,
    accentColor: '#C084FC',
    getCurrent: (p) => Math.min(40, p.stats.totalPlanckHits),
    isConditionMet: (p) => p.stats.totalPlanckHits >= 40,
  },
  {
    id: 'dep_boson_gate',
    branch: 'depth',
    titleTh: 'ประตูแห่งโบซอน',
    titleEn: 'BOSON GATEWAY',
    titleZh: '玻色子之门',
    descTh: 'แตะแรงก์ BOSON ในโหมด Event Horizon',
    descEn: 'Reach BOSON rank in Event Horizon mode',
    descZh: '在事件视界排位赛中晋升至 BOSON 段位',
    target: 9,
    expReward: 900,
    accentColor: '#F59E0B',
    getCurrent: (p) => Math.min(9, getPeakEhStep(p)),
    isConditionMet: (p) => getPeakEhStep(p) >= 9,
  },
  {
    id: 'dep_sub_planck_abyss',
    branch: 'depth',
    titleTh: 'ห้วงลึกเหนือความยาวพลังค์',
    titleEn: 'SUB-PLANCK ABYSS',
    titleZh: '超普朗克深渊',
    descTh: 'ย่อสเกลลงลึกถึงระดับ 10^-40 m ใน 1 รอบ',
    descEn: 'Dive down to 10^-40 m in a single run',
    descZh: '单局潜跃深度突破 10^-40 m',
    target: 40,
    expReward: 2000,
    accentColor: '#FACC15',
    getCurrent: (p) => Math.min(40, Math.floor(getBestExp(p))),
    isConditionMet: (p) => getBestExp(p) >= 40,
  },

  // 3. Collector & Stats Branch (5)
  {
    id: 'col_lab_veteran',
    branch: 'collector',
    titleTh: 'นักวิจัยประจำห้องแล็บ',
    titleEn: 'LAB VETERAN',
    titleZh: '资深实验室研究员',
    descTh: 'ทำการทดลองจนจบรอบสะสมครบ 10 รอบ',
    descEn: 'Complete 10 full experimental runs',
    descZh: '累计完成 10 局完整量子实验',
    target: 10,
    expReward: 250,
    accentColor: '#F472B6',
    getCurrent: (p) => Math.min(10, p.stats.totalRuns),
    isConditionMet: (p) => p.stats.totalRuns >= 10,
  },
  {
    id: 'col_centurion',
    branch: 'collector',
    titleTh: 'ร้อยคำตอบแห่งองค์ความรู้',
    titleEn: 'CENTURION OBSERVER',
    titleZh: '百题观测者',
    descTh: 'ตอบคำถามถูกต้องสะสมครบ 100 ข้อ',
    descEn: 'Answer 100 prompts correctly across all modes',
    descZh: '在全模式中累计答对 100 道题目',
    target: 100,
    expReward: 600,
    accentColor: '#EC4899',
    getCurrent: (p) => Math.min(100, p.stats.totalCorrect),
    isConditionMet: (p) => p.stats.totalCorrect >= 100,
  },
  {
    id: 'col_rare_vault_50',
    branch: 'collector',
    titleTh: 'ผู้พิทักษ์หอจดหมายเหตุ',
    titleEn: 'ARCHIVE CURATOR',
    titleZh: '稀有档案策展人',
    descTh: 'สะสมคำตอบระดับตำนาน (Quark & Planck) ครบ 50 คำ',
    descEn: 'Record 50 Quark & Planck discoveries in your archive',
    descZh: '在档案馆收集 50 个夸克及普朗克级词条',
    target: 50,
    expReward: 1000,
    accentColor: '#F472B6',
    getCurrent: (p) => Math.min(50, p.rarestAnswers.length),
    isConditionMet: (p) => p.rarestAnswers.length >= 50,
  },
  {
    id: 'col_omniscient_100',
    branch: 'collector',
    titleTh: 'หอจดหมายเหตุสรรพสิ่ง',
    titleEn: 'OMNISCIENT ARCHIVE',
    titleZh: '全知词条典藏',
    descTh: 'สะสมคำตอบระดับตำนาน (Quark & Planck) ครบ 100 คำ',
    descEn: 'Record 100 Quark & Planck discoveries in your archive',
    descZh: '在档案馆收集满 100 个夸克及普朗克级词条',
    target: 100,
    expReward: 2500,
    accentColor: '#FACC15',
    getCurrent: (p) => Math.min(100, p.rarestAnswers.length),
    isConditionMet: (p) => p.rarestAnswers.length >= 100,
  },
  {
    id: 'col_polyglot_tri',
    branch: 'collector',
    titleTh: 'พหูสูตสามภาษา',
    titleEn: 'TRI-LINGUAL SCHOLAR',
    titleZh: '三语博学家',
    descTh: 'ตอบคำถามถูกต้องครบทั้ง 3 ภาษา (TH / EN / ZH)',
    descEn: 'Answer correctly while playing in TH, EN, and ZH',
    descZh: '在泰语、英语与中文界面下均成功答对题目',
    target: 3,
    expReward: 800,
    accentColor: '#C084FC',
    getCurrent: (p) => Math.min(3, getProg(p).correctLanguages.length),
    isConditionMet: (p) => getProg(p).correctLanguages.length >= 3,
  },

  // 4. Secret Branch (5) - Masked as "???" until unlocked
  {
    id: 'sec_witching_hour',
    branch: 'secret',
    isSecret: true,
    titleTh: 'นักวิจัยยามวิกาล 03:00 น.',
    titleEn: '03:00 AM ANOMALY',
    titleZh: '凌晨三点异象研究员',
    descTh: 'ตอบคำถามถูกต้องในช่วงเวลาตีสาม (03:00 - 03:59 น.)',
    descEn: 'Answer a question correctly during 03:00 - 03:59 local time',
    descZh: '在凌晨 03:00 至 03:59 之间成功答对一题',
    target: 1,
    expReward: 1200,
    accentColor: '#A855F7',
    getCurrent: (p) => (getProg(p).secretWitchingHour ? 1 : 0),
    isConditionMet: (p) => getProg(p).secretWitchingHour,
  },
  {
    id: 'sec_poker_planck_blitz',
    branch: 'secret',
    isSecret: true,
    titleTh: 'เจ้ามือสายฟ้าแลบระดับพลังค์',
    titleEn: 'PLANCK POKER BLITZ',
    titleZh: '普朗克极速牌手',
    descTh: 'ตอบคำตอบระดับ Planck ในหมวดโป๊กเกอร์ถูกภายใน 3 วินาที',
    descEn: 'Score a Planck answer in the Poker category within 3.0 seconds',
    descZh: '在德州扑克分类中 3 秒内答出普朗克奇点级答案',
    target: 1,
    expReward: 1500,
    accentColor: '#FACC15',
    getCurrent: (p) => (getProg(p).secretPokerPlanckBlitz ? 1 : 0),
    isConditionMet: (p) => getProg(p).secretPokerPlanckBlitz,
  },
  {
    id: 'sec_foam_immortal',
    branch: 'secret',
    isSecret: true,
    titleTh: 'ผู้ไร้รอยขีดข่วนในโฟมควอนตัม',
    titleEn: 'FOAM UNTOUCHABLE',
    titleZh: '量子泡沫零伤行者',
    descTh: 'ผ่านโหมด Quantum Foam ครบ 30 ข้อโดยไม่เสียชีวิตเลย',
    descEn: 'Reach 30 Quantum Foam prompts with zero lives lost',
    descZh: '在量子泡沫模式中无损生命突破第 30 题',
    target: 30,
    expReward: 2000,
    accentColor: '#34D399',
    getCurrent: (p) => Math.min(30, getProg(p).quantumFoamNoHitBest),
    isConditionMet: (p) => getProg(p).quantumFoamNoHitBest >= 30,
  },
  {
    id: 'sec_unbroken_anomaly',
    branch: 'secret',
    isSecret: true,
    titleTh: 'ความสมบูรณ์แบบไร้ที่ติ',
    titleEn: 'PERFECT ANOMALY',
    titleZh: '零失误视界通关',
    descTh: 'จบโหมด Event Horizon (20 ข้อ) โดยไม่ผิดและไม่หมดเวลาเลย',
    descEn: 'Clear a full Event Horizon run with 20/20 accuracy',
    descZh: '以 20/20 全命中通关事件视界排位模式',
    target: 1,
    expReward: 2500,
    accentColor: '#FB7185',
    getCurrent: (p) => (getProg(p).eventHorizonFlawlessRuns >= 1 ? 1 : 0),
    isConditionMet: (p) => getProg(p).eventHorizonFlawlessRuns >= 1,
  },
  {
    id: 'sec_buzzer_beater',
    branch: 'secret',
    isSecret: true,
    titleTh: 'เฉียดเส้นตายเสี้ยววินาที',
    titleEn: 'BUZZER BEATER',
    titleZh: '压哨绝杀',
    descTh: 'ตอบคำถามถูกต้องในโหมดจับเวลาขณะเหลือเวลาไม่เกิน 1.0 วินาที',
    descEn: 'Submit a correct timed answer with 1.0 second or less left',
    descZh: '在限时模式倒计时剩余不超过 1.0 秒时成功答对',
    target: 1,
    expReward: 900,
    accentColor: '#F59E0B',
    getCurrent: (p) => (getProg(p).secretBuzzerBeater ? 1 : 0),
    isConditionMet: (p) => getProg(p).secretBuzzerBeater,
  },
];

export function getAchievementMeta(id: string): AchievementMeta | undefined {
  return ACHIEVEMENTS.find((a) => a.id === id);
}

export function updateProgressionStatsForRound(
  prevRaw: ProgressionStats | undefined,
  params: {
    mode: GameMode;
    language: Language;
    roundResult: RoundResult;
    runResultsSoFar: RoundResult[];
    coherenceAfterRound: number;
    timeLimitSec: number;
    isEventHorizonCompleteRun: boolean;
    now?: Date;
  }
): ProgressionStats {
  const prev = sanitizeProgressionStats(prevRaw);
  const {
    mode,
    language,
    roundResult,
    runResultsSoFar,
    coherenceAfterRound,
    timeLimitSec,
    isEventHorizonCompleteRun,
    now = new Date(),
  } = params;

  const isCorrect = roundResult.tier !== 'miss';
  const elapsedSec =
    typeof roundResult.answerElapsedSec === 'number' && roundResult.answerElapsedSec > 0
      ? Number(roundResult.answerElapsedSec.toFixed(2))
      : 0;

  let speed2xCount = prev.speed2xCount;
  let currentSpeed2xStreak = prev.currentSpeed2xStreak;
  let maxSpeed2xStreak = prev.maxSpeed2xStreak;

  if (mode === 'event_horizon') {
    if (isCorrect && (roundResult.speedMultiplier ?? 0) >= 2) {
      speed2xCount += 1;
      currentSpeed2xStreak += 1;
      if (currentSpeed2xStreak > maxSpeed2xStreak) {
        maxSpeed2xStreak = currentSpeed2xStreak;
      }
    } else {
      currentSpeed2xStreak = 0;
    }
  }

  let fastestAnswerSec = prev.fastestAnswerSec;
  if (isCorrect && elapsedSec > 0) {
    fastestAnswerSec =
      fastestAnswerSec === 0 ? elapsedSec : Math.min(fastestAnswerSec, elapsedSec);
  }

  const correctLanguages = [...prev.correctLanguages];
  if (isCorrect && !correctLanguages.includes(language)) {
    correctLanguages.push(language);
  }

  let quantumFoamNoHitBest = prev.quantumFoamNoHitBest;
  if (
    mode === 'endless' &&
    isCorrect &&
    coherenceAfterRound === 3 &&
    runResultsSoFar.every((r) => r.tier !== 'miss')
  ) {
    quantumFoamNoHitBest = Math.max(quantumFoamNoHitBest, runResultsSoFar.length);
  }

  let eventHorizonFlawlessRuns = prev.eventHorizonFlawlessRuns;
  if (
    mode === 'event_horizon' &&
    isEventHorizonCompleteRun &&
    runResultsSoFar.length >= 20 &&
    runResultsSoFar.every((r) => r.tier !== 'miss')
  ) {
    eventHorizonFlawlessRuns += 1;
  }

  const localHour = now.getHours();
  const secretWitchingHour = prev.secretWitchingHour || (isCorrect && localHour === 3);

  const secretPokerPlanckBlitz =
    prev.secretPokerPlanckBlitz ||
    (isCorrect &&
      roundResult.prompt.category === 'poker' &&
      roundResult.tier === 'krillion' &&
      elapsedSec > 0 &&
      elapsedSec <= 3.0);

  const secretBuzzerBeater =
    prev.secretBuzzerBeater ||
    (isCorrect &&
      timeLimitSec > 0 &&
      roundResult.timeRemaining >= 0 &&
      roundResult.timeRemaining <= 1.0);

  return {
    speed2xCount,
    maxSpeed2xStreak,
    currentSpeed2xStreak,
    fastestAnswerSec,
    correctLanguages,
    quantumFoamNoHitBest,
    eventHorizonFlawlessRuns,
    secretWitchingHour,
    secretPokerPlanckBlitz,
    secretBuzzerBeater,
  };
}

export interface ProgressionUnlockResult {
  newlyUnlockedTrophies: Array<ApexTrophyId | MilestoneTrophyId>;
  newlyUnlockedAchievements: AchievementMeta[];
  bonusXpGranted: number;
  nextUnlockedRanks: string[];
  nextUnlockedAchievements: string[];
}

export function evaluateProgressionUnlocks(
  profile: ResearcherProfile,
  extraRankId?: QuantumRankId
): ProgressionUnlockResult {
  const rankSet = new Set<string>(profile.unlockedRanks ?? []);
  if (extraRankId) {
    rankSet.add(extraRankId);
  }

  const newlyUnlockedTrophies: Array<ApexTrophyId | MilestoneTrophyId> = [];
  for (const trophyId of APEX_TROPHY_ORDER) {
    if (!rankSet.has(trophyId) && isApexTrophyUnlocked(trophyId, profile)) {
      rankSet.add(trophyId);
      newlyUnlockedTrophies.push(trophyId);
    }
  }

  const achSet = new Set<string>(profile.unlockedAchievements ?? []);
  const newlyUnlockedAchievements: AchievementMeta[] = [];
  let bonusXpGranted = 0;

  for (const ach of ACHIEVEMENTS) {
    if (!achSet.has(ach.id) && ach.isConditionMet(profile)) {
      achSet.add(ach.id);
      newlyUnlockedAchievements.push(ach);
      bonusXpGranted += ach.expReward;
    }
  }

  const evalProfile = {
    ...profile,
    unlockedRanks: Array.from(rankSet),
    unlockedAchievements: Array.from(achSet),
  };
  for (const trophyId of MILESTONE_TROPHY_ORDER) {
    if (!rankSet.has(trophyId) && isMilestoneTrophyUnlocked(trophyId, evalProfile, rankSet)) {
      rankSet.add(trophyId);
      newlyUnlockedTrophies.push(trophyId);
    }
  }

  return {
    newlyUnlockedTrophies,
    newlyUnlockedAchievements,
    bonusXpGranted,
    nextUnlockedRanks: Array.from(rankSet).slice(0, MAX_TROPHY_COUNT),
    nextUnlockedAchievements: Array.from(achSet).slice(0, 20),
  };
}
