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
  | 'movies'
  | 'music'
  | 'games'
  | 'history'
  | 'substances'
  | 'anime'
  | 'art'
  | 'creators'
  | 'psychology'
  | 'poker'
  | 'gambling';

export type GameMode = 'classic' | 'endless' | 'event_horizon';
export type TimerSetting = 30 | 45 | 0; // 0 = relaxed (untimed)
export type Language = 'th' | 'en' | 'zh';
export type DiveDirection = 'idle' | 'down' | 'recoil_up';

export type GameState =
  | 'TITLE_MENU'
  | 'EVENT_HORIZON_LOADING'
  | 'PLAYING'
  | 'DIVING'
  | 'SHRINKING'
  | 'PAUSED'
  | 'GAME_OVER';

export type MetricScaleTag = 'km' | 'm' | 'cm' | 'mm' | 'µm' | 'nm' | 'subatomic';

export type EventHorizonRankTier =
  | 'quark'
  | 'lepton'
  | 'hadron'
  | 'boson'
  | 'neutron_star'
  | 'singularity';

export interface EventHorizonRankProgress {
  rankStep: number; // 0..17 for standard tiers (6 tiers * 3 phases), >= 18 for Singularity Stars
  rp: number;
  lastPlayedAtMs: number;
  runs: number;
}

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
  promptZh?: string;
  answers: AnswerEntry[];
  scaleTag?: MetricScaleTag;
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
  /** Event Horizon Ranked metadata */
  rpDelta?: number;
  speedMultiplier?: number;
  speedLabel?: string;
  answerElapsedSec?: number;
  aiReasonEn?: string;
  aiReasonTh?: string;
  aiReasonZh?: string;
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
  ehNetRp?: number;
  ehCorrectCount?: number;
  ehAvgSpeedSec?: number;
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

export type PixelAvatarId =
  | 'scientist_01'
  | 'scientist_02'
  | 'scientist_03'
  | 'scientist_04'
  | 'scientist_05'
  | 'scientist_06'
  | 'scientist_07'
  | 'scientist_08'
  | 'scientist_09'
  | 'quantum_entity_10';

export type PixelFrameId =
  | 'standard_steel'
  | 'cyan_grid'
  | 'emerald_lab'
  | 'amber_warning'
  | 'amethyst_orbit'
  | 'neon_glitch'
  | 'plasma_fire'
  | 'void_horizon'
  | 'golden_planck'
  | 'transcendent_333';

export type ResearcherTitleId =
  | 'lab_intern'
  | 'particle_analyst'
  | 'subatomic_specialist'
  | 'quark_architect_role'
  | 'singularity_director'
  | 'grand_overseer';

export interface CategoryMastery {
  runs: number;
  prompts: number;
  totalPoints: number;
  bestExponent: number;
}

export interface RarestDiscoveryEntry {
  promptId: string;
  promptText: string;
  answerLabel: string;
  tier: 'deep_cut' | 'krillion';
  sharePct: number;
  unlockedAtIso: string;
}

export interface ResearcherCloudStats {
  totalRuns: number;
  bestClassicExponent: number;
  bestEndlessExponent: number;
  totalPlanckHits: number;
  totalQuarkCuts: number;
  totalCorrect: number;
}

export interface ResearcherProfile {
  uid: string;
  displayName: string;
  xp: number;
  level: number;
  selectedAvatar: PixelAvatarId;
  selectedFrame: PixelFrameId;
  equippedTitle: ResearcherTitleId;
  highestTier: RarityTier;
  unlockedRanks: string[];
  seenPromptIds: string[];
  stats: ResearcherCloudStats;
  categoryStats: Partial<Record<PromptCategory, CategoryMastery>>;
  rarestAnswers: RarestDiscoveryEntry[];
  recentRuns: QuantumRunRecord[];
  /** Event Horizon Ranked progression */
  ehRankStep?: number;
  ehRp?: number;
  ehLastPlayedAtMs?: number;
  ehRuns?: number;
  ehPeakRankStep?: number;
  ehBestCorrect?: number;
  ehTotalAnswers?: number;
  ehTotalCorrect?: number;
  ehTotalDurationSec?: number;
}


