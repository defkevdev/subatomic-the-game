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
  | 'gambling'
  | 'china'
  | 'thailand'
  | 'tech'
  | 'fashion'
  | 'everyday_objects'
  | 'astronomy'
  | 'biology'
  | 'architecture'
  | 'hardware';

export type GameMode = 'classic' | 'endless' | 'event_horizon';
export type TimerSetting = 30 | 45 | 0; // 0 = relaxed (untimed)
export const QUANTUM_FOAM_TIME_LIMIT_SEC: TimerSetting = 30;
export type Language = 'th' | 'en' | 'zh';
export type ThemeSkinId =
  | 'quantum-void'
  | 'event-horizon'
  | 'planck-lattice'
  | 'cryo-chamber'
  | 'plasma-core'
  | 'singularity-gold'
  | 'christmas-lab';
export type DiveDirection = 'idle' | 'down' | 'recoil_up';

export type GameState =
  | 'TITLE_MENU'
  | 'EVENT_HORIZON_LOADING'
  | 'ENTERING'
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
  noteEn?: string;
  noteTh?: string;
  noteZh?: string;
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
  /** Display-only metadata for Answer Result Modal */
  answerSource?: 'preset_alias' | 'cached_rare' | 'ai_judge' | 'rejected';
  isNewAiCachedAnswer?: boolean;
  isNewVaultDiscovery?: boolean;
  roundBonusXp?: number;
  unlockedBadgeLabels?: Array<{ th: string; en: string; zh: string }>;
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
  | 'quantum_entity_10'
  | 'chrono_walker_11'
  | 'void_watcher_12'
  | 'quantum_cyborg_13'
  | 'dark_alchemist_14'
  | 'probability_king_15'
  | 'horizon_warden_16'
  | 'pure_singularity_17'
  | 'cosmic_architect_18'
  | 'quantum_sovereign_19'
  | 'christmas_santa_avatar';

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
  | 'transcendent_333'
  | 'tachyon_pulse'
  | 'immortal_lattice'
  | 'omniscient_gold'
  | 'trilingual_prism'
  | 'event_horizon_flare'
  | 'eternal_starlight'
  | 'collector_slate'
  | 'tachyon_rim'
  | 'polyglot_arc'
  | 'foam_ring'
  | 'horizon_bezel'
  | 'abyssal_frame'
  | 'relativistic_halo'
  | 'breaker_edge'
  | 'atomic_matrix'
  | 'singularity_crown'
  | 'quantum_aureole'
  | 'christmas_candy_frame';

export type ApexTrophyId =
  | 'event_horizon_sovereign'
  | 'eternal_singularity_star'
  | 'speed_of_light'
  | 'quantum_immortal'
  | 'omniscient_archivist'
  | 'grand_polyglot'
  | 'unbroken_anomaly';

export type MilestoneTrophyId =
  | 'trophy_data_scribe'
  | 'trophy_tachyon_pulse'
  | 'trophy_polyglot_prism'
  | 'trophy_foam_survivor'
  | 'trophy_horizon_scout'
  | 'trophy_abyssal_core'
  | 'trophy_relativistic_arc'
  | 'trophy_horizon_breaker'
  | 'trophy_atomic_codex'
  | 'trophy_unbroken_crown';

export type TrophyId =
  | 'singularity'
  | 'quark_architect'
  | 'subatomic_explorer'
  | 'molecular_thinker'
  | 'observer_trapper'
  | 'macroscopic_citizen'
  | 'decoherence'
  | ApexTrophyId
  | MilestoneTrophyId;

export type AchievementBranch = 'speed' | 'depth' | 'collector' | 'secret';

export type AchievementId =
  | 'spd_first_light'
  | 'spd_triple_warp'
  | 'spd_tachyon_25'
  | 'spd_photon_50'
  | 'spd_sub_second_reflex'
  | 'dep_atomic_barrier'
  | 'dep_planck_10'
  | 'dep_planck_40'
  | 'dep_boson_gate'
  | 'dep_sub_planck_abyss'
  | 'col_lab_veteran'
  | 'col_centurion'
  | 'col_rare_vault_50'
  | 'col_omniscient_100'
  | 'col_polyglot_tri'
  | 'sec_witching_hour'
  | 'sec_poker_planck_blitz'
  | 'sec_foam_immortal'
  | 'sec_unbroken_anomaly'
  | 'sec_buzzer_beater';

export interface ProgressionStats {
  speed2xCount: number;
  maxSpeed2xStreak: number;
  currentSpeed2xStreak: number;
  fastestAnswerSec: number;
  correctLanguages: Language[];
  quantumFoamNoHitBest: number;
  eventHorizonFlawlessRuns: number;
  secretWitchingHour: boolean;
  secretPokerPlanckBlitz: boolean;
  secretBuzzerBeater: boolean;
}

export type ResearcherTitleId =
  | 'lab_intern'
  | 'particle_analyst'
  | 'subatomic_specialist'
  | 'quark_architect_role'
  | 'singularity_director'
  | 'grand_overseer'
  | 'quantum_collector'
  | 'tachyon_sprinter'
  | 'polyglot_explorer'
  | 'foam_survivor'
  | 'horizon_tactician'
  | 'abyssal_seeker'
  | 'relativistic_master'
  | 'event_horizon_breaker'
  | 'atomic_encyclopedia'
  | 'unbroken_singularity'
  | 'chaos_void'
  | 'gratitude_gold'
  | 'christmas_2027_title';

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
  unlockedAchievements?: string[];
  progressionStats?: ProgressionStats;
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
  /** Pinned Showcase (3 slots for trophies or achievements) */
  pinnedShowcase?: string[];
  /** Quanta Coin balance & one-time welcome claim flag */
  quantaCoins?: number;
  quantaWelcomeClaimed?: boolean;
  /** Epoch ms timestamp of latest daily free +5 Quanta Coin claim */
  lastDailyCoinClaimAtMs?: number;
  /** Exclusive items purchased from the Quanta Coin shop */
  ownedShopItems?: string[];
  /** One-time Mystery Free Reward claimed flag (unlocks gratitude_gold title) */
  mysteryRewardClaimed?: boolean;
  /** Preferred UI & canvas theme skin */
  themeSkin?: ThemeSkinId;
}


