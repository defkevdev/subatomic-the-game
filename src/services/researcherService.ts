import {
  doc,
  getDoc,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { User } from 'firebase/auth';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  PixelAvatarId,
  PixelFrameId,
  PromptCategory,
  QuantumStats,
  RarityTier,
  ResearcherProfile,
  ResearcherTitleId,
} from '../types/game';
import {
  mergeProgressionStats,
  sanitizeProgressionStats,
} from '../utils/progression';
import {
  createDefaultResearcherProfile,
  getHighestUnlockedTitle,
  getLevelStateFromTotalXp,
  getMinTotalXpForLevel,
  MAX_RESEARCHER_LEVEL,
  pickHigherTier,
} from '../utils/researcherProfile';
import type { LeaderboardEntry } from '../lib/leaderboard';
import {
  SHOP_ITEM_PRICE_BY_ID,
  ShopItemId,
  VALID_SHOP_ITEM_IDS,
} from '../data/shopItems';
import {
  appendSeenIdsOrdered,
  loadLocalProgression,
  loadLocalShowcase,
  saveLocalProgression,
  saveLocalResearcherLook,
  saveLocalShowcase,
} from '../utils/storage';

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
  'quantum_aureole',
]);

const VALID_TITLES = new Set<ResearcherTitleId>([
  'lab_intern',
  'particle_analyst',
  'subatomic_specialist',
  'quark_architect_role',
  'singularity_director',
  'grand_overseer',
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
      ? data.unlockedRanks.map(String).slice(0, 14)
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
    quantaCoins: Math.max(0, Math.min(100000000, Math.floor(Number(data.quantaCoins ?? 0)))),
    quantaWelcomeClaimed: Boolean(data.quantaWelcomeClaimed),
    ownedShopItems: Array.isArray(data.ownedShopItems)
      ? Array.from(
          new Set(
            data.ownedShopItems
              .map(String)
              .filter((id) => VALID_SHOP_ITEM_IDS.has(id))
          )
        ).slice(0, 2)
      : [],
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
    unlockedRanks: profile.unlockedRanks.slice(0, 14),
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
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
}

/**
 * Loads the authenticated user's profile from Firestore `users/{uid}`,
 * creating one (seeded with local guest stats if any) on first sign-in.
 */
export async function loadOrCreateResearcherProfile(
  user: User,
  localGuestStats: QuantumStats
): Promise<ResearcherProfile> {
  const path = `${USERS_COLLECTION}/${user.uid}`;
  const docRef = doc(db, USERS_COLLECTION, user.uid);
  const defaultName = (user.displayName?.trim() || 'Quantum Researcher').slice(0, 40);
  const localGuestProg = loadLocalProgression('guest');
  const localUserProg = loadLocalProgression(user.uid);

  let snap;
  try {
    snap = await getDoc(docRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }

  if (snap.exists()) {
    const existing = hydrateProfileFromDoc(
      user.uid,
      defaultName,
      snap.data() as Record<string, unknown>
    );
    const mergedRanks = Array.from(
      new Set([
        ...existing.unlockedRanks,
        ...(localUserProg?.unlockedRanks ?? []),
      ])
    ).slice(0, 14);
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
    const guestShowcase = loadLocalShowcase('guest');
    const existingShowcase = existing.pinnedShowcase ?? [];
    const mergedShowcase = existingShowcase.length > 0
      ? existingShowcase
      : localShowcase.length > 0
      ? localShowcase
      : guestShowcase;

    const hydrated: ResearcherProfile = {
      ...existing,
      unlockedRanks: mergedRanks,
      unlockedAchievements: mergedAchievements,
      progressionStats: mergedProg,
      pinnedShowcase: mergedShowcase.slice(0, 3),
    };

    saveLocalProgression(user.uid, {
      unlockedRanks: mergedRanks,
      unlockedAchievements: mergedAchievements,
      progressionStats: mergedProg,
    });
    saveLocalShowcase(user.uid, mergedShowcase.slice(0, 3));
    return hydrated;
  }

  // Seed first-time cloud profile with any local guest progress so nothing is lost
  const base = createDefaultResearcherProfile(user.uid, defaultName);
  let seedHighestTier: RarityTier = 'miss';
  for (const run of localGuestStats.recentRuns) {
    seedHighestTier = pickHigherTier(seedHighestTier, run.overallTier);
  }
  const seedXp = Math.max(
    localGuestProg?.guestXp ?? 0,
    localGuestStats.totalRuns * 120 + localGuestStats.totalPlanckHits * 65
  );
  const seedLevelState = getLevelStateFromTotalXp(seedXp);
  const seedRanks = (localGuestProg?.unlockedRanks ?? []).slice(0, 14);
  const seedAchievements = (localGuestProg?.unlockedAchievements ?? []).slice(0, 20);
  const seedProgStats = sanitizeProgressionStats(localGuestProg?.progressionStats);
  const seedShowcase = (loadLocalShowcase(user.uid).length > 0
    ? loadLocalShowcase(user.uid)
    : loadLocalShowcase('guest')
  ).slice(0, 3);

  const initialProfile: ResearcherProfile = {
    ...base,
    xp: seedXp,
    level: seedLevelState.level,
    highestTier: seedHighestTier,
    equippedTitle: getHighestUnlockedTitle({
      highestTier: seedHighestTier,
      level: seedLevelState.level,
    }),
    unlockedRanks: seedRanks,
    unlockedAchievements: seedAchievements,
    pinnedShowcase: seedShowcase,
    progressionStats: seedProgStats,
    seenPromptIds: localGuestStats.seenPromptIds.slice(-500),
    stats: {
      totalRuns: localGuestStats.totalRuns,
      bestClassicExponent: localGuestStats.bestClassicExponent,
      bestEndlessExponent: localGuestStats.bestEndlessExponent,
      totalPlanckHits: localGuestStats.totalPlanckHits,
      totalQuarkCuts: localGuestStats.totalQuarkCuts,
      totalCorrect: 0,
    },
    recentRuns: localGuestStats.recentRuns.slice(0, 12),
  };

  try {
    await setDoc(docRef, buildCreatePayload(initialProfile));
    saveLocalProgression(user.uid, {
      unlockedRanks: seedRanks,
      unlockedAchievements: seedAchievements,
      progressionStats: seedProgStats,
    });
    saveLocalShowcase(user.uid, seedShowcase);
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
  saveLocalResearcherLook(uid, updates.selectedAvatar, updates.selectedFrame);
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

export async function syncResearcherProgression(
  profile: ResearcherProfile
): Promise<void> {
  const path = `${USERS_COLLECTION}/${profile.uid}`;
  const cleanProg = sanitizeProgressionStats(profile.progressionStats);
  saveLocalProgression(profile.uid, {
    unlockedRanks: profile.unlockedRanks.slice(0, 14),
    unlockedAchievements: (profile.unlockedAchievements ?? []).slice(0, 20),
    progressionStats: cleanProg,
  });
  try {
    await updateDoc(doc(db, USERS_COLLECTION, profile.uid), {
      xp: Math.max(0, Math.floor(profile.xp)),
      level: Math.max(1, Math.min(MAX_RESEARCHER_LEVEL, Math.floor(profile.level))),
      equippedTitle: profile.equippedTitle,
      unlockedRanks: profile.unlockedRanks.slice(0, 14),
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
    unlockedRanks: profile.unlockedRanks.slice(0, 14),
    unlockedAchievements: (profile.unlockedAchievements ?? []).slice(0, 20),
    progressionStats: cleanProg,
  });
  try {
    await updateDoc(doc(db, USERS_COLLECTION, profile.uid), {
      xp: Math.max(0, Math.floor(profile.xp)),
      level: Math.max(1, Math.min(MAX_RESEARCHER_LEVEL, Math.floor(profile.level))),
      equippedTitle: profile.equippedTitle,
      highestTier: profile.highestTier,
      unlockedRanks: profile.unlockedRanks.slice(0, 14),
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
      const currentCoins = Math.max(0, Math.floor(Number(data.quantaCoins ?? 0)));
      if (data.quantaWelcomeClaimed === true) {
        return {
          claimed: false,
          alreadyClaimed: true,
          quantaCoins: currentCoins,
        };
      }
      const nextCoins = WELCOME_QUANTA_COINS_AMOUNT;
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

export interface PurchaseShopItemResult {
  purchased: boolean;
  reason: 'purchased' | 'already_owned' | 'insufficient_coins';
  quantaCoins: number;
  ownedShopItems: string[];
}

/**
 * Atomically purchases one of the 2 exclusive shop items using Quanta Coins.
 * Verifies balance >= price and prevents duplicate purchases inside a Firestore transaction.
 */
export async function purchaseShopItem(
  uid: string,
  itemId: ShopItemId
): Promise<PurchaseShopItemResult> {
  if (!VALID_SHOP_ITEM_IDS.has(itemId)) {
    throw new Error('Invalid shop item.');
  }
  const price = SHOP_ITEM_PRICE_BY_ID[itemId];
  const path = `${USERS_COLLECTION}/${uid}`;
  const docRef = doc(db, USERS_COLLECTION, uid);
  try {
    return await runTransaction(db, async (tx) => {
      const snap = await tx.get(docRef);
      if (!snap.exists()) {
        throw new Error('Researcher profile does not exist.');
      }
      const data = snap.data() as Record<string, unknown>;
      const currentCoins = Math.max(0, Math.floor(Number(data.quantaCoins ?? 0)));
      const currentOwned = Array.isArray(data.ownedShopItems)
        ? Array.from(
            new Set(
              data.ownedShopItems
                .map(String)
                .filter((id) => VALID_SHOP_ITEM_IDS.has(id))
            )
          ).slice(0, 2)
        : [];

      if (currentOwned.includes(itemId)) {
        return {
          purchased: false,
          reason: 'already_owned' as const,
          quantaCoins: currentCoins,
          ownedShopItems: currentOwned,
        };
      }

      if (currentCoins < price) {
        return {
          purchased: false,
          reason: 'insufficient_coins' as const,
          quantaCoins: currentCoins,
          ownedShopItems: currentOwned,
        };
      }

      const nextCoins = currentCoins - price;
      const nextOwned = [...currentOwned, itemId].slice(0, 2);

      tx.update(docRef, {
        quantaCoins: nextCoins,
        ownedShopItems: nextOwned,
        updatedAt: serverTimestamp(),
      });

      return {
        purchased: true,
        reason: 'purchased' as const,
        quantaCoins: nextCoins,
        ownedShopItems: nextOwned,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

