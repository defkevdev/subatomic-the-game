import { GEO_NATURE_PROMPTS } from './promptsGeoNature';
import { SCIENCE_FOOD_PROMPTS } from './promptsScienceFood';
import { CULTURE_HISTORY_PROMPTS } from './promptsCultureHistory';
import { SUBSTANCES_PROMPTS } from './promptsSubstances';
import { ANIME_MUSIC_ART_PROMPTS } from './promptsAnimeMusicArt';
import { CREATORS_PSYCHOLOGY_PROMPTS } from './promptsCreatorsPsychology';
import { POKER_GAMBLING_PROMPTS } from './promptsPokerGambling';
import { CUSTOM_PACK_PROMPTS } from './promptsCustomPack';
import { THAI_ALIASES } from './thaiAliases';
import { AnswerEntry, PromptCategory, RarityTier, TriviaPrompt } from '../types/game';

const RAW_PROMPTS: TriviaPrompt[] = [
  ...GEO_NATURE_PROMPTS,
  ...SCIENCE_FOOD_PROMPTS,
  ...CULTURE_HISTORY_PROMPTS,
  ...SUBSTANCES_PROMPTS,
  ...ANIME_MUSIC_ART_PROMPTS,
  ...CREATORS_PSYCHOLOGY_PROMPTS,
  ...POKER_GAMBLING_PROMPTS,
  ...CUSTOM_PACK_PROMPTS,
];

export const ALL_PROMPTS: TriviaPrompt[] = RAW_PROMPTS.map((prompt) => ({
  ...prompt,
  answers: prompt.answers.map((ans) => {
    const thai = THAI_ALIASES[ans.label.toLowerCase()];
    if (!thai || thai.length === 0) return ans;
    const merged = Array.from(new Set([...(ans.aliases ?? []), ...thai]));
    return { ...ans, aliases: merged };
  }),
}));

export interface TierMeta {
  id: RarityTier;
  points: number;
  /** Orders of magnitude reduced (50 pts = 1.0 order, 100 pts = 2.0 orders / 100x smaller) */
  ordersShrunk: number;
  labelEn: string;
  labelTh: string;
  descEn: string;
  descTh: string;
  color: string;
  bgClass: string;
  borderClass: string;
  textClass: string;
  emoji: string;
}

export const TIER_META: Record<RarityTier, TierMeta> = {
  miss: {
    id: 'miss',
    points: 0,
    ordersShrunk: 0,
    labelEn: 'Decoherence',
    labelTh: 'สูญเสียสถานะควอนตัม',
    descEn: 'Wavefunction collapsed with no valid answer locked in time.',
    descTh: 'หมดเวลาหรือไม่มีคำตอบที่ถูกต้อง สถานะควอนตัมพังทลาย',
    color: '#64748B',
    bgClass: 'bg-slate-800/80',
    borderClass: 'border-slate-600/60',
    textClass: 'text-slate-300',
    emoji: '〰️',
  },
  plankton: {
    id: 'plankton',
    points: 10,
    ordersShrunk: 0.2,
    labelEn: 'Macroscopic',
    labelTh: 'ระดับตาเปล่า',
    descEn: 'Visible to the naked eye—almost everyone thought of this!',
    descTh: 'คำตอบระดับมหภาคที่ใครๆ ก็นึกถึงเป็นอันดับแรก',
    color: '#38BDF8',
    bgClass: 'bg-sky-950/75',
    borderClass: 'border-sky-400/50',
    textClass: 'text-sky-300',
    emoji: '🔹',
  },
  too_clever: {
    id: 'too_clever',
    points: 15,
    ordersShrunk: 0.3,
    labelEn: 'Observer Effect',
    labelTh: 'กับดักผู้สังเกต',
    descEn: 'The classic "clever" answer that collapses because too many people observed it too!',
    descTh: 'คำตอบแนวกับดักที่คนชอบคิดว่าลึก แต่ผู้สังเกตคนอื่นก็เลือกเพียบ!',
    color: '#F59E0B',
    bgClass: 'bg-amber-950/75',
    borderClass: 'border-amber-400/50',
    textClass: 'text-amber-300',
    emoji: '👁️',
  },
  schooler: {
    id: 'schooler',
    points: 30,
    ordersShrunk: 0.6,
    labelEn: 'Molecular',
    labelTh: 'ระดับโมเลกุล',
    descEn: 'Solid pick—smaller than the obvious crowd.',
    descTh: 'คำตอบระดับกลาง หนีจากกลุ่มยอดฮิตมาได้ระดับหนึ่ง',
    color: '#10B981',
    bgClass: 'bg-emerald-950/75',
    borderClass: 'border-emerald-400/50',
    textClass: 'text-emerald-300',
    emoji: '🧬',
  },
  rare: {
    id: 'rare',
    points: 60,
    ordersShrunk: 1.2,
    labelEn: 'Subatomic',
    labelTh: 'ระดับอนุภาคย่อย',
    descEn: 'Shrunk over 15x smaller—genuinely uncommon knowledge.',
    descTh: 'หดเล็กลงกว่า 15 เท่า คำตอบที่น้อยคนจะนึกออก',
    color: '#A78BFA',
    bgClass: 'bg-violet-950/75',
    borderClass: 'border-violet-400/50',
    textClass: 'text-violet-300',
    emoji: '⚛️',
  },
  deep_cut: {
    id: 'deep_cut',
    points: 85,
    ordersShrunk: 1.7,
    labelEn: 'Quark-Gluon',
    labelTh: 'ระดับควาร์ก',
    descEn: '50x shrinkage specialist! Almost nobody else surfaced that one.',
    descTh: 'ย่อเล็กลง 50 เท่า! แทบไม่มีใครนึกถึงคำตอบนี้',
    color: '#F472B6',
    bgClass: 'bg-pink-950/75',
    borderClass: 'border-pink-400/55',
    textClass: 'text-pink-300',
    emoji: '🔮',
  },
  krillion: {
    id: 'krillion',
    points: 100,
    ordersShrunk: 2.0,
    labelEn: 'Planck Singularity',
    labelTh: 'เอกฐานระดับพลังค์',
    descEn: 'Maximum shrinkage! You shrank 100x smaller in a single prompt.',
    descTh: 'ย่อส่วนสูงสุด! หดตัวเล็กลงถึง 100 เท่าในข้อเดียว',
    color: '#FACC15',
    bgClass: 'bg-yellow-950/75',
    borderClass: 'border-yellow-400/70',
    textClass: 'text-yellow-300',
    emoji: '✨',
  },
};

export interface CategoryMeta {
  id: PromptCategory;
  labelEn: string;
  labelTh: string;
}

export const CATEGORIES: CategoryMeta[] = [
  { id: 'all', labelEn: 'All Scales', labelTh: 'ทุกหมวดหมู่' },
  { id: 'geography', labelEn: 'Geography', labelTh: 'ภูมิศาสตร์' },
  { id: 'nature', labelEn: 'Nature', labelTh: 'ธรรมชาติและสัตว์' },
  { id: 'science', labelEn: 'Science', labelTh: 'วิทยาศาสตร์และอวกาศ' },
  { id: 'food', labelEn: 'Food & Drink', labelTh: 'อาหารและเครื่องดื่ม' },
  { id: 'movies', labelEn: 'Movies', labelTh: 'หนัง' },
  { id: 'music', labelEn: 'Music', labelTh: 'เพลง' },
  { id: 'games', labelEn: 'Games', labelTh: 'เกม' },
  { id: 'history', labelEn: 'History & Sport', labelTh: 'ประวัติศาสตร์และกีฬา' },
  { id: 'substances', labelEn: 'Substances & Interactions', labelTh: 'สารเสพติดและยาใช้ร่วม' },
  { id: 'anime', labelEn: 'Anime', labelTh: 'อนิเมะ' },
  { id: 'art', labelEn: 'Art & Design', labelTh: 'ศิลปะ' },
  { id: 'creators', labelEn: 'YouTuber & Streamer', labelTh: 'YouTuber / Streamer' },
  { id: 'psychology', labelEn: 'Psychology', labelTh: 'จิตวิทยา' },
  { id: 'poker', labelEn: 'Poker', labelTh: 'โป๊กเกอร์ (Poker)' },
  { id: 'gambling', labelEn: 'Gambling & Casino', labelTh: 'การพนันและคาสิโน' },
];

export function getOverallQuantumTier(totalPoints: number, promptsPlayed: number): RarityTier {
  if (promptsPlayed === 0) return 'miss';
  const avg = totalPoints / promptsPlayed;
  if (avg >= 78) return 'krillion';
  if (avg >= 62) return 'deep_cut';
  if (avg >= 45) return 'rare';
  if (avg >= 25) return 'schooler';
  if (avg >= 14) return 'too_clever';
  if (avg > 0) return 'plankton';
  return 'miss';
}

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Picks prompts prioritizing unseen prompts first, then least-recently-seen prompts,
 * ensuring zero duplicates within a Classic run and maximum spacing in Quantum Foam Survival.
 */
export function selectQuantumPrompts(
  category: PromptCategory,
  count: number,
  seenIds: string[]
): TriviaPrompt[] {
  const pool =
    category === 'all'
      ? ALL_PROMPTS
      : ALL_PROMPTS.filter((p) => p.category === category);

  if (pool.length === 0) return [];

  const seenOrder = new Map<string, number>();
  seenIds.forEach((id, idx) => {
    seenOrder.set(id, idx);
  });

  const unseen = shuffleArray(pool.filter((p) => !seenOrder.has(p.id)));
  const seen = pool
    .filter((p) => seenOrder.has(p.id))
    .sort((a, b) => (seenOrder.get(a.id) ?? 0) - (seenOrder.get(b.id) ?? 0));

  const ordered = [...unseen, ...seen];

  if (count <= ordered.length) {
    return ordered.slice(0, count);
  }

  const result: TriviaPrompt[] = [...ordered];
  while (result.length < count) {
    const nextCycle = shuffleArray(pool);
    const guardWindow = Math.max(1, Math.min(3, pool.length - 1));
    const recentIds = new Set(result.slice(-guardWindow).map((p) => p.id));
    if (recentIds.has(nextCycle[0].id)) {
      const swapIdx = nextCycle.findIndex((p) => !recentIds.has(p.id));
      if (swapIdx > 0) {
        [nextCycle[0], nextCycle[swapIdx]] = [nextCycle[swapIdx], nextCycle[0]];
      }
    }
    result.push(...nextCycle);
  }
  return result.slice(0, count);
}

export function getDeepestSampleAnswer(prompt: TriviaPrompt): AnswerEntry | null {
  return (
    prompt.answers.find((a) => a.tier === 'krillion') ??
    prompt.answers.find((a) => a.tier === 'deep_cut') ??
    prompt.answers.find((a) => a.tier === 'rare') ??
    null
  );
}
