/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { QuantumCanvas } from './components/QuantumCanvas';
import { ScaleLandmarks } from './components/ScaleLandmarks';
import { FoamGlitchPulseOverlay, ScaleDiveOverlay } from './components/ScaleDiveOverlay';
import { TitleScreen } from './components/TitleScreen';
import { PlayView } from './components/PlayView';
import { QuantumShrinkOverlay } from './components/QuantumShrinkOverlay';
import { GameOverModal, GameOverXpSummary, GuideModal, LogbookModal, PauseModal } from './components/Modals';
import { RotateCcw } from 'lucide-react';
import { AdminModal } from './components/AdminModal';
import { ResearcherIdModal } from './components/ResearcherIdModal';
import { LeaderboardModal } from './components/LeaderboardModal';
import { SupportCreatorButton } from './components/SupportCreatorButton';
import {
  getOverallQuantumTier,
  selectQuantumPrompts,
  selectQuantumPromptsStrict,
  TIER_META,
} from './data/prompts';
import { auth, isVerifiedAdminUser, signInWithGoogle, signOutGoogle } from './firebase';
import { submitLeaderboardScore, syncLeaderboardProfile } from './lib/leaderboard';
import {
  loadOrCreateResearcherProfile,
  resetCloudSeenPrompts,
  syncResearcherRunProgress,
  updateCloudSeenPrompts,
} from './services/researcherService';
import { recordGameVisit } from './services/supportService';
import {
  AnswerEntry,
  DiveDirection,
  GameMode,
  GameState,
  Language,
  PromptCategory,
  QuantumRunRecord,
  QuantumStats,
  RarityTier,
  ResearcherProfile,
  RoundResult,
  TimerSetting,
  TriviaPrompt,
} from './types/game';
import { matchAnswerWithCorrection } from './utils/matcher';
import { verifyAnswerTwoLevels } from './services/answerJudgeService';
import { getAnswerVisualTheme } from './utils/answerTheme';
import { getQuantumRank } from './utils/quantumRank';
import { formatQuantumScale } from './utils/quantumScale';
import {
  applyRunToResearcherProfile,
  calculateRunXpBreakdown,
  getLevelStateFromTotalXp,
} from './utils/researcherProfile';
import { soundEngine } from './utils/sound';
import {
  appendSeenIdsOrdered,
  loadPrefs,
  loadStats,
  markPromptsSeen,
  resetSeenPrompts,
  savePrefs,
  saveRunResult,
  setCustomSeenPrompts,
} from './utils/storage';

const CLASSIC_COUNT = 7;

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

  const [gameState, setGameState] = useState<GameState>('TITLE_MENU');
  const [guideOpen, setGuideOpen] = useState(false);
  const [logbookOpen, setLogbookOpen] = useState(false);
  const [leaderboardOpen, setLeaderboardOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [researcherCardOpen, setResearcherCardOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [researcherProfile, setResearcherProfile] = useState<ResearcherProfile | null>(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [guestXp, setGuestXp] = useState(0);
  const [lastXpSummary, setLastXpSummary] = useState<GameOverXpSummary | null>(null);

  // Active quantum shrinkage state
  const [promptQueue, setPromptQueue] = useState<TriviaPrompt[]>([]);
  const [promptIndex, setPromptIndex] = useState(0);
  const [results, setResults] = useState<RoundResult[]>([]);
  /** Cumulative order-of-magnitude shrinkage (x in 10^-x m). 20 pts = 1.0 order; 700 pts = 35.0 (Planck) */
  const [scaleExponent, setScaleExponent] = useState(0);
  const [shrinkStartExponent, setShrinkStartExponent] = useState(0);
  const [totalPoints, setTotalPoints] = useState(0);
  /** Quantum Foam Survival stability (0..3) */
  const [coherence, setCoherence] = useState(3);
  const [timeLeft, setTimeLeft] = useState<number>(timerSetting);
  const [wrongAttempts, setWrongAttempts] = useState<string[]>([]);
  const [spellingSuggestions, setSpellingSuggestions] = useState<AnswerEntry[]>([]);
  const [shakeTrigger, setShakeTrigger] = useState(0);
  const [isNewBest, setIsNewBest] = useState(false);
  const [quantumStreak, setQuantumStreak] = useState(0);
  const [diveDirection, setDiveDirection] = useState<DiveDirection>('idle');
  const [diveKey, setDiveKey] = useState(0);
  const [foamGlitchPulse, setFoamGlitchPulse] = useState(0);
  const [poolResetNotice, setPoolResetNotice] = useState<{ message: string; key: number } | null>(null);

  useEffect(() => {
    if (!poolResetNotice) return;
    const timer = window.setTimeout(() => setPoolResetNotice(null), 4000);
    return () => window.clearTimeout(timer);
  }, [poolResetNotice]);

  const [isVerifyingAnswer, setIsVerifyingAnswer] = useState(false);
  const verifyingRef = useRef(false);
  const roundLockedRef = useRef(false);
  const diveHandledRef = useRef(false);
  const shrinkHandledRef = useRef(false);
  const statsRef = useRef(stats);
  statsRef.current = stats;

  useEffect(() => {
    void recordGameVisit();
  }, []);

  // Sync Firebase Google Auth Player Session & Cloud Save Profile
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (!user || !user.emailVerified) {
        setCurrentUser(null);
        setResearcherProfile(null);
        setResearcherCardOpen(false);
        return;
      }
      setCurrentUser(user);
      setAuthBusy(true);
      try {
        const cloudProfile = await loadOrCreateResearcherProfile(user, statsRef.current);
        setResearcherProfile(cloudProfile);
        setStats((prev) => ({
          totalRuns: Math.max(prev.totalRuns, cloudProfile.stats.totalRuns),
          bestClassicExponent: Math.max(
            prev.bestClassicExponent,
            cloudProfile.stats.bestClassicExponent
          ),
          bestEndlessExponent: Math.max(
            prev.bestEndlessExponent,
            cloudProfile.stats.bestEndlessExponent
          ),
          totalPlanckHits: Math.max(prev.totalPlanckHits, cloudProfile.stats.totalPlanckHits),
          totalQuarkCuts: Math.max(prev.totalQuarkCuts, cloudProfile.stats.totalQuarkCuts),
          seenPromptIds: appendSeenIdsOrdered(
            prev.seenPromptIds,
            cloudProfile.seenPromptIds
          ),
          recentRuns:
            cloudProfile.recentRuns.length > 0 ? cloudProfile.recentRuns : prev.recentRuns,
        }));
      } catch (err) {
        console.error('Failed to load Researcher Profile:', err);
      } finally {
        setAuthBusy(false);
      }
    });
    return unsub;
  }, []);

  const handlePlayerLogin = useCallback(async () => {
    setAuthBusy(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (!msg.includes('popup-closed-by-user')) {
        console.error('Player sign-in error:', err);
      }
    } finally {
      setAuthBusy(false);
    }
  }, []);

  const handlePlayerSignOut = useCallback(async () => {
    setAuthBusy(true);
    try {
      await signOutGoogle();
      setCurrentUser(null);
      setResearcherProfile(null);
      setResearcherCardOpen(false);
      setStats(loadStats());
    } finally {
      setAuthBusy(false);
    }
  }, []);

  // Sync mute state to audio synth
  useEffect(() => {
    soundEngine.setMuted(muted);
  }, [muted]);

  // Persist user preferences
  useEffect(() => {
    savePrefs({
      language,
      muted,
      showPromptTranslation: showTranslation,
      mode,
      category,
      timerSetting,
    });
  }, [language, muted, showTranslation, mode, category, timerSetting]);

  const startNewRun = useCallback(
    (overrideMode?: GameMode, overrideCategory?: PromptCategory, overrideTimer?: TimerSetting) => {
      void recordGameVisit();
      const activeMode = overrideMode ?? mode;
      const activeCat = overrideCategory ?? category;
      const activeTimer = overrideTimer ?? timerSetting;

      // 1. Authoritative seenPromptIds: from Firestore profile if logged in, or local guest stats
      const baseSeenIds = researcherProfile
        ? researcherProfile.seenPromptIds
        : stats.seenPromptIds;
      const activeShownIds = promptQueue.slice(0, promptIndex + 1).map((p) => p.id);
      const effectiveSeen = appendSeenIdsOrdered(baseSeenIds, activeShownIds);

      // 2. Strict non-repeating sampling with realistic scale progression (km -> m -> cm -> mm -> µm -> nm -> subatomic)
      // Always draw 7 prompts per wave (1 full scale progression) so Endless mode never exhausts a category upfront
      const count = CLASSIC_COUNT;
      const selection = selectQuantumPromptsStrict(activeCat, count, effectiveSeen);

      // 3. If pool reached 100% completion in this category, notify & reset this category's seen IDs
      if (selection.poolResetTriggered) {
        const msg =
          language === 'th'
            ? 'ปลดล็อกคลังคำถามครบ 100% ของหมวดนี้แล้ว — รีเซ็ตรอบใหม่'
            : '100% of this category unlocked — resetting for a fresh cycle!';
        setPoolResetNotice({ message: msg, key: Date.now() });
        soundEngine.playStreakActivate(2);
      }

      // 4. Update seen prompt IDs in stats & Firestore profile
      const firstPickedId = selection.prompts.length > 0 ? [selection.prompts[0].id] : [];
      const nextSeen = appendSeenIdsOrdered(selection.updatedSeenIds, firstPickedId);
      setStats((prev) => setCustomSeenPrompts(prev, nextSeen));
      if (researcherProfile) {
        setResearcherProfile((prev) =>
          prev ? { ...prev, seenPromptIds: nextSeen } : null
        );
        void updateCloudSeenPrompts(researcherProfile.uid, nextSeen).catch((err) => {
          console.error('Cloud seen prompts update error:', err);
        });
      }

      roundLockedRef.current = false;
      verifyingRef.current = false;
      setIsVerifyingAnswer(false);
      diveHandledRef.current = false;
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
      setGameState('PLAYING');
      soundEngine.playShrinkStart();
    },
    [
      mode,
      category,
      timerSetting,
      stats.seenPromptIds,
      researcherProfile,
      promptQueue,
      promptIndex,
      language,
    ]
  );

  const finishRound = useCallback(
    (
      tier: RarityTier,
      userInput: string,
      matchedAnswer: RoundResult['matchedAnswer'],
      autoCorrectedFrom?: string
    ) => {
      if (roundLockedRef.current) return;
      roundLockedRef.current = true;
      verifyingRef.current = false;
      setIsVerifyingAnswer(false);

      const currentPrompt = promptQueue[promptIndex];
      if (!currentPrompt) return;

      const meta = TIER_META[tier];
      const isHighTier = tier === 'rare' || tier === 'deep_cut' || tier === 'krillion';
      const nextStreak = isHighTier ? quantumStreak + 1 : 0;
      const streakActive = nextStreak >= 2;
      const streakMultiplier = streakActive ? 1.25 : 1;
      const roundOrdersShrunk = Number((meta.ordersShrunk * streakMultiplier).toFixed(4));
      const roundPoints = Math.round(meta.points * streakMultiplier);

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
      };

      setQuantumStreak(nextStreak);
      setResults((prev) => [...prev, roundResult]);
      setShrinkStartExponent(scaleExponent);
      setTotalPoints((prev) => prev + roundPoints);

      if (tier !== 'miss') {
        setScaleExponent((prev) => prev + roundOrdersShrunk);
        if (mode === 'endless' && (tier === 'deep_cut' || tier === 'krillion')) {
          setCoherence((prev) => Math.min(3, prev + 1));
        }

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
      } else if (mode === 'endless') {
        // Quantum Foam wrong/missed round: red Pixel Glitch Shake + recoil depth back upward 1 step
        const recoilStep = Math.min(scaleExponent, 1.0);
        const recoiledExp = Math.max(0, Number((scaleExponent - recoilStep).toFixed(4)));
        setScaleExponent(recoiledExp);
        setCoherence((prev) => Math.max(0, prev - 1));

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
    [promptQueue, promptIndex, timeLeft, wrongAttempts, mode, scaleExponent, quantumStreak]
  );

  // Countdown timer during PLAYING
  useEffect(() => {
    if (gameState !== 'PLAYING' || timerSetting === 0) return;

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
  }, [gameState, timerSetting]);

  // Trigger Decoherence (Miss) when clock reaches 0
  useEffect(() => {
    if (gameState === 'PLAYING' && timerSetting > 0 && timeLeft === 0) {
      finishRound('miss', '', null);
    }
  }, [gameState, timerSetting, timeLeft, finishRound]);

  // Esc key to toggle pause or close modals
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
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
  }, [gameState, guideOpen, logbookOpen, leaderboardOpen, adminOpen, researcherCardOpen]);

  const handleSubmitGuess = async (guess: string) => {
    if (gameState !== 'PLAYING' || roundLockedRef.current || verifyingRef.current) return;
    const currentPrompt = promptQueue[promptIndex];
    if (!currentPrompt) return;

    // Level 1: Immediate in-device normalization and fuzzy matching against presets & cached rare answers
    const quickOutcome = matchAnswerWithCorrection(currentPrompt, guess);
    if (quickOutcome.matched) {
      setSpellingSuggestions([]);
      finishRound(
        quickOutcome.matched.tier,
        guess,
        quickOutcome.matched,
        quickOutcome.autoCorrected ? guess : undefined
      );
      return;
    }

    // Level 2: AI Semantic Judge (gemini-flash-lite-latest)
    verifyingRef.current = true;
    setIsVerifyingAnswer(true);

    try {
      const outcome = await verifyAnswerTwoLevels(currentPrompt, guess);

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
          outcome.autoCorrected ? guess : undefined
        );
      } else {
        soundEngine.playReject();
        setWrongAttempts((prev) => (prev.includes(guess) ? prev : [...prev, guess]));
        setSpellingSuggestions(outcome.suggestions);
        setShakeTrigger((prev) => prev + 1);
        if (mode === 'endless') {
          setFoamGlitchPulse((prev) => prev + 1);
        }
      }
    } catch (err) {
      console.error('[AI Verification Error]:', err);
      soundEngine.playReject();
      setWrongAttempts((prev) => (prev.includes(guess) ? prev : [...prev, guess]));
      setShakeTrigger((prev) => prev + 1);
    } finally {
      verifyingRef.current = false;
      setIsVerifyingAnswer(false);
    }
  };

  const handlePassPrompt = () => {
    if (gameState !== 'PLAYING' || roundLockedRef.current) return;
    finishRound('miss', '', null);
  };

  const finalizeRun = useCallback(
    (finalResults: RoundResult[], finalScaleExp: number, finalPoints: number) => {
      const planckHits = finalResults.filter((r) => r.tier === 'krillion').length;
      const overallTier = getOverallQuantumTier(finalPoints, finalResults.length);
      const earnedRank = getQuantumRank(finalPoints, finalResults.length);

      const previousBest =
        mode === 'classic' ? stats.bestClassicExponent : stats.bestEndlessExponent;
      setIsNewBest(finalScaleExp > previousBest && finalScaleExp > 0);

      const record: QuantumRunRecord = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        dateIso: new Date().toISOString(),
        mode,
        category,
        totalScaleExponent: finalScaleExp,
        totalPoints: finalPoints,
        promptsCount: finalResults.length,
        planckHits,
        overallTier,
      };

      const seenIds = finalResults.map((r) => r.prompt.id);
      const updatedLocalStats = saveRunResult(stats, record, seenIds);
      setStats(updatedLocalStats);

      if (researcherProfile) {
        const mergedSeen = appendSeenIdsOrdered(researcherProfile.seenPromptIds, seenIds);
        const applied = applyRunToResearcherProfile(researcherProfile, {
          mode,
          category,
          results: finalResults,
          totalPoints: finalPoints,
          scaleExponent: finalScaleExp,
          earnedRankId: earnedRank.id,
          runRecord: record,
          seenPromptIdsMerged: mergedSeen,
        });
        setLastXpSummary({
          prevXp: researcherProfile.xp,
          nextXp: applied.nextProfile.xp,
          earnedXp: applied.xpBreakdown.totalEarnedXp,
          prevLevel: applied.prevLevel,
          newLevel: applied.newLevel,
          leveledUp: applied.leveledUp,
        });
        setResearcherProfile(applied.nextProfile);
        if (applied.leveledUp) {
          soundEngine.playStreakActivate(4);
        }
        void syncResearcherRunProgress(applied.nextProfile).catch((err) => {
          console.error('Cloud Save sync error:', err);
        });

        const activeAuthUser = auth.currentUser;
        if (activeAuthUser && !isVerifiedAdminUser(activeAuthUser)) {
          const bestScaleLabel = formatQuantumScale(finalScaleExp).fullText;
          void submitLeaderboardScore({
            user: activeAuthUser,
            profile: applied.nextProfile,
            mode,
            category,
            totalPoints: finalPoints,
            bestScaleLabel,
          }).catch((err) => {
            console.error('Leaderboard score submit error:', err);
          });

          if (
            applied.leveledUp ||
            applied.nextProfile.equippedTitle !== researcherProfile.equippedTitle
          ) {
            void syncLeaderboardProfile(activeAuthUser, applied.nextProfile).catch((err) => {
              console.error('Leaderboard level sync error:', err);
            });
          }
        }
      } else {
        const xpBreakdown = calculateRunXpBreakdown(finalResults, finalPoints, finalScaleExp);
        const prevState = getLevelStateFromTotalXp(guestXp);
        const nextXp = guestXp + xpBreakdown.totalEarnedXp;
        const nextState = getLevelStateFromTotalXp(nextXp);
        setGuestXp(nextXp);
        setLastXpSummary({
          prevXp: guestXp,
          nextXp,
          earnedXp: xpBreakdown.totalEarnedXp,
          prevLevel: prevState.level,
          newLevel: nextState.level,
          leveledUp: nextState.level > prevState.level,
        });
      }

      setGameState('GAME_OVER');
    },
    [mode, category, stats, researcherProfile, guestXp]
  );

  const currentPrompt = promptQueue[promptIndex];
  const latestResult = results[results.length - 1] ?? null;
  const latestTheme = getAnswerVisualTheme(
    latestResult?.tier,
    diveDirection === 'recoil_up'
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
      (mode === 'endless' && coherence <= 0);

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
      const replenishment = selectQuantumPromptsStrict(category, CLASSIC_COUNT, effectiveSeen);
      if (replenishment.poolResetTriggered) {
        const msg =
          language === 'th'
            ? 'ปลดล็อกคลังคำถามครบ 100% ของหมวดนี้แล้ว — รีเซ็ตรอบใหม่'
            : '100% of this category unlocked — resetting for a fresh cycle!';
        setPoolResetNotice({ message: msg, key: Date.now() });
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
    const finalSeenIds = nextPrompt
      ? appendSeenIdsOrdered(latestSeenIds, [nextPrompt.id])
      : latestSeenIds;

    if (seenModified || nextPrompt) {
      setStats((prev) => setCustomSeenPrompts(prev, finalSeenIds));
      if (researcherProfile) {
        setResearcherProfile((prev) =>
          prev ? { ...prev, seenPromptIds: finalSeenIds } : null
        );
        void updateCloudSeenPrompts(researcherProfile.uid, finalSeenIds).catch((err) => {
          console.error('Cloud seen prompts update error:', err);
        });
      }
    }

    roundLockedRef.current = false;
    verifyingRef.current = false;
    setIsVerifyingAnswer(false);
    setPromptIndex(nextIdx);
    setTimeLeft(timerSetting);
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
    finalizeRun,
  ]);

  return (
    <div className="relative min-h-dvh w-full overflow-x-hidden bg-[#050814] text-slate-100">
      <div aria-hidden="true" className="crt-scanlines fixed inset-0 pointer-events-none z-30" />
      <QuantumCanvas
        targetExponent={gameState === 'TITLE_MENU' ? 0 : scaleExponent}
        isShrinking={gameState === 'SHRINKING' || gameState === 'DIVING'}
        isTitleMenu={gameState === 'TITLE_MENU'}
        accentColor={latestAccent}
        ambienceTheme={latestTheme.key}
        diveDirection={diveDirection}
        hideRuler={gameState === 'DIVING'}
      />

      <ScaleLandmarks
        scaleExponent={scaleExponent}
        previousExponent={shrinkStartExponent}
        language={language}
        diveDirection={diveDirection}
        diveKey={diveKey}
        visible={gameState !== 'TITLE_MENU'}
      />

      {gameState === 'PLAYING' && mode === 'endless' && (
        <FoamGlitchPulseOverlay pulseKey={foamGlitchPulse} />
      )}

      {gameState === 'TITLE_MENU' && (
        <TitleScreen
          language={language}
          muted={muted}
          mode={mode}
          category={category}
          timerSetting={timerSetting}
          stats={stats}
          researcherProfile={researcherProfile}
          authBusy={authBusy}
          onToggleLanguage={() => setLanguage((l) => (l === 'th' ? 'en' : 'th'))}
          onToggleMute={() => setMuted((m) => !m)}
          onChangeMode={setMode}
          onChangeCategory={setCategory}
          onChangeTimer={setTimerSetting}
          onStartRun={() => startNewRun()}
          onOpenGuide={() => setGuideOpen(true)}
          onOpenLeaderboard={() => setLeaderboardOpen(true)}
          onOpenAdmin={() => setAdminOpen(true)}
          onPlayerLogin={() => void handlePlayerLogin()}
          onOpenResearcherCard={() => setResearcherCardOpen(true)}
        />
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
            (mode === 'endless' && coherence <= 0)
          }
          onComplete={handleShrinkComplete}
        />
      )}

      {(gameState === 'PLAYING' || gameState === 'PAUSED') && currentPrompt && (
        <PlayView
          language={language}
          muted={muted}
          showTranslation={showTranslation}
          mode={mode}
          timerSetting={timerSetting}
          currentPrompt={currentPrompt}
          promptIndex={promptIndex}
          totalPrompts={mode === 'classic' ? CLASSIC_COUNT : null}
          scaleExponent={scaleExponent}
          coherence={coherence}
          timeLeft={timeLeft}
          wrongAttempts={wrongAttempts}
          spellingSuggestions={spellingSuggestions}
          shakeTrigger={shakeTrigger}
          quantumStreak={quantumStreak}
          isVerifying={isVerifyingAnswer}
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
          onResume={() => setGameState('PLAYING')}
          onRestart={() => startNewRun()}
          onMainMenu={() => setGameState('TITLE_MENU')}
        />
      )}

      {gameState === 'GAME_OVER' && (
        <GameOverModal
          language={language}
          mode={mode}
          category={category}
          results={results}
          scaleExponent={scaleExponent}
          totalPoints={totalPoints}
          isNewBest={isNewBest}
          xpSummary={lastXpSummary}
          isLoggedIn={Boolean(researcherProfile)}
          onPlayerLogin={() => void handlePlayerLogin()}
          onOpenResearcherCard={() => setResearcherCardOpen(true)}
          onOpenLeaderboard={() => setLeaderboardOpen(true)}
          onPlayAgain={() => startNewRun()}
          onMainMenu={() => setGameState('TITLE_MENU')}
        />
      )}

      {guideOpen && gameState === 'TITLE_MENU' && (
        <GuideModal
          language={language}
          onClose={() => setGuideOpen(false)}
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
            setStats((prev) => resetSeenPrompts(prev));
            if (researcherProfile) {
              setResearcherProfile((prev) =>
                prev ? { ...prev, seenPromptIds: [] } : null
              );
              void resetCloudSeenPrompts(researcherProfile.uid).catch((err) => {
                console.error('Reset cloud seen error:', err);
              });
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
            if (auth.currentUser && !isVerifiedAdminUser(auth.currentUser)) {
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
          onClose={() => setAdminOpen(false)}
        />
      )}

      {/* Strict Pool Reset Cyberpunk Notification Banner */}
      {poolResetNotice && (
        <div
          key={poolResetNotice.key}
          className="fixed top-5 left-1/2 -translate-x-1/2 z-50 pointer-events-none px-4 max-w-lg w-full animate-bounce-subtle"
        >
          <div className="bg-[#071122]/98 border-2 border-[#FACC15] shadow-[0_0_24px_rgba(250,204,21,0.45)] px-4 py-3 flex items-center gap-3 pixel-panel">
            <div className="w-9 h-9 rounded bg-amber-950/80 border border-amber-400/80 flex items-center justify-center shrink-0">
              <RotateCcw className="w-5 h-5 text-amber-300" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="font-pixel text-[10px] text-amber-300 tracking-wider">
                {language === 'th' ? '★ คลังคำถามปลดล็อกครบ 100%' : '★ 100% CATEGORY POOL UNLOCKED'}
              </div>
              <div className="font-pixel text-xs text-white leading-snug font-bold mt-0.5">
                {poolResetNotice.message}
              </div>
            </div>
          </div>
        </div>
      )}

      <SupportCreatorButton
        language={language}
        onOpenAdmin={() => setAdminOpen(true)}
      />
    </div>
  );
}
