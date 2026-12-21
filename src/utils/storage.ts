import { GameMode, Language, PromptCategory, QuantumRunRecord, QuantumStats, ThemeSkinId, TimerSetting } from '../types/game';
import { DEFAULT_THEME_SKIN, isValidThemeSkin } from './themeSkins';

const STATS_KEY = 'subatomic_unlimited_stats_v2';
const LEGACY_STATS_KEY = 'subatomic_unlimited_stats_v1';
const PREFS_KEY = 'subatomic_unlimited_prefs_v1';
const THEME_SKIN_KEY = 'subatomic_theme_skin_v1';

export interface UserPrefs {
  language: Language;
  muted: boolean;
  showPromptTranslation: boolean;
  mode: GameMode;
  category: PromptCategory;
  timerSetting: TimerSetting;
  themeSkin: ThemeSkinId;
  hideSeenPrompts: boolean;
}

export const DEFAULT_STATS: QuantumStats = {
  totalRuns: 0,
  bestClassicExponent: 0,
  bestEndlessExponent: 0,
  totalPlanckHits: 0,
  totalQuarkCuts: 0,
  seenPromptIds: [],
  recentRuns: [],
};

export function createEmptyStats(): QuantumStats {
  return {
    totalRuns: 0,
    bestClassicExponent: 0,
    bestEndlessExponent: 0,
    totalPlanckHits: 0,
    totalQuarkCuts: 0,
    seenPromptIds: [],
    recentRuns: [],
  };
}

const DEFAULT_PREFS: UserPrefs = {
  language: 'th',
  muted: false,
  showPromptTranslation: true,
  mode: 'classic',
  category: 'all',
  timerSetting: 30,
  themeSkin: DEFAULT_THEME_SKIN,
  hideSeenPrompts: false,
};

export function loadStats(): QuantumStats {
  try {
    const raw = localStorage.getItem(STATS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<QuantumStats>;
      return {
        ...createEmptyStats(),
        ...parsed,
        seenPromptIds: Array.isArray(parsed.seenPromptIds) ? parsed.seenPromptIds : [],
        recentRuns: Array.isArray(parsed.recentRuns) ? parsed.recentRuns : [],
      };
    }
    // Preserve explored prompt history from v1 when transitioning to the Metric Scale
    const legacyRaw = localStorage.getItem(LEGACY_STATS_KEY);
    if (legacyRaw) {
      const legacyParsed = JSON.parse(legacyRaw) as Partial<QuantumStats>;
      return {
        ...createEmptyStats(),
        seenPromptIds: Array.isArray(legacyParsed.seenPromptIds) ? legacyParsed.seenPromptIds : [],
      };
    }
    return createEmptyStats();
  } catch {
    return createEmptyStats();
  }
}

export function appendSeenIdsOrdered(existing: string[], newlySeenIds: string[]): string[] {
  const newlySet = new Set(newlySeenIds);
  const kept = existing.filter((id) => !newlySet.has(id));
  const uniqueNew = Array.from(newlySet);
  return [...kept, ...uniqueNew];
}

export function markPromptsSeen(prev: QuantumStats, newlySeenIds: string[]): QuantumStats {
  if (newlySeenIds.length === 0) return prev;
  const mergedSeen = appendSeenIdsOrdered(prev.seenPromptIds, newlySeenIds);
  const next: QuantumStats = {
    ...prev,
    seenPromptIds: mergedSeen,
  };
  try {
    localStorage.setItem(STATS_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
  return next;
}

export function saveRunResult(
  prev: QuantumStats,
  record: QuantumRunRecord,
  newlySeenIds: string[]
): QuantumStats {
  const mergedSeen = appendSeenIdsOrdered(prev.seenPromptIds, newlySeenIds);
  const next: QuantumStats = {
    totalRuns: prev.totalRuns + 1,
    bestClassicExponent:
      record.mode === 'classic'
        ? Math.max(prev.bestClassicExponent, record.totalScaleExponent)
        : prev.bestClassicExponent,
    bestEndlessExponent:
      record.mode === 'endless'
        ? Math.max(prev.bestEndlessExponent, record.totalScaleExponent)
        : prev.bestEndlessExponent,
    totalPlanckHits: prev.totalPlanckHits + record.planckHits,
    totalQuarkCuts: prev.totalQuarkCuts,
    seenPromptIds: mergedSeen,
    recentRuns: [record, ...prev.recentRuns].slice(0, 12),
  };

  try {
    localStorage.setItem(STATS_KEY, JSON.stringify(next));
  } catch {
    // ignore quota issues
  }
  return next;
}

export function resetSeenPrompts(prev: QuantumStats): QuantumStats {
  const next = { ...prev, seenPromptIds: [] };
  try {
    localStorage.setItem(STATS_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
  return next;
}

export function setCustomSeenPrompts(prev: QuantumStats, nextSeenIds: string[]): QuantumStats {
  const next = { ...prev, seenPromptIds: nextSeenIds };
  try {
    localStorage.setItem(STATS_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
  return next;
}

export function removeCategorySeenPrompts(
  prev: QuantumStats,
  categoryPromptIds: string[]
): QuantumStats {
  const catSet = new Set(categoryPromptIds);
  const nextSeen = prev.seenPromptIds.filter((id) => !catSet.has(id));
  const next = { ...prev, seenPromptIds: nextSeen };
  try {
    localStorage.setItem(STATS_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
  return next;
}

export function loadLocalThemeSkin(): ThemeSkinId {
  try {
    const rawTheme = localStorage.getItem(THEME_SKIN_KEY);
    if (isValidThemeSkin(rawTheme)) {
      return rawTheme;
    }
    const rawPrefs = localStorage.getItem(PREFS_KEY);
    if (rawPrefs) {
      const parsed = JSON.parse(rawPrefs) as Partial<UserPrefs>;
      if (isValidThemeSkin(parsed.themeSkin)) {
        return parsed.themeSkin;
      }
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_THEME_SKIN;
}

export function saveLocalThemeSkin(skin: ThemeSkinId): void {
  const valid = isValidThemeSkin(skin) ? skin : DEFAULT_THEME_SKIN;
  try {
    localStorage.setItem(THEME_SKIN_KEY, valid);
  } catch {
    // ignore storage errors
  }
}

export function loadPrefs(): UserPrefs {
  const fallbackTheme = loadLocalThemeSkin();
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) return { ...DEFAULT_PREFS, themeSkin: fallbackTheme };
    const parsed = JSON.parse(raw) as Partial<UserPrefs>;
    const merged = { ...DEFAULT_PREFS, ...parsed };
    if (merged.language !== 'th' && merged.language !== 'en' && merged.language !== 'zh') {
      merged.language = 'th';
    }
    if ((merged.category as string) === 'culture') {
      merged.category = 'all';
    }
    merged.themeSkin = isValidThemeSkin(merged.themeSkin) ? merged.themeSkin : fallbackTheme;
    merged.hideSeenPrompts = Boolean(merged.hideSeenPrompts);
    return merged;
  } catch {
    return { ...DEFAULT_PREFS, themeSkin: fallbackTheme };
  }
}

export function savePrefs(prefs: UserPrefs) {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
    if (isValidThemeSkin(prefs.themeSkin)) {
      localStorage.setItem(THEME_SKIN_KEY, prefs.themeSkin);
    }
  } catch {
    // ignore
  }
}

const LOOK_KEY_PREFIX = 'subatomic_researcher_look_v1_';

export interface StoredResearcherLook {
  avatarId: string;
  frameId: string;
  equippedTitle?: string;
}

export function saveLocalResearcherLook(
  uid: string,
  avatarId: string,
  frameId: string,
  equippedTitle?: string
): void {
  try {
    const prev = loadLocalResearcherLook(uid);
    localStorage.setItem(
      `${LOOK_KEY_PREFIX}${uid}`,
      JSON.stringify({
        avatarId,
        frameId,
        ...(equippedTitle
          ? { equippedTitle }
          : prev?.equippedTitle
          ? { equippedTitle: prev.equippedTitle }
          : {}),
      })
    );
  } catch {
    // ignore storage quota errors
  }
}

export function loadLocalResearcherLook(uid: string): StoredResearcherLook | null {
  try {
    const raw = localStorage.getItem(`${LOOK_KEY_PREFIX}${uid}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredResearcherLook>;
    if (typeof parsed.avatarId === 'string' && typeof parsed.frameId === 'string') {
      return {
        avatarId: parsed.avatarId,
        frameId: parsed.frameId,
        ...(typeof parsed.equippedTitle === 'string' ? { equippedTitle: parsed.equippedTitle } : {}),
      };
    }
    return null;
  } catch {
    return null;
  }
}

const OWNED_SHOP_KEY_PREFIX = 'subatomic_owned_shop_v1_';

export function saveLocalOwnedShopItems(uid: string, ownedShopItems: string[]): void {
  if (!uid) return;
  try {
    localStorage.setItem(
      `${OWNED_SHOP_KEY_PREFIX}${uid}`,
      JSON.stringify(Array.from(new Set(ownedShopItems.map(String))).slice(0, 10))
    );
  } catch {
    // ignore storage quota errors
  }
}

export function loadLocalOwnedShopItems(uid: string): string[] {
  if (!uid) return [];
  try {
    const raw = localStorage.getItem(`${OWNED_SHOP_KEY_PREFIX}${uid}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(String).slice(0, 10) : [];
  } catch {
    return [];
  }
}

const SHOWCASE_KEY_PREFIX = 'subatomic_showcase_v1_';

export function saveLocalShowcase(uid: string, pinnedShowcase: string[]): void {
  try {
    localStorage.setItem(
      `${SHOWCASE_KEY_PREFIX}${uid}`,
      JSON.stringify(pinnedShowcase.slice(0, 3))
    );
  } catch {
    // ignore storage quota errors
  }
}

export function loadLocalShowcase(uid: string): string[] {
  try {
    const raw = localStorage.getItem(`${SHOWCASE_KEY_PREFIX}${uid}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(String).slice(0, 3) : [];
  } catch {
    return [];
  }
}

const EH_STATE_KEY = 'subatomic_event_horizon_state_v1';
const EH_HISTORY_KEY = 'subatomic_event_horizon_history_v1';

export interface LocalEventHorizonState {
  rankStep: number;
  rp: number;
  lastPlayedAtMs: number;
  runs: number;
}

export function createDefaultEventHorizonState(): LocalEventHorizonState {
  return {
    rankStep: 0,
    rp: 0,
    lastPlayedAtMs: 0,
    runs: 0,
  };
}

const DEFAULT_EH_STATE: LocalEventHorizonState = createDefaultEventHorizonState();

export function loadLocalEventHorizonState(): LocalEventHorizonState {
  try {
    const raw = localStorage.getItem(EH_STATE_KEY);
    if (!raw) return DEFAULT_EH_STATE;
    const parsed = JSON.parse(raw) as Partial<LocalEventHorizonState>;
    return {
      rankStep: Math.max(0, Math.floor(Number(parsed.rankStep ?? 0))),
      rp: Math.max(0, Math.floor(Number(parsed.rp ?? 0))),
      lastPlayedAtMs: Math.max(0, Math.floor(Number(parsed.lastPlayedAtMs ?? 0))),
      runs: Math.max(0, Math.floor(Number(parsed.runs ?? 0))),
    };
  } catch {
    return DEFAULT_EH_STATE;
  }
}

export function saveLocalEventHorizonState(state: LocalEventHorizonState): void {
  try {
    localStorage.setItem(EH_STATE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
}

export function resetLocalEventHorizonCooldown(): LocalEventHorizonState {
  const current = loadLocalEventHorizonState();
  const next = { ...current, lastPlayedAtMs: 0 };
  saveLocalEventHorizonState(next);
  return next;
}

export function loadEventHorizonPromptHistory(): string[] {
  try {
    const raw = localStorage.getItem(EH_HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(String).slice(-200) : [];
  } catch {
    return [];
  }
}

export function appendEventHorizonPromptHistory(promptTexts: string[]): string[] {
  const existing = loadEventHorizonPromptHistory();
  const seen = new Set(existing.map((s) => s.toLowerCase()));
  const merged = [...existing];
  for (const text of promptTexts) {
    const clean = text.trim();
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      merged.push(clean);
    }
  }
  const trimmed = merged.slice(-200);
  try {
    localStorage.setItem(EH_HISTORY_KEY, JSON.stringify(trimmed));
  } catch {
    // ignore
  }
  return trimmed;
}

const ZH_PROMPT_CACHE_KEY = 'subatomic_zh_prompt_cache_v2';
let zhPromptMemCache: Record<string, string> | null = null;

function loadZhPromptCacheMap(): Record<string, string> {
  if (zhPromptMemCache) return zhPromptMemCache;
  try {
    const raw = localStorage.getItem(ZH_PROMPT_CACHE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        zhPromptMemCache = parsed as Record<string, string>;
        return zhPromptMemCache;
      }
    }
  } catch {
    // ignore
  }
  zhPromptMemCache = {};
  return zhPromptMemCache;
}

export function getCachedZhPromptTranslation(promptId: string): string | null {
  const map = loadZhPromptCacheMap();
  const val = map[promptId];
  return typeof val === 'string' && val.trim() ? val.trim() : null;
}

export function saveCachedZhPromptTranslation(promptId: string, promptZh: string): void {
  const clean = promptZh.trim();
  if (!clean) return;
  const map = loadZhPromptCacheMap();
  map[promptId] = clean;
  zhPromptMemCache = map;
  try {
    localStorage.setItem(ZH_PROMPT_CACHE_KEY, JSON.stringify(map));
  } catch {
    // ignore storage quota errors
  }
}

const PROGRESSION_KEY_PREFIX = 'subatomic_progression_v1_';

export interface StoredLocalProgression {
  unlockedRanks: string[];
  unlockedAchievements: string[];
  progressionStats: {
    speed2xCount: number;
    maxSpeed2xStreak: number;
    currentSpeed2xStreak: number;
    fastestAnswerSec: number;
    correctLanguages: Language[];
    quantumFoamNoHitBest: number;
    eventHorizonFlawlessRuns: number;
    secretWitchingHour: boolean;
    secretPokerPlanckBlitz: boolean;
    secretBuzzerBeater: boolean;
  };
  guestXp?: number;
}

export function loadLocalProgression(uid: string): StoredLocalProgression | null {
  try {
    const raw = localStorage.getItem(`${PROGRESSION_KEY_PREFIX}${uid}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredLocalProgression>;
    return {
      unlockedRanks: Array.isArray(parsed.unlockedRanks)
        ? parsed.unlockedRanks.map(String).slice(0, 24)
        : [],
      unlockedAchievements: Array.isArray(parsed.unlockedAchievements)
        ? parsed.unlockedAchievements.map(String).slice(0, 20)
        : [],
      progressionStats: {
        speed2xCount: Math.max(0, Math.floor(Number(parsed.progressionStats?.speed2xCount ?? 0))),
        maxSpeed2xStreak: Math.max(0, Math.floor(Number(parsed.progressionStats?.maxSpeed2xStreak ?? 0))),
        currentSpeed2xStreak: Math.max(0, Math.floor(Number(parsed.progressionStats?.currentSpeed2xStreak ?? 0))),
        fastestAnswerSec: Math.max(0, Number(parsed.progressionStats?.fastestAnswerSec ?? 0)),
        correctLanguages: Array.isArray(parsed.progressionStats?.correctLanguages)
          ? parsed.progressionStats!.correctLanguages.filter(
              (l): l is Language => l === 'th' || l === 'en' || l === 'zh'
            )
          : [],
        quantumFoamNoHitBest: Math.max(0, Math.floor(Number(parsed.progressionStats?.quantumFoamNoHitBest ?? 0))),
        eventHorizonFlawlessRuns: Math.max(0, Math.floor(Number(parsed.progressionStats?.eventHorizonFlawlessRuns ?? 0))),
        secretWitchingHour: Boolean(parsed.progressionStats?.secretWitchingHour),
        secretPokerPlanckBlitz: Boolean(parsed.progressionStats?.secretPokerPlanckBlitz),
        secretBuzzerBeater: Boolean(parsed.progressionStats?.secretBuzzerBeater),
      },
      guestXp:
        typeof parsed.guestXp === 'number' ? Math.max(0, Math.floor(parsed.guestXp)) : undefined,
    };
  } catch {
    return null;
  }
}

export function saveLocalProgression(uid: string, data: StoredLocalProgression): void {
  try {
    localStorage.setItem(`${PROGRESSION_KEY_PREFIX}${uid}`, JSON.stringify(data));
  } catch {
    // ignore storage quota errors
  }
}

const PATCH_NOTES_READ_VERSION_KEY = 'subatomic_patch_notes_read_version_v1';

export function getLastReadPatchVersion(): string | null {
  try {
    const val = localStorage.getItem(PATCH_NOTES_READ_VERSION_KEY);
    return val && val.trim() ? val.trim() : null;
  } catch {
    return null;
  }
}

export function setLastReadPatchVersion(version: string): void {
  try {
    localStorage.setItem(PATCH_NOTES_READ_VERSION_KEY, version.trim());
  } catch {
    // ignore storage quota errors
  }
}

export function clearGuestSessionStorage(): void {
  try {
    localStorage.removeItem(STATS_KEY);
    localStorage.removeItem(LEGACY_STATS_KEY);
    localStorage.removeItem(`${PROGRESSION_KEY_PREFIX}guest`);
    localStorage.removeItem(`${SHOWCASE_KEY_PREFIX}guest`);
    localStorage.removeItem(EH_STATE_KEY);
  } catch {
    // ignore storage errors
  }
}

export function clearUserLocalCache(uid: string): void {
  if (!uid) return;
  try {
    localStorage.removeItem(`${PROGRESSION_KEY_PREFIX}${uid}`);
    localStorage.removeItem(`${SHOWCASE_KEY_PREFIX}${uid}`);
    localStorage.removeItem(`${LOOK_KEY_PREFIX}${uid}`);
    localStorage.removeItem(`${OWNED_SHOP_KEY_PREFIX}${uid}`);
    localStorage.removeItem(`${MYSTERY_REWARD_KEY_PREFIX}${uid}`);
  } catch {
    // ignore storage errors
  }
}

export const DAILY_COIN_KEY_PREFIX = 'subatomic_daily_coin_claim_v1_';

export function getDailyCoinStorageKey(uid: string): string {
  return `${DAILY_COIN_KEY_PREFIX}${uid}`;
}

export function loadLocalDailyCoinClaimMs(uid: string): number {
  if (!uid) return 0;
  try {
    const raw = localStorage.getItem(getDailyCoinStorageKey(uid));
    if (!raw) return 0;
    const parsed = Number(raw);
    return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : 0;
  } catch {
    return 0;
  }
}

export function saveLocalDailyCoinClaimMs(uid: string, timestampMs: number): void {
  if (!uid) return;
  const safeMs = Number.isFinite(timestampMs) && timestampMs > 0 ? Math.floor(timestampMs) : 0;
  try {
    if (safeMs <= 0) {
      localStorage.removeItem(getDailyCoinStorageKey(uid));
    } else {
      localStorage.setItem(getDailyCoinStorageKey(uid), String(safeMs));
    }
  } catch {
    // ignore storage quota errors
  }
}

export const MYSTERY_REWARD_KEY_PREFIX = 'subatomic_mystery_reward_v1_';

export function getMysteryRewardStorageKey(uid: string): string {
  return `${MYSTERY_REWARD_KEY_PREFIX}${uid}`;
}

export function loadLocalMysteryRewardClaimed(uid: string): boolean {
  if (!uid) return false;
  try {
    return localStorage.getItem(getMysteryRewardStorageKey(uid)) === '1';
  } catch {
    return false;
  }
}

export function saveLocalMysteryRewardClaimed(uid: string, claimed: boolean): void {
  if (!uid) return;
  try {
    if (claimed) {
      localStorage.setItem(getMysteryRewardStorageKey(uid), '1');
    } else {
      localStorage.removeItem(getMysteryRewardStorageKey(uid));
    }
  } catch {
    // ignore storage quota errors
  }
}



