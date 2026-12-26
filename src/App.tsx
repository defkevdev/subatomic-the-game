/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { QuantumCanvas } from './components/QuantumCanvas';
import { ChristmasSnowfall } from './components/ChristmasSnowfall';
import { ChristmasBackdrop } from './components/ChristmasBackdrop';
import { ScaleLandmarks } from './components/ScaleLandmarks';
import { VerticalScaleBar } from './components/VerticalScaleBar';
import { FoamGlitchPulseOverlay, ScaleDiveOverlay } from './components/ScaleDiveOverlay';
import { TitleScreen } from './components/TitleScreen';
import { PlayView } from './components/PlayView';
import { QuantumShrinkOverlay } from './components/QuantumShrinkOverlay';
import {
  GameOverEventHorizonSummary,
  GameOverModal,
  GameOverXpSummary,
  GuideModal,
  LogbookModal,
  PauseModal,
} from './components/Modals';
import { AlertTriangle, RotateCcw, Sparkles, X } from 'lucide-react';
import { AdminModal } from './components/AdminModal';
import { ResearcherIdModal } from './components/ResearcherIdModal';
import { LeaderboardModal } from './components/LeaderboardModal';
import { SupportCreatorButton } from './components/SupportCreatorButton';
import { TermsOfServiceModal, LegalTab } from './components/TermsOfServiceModal';
import { ReportIssueContext, ReportIssueModal } from './components/ReportIssueModal';
import { PatchNotesModal } from './components/PatchNotesModal';
import { SettingsModal } from './components/SettingsModal';
import { QuantaLoginModal } from './components/QuantaLoginModal';
import { ShopModal } from './components/ShopModal';
import {
  AchievementToastStack,
  buildAchievementToast,
  buildTrophyToast,
  ProgressionToastItem,
} from './components/AchievementBadge';
import { LATEST_PATCH_VERSION } from './data/patchNotes';
import {
  CHRISTMAS_AVATAR_ID,
  CHRISTMAS_FRAME_ID,
  CHRISTMAS_PACK_ITEM_IDS,
  CHRISTMAS_TITLE_ID,
  ChristmasPackItemId,
  SHOP_AVATAR_ID,
  SHOP_FRAME_ID,
  SHOP_TITLE_ID,
  ShopItemId,
} from './data/shopItems';
import {
  getOverallQuantumTier,
  selectQuantumPromptsStrict,
  TIER_META,
} from './data/prompts';
import {
  auth,
  AuthFailureNotice,
  getAuthFailureMessage,
  isInAppBrowser,
  isVerifiedAdminUser,
  parseAuthFailure,
  signInWithGoogle,
  signOutGoogle,
} from './firebase';
import { submitLeaderboardScore, syncLeaderboardProfile } from './lib/leaderboard';
import { generateEventHorizonQuestions } from './services/eventHorizonService';
import {
  claimChristmasPack,
  claimDailyQuantaCoins,
  claimMysteryReward,
  claimWelcomeQuantaCoins,
  loadOrCreateResearcherProfile,
  purchaseShopItem,
  resetCloudSeenPrompts,
  saveResearcherCustomization,
  saveResearcherThemeSkin,
  syncResearcherProgression,
  syncResearcherRunProgress,
  updateCloudEventHorizonCooldown,
  updateCloudSeenPrompts,
} from './services/researcherService';
import { recordGameVisit } from './services/supportService';
import {
  buildGuestPresenceName,
  getLiveSessionId,
  LivePresenceInput,
  LivePresenceMode,
  LivePresenceStatus,
  markLivePresenceOffline,
  publishLivePresence,
  resetLivePresenceExitState,
  rotateLiveSessionId,
} from './services/livePresenceService';
import {
  AnswerEntry,
  DiveDirection,
  GameMode,
  GameState,
  Language,
  PromptCategory,
  QUANTUM_FOAM_TIME_LIMIT_SEC,
  QuantumRunRecord,
  QuantumStats,
  RarityTier,
  ResearcherProfile,
  RoundResult,
  ThemeSkinId,
  TimerSetting,
  TriviaPrompt,
} from './types/game';
import { applyThemeSkinToRoot, isValidThemeSkin } from './utils/themeSkins';
import { verifyAnswerTwoLevels } from './services/answerJudgeService';
import { getAnswerVisualTheme } from './utils/answerTheme';
import {
  applyEventHorizonRpDelta,
  calculateEventHorizonRoundRp,
  EVENT_HORIZON_TIME_LIMIT_SEC,
  getEventHorizonCooldownRemainingMs,
  getEventHorizonRankSnapshot,
  PromotionKind,
} from './utils/eventHorizonRank';
import {
  APEX_TROPHIES,
  evaluateProgressionUnlocks,
  isApexTrophyId,
  MILESTONE_TROPHIES,
  sanitizeProgressionStats,
  updateProgressionStatsForRound,
} from './utils/progression';
import { getQuantumRank } from './utils/quantumRank';
import { formatQuantumScale } from './utils/quantumScale';
import {
  applyRunToResearcherProfile,
  calculateRunXpBreakdown,
  createDefaultResearcherProfile,
  getHighestUnlockedTitle,
  getLevelStateFromTotalXp,
  MYSTERY_GOLD_TITLE_ID,
  pickHigherTier,
} from './utils/researcherProfile';
import { soundEngine } from './utils/sound';
import {
  DAILY_QUANTA_COIN_AMOUNT,
  extractShopApiError,
  formatShopErrorTag,
  getDailyClaimErrorMessage,
  ShopApiErrorInfo,
} from './utils/dailyCoin';
import {
  appendSeenIdsOrdered,
  clearGuestSessionStorage,
  clearUserLocalCache,
  createDefaultEventHorizonState,
  createEmptyStats,
  getDailyCoinStorageKey,
  getLastReadPatchVersion,
  getMysteryRewardStorageKey,
  loadLocalEventHorizonState,
  loadLocalProgression,
  loadPrefs,
  loadStats,
  LocalEventHorizonState,
  resetLocalEventHorizonCooldown,
  resetSeenPrompts,
  saveLocalDailyCoinClaimMs,
  saveLocalEventHorizonState,
  saveLocalMysteryRewardClaimed,
  saveLocalProgression,
  saveLocalThemeSkin,
  savePrefs,
  saveRunResult,
  setCustomSeenPrompts,
  setLastReadPatchVersion,
  StoredLocalProgression,
} from './utils/storage';

const CLASSIC_COUNT = 7;

const getEffectiveTimerLimit = (targetMode: GameMode, setting: TimerSetting): number =>
  targetMode === 'event_horizon'
    ? EVENT_HORIZON_TIME_LIMIT_SEC
    : targetMode === 'endless'
    ? QUANTUM_FOAM_TIME_LIMIT_SEC
    : setting;

export default function App() {
  const initialPrefs = useRef(loadPrefs());
  const [stats, setStats] = useState<QuantumStats>(() => loadStats());

  const [language, setLanguage] = useState<Language>(initialPrefs.current.language);
  const [muted, setMuted] = useState<boolean>(initialPrefs.current.muted);
  const [showTranslation, setShowTranslation] = useState<boolean>(
    initialPrefs.current.showPromptTranslation
  );
  const [mode, setMode] = useState<GameMode>(initialPrefs.current.mode);
  const [category, setCategory] = useState<PromptCategory>(initialPrefs.current.category);
  const [timerSetting, setTimerSetting] = useState<TimerSetting>(initialPrefs.current.timerSetting);
  const [themeSkin, setThemeSkin] = useState<ThemeSkinId>(initialPrefs.current.themeSkin);
  const [hideSeenPrompts, setHideSeenPrompts] = useState<boolean>(
    initialPrefs.current.hideSeenPrompts
  );

  const [gameState, setGameState] = useState<GameState>('TITLE_MENU');
  const [guideOpen, setGuideOpen] = useState(false);
  const [logbookOpen, setLogbookOpen] = useState(false);
  const [leaderboardOpen, setLeaderboardOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [researcherCardOpen, setResearcherCardOpen] = useState(false);
  const [legalModalTab, setLegalModalTab] = useState<LegalTab | null>(null);
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [patchNotesOpen, setPatchNotesOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [hasUnreadPatchNotes, setHasUnreadPatchNotes] = useState(
    () => getLastReadPatchVersion() !== LATEST_PATCH_VERSION
  );
  const [latestReportContext, setLatestReportContext] = useState<ReportIssueContext | null>(null);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [researcherProfile, setResearcherProfile] = useState<ResearcherProfile | null>(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [quantaLoginModalOpen, setQuantaLoginModalOpen] = useState(false);
  const [authNotice, setAuthNotice] = useState<AuthFailureNotice | null>(null);
  const [quantaClaimBusy, setQuantaClaimBusy] = useState(false);
  const [dailyCoinClaimBusy, setDailyCoinClaimBusy] = useState(false);
  const [dailyCoinCachedMs, setDailyCoinCachedMs] = useState(0);
  const [dailyCoinError, setDailyCoinError] = useState<ShopApiErrorInfo | null>(null);
  const [mysteryRewardClaimBusy, setMysteryRewardClaimBusy] = useState(false);
  const [mysteryRewardCachedClaimed, setMysteryRewardCachedClaimed] = useState(false);
  const [mysteryRewardError, setMysteryRewardError] = useState<ShopApiErrorInfo | null>(null);
  const [christmasPackClaimBusy, setChristmasPackClaimBusy] = useState(false);
  const [christmasPackError, setChristmasPackError] = useState<ShopApiErrorInfo | null>(null);
  const [dailyNotiDismissed, setDailyNotiDismissed] = useState(false);
  const [dailyCoinNotice, setDailyCoinNotice] = useState<{
    type: 'success' | 'warning' | 'error';
    message: string;
  } | null>(null);
  const [shopOpen, setShopOpen] = useState(false);
  const [guestXp, setGuestXp] = useState(() => loadLocalProgression('guest')?.guestXp ?? 0);
  const [guestProgression, setGuestProgression] = useState<StoredLocalProgression>(() => {
    const saved = loadLocalProgression('guest');
    return (
      saved ?? {
        unlockedRanks: [],
        unlockedAchievements: [],
        progressionStats: sanitizeProgressionStats(undefined),
        guestXp: 0,
      }
    );
  });
  const [progressionToasts, setProgressionToasts] = useState<ProgressionToastItem[]>([]);
  const [lastXpSummary, setLastXpSummary] = useState<GameOverXpSummary | null>(null);
  const [ehLocalState, setEhLocalState] = useState(() => loadLocalEventHorizonState());
  const [ehLiveStep, setEhLiveStep] = useState(() => loadLocalEventHorizonState().rankStep);
  const [ehLiveRp, setEhLiveRp] = useState(() => loadLocalEventHorizonState().rp);
  const [ehRunNetRp, setEhRunNetRp] = useState(0);
  const [lastEhSummary, setLastEhSummary] = useState<GameOverEventHorizonSummary | null>(null);
  const [ehGenerationError, setEhGenerationError] = useState<string | null>(null);
  const [ehRpFeedback, setEhRpFeedback] = useState<{
    id: number;
    rpDelta: number;
    speedLabel: string;
    tier: RarityTier;
  } | null>(null);

  // Active quantum shrinkage state
  const [promptQueue, setPromptQueue] = useState<TriviaPrompt[]>([]);
  const [promptIndex, setPromptIndex] = useState(0);
  const [results, setResults] = useState<RoundResult[]>([]);
  /** Cumulative order-of-magnitude shrinkage (x in 10^-x m). 20 pts = 1.0 order; 700 pts = 35.0 (Planck) */
  const [scaleExponent, setScaleExponent] = useState(0);
  const [shrinkStartExponent, setShrinkStartExponent] = useState(0);
  const [lobbyPreviewExponent, setLobbyPreviewExponent] = useState(0);
  const [lobbyPreviewActive, setLobbyPreviewActive] = useState(false);
  const [totalPoints, setTotalPoints] = useState(0);
  /** Quantum Foam Survival stability / Event Horizon Lives (0..3) */
  const [coherence, setCoherence] = useState(3);
  const [timeLeft, setTimeLeft] = useState<number>(
    getEffectiveTimerLimit(initialPrefs.current.mode, initialPrefs.current.timerSetting)
  );
  const [wrongAttempts, setWrongAttempts] = useState<string[]>([]);
  const [spellingSuggestions, setSpellingSuggestions] = useState<AnswerEntry[]>([]);
  const [shakeTrigger, setShakeTrigger] = useState(0);
  const [isNewBest, setIsNewBest] = useState(false);
  const [quantumStreak, setQuantumStreak] = useState(0);
  const [diveDirection, setDiveDirection] = useState<DiveDirection>('idle');
  const [diveKey, setDiveKey] = useState(0);
  const [foamGlitchPulse, setFoamGlitchPulse] = useState(0);
  const [poolResetNotice, setPoolResetNotice] = useState<{
    title?: string;
    message: string;
    key: number;
  } | null>(null);

  useEffect(() => {
    if (!poolResetNotice) return;
    const timer = window.setTimeout(() => setPoolResetNotice(null), 4000);
    return () => window.clearTimeout(timer);
  }, [poolResetNotice]);

  useEffect(() => {
    if (!ehRpFeedback) return;
    const timer = window.setTimeout(() => setEhRpFeedback(null), 1650);
    return () => window.clearTimeout(timer);
  }, [ehRpFeedback]);

  useEffect(() => {
    if (gameState !== 'TITLE_MENU') {
      setLobbyPreviewExponent(0);
      setLobbyPreviewActive(false);
    }
  }, [gameState]);

  const [isVerifyingAnswer, setIsVerifyingAnswer] = useState(false);
  const [exitingTitleState, setExitingTitleState] = useState<{ scrollY: number } | null>(null);
  const verifyingRef = useRef(false);
  const roundLockedRef = useRef(false);
  const isStartingTransitionRef = useRef(false);
  const enterTimerRef = useRef<number | null>(null);
  const exitTitleTimerRef = useRef<number | null>(null);
  const diveHandledRef = useRef(false);
  const shrinkHandledRef = useRef(false);
  const lastStandardModeRef = useRef<'classic' | 'endless'>(
    initialPrefs.current.mode === 'endless' ? 'endless' : 'classic'
  );
  const ehElapsedMsRef = useRef(0);
  const ehLastTickTsRef = useRef<number | null>(null);
  const ehLastHeartbeatSecRef = useRef(6);
  const questionElapsedMsRef = useRef(0);
  const questionLastTickTsRef = useRef<number | null>(null);
  const runBonusXpRef = useRef(0);
  const ehRunStartStepRef = useRef(0);
  const ehRunStartRpRef = useRef(0);
  const lastSyncedUidRef = useRef<string | null>(null);
  const profileSyncPromiseRef = useRef<{ uid: string; promise: Promise<void> } | null>(null);

  useEffect(() => {
    return () => {
      if (enterTimerRef.current !== null) {
        window.clearTimeout(enterTimerRef.current);
      }
      if (exitTitleTimerRef.current !== null) {
        window.clearTimeout(exitTitleTimerRef.current);
      }
    };
  }, []);

  const enqueueProgressionToasts = useCallback((items: ProgressionToastItem[]) => {
    if (items.length === 0) return;
    setProgressionToasts((prev) => [...prev, ...items].slice(-4));
    items.forEach((toast, idx) => {
      window.setTimeout(() => {
        setProgressionToasts((prev) => prev.filter((t) => t.key !== toast.key));
      }, 4500 + idx * 350);
    });
  }, []);

  useEffect(() => {
    void recordGameVisit();
  }, []);

  const livePresencePayloadRef = useRef<LivePresenceInput | null>(null);

  // Event-driven live player presence reporting (fires only on real state/mode/scale changes)
  useEffect(() => {
    const isLobby = gameState === 'TITLE_MENU';
    const isLoadingEh = gameState === 'EVENT_HORIZON_LOADING';

    const presenceStatus: LivePresenceStatus = isLobby
      ? 'lobby'
      : gameState === 'PAUSED'
      ? 'paused'
      : gameState === 'GAME_OVER'
      ? 'gameover'
      : 'playing';

    const presenceMode: LivePresenceMode = isLobby
      ? 'lobby'
      : isLoadingEh || mode === 'event_horizon'
      ? 'event_horizon'
      : mode === 'endless'
      ? 'foam'
      : 'classic';

    const presenceCategory: PromptCategory =
      presenceMode === 'event_horizon' ? 'all' : category;
    const presenceExponent = isLobby || isLoadingEh ? 0 : scaleExponent;
    const presenceScaleLabel =
      isLobby || isLoadingEh ? '1 km' : formatQuantumScale(scaleExponent).shortText;

    const playerName =
      researcherProfile?.displayName ||
      currentUser?.displayName ||
      buildGuestPresenceName(getLiveSessionId());

    const payload: LivePresenceInput = {
      uid: currentUser?.uid ?? null,
      playerName,
      status: presenceStatus,
      mode: presenceMode,
      category: presenceCategory,
      scaleLabel: presenceScaleLabel,
      scaleExponent: presenceExponent,
    };
    livePresencePayloadRef.current = payload;

    const debounceMs = isLobby ? 500 : 250;
    const timer = window.setTimeout(() => {
      void publishLivePresence(payload);
    }, debounceMs);

    return () => window.clearTimeout(timer);
  }, [
    gameState,
    mode,
    category,
    scaleExponent,
    currentUser?.uid,
    currentUser?.displayName,
    researcherProfile?.displayName,
  ]);

  // Mark session offline cleanly on page exit (and restore on bfcache pageshow)
  useEffect(() => {
    const handleExit = () => {
      void markLivePresenceOffline();
    };
    const handlePageShow = (event: PageTransitionEvent) => {
      if (event.persisted) {
        resetLivePresenceExitState();
        if (livePresencePayloadRef.current) {
          void publishLivePresence(livePresencePayloadRef.current);
        }
      }
    };
    window.addEventListener('pagehide', handleExit);
    window.addEventListener('beforeunload', handleExit);
    window.addEventListener('pageshow', handlePageShow);
    return () => {
      window.removeEventListener('pagehide', handleExit);
      window.removeEventListener('beforeunload', handleExit);
      window.removeEventListener('pageshow', handlePageShow);
    };
  }, []);

  const syncAuthenticatedUser = useCallback(async (user: User): Promise<void> => {
    if (!user.emailVerified) return;
    if (lastSyncedUidRef.current === user.uid) return;
    if (profileSyncPromiseRef.current?.uid === user.uid) {
      return profileSyncPromiseRef.current.promise;
    }

    setCurrentUser(user);
    setAuthBusy(true);

    const syncPromise = (async () => {
      try {
        const cloudProfile = await loadOrCreateResearcherProfile(user);
        const retro = evaluateProgressionUnlocks(cloudProfile);
        let finalProfile = cloudProfile;
        if (
          retro.newlyUnlockedTrophies.length > 0 ||
          retro.newlyUnlockedAchievements.length > 0
        ) {
          const nextXp = cloudProfile.xp + retro.bonusXpGranted;
          const nextLvl = getLevelStateFromTotalXp(nextXp);
          const prevAuto = getHighestUnlockedTitle({
            highestTier: cloudProfile.highestTier,
            level: cloudProfile.level,
          });
          const nextAuto = getHighestUnlockedTitle({
            highestTier: cloudProfile.highestTier,
            level: nextLvl.level,
          });
          finalProfile = {
            ...cloudProfile,
            xp: nextXp,
            level: nextLvl.level,
            equippedTitle:
              cloudProfile.equippedTitle === prevAuto ? nextAuto : cloudProfile.equippedTitle,
            unlockedRanks: retro.nextUnlockedRanks,
            unlockedAchievements: retro.nextUnlockedAchievements,
          };
          void syncResearcherProgression(finalProfile).catch((err) => {
            console.error('Retroactive progression sync error:', err);
          });
        }
        lastSyncedUidRef.current = user.uid;
        clearGuestSessionStorage();
        setGuestXp(0);
        setGuestProgression({
          unlockedRanks: [],
          unlockedAchievements: [],
          progressionStats: sanitizeProgressionStats(undefined),
          guestXp: 0,
        });
        setResearcherProfile(finalProfile);
        const serverDailyClaimMs = Math.max(0, Math.floor(Number(finalProfile.lastDailyCoinClaimAtMs ?? 0)));
        saveLocalDailyCoinClaimMs(user.uid, serverDailyClaimMs);
        setDailyCoinCachedMs(serverDailyClaimMs);
        setDailyCoinError(null);
        const serverMysteryClaimed = Boolean(finalProfile.mysteryRewardClaimed);
        saveLocalMysteryRewardClaimed(user.uid, serverMysteryClaimed);
        setMysteryRewardCachedClaimed(serverMysteryClaimed);
        setMysteryRewardError(null);
        setDailyNotiDismissed(false);
        setQuantaLoginModalOpen(false);
        setAuthNotice(null);
        setStats({
          totalRuns: finalProfile.stats.totalRuns,
          bestClassicExponent: finalProfile.stats.bestClassicExponent,
          bestEndlessExponent: finalProfile.stats.bestEndlessExponent,
          totalPlanckHits: finalProfile.stats.totalPlanckHits,
          totalQuarkCuts: finalProfile.stats.totalQuarkCuts,
          seenPromptIds: finalProfile.seenPromptIds,
          recentRuns: finalProfile.recentRuns,
        });
        setEhLocalState({
          rankStep: finalProfile.ehRankStep ?? 0,
          rp: finalProfile.ehRp ?? 0,
          lastPlayedAtMs: finalProfile.ehLastPlayedAtMs ?? 0,
          runs: finalProfile.ehRuns ?? 0,
        });
        setEhLiveStep(finalProfile.ehRankStep ?? 0);
        setEhLiveRp(finalProfile.ehRp ?? 0);
        if (isValidThemeSkin(finalProfile.themeSkin)) {
          setThemeSkin(finalProfile.themeSkin);
          applyThemeSkinToRoot(finalProfile.themeSkin);
          saveLocalThemeSkin(finalProfile.themeSkin);
        }
        setLastXpSummary(null);
        setLastEhSummary(null);
      } catch (err) {
        console.error('Failed to load Researcher Profile:', err);
        const failure = parseAuthFailure(err);
        if (failure) {
          setAuthNotice(failure);
        }
      } finally {
        if (profileSyncPromiseRef.current?.uid === user.uid) {
          profileSyncPromiseRef.current = null;
        }
        setAuthBusy(false);
      }
    })();

    profileSyncPromiseRef.current = { uid: user.uid, promise: syncPromise };
    return syncPromise;
  }, []);

  // Sync Firebase Google Auth Player Session & Cloud Save Profile
  useEffect(() => {
    let active = true;

    const unsub = onAuthStateChanged(auth, (user) => {
      if (!active) return;
      if (!user || !user.emailVerified) {
        const hadSyncedUser = lastSyncedUidRef.current !== null;
        lastSyncedUidRef.current = null;
        setCurrentUser(null);
        setResearcherProfile(null);
        setResearcherCardOpen(false);
        setDailyCoinCachedMs(0);
        setDailyCoinError(null);
        setMysteryRewardError(null);
        setDailyCoinNotice(null);
        setDailyNotiDismissed(false);
        if (hadSyncedUser) {
          clearGuestSessionStorage();
          setStats(createEmptyStats());
          setGuestXp(0);
          setGuestProgression({
            unlockedRanks: [],
            unlockedAchievements: [],
            progressionStats: sanitizeProgressionStats(undefined),
            guestXp: 0,
          });
          setEhLocalState(createDefaultEventHorizonState());
          setEhLiveStep(0);
          setEhLiveRp(0);
          setLastXpSummary(null);
          setLastEhSummary(null);
        }
        return;
      }
      void syncAuthenticatedUser(user);
    });

    return () => {
      active = false;
      unsub();
    };
  }, [syncAuthenticatedUser]);

  const handlePlayerLogin = useCallback(async () => {
    setAuthNotice(null);
    if (isInAppBrowser()) {
      setAuthNotice({ kind: 'in_app_browser', code: 'auth/in-app-browser' });
      return;
    }
    setAuthBusy(true);
    try {
      const cred = await signInWithGoogle();
      if (cred?.user && cred.user.emailVerified) {
        await syncAuthenticatedUser(cred.user);
      }
    } catch (err) {
      const failure = parseAuthFailure(err);
      if (failure) {
        console.error('Player sign-in error:', err);
        setAuthNotice(failure);
      }
    } finally {
      setAuthBusy(false);
    }
  }, [syncAuthenticatedUser]);

  const handleClaimWelcomeQuanta = useCallback(async () => {
    if (!currentUser || !researcherProfile || researcherProfile.quantaWelcomeClaimed || quantaClaimBusy) {
      return;
    }
    setQuantaClaimBusy(true);
    try {
      const res = await claimWelcomeQuantaCoins(currentUser.uid);
      setResearcherProfile((prev) =>
        prev
          ? {
              ...prev,
              quantaCoins: res.quantaCoins,
              quantaWelcomeClaimed: true,
            }
          : null
      );
    } catch (err) {
      console.error('Failed to claim welcome Quanta Coin:', err);
    } finally {
      setQuantaClaimBusy(false);
    }
  }, [currentUser, researcherProfile, quantaClaimBusy]);

  // Cross-tab sync for daily free Quanta Coin claim timestamp via localStorage
  useEffect(() => {
    const uid = currentUser?.uid;
    if (!uid) return;
    const storageKey = getDailyCoinStorageKey(uid);
    const handleStorage = (e: StorageEvent) => {
      if (e.key !== storageKey) return;
      const nextMs = Math.max(0, Math.floor(Number(e.newValue ?? 0)));
      if (!Number.isFinite(nextMs) || nextMs <= 0) return;
      setDailyCoinCachedMs((prev) => Math.max(prev, nextMs));
      setResearcherProfile((prev) =>
        prev
          ? {
              ...prev,
              lastDailyCoinClaimAtMs: Math.max(prev.lastDailyCoinClaimAtMs ?? 0, nextMs),
            }
          : null
      );
      setDailyNotiDismissed(true);
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, [currentUser?.uid]);

  // Cross-tab sync for Mystery Free Reward claim flag via localStorage
  useEffect(() => {
    const uid = currentUser?.uid;
    if (!uid) {
      setMysteryRewardCachedClaimed(false);
      return;
    }
    const storageKey = getMysteryRewardStorageKey(uid);
    const handleStorage = (e: StorageEvent) => {
      if (e.key !== storageKey || e.newValue !== '1') return;
      setMysteryRewardCachedClaimed(true);
      setResearcherProfile((prev) =>
        prev ? { ...prev, mysteryRewardClaimed: true } : null
      );
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, [currentUser?.uid]);

  // Auto-dismiss transient daily coin feedback toast
  useEffect(() => {
    if (!dailyCoinNotice) return;
    const timer = window.setTimeout(() => {
      setDailyCoinNotice(null);
    }, 4500);
    return () => window.clearTimeout(timer);
  }, [dailyCoinNotice]);

  const effectiveDailyCoinLastClaimMs = researcherProfile
    ? Math.max(researcherProfile.lastDailyCoinClaimAtMs ?? 0, dailyCoinCachedMs)
    : 0;

  const handleClaimDailyQuanta = useCallback(async () => {
    if (!currentUser) {
      const msg = getDailyClaimErrorMessage('unauthenticated', language);
      console.error('[DailyReward Error]', {
        authUid: auth.currentUser?.uid ?? null,
        path: null,
        errorCode: 'unauthenticated',
        errorMessage: 'currentUser is null in App.tsx',
      });
      setDailyCoinError({ code: 'unauthenticated', message: msg });
      setDailyCoinNotice({ type: 'error', message: msg });
      return null;
    }
    if (!researcherProfile) {
      const msg = getDailyClaimErrorMessage('profile-not-found', language);
      console.error('[DailyReward Error]', {
        authUid: auth.currentUser?.uid ?? null,
        path: `users/${currentUser.uid}`,
        errorCode: 'profile-not-found',
        errorMessage: 'researcherProfile is null in App.tsx',
      });
      setDailyCoinError({ code: 'profile-not-found', message: msg });
      setDailyCoinNotice({ type: 'error', message: msg });
      return null;
    }
    if (dailyCoinClaimBusy) {
      return null;
    }
    setDailyCoinClaimBusy(true);
    setDailyCoinError(null);
    setDailyCoinNotice(null);
    try {
      const res = await claimDailyQuantaCoins(currentUser.uid);
      setDailyCoinError(null);
      setDailyCoinCachedMs((prev) => Math.max(prev, res.lastDailyCoinClaimAtMs));
      setResearcherProfile((prev) =>
        prev
          ? {
              ...prev,
              quantaCoins: res.quantaCoins,
              lastDailyCoinClaimAtMs: res.lastDailyCoinClaimAtMs,
            }
          : null
      );
      if (res.claimed) {
        setDailyNotiDismissed(true);
        soundEngine.playTierSound('rare');
        setDailyCoinNotice({
          type: 'success',
          message:
            language === 'th'
              ? `รับฟรี +${DAILY_QUANTA_COIN_AMOUNT} Quanta Coin สำเร็จแล้ว!`
              : language === 'zh'
              ? `已成功领取 +${DAILY_QUANTA_COIN_AMOUNT} 量子币！`
              : `Claimed +${DAILY_QUANTA_COIN_AMOUNT} free Quanta Coin!`,
        });
      } else {
        setDailyNotiDismissed(true);
        const cooldownMsg = getDailyClaimErrorMessage('cooldown', language, res.remainingMs);
        setDailyCoinNotice({
          type: 'warning',
          message: cooldownMsg,
        });
      }
      return {
        claimed: res.claimed,
        reason: res.reason,
        quantaCoins: res.quantaCoins,
        remainingMs: res.remainingMs,
      };
    } catch (err) {
      const apiErr = extractShopApiError(err);
      const errTag = formatShopErrorTag(apiErr);
      console.error('[App DailyReward Error]', {
        authUid: auth.currentUser?.uid ?? null,
        targetUid: currentUser.uid,
        endpoint: '/api/shop/claim-daily',
        status: apiErr.status ?? null,
        errorCode: apiErr.code,
        errorMessage: apiErr.message,
      });
      setDailyCoinError(apiErr);
      setDailyCoinNotice({
        type: 'error',
        message: `${getDailyClaimErrorMessage(apiErr.code, language)} [${errTag}]: ${apiErr.message}`,
      });
      throw err;
    } finally {
      setDailyCoinClaimBusy(false);
    }
  }, [currentUser, researcherProfile, dailyCoinClaimBusy, language]);

  const handlePurchaseShopItem = useCallback(
    async (itemId: ShopItemId) => {
      if (!currentUser || !researcherProfile) {
        return {
          purchased: false,
          reason: 'insufficient_coins' as const,
          quantaCoins: 0,
        };
      }
      const res = await purchaseShopItem(currentUser.uid, itemId);
      setResearcherProfile((prev) =>
        prev
          ? {
              ...prev,
              quantaCoins: res.quantaCoins,
              ownedShopItems: res.ownedShopItems,
            }
          : null
      );
      if (res.purchased) {
        soundEngine.playTierSound('krillion');
      } else {
        soundEngine.playTierSound('miss');
      }
      return {
        purchased: res.purchased,
        reason: res.reason,
        quantaCoins: res.quantaCoins,
      };
    },
    [currentUser, researcherProfile]
  );

  const handleEquipShopItem = useCallback(
    async (itemId: ShopItemId) => {
      if (!currentUser || !researcherProfile) return;
      const isEquipped =
        itemId === SHOP_AVATAR_ID
          ? researcherProfile.selectedAvatar === SHOP_AVATAR_ID
          : itemId === SHOP_FRAME_ID
          ? researcherProfile.selectedFrame === SHOP_FRAME_ID
          : researcherProfile.equippedTitle === SHOP_TITLE_ID;
      const nextAvatar =
        itemId === SHOP_AVATAR_ID
          ? isEquipped
            ? 'scientist_01'
            : SHOP_AVATAR_ID
          : researcherProfile.selectedAvatar;
      const nextFrame =
        itemId === SHOP_FRAME_ID
          ? isEquipped
            ? 'standard_steel'
            : SHOP_FRAME_ID
          : researcherProfile.selectedFrame;
      const nextTitle =
        itemId === SHOP_TITLE_ID
          ? isEquipped
            ? getHighestUnlockedTitle(researcherProfile)
            : SHOP_TITLE_ID
          : researcherProfile.equippedTitle;

      await saveResearcherCustomization(researcherProfile.uid, {
        displayName: researcherProfile.displayName,
        selectedAvatar: nextAvatar,
        selectedFrame: nextFrame,
        equippedTitle: nextTitle,
      });

      const updated: ResearcherProfile = {
        ...researcherProfile,
        selectedAvatar: nextAvatar,
        selectedFrame: nextFrame,
        equippedTitle: nextTitle,
      };
      setResearcherProfile(updated);
      soundEngine.playTierSound('rare');
      void syncLeaderboardProfile(currentUser, updated).catch((err) => {
        console.error('Leaderboard profile sync error:', err);
      });
    },
    [currentUser, researcherProfile]
  );

  const handleClaimMysteryReward = useCallback(async () => {
    if (!currentUser || !researcherProfile || mysteryRewardClaimBusy) {
      return null;
    }
    setMysteryRewardClaimBusy(true);
    setMysteryRewardError(null);
    try {
      const res = await claimMysteryReward(currentUser.uid);
      setMysteryRewardError(null);
      if (res.mysteryRewardClaimed) {
        setMysteryRewardCachedClaimed(true);
        setResearcherProfile((prev) =>
          prev ? { ...prev, mysteryRewardClaimed: true } : null
        );
      }
      if (res.claimed) {
        soundEngine.playTierSound('krillion');
      }
      return res;
    } catch (err) {
      const apiErr = extractShopApiError(err);
      console.error('[App MysteryReward Error]', {
        authUid: auth.currentUser?.uid ?? null,
        targetUid: currentUser.uid,
        endpoint: '/api/shop/claim-mystery',
        status: apiErr.status ?? null,
        errorCode: apiErr.code,
        errorMessage: apiErr.message,
      });
      setMysteryRewardError(apiErr);
      throw err;
    } finally {
      setMysteryRewardClaimBusy(false);
    }
  }, [currentUser, researcherProfile, mysteryRewardClaimBusy]);

  const handleToggleGoldTitle = useCallback(async () => {
    if (!currentUser || !researcherProfile) return;
    if (!researcherProfile.mysteryRewardClaimed && !mysteryRewardCachedClaimed) return;
    const isEquipped = researcherProfile.equippedTitle === MYSTERY_GOLD_TITLE_ID;
    const nextTitle = isEquipped
      ? getHighestUnlockedTitle(researcherProfile)
      : MYSTERY_GOLD_TITLE_ID;

    await saveResearcherCustomization(researcherProfile.uid, {
      displayName: researcherProfile.displayName,
      selectedAvatar: researcherProfile.selectedAvatar,
      selectedFrame: researcherProfile.selectedFrame,
      equippedTitle: nextTitle,
    });

    const updated: ResearcherProfile = {
      ...researcherProfile,
      mysteryRewardClaimed: true,
      equippedTitle: nextTitle,
    };
    setResearcherProfile(updated);
    soundEngine.playTierSound('rare');
    void syncLeaderboardProfile(currentUser, updated).catch((err) => {
      console.error('Leaderboard profile sync error:', err);
    });
  }, [currentUser, researcherProfile, mysteryRewardCachedClaimed]);

  const handleClaimChristmasPack = useCallback(async () => {
    if (!currentUser || !researcherProfile || christmasPackClaimBusy) {
      return null;
    }
    setChristmasPackClaimBusy(true);
    setChristmasPackError(null);
    try {
      const res = await claimChristmasPack(currentUser.uid);
      setChristmasPackError(null);
      setResearcherProfile((prev) =>
        prev
          ? {
              ...prev,
              ownedShopItems: res.ownedShopItems,
              quantaCoins: res.quantaCoins,
            }
          : null
      );
      if (res.claimed) {
        soundEngine.playTierSound('rare');
      }
      return res;
    } catch (err) {
      const apiErr = extractShopApiError(err);
      console.error('[App ChristmasPack Error]', {
        authUid: auth.currentUser?.uid ?? null,
        targetUid: currentUser.uid,
        endpoint: '/api/shop/claim-christmas',
        status: apiErr.status ?? null,
        errorCode: apiErr.code,
        errorMessage: apiErr.message,
      });
      setChristmasPackError(apiErr);
      throw err;
    } finally {
      setChristmasPackClaimBusy(false);
    }
  }, [currentUser, researcherProfile, christmasPackClaimBusy]);

  const handleEquipChristmasItem = useCallback(
    async (itemId: ChristmasPackItemId) => {
      if (!currentUser || !researcherProfile) return;
      if (!researcherProfile.ownedShopItems?.includes(itemId)) return;
      const isEquipped =
        itemId === CHRISTMAS_AVATAR_ID
          ? researcherProfile.selectedAvatar === CHRISTMAS_AVATAR_ID
          : itemId === CHRISTMAS_FRAME_ID
          ? researcherProfile.selectedFrame === CHRISTMAS_FRAME_ID
          : researcherProfile.equippedTitle === CHRISTMAS_TITLE_ID;
      const nextAvatar =
        itemId === CHRISTMAS_AVATAR_ID
          ? isEquipped
            ? 'scientist_01'
            : CHRISTMAS_AVATAR_ID
          : researcherProfile.selectedAvatar;
      const nextFrame =
        itemId === CHRISTMAS_FRAME_ID
          ? isEquipped
            ? 'standard_steel'
            : CHRISTMAS_FRAME_ID
          : researcherProfile.selectedFrame;
      const nextTitle =
        itemId === CHRISTMAS_TITLE_ID
          ? isEquipped
            ? getHighestUnlockedTitle(researcherProfile)
            : CHRISTMAS_TITLE_ID
          : researcherProfile.equippedTitle;

      await saveResearcherCustomization(researcherProfile.uid, {
        displayName: researcherProfile.displayName,
        selectedAvatar: nextAvatar,
        selectedFrame: nextFrame,
        equippedTitle: nextTitle,
      });

      const updated: ResearcherProfile = {
        ...researcherProfile,
        selectedAvatar: nextAvatar,
        selectedFrame: nextFrame,
        equippedTitle: nextTitle,
      };
      setResearcherProfile(updated);
      soundEngine.playTierSound('rare');
      void syncLeaderboardProfile(currentUser, updated).catch((err) => {
        console.error('Leaderboard profile sync error:', err);
      });
    },
    [currentUser, researcherProfile]
  );

  const handlePlayerSignOut = useCallback(async () => {
    const prevUid = currentUser?.uid ?? lastSyncedUidRef.current;
    setAuthBusy(true);
    try {
      await markLivePresenceOffline();
      rotateLiveSessionId();
      await signOutGoogle();
      lastSyncedUidRef.current = null;
      clearGuestSessionStorage();
      if (prevUid) {
        clearUserLocalCache(prevUid);
      }
      setCurrentUser(null);
      setResearcherProfile(null);
      setResearcherCardOpen(false);
      setDailyCoinCachedMs(0);
      setDailyCoinError(null);
      setMysteryRewardError(null);
      setChristmasPackError(null);
      setDailyCoinNotice(null);
      setDailyNotiDismissed(false);
      setAuthNotice(null);
      setStats(createEmptyStats());
      setGuestXp(0);
      setGuestProgression({
        unlockedRanks: [],
        unlockedAchievements: [],
        progressionStats: sanitizeProgressionStats(undefined),
        guestXp: 0,
      });
      setEhLocalState(createDefaultEventHorizonState());
      setEhLiveStep(0);
      setEhLiveRp(0);
      setLastXpSummary(null);
      setLastEhSummary(null);
    } finally {
      setAuthBusy(false);
    }
  }, [currentUser?.uid]);

  // Authoritative Event Horizon Rank/RP/Cooldown: strictly cloud profile when signed in, localStorage for Guest
  const effectiveEhRankStep = researcherProfile
    ? researcherProfile.ehRankStep ?? 0
    : ehLocalState.rankStep;
  const effectiveEhRp = researcherProfile
    ? researcherProfile.ehRp ?? 0
    : ehLocalState.rp;
  const effectiveEhRuns = researcherProfile
    ? researcherProfile.ehRuns ?? 0
    : ehLocalState.runs;
  const effectiveEhLastPlayedAtMs = researcherProfile
    ? researcherProfile.ehLastPlayedAtMs ?? 0
    : ehLocalState.lastPlayedAtMs;

  // Sync mute state to audio synth
  useEffect(() => {
    soundEngine.setMuted(muted);
  }, [muted]);

  // Apply themeSkin attribute to root element and persist user preferences
  useEffect(() => {
    applyThemeSkinToRoot(themeSkin);
  }, [themeSkin]);

  // Sync active UI language to document root for optimal script typography & line-breaking
  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = language;
    }
  }, [language]);

  useEffect(() => {
    const standardMode: 'classic' | 'endless' =
      mode === 'event_horizon' ? lastStandardModeRef.current : mode;
    if (mode !== 'event_horizon') {
      lastStandardModeRef.current = mode;
    }
    savePrefs({
      language,
      muted,
      showPromptTranslation: showTranslation,
      mode: standardMode,
      category,
      timerSetting,
      themeSkin,
      hideSeenPrompts,
    });
  }, [language, muted, showTranslation, mode, category, timerSetting, themeSkin, hideSeenPrompts]);

  const handleChangeThemeSkin = useCallback(
    (nextSkin: ThemeSkinId) => {
      if (!isValidThemeSkin(nextSkin)) return;
      setThemeSkin(nextSkin);
      applyThemeSkinToRoot(nextSkin);
      saveLocalThemeSkin(nextSkin);
      if (currentUser && researcherProfile) {
        setResearcherProfile((prev) => (prev ? { ...prev, themeSkin: nextSkin } : null));
        void saveResearcherThemeSkin(currentUser.uid, nextSkin).catch((err) => {
          console.error('Theme skin cloud sync error:', err);
        });
      }
    },
    [currentUser, researcherProfile]
  );

  const handleResetMyEventHorizonCooldown = useCallback(async () => {
    setEhLocalState((prev) => ({ ...prev, lastPlayedAtMs: 0 }));
    if (researcherProfile) {
      setResearcherProfile((prev) =>
        prev ? { ...prev, ehLastPlayedAtMs: 0 } : null
      );
      await updateCloudEventHorizonCooldown(researcherProfile.uid, 0);
    } else {
      resetLocalEventHorizonCooldown();
    }
    setLastEhSummary((prev) =>
      prev ? { ...prev, cooldownLastPlayedAtMs: 0 } : prev
    );
  }, [researcherProfile]);

  const startNewRun = useCallback(
    (overrideMode?: GameMode, overrideCategory?: PromptCategory, overrideTimer?: TimerSetting) => {
      if (isStartingTransitionRef.current) return;
      void recordGameVisit();
      const rawMode = overrideMode ?? mode;
      const activeMode: GameMode =
        rawMode === 'event_horizon' ? lastStandardModeRef.current : rawMode;
      const activeCat = overrideCategory ?? category;
      const activeTimer =
        activeMode === 'endless'
          ? QUANTUM_FOAM_TIME_LIMIT_SEC
          : overrideTimer ?? timerSetting;
      if (mode === 'event_horizon') {
        setMode(activeMode);
      }

      // 1. Authoritative seenPromptIds: from Firestore profile if logged in, or local guest stats
      const baseSeenIds = researcherProfile
        ? researcherProfile.seenPromptIds
        : stats.seenPromptIds;
      const activeShownIds = promptQueue.slice(0, promptIndex + 1).map((p) => p.id);
      const effectiveSeen = appendSeenIdsOrdered(baseSeenIds, activeShownIds);

      // 2. Strict non-repeating sampling with realistic scale progression (km -> m -> cm -> mm -> µm -> nm -> subatomic)
      const count = CLASSIC_COUNT;
      const selection = selectQuantumPromptsStrict(activeCat, count, effectiveSeen, {
        hideSeenPrompts,
      });

      // 3. If pool reached 100% completion or Hide Seen fallback triggered, notify player
      if (selection.poolResetTriggered) {
        const title = selection.fallbackTriggered
          ? language === 'th'
            ? 'สุ่มโจทย์เดิมเสริมอัตโนมัติ'
            : language === 'zh'
            ? '自动补充已见题目'
            : 'AUTO-FILLING SEEN PROMPTS'
          : undefined;
        const msg = selection.fallbackTriggered
          ? language === 'th'
            ? 'โจทย์ใหม่ในหมวดนี้หมดแล้ว กำลังสุ่มโจทย์เดิมมาเสริม'
            : language === 'zh'
            ? '该分类新题已用完，正在随机补充已做过的题目'
            : 'No new prompts left in this category — filling with seen prompts'
          : language === 'th'
          ? 'ปลดล็อกคลังคำถามครบ 100% ของหมวดนี้แล้ว — รีเซ็ตรอบใหม่'
          : language === 'zh'
          ? '本领域题库已 100% 解锁 — 已为您重置开启新一轮循环！'
          : '100% of this category unlocked — resetting for a fresh cycle!';
        setPoolResetNotice({ title, message: msg, key: Date.now() });
        soundEngine.playStreakActivate(2);
      }

      // 4. Update seen prompt IDs in stats & Firestore profile (isolated from Guest storage when signed in)
      const firstPickedId = selection.prompts.length > 0 ? [selection.prompts[0].id] : [];
      const nextSeen = appendSeenIdsOrdered(selection.updatedSeenIds, firstPickedId);
      if (researcherProfile) {
        setStats((prev) => ({ ...prev, seenPromptIds: nextSeen }));
        setResearcherProfile((prev) =>
          prev ? { ...prev, seenPromptIds: nextSeen } : null
        );
        void updateCloudSeenPrompts(researcherProfile.uid, nextSeen).catch((err) => {
          console.error('Cloud seen prompts update error:', err);
        });
      } else {
        setStats((prev) => setCustomSeenPrompts(prev, nextSeen));
      }

      roundLockedRef.current = false;
      verifyingRef.current = false;
      setIsVerifyingAnswer(false);
      diveHandledRef.current = false;
      questionElapsedMsRef.current = 0;
      questionLastTickTsRef.current = null;
      runBonusXpRef.current = 0;
      setLastEhSummary(null);
      setPromptQueue(selection.prompts);
      setPromptIndex(0);
      setResults([]);
      setScaleExponent(0);
      setShrinkStartExponent(0);
      setTotalPoints(0);
      setCoherence(3);
      setTimeLeft(activeTimer);
      setWrongAttempts([]);
      setSpellingSuggestions([]);
      setShakeTrigger(0);
      setIsNewBest(false);
      setQuantumStreak(0);
      setDiveDirection('idle');
      setFoamGlitchPulse(0);
      soundEngine.playShrinkStart();

      const prefersReducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const fromTitle = gameState === 'TITLE_MENU';

      if (enterTimerRef.current !== null) {
        window.clearTimeout(enterTimerRef.current);
        enterTimerRef.current = null;
      }
      if (exitTitleTimerRef.current !== null) {
        window.clearTimeout(exitTitleTimerRef.current);
        exitTitleTimerRef.current = null;
      }

      if (prefersReducedMotion) {
        isStartingTransitionRef.current = false;
        setExitingTitleState(null);
        setGameState('PLAYING');
      } else {
        isStartingTransitionRef.current = true;
        if (fromTitle) {
          const scrollY = typeof window !== 'undefined' ? window.scrollY : 0;
          setExitingTitleState({ scrollY });
          if (scrollY > 0) {
            window.scrollTo(0, 0);
          }
          exitTitleTimerRef.current = window.setTimeout(() => {
            exitTitleTimerRef.current = null;
            setExitingTitleState(null);
          }, 300);
        } else {
          setExitingTitleState(null);
        }
        setGameState('ENTERING');
        const settleMs = fromTitle ? 560 : 480;
        enterTimerRef.current = window.setTimeout(() => {
          enterTimerRef.current = null;
          isStartingTransitionRef.current = false;
          setGameState('PLAYING');
        }, settleMs);
      }
    },
    [
      gameState,
      mode,
      category,
      timerSetting,
      stats.seenPromptIds,
      researcherProfile,
      promptQueue,
      promptIndex,
      language,
      hideSeenPrompts,
    ]
  );

  const startEventHorizonRun = useCallback(async () => {
    if (isStartingTransitionRef.current) return;
    void recordGameVisit();
    const cooldownMs = getEventHorizonCooldownRemainingMs(effectiveEhLastPlayedAtMs);
    if (cooldownMs > 0) return;

    if (mode !== 'event_horizon') {
      lastStandardModeRef.current = mode;
    }

    setEhGenerationError(null);
    setGameState('EVENT_HORIZON_LOADING');

    try {
      const { prompts: liveQuestions } = await generateEventHorizonQuestions(language);

      // Lock 12h cooldown in Firestore when signed in, or localStorage for Guest
      const nowMs = Date.now();
      const nextLocalEh: LocalEventHorizonState = {
        rankStep: effectiveEhRankStep,
        rp: effectiveEhRp,
        lastPlayedAtMs: nowMs,
        runs: effectiveEhRuns,
      };
      setEhLocalState(nextLocalEh);

      if (researcherProfile) {
        setResearcherProfile((prev) =>
          prev ? { ...prev, ehLastPlayedAtMs: nowMs } : null
        );
        void updateCloudEventHorizonCooldown(researcherProfile.uid, nowMs).catch((err) => {
          console.error('Failed to lock cloud Event Horizon cooldown:', err);
        });
      } else {
        saveLocalEventHorizonState(nextLocalEh);
      }

      ehRunStartStepRef.current = effectiveEhRankStep;
      ehRunStartRpRef.current = effectiveEhRp;
      setEhLiveStep(effectiveEhRankStep);
      setEhLiveRp(effectiveEhRp);
      setEhRunNetRp(0);
      setEhRpFeedback(null);
      setLastEhSummary(null);

      roundLockedRef.current = false;
      verifyingRef.current = false;
      setIsVerifyingAnswer(false);
      diveHandledRef.current = false;
      ehElapsedMsRef.current = 0;
      ehLastTickTsRef.current = null;
      ehLastHeartbeatSecRef.current = 6;
      questionElapsedMsRef.current = 0;
      questionLastTickTsRef.current = null;
      runBonusXpRef.current = 0;

      setMode('event_horizon');
      setPromptQueue(liveQuestions);
      setPromptIndex(0);
      setResults([]);
      setScaleExponent(0);
      setShrinkStartExponent(0);
      setTotalPoints(0);
      setCoherence(3);
      setTimeLeft(EVENT_HORIZON_TIME_LIMIT_SEC);
      setWrongAttempts([]);
      setSpellingSuggestions([]);
      setShakeTrigger(0);
      setIsNewBest(false);
      setQuantumStreak(0);
      setDiveDirection('idle');
      setFoamGlitchPulse(0);
      soundEngine.playEventHorizonStart();

      const prefersReducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (enterTimerRef.current !== null) {
        window.clearTimeout(enterTimerRef.current);
        enterTimerRef.current = null;
      }
      if (prefersReducedMotion) {
        isStartingTransitionRef.current = false;
        setGameState('PLAYING');
      } else {
        isStartingTransitionRef.current = true;
        setGameState('ENTERING');
        enterTimerRef.current = window.setTimeout(() => {
          enterTimerRef.current = null;
          isStartingTransitionRef.current = false;
          setGameState('PLAYING');
        }, 540);
      }
    } catch (err) {
      console.error('Event Horizon live generation failed:', err);
      setEhGenerationError(
        language === 'th'
          ? 'ไม่สามารถสังเคราะห์คำถามสดจาก Gemini AI ได้ในขณะนี้ (โควตายังไม่ถูกหัก กรุณาลองใหม่)'
          : language === 'zh'
          ? '暂时无法通过 Gemini AI 生成实时异象题目（本次未消耗冷却次数，请重试）。'
          : 'Could not synthesize live Gemini questions right now (cooldown was not consumed).'
      );
    }
  }, [
    effectiveEhLastPlayedAtMs,
    effectiveEhRankStep,
    effectiveEhRp,
    effectiveEhRuns,
    language,
    mode,
    researcherProfile,
  ]);

  const finishRound = useCallback(
    (
      tier: RarityTier,
      userInput: string,
      matchedAnswer: RoundResult['matchedAnswer'],
      autoCorrectedFrom?: string,
      aiReasonEn?: string,
      aiReasonTh?: string,
      answerElapsedSec?: number,
      aiReasonZh?: string,
      answerSource?: RoundResult['answerSource'],
      isNewAiCachedAnswer?: boolean,
      deductFoamLife = false
    ) => {
      if (roundLockedRef.current) return;
      roundLockedRef.current = true;
      verifyingRef.current = false;
      setIsVerifyingAnswer(false);

      const currentPrompt = promptQueue[promptIndex];
      if (!currentPrompt) return;

      const isEh = mode === 'event_horizon';
      const meta = TIER_META[tier];
      const isHighTier = tier === 'rare' || tier === 'deep_cut' || tier === 'krillion';
      const nextStreak = !isEh && isHighTier ? quantumStreak + 1 : 0;
      const streakActive = !isEh && nextStreak >= 2;
      const streakMultiplier = streakActive ? 1.25 : 1;

      let rpDelta: number | undefined;
      let speedMultiplier: number | undefined;
      let speedLabel: string | undefined;

      if (isEh) {
        const isPrestige = ehLiveStep >= 18;
        const usedSec =
          answerElapsedSec !== undefined
            ? answerElapsedSec
            : Math.min(EVENT_HORIZON_TIME_LIMIT_SEC, Math.max(0, ehElapsedMsRef.current / 1000));
        const rpOutcome = calculateEventHorizonRoundRp({
          tier,
          elapsedSec: usedSec,
          isPrestigeStar: isPrestige,
        });
        const transition = applyEventHorizonRpDelta(ehLiveStep, ehLiveRp, rpOutcome.rpDelta);
        rpDelta = transition.appliedDelta;
        speedMultiplier = rpOutcome.speedMultiplier;
        speedLabel = rpOutcome.speedLabel;

        setEhLiveStep(transition.nextStep);
        setEhLiveRp(transition.nextRp);
        setEhRunNetRp((prev) => prev + transition.appliedDelta);
        const savedEh: LocalEventHorizonState = {
          rankStep: transition.nextStep,
          rp: transition.nextRp,
          lastPlayedAtMs: effectiveEhLastPlayedAtMs,
          runs: effectiveEhRuns,
        };
        if (!researcherProfile) {
          saveLocalEventHorizonState(savedEh);
        }
        setEhLocalState(savedEh);
        setEhRpFeedback({
          id: Date.now(),
          rpDelta: transition.appliedDelta,
          speedLabel: rpOutcome.speedLabel,
          tier,
        });
        if (transition.appliedDelta >= 0) {
          soundEngine.playRpGain(rpOutcome.speedMultiplier);
        } else {
          soundEngine.playRpLoss();
        }
      }

      const roundOrdersShrunk = Number((meta.ordersShrunk * streakMultiplier).toFixed(4));
      const basePts = Math.round(meta.points * streakMultiplier);
      const roundPoints = isEh && speedMultiplier ? Math.round(basePts * speedMultiplier) : basePts;

      const roundResult: RoundResult = {
        prompt: currentPrompt,
        userInput,
        matchedAnswer,
        autoCorrectedFrom,
        tier,
        points: roundPoints,
        ordersShrunk: roundOrdersShrunk,
        timeRemaining: timeLeft,
        wrongAttempts,
        streakCount: streakActive ? nextStreak : undefined,
        streakMultiplier: streakActive ? streakMultiplier : undefined,
        rpDelta,
        speedMultiplier,
        speedLabel,
        answerElapsedSec,
        aiReasonEn,
        aiReasonTh,
        aiReasonZh,
        answerSource,
        isNewAiCachedAnswer,
      };

      const nextResults = [...results, roundResult];
      const shouldLoseLife =
        tier === 'miss' && (isEh || (mode === 'endless' && deductFoamLife));
      const coherenceAfterRound = shouldLoseLife
        ? Math.max(0, coherence - 1)
        : coherence;
      const isEhCompleteRun =
        isEh && promptIndex + 1 >= promptQueue.length && coherenceAfterRound > 0;

      // Evaluate mid-run Progression & Achievements immediately and fire corner Toasts
      const currentBaseProfile: ResearcherProfile = researcherProfile
        ? researcherProfile
        : (() => {
            const g = createDefaultResearcherProfile('guest', 'Guest');
            const lvl = getLevelStateFromTotalXp(guestXp);
            return {
              ...g,
              xp: guestXp,
              level: lvl.level,
              unlockedRanks: guestProgression.unlockedRanks,
              unlockedAchievements: guestProgression.unlockedAchievements,
              progressionStats: guestProgression.progressionStats,
              stats: {
                ...stats,
                totalCorrect: stats.recentRuns.length * 4,
              },
              ehRankStep: effectiveEhRankStep,
              ehPeakRankStep: Math.max(ehLocalState.rankStep, ehLiveStep),
            };
          })();

      const nextProgressionStats = updateProgressionStatsForRound(
        currentBaseProfile.progressionStats,
        {
          mode,
          language,
          roundResult,
          runResultsSoFar: nextResults,
          coherenceAfterRound,
          timeLimitSec: getEffectiveTimerLimit(mode, timerSetting),
          isEventHorizonCompleteRun: isEhCompleteRun,
        }
      );

      let previewHighestTier = currentBaseProfile.highestTier;
      let runPlanckSoFar = 0;
      let runQuarkSoFar = 0;
      let runCorrectSoFar = 0;
      const previewRarest = [...currentBaseProfile.rarestAnswers];
      const previewRarestKeys = new Set(
        previewRarest.map((item) => `${item.promptId}::${item.answerLabel.toLowerCase()}`)
      );
      for (const prevRes of results) {
        if ((prevRes.tier === 'deep_cut' || prevRes.tier === 'krillion') && prevRes.matchedAnswer) {
          previewRarestKeys.add(
            `${prevRes.prompt.id}::${prevRes.matchedAnswer.label.toLowerCase()}`
          );
        }
      }
      const currentRarestKey =
        (tier === 'deep_cut' || tier === 'krillion') && matchedAnswer
          ? `${currentPrompt.id}::${matchedAnswer.label.toLowerCase()}`
          : null;
      const isNewVaultDiscovery = Boolean(
        currentRarestKey && !previewRarestKeys.has(currentRarestKey)
      );

      for (const r of nextResults) {
        previewHighestTier = pickHigherTier(previewHighestTier, r.tier);
        if (r.tier !== 'miss') runCorrectSoFar += 1;
        if (r.tier === 'krillion') runPlanckSoFar += 1;
        if (r.tier === 'deep_cut') runQuarkSoFar += 1;
        if ((r.tier === 'deep_cut' || r.tier === 'krillion') && r.matchedAnswer) {
          const key = `${r.prompt.id}::${r.matchedAnswer.label.toLowerCase()}`;
          if (!previewRarestKeys.has(key)) {
            previewRarestKeys.add(key);
            previewRarest.unshift({
              promptId: r.prompt.id,
              promptText: r.prompt.prompt,
              answerLabel: r.matchedAnswer.label,
              tier: r.tier,
              sharePct: r.matchedAnswer.sharePct,
              unlockedAtIso: new Date().toISOString(),
            });
          }
        }
      }

      const previewNextExp =
        tier !== 'miss'
          ? scaleExponent + roundOrdersShrunk
          : Math.max(0, scaleExponent - Math.min(scaleExponent, 1.0));
      const nextEhStepAfterRound = isEh
        ? applyEventHorizonRpDelta(
            ehLiveStep,
            ehLiveRp,
            calculateEventHorizonRoundRp({
              tier,
              elapsedSec:
                answerElapsedSec !== undefined
                  ? answerElapsedSec
                  : Math.min(EVENT_HORIZON_TIME_LIMIT_SEC, Math.max(0, ehElapsedMsRef.current / 1000)),
              isPrestigeStar: ehLiveStep >= 18,
            }).rpDelta
          ).nextStep
        : currentBaseProfile.ehRankStep ?? 0;

      const previewProfile: ResearcherProfile = {
        ...currentBaseProfile,
        highestTier: previewHighestTier,
        progressionStats: nextProgressionStats,
        rarestAnswers: previewRarest.slice(0, 150),
        ehRankStep: nextEhStepAfterRound,
        ehPeakRankStep: Math.max(
          currentBaseProfile.ehPeakRankStep ?? 0,
          nextEhStepAfterRound
        ),
        stats: {
          ...currentBaseProfile.stats,
          bestClassicExponent:
            mode === 'classic'
              ? Math.max(currentBaseProfile.stats.bestClassicExponent, previewNextExp)
              : currentBaseProfile.stats.bestClassicExponent,
          bestEndlessExponent:
            mode === 'endless' || isEh
              ? Math.max(currentBaseProfile.stats.bestEndlessExponent, previewNextExp)
              : currentBaseProfile.stats.bestEndlessExponent,
          totalPlanckHits: currentBaseProfile.stats.totalPlanckHits + runPlanckSoFar,
          totalQuarkCuts: currentBaseProfile.stats.totalQuarkCuts + runQuarkSoFar,
          totalCorrect: currentBaseProfile.stats.totalCorrect + runCorrectSoFar,
        },
      };

      const roundEval = evaluateProgressionUnlocks(previewProfile);
      const hasRoundProgressionChange =
        roundEval.newlyUnlockedAchievements.length > 0 ||
        roundEval.newlyUnlockedTrophies.length > 0 ||
        JSON.stringify(nextProgressionStats) !==
          JSON.stringify(currentBaseProfile.progressionStats);

      if (roundEval.bonusXpGranted > 0) {
        runBonusXpRef.current += roundEval.bonusXpGranted;
      }

      const roundToasts: ProgressionToastItem[] = [
        ...roundEval.newlyUnlockedTrophies.map((tId) => buildTrophyToast(tId)),
        ...roundEval.newlyUnlockedAchievements.map((ach) => buildAchievementToast(ach)),
      ];
      if (roundToasts.length > 0) {
        enqueueProgressionToasts(roundToasts);
      }

      if (hasRoundProgressionChange) {
        if (researcherProfile) {
          const nextXp = researcherProfile.xp + roundEval.bonusXpGranted;
          const nextLvl = getLevelStateFromTotalXp(nextXp);
          const prevAuto = getHighestUnlockedTitle({
            highestTier: researcherProfile.highestTier,
            level: researcherProfile.level,
          });
          const nextAuto = getHighestUnlockedTitle({
            highestTier: researcherProfile.highestTier,
            level: nextLvl.level,
          });
          const updatedProfile: ResearcherProfile = {
            ...researcherProfile,
            xp: nextXp,
            level: nextLvl.level,
            equippedTitle:
              researcherProfile.equippedTitle === prevAuto
                ? nextAuto
                : researcherProfile.equippedTitle,
            unlockedRanks: roundEval.nextUnlockedRanks,
            unlockedAchievements: roundEval.nextUnlockedAchievements,
            progressionStats: nextProgressionStats,
          };
          setResearcherProfile(updatedProfile);
          void syncResearcherProgression(updatedProfile).catch((err) => {
            console.error('Mid-run progression sync error:', err);
          });
        } else {
          const nextGuestXp = guestXp + roundEval.bonusXpGranted;
          const nextGuestProg: StoredLocalProgression = {
            unlockedRanks: roundEval.nextUnlockedRanks,
            unlockedAchievements: roundEval.nextUnlockedAchievements,
            progressionStats: nextProgressionStats,
            guestXp: nextGuestXp,
          };
          setGuestXp(nextGuestXp);
          setGuestProgression(nextGuestProg);
          saveLocalProgression('guest', nextGuestProg);
        }
      }

      const unlockedBadgeLabels: Array<{ th: string; en: string; zh: string }> = [
        ...roundEval.newlyUnlockedTrophies.map((tId) => {
          const meta = isApexTrophyId(tId) ? APEX_TROPHIES[tId] : MILESTONE_TROPHIES[tId];
          return {
            th: meta.titleTh,
            en: meta.titleEn,
            zh: meta.titleZh,
          };
        }),
        ...roundEval.newlyUnlockedAchievements.map((ach) => ({
          th: ach.titleTh,
          en: ach.titleEn,
          zh: ach.titleZh,
        })),
      ];
      const enrichedRoundResult: RoundResult = {
        ...roundResult,
        isNewVaultDiscovery,
        roundBonusXp: roundEval.bonusXpGranted > 0 ? roundEval.bonusXpGranted : undefined,
        unlockedBadgeLabels: unlockedBadgeLabels.length > 0 ? unlockedBadgeLabels : undefined,
      };
      const enrichedResults = [...results, enrichedRoundResult];

      setQuantumStreak(nextStreak);
      setResults(enrichedResults);
      setLatestReportContext({
        promptText:
          language === 'zh'
            ? currentPrompt.promptZh || currentPrompt.prompt
            : currentPrompt.prompt,
        userInput: userInput || undefined,
        matchedLabel: matchedAnswer?.label,
        aiReason:
          language === 'th'
            ? aiReasonTh || aiReasonEn || aiReasonZh
            : language === 'zh'
            ? aiReasonZh || aiReasonEn || aiReasonTh
            : aiReasonEn || aiReasonTh || aiReasonZh,
        mode,
        tier,
      });
      setShrinkStartExponent(scaleExponent);
      setTotalPoints((prev) => prev + roundPoints);

      if (tier !== 'miss') {
        setScaleExponent((prev) => prev + roundOrdersShrunk);

        diveHandledRef.current = false;
        shrinkHandledRef.current = false;
        setDiveDirection('down');
        setDiveKey((k) => k + 1);
        soundEngine.playTierSound(tier);
        soundEngine.playScaleDive(roundOrdersShrunk);
        if (streakActive) {
          soundEngine.playStreakActivate(nextStreak);
        }
        setGameState('DIVING');
      } else if (mode === 'endless' || isEh) {
        // Wrong/missed round: red Pixel Glitch Shake + recoil depth back upward 1 step; deduct life only when allowed
        const recoilStep = Math.min(scaleExponent, 1.0);
        const recoiledExp = Math.max(0, Number((scaleExponent - recoilStep).toFixed(4)));
        setScaleExponent(recoiledExp);
        if (shouldLoseLife) {
          setCoherence((prev) => Math.max(0, prev - 1));
        }

        diveHandledRef.current = false;
        shrinkHandledRef.current = false;
        setDiveDirection('recoil_up');
        setDiveKey((k) => k + 1);
        soundEngine.playFoamGlitchRecoil();
        setGameState('DIVING');
      } else {
        shrinkHandledRef.current = false;
        setDiveDirection('idle');
        soundEngine.playTierSound('miss');
        setGameState('SHRINKING');
      }
    },
    [
      promptQueue,
      promptIndex,
      results,
      coherence,
      timeLeft,
      wrongAttempts,
      mode,
      timerSetting,
      scaleExponent,
      quantumStreak,
      ehLiveStep,
      ehLiveRp,
      effectiveEhLastPlayedAtMs,
      effectiveEhRuns,
      effectiveEhRankStep,
      ehLocalState.rankStep,
      language,
      researcherProfile,
      guestXp,
      guestProgression,
      stats,
      enqueueProgressionToasts,
    ]
  );

  // Track per-question active answering time across all modes (pauses during AI verification or Pause)
  useEffect(() => {
    if (gameState === 'PLAYING' && !isVerifyingAnswer) {
      questionLastTickTsRef.current = performance.now();
      return () => {
        if (questionLastTickTsRef.current !== null) {
          questionElapsedMsRef.current += Math.max(
            0,
            performance.now() - questionLastTickTsRef.current
          );
          questionLastTickTsRef.current = null;
        }
      };
    }
    if (questionLastTickTsRef.current !== null) {
      questionElapsedMsRef.current += Math.max(
        0,
        performance.now() - questionLastTickTsRef.current
      );
      questionLastTickTsRef.current = null;
    }
  }, [gameState, isVerifyingAnswer]);

  // Countdown timer during PLAYING (with smooth high-precision 15s clock + freeze during AI verification in Event Horizon)
  useEffect(() => {
    if (gameState !== 'PLAYING') {
      ehLastTickTsRef.current = null;
      return;
    }

    if (mode === 'event_horizon') {
      if (isVerifyingAnswer) {
        ehLastTickTsRef.current = null;
        return;
      }

      ehLastTickTsRef.current = performance.now();
      const intervalId = window.setInterval(() => {
        const now = performance.now();
        const prevTs = ehLastTickTsRef.current ?? now;
        const deltaMs = Math.max(0, now - prevTs);
        ehLastTickTsRef.current = now;
        ehElapsedMsRef.current += deltaMs;

        const remaining = Math.max(
          0,
          EVENT_HORIZON_TIME_LIMIT_SEC - ehElapsedMsRef.current / 1000
        );
        setTimeLeft(remaining);

        if (remaining <= 5 && remaining > 0) {
          const ceilSec = Math.ceil(remaining);
          if (ceilSec < ehLastHeartbeatSecRef.current) {
            ehLastHeartbeatSecRef.current = ceilSec;
            soundEngine.playHeartbeatTick();
          }
        }
      }, 50);

      return () => {
        window.clearInterval(intervalId);
        ehLastTickTsRef.current = null;
      };
    }

    if (getEffectiveTimerLimit(mode, timerSetting) === 0 || isVerifyingAnswer) return;

    const intervalId = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          return 0;
        }
        const next = prev - 1;
        if (next <= 5 && next >= 1) {
          soundEngine.playTick();
        }
        return next;
      });
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [gameState, mode, timerSetting, isVerifyingAnswer]);

  // Trigger Decoherence (Miss) when clock reaches 0
  useEffect(() => {
    const activeLimit = getEffectiveTimerLimit(mode, timerSetting);
    if (gameState === 'PLAYING' && activeLimit > 0 && timeLeft <= 0) {
      finishRound(
        'miss',
        '',
        null,
        undefined,
        mode === 'event_horizon'
          ? 'Time expired (15.0s limit).'
          : mode === 'endless'
          ? 'Time expired (30s limit).'
          : undefined,
        mode === 'event_horizon'
          ? 'หมดเวลา 15 วินาที'
          : mode === 'endless'
          ? 'หมดเวลา 30 วินาที'
          : undefined,
        activeLimit,
        mode === 'event_horizon'
          ? '已超时（15.0 秒限制）。'
          : mode === 'endless'
          ? '已超时（30 秒限制）。'
          : undefined,
        undefined,
        undefined,
        false
      );
    }
  }, [gameState, mode, timerSetting, timeLeft, finishRound]);

  // Esc key to toggle pause or close modals
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (reportModalOpen) {
        setReportModalOpen(false);
        return;
      }
      if (legalModalTab) {
        setLegalModalTab(null);
        return;
      }
      if (leaderboardOpen) {
        setLeaderboardOpen(false);
        return;
      }
      if (researcherCardOpen) {
        setResearcherCardOpen(false);
        return;
      }
      if (adminOpen) {
        setAdminOpen(false);
        return;
      }
      if (gameState === 'TITLE_MENU' && (logbookOpen || guideOpen)) {
        setLogbookOpen(false);
        setGuideOpen(false);
        return;
      }
      if (gameState === 'PLAYING') {
        setGameState('PAUSED');
      } else if (gameState === 'PAUSED') {
        setGameState('PLAYING');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    gameState,
    guideOpen,
    logbookOpen,
    leaderboardOpen,
    adminOpen,
    researcherCardOpen,
    legalModalTab,
    reportModalOpen,
  ]);

  const handleSubmitGuess = async (guess: string) => {
    if (gameState !== 'PLAYING' || roundLockedRef.current || verifyingRef.current) return;
    const currentPrompt = promptQueue[promptIndex];
    if (!currentPrompt) return;

    const nowPerf = performance.now();
    if (questionLastTickTsRef.current !== null) {
      questionElapsedMsRef.current += Math.max(0, nowPerf - questionLastTickTsRef.current);
      questionLastTickTsRef.current = nowPerf;
    }
    const capturedElapsedSec =
      mode === 'event_horizon'
        ? Number((ehElapsedMsRef.current / 1000).toFixed(2))
        : Number((questionElapsedMsRef.current / 1000).toFixed(2));

    // Pause timer while running Two-Level Verification (instant for Level 1, Time Freeze for Level 2 AI)
    verifyingRef.current = true;
    setIsVerifyingAnswer(true);

    try {
      const outcome = await verifyAnswerTwoLevels(currentPrompt, guess, mode, language);

      // Verify the round is still active and prompt hasn't changed during evaluation
      if (
        roundLockedRef.current ||
        promptQueue[promptIndex]?.id !== currentPrompt.id
      ) {
        return;
      }

      if (outcome.isCorrect && outcome.matched) {
        setSpellingSuggestions([]);
        finishRound(
          outcome.matched.tier,
          guess,
          outcome.matched,
          outcome.autoCorrected ? guess : undefined,
          outcome.reasonEn,
          outcome.reasonTh,
          capturedElapsedSec,
          outcome.reasonZh,
          outcome.source,
          outcome.isNewCache
        );
      } else if (mode === 'event_horizon') {
        // In Event Horizon, wrong answer immediately costs 1 life & deducts RP with AI explanation
        setSpellingSuggestions([]);
        setFoamGlitchPulse((prev) => prev + 1);
        finishRound(
          'miss',
          guess,
          null,
          undefined,
          outcome.reasonEn,
          outcome.reasonTh,
          capturedElapsedSec,
          outcome.reasonZh
        );
      } else if (mode === 'endless') {
        // In Quantum Foam, a wrong answer deducts 1 life atomically via finishRound
        setSpellingSuggestions([]);
        setFoamGlitchPulse((prev) => prev + 1);
        finishRound(
          'miss',
          guess,
          null,
          undefined,
          outcome.reasonEn,
          outcome.reasonTh,
          capturedElapsedSec,
          outcome.reasonZh,
          outcome.source,
          undefined,
          true
        );
      } else {
        soundEngine.playReject();
        setWrongAttempts((prev) => (prev.includes(guess) ? prev : [...prev, guess]));
        setSpellingSuggestions(outcome.suggestions);
        setShakeTrigger((prev) => prev + 1);
      }
    } catch (err) {
      console.error('[AI Verification Error]:', err);
      if (mode === 'event_horizon') {
        finishRound(
          'miss',
          guess,
          null,
          undefined,
          'Verification error.',
          'ไม่สามารถตรวจคำตอบได้',
          capturedElapsedSec,
          '答案校验失败。'
        );
      } else {
        soundEngine.playReject();
        setWrongAttempts((prev) => (prev.includes(guess) ? prev : [...prev, guess]));
        setShakeTrigger((prev) => prev + 1);
      }
    } finally {
      verifyingRef.current = false;
      setIsVerifyingAnswer(false);
    }
  };

  const handlePassPrompt = () => {
    if (gameState !== 'PLAYING' || roundLockedRef.current || verifyingRef.current) return;
    const nowPerf = performance.now();
    if (questionLastTickTsRef.current !== null) {
      questionElapsedMsRef.current += Math.max(0, nowPerf - questionLastTickTsRef.current);
      questionLastTickTsRef.current = nowPerf;
    }
    const capturedElapsedSec =
      mode === 'event_horizon'
        ? Number((ehElapsedMsRef.current / 1000).toFixed(2))
        : Number((questionElapsedMsRef.current / 1000).toFixed(2));
    finishRound(
      'miss',
      '',
      null,
      undefined,
      mode === 'event_horizon' ? 'Skipped / Passed by player.' : undefined,
      mode === 'event_horizon' ? 'ผู้เล่นกดยอมแพ้ข้อนี้' : undefined,
      capturedElapsedSec,
      mode === 'event_horizon' ? '玩家跳过了本题。' : undefined,
      undefined,
      undefined,
      false
    );
  };

  const finalizeRun = useCallback(
    (finalResults: RoundResult[], finalScaleExp: number, finalPoints: number) => {
      const isEh = mode === 'event_horizon';
      const planckHits = finalResults.filter((r) => r.tier === 'krillion').length;
      const overallTier = getOverallQuantumTier(finalPoints, finalResults.length);
      const earnedRank = getQuantumRank(finalPoints, finalResults.length);

      const previousBest = researcherProfile
        ? mode === 'classic'
          ? researcherProfile.stats.bestClassicExponent
          : researcherProfile.stats.bestEndlessExponent
        : mode === 'classic'
        ? stats.bestClassicExponent
        : stats.bestEndlessExponent;
      setIsNewBest(!isEh && finalScaleExp > previousBest && finalScaleExp > 0);

      let nextEhRuns = effectiveEhRuns;
      if (isEh) {
        nextEhRuns = effectiveEhRuns + 1;
        const startStep = ehRunStartStepRef.current;
        const startRp = ehRunStartRpRef.current;
        let promotionKind: PromotionKind = 'none';
        if (ehLiveStep > startStep) {
          if (ehLiveStep >= 18) {
            promotionKind = 'star_up';
          } else if (Math.floor(ehLiveStep / 3) > Math.floor(startStep / 3)) {
            promotionKind = 'rank_up';
          } else {
            promotionKind = 'phase_up';
          }
        } else if (ehLiveStep < startStep) {
          promotionKind = 'demote';
        }

        if (
          promotionKind === 'phase_up' ||
          promotionKind === 'rank_up' ||
          promotionKind === 'star_up'
        ) {
          soundEngine.playRankAscension();
        }

        const savedEh: LocalEventHorizonState = {
          rankStep: ehLiveStep,
          rp: ehLiveRp,
          lastPlayedAtMs: effectiveEhLastPlayedAtMs,
          runs: nextEhRuns,
        };
        if (!researcherProfile) {
          saveLocalEventHorizonState(savedEh);
        }
        setEhLocalState(savedEh);
        setLastEhSummary({
          prevStep: startStep,
          prevRp: startRp,
          nextStep: ehLiveStep,
          nextRp: ehLiveRp,
          netRp: ehRunNetRp,
          promotionKind,
          cooldownLastPlayedAtMs: effectiveEhLastPlayedAtMs,
        });
      } else {
        setLastEhSummary(null);
      }

      const ehCorrectCount = isEh ? finalResults.filter((r) => r.tier !== 'miss').length : undefined;
      const ehTotalDuration = isEh ? finalResults.reduce((sum, r) => sum + (r.answerElapsedSec ?? 0), 0) : 0;
      const ehAvgSpeedSec = isEh && finalResults.length > 0 ? Number((ehTotalDuration / finalResults.length).toFixed(2)) : undefined;

      const record: QuantumRunRecord = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        dateIso: new Date().toISOString(),
        mode,
        category: isEh ? 'all' : category,
        totalScaleExponent: finalScaleExp,
        totalPoints: finalPoints,
        promptsCount: finalResults.length,
        planckHits,
        overallTier,
        ...(isEh ? { ehNetRp: ehRunNetRp, ehCorrectCount, ehAvgSpeedSec } : {}),
      };

      const seenIds = isEh ? [] : finalResults.map((r) => r.prompt.id);

      if (researcherProfile) {
        const mergedSeen = appendSeenIdsOrdered(researcherProfile.seenPromptIds, seenIds);
        const applied = applyRunToResearcherProfile(researcherProfile, {
          mode,
          category: isEh ? 'all' : category,
          results: finalResults,
          totalPoints: finalPoints,
          scaleExponent: finalScaleExp,
          earnedRankId: earnedRank.id,
          runRecord: record,
          seenPromptIdsMerged: mergedSeen,
          ...(isEh
            ? {
                ehNextRankStep: ehLiveStep,
                ehNextRp: ehLiveRp,
                ehLastPlayedAtMs: effectiveEhLastPlayedAtMs,
              }
            : {}),
        });

        const finalEval = evaluateProgressionUnlocks(applied.nextProfile, earnedRank.id);
        let finalNextProfile = applied.nextProfile;
        if (
          finalEval.newlyUnlockedTrophies.length > 0 ||
          finalEval.newlyUnlockedAchievements.length > 0 ||
          finalEval.nextUnlockedRanks.length !== applied.nextProfile.unlockedRanks.length
        ) {
          const finalTotalXp = applied.nextProfile.xp + finalEval.bonusXpGranted;
          const finalLvlState = getLevelStateFromTotalXp(finalTotalXp);
          const prevAuto = getHighestUnlockedTitle({
            highestTier: applied.nextProfile.highestTier,
            level: applied.nextProfile.level,
          });
          const nextAuto = getHighestUnlockedTitle({
            highestTier: applied.nextProfile.highestTier,
            level: finalLvlState.level,
          });
          finalNextProfile = {
            ...applied.nextProfile,
            xp: finalTotalXp,
            level: finalLvlState.level,
            equippedTitle:
              applied.nextProfile.equippedTitle === prevAuto
                ? nextAuto
                : applied.nextProfile.equippedTitle,
            unlockedRanks: finalEval.nextUnlockedRanks,
            unlockedAchievements: finalEval.nextUnlockedAchievements,
          };

          const endToasts: ProgressionToastItem[] = [
            ...finalEval.newlyUnlockedTrophies.map((tId) => buildTrophyToast(tId)),
            ...finalEval.newlyUnlockedAchievements.map((ach) => buildAchievementToast(ach)),
          ];
          if (endToasts.length > 0) {
            enqueueProgressionToasts(endToasts);
          }
        }

        const finalLevelState = getLevelStateFromTotalXp(finalNextProfile.xp);
        const startOfRunLevel = getLevelStateFromTotalXp(
          Math.max(0, researcherProfile.xp - runBonusXpRef.current)
        ).level;
        const leveledUpOverall = finalLevelState.level > startOfRunLevel;

        setLastXpSummary({
          prevXp: Math.max(0, researcherProfile.xp - runBonusXpRef.current),
          nextXp: finalNextProfile.xp,
          earnedXp:
            applied.xpBreakdown.totalEarnedXp +
            runBonusXpRef.current +
            finalEval.bonusXpGranted,
          prevLevel: startOfRunLevel,
          newLevel: finalLevelState.level,
          leveledUp: leveledUpOverall,
        });
        setResearcherProfile(finalNextProfile);
        setStats({
          totalRuns: finalNextProfile.stats.totalRuns,
          bestClassicExponent: finalNextProfile.stats.bestClassicExponent,
          bestEndlessExponent: finalNextProfile.stats.bestEndlessExponent,
          totalPlanckHits: finalNextProfile.stats.totalPlanckHits,
          totalQuarkCuts: finalNextProfile.stats.totalQuarkCuts,
          seenPromptIds: finalNextProfile.seenPromptIds,
          recentRuns: finalNextProfile.recentRuns,
        });
        if (leveledUpOverall) {
          soundEngine.playStreakActivate(4);
        }
        void syncResearcherRunProgress(finalNextProfile).catch((err) => {
          console.error('Cloud Save sync error:', err);
        });

        const activeAuthUser = auth.currentUser;
        if (activeAuthUser) {
          if (isEh) {
            const ehSnap = getEventHorizonRankSnapshot(ehLiveStep, ehLiveRp);
            void submitLeaderboardScore({
              user: activeAuthUser,
              profile: finalNextProfile,
              mode: 'event_horizon',
              category: 'all',
              totalPoints: ehSnap.rankedSortScore,
              bestScaleLabel: ehSnap.displayLabel,
              ehRankStep: ehLiveStep,
              ehRp: ehLiveRp,
              ehRuns: nextEhRuns,
            }).catch((err) => {
              console.error('Event Horizon leaderboard submit error:', err);
            });
          } else {
            const bestScaleLabel = formatQuantumScale(finalScaleExp).fullText;
            void submitLeaderboardScore({
              user: activeAuthUser,
              profile: finalNextProfile,
              mode,
              category,
              totalPoints: finalPoints,
              bestScaleLabel,
            }).catch((err) => {
              console.error('Leaderboard score submit error:', err);
            });
          }

          if (
            leveledUpOverall ||
            finalNextProfile.equippedTitle !== researcherProfile.equippedTitle
          ) {
            void syncLeaderboardProfile(activeAuthUser, finalNextProfile).catch((err) => {
              console.error('Leaderboard level sync error:', err);
            });
          }
        }
      } else {
        const updatedLocalStats = saveRunResult(stats, record, seenIds);
        setStats(updatedLocalStats);
        const xpBreakdown = calculateRunXpBreakdown(
          finalResults,
          finalPoints,
          finalScaleExp,
          mode
        );
        const startGuestXp = Math.max(0, guestXp - runBonusXpRef.current);
        const prevState = getLevelStateFromTotalXp(startGuestXp);

        const gBase = createDefaultResearcherProfile('guest', 'Guest');
        const gApplied = applyRunToResearcherProfile(
          {
            ...gBase,
            xp: guestXp,
            level: getLevelStateFromTotalXp(guestXp).level,
            unlockedRanks: guestProgression.unlockedRanks,
            unlockedAchievements: guestProgression.unlockedAchievements,
            progressionStats: guestProgression.progressionStats,
            stats: {
              ...gBase.stats,
              totalRuns: stats.totalRuns,
              bestClassicExponent: stats.bestClassicExponent,
              bestEndlessExponent: stats.bestEndlessExponent,
              totalPlanckHits: stats.totalPlanckHits,
              totalQuarkCuts: stats.totalQuarkCuts,
            },
          },
          {
            mode,
            category: isEh ? 'all' : category,
            results: finalResults,
            totalPoints: finalPoints,
            scaleExponent: finalScaleExp,
            earnedRankId: earnedRank.id,
            runRecord: record,
            seenPromptIdsMerged: updatedLocalStats.seenPromptIds,
            ...(isEh
              ? {
                  ehNextRankStep: ehLiveStep,
                  ehNextRp: ehLiveRp,
                  ehLastPlayedAtMs: effectiveEhLastPlayedAtMs,
                }
              : {}),
          }
        );

        const gEval = evaluateProgressionUnlocks(gApplied.nextProfile, earnedRank.id);
        const endToasts: ProgressionToastItem[] = [
          ...gEval.newlyUnlockedTrophies.map((tId) => buildTrophyToast(tId)),
          ...gEval.newlyUnlockedAchievements.map((ach) => buildAchievementToast(ach)),
        ];
        if (endToasts.length > 0) {
          enqueueProgressionToasts(endToasts);
        }

        const nextGuestXp = guestXp + xpBreakdown.totalEarnedXp + gEval.bonusXpGranted;
        const nextState = getLevelStateFromTotalXp(nextGuestXp);
        const nextGuestProg: StoredLocalProgression = {
          unlockedRanks: gEval.nextUnlockedRanks,
          unlockedAchievements: gEval.nextUnlockedAchievements,
          progressionStats: gApplied.nextProfile.progressionStats ?? guestProgression.progressionStats,
          guestXp: nextGuestXp,
        };
        setGuestXp(nextGuestXp);
        setGuestProgression(nextGuestProg);
        saveLocalProgression('guest', nextGuestProg);
        setLastXpSummary({
          prevXp: startGuestXp,
          nextXp: nextGuestXp,
          earnedXp:
            xpBreakdown.totalEarnedXp + runBonusXpRef.current + gEval.bonusXpGranted,
          prevLevel: prevState.level,
          newLevel: nextState.level,
          leveledUp: nextState.level > prevState.level,
        });
      }

      setGameState('GAME_OVER');
    },
    [
      mode,
      category,
      stats,
      researcherProfile,
      guestXp,
      guestProgression,
      effectiveEhRuns,
      ehLiveStep,
      ehLiveRp,
      ehRunNetRp,
      effectiveEhLastPlayedAtMs,
      enqueueProgressionToasts,
    ]
  );

  const currentPrompt = promptQueue[promptIndex];
  const latestResult = results[results.length - 1] ?? null;
  const latestTheme = getAnswerVisualTheme(
    latestResult?.tier,
    diveDirection === 'recoil_up',
    mode === 'endless'
  );
  const latestAccent = latestTheme.primary;

  const handleDiveComplete = useCallback(() => {
    if (gameState !== 'DIVING' || diveHandledRef.current) return;
    diveHandledRef.current = true;
    shrinkHandledRef.current = false;
    setDiveDirection('idle');
    setGameState('SHRINKING');
  }, [gameState]);

  const handleShrinkComplete = useCallback(() => {
    if (gameState !== 'SHRINKING' || shrinkHandledRef.current) return;
    shrinkHandledRef.current = true;

    const shouldEnd =
      (mode === 'classic' && promptIndex + 1 >= CLASSIC_COUNT) ||
      (mode === 'endless' && coherence <= 0) ||
      (mode === 'event_horizon' &&
        (coherence <= 0 || promptIndex + 1 >= promptQueue.length));

    if (shouldEnd) {
      finalizeRun(results, scaleExponent, totalPoints);
      return;
    }

    const nextIdx = promptIndex + 1;
    let nextQueue = promptQueue;
    const currentBaseSeen = researcherProfile
      ? researcherProfile.seenPromptIds
      : stats.seenPromptIds;
    let latestSeenIds = currentBaseSeen;
    let seenModified = false;

    // Replenish queue seamlessly in Quantum Foam Survival in 7-prompt waves without repeating recent prompts
    if (mode === 'endless' && nextIdx >= promptQueue.length - 2) {
      const usedIds = promptQueue.map((p) => p.id);
      const effectiveSeen = appendSeenIdsOrdered(latestSeenIds, usedIds);
      const replenishment = selectQuantumPromptsStrict(category, CLASSIC_COUNT, effectiveSeen, {
        hideSeenPrompts,
      });
      if (replenishment.poolResetTriggered) {
        const title = replenishment.fallbackTriggered
          ? language === 'th'
            ? 'สุ่มโจทย์เดิมเสริมอัตโนมัติ'
            : language === 'zh'
            ? '自动补充已见题目'
            : 'AUTO-FILLING SEEN PROMPTS'
          : undefined;
        const msg = replenishment.fallbackTriggered
          ? language === 'th'
            ? 'โจทย์ใหม่ในหมวดนี้หมดแล้ว กำลังสุ่มโจทย์เดิมมาเสริม'
            : language === 'zh'
            ? '该分类新题已用完，正在随机补充已做过的题目'
            : 'No new prompts left in this category — filling with seen prompts'
          : language === 'th'
          ? 'ปลดล็อกคลังคำถามครบ 100% ของหมวดนี้แล้ว — รีเซ็ตรอบใหม่'
          : language === 'zh'
          ? '本领域题库已 100% 解锁 — 已为您重置开启新一轮循环！'
          : '100% of this category unlocked — resetting for a fresh cycle!';
        setPoolResetNotice({ title, message: msg, key: Date.now() });
        soundEngine.playStreakActivate(2);
      }
      const upcomingIds = new Set(promptQueue.slice(nextIdx).map((p) => p.id));
      const uniqueReplenishment = replenishment.prompts.filter((p) => !upcomingIds.has(p.id));
      latestSeenIds = replenishment.updatedSeenIds;
      seenModified = true;
      nextQueue = [...promptQueue, ...uniqueReplenishment];
      setPromptQueue(nextQueue);
    }

    const nextPrompt = nextQueue[nextIdx];
    if (mode !== 'event_horizon') {
      const finalSeenIds = nextPrompt
        ? appendSeenIdsOrdered(latestSeenIds, [nextPrompt.id])
        : latestSeenIds;

      if (seenModified || nextPrompt) {
        if (researcherProfile) {
          setStats((prev) => ({ ...prev, seenPromptIds: finalSeenIds }));
          setResearcherProfile((prev) =>
            prev ? { ...prev, seenPromptIds: finalSeenIds } : null
          );
          void updateCloudSeenPrompts(researcherProfile.uid, finalSeenIds).catch((err) => {
            console.error('Cloud seen prompts update error:', err);
          });
        } else {
          setStats((prev) => setCustomSeenPrompts(prev, finalSeenIds));
        }
      }
    }

    roundLockedRef.current = false;
    verifyingRef.current = false;
    setIsVerifyingAnswer(false);
    ehElapsedMsRef.current = 0;
    ehLastTickTsRef.current = null;
    ehLastHeartbeatSecRef.current = 6;
    questionElapsedMsRef.current = 0;
    questionLastTickTsRef.current = null;
    setPromptIndex(nextIdx);
    setTimeLeft(getEffectiveTimerLimit(mode, timerSetting));
    setWrongAttempts([]);
    setSpellingSuggestions([]);
    setShakeTrigger(0);
    setGameState('PLAYING');
  }, [
    gameState,
    mode,
    promptIndex,
    coherence,
    results,
    scaleExponent,
    totalPoints,
    promptQueue,
    stats.seenPromptIds,
    researcherProfile,
    category,
    timerSetting,
    language,
    hideSeenPrompts,
    finalizeRun,
  ]);

  return (
    <div className="relative min-h-dvh w-full overflow-x-hidden bg-[var(--theme-bg-root)] text-slate-100">
      <div aria-hidden="true" className="crt-scanlines fixed inset-0 pointer-events-none z-30" />
      <QuantumCanvas
        targetExponent={gameState === 'TITLE_MENU' ? lobbyPreviewExponent : scaleExponent}
        isShrinking={gameState === 'SHRINKING' || gameState === 'DIVING'}
        isTitleMenu={gameState === 'TITLE_MENU'}
        accentColor={latestAccent}
        ambienceTheme={latestTheme.key}
        diveDirection={diveDirection}
        themeSkin={themeSkin}
      />
      {themeSkin === 'christmas-lab' && (
        <>
          {!(mode === 'endless' && gameState !== 'TITLE_MENU') && (
            <ChristmasBackdrop subtle={gameState !== 'TITLE_MENU'} />
          )}
          <ChristmasSnowfall />
        </>
      )}

      {gameState === 'ENTERING' && (
        <div
          aria-hidden="true"
          className="fixed inset-[-12%] pointer-events-none z-0 animate-longtake-grid-zoom"
          style={{
            backgroundImage:
              mode === 'endless'
                ? 'linear-gradient(to right, rgba(244, 114, 182, 0.16) 1px, transparent 1px), linear-gradient(to bottom, rgba(244, 114, 182, 0.16) 1px, transparent 1px)'
                : 'linear-gradient(to right, rgba(var(--theme-grid-rgb), 0.14) 1px, transparent 1px), linear-gradient(to bottom, rgba(var(--theme-grid-rgb), 0.14) 1px, transparent 1px)',
            backgroundSize: '48px 48px',
            maskImage:
              'radial-gradient(circle at 50% 45%, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.45) 55%, rgba(0,0,0,0) 85%)',
            WebkitMaskImage:
              'radial-gradient(circle at 50% 45%, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.45) 55%, rgba(0,0,0,0) 85%)',
          }}
        />
      )}

      <VerticalScaleBar
        scaleExponent={gameState === 'TITLE_MENU' ? lobbyPreviewExponent : scaleExponent}
        language={language}
        ambienceTheme={latestTheme.key}
        diveDirection={diveDirection}
        isTitleMenu={gameState === 'TITLE_MENU'}
        isEntering={gameState === 'ENTERING'}
        isQuantumFoam={mode === 'endless'}
        themeSkin={themeSkin}
        interactive={gameState === 'TITLE_MENU'}
        onPreviewExponentChange={setLobbyPreviewExponent}
        onPreviewActiveChange={setLobbyPreviewActive}
        visible={gameState !== 'GAME_OVER' && gameState !== 'EVENT_HORIZON_LOADING'}
      />

      <ScaleLandmarks
        scaleExponent={gameState === 'TITLE_MENU' ? lobbyPreviewExponent : scaleExponent}
        previousExponent={shrinkStartExponent}
        language={language}
        diveDirection={diveDirection}
        diveKey={diveKey}
        isEntering={gameState === 'ENTERING'}
        isLobbyPreview={gameState === 'TITLE_MENU'}
        previewActive={lobbyPreviewActive}
        visible={gameState !== 'GAME_OVER' && gameState !== 'EVENT_HORIZON_LOADING'}
      />

      {(gameState === 'PLAYING' || mode === 'endless' || mode === 'event_horizon') &&
        (mode === 'endless' || mode === 'event_horizon') && (
          <FoamGlitchPulseOverlay pulseKey={foamGlitchPulse} />
        )}

      {/* Floating +RP / -RP burst visible even as Dive transition starts */}
      {mode === 'event_horizon' && gameState === 'DIVING' && ehRpFeedback && (
        <div
          key={`dive-rp-${ehRpFeedback.id}`}
          aria-live="polite"
          className="fixed left-1/2 top-1/4 z-30 pointer-events-none select-none animate-eh-rp-float"
        >
          <div
            className={`px-5 py-2.5 border-2 text-center shadow-[0_0_24px_rgba(2,6,23,0.95)] ${
              ehRpFeedback.rpDelta >= 0
                ? 'bg-[#091529]/95 border-[#FACC15] text-[#FEF08A]'
                : 'bg-rose-950/95 border-rose-500 text-rose-200'
            }`}
          >
            <div className="font-pixel text-lg sm:text-xl font-bold tracking-wider">
              {ehRpFeedback.rpDelta >= 0 ? `+${ehRpFeedback.rpDelta} RP` : `${ehRpFeedback.rpDelta} RP`}
            </div>
            <div
              className={`font-pixel text-[11px] tracking-widest mt-0.5 ${
                ehRpFeedback.rpDelta >= 0 ? 'text-[#38BDF8]' : 'text-rose-300'
              }`}
            >
              {ehRpFeedback.speedLabel}
            </div>
          </div>
        </div>
      )}

      {(gameState === 'TITLE_MENU' || exitingTitleState !== null) && (
        <div
          className={
            exitingTitleState !== null
              ? 'fixed inset-0 z-20 pointer-events-none overflow-hidden'
              : 'contents'
          }
          aria-hidden={exitingTitleState !== null ? true : undefined}
        >
          <div
            className={
              exitingTitleState !== null
                ? 'w-full h-full animate-longtake-lobby-exit'
                : 'contents'
            }
          >
            <div
              className={
                exitingTitleState !== null && exitingTitleState.scrollY > 0
                  ? 'w-full'
                  : 'contents'
              }
              style={
                exitingTitleState !== null && exitingTitleState.scrollY > 0
                  ? { transform: `translate3d(0, -${exitingTitleState.scrollY}px, 0)` }
                  : undefined
              }
            >
              <TitleScreen
                language={language}
                mode={mode === 'event_horizon' ? lastStandardModeRef.current : mode}
                category={category}
                timerSetting={timerSetting}
                stats={stats}
                researcherProfile={researcherProfile}
                authBusy={authBusy}
                quantaClaimBusy={quantaClaimBusy}
                dailyCoinLastClaimAtMs={effectiveDailyCoinLastClaimMs}
                dailyCoinClaimBusy={dailyCoinClaimBusy}
                dailyCoinError={dailyCoinError}
                dailyCoinNotice={dailyCoinNotice}
                showDailyNotiBanner={!dailyNotiDismissed}
                ehRankStep={effectiveEhRankStep}
                ehRp={effectiveEhRp}
                ehLastPlayedAtMs={effectiveEhLastPlayedAtMs}
                hasUnreadPatchNotes={hasUnreadPatchNotes}
                themeSkin={themeSkin}
                christmasPackClaimed={Boolean(
                  researcherProfile &&
                    CHRISTMAS_PACK_ITEM_IDS.every((id) =>
                      researcherProfile.ownedShopItems?.includes(id)
                    )
                )}
                isStarting={gameState === 'ENTERING'}
                onChangeMode={(nextMode) => {
                  if (nextMode !== 'event_horizon') {
                    lastStandardModeRef.current = nextMode;
                  }
                  setMode(nextMode);
                }}
                onChangeCategory={setCategory}
                onChangeTimer={(nextTimer) => {
                  if (mode === 'endless') return;
                  setTimerSetting(nextTimer);
                }}
                onStartRun={() => startNewRun()}
                onStartEventHorizon={() => void startEventHorizonRun()}
                onOpenSettings={() => setSettingsOpen(true)}
                onOpenLeaderboard={() => setLeaderboardOpen(true)}
                onOpenShop={() => setShopOpen(true)}
                onPlayerLogin={() => void handlePlayerLogin()}
                onOpenQuantaLoginModal={() => {
                  setAuthNotice(null);
                  setQuantaLoginModalOpen(true);
                }}
                onClaimWelcomeQuanta={() => void handleClaimWelcomeQuanta()}
                onClaimDailyCoin={() => {
                  void handleClaimDailyQuanta().catch(() => {});
                }}
                onDismissDailyNoti={() => setDailyNotiDismissed(true)}
                onDismissDailyNotice={() => setDailyCoinNotice(null)}
                onOpenResearcherCard={() => setResearcherCardOpen(true)}
                onOpenTerms={() => setLegalModalTab('terms')}
                onOpenPrivacy={() => setLegalModalTab('privacy')}
                onOpenReportIssue={() => setReportModalOpen(true)}
              />
            </div>
          </div>
        </div>
      )}

      {gameState === 'EVENT_HORIZON_LOADING' && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-[var(--theme-bg-root)]/94 px-4">
          <div className="w-full max-w-lg eh-luxury-card p-6 sm:p-8 text-center space-y-5">
            <div className="relative z-10 flex flex-col items-center gap-4">
              <div className="relative w-16 h-16 flex items-center justify-center">
                <div className="absolute inset-0 border-2 border-[#FACC15] rounded-full animate-ping opacity-35" />
                <div className="w-14 h-14 border-2 border-[#FACC15] border-t-[#C084FC] border-b-rose-500 rounded-full animate-spin flex items-center justify-center">
                  <Sparkles className="w-6 h-6 text-[#FEF08A]" />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="font-pixel text-xs tracking-[0.22em] text-purple-300">
                  {language === 'zh' ? '特别排位 · 15秒 · 实时 AI' : 'SPECIAL RANKED · 15s · LIVE AI'}
                </div>
                <h2 className="font-pixel text-base sm:text-lg font-bold tracking-wider text-[#FACC15]">
                  {language === 'zh'
                    ? '正在同步事件视界异象...'
                    : 'SYNTHESIZING EVENT HORIZON ANOMALIES...'}
                </h2>
                <p className="text-xs sm:text-sm text-slate-300 font-sans">
                  {language === 'th'
                    ? 'กำลังสร้างชุดคำถามสดใหม่ 20 ข้อไม่ซ้ำจากทุกสเกลด้วย Gemini AI...'
                    : language === 'zh'
                    ? '正在调用 Gemini AI 跨全部物理尺度生成 20 道不重复实时题目...'
                    : 'Generating 20 zero-overlap live questions across all physical scales...'}
                </p>
              </div>

              {ehGenerationError && (
                <div className="w-full bg-rose-950/75 border border-rose-500/70 p-4 space-y-3">
                  <div className="text-xs sm:text-sm text-rose-200">{ehGenerationError}</div>
                  <div className="flex flex-wrap items-center justify-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => void startEventHorizonRun()}
                      className="px-4 py-2 bg-[#FACC15] hover:bg-amber-300 text-slate-950 font-pixel text-xs font-bold cursor-pointer"
                    >
                      {language === 'th' ? 'ลองสังเคราะห์ใหม่' : language === 'zh' ? '重新生成' : 'RETRY'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEhGenerationError(null);
                        setMode(lastStandardModeRef.current);
                        setGameState('TITLE_MENU');
                      }}
                      className="px-4 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-600 text-slate-200 font-pixel text-xs cursor-pointer"
                    >
                      {language === 'th' ? 'กลับหน้าหลัก' : language === 'zh' ? '返回主菜单' : 'BACK TO MENU'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {gameState === 'DIVING' && latestResult && diveDirection !== 'idle' && (
        <ScaleDiveOverlay
          language={language}
          direction={diveDirection}
          result={latestResult}
          startExponent={shrinkStartExponent}
          endExponent={scaleExponent}
          avatarId={researcherProfile?.selectedAvatar}
          onComplete={handleDiveComplete}
        />
      )}

      {gameState === 'SHRINKING' && latestResult && (
        <QuantumShrinkOverlay
          language={language}
          result={latestResult}
          startExponent={shrinkStartExponent}
          endExponent={scaleExponent}
          isLastPrompt={
            (mode === 'classic' && promptIndex + 1 >= CLASSIC_COUNT) ||
            (mode === 'endless' && coherence <= 0) ||
            (mode === 'event_horizon' &&
              (coherence <= 0 || promptIndex + 1 >= promptQueue.length))
          }
          onComplete={handleShrinkComplete}
        />
      )}

      {(gameState === 'ENTERING' || gameState === 'PLAYING' || gameState === 'PAUSED') && currentPrompt && (
        <PlayView
          language={language}
          muted={muted}
          showTranslation={showTranslation}
          mode={mode}
          timerSetting={getEffectiveTimerLimit(mode, timerSetting)}
          currentPrompt={currentPrompt}
          promptIndex={promptIndex}
          totalPrompts={
            mode === 'classic'
              ? CLASSIC_COUNT
              : mode === 'event_horizon'
              ? promptQueue.length
              : null
          }
          scaleExponent={scaleExponent}
          coherence={coherence}
          timeLeft={timeLeft}
          wrongAttempts={wrongAttempts}
          spellingSuggestions={spellingSuggestions}
          shakeTrigger={shakeTrigger}
          quantumStreak={quantumStreak}
          isVerifying={isVerifyingAnswer}
          isEntering={gameState === 'ENTERING'}
          ehRankStep={ehLiveStep}
          ehRp={ehLiveRp}
          ehRpFeedback={ehRpFeedback}
          onSubmitGuess={handleSubmitGuess}
          onPassPrompt={handlePassPrompt}
          onTogglePause={() => {
            if (gameState === 'PLAYING') {
              setGameState('PAUSED');
            }
          }}
          onToggleMute={() => setMuted((m) => !m)}
          onToggleTranslation={() => setShowTranslation((s) => !s)}
        />
      )}

      {gameState === 'PAUSED' && (
        <PauseModal
          language={language}
          mode={mode}
          onResume={() => setGameState('PLAYING')}
          onRestart={() => startNewRun()}
          onMainMenu={() => {
            if (mode === 'event_horizon') {
              setMode(lastStandardModeRef.current);
            }
            setGameState('TITLE_MENU');
          }}
        />
      )}

      {gameState === 'GAME_OVER' && (
        <GameOverModal
          language={language}
          mode={mode}
          category={mode === 'event_horizon' ? 'all' : category}
          results={results}
          scaleExponent={scaleExponent}
          totalPoints={totalPoints}
          isNewBest={isNewBest}
          xpSummary={lastXpSummary}
          ehSummary={mode === 'event_horizon' ? lastEhSummary : null}
          isLoggedIn={Boolean(researcherProfile)}
          onPlayerLogin={() => void handlePlayerLogin()}
          onOpenResearcherCard={() => setResearcherCardOpen(true)}
          onOpenLeaderboard={() => setLeaderboardOpen(true)}
          onOpenReportIssue={() => setReportModalOpen(true)}
          onPlayAgain={() => {
            if (mode === 'event_horizon') {
              void startEventHorizonRun();
            } else {
              startNewRun();
            }
          }}
          onMainMenu={() => {
            if (mode === 'event_horizon') {
              setMode(lastStandardModeRef.current);
            }
            setGameState('TITLE_MENU');
          }}
        />
      )}

      {logbookOpen && gameState === 'TITLE_MENU' && (
        <LogbookModal
          language={language}
          stats={
            researcherProfile
              ? { ...stats, seenPromptIds: researcherProfile.seenPromptIds }
              : stats
          }
          onResetSeen={() => {
            if (researcherProfile) {
              setStats((prev) => ({ ...prev, seenPromptIds: [] }));
              setResearcherProfile((prev) =>
                prev ? { ...prev, seenPromptIds: [] } : null
              );
              void resetCloudSeenPrompts(researcherProfile.uid).catch((err) => {
                console.error('Reset cloud seen error:', err);
              });
            } else {
              setStats((prev) => resetSeenPrompts(prev));
            }
          }}
          onClose={() => setLogbookOpen(false)}
        />
      )}

      {researcherCardOpen && researcherProfile && (
        <ResearcherIdModal
          language={language}
          profile={researcherProfile}
          onProfileUpdated={(next) => {
            setResearcherProfile(next);
            if (auth.currentUser) {
              void syncLeaderboardProfile(auth.currentUser, next).catch((err) => {
                console.error('Leaderboard profile sync error:', err);
              });
            }
          }}
          onOpenLeaderboard={() => {
            setResearcherCardOpen(false);
            setLeaderboardOpen(true);
          }}
          onOpenLogbook={() => {
            setResearcherCardOpen(false);
            setLogbookOpen(true);
          }}
          onOpenShop={() => {
            setResearcherCardOpen(false);
            setShopOpen(true);
          }}
          onSignOut={() => void handlePlayerSignOut()}
          onClose={() => setResearcherCardOpen(false)}
        />
      )}

      {leaderboardOpen && (
        <LeaderboardModal
          language={language}
          initialMode={mode}
          initialCategory={category}
          currentUid={currentUser?.uid ?? null}
          isAdmin={isVerifiedAdminUser(currentUser)}
          researcherProfile={researcherProfile}
          authBusy={authBusy}
          onPlayerLogin={() => void handlePlayerLogin()}
          onClose={() => setLeaderboardOpen(false)}
        />
      )}

      {adminOpen && (
        <AdminModal
          language={language}
          onResetMyEventHorizonCooldown={handleResetMyEventHorizonCooldown}
          onClose={() => setAdminOpen(false)}
        />
      )}

      {legalModalTab && (
        <TermsOfServiceModal
          language={language}
          initialTab={legalModalTab}
          onClose={() => setLegalModalTab(null)}
        />
      )}

      {reportModalOpen && (
        <ReportIssueModal
          language={language}
          currentUser={currentUser}
          researcherProfile={researcherProfile}
          latestContext={latestReportContext}
          onClose={() => setReportModalOpen(false)}
        />
      )}

      {settingsOpen && gameState === 'TITLE_MENU' && (
        <SettingsModal
          language={language}
          muted={muted}
          themeSkin={themeSkin}
          hideSeenPrompts={hideSeenPrompts}
          hasUnreadPatchNotes={hasUnreadPatchNotes}
          isAdmin={isVerifiedAdminUser(currentUser)}
          syncNoteLoggedIn={Boolean(researcherProfile)}
          suspendEscape={patchNotesOpen || guideOpen}
          onChangeLanguage={setLanguage}
          onChangeMuted={setMuted}
          onChangeThemeSkin={handleChangeThemeSkin}
          onChangeHideSeenPrompts={setHideSeenPrompts}
          onOpenGuide={() => setGuideOpen(true)}
          onOpenPatchNotes={() => {
            setPatchNotesOpen(true);
            setLastReadPatchVersion(LATEST_PATCH_VERSION);
            setHasUnreadPatchNotes(false);
          }}
          onOpenAdmin={() => setAdminOpen(true)}
          onClose={() => setSettingsOpen(false)}
        />
      )}

      {guideOpen && gameState === 'TITLE_MENU' && (
        <GuideModal
          language={language}
          onClose={() => setGuideOpen(false)}
        />
      )}

      {patchNotesOpen && gameState === 'TITLE_MENU' && (
        <PatchNotesModal
          language={language}
          onClose={() => setPatchNotesOpen(false)}
        />
      )}

      {shopOpen && gameState === 'TITLE_MENU' && (
        <ShopModal
          language={language}
          profile={researcherProfile}
          authBusy={authBusy}
          dailyCoinLastClaimAtMs={effectiveDailyCoinLastClaimMs}
          dailyCoinClaimBusy={dailyCoinClaimBusy}
          dailyCoinError={dailyCoinError}
          onClaimDailyCoin={handleClaimDailyQuanta}
          onRequestSignIn={() => void handlePlayerLogin()}
          onPurchaseItem={handlePurchaseShopItem}
          onEquipItem={handleEquipShopItem}
          mysteryRewardClaimed={Boolean(
            researcherProfile?.mysteryRewardClaimed || mysteryRewardCachedClaimed
          )}
          mysteryRewardClaimBusy={mysteryRewardClaimBusy}
          mysteryRewardError={mysteryRewardError}
          onClaimMysteryReward={handleClaimMysteryReward}
          onToggleGoldTitle={handleToggleGoldTitle}
          christmasPackClaimBusy={christmasPackClaimBusy}
          christmasPackError={christmasPackError}
          onClaimChristmasPack={handleClaimChristmasPack}
          onEquipChristmasItem={handleEquipChristmasItem}
          onClose={() => setShopOpen(false)}
        />
      )}

      {quantaLoginModalOpen && !researcherProfile && gameState === 'TITLE_MENU' && (
        <QuantaLoginModal
          language={language}
          authBusy={authBusy}
          errorMessage={authNotice ? getAuthFailureMessage(authNotice, language) : null}
          onConfirmLogin={() => void handlePlayerLogin()}
          onClose={() => {
            setQuantaLoginModalOpen(false);
            setAuthNotice(null);
          }}
        />
      )}

      {authNotice && !quantaLoginModalOpen && !adminOpen && (
        <div
          role="alert"
          className="fixed top-4 left-1/2 -translate-x-1/2 z-[80] px-3 sm:px-4 max-w-xl w-full"
        >
          <div
            className={`pixel-panel px-4 py-3 flex items-start gap-3 ${
              authNotice.kind === 'in_app_browser'
                ? 'bg-[var(--theme-bg-panel)]/98 border-[#FACC15] text-amber-100 shadow-[0_0_24px_rgba(250,204,21,0.35),4px_4px_0_rgba(2,6,23,0.95)]'
                : 'bg-[var(--theme-bg-panel)]/98 border-rose-500 text-rose-100 shadow-[0_0_24px_rgba(244,63,94,0.35),4px_4px_0_rgba(2,6,23,0.95)]'
            }`}
          >
            <div
              className={`w-8 h-8 flex items-center justify-center shrink-0 border ${
                authNotice.kind === 'in_app_browser'
                  ? 'bg-amber-950/80 border-[#FACC15]/80 text-[#FACC15]'
                  : 'bg-rose-950/80 border-rose-400/80 text-rose-400'
              }`}
            >
              <AlertTriangle className="w-4 h-4" />
            </div>
            <div className="min-w-0 flex-1">
              <div
                className={`font-pixel text-[10px] tracking-wider ${
                  authNotice.kind === 'in_app_browser' ? 'text-[#FACC15]' : 'text-rose-400'
                }`}
              >
                {authNotice.kind === 'in_app_browser'
                  ? language === 'th'
                    ? 'เบราว์เซอร์ไม่รองรับ'
                    : language === 'zh'
                    ? '浏览器限制提示'
                    : 'IN-APP BROWSER NOTICE'
                  : language === 'th'
                  ? 'แจ้งเตือนการเข้าสู่ระบบ'
                  : language === 'zh'
                  ? '登录异常提示'
                  : 'SIGN-IN ERROR'}
              </div>
              <div className="font-sans text-xs sm:text-sm leading-snug mt-0.5 text-white break-words">
                {getAuthFailureMessage(authNotice, language)}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setAuthNotice(null)}
              aria-label={language === 'th' ? 'ปิดการแจ้งเตือน' : language === 'zh' ? '关闭提示' : 'Dismiss'}
              className="w-7 h-7 flex items-center justify-center bg-[var(--theme-bg-header)] hover:bg-[var(--theme-bg-hover)] border border-slate-700 text-slate-300 hover:text-white transition-colors shrink-0 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Strict Pool Reset Cyberpunk Notification Banner */}
      {poolResetNotice && (
        <div
          key={poolResetNotice.key}
          className="fixed top-5 left-1/2 -translate-x-1/2 z-50 pointer-events-none px-4 max-w-lg w-full animate-bounce-subtle"
        >
          <div className="bg-[var(--theme-bg-panel)]/98 border-2 border-[#FACC15] shadow-[0_0_24px_rgba(250,204,21,0.45)] px-4 py-3 flex items-center gap-3 pixel-panel">
            <div className="w-9 h-9 rounded bg-amber-950/80 border border-amber-400/80 flex items-center justify-center shrink-0">
              <RotateCcw className="w-5 h-5 text-amber-300" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="font-pixel text-[10px] text-amber-300 tracking-wider">
                {poolResetNotice.title ??
                  (language === 'th'
                    ? '★ คลังคำถามปลดล็อกครบ 100%'
                    : language === 'zh'
                    ? '★ 本领域题库已 100% 解锁'
                    : '★ 100% CATEGORY POOL UNLOCKED')}
              </div>
              <div className="font-pixel text-xs text-white leading-snug font-bold mt-0.5">
                {poolResetNotice.message}
              </div>
            </div>
          </div>
        </div>
      )}

      <AchievementToastStack language={language} toasts={progressionToasts} />

      <SupportCreatorButton
        language={language}
        isLobby={gameState === 'TITLE_MENU'}
        onOpenAdmin={() => setAdminOpen(true)}
      />
    </div>
  );
}
