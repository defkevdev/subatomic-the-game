export type RarityTier =
  | 'miss'
  | 'plankton'
  | 'too_clever'
  | 'schooler'
  | 'rare'
  | 'deep_cut'
  | 'krillion';

export type PromptCategory =
  | 'all'
  | 'geography'
  | 'nature'
  | 'science'
  | 'food'
  | 'culture'
  | 'history'
  | 'substances'
  | 'anime'
  | 'music'
  | 'art'
  | 'creators'
  | 'psychology'
  | 'poker'
  | 'gambling';

export type GameMode = 'classic' | 'endless';
export type TimerSetting = 30 | 45 | 0; // 0 = relaxed (untimed)
export type Language = 'th' | 'en';
export type GameState =
  | 'TITLE_MENU'
  | 'PLAYING'
  | 'SHRINKING'
  | 'PAUSED'
  | 'GAME_OVER';

export interface AnswerEntry {
  label: string;
  tier: Exclude<RarityTier, 'miss'>;
  sharePct: number;
  aliases?: string[];
}

export interface TriviaPrompt {
  id: string;
  category: Exclude<PromptCategory, 'all'>;
  prompt: string;
  promptTh: string;
  answers: AnswerEntry[];
}

export interface RoundResult {
  prompt: TriviaPrompt;
  userInput: string;
  matchedAnswer: AnswerEntry | null;
  autoCorrectedFrom?: string;
  tier: RarityTier;
  points: number;
  /** Positive order-of-magnitude reduction (e.g. 5.0 means 10^-5.0 m) */
  ordersShrunk: number;
  timeRemaining: number;
  wrongAttempts: string[];
  streakCount?: number;
  streakMultiplier?: number;
}

export interface QuantumRunRecord {
  id: string;
  dateIso: string;
  mode: GameMode;
  category: PromptCategory;
  /** Final negative exponent magnitude (e.g. 35 means 10^-35 m) */
  totalScaleExponent: number;
  totalPoints: number;
  promptsCount: number;
  planckHits: number;
  overallTier: RarityTier;
}

export interface QuantumStats {
  totalRuns: number;
  bestClassicExponent: number;
  bestEndlessExponent: number;
  totalPlanckHits: number;
  totalQuarkCuts: number;
  seenPromptIds: string[];
  recentRuns: QuantumRunRecord[];
}
