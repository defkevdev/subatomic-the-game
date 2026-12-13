import { AnswerEntry, GameMode, Language, RarityTier, TriviaPrompt } from '../types/game';
import { cacheVerifiedAnswer, getCachedAnswersForPrompt } from '../utils/answerCache';
import { matchAnswerWithCorrection } from '../utils/matcher';
import { getPromptScale, SCALE_TAG_META } from '../utils/promptScale';
import { resolveStaticAnswerNote, stripEmojis } from '../utils/staticAnswerNote';
import { getCachedZhPromptTranslation, saveCachedZhPromptTranslation } from '../utils/storage';

export type AnswerVerifySource = 'preset_alias' | 'cached_rare' | 'ai_judge' | 'rejected';

export interface JudgeOutcome {
  isCorrect: boolean;
  matched: AnswerEntry | null;
  autoCorrected: boolean;
  source: AnswerVerifySource;
  isNewCache?: boolean;
  suggestions: AnswerEntry[];
  aiMatchedEntity?: string;
  reasonEn?: string;
  reasonTh?: string;
  reasonZh?: string;
}

const VALID_TIERS = new Set<Exclude<RarityTier, 'miss'>>([
  'plankton',
  'too_clever',
  'schooler',
  'rare',
  'deep_cut',
  'krillion',
]);

/**
 * Translates an existing static English prompt to Simplified Chinese on-demand
 * with localStorage caching so the 483-question DB remains untouched.
 */
export async function translatePromptToZh(prompt: TriviaPrompt): Promise<string | null> {
  if (prompt.promptZh?.trim()) {
    return prompt.promptZh.trim();
  }
  const cached = getCachedZhPromptTranslation(prompt.id);
  if (cached) {
    return cached;
  }

  const scaleTag = getPromptScale(prompt);
  const scaleMeta = SCALE_TAG_META[scaleTag];

  try {
    const res = await fetch('/api/translate-prompt', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        promptId: prompt.id,
        prompt: prompt.prompt,
        category: prompt.category,
        scaleRange: `${scaleMeta.labelEn} (${scaleMeta.comparisonEn})`,
      }),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { promptZh?: string };
    const translated = data.promptZh?.trim() || '';
    if (translated) {
      saveCachedZhPromptTranslation(prompt.id, translated);
      return translated;
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Two-level Answer Verification Pipeline for SUBATOMIC:
 *
 * 1. Level 1 (In-device / Local):
 *    Normalizes input, strips punctuation/accents, applies phonetic & Damerau-Levenshtein
 *    fuzzy matching against prompt's preset answers + aliases AND all auto-cached rare answers.
 *    Resolves concise trivia/contextual notes locally without calling AI.
 *
 * 2. Level 2 (AI Semantic Judge - gemini-3.1-flash-lite):
 *    If Level 1 fails, sends [prompt + target scale range + playerAnswer] to Gemini via /api/verify-answer.
 *    Verifies if entity exists, satisfies prompt criteria, matches scale, and returns a concise 1-2 sentence note.
 */
export async function verifyAnswerTwoLevels(
  prompt: TriviaPrompt,
  rawInput: string,
  mode: GameMode = 'classic',
  language: Language = 'th'
): Promise<JudgeOutcome> {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return {
      isCorrect: false,
      matched: null,
      autoCorrected: false,
      source: 'rejected',
      suggestions: [],
    };
  }

  const scaleTag = getPromptScale(prompt);
  const scaleMeta = SCALE_TAG_META[scaleTag];

  // === Level 1: In-device Normalization, Fuzzy Matching & Cache Lookup ===
  const localOutcome = matchAnswerWithCorrection(prompt, trimmed);
  if (localOutcome.matched) {
    const resolvedNotes = resolveStaticAnswerNote(prompt, localOutcome.matched, language);
    return {
      isCorrect: true,
      matched: localOutcome.matched,
      autoCorrected: localOutcome.autoCorrected,
      source: localOutcome.isFromCache ? 'cached_rare' : 'preset_alias',
      suggestions: [],
      reasonEn: resolvedNotes.noteEn,
      reasonTh: resolvedNotes.noteTh,
      reasonZh: resolvedNotes.noteZh,
    };
  }

  // === Level 2: AI Semantic Judge (gemini-3.1-flash-lite) ===
  const scaleRange = `${scaleMeta.labelEn} (${scaleMeta.comparisonEn}) / ${scaleMeta.labelZh} (${scaleMeta.comparisonZh})`;

  try {
    const res = await fetch('/api/verify-answer', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        promptId: prompt.id,
        prompt: prompt.prompt,
        promptTh: prompt.promptTh,
        promptZh: prompt.promptZh || getCachedZhPromptTranslation(prompt.id) || '',
        category: prompt.category,
        scaleRange,
        playerAnswer: trimmed,
        mode,
        language,
      }),
    });

    if (!res.ok) {
      console.warn('[AI Semantic Judge] HTTP status', res.status);
      return {
        isCorrect: false,
        matched: null,
        autoCorrected: false,
        source: 'rejected',
        suggestions: localOutcome.suggestions,
        reasonEn: 'Unable to verify with AI judge.',
        reasonTh: 'ไม่สามารถเชื่อมต่อระบบตรวจคำตอบ AI ได้',
        reasonZh: '无法连接 AI 语义判定系统',
      };
    }

    const data: {
      isCorrect?: boolean;
      matchedEntity?: string;
      tier?: string;
      note?: string;
      reasonEn?: string;
      reasonTh?: string;
      reasonZh?: string;
      error?: string;
    } = await res.json();

    if (data.isCorrect) {
      const canonicalName = (data.matchedEntity || trimmed).trim();
      const isSubatomic = scaleTag === 'subatomic';
      const rawTier = String(data.tier ?? '') as Exclude<RarityTier, 'miss'>;
      const tier: Exclude<RarityTier, 'miss'> = VALID_TIERS.has(rawTier)
        ? rawTier
        : isSubatomic
        ? 'krillion'
        : 'deep_cut';
      const sharePct =
        tier === 'krillion'
          ? 1
          : tier === 'deep_cut'
          ? 3
          : tier === 'rare'
          ? 8
          : tier === 'schooler'
          ? 20
          : 45;

      const aiNote = stripEmojis(data.note || '');
      const rawEn = stripEmojis(data.reasonEn || (language === 'en' ? aiNote : ''));
      const rawTh = stripEmojis(data.reasonTh || (language === 'th' ? aiNote : ''));
      const rawZh = stripEmojis(data.reasonZh || (language === 'zh' ? aiNote : ''));

      const matchedEntry: AnswerEntry = {
        label: canonicalName,
        tier,
        sharePct,
        aliases: Array.from(new Set([trimmed, canonicalName])).filter(Boolean),
        ...(rawEn ? { noteEn: rawEn } : {}),
        ...(rawTh ? { noteTh: rawTh } : {}),
        ...(rawZh ? { noteZh: rawZh } : {}),
      };

      const fallbackNotes = resolveStaticAnswerNote(prompt, matchedEntry, language);
      const finalEn = rawEn || (language === 'en' ? fallbackNotes.noteEn : '');
      const finalTh = rawTh || (language === 'th' ? fallbackNotes.noteTh : '');
      const finalZh = rawZh || (language === 'zh' ? fallbackNotes.noteZh : '');

      // Auto-Cache verified rare answer + its AI trivia note for Classic/Foam prompts
      let isNewCache = false;
      if (!prompt.id.startsWith('eh_')) {
        const beforeCount = getCachedAnswersForPrompt(prompt.id).length;
        cacheVerifiedAnswer(prompt.id, {
          originalInput: trimmed,
          matchedEntity: canonicalName,
          tier,
          sharePct,
          noteEn: rawEn || undefined,
          noteTh: rawTh || undefined,
          noteZh: rawZh || undefined,
        });
        isNewCache = getCachedAnswersForPrompt(prompt.id).length > beforeCount;
      }

      return {
        isCorrect: true,
        matched: matchedEntry,
        autoCorrected: false,
        source: 'ai_judge',
        isNewCache,
        suggestions: [],
        aiMatchedEntity: canonicalName,
        reasonEn: finalEn || fallbackNotes.noteEn,
        reasonTh: finalTh || fallbackNotes.noteTh,
        reasonZh: finalZh || fallbackNotes.noteZh,
      };
    }

    // AI determined it is NOT correct or does not match scale/prompt
    const missNote = stripEmojis(data.note || '');
    return {
      isCorrect: false,
      matched: null,
      autoCorrected: false,
      source: 'rejected',
      suggestions: localOutcome.suggestions,
      reasonEn:
        stripEmojis(data.reasonEn || (language === 'en' ? missNote : '')) ||
        missNote ||
        'Does not match prompt conditions or scale.',
      reasonTh:
        stripEmojis(data.reasonTh || (language === 'th' ? missNote : '')) ||
        missNote ||
        'คำตอบไม่ตรงเงื่อนไขหรือผิดสเกลขนาดทางกายภาพ',
      reasonZh:
        stripEmojis(data.reasonZh || (language === 'zh' ? missNote : '')) ||
        missNote ||
        '答案不符合题目条件或物理尺度范围',
    };
  } catch (err) {
    console.warn('[AI Semantic Judge] Request failed, falling back to reject:', err);
    return {
      isCorrect: false,
      matched: null,
      autoCorrected: false,
      source: 'rejected',
      suggestions: localOutcome.suggestions,
      reasonEn: 'Verification request failed.',
      reasonTh: 'การตรวจสอบคำตอบขัดข้อง',
      reasonZh: '答案校验请求失败',
    };
  }
}
