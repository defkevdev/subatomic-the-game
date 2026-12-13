import express, { Request, Response } from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '2mb' }));

// Initialize GoogleGenAI server-side with required User-Agent header
const apiKey = process.env.GEMINI_API_KEY || '';
const ai = apiKey
  ? new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    })
  : null;

const VALID_EH_CATEGORIES = new Set([
  'geography',
  'nature',
  'science',
  'food',
  'movies',
  'music',
  'games',
  'history',
  'anime',
  'art',
  'creators',
  'psychology',
  'china',
  'thailand',
  'tech',
  'fashion',
]);

const VALID_EH_SCALES = new Set([
  'km',
  'm',
  'cm',
  'mm',
  'µm',
  'nm',
  'subatomic',
]);

const VALID_EH_TIERS = new Set([
  'plankton',
  'too_clever',
  'schooler',
  'rare',
  'deep_cut',
  'krillion',
]);

function normalizeTopicKey(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

function stripParentheticalExamples(text: string): string {
  return text
    .replace(/\s*[\(（]\s*(?:e\.?\s*g\.?|for example|such as|like\b|including\b|เช่น|อาทิ|ตัวอย่าง(?:เช่น)?|例如|比如|譬如|如(?!果|非|何|今|若))[^\)）]*[\)）]/gi, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function pickRandomItems<T>(items: T[], count: number): T[] {
  if (count <= 0 || items.length === 0) return [];
  const copy = [...items];
  const limit = Math.min(count, copy.length);
  for (let i = 0; i < limit; i++) {
    const j = i + Math.floor(Math.random() * (copy.length - i));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, limit);
}

function parseJsonArraySafely(rawText: string): unknown[] {
  const trimmed = rawText.trim();
  try {
    const direct = JSON.parse(trimmed);
    return Array.isArray(direct) ? direct : [];
  } catch {
    // Recover complete JSON objects if response hits maxOutputTokens mid-array
    const startIdx = trimmed.indexOf('[');
    if (startIdx === -1) throw new Error('Invalid JSON array from AI');

    let inString = false;
    let escaped = false;
    let depth = 0;
    let lastCompleteObjEnd = -1;

    for (let i = startIdx + 1; i < trimmed.length; i++) {
      const ch = trimmed[i];
      if (escaped) {
        escaped = false;
        continue;
      }
      if (ch === '\\' && inString) {
        escaped = true;
        continue;
      }
      if (ch === '"') {
        inString = !inString;
        continue;
      }
      if (inString) continue;

      if (ch === '{') {
        depth++;
      } else if (ch === '}') {
        depth--;
        if (depth === 0) {
          lastCompleteObjEnd = i;
        }
      }
    }

    if (lastCompleteObjEnd === -1) {
      throw new Error('Truncated AI response before any complete question object');
    }

    const repaired = `${trimmed.slice(startIdx, lastCompleteObjEnd + 1)}]`;
    const parsed = JSON.parse(repaired);
    return Array.isArray(parsed) ? parsed : [];
  }
}

const FLASH_LITE_MODELS = ['gemini-flash-lite-latest', 'gemini-3.1-flash-lite'] as const;
const VERIFY_ANSWER_MODELS = ['gemini-3.1-flash-lite', 'gemini-flash-lite-latest'] as const;
const promptZhTranslationCache = new Map<string, string>();
const EMOJI_STRIP_REGEX = /[\p{Extended_Pictographic}\uFE0F\u200D]/gu;

function stripServerEmojis(text: string): string {
  return text.replace(EMOJI_STRIP_REGEX, '').replace(/\s{2,}/g, ' ').trim();
}

function parseVerifyJsonSafely(rawText: string): {
  isCorrect?: boolean;
  matchedEntity?: string;
  tier?: string;
  note?: string;
} {
  const trimmed = rawText.trim();
  try {
    return JSON.parse(trimmed);
  } catch {
    const isCorrectMatch = trimmed.match(/"isCorrect"\s*:\s*(true|false)/i);
    const entityMatch = trimmed.match(/"matchedEntity"\s*:\s*"([^"]*)"/);
    const tierMatch = trimmed.match(/"tier"\s*:\s*"([^"]*)"/);
    const noteMatch = trimmed.match(/"note"\s*:\s*"([^"]*)/);
    if (!isCorrectMatch) {
      throw new Error('Malformed JSON from AI verify-answer');
    }
    let recoveredNote = noteMatch ? noteMatch[1].replace(/\\"/g, '"').trim() : '';
    if (recoveredNote && !/[.!?。]$/.test(recoveredNote)) {
      const lastSpace = recoveredNote.lastIndexOf(' ');
      if (lastSpace > 20) {
        recoveredNote = `${recoveredNote.slice(0, lastSpace).trim()}.`;
      }
    }
    return {
      isCorrect: isCorrectMatch[1].toLowerCase() === 'true',
      matchedEntity: entityMatch ? entityMatch[1] : '',
      tier: tierMatch ? tierMatch[1] : undefined,
      note: recoveredNote,
    };
  }
}

/**
 * Live AI Question Generator for EVENT HORIZON (Special Ranked Mode):
 * Generates 20 fresh, non-overlapping trivia questions covering all physical scales
 * from 1 km down to 0.1 nm / subatomic using Flash-Lite models only.
 */
app.post('/api/event-horizon/generate', async (req: Request, res: Response) => {
  const { existingTopics = [], playerHistory = [], language = 'th' } = req.body ?? {};
  const isZh = language === 'zh';

  if (!ai || !apiKey) {
    res.status(503).json({
      error: 'Live AI Generator unavailable (GEMINI_API_KEY missing)',
      prompts: [],
    });
    return;
  }

  const safeExisting = Array.isArray(existingTopics)
    ? existingTopics.map((s) => String(s).trim()).filter(Boolean).slice(0, 600)
    : [];
  const safeHistory = Array.isArray(playerHistory)
    ? playerHistory.map((s) => String(s).trim()).filter(Boolean).slice(-200)
    : [];

  // Full JS-side deduplication (0 AI tokens)
  const exclusionSet = new Set(
    [...safeExisting, ...safeHistory].map((t) => normalizeTopicKey(t))
  );

  // Compact AI Exclusion List: max 40 recent/sampled items as a comma-separated string
  const recentHistory = safeHistory.slice(-40);
  const remainingSlots = Math.max(0, 40 - recentHistory.length);
  const sampledExisting = pickRandomItems(safeExisting, remainingSlots);
  const compactExclusionList = [...recentHistory, ...sampledExisting]
    .slice(0, 40)
    .map((item) => item.replace(/[\r\n,]+/g, ' ').replace(/\s+/g, ' ').trim())
    .filter(Boolean)
    .join(', ');

  const systemInstruction = isZh
    ? `You generate 20 fresh, non-overlapping trivia questions for SUBATOMIC "EVENT HORIZON" mode in Simplified Chinese (简体中文) as a JSON array.
Rules:
- Never duplicate or paraphrase anything in the Exclusion List.
- Cover all 7 physical scales (~2-3 each): "km" (1km+ cosmic/geographical), "m" (1-100m structures/vehicles/life), "cm" (1-99cm objects/organs/dishes), "mm" (1-9mm insects/seeds/micro-parts), "µm" (1-999µm cells/microbes/fibers), "nm" (0.1-999nm molecules/viruses/proteins), "subatomic" (<0.1nm particles/forces/constants).
- Categories: geography, nature, science, food, movies, music, games, history, anime, art, creators, psychology, china, thailand, tech, fashion (include 1-2 china, 1-2 thailand, 1-2 tech, and 1-2 fashion questions covering capitals, houses, garments, jewelry, weaves, or textile fibers matching the target scale).
- Keep prompts concise: prompt (English <= 12 words for deduplication) and promptZh (natural, crisp Simplified Chinese <= 18 chars).
- STRICT NEGATIVE CONSTRAINT (NO FAME/SIZE/IMPORTANCE BIAS): NEVER use adjectives restricting answers to famous, important, popular, or large things (STRICT BAN on: "major", "important", "famous", "popular", "well-known", "key", "main", "prominent", "notable", "iconic", "large", "legendary", "重要", "著名", "知名", "主要", "大型", "经典", "代表性", "标志性"). Every question MUST be an open-ended neutral category or component prompt allowing both common macro answers and obscure rare answers for scale multipliers.
- STRICT NEGATIVE CONSTRAINT (NO EXAMPLES): NEVER include examples, hints, or parenthetical examples/clarifications in prompt or promptZh (NO "(e.g. ...)", "(eg. ...)", "(for example ...)", "(such as ...)", "(like ...)", "(例如...)", "(如...)", "(比如...)", "（例如...）", "（如...）", "（比如...）"). Every question must stand alone with zero hints or sample answers.
- Provide 2 sample answers per question (1 common, 1 rare) with label in Simplified Chinese, optional aliases array with English/common synonym, tier ("plankton"|"too_clever"|"schooler"|"rare"|"deep_cut"|"krillion"), and sharePct (1-70).`
    : `You generate 20 fresh, non-overlapping trivia questions for SUBATOMIC "EVENT HORIZON" mode as a JSON array.
Rules:
- Never duplicate or paraphrase anything in the Exclusion List.
- Cover all 7 physical scales (~2-3 each): "km" (1km+ cosmic/geographical), "m" (1-100m structures/vehicles/life), "cm" (1-99cm objects/organs/dishes), "mm" (1-9mm insects/seeds/micro-parts), "µm" (1-999µm cells/microbes/fibers), "nm" (0.1-999nm molecules/viruses/proteins), "subatomic" (<0.1nm particles/forces/constants).
- Categories: geography, nature, science, food, movies, music, games, history, anime, art, creators, psychology, china, thailand, tech, fashion (include 1-2 china, 1-2 thailand, 1-2 tech, and 1-2 fashion questions covering capitals, houses, garments, jewelry, weaves, or textile fibers matching the target scale).
- Keep prompts concise (English <= 12 words, natural Thai promptTh <= 15 words) to fit token limits.
- STRICT NEGATIVE CONSTRAINT (NO FAME/SIZE/IMPORTANCE BIAS): NEVER use adjectives restricting answers to famous, important, popular, or large things (STRICT BAN on: "major", "important", "famous", "popular", "well-known", "key", "main", "prominent", "notable", "iconic", "large", "legendary", "สำคัญ", "สายสำคัญ", "ขนาดใหญ่", "ชื่อดัง", "ยอดนิยม", "หลัก", "ที่รู้จักกันดี", "โดดเด่น", "ยิ่งใหญ่", "重要", "著名", "知名", "主要", "大型"). Every question MUST be an open-ended neutral category or component prompt allowing both common macro answers and obscure rare answers for scale multipliers.
- STRICT NEGATIVE CONSTRAINT (NO EXAMPLES): NEVER include examples, hints, or parenthetical examples/clarifications in prompt or promptTh (NO "(e.g. ...)", "(eg. ...)", "(for example ...)", "(such as ...)", "(like ...)", "(เช่น ...)", "(อาทิ ...)", "(ตัวอย่างเช่น ...)", "(例如...)", "(如...)"). Every question must stand alone with zero hints or sample answers.
- Provide 2 sample answers per question (1 common, 1 rare) with label, tier ("plankton"|"too_clever"|"schooler"|"rare"|"deep_cut"|"krillion"), and sharePct (1-70).`;

  const userContent = `Generate 20 fresh Event Horizon questions${isZh ? ' (Simplified Chinese mode)' : ''}.
Exclude: ${compactExclusionList || 'None'}`;

  const modelsToTry = [...FLASH_LITE_MODELS];

  for (const model of modelsToTry) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: userContent,
        config: {
          systemInstruction,
          maxOutputTokens: isZh ? 1850 : 1500,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                category: {
                  type: Type.STRING,
                  description:
                    'geography, nature, science, food, movies, music, games, history, anime, art, creators, psychology, china, thailand, tech, or fashion',
                },
                scaleTag: {
                  type: Type.STRING,
                  description: 'km, m, cm, mm, µm, nm, or subatomic',
                },
                prompt: {
                  type: Type.STRING,
                  description: 'Concise open-ended neutral English trivia prompt (<= 12 words). NO examples/hints, NO fame/size words (major/famous/important/large).',
                },
                ...(isZh
                  ? {
                      promptZh: {
                        type: Type.STRING,
                        description: 'Natural, neutral Simplified Chinese prompt (<= 20 Chinese chars). NO examples/hints, NO fame/size words (重要/著名/知名/主要/大型).',
                      },
                    }
                  : {
                      promptTh: {
                        type: Type.STRING,
                        description: 'Concise neutral Thai translation (<= 15 words). NO examples/hints, NO fame/size words (สำคัญ/ชื่อดัง/ขนาดใหญ่/ยอดนิยม).',
                      },
                    }),
                answers: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      label: { type: Type.STRING },
                      tier: {
                        type: Type.STRING,
                        description: 'plankton, too_clever, schooler, rare, deep_cut, or krillion',
                      },
                      sharePct: { type: Type.INTEGER },
                      ...(isZh
                        ? {
                            aliases: {
                              type: Type.ARRAY,
                              items: { type: Type.STRING },
                            },
                          }
                        : {}),
                    },
                    required: ['label', 'tier', 'sharePct'],
                  },
                },
              },
              required: isZh
                ? ['category', 'scaleTag', 'prompt', 'promptZh', 'answers']
                : ['category', 'scaleTag', 'prompt', 'promptTh', 'answers'],
            },
          },
        },
      });

      const rawText = (response.text ?? '[]').trim();
      const parsed = parseJsonArraySafely(rawText);
      if (!Array.isArray(parsed) || parsed.length === 0) {
        throw new Error('AI returned empty question list');
      }

      const nowStamp = Date.now();
      const sanitized: Array<{
        id: string;
        category: string;
        scaleTag: string;
        prompt: string;
        promptTh: string;
        promptZh?: string;
        answers: Array<{
          label: string;
          tier: string;
          sharePct: number;
          aliases: string[];
        }>;
      }> = [];
      const localSeen = new Set<string>();

      for (let i = 0; i < parsed.length; i++) {
        const rawItem = parsed[i];
        if (!rawItem || typeof rawItem !== 'object') continue;
        const item = rawItem as Record<string, unknown>;
        const promptEn = stripParentheticalExamples(String(item.prompt ?? ''));
        const promptZh = item.promptZh ? stripParentheticalExamples(String(item.promptZh)) : '';
        const promptTh = stripParentheticalExamples(String(item.promptTh ?? '')) || promptZh || promptEn;
        if (!promptEn || promptEn.length < 8) continue;

        const normKey = normalizeTopicKey(promptEn);
        if (exclusionSet.has(normKey) || localSeen.has(normKey)) {
          continue;
        }
        localSeen.add(normKey);

        const rawCat = String(item.category ?? 'science').toLowerCase().trim();
        const category = VALID_EH_CATEGORIES.has(rawCat) ? rawCat : 'science';

        const rawScale = String(item.scaleTag ?? 'm').trim();
        const scaleTag = VALID_EH_SCALES.has(rawScale) ? rawScale : 'm';

        const rawAnswers = Array.isArray(item.answers) ? item.answers : [];
        const cleanAnswers = rawAnswers
          .filter((a: unknown) => a && typeof a === 'object')
          .map((a: Record<string, unknown>) => {
            const label = String(a.label ?? '').trim();
            const rawTier = String(a.tier ?? 'schooler').trim();
            const tier = VALID_EH_TIERS.has(rawTier) ? rawTier : 'schooler';
            const sharePct = Math.max(1, Math.min(85, Math.round(Number(a.sharePct ?? 20)) || 20));
            const aliases = Array.isArray(a.aliases)
              ? a.aliases.map((al) => String(al).trim()).filter(Boolean).slice(0, 12)
              : [];
            return { label, tier, sharePct, aliases };
          })
          .filter((a: { label: string }) => a.label.length > 0)
          .slice(0, 8);

        if (cleanAnswers.length === 0) continue;

        sanitized.push({
          id: `eh_${nowStamp}_${sanitized.length}`,
          category,
          scaleTag,
          prompt: promptEn,
          promptTh,
          ...(promptZh ? { promptZh } : {}),
          answers: cleanAnswers,
        });
      }

      if (sanitized.length === 0) {
        throw new Error('No valid non-overlapping questions generated');
      }

      // Order in scale progression waves (km -> m -> cm -> mm -> µm -> nm -> subatomic)
      const scaleOrder: Record<string, number> = {
        km: 0,
        m: 1,
        cm: 2,
        mm: 3,
        'µm': 4,
        nm: 5,
        subatomic: 6,
      };
      const sorted = sanitized.slice(0, 20).sort((a, b) => {
        return (scaleOrder[a.scaleTag] ?? 1) - (scaleOrder[b.scaleTag] ?? 1);
      });

      res.status(200).json({
        prompts: sorted,
        modelUsed: model,
      });
      return;
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : String(err);
      console.warn(`[Event Horizon AI Generator] Model ${model} failed:`, errorMsg);
      if (model === modelsToTry[modelsToTry.length - 1]) {
        res.status(502).json({
          error: errorMsg || 'Failed to synthesize Event Horizon questions',
          prompts: [],
        });
        return;
      }
    }
  }
});

/**
 * On-demand Simplified Chinese translator for existing 483 static trivia prompts.
 * Caches translations in server memory so repeated views require zero extra AI tokens.
 */
app.post('/api/translate-prompt', async (req: Request, res: Response) => {
  const { promptId, prompt, category, scaleRange } = req.body ?? {};
  const cleanId = typeof promptId === 'string' ? promptId.trim() : '';
  const cleanPrompt = typeof prompt === 'string' ? prompt.trim() : '';

  if (!cleanPrompt) {
    res.status(400).json({ error: 'Missing prompt text', promptZh: '' });
    return;
  }

  const cacheKey = cleanId || cleanPrompt;
  const cached = promptZhTranslationCache.get(cacheKey);
  if (cached) {
    res.status(200).json({ promptZh: cached, cached: true });
    return;
  }

  if (!ai || !apiKey) {
    res.status(200).json({ promptZh: '', unavailable: true });
    return;
  }

  for (const model of FLASH_LITE_MODELS) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: `Category: ${category || 'general'}\nScale: ${scaleRange || 'any'}\nPrompt: ${cleanPrompt}`,
        config: {
          systemInstruction:
            'Translate this quantum trivia prompt into crisp, natural, neutral Simplified Chinese (简体中文) suitable for a Dark Sci-Fi trivia UI. Keep proper nouns recognizable and preserve any constraints (letter count, region). STRICT NEGATIVE CONSTRAINT: NEVER add or include examples, hints, or parenthetical examples such as (例如...), (比如...), (如...), or (e.g. ...), and never insert fame/importance/size bias words like 重要, 著名, 知名, 主要, 大型. Return JSON with promptZh only.',
          maxOutputTokens: 90,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              promptZh: {
                type: Type.STRING,
                description: 'Natural Simplified Chinese translation of the prompt with no examples or hints.',
              },
            },
            required: ['promptZh'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      const promptZh = typeof parsed.promptZh === 'string' ? stripParentheticalExamples(parsed.promptZh) : '';
      if (promptZh) {
        promptZhTranslationCache.set(cacheKey, promptZh);
        res.status(200).json({ promptZh });
        return;
      }
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : String(err);
      console.warn(`[Prompt ZH Translator] Model ${model} failed:`, errorMsg);
    }
  }

  res.status(200).json({ promptZh: '' });
});

/**
 * Level 2 AI Semantic Judge (Deep Semantic Verification):
 * Evaluates whether a player's answer exists, meets prompt conditions,
 * and matches the physical scale magnitude, returning rarity tier + a concise 1-2 sentence trivia note.
 */
app.post('/api/verify-answer', async (req: Request, res: Response) => {
  const { prompt, promptTh, promptZh, category, scaleRange, playerAnswer, mode, language = 'th' } = req.body ?? {};

  if (!playerAnswer || typeof playerAnswer !== 'string' || !playerAnswer.trim()) {
    res.status(400).json({
      isCorrect: false,
      matchedEntity: '',
      tier: 'miss',
      note: '',
      reasonEn: 'Empty answer submitted.',
      reasonTh: 'ไม่ได้พิมพ์คำตอบ',
      reasonZh: '未输入任何答案',
      error: 'Missing player answer',
    });
    return;
  }

  if (!ai || !apiKey) {
    console.warn('[AI Semantic Judge] GEMINI_API_KEY is not configured on server.');
    res.status(200).json({
      isCorrect: false,
      matchedEntity: '',
      tier: 'miss',
      note: '',
      reasonEn: 'AI Semantic Judge unavailable (GEMINI_API_KEY missing).',
      reasonTh: 'ระบบ AI ตรวจคำตอบไม่พร้อมใช้งานชั่วคราว',
      reasonZh: 'AI 语义判定系统暂不可用',
      error: 'AI Semantic Judge unavailable (GEMINI_API_KEY missing)',
    });
    return;
  }

  const promptText = (prompt || '').trim();
  const promptThaiText = (promptTh || '').trim();
  const promptZhText = (promptZh || '').trim();
  const scaleText = (scaleRange || 'Unknown scale').trim();
  const answerText = playerAnswer.trim();
  const isEventHorizon = mode === 'event_horizon';
  const activeLang: 'th' | 'en' | 'zh' =
    language === 'zh' ? 'zh' : language === 'en' ? 'en' : 'th';
  const noteLangLabel =
    activeLang === 'th'
      ? 'Thai (ภาษาไทย)'
      : activeLang === 'zh'
      ? 'Simplified Chinese (简体中文)'
      : 'English';

  const systemInstruction = `Deep Semantic Judge for SUBATOMIC${isEventHorizon ? ' (EVENT HORIZON)' : ''}.
Accept Thai, English, Simplified/Traditional Chinese, Latin/IUPAC, and valid synonyms.
Accept only if ALL 3 hold:
1. EXISTENCE: Real entity (unless prompt asks about fiction/media).
2. CONDITIONS: Satisfies all prompt rules.
3. SCALE: Matches target physical scale (unless abstract/conceptual).
Accept obscure scientific/cultural gems (rare/deep_cut/krillion). Reject wrong scale, wrong category, or gibberish.
Tiers: plankton (obvious), too_clever (common trap), schooler (general), rare (uncommon), deep_cut (obscure), krillion (ultra-rare), miss (wrong).
Output field "note" in ${noteLangLabel} (1-2 crisp, informative sentences, <= 140 chars for EN/TH or <= 60 chars for ZH):
- If isCorrect=true: Explain what matchedEntity is and share 1 concrete, interesting fact linking it to the prompt and scale. NEVER echo status phrases like "ตรงตามเงื่อนไข", "ผ่านการตรวจสอบ", "correct", "verified", "matches criteria", "符合条件".
- If isCorrect=false: Briefly state specifically why the answer misses the prompt condition or physical scale.
- STRICT: NO emojis anywhere.${activeLang === 'zh' ? ' Format matchedEntity naturally in Simplified Chinese.' : ''}`;

  const catText = typeof category === 'string' && category.trim() ? `Category: ${category.trim()} | ` : '';
  const contents = `Prompt: ${promptText}${promptThaiText ? ` | TH: ${promptThaiText}` : ''}${promptZhText ? ` | ZH: ${promptZhText}` : ''}
${catText}Scale: ${scaleText}
Answer: ${answerText}`;

  const modelsToTry = [...VERIFY_ANSWER_MODELS];

  for (const model of modelsToTry) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents,
        config: {
          systemInstruction,
          maxOutputTokens: 150,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              isCorrect: {
                type: Type.BOOLEAN,
              },
              matchedEntity: {
                type: Type.STRING,
                description: 'Canonical entity name, or empty string if wrong.',
              },
              tier: {
                type: Type.STRING,
                description: 'plankton, too_clever, schooler, rare, deep_cut, krillion, or miss.',
              },
              note: {
                type: Type.STRING,
                description: `Concise 1-2 sentence trivia/context note in ${noteLangLabel} with no emojis and no status repetition.`,
              },
            },
            required: ['isCorrect', 'matchedEntity', 'tier', 'note'],
          },
        },
      });

      const responseText = response.text?.trim() || '{}';
      const parsed = parseVerifyJsonSafely(responseText);
      const isCorrect = Boolean(parsed.isCorrect);
      const rawTier = String(parsed.tier ?? (isCorrect ? 'deep_cut' : 'miss')).trim();
      const tier = isCorrect
        ? VALID_EH_TIERS.has(rawTier)
          ? rawTier
          : 'deep_cut'
        : 'miss';
      const cleanNote =
        typeof parsed.note === 'string' ? stripServerEmojis(parsed.note).slice(0, 240) : '';

      res.status(200).json({
        isCorrect,
        matchedEntity: typeof parsed.matchedEntity === 'string' ? parsed.matchedEntity.trim() : '',
        tier,
        note: cleanNote,
        reasonEn: activeLang === 'en' ? cleanNote : '',
        reasonTh: activeLang === 'th' ? cleanNote : '',
        reasonZh: activeLang === 'zh' ? cleanNote : '',
      });
      return;
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : String(err);
      console.warn(`[AI Semantic Judge] Model ${model} evaluation attempt failed:`, errorMsg);
      if (model === modelsToTry[modelsToTry.length - 1]) {
        res.status(200).json({
          isCorrect: false,
          matchedEntity: '',
          tier: 'miss',
          note: '',
          reasonEn: 'Verification timed out or failed.',
          reasonTh: 'ไม่สามารถเชื่อมต่อระบบตรวจคำตอบ AI ได้',
          reasonZh: '无法连接 AI 语义判定系统',
          error: errorMsg,
        });
        return;
      }
    }
  }
});

// Vite middleware in dev, static files in production
const isProduction = process.env.NODE_ENV === 'production';

if (isProduction) {
  app.use(express.static(path.resolve(__dirname, 'dist')));
  app.get('*', (_req: Request, res: Response) => {
    res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
  });
} else {
  const { createServer: createViteServer } = await import('vite');
  const vite = await createViteServer({
    server: {
      middlewareMode: true,
      hmr: process.env.DISABLE_HMR !== 'true',
    },
    appType: 'spa',
  });
  app.use(vite.middlewares);
}

app.listen(port, '0.0.0.0', () => {
  console.log(`[SUBATOMIC] Full-stack dev server running on http://0.0.0.0:${port}`);
});
