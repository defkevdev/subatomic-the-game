/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { QuantumCanvas } from './components/QuantumCanvas';
import { TitleScreen } from './components/TitleScreen';
import { PlayView } from './components/PlayView';
import { QuantumShrinkOverlay } from './components/QuantumShrinkOverlay';
import { GameOverModal, GameOverXpSummary, LogbookModal, PauseModal } from './components/Modals';
import { AdminModal } from './components/AdminModal';
import { ResearcherIdModal } from './components/ResearcherIdModal';
import { SupportCreatorButton } from './components/SupportCreatorButton';
import { getOverallQuantumTier, selectQuantumPrompts, TIER_META } from './data/prompts';
import { auth, signInWithGoogle, signOutGoogle } from './firebase';
import {
  loadOrCreateResearcherProfile,
  resetCloudSeenPrompts,
  syncResearcherRunProgress,
} from './services/researcherService';
import {
  AnswerEntry,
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
import { getQuantumRank } from './utils/quantumRank';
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
  const [logbookOpen, setLogbookOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [researcherCardOpen, setResearcherCardOpen] = useState(false);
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

  const roundLockedRef = useRef(false);
  const shrinkHandledRef = useRef(false);
  const statsRef = useRef(stats);
  statsRef.current = stats;

  // Sync Firebase Google Auth Player Session & Cloud Save Profile
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (!user || !user.emailVerified) {
        setResearcherProfile(null);
        setResearcherCardOpen(false);
        return;
      }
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
      const activeMode = overrideMode ?? mode;
      const activeCat = overrideCategory ?? category;
      const activeTimer = overrideTimer ?? timerSetting;

      const activeShownIds = promptQueue.slice(0, promptIndex + 1).map((p) => p.id);
      const effectiveSeen = appendSeenIdsOrdered(stats.seenPromptIds, activeShownIds);

      const count = activeMode === 'classic' ? CLASSIC_COUNT : 35;
      const picked = selectQuantumPrompts(activeCat, count, effectiveSeen);

      if (picked.length > 0) {
        setStats((prev) => markPromptsSeen(prev, [...activeShownIds, picked[0].id]));
      }

      roundLockedRef.current = false;
      setPromptQueue(picked);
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
      setGameState('PLAYING');
      soundEngine.playShrinkStart();
    },
    [mode, category, timerSetting, stats.seenPromptIds, promptQueue, promptIndex]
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
      setScaleExponent((prev) => prev + roundOrdersShrunk);
      setTotalPoints((prev) => prev + roundPoints);

      if (mode === 'endless') {
        if (tier === 'miss') {
          setCoherence((prev) => Math.max(0, prev - 1));
        } else if (tier === 'deep_cut' || tier === 'krillion') {
          setCoherence((prev) => Math.min(3, prev + 1));
        }
      }

      shrinkHandledRef.current = false;
      soundEngine.playTierSound(tier);
      soundEngine.playQuantumWarp(roundOrdersShrunk);
      if (streakActive) {
        soundEngine.playStreakActivate(nextStreak);
      }
      setGameState('SHRINKING');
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
      if (researcherCardOpen) {
        setResearcherCardOpen(false);
        return;
      }
      if (adminOpen) {
        setAdminOpen(false);
        return;
      }
      if (gameState === 'TITLE_MENU' && logbookOpen) {
        setLogbookOpen(false);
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
  }, [gameState, logbookOpen, adminOpen, researcherCardOpen]);

  const handleSubmitGuess = (guess: string) => {
    if (gameState !== 'PLAYING' || roundLockedRef.current) return;
    const currentPrompt = promptQueue[promptIndex];
    if (!currentPrompt) return;

    const outcome = matchAnswerWithCorrection(currentPrompt, guess);
    if (outcome.matched) {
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
  const latestAccent = latestResult ? TIER_META[latestResult.tier].color : '#22D3EE';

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
    // Replenish queue seamlessly in Quantum Foam Survival without repeating recent prompts
    if (mode === 'endless' && nextIdx >= promptQueue.length - 3) {
      const usedIds = promptQueue.map((p) => p.id);
      const effectiveSeen = appendSeenIdsOrdered(stats.seenPromptIds, usedIds);
      const more = selectQuantumPrompts(category, 25, effectiveSeen);
      nextQueue = [...promptQueue, ...more];
      setPromptQueue(nextQueue);
    }

    const nextPrompt = nextQueue[nextIdx];
    if (nextPrompt) {
      setStats((prev) => markPromptsSeen(prev, [nextPrompt.id]));
    }

    roundLockedRef.current = false;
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
    category,
    timerSetting,
    finalizeRun,
  ]);

  return (
    <div className="relative min-h-dvh w-full overflow-x-hidden bg-[#050814] text-slate-100">
      <div aria-hidden="true" className="crt-scanlines fixed inset-0 pointer-events-none z-30" />
      <QuantumCanvas
        targetExponent={gameState === 'TITLE_MENU' ? 0 : scaleExponent}
        isShrinking={gameState === 'SHRINKING'}
        isTitleMenu={gameState === 'TITLE_MENU'}
        accentColor={latestAccent}
      />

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
          onOpenLogbook={() => setLogbookOpen(true)}
          onOpenAdmin={() => setAdminOpen(true)}
          onPlayerLogin={() => void handlePlayerLogin()}
          onOpenResearcherCard={() => setResearcherCardOpen(true)}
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
          onPlayAgain={() => startNewRun()}
          onMainMenu={() => setGameState('TITLE_MENU')}
        />
      )}

      {logbookOpen && gameState === 'TITLE_MENU' && (
        <LogbookModal
          language={language}
          stats={stats}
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
          onProfileUpdated={(next) => setResearcherProfile(next)}
          onSignOut={() => void handlePlayerSignOut()}
          onClose={() => setResearcherCardOpen(false)}
        />
      )}

      {adminOpen && (
        <AdminModal
          language={language}
          onClose={() => setAdminOpen(false)}
        />
      )}

      <SupportCreatorButton
        language={language}
        onOpenAdmin={() => setAdminOpen(true)}
      />
    </div>
  );
}
