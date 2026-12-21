import {
  doc,
  getDoc,
  runTransaction,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
} from 'firebase/firestore';
import { User } from 'firebase/auth';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import {
  PixelAvatarId,
  PixelFrameId,
  PromptCategory,
  RarityTier,
  ResearcherProfile,
  ResearcherTitleId,
  ThemeSkinId,
} from '../types/game';
import { DEFAULT_THEME_SKIN, isValidThemeSkin } from '../utils/themeSkins';
import {
  mergeProgressionStats,
  sanitizeProgressionStats,
} from '../utils/progression';
import {
  createDefaultResearcherProfile,
  getLevelStateFromTotalXp,
  getMinTotalXpForLevel,
  MAX_RESEARCHER_LEVEL,
} from '../utils/researcherProfile';
import type { LeaderboardEntry } from '../lib/leaderboard';
import {
  ShopItemId,
  VALID_OWNED_ITEM_IDS,
  VALID_SHOP_ITEM_IDS,
} from '../data/shopItems';
import {
  appendSeenIdsOrdered,
  clearGuestSessionStorage,
  clearUserLocalCache,
  loadLocalProgression,
  loadLocalShowcase,
  loadLocalThemeSkin,
  saveLocalDailyCoinClaimMs,
  saveLocalMysteryRewardClaimed,
  saveLocalOwnedShopItems,
  saveLocalProgression,
  saveLocalResearcherLook,
  saveLocalShowcase,
} from '../utils/storage';
import {
  DailyClaimError,
  parseDailyClaimErrorCode,
} from '../utils/dailyCoin';

const USERS_COLLECTION = 'users';

const VALID_AVATARS = new Set<PixelAvatarId>([
  'scientist_01',
  'scientist_02',
  'scientist_03',
  'scientist_04',
  'scientist_05',
  'scientist_06',
  'scientist_07',
  'scientist_08',
  'scientist_09',
  'quantum_entity_10',
  'chrono_walker_11',
  'void_watcher_12',
  'quantum_cyborg_13',
  'dark_alchemist_14',
  'probability_king_15',
  'horizon_warden_16',
  'pure_singularity_17',
  'cosmic_architect_18',
  'quantum_sovereign_19',
  'christmas_santa_avatar',
]);

const VALID_FRAMES = new Set<PixelFrameId>([
  'standard_steel',
  'cyan_grid',
  'emerald_lab',
  'amber_warning',
  'amethyst_orbit',
  'neon_glitch',
  'plasma_fire',
  'void_horizon',
  'golden_planck',
  'transcendent_333',
  'tachyon_pulse',
  'immortal_lattice',
  'omniscient_gold',
  'trilingual_prism',
  'event_horizon_flare',
  'eternal_starlight',
  'collector_slate',
  'tachyon_rim',
  'polyglot_arc',
  'foam_ring',
  'horizon_bezel',
  'abyssal_frame',
  'relativistic_halo',
  'breaker_edge',
  'atomic_matrix',
  'singularity_crown',
  'quantum_aureole',
  'christmas_candy_frame',
]);

const VALID_TITLES = new Set<ResearcherTitleId>([
  'lab_intern',
  'particle_analyst',
  'subatomic_specialist',
  'quark_architect_role',
  'singularity_director',
  'grand_overseer',
  'quantum_collector',
  'tachyon_sprinter',
  'polyglot_explorer',
  'foam_survivor',
  'horizon_tactician',
  'abyssal_seeker',
  'relativistic_master',
  'event_horizon_breaker',
  'atomic_encyclopedia',
  'unbroken_singularity',
  'chaos_void',
  'gratitude_gold',
  'christmas_2027_title',
]);

const VALID_TIERS = new Set<RarityTier>([
  'miss',
  'plankton',
  'too_clever',
  'schooler',
  'rare',
  'deep_cut',
  'krillion',
]);

function sanitizeCategoryStats(
  raw: unknown
): ResearcherProfile['categoryStats'] {
  if (!raw || typeof raw !== 'object') return {};
  const result: ResearcherProfile['categoryStats'] = {};
  const entries = Object.entries(raw as Record<string, unknown>).slice(0, 20);
  for (const [key, val] of entries) {
    if (!val || typeof val !== 'object') continue;
    const item = val as Record<string, unknown>;
    result[key as PromptCategory] = {
      runs: Math.max(0, Math.floor(Number(item.runs ?? 0))),
      prompts: Math.max(0, Math.floor(Number(item.prompts ?? 0))),
      totalPoints: Math.max(0, Math.floor(Number(item.totalPoints ?? 0))),
      bestExponent: Math.max(0, Number(item.bestExponent ?? 0)),
    };
  }
  return result;
}

function parseTimestampMs(raw: unknown): number {
  if (raw instanceof Timestamp) {
    return Math.max(0, Math.floor(raw.toMillis()));
  }
  if (raw && typeof raw === 'object' && 'toMillis' in raw && typeof (raw as { toMillis: unknown }).toMillis === 'function') {
    const ms = Number((raw as { toMillis: () => number }).toMillis());
    return Number.isFinite(ms) && ms > 0 ? Math.floor(ms) : 0;
  }
  if (typeof raw === 'number' && Number.isFinite(raw) && raw > 0) {
    return Math.floor(raw);
  }
  return 0;
}

function toSafeIntCoins(raw: unknown): number {
  if (typeof raw === 'number' && Number.isFinite(raw)) {
    return Math.max(0, Math.min(100000000, Math.floor(raw)));
  }
  return 0;
}

function sanitizeOwnedShopItems(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return Array.from(
    new Set(
      raw
        .map(String)
        .filter((id) => VALID_OWNED_ITEM_IDS.has(id))
    )
  ).slice(0, 10);
}

async function ensureEconomyDefaults(
  uid: string,
  docRef: ReturnType<typeof doc>,
  preloadedData?: Record<string, unknown>
): Promise<void> {
  let data = preloadedData;
  if (!data) {
    const snap = await getDoc(docRef);
    if (!snap.exists()) return;
    data = snap.data() as Record<string, unknown>;
  }
  const patch: Record<string, unknown> = {};
  const hasNumericCoins = typeof data.quantaCoins === 'number' && Number.isFinite(data.quantaCoins);
  if (!hasNumericCoins) {
    patch.quantaCoins = 0;
  }
  if (!Array.isArray(data.ownedShopItems)) {
    patch.ownedShopItems = [];
  }
  if (Object.keys(patch).length === 0) return;
  patch.updatedAt = serverTimestamp();
  await updateDoc(docRef, patch);
  console.log(`[EconomyInit] Initialized legacy defaults for ${uid}`, Object.keys(patch));
}

function hydrateProfileFromDoc(
  uid: string,
  fallbackName: string,
  data: Record<string, unknown>
): ResearcherProfile {
  const xp = Math.max(0, Math.min(100000000, Math.floor(Number(data.xp ?? 0))));
  const levelState = getLevelStateFromTotalXp(xp);
  const rawAvatar = String(data.selectedAvatar ?? 'scientist_01') as PixelAvatarId;
  const rawFrame = String(data.selectedFrame ?? 'standard_steel') as PixelFrameId;
  const rawTitle = String(data.equippedTitle ?? 'lab_intern') as ResearcherTitleId;
  const rawTier = String(data.highestTier ?? 'miss') as RarityTier;
  const rawStats = (data.stats && typeof data.stats === 'object' ? data.stats : {}) as Record<
    string,
    unknown
  >;

  return {
    uid,
    displayName: String(data.displayName ?? fallbackName).slice(0, 40) || fallbackName,
    xp,
    level: Math.max(1, Math.min(MAX_RESEARCHER_LEVEL, levelState.level)),
    selectedAvatar: VALID_AVATARS.has(rawAvatar) ? rawAvatar : 'scientist_01',
    selectedFrame: VALID_FRAMES.has(rawFrame) ? rawFrame : 'standard_steel',
    equippedTitle: VALID_TITLES.has(rawTitle) ? rawTitle : 'lab_intern',
    highestTier: VALID_TIERS.has(rawTier) ? rawTier : 'miss',
    unlockedRanks: Array.isArray(data.unlockedRanks)
      ? data.unlockedRanks.map(String).slice(0, 24)
      : [],
    unlockedAchievements: Array.isArray(data.unlockedAchievements)
      ? data.unlockedAchievements.map(String).slice(0, 20)
      : [],
    progressionStats: sanitizeProgressionStats(data.progressionStats),
    seenPromptIds: Array.isArray(data.seenPromptIds)
      ? data.seenPromptIds.map(String).slice(-500)
      : [],
    stats: {
      totalRuns: Math.max(0, Math.floor(Number(rawStats.totalRuns ?? 0))),
      bestClassicExponent: Math.max(0, Number(rawStats.bestClassicExponent ?? 0)),
      bestEndlessExponent: Math.max(0, Number(rawStats.bestEndlessExponent ?? 0)),
      totalPlanckHits: Math.max(0, Math.floor(Number(rawStats.totalPlanckHits ?? 0))),
      totalQuarkCuts: Math.max(0, Math.floor(Number(rawStats.totalQuarkCuts ?? 0))),
      totalCorrect: Math.max(0, Math.floor(Number(rawStats.totalCorrect ?? 0))),
    },
    categoryStats: sanitizeCategoryStats(data.categoryStats),
    rarestAnswers: Array.isArray(data.rarestAnswers)
      ? (data.rarestAnswers as ResearcherProfile['rarestAnswers']).slice(0, 150)
      : [],
    recentRuns: Array.isArray(data.recentRuns)
      ? (data.recentRuns as ResearcherProfile['recentRuns']).slice(0, 12)
      : [],
    ehRankStep: Math.max(0, Math.min(10000, Math.floor(Number(data.ehRankStep ?? 0)))),
    ehRp: Math.max(0, Math.min(1000000, Math.floor(Number(data.ehRp ?? 0)))),
    ehLastPlayedAtMs: Math.max(0, Math.floor(Number(data.ehLastPlayedAtMs ?? 0))),
    ehRuns: Math.max(0, Math.floor(Number(data.ehRuns ?? 0))),
    ehPeakRankStep: Math.max(0, Math.min(10000, Math.floor(Number(data.ehPeakRankStep ?? data.ehRankStep ?? 0)))),
    ehBestCorrect: Math.max(0, Math.floor(Number(data.ehBestCorrect ?? 0))),
    ehTotalAnswers: Math.max(0, Math.floor(Number(data.ehTotalAnswers ?? 0))),
    ehTotalCorrect: Math.max(0, Math.floor(Number(data.ehTotalCorrect ?? 0))),
    ehTotalDurationSec: Math.max(0, Number(data.ehTotalDurationSec ?? 0)),
    pinnedShowcase: Array.isArray(data.pinnedShowcase)
      ? data.pinnedShowcase.map(String).slice(0, 3)
      : [],
    quantaCoins: toSafeIntCoins(data.quantaCoins),
    quantaWelcomeClaimed: Boolean(data.quantaWelcomeClaimed),
    lastDailyCoinClaimAtMs: parseTimestampMs(data.lastDailyCoinClaimAt),
    ownedShopItems: sanitizeOwnedShopItems(data.ownedShopItems),
    mysteryRewardClaimed: data.mysteryRewardClaimed === true,
    themeSkin: isValidThemeSkin(data.themeSkin) ? data.themeSkin : DEFAULT_THEME_SKIN,
  };
}

function buildCreatePayload(profile: ResearcherProfile) {
  return {
    uid: profile.uid,
    displayName: (profile.displayName.trim() || 'Quantum Researcher').slice(0, 40),
    xp: Math.max(0, Math.floor(profile.xp)),
    level: Math.max(1, Math.min(MAX_RESEARCHER_LEVEL, Math.floor(profile.level))),
    selectedAvatar: profile.selectedAvatar,
    selectedFrame: profile.selectedFrame,
    equippedTitle: profile.equippedTitle,
    highestTier: profile.highestTier,
    unlockedRanks: profile.unlockedRanks.slice(0, 24),
    unlockedAchievements: (profile.unlockedAchievements ?? []).slice(0, 20),
    pinnedShowcase: (profile.pinnedShowcase ?? []).slice(0, 3),
    progressionStats: sanitizeProgressionStats(profile.progressionStats),
    seenPromptIds: profile.seenPromptIds.slice(-500),
    stats: {
      totalRuns: Math.max(0, Math.floor(profile.stats.totalRuns)),
      bestClassicExponent: Number(profile.stats.bestClassicExponent.toFixed(4)),
      bestEndlessExponent: Number(profile.stats.bestEndlessExponent.toFixed(4)),
      totalPlanckHits: Math.max(0, Math.floor(profile.stats.totalPlanckHits)),
      totalQuarkCuts: Math.max(0, Math.floor(profile.stats.totalQuarkCuts)),
      totalCorrect: Math.max(0, Math.floor(profile.stats.totalCorrect)),
    },
    categoryStats: sanitizeCategoryStats(profile.categoryStats),
    rarestAnswers: profile.rarestAnswers.slice(0, 150),
    recentRuns: profile.recentRuns.slice(0, 12),
    ehRankStep: Math.max(0, Math.floor(profile.ehRankStep ?? 0)),
    ehRp: Math.max(0, Math.floor(profile.ehRp ?? 0)),
    ehLastPlayedAtMs: Math.max(0, Math.floor(profile.ehLastPlayedAtMs ?? 0)),
    ehRuns: Math.max(0, Math.floor(profile.ehRuns ?? 0)),
    ehPeakRankStep: Math.max(0, Math.floor(profile.ehPeakRankStep ?? profile.ehRankStep ?? 0)),
    ehBestCorrect: Math.max(0, Math.floor(profile.ehBestCorrect ?? 0)),
    ehTotalAnswers: Math.max(0, Math.floor(profile.ehTotalAnswers ?? 0)),
    ehTotalCorrect: Math.max(0, Math.floor(profile.ehTotalCorrect ?? 0)),
    ehTotalDurationSec: Number((profile.ehTotalDurationSec ?? 0).toFixed(2)),
    quantaCoins: 0,
    quantaWelcomeClaimed: false,
    ownedShopItems: [],
    mysteryRewardClaimed: false,
    themeSkin: isValidThemeSkin(profile.themeSkin) ? profile.themeSkin : DEFAULT_THEME_SKIN,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
}

/**
 * Loads the authenticated user's profile from Firestore `users/{uid}`,
 * creating a completely fresh Level 1 / 0 XP profile on first sign-in.
 */
export async function loadOrCreateResearcherProfile(
  user: User
): Promise<ResearcherProfile> {
  const path = `${USERS_COLLECTION}/${user.uid}`;
  const docRef = doc(db, USERS_COLLECTION, user.uid);
  const defaultName = (user.displayName?.trim() || 'Quantum Researcher').slice(0, 40);

  let snap;
  try {
    snap = await getDoc(docRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }

  if (snap.exists()) {
    const rawData = snap.data() as Record<string, unknown>;
    void ensureEconomyDefaults(user.uid, docRef, rawData).catch((err) => {
      console.warn('[EconomyInit] Deferred default init on login:', err);
    });
    const localUserProg = loadLocalProgression(user.uid);
    const existing = hydrateProfileFromDoc(
      user.uid,
      defaultName,
      rawData
    );
    const mergedRanks = Array.from(
      new Set([
        ...existing.unlockedRanks,
        ...(localUserProg?.unlockedRanks ?? []),
      ])
    ).slice(0, 24);
    const mergedAchievements = Array.from(
      new Set([
        ...(existing.unlockedAchievements ?? []),
        ...(localUserProg?.unlockedAchievements ?? []),
      ])
    ).slice(0, 20);
    const mergedProg = mergeProgressionStats(
      existing.progressionStats,
      localUserProg?.progressionStats
    );

    const localShowcase = loadLocalShowcase(user.uid);
    const existingShowcase = existing.pinnedShowcase ?? [];
    const mergedShowcase = existingShowcase.length > 0 ? existingShowcase : localShowcase;

    const hydrated: ResearcherProfile = {
      ...existing,
      unlockedRanks: mergedRanks,
      unlockedAchievements: mergedAchievements,
      progressionStats: mergedProg,
      pinnedShowcase: mergedShowcase.slice(0, 3),
      themeSkin: isValidThemeSkin(rawData.themeSkin) ? rawData.themeSkin : loadLocalThemeSkin(),
    };

    saveLocalProgression(user.uid, {
      unlockedRanks: mergedRanks,
      unlockedAchievements: mergedAchievements,
      progressionStats: mergedProg,
    });
    saveLocalShowcase(user.uid, mergedShowcase.slice(0, 3));
    saveLocalOwnedShopItems(user.uid, hydrated.ownedShopItems ?? []);
    saveLocalMysteryRewardClaimed(user.uid, Boolean(hydrated.mysteryRewardClaimed));
    saveLocalResearcherLook(
      user.uid,
      hydrated.selectedAvatar,
      hydrated.selectedFrame,
      hydrated.equippedTitle
    );
    return hydrated;
  }

  // Clear any prior Guest / previous-session local data before creating a brand-new account
  clearGuestSessionStorage();
  clearUserLocalCache(user.uid);

  const initialProfile = createDefaultResearcherProfile(user.uid, defaultName);

  try {
    await setDoc(docRef, buildCreatePayload(initialProfile));
    saveLocalProgression(user.uid, {
      unlockedRanks: [],
      unlockedAchievements: [],
      progressionStats: sanitizeProgressionStats(initialProfile.progressionStats),
    });
    saveLocalShowcase(user.uid, []);
    return initialProfile;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function saveResearcherCustomization(
  uid: string,
  updates: {
    displayName: string;
    selectedAvatar: PixelAvatarId;
    selectedFrame: PixelFrameId;
    equippedTitle: ResearcherTitleId;
    pinnedShowcase?: string[];
  }
): Promise<void> {
  const path = `${USERS_COLLECTION}/${uid}`;
  saveLocalResearcherLook(
    uid,
    updates.selectedAvatar,
    updates.selectedFrame,
    updates.equippedTitle
  );
  if (updates.pinnedShowcase) {
    saveLocalShowcase(uid, updates.pinnedShowcase.slice(0, 3));
  }
  try {
    const payload: Record<string, unknown> = {
      displayName: (updates.displayName.trim() || 'Quantum Researcher').slice(0, 40),
      selectedAvatar: updates.selectedAvatar,
      selectedFrame: updates.selectedFrame,
      equippedTitle: updates.equippedTitle,
      updatedAt: serverTimestamp(),
    };
    if (updates.pinnedShowcase) {
      payload.pinnedShowcase = updates.pinnedShowcase.slice(0, 3);
    }
    await updateDoc(doc(db, USERS_COLLECTION, uid), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function saveResearcherShowcase(
  uid: string,
  pinnedShowcase: string[]
): Promise<void> {
  const clean = pinnedShowcase.slice(0, 3);
  saveLocalShowcase(uid, clean);
  const path = `${USERS_COLLECTION}/${uid}`;
  try {
    await updateDoc(doc(db, USERS_COLLECTION, uid), {
      pinnedShowcase: clean,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function saveResearcherThemeSkin(
  uid: string,
  themeSkin: ThemeSkinId
): Promise<void> {
  if (!isValidThemeSkin(themeSkin)) return;
  const path = `${USERS_COLLECTION}/${uid}`;
  try {
    await updateDoc(doc(db, USERS_COLLECTION, uid), {
      themeSkin,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function syncResearcherProgression(
  profile: ResearcherProfile
): Promise<void> {
  const path = `${USERS_COLLECTION}/${profile.uid}`;
  const cleanProg = sanitizeProgressionStats(profile.progressionStats);
  saveLocalProgression(profile.uid, {
    unlockedRanks: profile.unlockedRanks.slice(0, 24),
    unlockedAchievements: (profile.unlockedAchievements ?? []).slice(0, 20),
    progressionStats: cleanProg,
  });
  try {
    await updateDoc(doc(db, USERS_COLLECTION, profile.uid), {
      xp: Math.max(0, Math.floor(profile.xp)),
      level: getLevelStateFromTotalXp(profile.xp).level,
      equippedTitle: profile.equippedTitle,
      unlockedRanks: profile.unlockedRanks.slice(0, 24),
      unlockedAchievements: (profile.unlockedAchievements ?? []).slice(0, 20),
      progressionStats: cleanProg,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function syncResearcherRunProgress(
  profile: ResearcherProfile
): Promise<void> {
  const path = `${USERS_COLLECTION}/${profile.uid}`;
  const cleanProg = sanitizeProgressionStats(profile.progressionStats);
  saveLocalProgression(profile.uid, {
    unlockedRanks: profile.unlockedRanks.slice(0, 24),
    unlockedAchievements: (profile.unlockedAchievements ?? []).slice(0, 20),
    progressionStats: cleanProg,
  });
  try {
    await updateDoc(doc(db, USERS_COLLECTION, profile.uid), {
      xp: Math.max(0, Math.floor(profile.xp)),
      level: getLevelStateFromTotalXp(profile.xp).level,
      equippedTitle: profile.equippedTitle,
      highestTier: profile.highestTier,
      unlockedRanks: profile.unlockedRanks.slice(0, 24),
      unlockedAchievements: (profile.unlockedAchievements ?? []).slice(0, 20),
      pinnedShowcase: (profile.pinnedShowcase ?? []).slice(0, 3),
      progressionStats: cleanProg,
      seenPromptIds: appendSeenIdsOrdered([], profile.seenPromptIds).slice(-500),
      stats: {
        totalRuns: Math.max(0, Math.floor(profile.stats.totalRuns)),
        bestClassicExponent: Number(profile.stats.bestClassicExponent.toFixed(4)),
        bestEndlessExponent: Number(profile.stats.bestEndlessExponent.toFixed(4)),
        totalPlanckHits: Math.max(0, Math.floor(profile.stats.totalPlanckHits)),
        totalQuarkCuts: Math.max(0, Math.floor(profile.stats.totalQuarkCuts)),
        totalCorrect: Math.max(0, Math.floor(profile.stats.totalCorrect)),
      },
      categoryStats: sanitizeCategoryStats(profile.categoryStats),
      rarestAnswers: profile.rarestAnswers.slice(0, 150),
      recentRuns: profile.recentRuns.slice(0, 12),
      ehRankStep: Math.max(0, Math.floor(profile.ehRankStep ?? 0)),
      ehRp: Math.max(0, Math.floor(profile.ehRp ?? 0)),
      ehLastPlayedAtMs: Math.max(0, Math.floor(profile.ehLastPlayedAtMs ?? 0)),
      ehRuns: Math.max(0, Math.floor(profile.ehRuns ?? 0)),
      ehPeakRankStep: Math.max(0, Math.floor(profile.ehPeakRankStep ?? profile.ehRankStep ?? 0)),
      ehBestCorrect: Math.max(0, Math.floor(profile.ehBestCorrect ?? 0)),
      ehTotalAnswers: Math.max(0, Math.floor(profile.ehTotalAnswers ?? 0)),
      ehTotalCorrect: Math.max(0, Math.floor(profile.ehTotalCorrect ?? 0)),
      ehTotalDurationSec: Number((profile.ehTotalDurationSec ?? 0).toFixed(2)),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function resetCloudSeenPrompts(uid: string): Promise<void> {
  const path = `${USERS_COLLECTION}/${uid}`;
  try {
    await updateDoc(doc(db, USERS_COLLECTION, uid), {
      seenPromptIds: [],
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateCloudSeenPrompts(
  uid: string,
  seenPromptIds: string[]
): Promise<void> {
  const path = `${USERS_COLLECTION}/${uid}`;
  try {
    await updateDoc(doc(db, USERS_COLLECTION, uid), {
      seenPromptIds: seenPromptIds.slice(-500),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateCloudEventHorizonCooldown(
  uid: string,
  lastPlayedAtMs: number
): Promise<void> {
  const path = `${USERS_COLLECTION}/${uid}`;
  try {
    await updateDoc(doc(db, USERS_COLLECTION, uid), {
      ehLastPlayedAtMs: Math.max(0, Math.floor(lastPlayedAtMs)),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export interface PublicResearcherResult {
  profile: ResearcherProfile;
  isFallbackOnly: boolean;
}

function buildFallbackProfileFromEntry(entry: LeaderboardEntry): ResearcherProfile {
  const base = createDefaultResearcherProfile(entry.uid, entry.displayName);
  const safeLevel = Math.max(1, Math.min(MAX_RESEARCHER_LEVEL, Math.floor(entry.level || 1)));
  return {
    ...base,
    xp: getMinTotalXpForLevel(safeLevel),
    level: safeLevel,
    selectedAvatar: entry.avatarId,
    selectedFrame: entry.frameId,
    equippedTitle: entry.equippedTitle,
    ehRankStep: entry.ehRankStep ?? 0,
    ehRp: entry.ehRp ?? 0,
    ehRuns: entry.ehRuns ?? 0,
    ehPeakRankStep: entry.ehRankStep ?? 0,
  };
}

/**
 * Directly reads a player's public profile from Firestore `users/{uid}` (no Gemini API).
 * Gracefully fills defaults for legacy profiles or missing fields so the UI never errors.
 */
export async function fetchPublicResearcherProfile(
  entry: LeaderboardEntry
): Promise<PublicResearcherResult> {
  const cleanUid = entry.uid?.trim() ?? '';
  if (!/^[a-zA-Z0-9_-]{1,128}$/.test(cleanUid)) {
    return { profile: buildFallbackProfileFromEntry(entry), isFallbackOnly: true };
  }

  try {
    const snap = await getDoc(doc(db, USERS_COLLECTION, cleanUid));
    if (!snap.exists()) {
      return { profile: buildFallbackProfileFromEntry(entry), isFallbackOnly: true };
    }

    const rawData = snap.data() as Record<string, unknown>;
    const hydrated = hydrateProfileFromDoc(cleanUid, entry.displayName, rawData);

    // Fill any missing Event Horizon or legacy fields from LeaderboardEntry without mutating core stats
    const mergedEhStep =
      rawData.ehRankStep !== undefined ? (hydrated.ehRankStep ?? 0) : (entry.ehRankStep ?? 0);
    const mergedEhRp =
      rawData.ehRp !== undefined ? (hydrated.ehRp ?? 0) : (entry.ehRp ?? 0);
    const mergedEhRuns =
      rawData.ehRuns !== undefined ? (hydrated.ehRuns ?? 0) : (entry.ehRuns ?? 0);

    return {
      profile: {
        ...hydrated,
        ehRankStep: mergedEhStep,
        ehRp: mergedEhRp,
        ehRuns: mergedEhRuns,
        ehPeakRankStep: Math.max(hydrated.ehPeakRankStep ?? 0, mergedEhStep),
      },
      isFallbackOnly: false,
    };
  } catch (err) {
    console.warn('[SUBATOMIC Inspect Profile] Fallback to leaderboard snapshot:', err);
    return { profile: buildFallbackProfileFromEntry(entry), isFallbackOnly: true };
  }
}

export const WELCOME_QUANTA_COINS_AMOUNT = 50;

export interface ClaimWelcomeQuantaResult {
  claimed: boolean;
  alreadyClaimed: boolean;
  quantaCoins: number;
}

/**
 * Atomically claims the one-time 50 Quanta Coin welcome grant for a signed-in user.
 * Enforced both transactionally on the client and strictly by Firestore security rules.
 */
export async function claimWelcomeQuantaCoins(
  uid: string
): Promise<ClaimWelcomeQuantaResult> {
  const path = `${USERS_COLLECTION}/${uid}`;
  const docRef = doc(db, USERS_COLLECTION, uid);
  try {
    return await runTransaction(db, async (tx) => {
      const snap = await tx.get(docRef);
      if (!snap.exists()) {
        throw new Error('Researcher profile does not exist.');
      }
      const data = snap.data() as Record<string, unknown>;
      const currentCoins = toSafeIntCoins(data.quantaCoins);
      if (data.quantaWelcomeClaimed === true) {
        return {
          claimed: false,
          alreadyClaimed: true,
          quantaCoins: currentCoins,
        };
      }
      const nextCoins = currentCoins + WELCOME_QUANTA_COINS_AMOUNT;
      tx.update(docRef, {
        quantaCoins: nextCoins,
        quantaWelcomeClaimed: true,
        updatedAt: serverTimestamp(),
      });
      return {
        claimed: true,
        alreadyClaimed: false,
        quantaCoins: nextCoins,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export interface ClaimDailyQuantaResult {
  claimed: boolean;
  reason: 'claimed' | 'cooldown';
  quantaCoins: number;
  lastDailyCoinClaimAtMs: number;
  remainingMs: number;
}

/**
 * Atomically claims the daily +5 Quanta Coin reward for a signed-in user.
 * 1. Checks auth.currentUser to ensure caller is authenticated.
 * 2. Uses Firestore runTransaction to atomically check the 24h cooldown against server doc data.
 * 3. Safely syncs return state (lastDailyCoinClaimAtMs, remainingMs) with actual server result.
 */
function logRewardFirestoreError(
  scope: string,
  targetUid: string,
  path: string,
  error: unknown,
  diffKeys: string[] = [],
  details?: Record<string, unknown>
): { code: string; message: string } {
  const rawCode =
    error && typeof error === 'object' && 'code' in error && typeof (error as { code?: unknown }).code === 'string'
      ? (error as { code: string }).code
      : parseDailyClaimErrorCode(error);
  const rawMessage = error instanceof Error ? error.message : String(error);
  console.error(`[${scope} Error]`, {
    errorCode: rawCode,
    authUid: auth.currentUser?.uid ?? null,
    targetUid,
    emailVerified: auth.currentUser?.emailVerified ?? false,
    path,
    diffKeys,
    ...(details ? { details } : {}),
    errorMessage: rawMessage,
  });
  return { code: rawCode, message: rawMessage };
}

async function callShopApi<T extends Record<string, unknown>>(
  endpoint:
    | '/api/shop/claim-daily'
    | '/api/shop/claim-mystery'
    | '/api/shop/claim-christmas'
    | '/api/shop/purchase',
  uid: string,
  body?: Record<string, unknown>
): Promise<T> {
  const currentAuthUser = auth.currentUser;
  if (!currentAuthUser) {
    throw new DailyClaimError(
      'unauthenticated',
      'No authenticated Firebase user found (unauthenticated).',
      { status: 401 }
    );
  }
  if (currentAuthUser.uid !== uid) {
    throw new DailyClaimError(
      'permission-denied',
      `Authenticated UID (${currentAuthUser.uid}) does not match target profile (${uid}).`,
      { status: 403 }
    );
  }

  let idToken: string;
  try {
    idToken = await currentAuthUser.getIdToken();
  } catch (err) {
    const rawMsg = err instanceof Error ? err.message : String(err);
    throw new DailyClaimError(
      parseDailyClaimErrorCode(err) || 'auth/token-error',
      rawMsg || 'Failed to retrieve Firebase ID token.',
      { status: 401 }
    );
  }

  let response: Response;
  try {
    response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${idToken}`,
      },
      body: body ? JSON.stringify(body) : '{}',
    });
  } catch (err) {
    const rawMsg = err instanceof Error ? err.message : String(err);
    throw new DailyClaimError(
      'network-error',
      rawMsg || 'Network error while contacting shop server.',
      { status: 0 }
    );
  }

  let payload: Record<string, unknown> | null = null;
  let rawText = '';
  try {
    rawText = await response.text();
    payload = rawText ? (JSON.parse(rawText) as Record<string, unknown>) : null;
  } catch {
    payload = null;
  }

  if (!response.ok || payload?.ok === false) {
    const serverStatus =
      typeof payload?.status === 'number' ? payload.status : response.status;
    const serverCode =
      typeof payload?.code === 'string' && payload.code.trim()
        ? payload.code.trim()
        : response.status === 401
        ? 'unauthenticated'
        : response.status === 403
        ? 'permission-denied'
        : response.status === 404
        ? 'not-found'
        : `http-${response.status}`;
    const serverMessage =
      typeof payload?.message === 'string' && payload.message.trim()
        ? payload.message.trim()
        : rawText.replace(/\s+/g, ' ').trim().slice(0, 220) ||
          response.statusText ||
          `Request failed with HTTP ${response.status}`;
    throw new DailyClaimError(serverCode, serverMessage, { status: serverStatus });
  }

  if (!payload) {
    throw new DailyClaimError(
      'invalid-response',
      'Shop server returned an empty or invalid JSON response.',
      { status: response.status }
    );
  }

  return payload as T;
}

export async function claimDailyQuantaCoins(
  uid: string
): Promise<ClaimDailyQuantaResult> {
  const path = `${USERS_COLLECTION}/${uid}`;
  try {
    const data = await callShopApi<{
      ok: true;
      claimed: boolean;
      reason: 'claimed' | 'cooldown';
      quantaCoins: number;
      lastDailyCoinClaimAtMs: number;
      remainingMs: number;
    }>('/api/shop/claim-daily', uid);

    const result: ClaimDailyQuantaResult = {
      claimed: Boolean(data.claimed),
      reason: data.reason === 'cooldown' ? 'cooldown' : 'claimed',
      quantaCoins: toSafeIntCoins(data.quantaCoins),
      lastDailyCoinClaimAtMs: Math.max(0, Math.floor(Number(data.lastDailyCoinClaimAtMs ?? 0))),
      remainingMs: Math.max(0, Math.floor(Number(data.remainingMs ?? 0))),
    };

    if (result.lastDailyCoinClaimAtMs > 0) {
      saveLocalDailyCoinClaimMs(uid, result.lastDailyCoinClaimAtMs);
    }
    return result;
  } catch (error) {
    logRewardFirestoreError('DailyReward', uid, path, error, ['api:/api/shop/claim-daily']);
    if (error instanceof DailyClaimError) throw error;
    throw new DailyClaimError(
      parseDailyClaimErrorCode(error),
      error instanceof Error ? error.message : String(error)
    );
  }
}

export interface PurchaseShopItemResult {
  purchased: boolean;
  reason: 'purchased' | 'already_owned' | 'insufficient_coins';
  quantaCoins: number;
  ownedShopItems: string[];
}

/**
 * Purchases an exclusive/limited shop item atomically via server-side Admin SDK endpoint.
 */
export async function purchaseShopItem(
  uid: string,
  itemId: ShopItemId
): Promise<PurchaseShopItemResult> {
  if (!VALID_SHOP_ITEM_IDS.has(itemId)) {
    throw new DailyClaimError('invalid-item', 'Invalid shop item.', { status: 400 });
  }
  const path = `${USERS_COLLECTION}/${uid}`;
  try {
    const data = await callShopApi<{
      ok: true;
      purchased: boolean;
      reason: 'purchased' | 'already_owned' | 'insufficient_coins';
      quantaCoins: number;
      ownedShopItems: string[];
    }>('/api/shop/purchase', uid, { itemId });

    const result: PurchaseShopItemResult = {
      purchased: Boolean(data.purchased),
      reason:
        data.reason === 'already_owned'
          ? 'already_owned'
          : data.reason === 'insufficient_coins'
          ? 'insufficient_coins'
          : 'purchased',
      quantaCoins: toSafeIntCoins(data.quantaCoins),
      ownedShopItems: sanitizeOwnedShopItems(data.ownedShopItems),
    };

    if (result.purchased || result.reason === 'already_owned') {
      saveLocalOwnedShopItems(uid, result.ownedShopItems);
    }
    return result;
  } catch (error) {
    logRewardFirestoreError('ShopPurchase', uid, path, error, ['api:/api/shop/purchase'], { itemId });
    if (error instanceof DailyClaimError) throw error;
    throw new DailyClaimError(
      parseDailyClaimErrorCode(error),
      error instanceof Error ? error.message : String(error)
    );
  }
}

export interface ClaimMysteryRewardResult {
  claimed: boolean;
  alreadyClaimed: boolean;
  mysteryRewardClaimed: boolean;
}

/**
 * Claims the one-time Mystery Free Reward idempotently via server-side Admin SDK endpoint.
 */
export async function claimMysteryReward(
  uid: string
): Promise<ClaimMysteryRewardResult> {
  const path = `${USERS_COLLECTION}/${uid}`;
  try {
    const data = await callShopApi<{
      ok: true;
      claimed: boolean;
      alreadyClaimed: boolean;
      mysteryRewardClaimed: boolean;
    }>('/api/shop/claim-mystery', uid);

    const result: ClaimMysteryRewardResult = {
      claimed: Boolean(data.claimed),
      alreadyClaimed: Boolean(data.alreadyClaimed),
      mysteryRewardClaimed: Boolean(data.mysteryRewardClaimed),
    };
    if (result.mysteryRewardClaimed) {
      saveLocalMysteryRewardClaimed(uid, true);
    }
    return result;
  } catch (error) {
    logRewardFirestoreError('MysteryReward', uid, path, error, ['api:/api/shop/claim-mystery']);
    if (error instanceof DailyClaimError) throw error;
    throw new DailyClaimError(
      parseDailyClaimErrorCode(error),
      error instanceof Error ? error.message : String(error)
    );
  }
}

export interface ClaimChristmasPackResult {
  claimed: boolean;
  alreadyClaimed: boolean;
  christmasPackClaimed: boolean;
  ownedShopItems: string[];
  quantaCoins: number;
}

/**
 * Claims the free (0 QC) Christmas 2027 3-item pack idempotently via server-side Admin SDK endpoint.
 */
export async function claimChristmasPack(
  uid: string
): Promise<ClaimChristmasPackResult> {
  const path = `${USERS_COLLECTION}/${uid}`;
  try {
    const data = await callShopApi<{
      ok: true;
      claimed: boolean;
      alreadyClaimed: boolean;
      christmasPackClaimed: boolean;
      ownedShopItems: string[];
      quantaCoins: number;
    }>('/api/shop/claim-christmas', uid);

    const result: ClaimChristmasPackResult = {
      claimed: Boolean(data.claimed),
      alreadyClaimed: Boolean(data.alreadyClaimed),
      christmasPackClaimed: Boolean(data.christmasPackClaimed),
      ownedShopItems: sanitizeOwnedShopItems(data.ownedShopItems),
      quantaCoins: toSafeIntCoins(data.quantaCoins),
    };
    if (result.christmasPackClaimed) {
      saveLocalOwnedShopItems(uid, result.ownedShopItems);
    }
    return result;
  } catch (error) {
    logRewardFirestoreError('ChristmasPack', uid, path, error, ['api:/api/shop/claim-christmas']);
    if (error instanceof DailyClaimError) throw error;
    throw new DailyClaimError(
      parseDailyClaimErrorCode(error),
      error instanceof Error ? error.message : String(error)
    );
  }
}


