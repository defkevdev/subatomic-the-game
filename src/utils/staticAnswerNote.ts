import { lookupCuratedAnswerNote } from '../data/answerNotes';
import { TIER_META } from '../data/prompts';
import { AnswerEntry, Language, TriviaPrompt } from '../types/game';
import { getPromptScale, SCALE_TAG_META } from './promptScale';

const EMOJI_REGEX = /[\p{Extended_Pictographic}\uFE0F\u200D]/gu;

/**
 * Strips any emoji / pictograph glyphs so AI NOTE strictly adheres to
 * the Dark Minimal angular aesthetic (zero emojis).
 */
export function stripEmojis(text: string): string {
  return text.replace(EMOJI_REGEX, '').replace(/\s{2,}/g, ' ').trim();
}

function pickLocalizedAlias(entry: AnswerEntry, language: Language): string | null {
  const aliases = entry.aliases ?? [];
  const labelNorm = entry.label.trim().toLowerCase();

  if (language === 'th') {
    const thai = aliases.find(
      (a) => /[\u0E00-\u0E7F]/.test(a) && a.trim().toLowerCase() !== labelNorm
    );
    if (thai) return thai.trim();
  }
  if (language === 'zh') {
    const zhAlias = aliases.find(
      (a) => /[\u4E00-\u9FFF]/.test(a) && a.trim().toLowerCase() !== labelNorm
    );
    if (zhAlias) return zhAlias.trim();
  }
  const alt = aliases.find((a) => {
    const clean = a.trim();
    const low = clean.toLowerCase();
    return (
      clean.length > 2 &&
      low !== labelNorm &&
      !labelNorm.includes(low) &&
      !/[\u0E00-\u0E7F\u4E00-\u9FFF]/.test(clean) &&
      !/^(the|a|an)\s/i.test(clean)
    );
  });
  return alt ? alt.trim() : null;
}

function extractPromptSubjectEn(promptText: string): string {
  return promptText
    .replace(/^(name|list|identify|give|mention|state)\s+(a|an|one|any)\s+/i, '')
    .replace(/^(name|list|identify|give|mention|state)\s+/i, '')
    .replace(/[.?!]+$/, '')
    .trim();
}

function extractPromptSubjectTh(promptTh: string): string {
  return promptTh
    .replace(/^(บอกชื่อ|ระบุชื่อ|จงบอกชื่อ|ชื่อของ|ชื่อ)\s*/u, '')
    .replace(/^(หรือ)\s*/u, '')
    .replace(/[.?!]+$/, '')
    .trim();
}

function extractPromptSubjectZh(promptZh: string): string {
  return promptZh
    .replace(/^(说出一个|说出一种|说出一座|说出一条|请说出|列举一个|列举|说出)\s*/u, '')
    .replace(/[。？！?!]+$/, '')
    .trim();
}

function buildContextualFallbackNote(
  prompt: TriviaPrompt,
  entry: AnswerEntry,
  language: Language
): string {
  const scaleTag = getPromptScale(prompt);
  const scaleMeta = SCALE_TAG_META[scaleTag];
  const tierMeta = TIER_META[entry.tier];
  const alias = pickLocalizedAlias(entry, language);
  const displayEntity = alias ? `${entry.label} (${alias})` : entry.label;
  const shareStr =
    entry.sharePct < 1 ? entry.sharePct.toFixed(1) : String(Math.round(entry.sharePct));

  if (language === 'th') {
    const subjectTh = extractPromptSubjectTh(prompt.promptTh || prompt.prompt);
    const rarityClause =
      entry.tier === 'krillion' || entry.tier === 'deep_cut'
        ? `จัดเป็นคำตอบระดับลึกที่มีสัดส่วนผู้สังเกตเพียง ${shareStr}%`
        : entry.tier === 'too_clever'
        ? `เป็นคำตอบยอดนิยมที่ผู้เล่นถึง ${shareStr}% มักนึกถึงคล้ายกัน`
        : `มีสัดส่วนผู้ตอบในคลังราว ${shareStr}%`;
    return `${displayEntity} เป็นหนึ่งใน${subjectTh} เชื่อมโยงกับบริบท${scaleMeta.comparisonTh} (${rarityClause})`;
  }

  if (language === 'zh') {
    const subjectZh = extractPromptSubjectZh(prompt.promptZh || prompt.prompt);
    const rarityClause =
      entry.tier === 'krillion' || entry.tier === 'deep_cut'
        ? `属于罕见冷门答案，观测共识率仅 ${shareStr}%`
        : entry.tier === 'too_clever'
        ? `属于常见“高明陷阱”选项，共有约 ${shareStr}% 的玩家想到`
        : `在观测样本中占比约 ${shareStr}%`;
    return `${displayEntity} 属于${subjectZh}范畴，对应${scaleMeta.comparisonZh}；${rarityClause}。`;
  }

  const subjectEn = extractPromptSubjectEn(prompt.prompt);
  const rarityClause =
    entry.tier === 'krillion' || entry.tier === 'deep_cut'
      ? `a deep-cut pick recalled by only ${shareStr}% of observers`
      : entry.tier === 'too_clever'
      ? `a classic observer-trap pick chosen by ${shareStr}% of players`
      : `noted at ${shareStr}% observer consensus in the ${tierMeta.labelEn} tier`;
  return `${displayEntity} belongs to ${subjectEn}, mapped to ${scaleMeta.comparisonEn.toLowerCase()} — ${rarityClause}.`;
}

/**
 * Resolves a concise 1-2 sentence trivia/contextual explanation for any Static or Cached answer
 * without invoking a live AI call on that round.
 * Priority:
 *  1. Saved/pre-annotated note on AnswerEntry (e.g. from AI cache)
 *  2. Curated trilingual trivia dictionary (CURATED_ANSWER_NOTES)
 *  3. Contextual metadata fallback (entity + alias + prompt topic + scale context + rarity)
 */
export function resolveStaticAnswerNote(
  prompt: TriviaPrompt,
  entry: AnswerEntry,
  _activeLanguage: Language
): { noteEn: string; noteTh: string; noteZh: string } {
  const noteEn = stripEmojis(
    entry.noteEn?.trim() ||
      lookupCuratedAnswerNote(prompt.id, entry.label, 'en') ||
      buildContextualFallbackNote(prompt, entry, 'en')
  );

  const noteTh = stripEmojis(
    entry.noteTh?.trim() ||
      lookupCuratedAnswerNote(prompt.id, entry.label, 'th') ||
      buildContextualFallbackNote(prompt, entry, 'th')
  );

  const noteZh = stripEmojis(
    entry.noteZh?.trim() ||
      lookupCuratedAnswerNote(prompt.id, entry.label, 'zh') ||
      buildContextualFallbackNote(prompt, entry, 'zh')
  );

  return { noteEn, noteTh, noteZh };
}
