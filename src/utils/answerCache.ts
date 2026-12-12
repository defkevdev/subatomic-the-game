import { AnswerEntry, RarityTier } from '../types/game';
import { normalizeText } from './matcher';

export interface CachedVerifiedAnswer {
  promptId: string;
  originalInput: string;
  normalizedInput: string;
  compactInput: string; // no spaces (ideal for Thai phrases)
  matchedEntity: string;
  verifiedAt: string; // ISO 8601 string
  tier: Exclude<RarityTier, 'miss'>;
  sharePct: number;
  noteEn?: string;
  noteTh?: string;
  noteZh?: string;
}

const CACHE_STORAGE_KEY = 'subatomic_verified_answers_cache_v1';

/**
 * In-memory cache layer for immediate sync lookup during active game rounds.
 */
let memoryCache: Record<string, CachedVerifiedAnswer[]> | null = null;

function stripAllSpaces(str: string): string {
  return str.replace(/\s+/g, '');
}

/**
 * Safely loads cached verified rare answers from localStorage.
 */
export function getVerifiedAnswersCache(): Record<string, CachedVerifiedAnswer[]> {
  if (memoryCache !== null) {
    return memoryCache;
  }

  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const raw = window.localStorage.getItem(CACHE_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          memoryCache = parsed as Record<string, CachedVerifiedAnswer[]>;
          return memoryCache;
        }
      }
    }
  } catch (err) {
    console.warn('[SUBATOMIC Cache] Failed to load cached answers from localStorage:', err);
  }

  memoryCache = {};
  return memoryCache;
}

/**
 * Returns all verified rare answers stored for a specific prompt ID.
 */
export function getCachedAnswersForPrompt(promptId: string): CachedVerifiedAnswer[] {
  const cache = getVerifiedAnswersCache();
  return cache[promptId] || [];
}

/**
 * Immediately caches an AI-verified rare answer to localStorage and memory.
 */
export function cacheVerifiedAnswer(
  promptId: string,
  params: {
    originalInput: string;
    matchedEntity: string;
    tier?: Exclude<RarityTier, 'miss'>;
    sharePct?: number;
    noteEn?: string;
    noteTh?: string;
    noteZh?: string;
  }
): CachedVerifiedAnswer {
  const cache = getVerifiedAnswersCache();
  const existingList = cache[promptId] || [];

  const norm = normalizeText(params.originalInput);
  const compact = stripAllSpaces(norm);
  const label = params.matchedEntity.trim() || params.originalInput.trim();

  // Check if an identical normalized answer is already cached
  const existingIdx = existingList.findIndex(
    (item) => item.normalizedInput === norm || item.compactInput === compact
  );
  if (existingIdx !== -1) {
    const existing = existingList[existingIdx];
    const merged: CachedVerifiedAnswer = {
      ...existing,
      noteEn: existing.noteEn || params.noteEn?.trim() || undefined,
      noteTh: existing.noteTh || params.noteTh?.trim() || undefined,
      noteZh: existing.noteZh || params.noteZh?.trim() || undefined,
    };
    if (
      merged.noteEn !== existing.noteEn ||
      merged.noteTh !== existing.noteTh ||
      merged.noteZh !== existing.noteZh
    ) {
      const updatedList = [...existingList];
      updatedList[existingIdx] = merged;
      cache[promptId] = updatedList;
      memoryCache = cache;
      try {
        if (typeof window !== 'undefined' && window.localStorage) {
          window.localStorage.setItem(CACHE_STORAGE_KEY, JSON.stringify(cache));
        }
      } catch (err) {
        console.warn('[SUBATOMIC Cache] Failed to update cached answer notes:', err);
      }
    }
    return merged;
  }

  const newEntry: CachedVerifiedAnswer = {
    promptId,
    originalInput: params.originalInput.trim(),
    normalizedInput: norm,
    compactInput: compact,
    matchedEntity: label,
    verifiedAt: new Date().toISOString(),
    tier: params.tier || 'deep_cut',
    sharePct: params.sharePct ?? 3,
    ...(params.noteEn?.trim() ? { noteEn: params.noteEn.trim() } : {}),
    ...(params.noteTh?.trim() ? { noteTh: params.noteTh.trim() } : {}),
    ...(params.noteZh?.trim() ? { noteZh: params.noteZh.trim() } : {}),
  };

  const updatedList = [...existingList, newEntry];
  cache[promptId] = updatedList;
  memoryCache = cache;

  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(CACHE_STORAGE_KEY, JSON.stringify(cache));
    }
  } catch (err) {
    console.warn('[SUBATOMIC Cache] Failed to persist verified answer to localStorage:', err);
  }

  return newEntry;
}

/**
 * Converts a CachedVerifiedAnswer into a standard AnswerEntry usable by the game engine.
 */
export function cachedAnswerToEntry(cached: CachedVerifiedAnswer): AnswerEntry {
  const aliases = Array.from(
    new Set([
      cached.originalInput,
      cached.matchedEntity,
      cached.normalizedInput,
    ])
  ).filter(Boolean);

  return {
    label: cached.matchedEntity || cached.originalInput,
    tier: cached.tier,
    sharePct: cached.sharePct,
    aliases,
    noteEn: cached.noteEn,
    noteTh: cached.noteTh,
    noteZh: cached.noteZh,
  };
}
