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

/**
 * Live AI Question Generator for EVENT HORIZON (Special Ranked Mode):
 * Generates 20 fresh, non-overlapping trivia questions covering all physical scales
 * from 1 km down to 0.1 nm / subatomic using gemini-flash-lite-latest.
 */
app.post('/api/event-horizon/generate', async (req: Request, res: Response) => {
  const { existingTopics = [], playerHistory = [] } = req.body ?? {};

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
    ? playerHistory.map((s) => String(s).trim()).filter(Boolean).slice(0, 200)
    : [];

  const exclusionSet = new Set(
    [...safeExisting, ...safeHistory].map((t) => normalizeTopicKey(t))
  );

  const exclusionBlock = [
    ...safeHistory.map((h) => `[RECENT] ${h}`),
    ...safeExisting.map((e) => e),
  ]
    .slice(0, 550)
    .join('\n- ');

  const systemInstruction = `You are the Master Quantum Anomaly Architect for the competitive trivia mode "EVENT HORIZON" in the game SUBATOMIC.

Your mission is to synthesize EXACTLY 20 brand-new, creative, scientifically or culturally accurate trivia questions in a single JSON array.

STRICT ZERO-OVERLAP EXCLUSION RULE:
- NEVER duplicate, paraphrase, or overlap ANY question, topic, or core answer pattern listed in the Exclusion List below (which contains all 483+ Classic/Foam database prompts plus this player's past Event Horizon questions).
- Every question must feel genuinely fresh, surprising, and harder to guess than standard trivia.

SCALE COVERAGE & ACCURACY REQUIREMENT:
- The 20 questions MUST span ALL 7 physical scales evenly (~2-3 questions per scale) progressing across:
  * "km" (1 km+ planetary, geological, astronomical, megastructures, cities/regions)
  * "m" (1 m - 100 m architecture, large organisms, vehicles, statues, stages)
  * "cm" (1 cm - 99 cm handheld artifacts, organs, dishes, instruments, collectibles)
  * "mm" (1 mm - 9 mm insects, seeds, micro-mechanics, geological grains, electronics)
  * "µm" (1 µm - 999 µm cells, microbes, fibers, pollen, optical structures)
  * "nm" (0.1 nm - 999 nm molecules, proteins, viruses, crystals, nanostructures)
  * "subatomic" (< 0.1 nm quantum particles, fundamental forces, quarks, physics constants/laws)
- Each prompt MUST accurately state or imply the physical scale context where relevant, and provide a valid "scaleTag" matching the true physical magnitude of the expected answers.
- Categories allowed: geography, nature, science, food, movies, music, games, history, anime, art, creators, psychology.
- For each question, provide 4 to 6 valid sample answers across rarity tiers ("plankton", "schooler", "rare", "deep_cut", "krillion") with realistic sharePct (1 to 70) and bilingual aliases (English + Thai names/synonyms/scientific names) so fast exact matching works cleanly.`;

  const userContent = `Generate 20 completely fresh, non-overlapping Event Horizon trivia questions right now.

EXCLUSION LIST (DO NOT REPEAT OR PARAPHRASE ANY OF THESE):
- ${exclusionBlock || 'None'}

Return a JSON array of 20 items.`;

  const modelsToTry = ['gemini-flash-lite-latest', 'gemini-3.5-flash-lite', 'gemini-4-hydrogen'];

  for (const model of modelsToTry) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: userContent,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                category: {
                  type: Type.STRING,
                  description:
                    'One of: geography, nature, science, food, movies, music, games, history, anime, art, creators, psychology',
                },
                scaleTag: {
                  type: Type.STRING,
                  description: 'One of: km, m, cm, mm, µm, nm, subatomic',
                },
                prompt: {
                  type: Type.STRING,
                  description: 'Concise, creative English trivia prompt.',
                },
                promptTh: {
                  type: Type.STRING,
                  description: 'Natural, accurate Thai translation of the prompt.',
                },
                answers: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      label: { type: Type.STRING },
                      tier: {
                        type: Type.STRING,
                        description: 'One of: plankton, too_clever, schooler, rare, deep_cut, krillion',
                      },
                      sharePct: { type: Type.INTEGER },
                      aliases: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING },
                      },
                    },
                    required: ['label', 'tier', 'sharePct'],
                  },
                },
              },
              required: ['category', 'scaleTag', 'prompt', 'promptTh', 'answers'],
            },
          },
        },
      });

      const rawText = (response.text ?? '[]').trim();
      const parsed = JSON.parse(rawText);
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
        answers: Array<{
          label: string;
          tier: string;
          sharePct: number;
          aliases: string[];
        }>;
      }> = [];
      const localSeen = new Set<string>();

      for (let i = 0; i < parsed.length; i++) {
        const item = parsed[i];
        if (!item || typeof item !== 'object') continue;
        const promptEn = String(item.prompt ?? '').trim();
        const promptTh = String(item.promptTh ?? promptEn).trim();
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
 * Level 2 AI Semantic Judge (Deep Semantic Verification):
 * Evaluates whether a player's answer exists, meets prompt conditions,
 * and matches the physical scale magnitude, returning rarity tier + short bilingual explanation.
 */
app.post('/api/verify-answer', async (req: Request, res: Response) => {
  const { prompt, promptTh, scaleRange, playerAnswer, mode } = req.body ?? {};

  if (!playerAnswer || typeof playerAnswer !== 'string' || !playerAnswer.trim()) {
    res.status(400).json({
      isCorrect: false,
      matchedEntity: '',
      tier: 'miss',
      reasonEn: 'Empty answer submitted.',
      reasonTh: 'ไม่ได้พิมพ์คำตอบ',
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
      reasonEn: 'AI Semantic Judge unavailable (GEMINI_API_KEY missing).',
      reasonTh: 'ระบบ AI ตรวจคำตอบไม่พร้อมใช้งานชั่วคราว',
      error: 'AI Semantic Judge unavailable (GEMINI_API_KEY missing)',
    });
    return;
  }

  const promptText = (prompt || '').trim();
  const promptThaiText = (promptTh || '').trim();
  const scaleText = (scaleRange || 'Unknown scale').trim();
  const answerText = playerAnswer.trim();
  const isEventHorizon = mode === 'event_horizon';

  const systemInstruction = `You are a strict, objective, and scientifically rigorous Deep Semantic Verification Judge for the science & culture trivia game SUBATOMIC${isEventHorizon ? ' (EVENT HORIZON Ranked Mode)' : ''}.

The player is attempting to answer a trivia prompt associated with a specific physical scale tier.
Support Thai, English, scientific Latin/IUPAC names, technical terms, and valid synonyms/translations.

Evaluate whether the player's answer is a factually correct entity that satisfies ALL 3 criteria:
1. EXISTENCE: The entity is real and exists in nature, science, history, geography, or verified culture (unless the prompt specifically asks about fiction/anime/movies/games).
2. PROMPT CONDITIONS: The entity strictly meets all explicit and implicit rules of the prompt.
3. PHYSICAL SCALE CONSISTENCY: The entity's physical size / scale appropriately matches the designated target physical scale range (unless the prompt is purely conceptual/abstract such as physics constants, equations, or psychological concepts).

You must be accommodating of genuine rare, obscure, specialized, or scientific discoveries (Rare / Deep Cut / Krillion answers) that are factually correct.
Strictly reject incorrect answers, miscategorized entities, entities from the wrong physical scale magnitude (e.g., an elephant for a millimeter prompt), or gibberish.

Also rate the rarity tier of a correct answer:
- "plankton": obvious top-of-mind answer
- "too_clever": common "clever" trap answer
- "schooler": solid general-knowledge answer
- "rare": uncommon specialized answer
- "deep_cut": obscure/expert-level niche answer
- "krillion": ultra-rare scientific/specialist gem

Provide a very concise, helpful 1-sentence explanation in BOTH English (reasonEn) and Thai (reasonTh) stating why it is accepted (mentioning exact physical scale if relevant, e.g., "Matches ~2.4 nm scale of DNA helix" / "ตรงตามสเกล ~2.4 nm ของเกลียว DNA") OR specifically why it was rejected (e.g., wrong scale, doesn't fit condition, or unknown term).

Respond in JSON with:
- isCorrect: boolean
- matchedEntity: string (canonical entity name, or empty string if false)
- tier: string ("plankton" | "too_clever" | "schooler" | "rare" | "deep_cut" | "krillion" | "miss")
- reasonEn: string (concise 1-sentence explanation in English, max 140 chars)
- reasonTh: string (concise 1-sentence explanation in Thai, max 140 chars)
`;

  const contents = `TRIVIA PROMPT:
- English: ${promptText}
- Thai: ${promptThaiText || 'N/A'}

TARGET PHYSICAL SCALE RANGE:
${scaleText}

PLAYER'S ANSWER:
${answerText}
`;

  const modelsToTry = ['gemini-flash-lite-latest', 'gemini-3.5-flash-lite', 'gemini-4-hydrogen'];

  for (const model of modelsToTry) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              isCorrect: {
                type: Type.BOOLEAN,
                description:
                  'True if player answer is real, satisfies prompt conditions, and matches scale range.',
              },
              matchedEntity: {
                type: Type.STRING,
                description:
                  'The standardized entity name (in English or Thai), or empty string if not correct.',
              },
              tier: {
                type: Type.STRING,
                description:
                  'Rarity tier: plankton, too_clever, schooler, rare, deep_cut, krillion, or miss.',
              },
              reasonEn: {
                type: Type.STRING,
                description: 'Concise 1-sentence reason in English.',
              },
              reasonTh: {
                type: Type.STRING,
                description: 'Concise 1-sentence reason in Thai.',
              },
            },
            required: ['isCorrect', 'matchedEntity', 'tier', 'reasonEn', 'reasonTh'],
          },
        },
      });

      const responseText = response.text?.trim() || '{}';
      const parsed = JSON.parse(responseText);
      const isCorrect = Boolean(parsed.isCorrect);
      const rawTier = String(parsed.tier ?? (isCorrect ? 'deep_cut' : 'miss')).trim();
      const tier = isCorrect
        ? VALID_EH_TIERS.has(rawTier)
          ? rawTier
          : 'deep_cut'
        : 'miss';

      res.status(200).json({
        isCorrect,
        matchedEntity: typeof parsed.matchedEntity === 'string' ? parsed.matchedEntity.trim() : '',
        tier,
        reasonEn: typeof parsed.reasonEn === 'string' ? parsed.reasonEn.trim().slice(0, 180) : '',
        reasonTh: typeof parsed.reasonTh === 'string' ? parsed.reasonTh.trim().slice(0, 180) : '',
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
          reasonEn: 'Verification timed out or failed.',
          reasonTh: 'ไม่สามารถเชื่อมต่อระบบตรวจคำตอบ AI ได้',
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
