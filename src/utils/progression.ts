import {
  AchievementBranch,
  AchievementId,
  ApexTrophyId,
  GameMode,
  Language,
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
  ...APEX_TROPHY_ORDER,
];

export function isApexTrophyId(id: string): id is ApexTrophyId {
  return id in APEX_TROPHIES;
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
  newlyUnlockedTrophies: ApexTrophyId[];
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

  const newlyUnlockedTrophies: ApexTrophyId[] = [];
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

  return {
    newlyUnlockedTrophies,
    newlyUnlockedAchievements,
    bonusXpGranted,
    nextUnlockedRanks: Array.from(rankSet).slice(0, 14),
    nextUnlockedAchievements: Array.from(achSet).slice(0, 20),
  };
}
