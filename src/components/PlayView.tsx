import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Activity, Pause, Volume2, VolumeX, Languages, SkipForward } from 'lucide-react';
import { CATEGORIES } from '../data/prompts';
import {
  AnswerEntry,
  GameMode,
  Language,
  TimerSetting,
  TriviaPrompt,
} from '../types/game';
import { getLiveSpellingHints } from '../utils/matcher';
import { formatQuantumScale } from '../utils/quantumScale';
import { getPromptScale, SCALE_TAG_META } from '../utils/promptScale';
import { ScaleReferenceIcon } from './ScaleReferenceIcon';

interface PlayViewProps {
  language: Language;
  muted: boolean;
  showTranslation: boolean;
  mode: GameMode;
  timerSetting: TimerSetting;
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
  onSubmitGuess,
  onPassPrompt,
  onTogglePause,
  onToggleMute,
  onToggleTranslation,
}) => {
  const [inputValue, setInputValue] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  const th = language === 'th';
  const formattedScale = formatQuantumScale(scaleExponent);
  const categoryMeta = CATEGORIES.find((c) => c.id === currentPrompt.category);
  const isQuantumStreak = quantumStreak >= 2;

  useEffect(() => {
    setInputValue('');
  }, [currentPrompt.id, promptIndex]);

  useEffect(() => {
    const id = window.setTimeout(() => inputRef.current?.focus(), 40);
    return () => window.clearTimeout(id);
  }, [currentPrompt.id, promptIndex]);

  const liveHints = useMemo(() => {
    return getLiveSpellingHints(currentPrompt, inputValue);
  }, [currentPrompt, inputValue]);

  const activeSuggestions = liveHints.length > 0 ? liveHints : spellingSuggestions;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inputValue.trim();
    if (!trimmed) return;
    onSubmitGuess(trimmed);
    setInputValue('');
  };

  const timerPct =
    timerSetting > 0 ? Math.max(0, Math.min(100, (timeLeft / timerSetting) * 100)) : 100;
  const isUrgent = timerSetting > 0 && timeLeft <= 5;

  return (
    <div className="relative z-10 min-h-dvh w-full flex flex-col justify-between pointer-events-none">
      {/* Unobtrusive Top Perimeter Pixel HUD */}
      <header className="w-full px-5 sm:px-8 pt-4 pb-2 flex items-start justify-between gap-4">
        <div className="pointer-events-auto flex flex-wrap items-center gap-x-5 gap-y-2 bg-[#071122]/92 border-2 border-[#38BDF8]/55 px-4 py-2.5 pixel-panel">
          <div>
            <div className="font-pixel text-[10px] text-slate-400">
              {th ? 'ขนาดปัจจุบัน' : 'SIZE'}
            </div>
            <div className="flex items-baseline gap-2">
              <span className="font-mono-num text-base sm:text-lg font-bold text-[#38BDF8] leading-tight">
                {formattedScale.fullText}
              </span>
            </div>
          </div>

          <div className="h-8 w-0.5 bg-slate-700 hidden sm:block" />

          <div className="flex items-center gap-2.5">
            <ScaleReferenceIcon unit={formattedScale.unit} className="w-6 h-6 shrink-0" />
            <div>
              <div className="font-pixel text-[10px] text-slate-400">
                {th ? 'เทียบขนาด' : 'COMPARISON'}
              </div>
              <div className="text-xs sm:text-sm font-semibold text-slate-100">
                {th ? formattedScale.comparisonTh : formattedScale.comparisonEn}
              </div>
            </div>
          </div>

          <div className="h-8 w-0.5 bg-slate-700 hidden sm:block" />

          <div>
            <div className="font-pixel text-[10px] text-slate-400">
              {th ? 'ข้อที่' : 'PROMPT'}
            </div>
            <div className="font-pixel text-sm font-bold text-slate-100">
              {mode === 'classic' && totalPrompts !== null
                ? `${promptIndex + 1}/${totalPrompts}`
                : `#${promptIndex + 1}`}
            </div>
          </div>

          {mode === 'endless' && (
            <>
              <div className="h-8 w-0.5 bg-slate-700" />
              <div>
                <div className="font-pixel text-[10px] text-slate-400">
                  {th ? 'เสถียรภาพ' : 'COHERENCE'}
                </div>
                <div
                  className="flex items-center gap-1 mt-0.5"
                  aria-label={`Coherence ${coherence} of 3`}
                >
                  {[0, 1, 2].map((idx) => (
                    <Activity
                      key={idx}
                      className={`w-4 h-4 ${
                        idx < coherence ? 'text-[#38BDF8]' : 'text-slate-600'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Right Pixel Utility Controls */}
        <div className="pointer-events-auto flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleTranslation}
            title={th ? 'สลับคำแปลภาษาไทย' : 'Toggle Thai Prompt Subtitle'}
            className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-pixel border-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              showTranslation
                ? 'bg-cyan-500/15 border-[#38BDF8] text-cyan-200'
                : 'bg-[#071122]/92 border-slate-600 text-slate-300 hover:text-white'
            }`}
          >
            <Languages className="w-4 h-4" />
            <span className="hidden sm:inline">{th ? 'คำแปล' : 'TH HINT'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Unmute' : 'Mute'}
            className="p-2 bg-[#071122]/92 border-2 border-slate-600 text-slate-200 hover:border-[#38BDF8] transition-colors cursor-pointer"
          >
            {muted ? (
              <VolumeX className="w-4 h-4 text-slate-400" />
            ) : (
              <Volume2 className="w-4 h-4 text-[#38BDF8]" />
            )}
          </button>

          <button
            type="button"
            onClick={onTogglePause}
            aria-label="Pause"
            className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#071122]/92 border-2 border-slate-600 text-slate-200 hover:border-[#38BDF8] text-xs font-pixel transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Pause className="w-4 h-4" />
            <span className="hidden sm:inline">{th ? 'พัก' : 'PAUSE'}</span>
          </button>
        </div>
      </header>

      {/* Center Stage (Active Prompt) */}
      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 py-4">
        <div
          className={`pointer-events-auto w-full max-w-xl border-2 p-6 sm:p-8 space-y-6 transition-shadow duration-300 ${
            isQuantumStreak
              ? 'bg-gradient-to-b from-[#170C2E]/96 via-[#0C122B]/96 to-[#071122]/96 border-[#FACC15] pixel-streak-glow'
              : 'bg-[#071122]/94 border-[#38BDF8]/75 pixel-cta-glow'
          }`}
        >
            {/* Category + Quantum Streak + Timer Row */}
            <div className="flex flex-wrap items-center justify-between gap-2.5 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`font-pixel tracking-wide ${
                    isQuantumStreak ? 'text-amber-300' : 'text-[#38BDF8]'
                  }`}
                >
                  {categoryMeta ? (th ? categoryMeta.labelTh : categoryMeta.labelEn) : ''}
                </span>
                {(() => {
                  const scaleTag = getPromptScale(currentPrompt);
                  const meta = SCALE_TAG_META[scaleTag];
                  return (
                    <span
                      className={`inline-flex items-center gap-1 font-pixel text-[10px] px-2 py-0.5 border ${meta.borderClass} ${meta.bgClass} ${meta.textClass}`}
                      title={th ? meta.comparisonTh : meta.comparisonEn}
                    >
                      <span
                        className="inline-block w-1.5 h-1.5 rounded-full"
                        style={{ backgroundColor: meta.color }}
                      />
                      <span>{th ? meta.labelTh : meta.labelEn}</span>
                    </span>
                  );
                })()}
                {isQuantumStreak && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-gradient-to-r from-purple-900/95 via-fuchsia-900/85 to-amber-900/85 border border-[#FACC15] font-pixel text-[11px] font-bold text-amber-200 tracking-wide whitespace-nowrap">
                    <span>⚡ QUANTUM STREAK x{quantumStreak}</span>
                    <span className="font-mono-num text-purple-200/90">1.25×</span>
                  </span>
                )}
              </div>
              {timerSetting > 0 ? (
                <span
                  className={`font-pixel font-bold text-sm px-2.5 py-0.5 border-2 ${
                    isUrgent
                      ? 'text-rose-300 border-[#FF3B7F] bg-rose-950/60'
                      : 'text-slate-200 border-slate-600 bg-slate-900/80'
                  }`}
                >
                  {timeLeft}s
                </span>
              ) : (
                <span className="font-pixel text-slate-400">
                  {th ? 'ไม่จับเวลา' : 'RELAXED'}
                </span>
              )}
            </div>

            {/* Pixel Countdown Bar */}
            {timerSetting > 0 && (
              <div className="w-full h-2.5 bg-slate-900 border border-slate-700 overflow-hidden">
                <div
                  className={`h-full transition-[width] duration-300 ease-linear ${
                    isUrgent ? 'bg-[#FF3B7F]' : 'bg-[#38BDF8]'
                  }`}
                  style={{ width: `${timerPct}%` }}
                />
              </div>
            )}

            {/* Prompt Question */}
            <div className="space-y-2">
              <h2 className="font-sans text-2xl sm:text-3xl font-bold text-white leading-snug text-balance">
                {currentPrompt.prompt}
              </h2>
              {showTranslation && (
                <p className="text-sm text-cyan-200/85 leading-relaxed">
                  {currentPrompt.promptTh}
                </p>
              )}
            </div>

            {/* Pixel Input Form */}
            <form onSubmit={handleSubmit} className="space-y-3">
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
                  disabled={isVerifying}
                  placeholder={
                    th
                      ? 'พิมพ์คำตอบ (ภาษาไทย หรือ English)...'
                      : 'Type your answer (English or ไทย)...'
                  }
                  autoComplete="off"
                  autoCorrect="off"
                  spellCheck={false}
                  className="flex-1 px-4 py-3.5 bg-[#0B172B] border-2 border-[#38BDF8]/45 focus:border-[#38BDF8] focus:outline-none text-white placeholder:text-slate-400 text-base font-mono-num disabled:opacity-70 disabled:cursor-wait"
                />
                <button
                  type="submit"
                  disabled={!inputValue.trim() || isVerifying}
                  className="px-6 py-3.5 bg-[#38BDF8] hover:bg-cyan-300 disabled:bg-slate-800 disabled:text-slate-500 border-2 border-[#38BDF8] disabled:border-slate-700 text-slate-950 font-pixel font-bold text-sm tracking-wider transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed"
                >
                  {isVerifying ? (
                    <span className="animate-pulse">{th ? 'กำลังตรวจสอบ...' : 'VERIFYING...'}</span>
                  ) : (
                    <span>{th ? 'ส่งคำตอบ' : 'SUBMIT'}</span>
                  )}
                </button>
              </div>

              {/* Wrong Guess Feedback + Pass Action */}
              <div className="flex items-center justify-between gap-3 min-h-[24px] text-xs">
                <div className="text-rose-300/90 font-mono-num">
                  {wrongAttempts.length > 0 && (
                    <span>
                      {th ? 'ยังไม่พบในคลังคำตอบ: ' : 'Not recognized: '}
                      <span className="text-slate-300">
                        {wrongAttempts.slice(-3).join(' · ')}
                      </span>
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={onPassPrompt}
                  className="inline-flex items-center gap-1 text-slate-400 hover:text-slate-100 font-pixel text-[11px] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <SkipForward className="w-3.5 h-3.5" />
                  <span>{th ? 'ยอมแพ้ข้อนี้' : 'PASS'}</span>
                </button>
              </div>

              {/* Live & Post-Submit Spelling Correction Helper */}
              {activeSuggestions.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <span className="text-xs text-amber-300 font-medium">
                    {th
                      ? 'ตัวช่วยแก้คำผิด (คลิกเพื่อส่ง):'
                      : 'Spelling helper (click to submit):'}
                  </span>
                  {activeSuggestions.map((sug) => (
                    <button
                      key={sug.label}
                      type="button"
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
      <footer className="px-5 sm:px-8 pb-5 text-right text-[11px] text-slate-400/80 font-pixel tracking-wide hidden sm:block">
        {th
          ? 'พิมพ์คำตอบที่หายากที่สุด · กด ENTER เพื่อส่ง'
          : 'AIM FOR THE RAREST ANSWER · ENTER TO SUBMIT'}
      </footer>
    </div>
  );
};
