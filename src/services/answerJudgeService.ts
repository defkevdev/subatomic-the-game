import { TIER_META } from '../data/prompts';
import { AnswerEntry, GameMode, Language, RarityTier, TriviaPrompt } from '../types/game';
import { cacheVerifiedAnswer, getCachedAnswersForPrompt } from '../utils/answerCache';
import { matchAnswerWithCorrection } from '../utils/matcher';
import { getPromptScale } from '../utils/promptScale';
import { resolveStaticAnswerNote, stripEmojis } from '../utils/staticAnswerNote';
import { getCachedZhPromptTranslation, saveCachedZhPromptTranslation } from '../utils/storage';
import {
  lookupFirestoreAnswerCache,
  saveFirestoreAnswerCache,
} from './answerCacheService';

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

export async function translatePromptToZh(prompt: TriviaPrompt): Promise<string | null> {
  if (prompt.promptZh?.trim()) {
    return prompt.promptZh.trim();
  }
  const cached = getCachedZhPromptTranslation(prompt.id);
  if (cached) {
    return cached;
  }

  try {
    const res = await fetch('/api/translate-prompt', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        promptId: prompt.id,
        prompt: prompt.prompt,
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

export async function verifyAnswerTwoLevels(
  prompt: TriviaPrompt,
  rawInput: string,
  _mode: GameMode = 'classic',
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

  // Level 1: In-device local matching (preset answers + local cache)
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

  // Level 1.5: Shared Firestore answer_cache lookup (avoids duplicate Gemini calls across players)
  const cloudCached = await lookupFirestoreAnswerCache(prompt.id, trimmed);
  if (cloudCached && cloudCached.isCorrect) {
    const cleanNote = stripEmojis(cloudCached.note || '');
    const noteEn = cloudCached.noteLang === 'en' ? cleanNote : '';
    const noteTh = cloudCached.noteLang === 'th' ? cleanNote : '';
    const noteZh = cloudCached.noteLang === 'zh' ? cleanNote : '';

    const matchedEntry: AnswerEntry = {
      label: cloudCached.matchedEntity || trimmed,
      tier: cloudCached.tier,
      sharePct: cloudCached.sharePct,
      aliases: Array.from(new Set([trimmed, cloudCached.matchedEntity])).filter(Boolean),
      ...(noteEn ? { noteEn } : {}),
      ...(noteTh ? { noteTh } : {}),
      ...(noteZh ? { noteZh } : {}),
    };

    cacheVerifiedAnswer(prompt.id, {
      originalInput: trimmed,
      matchedEntity: matchedEntry.label,
      tier: matchedEntry.tier,
      sharePct: matchedEntry.sharePct,
      noteEn: noteEn || undefined,
      noteTh: noteTh || undefined,
      noteZh: noteZh || undefined,
    });

    const fallbackNotes = resolveStaticAnswerNote(prompt, matchedEntry, language);
    return {
      isCorrect: true,
      matched: matchedEntry,
      autoCorrected: false,
      source: 'cached_rare',
      suggestions: [],
      aiMatchedEntity: matchedEntry.label,
      reasonEn: noteEn || cleanNote || fallbackNotes.noteEn,
      reasonTh: noteTh || cleanNote || fallbackNotes.noteTh,
      reasonZh: noteZh || cleanNote || fallbackNotes.noteZh,
    };
  }

  // Level 2: Compact Gemini API Semantic Judge (gemini-3.1-flash-lite)
  const activePromptText =
    language === 'th'
      ? prompt.promptTh || prompt.prompt
      : language === 'zh'
      ? prompt.promptZh || getCachedZhPromptTranslation(prompt.id) || prompt.prompt
      : prompt.prompt;

  try {
    const res = await fetch('/api/verify-answer', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        prompt: activePromptText,
        scaleUnit: scaleTag,
        playerAnswer: trimmed,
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

        // Persist AI-approved answer into shared Firestore answer_cache
        void saveFirestoreAnswerCache({
          questionId: prompt.id,
          rawInput: trimmed,
          matchedEntity: canonicalName,
          tier,
          sharePct,
          scaleValue: TIER_META[tier].ordersShrunk,
          scaleUnit: scaleTag,
          note: aiNote || finalTh || finalEn || finalZh,
          noteLang: language,
        });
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
