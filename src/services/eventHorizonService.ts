import { ALL_PROMPTS } from '../data/prompts';
import { TriviaPrompt } from '../types/game';
import {
  appendEventHorizonPromptHistory,
  loadEventHorizonPromptHistory,
} from '../utils/storage';

export interface EventHorizonGenerationResponse {
  prompts: TriviaPrompt[];
  modelUsed?: string;
}

/**
 * Generates 20 brand-new, zero-overlap trivia questions for EVENT HORIZON
 * using Live AI (gemini-flash-lite-latest) on the server.
 * Sends all 483+ Classic/Foam prompt titles + sample answers AND the player's
 * Event Horizon history from localStorage as an Exclusion List.
 */
export async function generateEventHorizonQuestions(): Promise<EventHorizonGenerationResponse> {
  const existingTopics = ALL_PROMPTS.map((p) => {
    const sample = p.answers
      .slice(0, 2)
      .map((a) => a.label)
      .join(', ');
    return sample ? `${p.prompt} (${sample})` : p.prompt;
  });

  const playerHistory = loadEventHorizonPromptHistory();

  const res = await fetch('/api/event-horizon/generate', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      existingTopics,
      playerHistory,
    }),
  });

  if (!res.ok) {
    let errMsg = `Failed to synthesize Event Horizon anomalies (${res.status})`;
    try {
      const errBody = (await res.json()) as { error?: string };
      if (errBody.error) errMsg = errBody.error;
    } catch {
      // ignore json parse failure
    }
    throw new Error(errMsg);
  }

  const data = (await res.json()) as {
    prompts?: TriviaPrompt[];
    modelUsed?: string;
    error?: string;
  };

  if (!Array.isArray(data.prompts) || data.prompts.length === 0) {
    throw new Error(data.error || 'AI generated 0 valid questions.');
  }

  // Record generated prompt texts in localStorage exclusion history immediately
  appendEventHorizonPromptHistory(data.prompts.map((p) => p.prompt));

  return {
    prompts: data.prompts,
    modelUsed: data.modelUsed,
  };
}
