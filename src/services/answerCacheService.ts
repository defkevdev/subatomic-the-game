import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { Language, MetricScaleTag, RarityTier } from '../types/game';

const ANSWER_CACHE_COLLECTION = 'answer_cache';

const VALID_TIERS = new Set<Exclude<RarityTier, 'miss'>>([
  'plankton',
  'too_clever',
  'schooler',
  'rare',
  'deep_cut',
  'krillion',
]);

const VALID_UNITS = new Set<MetricScaleTag>([
  'km',
  'm',
  'cm',
  'mm',
  'µm',
  'nm',
  'subatomic',
]);

export interface FirestoreAnswerCacheDoc {
  questionId: string;
  normalizedAnswer: string;
  isCorrect: boolean;
  matchedEntity: string;
  tier: Exclude<RarityTier, 'miss'>;
  sharePct: number;
  scaleValue: number;
  scaleUnit: MetricScaleTag;
  note: string;
  noteLang: Language;
}

export function normalizeCacheAnswer(rawInput: string): string {
  return rawInput.trim().toLowerCase().replace(/\s+/g, ' ');
}

function fallbackHexHash(input: string): string {
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 ^= ch;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= ch + i;
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  const part1 = (h1 >>> 0).toString(16).padStart(8, '0');
  const part2 = (h2 >>> 0).toString(16).padStart(8, '0');
  return `${part1}${part2}`;
}

export async function buildAnswerCacheDocId(
  questionId: string,
  normalizedAnswer: string
): Promise<string> {
  const cleanQid = questionId.trim();
  const safePrefix =
    cleanQid.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 60) || 'q';
  const hashInput = `${cleanQid}::${normalizedAnswer}`;

  let hashHex = '';
  try {
    if (
      typeof crypto !== 'undefined' &&
      crypto.subtle &&
      typeof TextEncoder !== 'undefined'
    ) {
      const data = new TextEncoder().encode(hashInput);
      const digest = await crypto.subtle.digest('SHA-256', data);
      const bytes = new Uint8Array(digest);
      hashHex = Array.from(bytes.slice(0, 16))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    }
  } catch {
    // Fallback below
  }

  if (!hashHex) {
    hashHex = fallbackHexHash(hashInput);
  }

  return `${safePrefix}_${hashHex}`.slice(0, 128);
}

export async function lookupFirestoreAnswerCache(
  questionId: string,
  rawInput: string
): Promise<FirestoreAnswerCacheDoc | null> {
  const cleanQid = questionId.trim();
  const normalizedAnswer = normalizeCacheAnswer(rawInput);
  if (!cleanQid || !normalizedAnswer || cleanQid.startsWith('eh_')) {
    return null;
  }

  try {
    const cacheId = await buildAnswerCacheDocId(cleanQid, normalizedAnswer);
    const snap = await getDoc(doc(db, ANSWER_CACHE_COLLECTION, cacheId));
    if (!snap.exists()) return null;

    const data = snap.data() as Partial<FirestoreAnswerCacheDoc>;
    if (data.isCorrect !== true) return null;

    const rawTier = String(data.tier ?? '') as Exclude<RarityTier, 'miss'>;
    const tier: Exclude<RarityTier, 'miss'> = VALID_TIERS.has(rawTier)
      ? rawTier
      : 'deep_cut';

    const rawUnit = String(data.scaleUnit ?? '') as MetricScaleTag;
    const scaleUnit: MetricScaleTag = VALID_UNITS.has(rawUnit) ? rawUnit : 'm';

    const sharePct = Math.max(
      1,
      Math.min(85, Math.round(Number(data.sharePct ?? 3)) || 3)
    );
    const scaleValue = Number.isFinite(Number(data.scaleValue))
      ? Math.max(0, Math.min(1000, Number(data.scaleValue)))
      : 1;
    const noteLang: Language =
      data.noteLang === 'en' || data.noteLang === 'zh' ? data.noteLang : 'th';

    return {
      questionId: String(data.questionId || cleanQid),
      normalizedAnswer: String(data.normalizedAnswer || normalizedAnswer),
      isCorrect: true,
      matchedEntity: String(data.matchedEntity || rawInput.trim()).trim(),
      tier,
      sharePct,
      scaleValue,
      scaleUnit,
      note: typeof data.note === 'string' ? data.note.trim() : '',
      noteLang,
    };
  } catch (err) {
    console.warn('[Firestore AnswerCache] Lookup skipped:', err);
    return null;
  }
}

export async function saveFirestoreAnswerCache(params: {
  questionId: string;
  rawInput: string;
  matchedEntity: string;
  tier: Exclude<RarityTier, 'miss'>;
  sharePct: number;
  scaleValue: number;
  scaleUnit: MetricScaleTag;
  note: string;
  noteLang: Language;
}): Promise<boolean> {
  const cleanQid = params.questionId.trim().slice(0, 80);
  const normalizedAnswer = normalizeCacheAnswer(params.rawInput).slice(0, 120);
  const matchedEntity = (params.matchedEntity.trim() || params.rawInput.trim()).slice(0, 120);

  if (!cleanQid || !normalizedAnswer || !matchedEntity || cleanQid.startsWith('eh_')) {
    return false;
  }

  const tier: Exclude<RarityTier, 'miss'> = VALID_TIERS.has(params.tier)
    ? params.tier
    : 'deep_cut';
  const scaleUnit: MetricScaleTag = VALID_UNITS.has(params.scaleUnit)
    ? params.scaleUnit
    : 'm';
  const sharePct = Math.max(1, Math.min(85, Math.round(params.sharePct) || 3));
  const scaleValue = Number.isFinite(params.scaleValue)
    ? Math.max(0, Math.min(1000, Number(params.scaleValue.toFixed(4))))
    : 1;
  const note = params.note.trim().slice(0, 240);
  const noteLang: Language =
    params.noteLang === 'en' || params.noteLang === 'zh' ? params.noteLang : 'th';

  try {
    const cacheId = await buildAnswerCacheDocId(cleanQid, normalizedAnswer);
    await setDoc(doc(db, ANSWER_CACHE_COLLECTION, cacheId), {
      questionId: cleanQid,
      normalizedAnswer,
      isCorrect: true,
      matchedEntity,
      tier,
      sharePct,
      scaleValue,
      scaleUnit,
      note,
      noteLang,
      createdAt: serverTimestamp(),
    });
    return true;
  } catch (err) {
    console.warn('[Firestore AnswerCache] Save skipped:', err);
    return false;
  }
}
