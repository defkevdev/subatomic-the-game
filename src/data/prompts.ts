import { GEO_NATURE_PROMPTS } from './promptsGeoNature';
import { SCIENCE_FOOD_PROMPTS } from './promptsScienceFood';
import { CULTURE_HISTORY_PROMPTS } from './promptsCultureHistory';
import { SUBSTANCES_PROMPTS } from './promptsSubstances';
import { ANIME_MUSIC_ART_PROMPTS } from './promptsAnimeMusicArt';
import { CREATORS_PSYCHOLOGY_PROMPTS } from './promptsCreatorsPsychology';
import { POKER_GAMBLING_PROMPTS } from './promptsPokerGambling';
import { CUSTOM_PACK_PROMPTS } from './promptsCustomPack';
import { EXPANSION_ANIME_GAMES_MOVIES } from './promptsExpansionAnimeGamesMovies';
import { EXPANSION_MUSIC_ART_CREATORS } from './promptsExpansionMusicArtCreators';
import { EXPANSION_WORLD_KNOWLEDGE } from './promptsExpansionWorldKnowledge';
import { EXPANSION_SOCIETY_MIND_GAMBLING } from './promptsExpansionSocietyMindGambling';
import { CHINA_PROMPTS } from './promptsChina';
import { THAILAND_PROMPTS } from './promptsThailand';
import { TECH_PROMPTS } from './promptsTech';
import { FASHION_PROMPTS } from './promptsFashion';
import { EVERYDAY_OBJECTS_PROMPTS } from './promptsEverydayObjects';
import { CURATED_EXPANSION_PROMPTS } from './promptsCuratedPack';
import { GEOGRAPHY_EXPANSION_PROMPTS } from './promptsGeographyPack';
import { NATURE_EXPANSION_PROMPTS } from './promptsNaturePack';
import { FOOD_EXPANSION_PROMPTS } from './promptsFoodPack';
import { MOVIES_EXPANSION_PROMPTS } from './promptsMoviesPack';
import { MUSIC_EXPANSION_PROMPTS } from './promptsMusicPack';
import { GAMES_EXPANSION_PROMPTS } from './promptsGamesPack';
import { ANIME_EXPANSION_PROMPTS } from './promptsAnimePack';
import { YOUTUBER_EXPANSION_PROMPTS } from './promptsYouTuberPack';
import { THAILAND_EXPANSION_PROMPTS } from './promptsThailandPack';
import { THAI_ALIASES } from './thaiAliases';
import { AnswerEntry, PromptCategory, RarityTier, TriviaPrompt } from '../types/game';
import {
  getPromptScaleDepth,
  PROMPT_SCALE_MAP,
  shufflePrompts,
  sortPromptsByScaleProgression,
} from '../utils/promptScale';

const RAW_PROMPTS: TriviaPrompt[] = [
  ...GEO_NATURE_PROMPTS,
  ...SCIENCE_FOOD_PROMPTS,
  ...CULTURE_HISTORY_PROMPTS,
  ...SUBSTANCES_PROMPTS,
  ...ANIME_MUSIC_ART_PROMPTS,
  ...CREATORS_PSYCHOLOGY_PROMPTS,
  ...POKER_GAMBLING_PROMPTS,
  ...CUSTOM_PACK_PROMPTS,
  ...EXPANSION_ANIME_GAMES_MOVIES,
  ...EXPANSION_MUSIC_ART_CREATORS,
  ...EXPANSION_WORLD_KNOWLEDGE,
  ...EXPANSION_SOCIETY_MIND_GAMBLING,
  ...CHINA_PROMPTS,
  ...THAILAND_PROMPTS,
  ...TECH_PROMPTS,
  ...FASHION_PROMPTS,
  ...EVERYDAY_OBJECTS_PROMPTS,
  ...CURATED_EXPANSION_PROMPTS,
  ...GEOGRAPHY_EXPANSION_PROMPTS,
  ...NATURE_EXPANSION_PROMPTS,
  ...FOOD_EXPANSION_PROMPTS,
  ...MOVIES_EXPANSION_PROMPTS,
  ...MUSIC_EXPANSION_PROMPTS,
  ...GAMES_EXPANSION_PROMPTS,
  ...ANIME_EXPANSION_PROMPTS,
  ...YOUTUBER_EXPANSION_PROMPTS,
  ...THAILAND_EXPANSION_PROMPTS,
];

export const ALL_PROMPTS: TriviaPrompt[] = RAW_PROMPTS.map((prompt) => ({
  ...prompt,
  scaleTag: prompt.scaleTag ?? PROMPT_SCALE_MAP[prompt.id] ?? 'm',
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
  labelZh: string;
  descEn: string;
  descTh: string;
  descZh: string;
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
    labelZh: '量子退相干',
    descEn: 'Wavefunction collapsed with no valid answer locked in time.',
    descTh: 'หมดเวลาหรือไม่มีคำตอบที่ถูกต้อง สถานะควอนตัมพังทลาย',
    descZh: '超时或未能锁定有效答案，波函数发生坍缩。',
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
    labelZh: '宏观显像',
    descEn: 'Visible to the naked eye—almost everyone thought of this!',
    descTh: 'คำตอบระดับมหภาคที่ใครๆ ก็นึกถึงเป็นอันดับแรก',
    descZh: '肉眼可见的常规答案——几乎所有人都想到了！',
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
    labelZh: '观测者陷阱',
    descEn: 'The classic "clever" answer that collapses because too many people observed it too!',
    descTh: 'คำตอบแนวกับดักที่คนชอบคิดว่าลึก แต่ผู้สังเกตคนอื่นก็เลือกเพียบ!',
    descZh: '看似冷门的“高明”答案，却因太多观测者同选而坍缩！',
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
    labelZh: '分子层级',
    descEn: 'Solid pick—smaller than the obvious crowd.',
    descTh: 'คำตอบระดับกลาง หนีจากกลุ่มยอดฮิตมาได้ระดับหนึ่ง',
    descZh: '稳健之选——成功避开了大众常见答案。',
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
    labelZh: '亚原子级',
    descEn: 'Shrunk over 15x smaller—genuinely uncommon knowledge.',
    descTh: 'หดเล็กลงกว่า 15 เท่า คำตอบที่น้อยคนจะนึกออก',
    descZh: '尺度缩减超过 15 倍——真正稀有的冷门认知。',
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
    labelZh: '夸克胶子级',
    descEn: '50x shrinkage specialist! Almost nobody else surfaced that one.',
    descTh: 'ย่อเล็กลง 50 เท่า! แทบไม่มีใครนึกถึงคำตอบนี้',
    descZh: '50 倍深度坍缩专家！几乎没有其他人想到此答案。',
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
    labelZh: '普朗克奇点',
    descEn: 'Maximum shrinkage! You shrank 100x smaller in a single prompt.',
    descTh: 'ย่อส่วนสูงสุด! หดตัวเล็กลงถึง 100 เท่าในข้อเดียว',
    descZh: '极限坍缩！单题尺度瞬间缩小至 100 倍。',
    color: '#FACC15',
    bgClass: 'bg-yellow-950/75',
    borderClass: 'border-yellow-400/70',
    textClass: 'text-yellow-300',
    emoji: '✨',
  },
};

export interface CategoryMeta {
  id: PromptCategory;
  emoji: string;
  labelEn: string;
  labelTh: string;
  labelZh: string;
}

export const CATEGORIES: CategoryMeta[] = [
  { id: 'all', emoji: '✨', labelEn: 'All Scales', labelTh: 'ทุกหมวดหมู่', labelZh: '全尺度领域' },
  { id: 'geography', emoji: '🌍', labelEn: 'Geography', labelTh: 'ภูมิศาสตร์', labelZh: '地理人文' },
  { id: 'nature', emoji: '🦁', labelEn: 'Nature', labelTh: 'ธรรมชาติและสัตว์', labelZh: '自然生态' },
  { id: 'science', emoji: '🚀', labelEn: 'Science', labelTh: 'วิทยาศาสตร์และอวกาศ', labelZh: '科学与宇宙' },
  { id: 'food', emoji: '🍔', labelEn: 'Food & Drink', labelTh: 'อาหารและเครื่องดื่ม', labelZh: '饮食与风味' },
  { id: 'movies', emoji: '🎬', labelEn: 'Movies', labelTh: 'หนัง', labelZh: '电影银幕' },
  { id: 'music', emoji: '🎵', labelEn: 'Music', labelTh: 'เพลง', labelZh: '音乐旋律' },
  { id: 'games', emoji: '🎮', labelEn: 'Games', labelTh: 'เกม', labelZh: '电子游戏' },
  { id: 'history', emoji: '🏛️', labelEn: 'History & Sport', labelTh: 'ประวัติศาสตร์และกีฬา', labelZh: '历史与体育' },
  { id: 'anime', emoji: '⚔️', labelEn: 'Anime', labelTh: 'อนิเมะ', labelZh: '动漫二次元' },
  { id: 'art', emoji: '🎨', labelEn: 'Art & Design', labelTh: 'ศิลปะ', labelZh: '艺术与设计' },
  { id: 'creators', emoji: '📹', labelEn: 'YouTuber & Streamer', labelTh: 'YouTuber / Streamer', labelZh: '视频创作者 / 主播' },
  { id: 'psychology', emoji: '🧠', labelEn: 'Psychology', labelTh: 'จิตวิทยา', labelZh: '心理学' },
  { id: 'poker', emoji: '♠️', labelEn: 'Poker', labelTh: 'โป๊กเกอร์ (Poker)', labelZh: '德州扑克' },
  { id: 'gambling', emoji: '🎲', labelEn: 'Gambling & Casino', labelTh: 'การพนันและคาสิโน', labelZh: '博彩与赌场' },
  { id: 'china', emoji: '🇨🇳', labelEn: 'China', labelTh: 'ประเทศจีน (CHINA)', labelZh: '中国 (CHINA)' },
  { id: 'thailand', emoji: '🇹🇭', labelEn: 'Thailand', labelTh: 'ประเทศไทย (THAILAND)', labelZh: '泰国 (THAILAND)' },
  {
    id: 'tech',
    emoji: '💻',
    labelEn: 'Tech / IT',
    labelTh: 'เทคโนโลยีและไอที (TECH / IT)',
    labelZh: '科技与信息技术 (TECH / IT)',
  },
  {
    id: 'fashion',
    emoji: '👗',
    labelEn: 'Fashion',
    labelTh: 'แฟชั่น (FASHION)',
    labelZh: '时尚与服饰 (FASHION)',
  },
  {
    id: 'everyday_objects',
    emoji: '🏠',
    labelEn: 'Everyday Objects',
    labelTh: 'ของใช้ในบ้าน (EVERYDAY OBJECTS)',
    labelZh: '日常用品 (EVERYDAY OBJECTS)',
  },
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

export interface StrictPromptSelection {
  prompts: TriviaPrompt[];
  poolResetTriggered: boolean;
  fallbackTriggered?: boolean;
  categoryReset: PromptCategory | null;
  /** The updated seen IDs list after any category pool reset */
  updatedSeenIds: string[];
}

export interface PromptSelectionOptions {
  hideSeenPrompts?: boolean;
}

function normalizePromptText(text?: string): string {
  return (text ?? '').trim().toLowerCase().replace(/\s+/g, ' ');
}

function buildSeenTextSet(seenIds: string[]): Set<string> {
  const knownIds = new Set(ALL_PROMPTS.map((p) => p.id));
  const seenIdSet = new Set(seenIds);
  const textSet = new Set<string>();
  for (const raw of seenIds) {
    if (!knownIds.has(raw)) {
      const norm = normalizePromptText(raw);
      if (norm) textSet.add(norm);
    }
  }
  for (const p of ALL_PROMPTS) {
    if (!seenIdSet.has(p.id)) continue;
    const en = normalizePromptText(p.prompt);
    const th = normalizePromptText(p.promptTh);
    const zh = normalizePromptText(p.promptZh);
    if (en) textSet.add(en);
    if (th) textSet.add(th);
    if (zh) textSet.add(zh);
  }
  return textSet;
}

function isPromptMatchingTextSet(prompt: TriviaPrompt, textSet: Set<string>): boolean {
  const en = normalizePromptText(prompt.prompt);
  const th = normalizePromptText(prompt.promptTh);
  const zh = normalizePromptText(prompt.promptZh);
  return (
    (en.length > 0 && textSet.has(en)) ||
    (th.length > 0 && textSet.has(th)) ||
    (zh.length > 0 && textSet.has(zh))
  );
}

function addPromptTextsToSet(prompt: TriviaPrompt, textSet: Set<string>): void {
  const en = normalizePromptText(prompt.prompt);
  const th = normalizePromptText(prompt.promptTh);
  const zh = normalizePromptText(prompt.promptZh);
  if (en) textSet.add(en);
  if (th) textSet.add(th);
  if (zh) textSet.add(zh);
}

function popPromptFromBucket(
  bucket: TriviaPrompt[],
  pickedCategories: Set<string>,
  preferCategoryDiversity: boolean
): TriviaPrompt | undefined {
  if (bucket.length === 0) return undefined;
  if (preferCategoryDiversity) {
    const diverseIdx = bucket.findIndex((p) => !pickedCategories.has(p.category));
    if (diverseIdx !== -1) {
      const [picked] = bucket.splice(diverseIdx, 1);
      pickedCategories.add(picked.category);
      return picked;
    }
  }
  const picked = bucket.pop();
  if (picked) {
    pickedCategories.add(picked.category);
  }
  return picked;
}

/**
 * Distributes unseen prompts across available depth tiers and sorts them
 * to form a realistic macro-to-micro scale progression (km -> m -> cm -> mm -> µm -> nm -> subatomic).
 */
function pickPromptsWithScaleProgression(
  unseenPool: TriviaPrompt[],
  count: number,
  preferCategoryDiversity = false
): TriviaPrompt[] {
  if (unseenPool.length <= count) {
    return sortPromptsByScaleProgression(unseenPool);
  }

  const byDepth: Record<number, TriviaPrompt[]> = {
    0: [],
    1: [],
    2: [],
    3: [],
    4: [],
    5: [],
    6: [],
  };

  unseenPool.forEach((p) => {
    const d = getPromptScaleDepth(p);
    byDepth[d].push(p);
  });

  for (let d = 0; d <= 6; d++) {
    byDepth[d] = shufflePrompts(byDepth[d]);
  }

  const distinctDepths = [0, 1, 2, 3, 4, 5, 6].filter((d) => byDepth[d].length > 0);
  const selected: TriviaPrompt[] = [];
  const selectedIds = new Set<string>();
  const pickedCategories = new Set<string>();

  // If count is 7 and we have prompts across all 7 depths, take exactly one from each
  if (count === 7 && distinctDepths.length >= 7) {
    for (let d = 0; d <= 6; d++) {
      const p = popPromptFromBucket(byDepth[d], pickedCategories, preferCategoryDiversity);
      if (p) {
        selected.push(p);
        selectedIds.add(p.id);
      }
    }
  } else {
    // Interleave across distinct depths in ascending depth order
    let depthPointer = 0;
    while (selected.length < count) {
      let foundAny = false;
      for (let i = 0; i < distinctDepths.length && selected.length < count; i++) {
        const d = distinctDepths[(depthPointer + i) % distinctDepths.length];
        const p = popPromptFromBucket(byDepth[d], pickedCategories, preferCategoryDiversity);
        if (p) {
          selected.push(p);
          selectedIds.add(p.id);
          foundAny = true;
        }
      }
      depthPointer = (depthPointer + 1) % distinctDepths.length;
      if (!foundAny) break;
    }
  }

  // If count is not satisfied yet, fill with remaining pool
  if (selected.length < count) {
    const remaining = shufflePrompts(unseenPool.filter((p) => !selectedIds.has(p.id)));
    while (selected.length < count && remaining.length > 0) {
      const next = remaining.pop()!;
      selected.push(next);
      selectedIds.add(next.id);
    }
  }

  return sortPromptsByScaleProgression(selected);
}

/**
 * Strict Non-Repeating Pool & Scale Progression Sampler:
 * 1. Strictly filters out any seenPromptIds in the chosen category prior to sampling.
 * 2. Never re-serves a previously answered prompt as long as unseen prompts remain in that category.
 * 3. When all prompts in that category have been completed (100% unlocked), triggers a pool reset notification
 *    and resets seenPromptIds specifically for that category to begin a fresh cycle.
 * 4. Orders the sampled prompts within each round / wave to progress continuously from large scales
 *    (km, m, cm) down to small scales (mm, µm, nm, subatomic).
 */
export function selectQuantumPromptsStrict(
  category: PromptCategory,
  count: number,
  seenIds: string[],
  options?: PromptSelectionOptions
): StrictPromptSelection {
  const hideSeenPrompts = Boolean(options?.hideSeenPrompts);
  const categoryPool =
    category === 'all'
      ? ALL_PROMPTS
      : ALL_PROMPTS.filter((p) => p.category === category);

  if (categoryPool.length === 0) {
    return {
      prompts: [],
      poolResetTriggered: false,
      fallbackTriggered: false,
      categoryReset: null,
      updatedSeenIds: seenIds,
    };
  }

  const categoryIds = new Set(categoryPool.map((p) => p.id));
  const seenSet = new Set(seenIds);
  const seenTextSet = hideSeenPrompts ? buildSeenTextSet(seenIds) : null;
  let availableUnseen = categoryPool.filter((p) => {
    if (seenSet.has(p.id)) return false;
    if (seenTextSet && isPromptMatchingTextSet(p, seenTextSet)) return false;
    return true;
  });
  let poolResetTriggered = false;
  let fallbackTriggered = false;
  let categoryReset: PromptCategory | null = null;
  let currentSeenIds = [...seenIds];

  // 1. If 100% of the category was already seen before starting:
  if (availableUnseen.length === 0) {
    poolResetTriggered = true;
    categoryReset = category;
    if (hideSeenPrompts) {
      fallbackTriggered = true;
    } else {
      currentSeenIds = currentSeenIds.filter((id) => !categoryIds.has(id));
    }
    availableUnseen = [...categoryPool];
  }

  const preferDiversity = category === 'all';
  const selectedPrompts: TriviaPrompt[] = [];

  // 2. If available unseen is less than requested count:
  if (availableUnseen.length < count) {
    // Pick ALL remaining unseen first (strictly zero repeats while unseen exist!)
    selectedPrompts.push(...availableUnseen);

    // This round exhausts the remaining category pool, hitting 100% completion!
    poolResetTriggered = true;
    categoryReset = category;
    if (hideSeenPrompts) {
      fallbackTriggered = true;
    } else {
      currentSeenIds = currentSeenIds.filter((id) => !categoryIds.has(id));
    }

    // Fresh candidates for remainder of this round (avoid intra-round duplicates)
    const pickedIds = new Set(selectedPrompts.map((p) => p.id));
    const pickedTexts = new Set<string>();
    if (hideSeenPrompts) {
      for (const p of selectedPrompts) addPromptTextsToSet(p, pickedTexts);
    }
    const needed = count - selectedPrompts.length;
    let freshPool = categoryPool.filter(
      (p) => !pickedIds.has(p.id) && (!hideSeenPrompts || !isPromptMatchingTextSet(p, pickedTexts))
    );
    if (freshPool.length < needed) {
      freshPool = categoryPool.filter((p) => !pickedIds.has(p.id));
    }
    if (freshPool.length === 0) {
      freshPool = [...categoryPool];
    }

    const extra = pickPromptsWithScaleProgression(freshPool, needed, preferDiversity);
    selectedPrompts.push(...extra);
  } else {
    // 3. Normal path: availableUnseen has enough questions
    if (count <= 7) {
      const picked = pickPromptsWithScaleProgression(availableUnseen, count, preferDiversity);
      selectedPrompts.push(...picked);
    } else {
      // Multi-wave generation in waves of 7
      const remainingUnseen = [...availableUnseen];
      while (selectedPrompts.length < count && remainingUnseen.length > 0) {
        const chunkSize = Math.min(7, count - selectedPrompts.length);
        const wave = pickPromptsWithScaleProgression(remainingUnseen, chunkSize, preferDiversity);
        selectedPrompts.push(...wave);
        const waveIds = new Set(wave.map((p) => p.id));
        for (let i = remainingUnseen.length - 1; i >= 0; i--) {
          if (waveIds.has(remainingUnseen[i].id)) {
            remainingUnseen.splice(i, 1);
          }
        }
      }

      // If count still needed more (exhausted during multi-wave)
      if (selectedPrompts.length < count) {
        poolResetTriggered = true;
        categoryReset = category;
        if (hideSeenPrompts) {
          fallbackTriggered = true;
        } else {
          currentSeenIds = currentSeenIds.filter((id) => !categoryIds.has(id));
        }
        const pickedIds = new Set(selectedPrompts.map((p) => p.id));
        const freshPool = categoryPool.filter((p) => !pickedIds.has(p.id));
        const needed = count - selectedPrompts.length;
        const extra = pickPromptsWithScaleProgression(
          freshPool.length > 0 ? freshPool : categoryPool,
          needed,
          preferDiversity
        );
        selectedPrompts.push(...extra);
      }
    }
  }

  // 4. Organize in scale progression waves (large scales -> small scales):
  let finalPrompts: TriviaPrompt[] = [];
  if (selectedPrompts.length <= 7) {
    finalPrompts = sortPromptsByScaleProgression(selectedPrompts);
  } else {
    for (let i = 0; i < selectedPrompts.length; i += 7) {
      const chunk = selectedPrompts.slice(i, i + 7);
      finalPrompts.push(...sortPromptsByScaleProgression(chunk));
    }
  }

  return {
    prompts: finalPrompts,
    poolResetTriggered,
    fallbackTriggered,
    categoryReset,
    updatedSeenIds: currentSeenIds,
  };
}

/**
 * Backward-compatible wrapper returning TriviaPrompt[] directly.
 */
export function selectQuantumPrompts(
  category: PromptCategory,
  count: number,
  seenIds: string[]
): TriviaPrompt[] {
  const result = selectQuantumPromptsStrict(category, count, seenIds);
  return result.prompts;
}

export function getDeepestSampleAnswer(prompt: TriviaPrompt): AnswerEntry | null {
  return (
    prompt.answers.find((a) => a.tier === 'krillion') ??
    prompt.answers.find((a) => a.tier === 'deep_cut') ??
    prompt.answers.find((a) => a.tier === 'rare') ??
    null
  );
}
