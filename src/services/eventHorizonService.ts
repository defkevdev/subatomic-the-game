import { ALL_PROMPTS } from '../data/prompts';
import { Language, TriviaPrompt } from '../types/game';
import {
  appendEventHorizonPromptHistory,
  loadEventHorizonPromptHistory,
} from '../utils/storage';

export interface EventHorizonGenerationResponse {
  prompts: TriviaPrompt[];
  modelUsed?: string;
}

let inFlightBatchRequest: Promise<EventHorizonGenerationResponse> | null = null;

function sampleCompactTopics(topics: string[], limit: number): string[] {
  if (topics.length <= limit) return topics;
  const copy = [...topics];
  for (let i = 0; i < limit; i++) {
    const j = i + Math.floor(Math.random() * (copy.length - i));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, limit);
}

/**
 * Generates a full 20-question batch for EVENT HORIZON in a single Gemini API call
 * (gemini-3.1-flash-lite) at round start.
 */
export async function generateEventHorizonQuestions(
  language: Language = 'th'
): Promise<EventHorizonGenerationResponse> {
  if (inFlightBatchRequest) {
    return inFlightBatchRequest;
  }

  const runRequest = async (): Promise<EventHorizonGenerationResponse> => {
    const playerHistory = loadEventHorizonPromptHistory().slice(-20);
    const existingTopics = sampleCompactTopics(
      ALL_PROMPTS.map((p) => p.prompt),
      20
    );

    const res = await fetch('/api/event-horizon/generate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        existingTopics,
        playerHistory,
        language,
        count: 20,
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

    appendEventHorizonPromptHistory(data.prompts.map((p) => p.prompt));

    return {
      prompts: data.prompts,
      modelUsed: data.modelUsed,
    };
  };

  inFlightBatchRequest = runRequest().finally(() => {
    inFlightBatchRequest = null;
  });

  return inFlightBatchRequest;
}
