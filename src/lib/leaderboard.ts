import { User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  db,
  handleFirestoreError,
  isVerifiedAdminUser,
  OperationType,
} from '../firebase';
import {
  GameMode,
  PixelAvatarId,
  PixelFrameId,
  PromptCategory,
  ResearcherProfile,
  ResearcherTitleId,
} from '../types/game';
import { MAX_RESEARCHER_LEVEL } from '../utils/researcherProfile';

export const LEADERBOARDS_COLLECTION = 'leaderboards';

export type LeaderboardMode = 'classic' | 'foam';

export interface LeaderboardEntry {
  id: string;
  uid: string;
  displayName: string;
  avatarId: PixelAvatarId;
  frameId: PixelFrameId;
  level: number;
  equippedTitle: ResearcherTitleId;
  mode: LeaderboardMode;
  category: PromptCategory;
  bestScore: number;
  bestScaleLabel: string;
  updatedAtMs: number;
}

export interface SubmitLeaderboardScoreParams {
  user: User | null;
  profile: Pick<
    ResearcherProfile,
    'uid' | 'displayName' | 'selectedAvatar' | 'selectedFrame' | 'level' | 'equippedTitle'
  >;
  mode: GameMode | LeaderboardMode;
  category: PromptCategory;
  totalPoints: number;
  bestScaleLabel: string;
}

export interface SubmitLeaderboardResult {
  submitted: boolean;
  reason:
    | 'submitted'
    | 'unauthenticated'
    | 'admin_excluded'
    | 'zero_score'
    | 'not_personal_best';
  bestScore?: number;
  previousBest?: number;
  mode?: LeaderboardMode;
  category?: PromptCategory;
}

export type LeaderboardQueryErrorKind =
  | 'missing_index'
  | 'quota_exceeded'
  | 'permission_denied'
  | 'unknown';

export class LeaderboardQueryError extends Error {
  readonly kind: LeaderboardQueryErrorKind;
  readonly indexUrl: string | null;

  constructor(kind: LeaderboardQueryErrorKind, message: string, indexUrl: string | null = null) {
    super(message);
    this.name = 'LeaderboardQueryError';
    this.kind = kind;
    this.indexUrl = indexUrl;
  }
}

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
]);

const VALID_TITLES = new Set<ResearcherTitleId>([
  'lab_intern',
  'particle_analyst',
  'subatomic_specialist',
  'quark_architect_role',
  'singularity_director',
  'grand_overseer',
]);

const VALID_CATEGORIES = new Set<PromptCategory>([
  'all',
  'geography',
  'nature',
  'science',
  'food',
  'movies',
  'music',
  'games',
  'history',
  'substances',
  'anime',
  'art',
  'creators',
  'psychology',
  'poker',
  'gambling',
]);

export function toLeaderboardMode(mode: GameMode | LeaderboardMode): LeaderboardMode {
  return mode === 'endless' || mode === 'foam' ? 'foam' : 'classic';
}

export function getLeaderboardDocId(
  uid: string,
  mode: LeaderboardMode,
  category: PromptCategory
): string {
  return `${uid}_${mode}_${category}`;
}

function sanitizeDisplayName(name: string): string {
  const cleaned = name.trim();
  return (cleaned || 'Quantum Researcher').slice(0, 40);
}

function sanitizeAvatarId(val: unknown): PixelAvatarId {
  const str = String(val ?? 'scientist_01') as PixelAvatarId;
  return VALID_AVATARS.has(str) ? str : 'scientist_01';
}

function sanitizeFrameId(val: unknown): PixelFrameId {
  const str = String(val ?? 'standard_steel') as PixelFrameId;
  return VALID_FRAMES.has(str) ? str : 'standard_steel';
}

function sanitizeTitleId(val: unknown): ResearcherTitleId {
  const str = String(val ?? 'lab_intern') as ResearcherTitleId;
  return VALID_TITLES.has(str) ? str : 'lab_intern';
}

function sanitizeCategory(val: unknown): PromptCategory {
  const str = String(val ?? 'all') as PromptCategory;
  return VALID_CATEGORIES.has(str) ? str : 'all';
}

function sanitizeLevel(val: unknown): number {
  const n = Math.floor(Number(val ?? 1));
  if (!Number.isFinite(n)) return 1;
  return Math.max(1, Math.min(MAX_RESEARCHER_LEVEL, n));
}

function sanitizeScaleLabel(label: string): string {
  const cleaned = label.trim();
  return (cleaned || '1 Kilometer (km)').slice(0, 80);
}

function hydrateLeaderboardEntry(id: string, data: Record<string, unknown>): LeaderboardEntry {
  const updatedRaw = data.updatedAt;
  const updatedAtMs =
    updatedRaw instanceof Timestamp ? updatedRaw.toMillis() : Date.now();

  return {
    id,
    uid: String(data.uid ?? ''),
    displayName: sanitizeDisplayName(String(data.displayName ?? 'Quantum Researcher')),
    avatarId: sanitizeAvatarId(data.avatarId),
    frameId: sanitizeFrameId(data.frameId),
    level: sanitizeLevel(data.level),
    equippedTitle: sanitizeTitleId(data.equippedTitle),
    mode: data.mode === 'foam' ? 'foam' : 'classic',
    category: sanitizeCategory(data.category),
    bestScore: Math.max(0, Math.round(Number(data.bestScore ?? 0))),
    bestScaleLabel: sanitizeScaleLabel(String(data.bestScaleLabel ?? '1 Kilometer (km)')),
    updatedAtMs,
  };
}

/**
 * Automatically submits a completed run to Firestore `leaderboards/{uid}_{mode}_{category}`
 * ONLY when:
 * 1. Player is signed in with verified Google account AND is NOT an admin account.
 * 2. Run score (`totalPoints`) > 0 and strictly beats their existing personal best in that mode + category.
 */
export async function submitLeaderboardScore(
  params: SubmitLeaderboardScoreParams
): Promise<SubmitLeaderboardResult> {
  const { user, profile, mode, category, totalPoints, bestScaleLabel } = params;

  if (!user || !user.emailVerified) {
    return { submitted: false, reason: 'unauthenticated' };
  }

  if (isVerifiedAdminUser(user)) {
    return { submitted: false, reason: 'admin_excluded' };
  }

  const score = Math.max(0, Math.min(10000000, Math.round(totalPoints)));
  if (score <= 0) {
    return { submitted: false, reason: 'zero_score' };
  }

  const lbMode = toLeaderboardMode(mode);
  const safeCategory = sanitizeCategory(category);
  const docId = getLeaderboardDocId(user.uid, lbMode, safeCategory);
  const path = `${LEADERBOARDS_COLLECTION}/${docId}`;
  const docRef = doc(db, LEADERBOARDS_COLLECTION, docId);

  let existingSnap;
  try {
    existingSnap = await getDoc(docRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }

  if (existingSnap.exists()) {
    const prevBest = Math.max(0, Math.round(Number(existingSnap.data().bestScore ?? 0)));
    if (score <= prevBest) {
      return {
        submitted: false,
        reason: 'not_personal_best',
        previousBest: prevBest,
        mode: lbMode,
        category: safeCategory,
      };
    }
  }

  const payload = {
    uid: user.uid,
    displayName: sanitizeDisplayName(profile.displayName),
    avatarId: sanitizeAvatarId(profile.selectedAvatar),
    frameId: sanitizeFrameId(profile.selectedFrame),
    level: sanitizeLevel(profile.level),
    equippedTitle: sanitizeTitleId(profile.equippedTitle),
    mode: lbMode,
    category: safeCategory,
    bestScore: score,
    bestScaleLabel: sanitizeScaleLabel(bestScaleLabel),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(docRef, payload, { merge: true });
    return {
      submitted: true,
      reason: 'submitted',
      bestScore: score,
      mode: lbMode,
      category: safeCategory,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

/**
 * Keeps existing leaderboard entries for a player synchronized whenever they
 * update their displayName, avatar, frame, equippedTitle, or level up.
 * Skips no-op writes to minimize Firestore write quota usage.
 */
export async function syncLeaderboardProfile(
  user: User | null,
  profile: Pick<
    ResearcherProfile,
    'uid' | 'displayName' | 'selectedAvatar' | 'selectedFrame' | 'level' | 'equippedTitle'
  >
): Promise<number> {
  if (!user || !user.emailVerified || isVerifiedAdminUser(user) || user.uid !== profile.uid) {
    return 0;
  }

  const nextDisplayName = sanitizeDisplayName(profile.displayName);
  const nextAvatarId = sanitizeAvatarId(profile.selectedAvatar);
  const nextFrameId = sanitizeFrameId(profile.selectedFrame);
  const nextLevel = sanitizeLevel(profile.level);
  const nextEquippedTitle = sanitizeTitleId(profile.equippedTitle);

  let snap;
  try {
    const q = query(
      collection(db, LEADERBOARDS_COLLECTION),
      where('uid', '==', user.uid),
      limit(50)
    );
    snap = await getDocs(q);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, LEADERBOARDS_COLLECTION);
  }

  if (snap.empty) return 0;

  const batch = writeBatch(db);
  let updateCount = 0;

  for (const docSnap of snap.docs) {
    const data = docSnap.data();
    const changed =
      data.displayName !== nextDisplayName ||
      data.avatarId !== nextAvatarId ||
      data.frameId !== nextFrameId ||
      data.level !== nextLevel ||
      data.equippedTitle !== nextEquippedTitle;

    if (!changed) continue;

    batch.update(docSnap.ref, {
      displayName: nextDisplayName,
      avatarId: nextAvatarId,
      frameId: nextFrameId,
      level: nextLevel,
      equippedTitle: nextEquippedTitle,
      updatedAt: serverTimestamp(),
    });
    updateCount += 1;
  }

  if (updateCount === 0) return 0;

  try {
    await batch.commit();
    return updateCount;
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, LEADERBOARDS_COLLECTION);
  }
}

/**
 * Fetches Top 50 rankings for a specific mode (`classic` | `foam`) and category (`all` or subcategory).
 * Gracefully detects missing Firestore Composite Index errors and logs the Firebase Console index creation URL.
 */
export async function fetchLeaderboardTop50(
  mode: LeaderboardMode,
  category: PromptCategory
): Promise<LeaderboardEntry[]> {
  const safeMode = toLeaderboardMode(mode);
  const safeCategory = sanitizeCategory(category);

  try {
    const q = query(
      collection(db, LEADERBOARDS_COLLECTION),
      where('mode', '==', safeMode),
      where('category', '==', safeCategory),
      orderBy('bestScore', 'desc'),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) =>
      hydrateLeaderboardEntry(d.id, d.data() as Record<string, unknown>)
    );
  } catch (error) {
    const rawMsg = error instanceof Error ? error.message : String(error);
    const code =
      typeof error === 'object' && error !== null && 'code' in error
        ? String((error as { code?: unknown }).code)
        : '';

    const isIndexMissing =
      code === 'failed-precondition' ||
      rawMsg.toLowerCase().includes('requires an index') ||
      rawMsg.includes('create_composite');

    if (isIndexMissing) {
      const urlMatch = rawMsg.match(/https:\/\/console\.firebase\.google\.com[^\s"')]+/);
      const indexUrl = urlMatch ? urlMatch[0] : null;
      console.error(
        '[SUBATOMIC Leaderboard] Firestore Composite Index required for (mode, category, bestScore DESC).',
        indexUrl ? `Create index here: ${indexUrl}` : rawMsg
      );
      throw new LeaderboardQueryError(
        'missing_index',
        'Composite index required for this leaderboard query.',
        indexUrl
      );
    }

    const isQuota =
      code === 'resource-exhausted' || rawMsg.toLowerCase().includes('quota exceeded');
    if (isQuota) {
      console.error('[SUBATOMIC Leaderboard] Firestore quota exceeded:', rawMsg);
      throw new LeaderboardQueryError('quota_exceeded', rawMsg);
    }

    try {
      handleFirestoreError(error, OperationType.LIST, LEADERBOARDS_COLLECTION);
    } catch {
      // Structured Firestore error already logged by handleFirestoreError;
      // surface a polite UI-friendly error so the leaderboard modal never crashes the app.
    }

    throw new LeaderboardQueryError(
      code === 'permission-denied' ? 'permission_denied' : 'unknown',
      rawMsg
    );
  }
}

/**
 * Fetches a single player's personal best entry for the My Rank Sticky Bar
 * when they are not currently inside the Top 50 results.
 */
export async function fetchMyLeaderboardEntry(
  uid: string,
  mode: LeaderboardMode,
  category: PromptCategory
): Promise<LeaderboardEntry | null> {
  const safeMode = toLeaderboardMode(mode);
  const safeCategory = sanitizeCategory(category);
  const docId = getLeaderboardDocId(uid, safeMode, safeCategory);
  const path = `${LEADERBOARDS_COLLECTION}/${docId}`;

  try {
    const snap = await getDoc(doc(db, LEADERBOARDS_COLLECTION, docId));
    if (!snap.exists()) return null;
    return hydrateLeaderboardEntry(snap.id, snap.data() as Record<string, unknown>);
  } catch (error) {
    try {
      handleFirestoreError(error, OperationType.GET, path);
    } catch {
      // Logged for diagnostics; return null gracefully for the sticky footer.
    }
    return null;
  }
}
