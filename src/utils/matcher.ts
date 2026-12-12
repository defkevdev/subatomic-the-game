import { AnswerEntry, TriviaPrompt } from '../types/game';
import { cachedAnswerToEntry, getCachedAnswersForPrompt } from './answerCache';

const THAI_TONE_AND_KARAN = /[\u0E47-\u0E4E]/g;

export function normalizeText(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // strip Latin accents/diacritics (preserves Thai combining marks!)
    .replace(/[’'`"“”«»]/g, '')
    .replace(/[()[\]{}<>,;:!?~*^%$#@+=_\\/|]/g, ' ')
    .replace(/(?<=[a-z0-9])-(?=[a-z0-9])/g, ' ')
    .replace(/[^a-z0-9\u0E00-\u0E7F\u4E00-\u9FFF\u3400-\u4DBF+\-#\s]/g, ' ')
    .replace(/\b(the|a|an)\b/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function stripSpaces(str: string): string {
  return str.replace(/\s+/g, '');
}

/**
 * Strips Thai tone marks & karan + simplifies common English phonetic spellings
 * so typos like "นารุโตะ" -> "นารูโตะ" or "fentanil" -> "fentanyl" match effortlessly.
 */
function phoneticSkeleton(norm: string): string {
  return norm
    .replace(THAI_TONE_AND_KARAN, '')
    .replace(/ู/g, 'ุ')
    .replace(/ี/g, 'ิ')
    .replace(/ือ/g, 'ึ')
    .replace(/ph/g, 'f')
    .replace(/ae/g, 'e')
    .replace(/oe/g, 'e')
    .replace(/y/g, 'i')
    .replace(/ck/g, 'k')
    .replace(/qu/g, 'kw')
    .replace(/(.)\1+/g, '$1');
}

function damerauLevenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;

  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let val = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        val = Math.min(val, dp[i - 2][j - 2] + 1);
      }
      dp[i][j] = val;
    }
  }
  return dp[m][n];
}

function getCandidateStrings(entry: AnswerEntry): string[] {
  const candidates = [entry.label, ...(entry.aliases ?? [])];
  const expanded: string[] = [];
  for (const c of candidates) {
    const norm = normalizeText(c);
    if (!norm) continue;
    expanded.push(norm);
    if (/^[a-z0-9\s]+$/.test(norm) && norm.length > 4 && norm.endsWith('s') && !norm.endsWith('ss')) {
      expanded.push(norm.slice(0, -1));
    }
    // Also include space-free compact version for Thai multi-word strings
    const noSpace = stripSpaces(norm);
    if (noSpace && noSpace !== norm) {
      expanded.push(noSpace);
    }
  }
  return Array.from(new Set(expanded));
}

export interface MatchOutcome {
  matched: AnswerEntry | null;
  autoCorrected: boolean;
  suggestions: AnswerEntry[];
  isFromCache?: boolean;
}

/**
 * Level 1 Local Answer Verification:
 * Checks prompt's preset answers + aliases AND all auto-cached verified answers
 * using Normalization, compact Thai space matching, phonetic skeletons,
 * and tight Damerau-Levenshtein fuzzy auto-correction.
 */
export function matchAnswerWithCorrection(
  prompt: TriviaPrompt,
  rawInput: string
): MatchOutcome {
  const normalizedInput = normalizeText(rawInput);
  if (!normalizedInput) {
    return { matched: null, autoCorrected: false, suggestions: [] };
  }

  const inputVariants = [normalizedInput];
  if (
    /^[a-z0-9\s]+$/.test(normalizedInput) &&
    normalizedInput.length > 4 &&
    normalizedInput.endsWith('s') &&
    !normalizedInput.endsWith('ss')
  ) {
    inputVariants.push(normalizedInput.slice(0, -1));
  }
  const compactInput = stripSpaces(normalizedInput);
  if (compactInput && compactInput !== normalizedInput) {
    inputVariants.push(compactInput);
  }

  // 1. Combine preset prompt answers with any Auto-Cached verified answers
  const cachedList = getCachedAnswersForPrompt(prompt.id).map(cachedAnswerToEntry);
  const presetCount = prompt.answers.length;
  const allEntries: Array<{ entry: AnswerEntry; fromCache: boolean }> = [
    ...prompt.answers.map((e) => ({ entry: e, fromCache: false })),
    ...cachedList.map((e) => ({ entry: e, fromCache: true })),
  ];

  // 1. Exact normalized match (English or Thai)
  for (const { entry, fromCache } of allEntries) {
    const candidates = getCandidateStrings(entry);
    for (const variant of inputVariants) {
      if (candidates.includes(variant)) {
        return { matched: entry, autoCorrected: false, suggestions: [], isFromCache: fromCache };
      }
    }
  }

  // 2. Phonetic / Thai-tone-mark exact match (>= 3 chars for Thai, >= 5 for Latin; skip for CJK so characters like CO/CO2 aren't conflated)
  const hasCjk = /[\u4E00-\u9FFF\u3400-\u4DBF]/.test(normalizedInput);
  const hasThai = /[\u0E00-\u0E7F]/.test(normalizedInput);
  const minPhoneticLen = hasThai ? 3 : 5;
  if (!hasCjk && normalizedInput.length >= minPhoneticLen) {
    const inputPhonetic = phoneticSkeleton(normalizedInput);
    const compactPhonetic = phoneticSkeleton(compactInput);
    for (const { entry, fromCache } of allEntries) {
      const candidates = getCandidateStrings(entry);
      for (const candidate of candidates) {
        if (/[\u4E00-\u9FFF\u3400-\u4DBF]/.test(candidate)) continue;
        if (candidate.length >= minPhoneticLen) {
          const candPhon = phoneticSkeleton(candidate);
          if (candPhon === inputPhonetic || candPhon === compactPhonetic) {
            return { matched: entry, autoCorrected: true, suggestions: [], isFromCache: fromCache };
          }
        }
      }
    }
  }

  // 3. Tight Damerau-Levenshtein auto-correct (4-7 chars -> 1 edit, 8+ chars -> 2 edits; skip CJK to avoid false matches)
  if (!hasCjk && normalizedInput.length >= 4) {
    let bestEntry: AnswerEntry | null = null;
    let bestFromCache = false;
    let bestScore = Infinity;

    for (const { entry, fromCache } of allEntries) {
      const candidates = getCandidateStrings(entry);
      for (const candidate of candidates) {
        if (/[\u4E00-\u9FFF\u3400-\u4DBF]/.test(candidate)) continue;
        if (candidate.length < 4) continue;
        const maxAuto = candidate.length >= 8 ? 2 : 1;
        if (Math.abs(candidate.length - normalizedInput.length) > maxAuto) continue;

        const dist = damerauLevenshtein(normalizedInput, candidate);
        const phonDist = damerauLevenshtein(
          phoneticSkeleton(normalizedInput),
          phoneticSkeleton(candidate)
        );
        const effDist = Math.min(dist, phonDist + 0.25);

        if (dist <= maxAuto || (candidate.length >= 6 && phonDist <= 1)) {
          if (effDist < bestScore) {
            bestScore = effDist;
            bestEntry = entry;
            bestFromCache = fromCache;
          }
        }
      }
    }

    if (bestEntry) {
      return { matched: bestEntry, autoCorrected: true, suggestions: [], isFromCache: bestFromCache };
    }
  }

  // 4. Close spelling suggestions ("Did you mean...?")
  const suggestions = collectSuggestions(prompt, normalizedInput);
  return {
    matched: null,
    autoCorrected: false,
    suggestions,
  };
}

function collectSuggestions(prompt: TriviaPrompt, normalizedInput: string): AnswerEntry[] {
  if (normalizedInput.length < 3) return [];
  const scored: Array<{ entry: AnswerEntry; score: number }> = [];
  const inputPhon = phoneticSkeleton(normalizedInput);

  for (const entry of prompt.answers) {
    const candidates = getCandidateStrings(entry);
    let entryBest = Infinity;

    for (const candidate of candidates) {
      if (candidate.length < 3) continue;

      if (normalizedInput.length >= 4 && candidate.startsWith(normalizedInput)) {
        entryBest = Math.min(entryBest, 0.5);
        continue;
      }

      const words = candidate.split(' ');
      if (
        normalizedInput.length >= 4 &&
        words.some(
          (w) =>
            w.length >= 4 &&
            (w.startsWith(normalizedInput) || damerauLevenshtein(normalizedInput, w) <= 1)
        )
      ) {
        entryBest = Math.min(entryBest, 1.2);
        continue;
      }

      const dist = damerauLevenshtein(normalizedInput, candidate);
      const phonDist = damerauLevenshtein(inputPhon, phoneticSkeleton(candidate));
      const maxSuggest = Math.max(2, Math.floor(candidate.length * 0.42));
      const minDist = Math.min(dist, phonDist);
      if (minDist <= maxSuggest) {
        entryBest = Math.min(entryBest, minDist);
      }
    }

    if (entryBest < Infinity) {
      scored.push({ entry, score: entryBest });
    }
  }

  scored.sort((a, b) => a.score - b.score);
  return scored.slice(0, 3).map((s) => s.entry);
}

/**
 * Live spelling helper shown while typing when the player has typed >= 4 chars
 * that closely resemble a valid answer (misspelled or nearly finished),
 * without spoiling answers on short 1-3 character inputs.
 */
export function getLiveSpellingHints(
  prompt: TriviaPrompt,
  rawInput: string
): AnswerEntry[] {
  const norm = normalizeText(rawInput);
  if (norm.length < 4) return [];

  // If already an exact match, no need to nag with suggestions
  for (const entry of prompt.answers) {
    const candidates = getCandidateStrings(entry);
    if (candidates.includes(norm)) {
      return [];
    }
  }

  const inputPhon = phoneticSkeleton(norm);
  const scored: Array<{ entry: AnswerEntry; score: number }> = [];

  for (const entry of prompt.answers) {
    const candidates = getCandidateStrings(entry);
    let best = Infinity;

    for (const candidate of candidates) {
      if (candidate.length < 4) continue;
      const candPhon = phoneticSkeleton(candidate);

      if (candPhon === inputPhon) {
        best = Math.min(best, 0.2);
        continue;
      }

      const dist = damerauLevenshtein(norm, candidate);
      const phonDist = damerauLevenshtein(inputPhon, candPhon);
      const minDist = Math.min(dist, phonDist);

      if (minDist <= 2) {
        best = Math.min(best, minDist + 0.5);
        continue;
      }

      // Prefix help for longer/hard-to-spell words once >= 5 chars typed
      if (norm.length >= 5 && candidate.startsWith(norm)) {
        best = Math.min(best, 2.5);
      }
    }

    if (best < Infinity) {
      scored.push({ entry, score: best });
    }
  }

  scored.sort((a, b) => a.score - b.score);
  return scored.slice(0, 3).map((s) => s.entry);
}

export function matchAnswer(prompt: TriviaPrompt, rawInput: string): AnswerEntry | null {
  return matchAnswerWithCorrection(prompt, rawInput).matched;
}
