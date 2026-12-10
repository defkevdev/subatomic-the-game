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

app.use(express.json());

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

/**
 * Level 2 AI Semantic Judge:
 * Evaluates whether a player's rare answer exists, meets prompt conditions,
 * and matches the physical scale magnitude.
 */
app.post('/api/verify-answer', async (req: Request, res: Response) => {
  const { prompt, promptTh, scaleRange, playerAnswer } = req.body ?? {};

  if (!playerAnswer || typeof playerAnswer !== 'string' || !playerAnswer.trim()) {
    res.status(400).json({ isCorrect: false, matchedEntity: '', error: 'Missing player answer' });
    return;
  }

  if (!ai || !apiKey) {
    console.warn('[AI Semantic Judge] GEMINI_API_KEY is not configured on server.');
    res.status(200).json({
      isCorrect: false,
      matchedEntity: '',
      error: 'AI Semantic Judge unavailable (GEMINI_API_KEY missing)',
    });
    return;
  }

  const promptText = (prompt || '').trim();
  const promptThaiText = (promptTh || '').trim();
  const scaleText = (scaleRange || 'Unknown scale').trim();
  const answerText = playerAnswer.trim();

  const systemInstruction = `You are a strict, objective, and scientifically rigorous answer verification judge for the science trivia game SUBATOMIC.

The player is attempting to answer a trivia question associated with a specific physical scale tier.
Evaluate whether the player's answer is a factually correct, real-world entity that satisfies ALL 3 of the following criteria:
1. EXISTENCE: The entity is real and exists in nature, science, history, geography, real-world culture, or taxonomy (not fictional or made-up unless the prompt explicitly asks for fiction/mythology).
2. PROMPT CONDITIONS: The entity strictly meets all explicit and implicit conditions of the prompt (definition, category, characteristics, rules).
3. PHYSICAL SCALE CONSISTENCY: The entity's physical size / scale appropriately matches the designated physical scale range of this question (e.g., kilometer-scale geographical features, meter-scale human/animal bodies, centimeter-scale handheld items, millimeter-scale insects/seeds, micrometer-scale cells/bacteria, nanometer-scale molecules/viruses/DNA, or subatomic particles). Note: If the trivia prompt is conceptual or abstract (such as poker hands, historical dates/events, psychology terms, or game rules), verify that it is factually accurate within the conceptual topic.

You must be accommodating of genuine rare, obscure, specialized, or scientific discoveries (Rare Answers) that are factually correct but not commonly listed in basic quizzes.
At the same time, strictly reject incorrect answers, miscategorized entities, entities from the wrong scale magnitude (e.g. an elephant for a millimeter prompt), or nonsense/gibberish.

Respond in JSON with:
- isCorrect: boolean (true if and only if all criteria are satisfied, false otherwise)
- matchedEntity: string (the canonical, properly capitalized entity name in English or Thai, or empty string if isCorrect is false)
`;

  const contents = `TRIVIA PROMPT:
- English: ${promptText}
- Thai: ${promptThaiText || 'N/A'}

TARGET PHYSICAL SCALE RANGE:
${scaleText}

PLAYER'S ANSWER:
${answerText}
`;

  // Try gemini-flash-lite-latest as primary, fallback to gemini-3.5-flash-lite or gemini-2.5-flash if needed
  const modelsToTry = ['gemini-flash-lite-latest', 'gemini-3.5-flash-lite', 'gemini-2.5-flash'];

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
            },
            required: ['isCorrect', 'matchedEntity'],
          },
        },
      });

      const responseText = response.text?.trim() || '{}';
      const parsed = JSON.parse(responseText);

      res.status(200).json({
        isCorrect: Boolean(parsed.isCorrect),
        matchedEntity: typeof parsed.matchedEntity === 'string' ? parsed.matchedEntity.trim() : '',
      });
      return;
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : String(err);
      console.warn(`[AI Semantic Judge] Model ${model} evaluation attempt failed:`, errorMsg);
      // If error is 404 (model not found), continue loop to fallback model
      if (model === modelsToTry[modelsToTry.length - 1]) {
        res.status(200).json({
          isCorrect: false,
          matchedEntity: '',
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
