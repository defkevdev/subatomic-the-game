import express, { Request, Response } from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';
import { createShopRouter } from './server/shopRoutes';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '2mb' }));
app.use('/api/shop', createShopRouter(__dirname));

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
  'everyday_objects',
  'poker',
  'gambling',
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

const GEMINI_MODEL = 'gemini-3.1-flash-lite' as const;
const promptZhTranslationCache = new Map<string, string>();
const EMOJI_STRIP_REGEX = /[\p{Extended_Pictographic}\uFE0F\u200D]/gu;

function stripServerEmojis(text: string): string {
  return text.replace(EMOJI_STRIP_REGEX, '').replace(/\s{2,}/g, ' ').trim();
}

function parseVerifyJsonSafely(rawText: string): {
  ok?: boolean;
  e?: string;
  t?: string;
  n?: string;
} {
  const trimmed = rawText.trim();
  try {
    const parsed = JSON.parse(trimmed) as Record<string, unknown>;
    return {
      ok: Boolean(parsed.ok ?? parsed.isCorrect),
      e: typeof (parsed.e ?? parsed.matchedEntity) === 'string'
        ? String(parsed.e ?? parsed.matchedEntity)
        : '',
      t: typeof (parsed.t ?? parsed.tier) === 'string'
        ? String(parsed.t ?? parsed.tier)
        : undefined,
      n: typeof (parsed.n ?? parsed.note) === 'string'
        ? String(parsed.n ?? parsed.note)
        : '',
    };
  } catch {
    const okMatch = trimmed.match(/"(?:ok|isCorrect)"\s*:\s*(true|false)/i);
    const entityMatch = trimmed.match(/"(?:e|matchedEntity)"\s*:\s*"([^"]*)"/);
    const tierMatch = trimmed.match(/"(?:t|tier)"\s*:\s*"([^"]*)"/);
    const noteMatch = trimmed.match(/"(?:n|note)"\s*:\s*"([^"]*)/);
    if (!okMatch) {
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
      ok: okMatch[1].toLowerCase() === 'true',
      e: entityMatch ? entityMatch[1] : '',
      t: tierMatch ? tierMatch[1] : undefined,
      n: recoveredNote,
    };
  }
}

/**
 * Live AI Batch Generator for EVENT HORIZON:
 * Generates a full batch of 20 fresh trivia questions in a single gemini-3.1-flash-lite call.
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
    ? playerHistory.map((s) => String(s).trim()).filter(Boolean).slice(-100)
    : [];

  const exclusionSet = new Set(
    [...safeExisting, ...safeHistory].map((t) => normalizeTopicKey(t))
  );

  const recentHistory = safeHistory.slice(-20);
  const sampledExisting = pickRandomItems(safeExisting, Math.max(0, 30 - recentHistory.length));
  const compactExclusionList = [...recentHistory, ...sampledExisting]
    .slice(0, 30)
    .map((item) => item.replace(/[\r\n,]+/g, ' ').replace(/\s+/g, ' ').trim())
    .filter(Boolean)
    .join(', ');

  const locLang = isZh ? 'Simplified Chinese (<=14 chars)' : 'Thai (<=12 words)';
  const systemInstruction = `Generate 20 fun everyday General Knowledge trivia prompts for SUBATOMIC Event Horizon as a compact JSON array.
Rules:
- Everyday common knowledge an average person recalls in 5-10s; answers must be short, common nouns easy to type within 15s.
- Mix fun familiar categories evenly: geography (countries,landmarks,capitals), food (dishes,fruits,drinks), nature (common animals), movies/music/games (pop culture), science (basic science,space), history (basic well-known history), everyday_objects (daily items).
- STRICTLY FORBID: technical jargon, lab equipment, rare grains/botany, microchip/silicon parts, or obscure sizes/measurements (never burette, sorghum, microgroove, silicon wafer patterns, or niche specs).
- Use natural scales s from (km,m,cm,mm) matching the topic; never repeat Skip items.
- No fame/size words (famous,major,important,popular,large,ชื่อดัง,สำคัญ,ยอดนิยม,著名,重要,主要).
- No examples or parenthetical hints like (e.g. ...), (เช่น ...), (例如...).
- Keys: c(category), s(scale), p(EN <=10 words), l(${locLang}), a(2 short common-noun sample answers: 1 common, 1 rare with l=label${isZh ? ' in ZH' : ''}, t=tier, p=sharePct 1-70).`;

  const userContent = `Batch:20|Lang:${isZh ? 'zh' : 'th'}|Skip:${compactExclusionList || 'none'}`;

  try {
    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: userContent,
      config: {
        systemInstruction,
        maxOutputTokens: 1500,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              c: { type: Type.STRING },
              s: { type: Type.STRING },
              p: { type: Type.STRING },
              l: { type: Type.STRING },
              a: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    l: { type: Type.STRING },
                    t: { type: Type.STRING },
                    p: { type: Type.INTEGER },
                  },
                  required: ['l', 't', 'p'],
                },
              },
            },
            required: ['c', 's', 'p', 'l', 'a'],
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
      const promptEn = stripParentheticalExamples(String(item.p ?? item.prompt ?? ''));
      const localized = stripParentheticalExamples(
        String(item.l ?? (isZh ? item.promptZh : item.promptTh) ?? '')
      );
      const promptZh = isZh ? localized : '';
      const promptTh = isZh ? localized || promptEn : localized || promptEn;
      if (!promptEn || promptEn.length < 6) continue;
      if (/\b(?:burette|sorghum|microgroove|silicon\s+wafer|photolithography|pipette|spectrometer)\b/i.test(`${promptEn} ${localized}`)) {
        continue;
      }

      const normKey = normalizeTopicKey(promptEn);
      if (exclusionSet.has(normKey) || localSeen.has(normKey)) {
        continue;
      }
      localSeen.add(normKey);

      const rawCat = String(item.c ?? item.category ?? 'science').toLowerCase().trim();
      const category = VALID_EH_CATEGORIES.has(rawCat) ? rawCat : 'science';

      const rawScale = String(item.s ?? item.scaleTag ?? 'm').trim();
      const scaleTag = VALID_EH_SCALES.has(rawScale) ? rawScale : 'm';

      const rawAnswers = Array.isArray(item.a ?? item.answers)
        ? ((item.a ?? item.answers) as unknown[])
        : [];
      const cleanAnswers = rawAnswers
        .filter((a: unknown) => a && typeof a === 'object')
        .map((a) => {
          const ansObj = a as Record<string, unknown>;
          const label = String(ansObj.l ?? ansObj.label ?? '').trim();
          const rawTier = String(ansObj.t ?? ansObj.tier ?? 'schooler').trim();
          const tier = VALID_EH_TIERS.has(rawTier) ? rawTier : 'schooler';
          const sharePct = Math.max(
            1,
            Math.min(85, Math.round(Number(ansObj.p ?? ansObj.sharePct ?? 20)) || 20)
          );
          return { label, tier, sharePct, aliases: [] as string[] };
        })
        .filter((a) => a.label.length > 0)
        .slice(0, 6);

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
      modelUsed: GEMINI_MODEL,
    });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    console.warn(`[Event Horizon AI Generator] ${GEMINI_MODEL} failed:`, errorMsg);
    res.status(502).json({
      error: errorMsg || 'Failed to synthesize Event Horizon questions',
      prompts: [],
    });
  }
});

/**
 * On-demand Simplified Chinese translator for static prompts (cached in memory).
 */
app.post('/api/translate-prompt', async (req: Request, res: Response) => {
  const { promptId, prompt } = req.body ?? {};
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

  try {
    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: cleanPrompt,
      config: {
        systemInstruction:
          'Translate trivia prompt to crisp Simplified Chinese. No examples or parenthetical hints, no fame/size bias words. JSON: {"promptZh":""}.',
        maxOutputTokens: 90,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            promptZh: { type: Type.STRING },
          },
          required: ['promptZh'],
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{}').trim()) as { promptZh?: string };
    const promptZh =
      typeof parsed.promptZh === 'string' ? stripParentheticalExamples(parsed.promptZh) : '';
    if (promptZh) {
      promptZhTranslationCache.set(cacheKey, promptZh);
      res.status(200).json({ promptZh });
      return;
    }
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    console.warn(`[Prompt ZH Translator] ${GEMINI_MODEL} failed:`, errorMsg);
  }

  res.status(200).json({ promptZh: '' });
});

/**
 * Level 2 AI Semantic Judge (gemini-3.1-flash-lite):
 * Ultra-compact payload (<120 token system prompt, current Q+A only, maxOutputTokens 150, short JSON).
 */
app.post('/api/verify-answer', async (req: Request, res: Response) => {
  const {
    prompt,
    promptTh,
    promptZh,
    scaleUnit,
    scaleRange,
    playerAnswer,
    language = 'th',
  } = req.body ?? {};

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

  const activeLang: 'th' | 'en' | 'zh' =
    language === 'zh' ? 'zh' : language === 'en' ? 'en' : 'th';
  const langCode = activeLang === 'th' ? 'TH' : activeLang === 'zh' ? 'ZH' : 'EN';

  const activePrompt = (
    (typeof prompt === 'string' && prompt.trim()) ||
    (activeLang === 'th' && typeof promptTh === 'string' ? promptTh.trim() : '') ||
    (activeLang === 'zh' && typeof promptZh === 'string' ? promptZh.trim() : '')
  ).slice(0, 180);

  const unitText = (
    (typeof scaleUnit === 'string' && scaleUnit.trim()) ||
    (typeof scaleRange === 'string' && scaleRange.trim().slice(0, 24)) ||
    'm'
  ).slice(0, 24);

  const answerText = playerAnswer.trim().slice(0, 120);

  // Compact system prompt (~70 tokens, strictly <= 120 tokens)
  const systemInstruction = `Judge SUBATOMIC trivia. Accept EN/TH/ZH, aliases, typos, commonsense real or media fits; reject only unrelated/nonsense.
Tiers: plankton|too_clever|schooler|rare|deep_cut|krillion|miss.
JSON only: ok(bool), e(entity name or ""), t(tier), n(<=90 char ${langCode} fact/reason, no emojis, no status filler).`;

  const contents = `Q:${activePrompt}\nU:${unitText}\nA:${answerText}`;

  try {
    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents,
      config: {
        systemInstruction,
        maxOutputTokens: 150,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            ok: { type: Type.BOOLEAN },
            e: { type: Type.STRING },
            t: { type: Type.STRING },
            n: { type: Type.STRING },
          },
          required: ['ok', 'e', 't', 'n'],
        },
      },
    });

    const responseText = response.text?.trim() || '{}';
    const parsed = parseVerifyJsonSafely(responseText);
    const isCorrect = Boolean(parsed.ok);
    const rawTier = String(parsed.t ?? (isCorrect ? 'deep_cut' : 'miss')).trim();
    const tier = isCorrect
      ? VALID_EH_TIERS.has(rawTier)
        ? rawTier
        : 'deep_cut'
      : 'miss';
    const cleanNote =
      typeof parsed.n === 'string' ? stripServerEmojis(parsed.n).slice(0, 240) : '';

    res.status(200).json({
      isCorrect,
      matchedEntity: typeof parsed.e === 'string' ? parsed.e.trim() : '',
      tier,
      note: cleanNote,
      scaleUnit: unitText,
      reasonEn: activeLang === 'en' ? cleanNote : '',
      reasonTh: activeLang === 'th' ? cleanNote : '',
      reasonZh: activeLang === 'zh' ? cleanNote : '',
    });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    console.warn(`[AI Semantic Judge] ${GEMINI_MODEL} failed:`, errorMsg);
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
