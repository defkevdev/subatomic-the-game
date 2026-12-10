import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Minimize2, Zap } from 'lucide-react';
import { getDeepestSampleAnswer, TIER_META } from '../data/prompts';
import { Language, RoundResult } from '../types/game';
import {
  formatMetricTick,
  formatOrdersDelta,
  formatQuantumScale,
  getQuantumZone,
} from '../utils/quantumScale';
import { ScaleReferenceIcon } from './ScaleReferenceIcon';
import { TierBadge } from './TierBadge';

interface QuantumShrinkOverlayProps {
  language: Language;
  result: RoundResult;
  startExponent: number;
  endExponent: number;
  isLastPrompt?: boolean;
  onComplete: () => void;
}

const GAUGE_DIVIDERS = [3, 6, 9, 12]; // 1 m, 1 mm, 1 µm, 1 nm

export const QuantumShrinkOverlay: React.FC<QuantumShrinkOverlayProps> = ({
  language,
  result,
  startExponent,
  endExponent,
  isLastPrompt = false,
  onComplete,
}) => {
  const [displayExp, setDisplayExp] = useState(startExponent);
  const [progress, setProgress] = useState(0);
  const [autoProgress, setAutoProgress] = useState(0);
  const didCompleteRef = useRef(false);
  const th = language === 'th';
  const meta = TIER_META[result.tier];
  const isMiss = result.tier === 'miss';
  const deepestSample = isMiss ? getDeepestSampleAnswer(result.prompt) : null;
  const hasStreak = Boolean(result.streakMultiplier && result.streakMultiplier > 1);

  const finishOverlay = useCallback(() => {
    if (didCompleteRef.current) return;
    didCompleteRef.current = true;
    onComplete();
  }, [onComplete]);

  const startZone = getQuantumZone(startExponent);
  const endZone = getQuantumZone(endExponent);
  const crossedNewZone = endZone.unitTag !== startZone.unitTag && endExponent > startExponent;

  // Shrink bar animates smoothly, then holds briefly before auto-advancing
  const animDurationMs =
    result.ordersShrunk >= 1.5
      ? 1280
      : result.ordersShrunk >= 0.5
      ? 1100
      : result.ordersShrunk > 0
      ? 920
      : 600;
  // Auto-advance after ~1.8s normally; ~2.5s on Decoherence so player can read the deepest answer reveal
  const autoAdvanceMs = isMiss ? 2500 : 1800;

  useEffect(() => {
    didCompleteRef.current = false;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      setDisplayExp(endExponent);
      setProgress(1);
      setAutoProgress(1);
      const timerId = window.setTimeout(finishOverlay, autoAdvanceMs);
      return () => window.clearTimeout(timerId);
    }

    let rafId = 0;
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const rawAnimT = Math.min(1, elapsed / animDurationMs);
      const eased = 1 - Math.pow(1 - rawAnimT, 3);
      const rawAutoT = Math.min(1, elapsed / autoAdvanceMs);

      setProgress(eased);
      setAutoProgress(rawAutoT);
      setDisplayExp(startExponent + (endExponent - startExponent) * eased);

      if (rawAutoT < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        finishOverlay();
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
    };
  }, [startExponent, endExponent, animDurationMs, autoAdvanceMs, finishOverlay]);

  useEffect(() => {
    const mountedAt = performance.now();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat || performance.now() - mountedAt < 200) return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        finishOverlay();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [finishOverlay]);

  const gaugeMax = Math.max(14, Math.ceil((endExponent + 1) / 2) * 2);
  const startPct = Math.min(100, (startExponent / gaugeMax) * 100);
  const currentPct = Math.min(100, (displayExp / gaugeMax) * 100);
  const formatted = formatQuantumScale(displayExp);

  return (
    <div className="relative z-20 min-h-dvh w-full flex flex-col items-center justify-end sm:justify-center px-4 pt-44 sm:pt-56 pb-8 select-none">
      <div
        className={`w-full max-w-xl bg-[#071122]/94 border-2 p-6 sm:p-7 space-y-5 ${
          hasStreak
            ? 'border-[#FACC15] pixel-streak-glow'
            : 'border-[#38BDF8] pixel-cta-glow'
        }`}
      >
        {/* Top Answer + Tier */}
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="font-pixel text-[10px] tracking-wider text-slate-400">
              {result.matchedAnswer
                ? th
                  ? 'สถานะที่ยืนยัน'
                  : 'STATE OBSERVED'
                : th
                ? 'สูญเสียสถานะควอนตัม'
                : 'DECOHERENCE'}
            </div>
            <div className="font-display text-2xl sm:text-3xl font-bold text-white mt-0.5 break-words">
              {result.matchedAnswer
                ? result.matchedAnswer.label
                : th
                ? 'ไม่พบคำตอบ'
                : 'COLLAPSED'}
            </div>
            {result.autoCorrectedFrom && result.matchedAnswer && (
              <div className="text-xs text-cyan-300/90 mt-0.5 font-mono-num">
                {th
                  ? `แก้คำผิดอัตโนมัติ: "${result.autoCorrectedFrom}" → "${result.matchedAnswer.label}"`
                  : `Auto-corrected: "${result.autoCorrectedFrom}" → "${result.matchedAnswer.label}"`}
              </div>
            )}
          </div>

          <div className="flex flex-col items-end gap-1.5 shrink-0">
            <TierBadge tier={result.tier} language={language} showPoints />
            {hasStreak && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-gradient-to-r from-purple-900/90 to-amber-900/80 border border-[#FACC15] font-pixel text-[11px] font-bold text-amber-200 tracking-wide">
                <Zap className="w-3.5 h-3.5 text-[#FACC15]" />
                <span>
                  QUANTUM STREAK x{result.streakCount} · 1.25×
                </span>
              </span>
            )}
          </div>
        </div>

        {/* Short Highest-Tier Answer Reveal when Decoherence (Miss) occurs */}
        {isMiss && deepestSample && (
          <div className="bg-[#0B172B] border border-amber-400/45 px-3.5 py-2.5 flex items-center justify-between gap-3">
            <div className="text-xs sm:text-sm text-slate-200">
              <span className="text-amber-300 font-semibold">
                {th ? 'คำตอบระดับลึก: ' : 'Top-tier answer: '}
              </span>
              <span className="font-bold text-white">{deepestSample.label}</span>
            </div>
            <span className="font-pixel text-[10px] text-amber-300/90 whitespace-nowrap shrink-0">
              {TIER_META[deepestSample.tier].labelEn}
            </span>
          </div>
        )}

        {/* Center Metric Unit Readout + Real-World Comparison + Vertical Gauge */}
        <div className="grid grid-cols-[1fr_auto] gap-6 items-center py-1">
          <div className="space-y-3">
            <div>
              <div className="font-mono-num text-2xl sm:text-4xl font-bold text-white tracking-tight">
                {formatted.fullText}
              </div>
              <div className="flex items-center gap-2 text-sm sm:text-base text-[#38BDF8] font-medium mt-1.5">
                <ScaleReferenceIcon unit={formatted.unit} className="w-6 h-6 shrink-0" />
                <span>{th ? formatted.comparisonTh : formatted.comparisonEn}</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <span
                className="inline-flex items-center gap-1.5 font-pixel text-sm font-bold"
                style={{ color: hasStreak ? '#FACC15' : meta.color }}
              >
                <Minimize2
                  className="w-4 h-4 transition-transform"
                  style={{
                    transform: `scale(${1 - progress * 0.15})`,
                  }}
                />
                {formatOrdersDelta(result.ordersShrunk * progress, language)}
              </span>
            </div>

            {crossedNewZone && progress > 0.65 && (
              <div className="inline-block px-3 py-1 bg-cyan-500/15 border-2 border-[#38BDF8] font-pixel text-[11px] text-cyan-200">
                {th
                  ? `เข้าสู่ระดับใหม่: ${endZone.nameTh}`
                  : `NEW SCALE: ${endZone.nameEn}`}
              </div>
            )}
          </div>

          {/* Vertical Pixel Metric Scale Bar */}
          <div className="flex items-center gap-3 pr-1">
            <div className="hidden sm:flex flex-col justify-between h-40 text-[10px] font-pixel text-slate-400 text-right">
              <span>1 km</span>
              <span>1 mm</span>
              <span>{formatMetricTick(gaugeMax)}</span>
            </div>
            <div className="relative w-4 h-40 bg-slate-950 border-2 border-slate-600 overflow-hidden">
              {GAUGE_DIVIDERS.filter((ord) => ord < gaugeMax).map((ord) => (
                <div
                  key={ord}
                  className="absolute left-0 right-0 h-0.5 bg-slate-600/70"
                  style={{ top: `${(ord / gaugeMax) * 100}%` }}
                />
              ))}

              <div
                className="absolute top-0 left-0 right-0 bg-cyan-500/40"
                style={{ height: `${startPct}%` }}
              />

              <div
                className="absolute left-0 right-0"
                style={{
                  top: `${startPct}%`,
                  height: `${Math.max(0, currentPct - startPct)}%`,
                  backgroundColor: hasStreak ? '#FACC15' : meta.color,
                }}
              />

              <div
                className="absolute left-0 right-0 -translate-y-1/2 h-2 bg-white border-y border-slate-950"
                style={{
                  top: `${Math.max(3, Math.min(97, currentPct))}%`,
                }}
              />
            </div>
          </div>
        </div>

        {/* Auto-Advance Footer & Progress Line */}
        <div className="space-y-2 pt-1">
          <div className="w-full h-1.5 bg-slate-900 border border-slate-700/80 overflow-hidden">
            <div
              className="h-full"
              style={{
                width: `${Math.min(100, autoProgress * 100)}%`,
                backgroundColor: hasStreak ? '#FACC15' : '#38BDF8',
              }}
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono-num text-slate-400">
            <span>
              {result.matchedAnswer
                ? th
                  ? `ความนิยมคำตอบ: ${result.matchedAnswer.sharePct}%`
                  : `Observer rate: ${result.matchedAnswer.sharePct}%`
                : th
                ? 'สถานะควอนตัมสลายตัว'
                : 'Wavefunction collapsed'}
            </span>
            <button
              type="button"
              onClick={finishOverlay}
              className="text-cyan-300/90 hover:text-white transition-colors cursor-pointer"
            >
              {isLastPrompt
                ? th
                  ? 'กำลังสรุปผล · กด SPACE / ENTER เพื่อข้าม'
                  : 'Loading summary · SPACE / ENTER to skip'
                : th
                ? 'กำลังไปข้อถัดไป · กด SPACE / ENTER เพื่อข้าม'
                : 'Next question · SPACE / ENTER to skip'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
