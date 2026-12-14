import {
  collection,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  Unsubscribe,
  updateDoc,
  where,
} from 'firebase/firestore';
import { auth, db, isVerifiedAdminUser } from '../firebase';
import { PromptCategory } from '../types/game';

export type LivePresenceStatus = 'lobby' | 'playing' | 'paused' | 'gameover' | 'offline';
export type LivePresenceMode = 'lobby' | 'classic' | 'foam' | 'event_horizon';

export interface LivePresenceInput {
  uid: string | null;
  playerName: string;
  status: LivePresenceStatus;
  mode: LivePresenceMode;
  category: PromptCategory;
  scaleLabel: string;
  scaleExponent: number;
}

export interface LivePresenceRecord {
  sessionId: string;
  uid: string | null;
  playerName: string;
  status: LivePresenceStatus;
  mode: LivePresenceMode;
  category: PromptCategory;
  scaleLabel: string;
  scaleExponent: number;
  updatedAtMs: number;
}

export const LIVE_ACTIVE_WINDOW_MS = 5 * 60 * 1000;
const LIVE_QUERY_WINDOW_MS = 10 * 60 * 1000;
const LIVE_PRESENCE_COLLECTION = 'live_presence';
const SESSION_STORAGE_KEY = 'subatomic_live_presence_session_id';
const SESSION_ID_PATTERN = /^[a-zA-Z0-9_-]{1,64}$/;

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
  'china',
  'thailand',
  'tech',
  'fashion',
  'everyday_objects',
]);

let cachedSessionId: string | null = null;
let hasWrittenCurrentSession = false;
let offlineSentForSession = false;
let lastPublishedSignature = '';
let lastWrittenUid: string | null = null;

function generateSessionId(): string {
  try {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return `lp_${crypto.randomUUID().replace(/-/g, '').slice(0, 24)}`;
    }
  } catch {
    // Fallback below
  }
  const partA = Math.random().toString(36).slice(2, 12);
  const partB = Math.random().toString(36).slice(2, 12);
  return `lp_${partA}${partB}`.slice(0, 32);
}

export function getLiveSessionId(): string {
  if (cachedSessionId && SESSION_ID_PATTERN.test(cachedSessionId)) {
    return cachedSessionId;
  }
  try {
    const stored = sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (stored && SESSION_ID_PATTERN.test(stored)) {
      cachedSessionId = stored;
      return stored;
    }
  } catch {
    // Ignore storage errors in restricted contexts
  }
  const fresh = generateSessionId();
  cachedSessionId = fresh;
  try {
    sessionStorage.setItem(SESSION_STORAGE_KEY, fresh);
  } catch {
    // Ignore storage errors
  }
  return fresh;
}

export function rotateLiveSessionId(): string {
  const fresh = generateSessionId();
  cachedSessionId = fresh;
  hasWrittenCurrentSession = false;
  offlineSentForSession = false;
  lastPublishedSignature = '';
  lastWrittenUid = null;
  try {
    sessionStorage.setItem(SESSION_STORAGE_KEY, fresh);
  } catch {
    // Ignore storage errors
  }
  return fresh;
}

export function buildGuestPresenceName(sessionId: string): string {
  const suffix = sessionId.slice(-4).toUpperCase();
  return `GUEST-${suffix}`;
}

function sanitizeCategory(cat: PromptCategory): PromptCategory {
  return VALID_CATEGORIES.has(cat) ? cat : 'all';
}

function sanitizeScaleExponent(exp: number): number {
  if (!Number.isFinite(exp)) return 0;
  const clamped = Math.max(0, Math.min(1000, exp));
  return Math.round(clamped * 100) / 100;
}

export async function publishLivePresence(input: LivePresenceInput): Promise<void> {
  const activeAuthUid = auth.currentUser?.uid ?? null;
  const effectiveUid = input.uid && activeAuthUid === input.uid ? input.uid : null;

  // Rotate session if previously bound to an authenticated UID and now signed out or switched
  if (lastWrittenUid !== null && lastWrittenUid !== effectiveUid) {
    rotateLiveSessionId();
  }

  const sessionId = getLiveSessionId();
  const safeName = (input.playerName.trim() || buildGuestPresenceName(sessionId)).slice(0, 40);
  const safeCategory = sanitizeCategory(input.category);
  const safeScaleLabel = (input.scaleLabel.trim() || '1 km').slice(0, 40);
  const safeScaleExponent = sanitizeScaleExponent(input.scaleExponent);

  const signature = [
    sessionId,
    effectiveUid ?? '',
    safeName,
    input.status,
    input.mode,
    safeCategory,
    safeScaleLabel,
    safeScaleExponent,
  ].join('|');

  if (hasWrittenCurrentSession && !offlineSentForSession && signature === lastPublishedSignature) {
    return;
  }

  lastPublishedSignature = signature;
  offlineSentForSession = false;

  try {
    await setDoc(doc(db, LIVE_PRESENCE_COLLECTION, sessionId), {
      sessionId,
      uid: effectiveUid,
      playerName: safeName,
      status: input.status,
      mode: input.mode,
      category: safeCategory,
      scaleLabel: safeScaleLabel,
      scaleExponent: safeScaleExponent,
      updatedAt: serverTimestamp(),
    });
    hasWrittenCurrentSession = true;
    lastWrittenUid = effectiveUid;
  } catch (err) {
    lastPublishedSignature = '';
    console.warn('Live presence sync skipped:', err);
  }
}

export async function markLivePresenceOffline(): Promise<void> {
  if (!hasWrittenCurrentSession || offlineSentForSession) return;
  const sessionId = getLiveSessionId();
  offlineSentForSession = true;
  lastPublishedSignature = '';
  try {
    await updateDoc(doc(db, LIVE_PRESENCE_COLLECTION, sessionId), {
      status: 'offline',
      updatedAt: serverTimestamp(),
    });
  } catch {
    // Best-effort during page unload
  }
}

export function resetLivePresenceExitState(): void {
  offlineSentForSession = false;
  lastPublishedSignature = '';
}

function toMillis(val: unknown): number {
  if (val instanceof Timestamp) return val.toMillis();
  return Date.now();
}

export function subscribeToLivePresence(
  onUpdate: (records: LivePresenceRecord[]) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  if (!isVerifiedAdminUser(auth.currentUser)) {
    onUpdate([]);
    return () => {};
  }

  const cutoff = Timestamp.fromMillis(Date.now() - LIVE_QUERY_WINDOW_MS);
  const q = query(
    collection(db, LIVE_PRESENCE_COLLECTION),
    where('updatedAt', '>=', cutoff),
    orderBy('updatedAt', 'desc'),
    limit(50)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const records: LivePresenceRecord[] = snapshot.docs.map((d) => {
        const data = d.data();
        const rawMode = String(data.mode ?? 'lobby');
        const mode: LivePresenceMode =
          rawMode === 'classic' || rawMode === 'foam' || rawMode === 'event_horizon'
            ? rawMode
            : 'lobby';
        const rawStatus = String(data.status ?? 'lobby');
        const status: LivePresenceStatus =
          rawStatus === 'playing' ||
          rawStatus === 'paused' ||
          rawStatus === 'gameover' ||
          rawStatus === 'offline'
            ? rawStatus
            : 'lobby';
        const rawCat = String(data.category ?? 'all') as PromptCategory;
        return {
          sessionId: d.id,
          uid: typeof data.uid === 'string' && data.uid.length > 0 ? data.uid : null,
          playerName: String(data.playerName ?? buildGuestPresenceName(d.id)),
          status,
          mode,
          category: sanitizeCategory(rawCat),
          scaleLabel: String(data.scaleLabel ?? '1 km'),
          scaleExponent: Number(data.scaleExponent ?? 0),
          updatedAtMs: toMillis(data.updatedAt),
        };
      });
      onUpdate(records);
    },
    (err) => {
      console.error('Live presence subscription error:', err);
      if (onError) {
        onError(err instanceof Error ? err : new Error(String(err)));
      }
    }
  );
}
