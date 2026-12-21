import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Activity, Pause, Volume2, VolumeX, Languages, SkipForward, Heart } from 'lucide-react';
import { CATEGORIES } from '../data/prompts';
import {
  AnswerEntry,
  GameMode,
  Language,
  RarityTier,
  TriviaPrompt,
} from '../types/game';
import { translatePromptToZh } from '../services/answerJudgeService';
import { getEventHorizonRankSnapshot } from '../utils/eventHorizonRank';
import { getLiveSpellingHints } from '../utils/matcher';
import { formatQuantumScale } from '../utils/quantumScale';
import { getPromptScale, SCALE_TAG_META } from '../utils/promptScale';
import { getCachedZhPromptTranslation } from '../utils/storage';
import { EventHorizonBadge } from './EventHorizonBadge';
import { ScaleReferenceIcon } from './ScaleReferenceIcon';

export interface EventHorizonRpFeedback {
  id: number;
  rpDelta: number;
  speedLabel: string;
  tier: RarityTier;
}

interface PlayViewProps {
  language: Language;
  muted: boolean;
  showTranslation: boolean;
  mode: GameMode;
  timerSetting: number;
  currentPrompt: TriviaPrompt;
  promptIndex: number;
  totalPrompts: number | null;
  scaleExponent: number;
  coherence: number;
  timeLeft: number;
  wrongAttempts: string[];
  spellingSuggestions: AnswerEntry[];
  shakeTrigger: number;
  quantumStreak: number;
  isVerifying?: boolean;
  isEntering?: boolean;
  ehRankStep?: number;
  ehRp?: number;
  ehRpFeedback?: EventHorizonRpFeedback | null;
  onSubmitGuess: (guess: string) => void;
  onPassPrompt: () => void;
  onTogglePause: () => void;
  onToggleMute: () => void;
  onToggleTranslation: () => void;
}

export const PlayView: React.FC<PlayViewProps> = ({
  language,
  muted,
  showTranslation,
  mode,
  timerSetting,
  currentPrompt,
  promptIndex,
  totalPrompts,
  scaleExponent,
  coherence,
  timeLeft,
  wrongAttempts,
  spellingSuggestions,
  shakeTrigger,
  quantumStreak,
  isVerifying = false,
  isEntering = false,
  ehRankStep = 0,
  ehRp = 0,
  ehRpFeedback = null,
  onSubmitGuess,
  onPassPrompt,
  onTogglePause,
  onToggleMute,
  onToggleTranslation,
}) => {
  const [inputValue, setInputValue] = useState('');
  const [zhTranslationState, setZhTranslationState] = useState<{
    promptId: string;
    text: string | null;
  }>(() => ({
    promptId: currentPrompt.id,
    text: currentPrompt.promptZh || getCachedZhPromptTranslation(currentPrompt.id),
  }));
  const inputRef = useRef<HTMLInputElement | null>(null);

  const th = language === 'th';
  const zh = language === 'zh';
  const isEh = mode === 'event_horizon';
  const isFoam = mode === 'endless';
  const formattedScale = formatQuantumScale(scaleExponent);
  const categoryMeta = CATEGORIES.find((c) => c.id === currentPrompt.category);
  const isQuantumStreak = !isEh && quantumStreak >= 2;
  const ehSnap = isEh ? getEventHorizonRankSnapshot(ehRankStep, ehRp) : null;

  useEffect(() => {
    setInputValue('');
  }, [currentPrompt.id, promptIndex]);

  useEffect(() => {
    if (isEntering) return;
    const id = window.setTimeout(() => inputRef.current?.focus(), 40);
    return () => window.clearTimeout(id);
  }, [currentPrompt.id, promptIndex, isEntering]);

  useEffect(() => {
    if (!zh) return;
    if (currentPrompt.promptZh?.trim()) {
      setZhTranslationState({ promptId: currentPrompt.id, text: currentPrompt.promptZh.trim() });
      return;
    }
    const cached = getCachedZhPromptTranslation(currentPrompt.id);
    if (cached) {
      setZhTranslationState({ promptId: currentPrompt.id, text: cached });
      return;
    }

    let cancelled = false;
    setZhTranslationState({ promptId: currentPrompt.id, text: null });
    void translatePromptToZh(currentPrompt).then((translated) => {
      if (!cancelled && translated) {
        setZhTranslationState({ promptId: currentPrompt.id, text: translated });
      }
    });
    return () => {
      cancelled = true;
    };
  }, [zh, currentPrompt]);

  const resolvedPromptZh =
    currentPrompt.promptZh?.trim() ||
    (zhTranslationState.promptId === currentPrompt.id ? zhTranslationState.text : null) ||
    getCachedZhPromptTranslation(currentPrompt.id);

  const liveHints = useMemo(() => {
    return getLiveSpellingHints(currentPrompt, inputValue);
  }, [currentPrompt, inputValue]);

  const activeSuggestions = liveHints.length > 0 ? liveHints : spellingSuggestions;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isVerifying || isEntering) return;
    const trimmed = inputValue.trim();
    if (!trimmed) return;
    onSubmitGuess(trimmed);
    setInputValue('');
  };

  const timerPct =
    timerSetting > 0 ? Math.max(0, Math.min(100, (timeLeft / timerSetting) * 100)) : 100;
  const isUrgent = timerSetting > 0 && timeLeft <= 5 && !isVerifying;

  return (
    <div className="relative z-10 min-h-dvh w-full flex flex-col justify-between pointer-events-none">
      {/* Event Horizon Urgent Crimson Edge Vignette during Last 5s */}
      {isEh && isUrgent && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-10 pointer-events-none eh-urgent-vignette"
        />
      )}

      {/* Floating +RP / -RP Center Feedback Burst */}
      {ehRpFeedback && (
        <div
          key={ehRpFeedback.id}
          aria-live="polite"
          className="fixed left-1/2 top-1/3 z-30 pointer-events-none select-none animate-eh-rp-float"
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

      {/* Unobtrusive Top Perimeter Pixel HUD */}
      <header
        className={`w-full px-5 sm:px-8 pt-4 pb-2 flex items-start justify-between gap-4 relative z-20 ${
          isEntering ? 'animate-longtake-hud-enter' : ''
        }`}
      >
        <div
          className={`${
            isEntering ? 'pointer-events-none' : 'pointer-events-auto'
          } flex flex-wrap items-center gap-x-5 gap-y-2 px-4 py-2.5 pixel-panel ${
            isEh
              ? 'bg-[#10071D]/94 border-2 border-[#FACC15]/75'
              : isFoam
              ? 'bg-[#12071A]/94 border-2 border-[#F472B6]/70 shadow-[0_0_18px_rgba(244,114,182,0.18),4px_4px_0_rgba(2,6,23,0.85)]'
              : 'bg-[var(--theme-bg-panel)]/92 border-2 border-[var(--theme-accent)]/55'
          }`}
        >
          <div>
            <div className="font-pixel text-[10px] text-slate-400">
              {th ? 'ขนาดปัจจุบัน' : zh ? '当前尺度' : 'SIZE'}
            </div>
            <div className="flex items-baseline gap-2">
              <span
                className={`font-mono-num text-base sm:text-lg font-bold leading-tight tabular-nums ${
                  isFoam ? 'text-[#F472B6]' : 'text-[var(--theme-accent)]'
                }`}
              >
                {zh ? formattedScale.fullTextZh : formattedScale.fullText}
              </span>
            </div>
          </div>

          <div className="h-8 w-0.5 bg-slate-700 hidden sm:block" />

          <div className="flex items-center gap-2.5">
            <ScaleReferenceIcon unit={formattedScale.unit} className="w-6 h-6 shrink-0" />
            <div>
              <div className="font-pixel text-[10px] text-slate-400">
                {th ? 'เทียบขนาด' : zh ? '尺度参照' : 'COMPARISON'}
              </div>
              <div className="text-xs sm:text-sm font-semibold text-slate-100">
                {th
                  ? formattedScale.comparisonTh
                  : zh
                  ? formattedScale.comparisonZh
                  : formattedScale.comparisonEn}
              </div>
            </div>
          </div>

          <div className="h-8 w-0.5 bg-slate-700 hidden sm:block" />

          <div>
            <div className="font-pixel text-[10px] text-slate-400">
              {th ? 'ข้อที่' : zh ? '题号' : 'PROMPT'}
            </div>
            <div className="font-mono-num text-sm sm:text-base font-bold text-slate-100 tabular-nums leading-tight">
              {totalPrompts !== null ? `${promptIndex + 1}/${totalPrompts}` : `#${promptIndex + 1}`}
            </div>
          </div>

          {(mode === 'endless' || isEh) && (
            <>
              <div className="h-8 w-0.5 bg-slate-700" />
              <div>
                <div className="font-pixel text-[10px] text-slate-400">
                  {isEh
                    ? th
                      ? 'ชีวิต'
                      : zh
                      ? '生命值'
                      : 'LIVES'
                    : th
                    ? 'เสถียรภาพ'
                    : zh
                    ? '稳定度'
                    : 'COHERENCE'}
                </div>
                <div
                  className="flex items-center gap-1 mt-0.5"
                  aria-label={`Lives ${coherence} of 3`}
                >
                  {[0, 1, 2].map((idx) =>
                    isEh ? (
                      <Heart
                        key={idx}
                        className={`w-4 h-4 ${
                          idx < coherence
                            ? 'text-rose-400 fill-rose-500'
                            : 'text-slate-700'
                        }`}
                      />
                    ) : (
                      <Activity
                        key={idx}
                        className={`w-4 h-4 ${
                          idx < coherence
                            ? isFoam
                              ? 'text-[#F472B6]'
                              : 'text-[var(--theme-accent)]'
                            : 'text-slate-600'
                        }`}
                      />
                    )
                  )}
                </div>
              </div>
            </>
          )}

          {isEh && ehSnap && (
            <>
              <div className="h-8 w-0.5 bg-amber-500/35 hidden md:block" />
              <div className="flex flex-col gap-0.5">
                <EventHorizonBadge rankStep={ehRankStep} rp={ehRp} size="xs" />
                <div className="font-mono-num text-[11px] font-semibold text-amber-200 tabular-nums">
                  {ehSnap.rp}/{ehSnap.maxRp} RP
                </div>
              </div>
            </>
          )}
        </div>

        {/* Right Pixel Utility Controls */}
        <div
          className={`${
            isEntering ? 'pointer-events-none' : 'pointer-events-auto'
          } flex items-center gap-2 shrink-0`}
        >
          <button
            type="button"
            disabled={isEntering}
            onClick={onToggleTranslation}
            title={
              th
                ? 'สลับคำแปลภาษาไทย'
                : zh
                ? '切换中英双语对照'
                : 'Toggle Thai Prompt Subtitle'
            }
            className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-pixel border-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              showTranslation
                ? isFoam
                  ? 'bg-pink-500/15 border-[#F472B6] text-pink-200'
                  : 'bg-[rgba(var(--theme-glow-rgb),0.15)] border-[var(--theme-accent)] text-[var(--theme-accent-text)]'
                : isFoam
                ? 'bg-[#12071A]/92 border-slate-600 text-slate-300 hover:border-[#F472B6]/70 hover:text-white'
                : 'bg-[var(--theme-bg-panel)]/92 border-slate-600 text-slate-300 hover:text-white'
            }`}
          >
            <Languages className="w-4 h-4" />
            <span className="hidden sm:inline">
              {th ? 'คำแปล' : zh ? '译文对照' : 'TH HINT'}
            </span>
          </button>

          <button
            type="button"
            disabled={isEntering}
            onClick={onToggleMute}
            aria-label={muted ? (zh ? '开启音效' : 'Unmute') : zh ? '静音' : 'Mute'}
            className={`p-2 border-2 border-slate-600 text-slate-200 transition-colors cursor-pointer ${
              isFoam
                ? 'bg-[#12071A]/92 hover:border-[#F472B6]'
                : 'bg-[var(--theme-bg-panel)]/92 hover:border-[var(--theme-accent)]'
            }`}
          >
            {muted ? (
              <VolumeX className="w-4 h-4 text-slate-400" />
            ) : (
              <Volume2 className={`w-4 h-4 ${isFoam ? 'text-[#F472B6]' : 'text-[var(--theme-accent)]'}`} />
            )}
          </button>

          <button
            type="button"
            disabled={isEntering}
            onClick={onTogglePause}
            aria-label={zh ? '暂停' : 'Pause'}
            className={`inline-flex items-center gap-1.5 px-3 py-2 border-2 border-slate-600 text-slate-200 text-xs font-pixel transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              isFoam
                ? 'bg-[#12071A]/92 hover:border-[#F472B6]'
                : 'bg-[var(--theme-bg-panel)]/92 hover:border-[var(--theme-accent)]'
            }`}
          >
            <Pause className="w-4 h-4" />
            <span className="hidden sm:inline">{th ? 'พัก' : zh ? '暂停' : 'PAUSE'}</span>
          </button>
        </div>
      </header>

      {/* Center Stage (Active Prompt) */}
      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 py-4 relative z-20">
        <div
          className={`${
            isEntering ? 'pointer-events-none animate-longtake-card-enter' : 'pointer-events-auto'
          } w-full max-w-xl border-2 p-6 sm:p-8 space-y-6 transition-shadow duration-300 ${
            isEh
              ? `bg-gradient-to-b from-[#160827]/96 via-[#12091E]/96 to-[#070B19]/97 ${
                  isUrgent
                    ? 'border-[#EF4444] shadow-[0_0_28px_rgba(239,68,68,0.48)] eh-border-tremor'
                    : 'border-[#FACC15] shadow-[0_0_26px_rgba(250,204,21,0.25),0_0_40px_rgba(168,85,247,0.22)]'
                }`
              : isFoam
              ? isQuantumStreak
                ? 'bg-gradient-to-b from-[#1C082A]/96 via-[#12091E]/96 to-[#080B18]/97 border-[#F472B6] pixel-foam-streak-glow'
                : 'bg-gradient-to-b from-[#150720]/95 via-[#0E091B]/95 to-[#070B18]/96 border-[#F472B6]/80 pixel-foam-glow'
              : isQuantumStreak
              ? 'bg-gradient-to-b from-[#170C2E]/96 via-[#0C122B]/96 to-[#071122]/96 border-[#FACC15] pixel-streak-glow'
              : 'bg-[var(--theme-bg-panel)]/94 border-[var(--theme-accent)]/75 pixel-cta-glow'
          }`}
        >
          {/* Category + Quantum Streak + Timer Row */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              {isEh && (
                <span className="font-pixel text-[10px] px-1.5 py-0.5 border border-[#FACC15]/70 bg-amber-950/60 text-[#FACC15]">
                  {zh ? '事件视界' : 'EVENT HORIZON'}
                </span>
              )}
              <span
                className={`font-pixel tracking-wide ${
                  isEh
                    ? 'text-purple-300'
                    : isFoam
                    ? 'text-[#F472B6]'
                    : isQuantumStreak
                    ? 'text-amber-300'
                    : 'text-[var(--theme-accent)]'
                }`}
              >
                {categoryMeta
                  ? th
                    ? categoryMeta.labelTh
                    : zh
                    ? categoryMeta.labelZh
                    : categoryMeta.labelEn
                  : currentPrompt.category.toUpperCase()}
              </span>
              {(() => {
                const scaleTag = getPromptScale(currentPrompt);
                const meta = SCALE_TAG_META[scaleTag];
                return (
                  <span
                    className={`inline-flex items-center gap-1 font-pixel text-[10px] px-2 py-0.5 border ${meta.borderClass} ${meta.bgClass} ${meta.textClass}`}
                    title={th ? meta.comparisonTh : zh ? meta.comparisonZh : meta.comparisonEn}
                  >
                    <span
                      className="inline-block w-1.5 h-1.5 rounded-full"
                      style={{ backgroundColor: meta.color }}
                    />
                    <span>{th ? meta.labelTh : zh ? meta.labelZh : meta.labelEn}</span>
                  </span>
                );
              })()}
              {isQuantumStreak && (
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 border font-pixel text-[11px] font-bold tracking-wide whitespace-nowrap ${
                    isFoam
                      ? 'bg-gradient-to-r from-pink-950/95 via-fuchsia-900/85 to-purple-950/90 border-[#F472B6] text-pink-200'
                      : 'bg-gradient-to-r from-purple-900/95 via-fuchsia-900/85 to-amber-900/85 border-[#FACC15] text-amber-200'
                  }`}
                >
                  <span>⚡ QUANTUM STREAK x{quantumStreak}</span>
                  <span
                    className={`font-mono-num ${
                      isFoam ? 'text-pink-300/90' : 'text-purple-200/90'
                    }`}
                  >
                    1.25×
                  </span>
                </span>
              )}
            </div>
            {timerSetting > 0 ? (
              <div className="flex items-center gap-2">
                {isVerifying && (
                  <span
                    className={`font-pixel text-[10px] px-2 py-0.5 border animate-pulse ${
                      isFoam
                        ? 'border-[#F472B6]/75 bg-pink-950/75 text-pink-200'
                        : 'border-cyan-400/75 bg-cyan-950/75 text-cyan-200'
                    }`}
                  >
                    {th
                      ? '⏸ หยุดเวลา · AI กำลังตรวจ...'
                      : zh
                      ? '⏸ 计时已冻结 · AI 判定中...'
                      : '⏸ TIMER FROZEN · VALIDATING'}
                  </span>
                )}
                <span
                  className={`font-mono-num font-bold text-sm sm:text-base px-2.5 py-0.5 border-2 tabular-nums leading-tight ${
                    isVerifying
                      ? isFoam
                        ? 'text-pink-200 border-[#F472B6] bg-pink-950/60'
                        : 'text-cyan-200 border-cyan-400 bg-cyan-950/60'
                      : isUrgent
                      ? 'text-rose-200 border-[#EF4444] bg-rose-950/75 animate-pulse'
                      : isEh
                      ? 'text-amber-200 border-amber-400/70 bg-amber-950/40'
                      : isFoam
                      ? 'text-pink-200 border-pink-500/45 bg-[#150820]/85'
                      : 'text-slate-200 border-slate-600 bg-slate-900/80'
                  }`}
                >
                  {isEh
                    ? timeLeft <= 5
                      ? `${Math.max(0, timeLeft).toFixed(1)}s`
                      : `${Math.ceil(timeLeft)}s`
                    : `${Math.ceil(timeLeft)}s`}
                </span>
              </div>
            ) : (
              <span className="font-pixel text-slate-400">
                {th ? 'จับเวลา' : zh ? '不限时' : 'RELAXED'}
              </span>
            )}
          </div>

          {/* Pixel Countdown Bar */}
          {timerSetting > 0 && (
            <div
              className={`w-full h-2.5 overflow-hidden ${
                isFoam
                  ? 'bg-[#14071E] border border-pink-500/35'
                  : 'bg-slate-900 border border-slate-700'
              }`}
            >
              <div
                className={`h-full ${isEh ? 'transition-none' : 'transition-[width] duration-300 ease-linear'} ${
                  isVerifying
                    ? isFoam
                      ? 'bg-[#F472B6] animate-pulse'
                      : 'bg-[var(--theme-accent)] animate-pulse'
                    : isUrgent
                    ? 'bg-gradient-to-r from-[#E11D48] via-[#EF4444] to-[#FB7185] shadow-[0_0_12px_rgba(239,68,68,0.85)]'
                    : isEh
                    ? 'bg-gradient-to-r from-[#FACC15] via-[#C084FC] to-[#38BDF8]'
                    : isFoam
                    ? 'bg-gradient-to-r from-[#EC4899] via-[#F472B6] to-[#E879F9] shadow-[0_0_12px_rgba(244,114,182,0.55)]'
                    : 'bg-[var(--theme-accent)]'
                }`}
                style={{ width: `${timerPct}%` }}
              />
            </div>
          )}

          {/* Prompt Question */}
          <div className="space-y-2">
            {zh ? (
              resolvedPromptZh ? (
                <>
                  <h2 className="font-sans text-2xl sm:text-3xl font-bold text-white leading-snug text-balance">
                    {!currentPrompt.promptZh && (
                      <span
                        className={`inline-block align-middle mr-2 px-1.5 py-0.5 text-[10px] font-pixel border tracking-wide ${
                          isFoam
                            ? 'bg-pink-950/80 border-[#F472B6]/60 text-pink-200'
                            : 'bg-cyan-950/80 border-cyan-400/60 text-cyan-200'
                        }`}
                      >
                        AI 译
                      </span>
                    )}
                    <span>{resolvedPromptZh}</span>
                  </h2>
                  {showTranslation && currentPrompt.prompt && (
                    <p
                      className={`text-sm leading-relaxed flex flex-wrap items-center gap-1.5 ${
                        isFoam ? 'text-pink-200/85' : 'text-cyan-200/85'
                      }`}
                    >
                      <span className="inline-block px-1.5 py-0.5 text-[10px] font-pixel bg-slate-900 border border-slate-600 text-slate-300">
                        EN
                      </span>
                      <span>{currentPrompt.prompt}</span>
                    </p>
                  )}
                </>
              ) : (
                <h2 className="font-sans text-2xl sm:text-3xl font-bold text-white leading-snug text-balance">
                  <span
                    className={`inline-block align-middle mr-2.5 px-1.5 py-0.5 text-[11px] font-pixel bg-slate-900 border tracking-wider ${
                      isFoam
                        ? 'border-[#F472B6]/70 text-[#F472B6]'
                        : 'border-[#38BDF8]/70 text-[#38BDF8]'
                    }`}
                  >
                    [EN]
                  </span>
                  <span>{currentPrompt.prompt}</span>
                </h2>
              )
            ) : (
              <>
                <h2 className="font-sans text-2xl sm:text-3xl font-bold text-white leading-snug text-balance">
                  {currentPrompt.prompt}
                </h2>
                {showTranslation && (
                  <p
                    className={`text-sm leading-relaxed ${
                      isFoam ? 'text-pink-200/85' : 'text-cyan-200/85'
                    }`}
                  >
                    {currentPrompt.promptTh}
                  </p>
                )}
              </>
            )}
          </div>

          {/* Pixel Input Form */}
          <form
            onSubmit={handleSubmit}
            className={`space-y-3 ${isEntering ? 'animate-longtake-input-enter' : ''}`}
          >
            <div
              key={shakeTrigger}
              className={`flex flex-col sm:flex-row gap-2.5 ${
                shakeTrigger > 0 ? 'animate-input-shake' : ''
              }`}
            >
              <input
                ref={inputRef}
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                disabled={isVerifying || isEntering}
                placeholder={
                  isEh
                    ? th
                      ? 'ตอบให้ตรงเงื่อนไขภายใน 15 วินาที (ตอบผิดเสีย 1 ชีวิต & -RP)...'
                      : zh
                      ? '请在 15 秒内精准作答（答错扣 1 生命值并扣减 RP）...'
                      : 'Answer accurately within 15s (mistake = -1 life & -RP)...'
                    : th
                    ? 'พิมพ์คำตอบ (ภาษาไทย หรือ English)...'
                    : zh
                    ? '输入答案（支持 简体中文 或 English）...'
                    : 'Type your answer (English or ไทย)...'
                }
                autoComplete="off"
                autoCorrect="off"
                spellCheck={false}
                className={`flex-1 px-4 py-3.5 border-2 focus:outline-none text-white placeholder:text-slate-400 text-base font-mono-num ${
                  isVerifying ? 'opacity-70 cursor-wait' : ''
                } ${
                  isEh
                    ? 'bg-[#0B172B] border-amber-400/50 focus:border-[#FACC15]'
                    : isFoam
                    ? 'bg-[#12071D] border-[#F472B6]/50 focus:border-[#F472B6] focus:ring-2 focus:ring-[#F472B6]/35 focus:shadow-[0_0_16px_rgba(244,114,182,0.28)]'
                    : 'bg-[var(--theme-bg-surface)] border-[var(--theme-accent)]/45 focus:border-[var(--theme-accent)]'
                }`}
              />
              <button
                type="submit"
                disabled={!inputValue.trim() || isVerifying || isEntering}
                className={`px-6 py-3.5 disabled:bg-slate-800 disabled:text-slate-500 border-2 disabled:border-slate-700 disabled:shadow-none font-pixel font-bold text-sm tracking-wider transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed ${
                  isEh
                    ? 'bg-[#FACC15] hover:bg-amber-300 border-[#FACC15] text-slate-950'
                    : isFoam
                    ? 'bg-[#F472B6] hover:bg-[#F9A8D4] border-[#F472B6] text-slate-950 shadow-[0_0_16px_rgba(244,114,182,0.38)]'
                    : 'bg-[var(--theme-accent)] hover:bg-[var(--theme-accent-light)] border-[var(--theme-accent)] text-slate-950'
                }`}
              >
                {isVerifying ? (
                  <span className="animate-pulse">
                    {th ? 'AI กำลังตรวจ...' : zh ? 'AI 判定中...' : 'VALIDATING...'}
                  </span>
                ) : (
                  <span>{th ? 'ส่งคำตอบ' : zh ? '提交答案' : 'SUBMIT'}</span>
                )}
              </button>
            </div>

            {/* Wrong Guess Feedback + Pass Action */}
            <div className="flex items-center justify-between gap-3 min-h-[24px] text-xs">
              <div className="text-rose-300/90 font-mono-num">
                {wrongAttempts.length > 0 && (
                  <span>
                    {th
                      ? 'ยังไม่พบในคลังคำตอบ: '
                      : zh
                      ? '尚未收录于答案库: '
                      : 'Not recognized: '}
                    <span className="text-slate-300">
                      {wrongAttempts.slice(-3).join(' · ')}
                    </span>
                  </span>
                )}
              </div>
              <button
                type="button"
                disabled={isVerifying || isEntering}
                onClick={onPassPrompt}
                className={`inline-flex items-center gap-1 text-slate-400 hover:text-slate-100 font-pixel text-[11px] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isVerifying ? 'opacity-40 cursor-not-allowed' : ''
                }`}
              >
                <SkipForward className="w-3.5 h-3.5" />
                <span>{th ? 'ยอมแพ้ข้อนี้' : zh ? '跳过本题' : 'PASS'}</span>
              </button>
            </div>

            {/* Live & Post-Submit Spelling Correction Helper */}
            {!isEh && activeSuggestions.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="text-xs text-amber-300 font-medium">
                  {th
                    ? 'ตัวช่วยแก้คำผิด (คลิกเพื่อส่ง):'
                    : zh
                    ? '拼写纠错建议（点击即可提交）:'
                    : 'Spelling helper (click to submit):'}
                </span>
                {activeSuggestions.map((sug) => (
                  <button
                    key={sug.label}
                    type="button"
                    disabled={isVerifying || isEntering}
                    onClick={() => {
                      setInputValue('');
                      onSubmitGuess(sug.label);
                    }}
                    className="px-3 py-1 bg-amber-500/15 hover:bg-amber-400/25 border-2 border-amber-400/70 text-amber-200 text-xs font-mono-num font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {sug.label}
                  </button>
                ))}
              </div>
            )}
          </form>
        </div>
      </main>

      {/* Bottom Quiet Pixel Hint */}
      <footer
        className={`px-5 sm:px-8 pb-5 text-right text-[11px] text-slate-400/80 font-pixel tracking-wide hidden sm:block relative z-20 ${
          isEntering ? 'animate-longtake-hint-enter' : ''
        }`}
      >
        {isEh
          ? th
            ? 'ตอบไว ≤3s รับ x2.0 RP · หยุดนาฬิการะหว่างรอ AI ตรวจ'
            : zh
            ? '≤3 秒极速作答享 x2.0 RP · AI 判定期间计时自动冻结'
            : 'SPEED ≤3s = x2.0 RP · CLOCK FREEZES DURING AI VALIDATION'
          : th
          ? 'พิมพ์คำตอบที่หายากที่สุด · กด ENTER เพื่อส่ง'
          : zh
          ? '输入越冷门稀有的答案，坍缩尺度越小 · 按 ENTER 提交'
          : 'AIM FOR THE RAREST ANSWER · ENTER TO SUBMIT'}
      </footer>
    </div>
  );
};
