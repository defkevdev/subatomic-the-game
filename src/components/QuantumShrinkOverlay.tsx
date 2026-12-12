import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, Minimize2, Zap } from 'lucide-react';
import { getDeepestSampleAnswer, TIER_META } from '../data/prompts';
import { Language, RoundResult } from '../types/game';
import { getAnswerVisualTheme } from '../utils/answerTheme';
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
  const didCompleteRef = useRef(false);
  const nextBtnRef = useRef<HTMLButtonElement | null>(null);
  const th = language === 'th';
  const zh = language === 'zh';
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
  const isRecoil = endExponent < startExponent;
  const crossedNewZone = endZone.unitTag !== startZone.unitTag && endExponent > startExponent;
  const theme = getAnswerVisualTheme(result.tier, isRecoil);

  // ScaleDiveOverlay already played the full 1.1s vertical dive animation, so settle swiftly here
  const animDurationMs = isRecoil ? 360 : result.ordersShrunk > 0 ? 380 : 320;

  useEffect(() => {
    didCompleteRef.current = false;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      setDisplayExp(endExponent);
      setProgress(1);
      nextBtnRef.current?.focus();
      return;
    }

    let rafId = 0;
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const rawAnimT = Math.min(1, elapsed / animDurationMs);
      const eased = 1 - Math.pow(1 - rawAnimT, 3);

      setProgress(eased);
      setDisplayExp(startExponent + (endExponent - startExponent) * eased);

      if (rawAnimT < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        nextBtnRef.current?.focus();
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
    };
  }, [startExponent, endExponent, animDurationMs]);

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

  const gaugeMax = Math.max(14, Math.ceil((Math.max(startExponent, endExponent) + 1) / 2) * 2);
  const startPct = Math.min(100, Math.max(0, (startExponent / gaugeMax) * 100));
  const currentPct = Math.min(100, Math.max(0, (displayExp / gaugeMax) * 100));
  const formatted = formatQuantumScale(displayExp);

  return (
    <div className="relative z-20 min-h-dvh w-full flex flex-col items-center justify-end sm:justify-center px-4 pt-44 sm:pt-56 pb-8 select-none">
      <div
        className={`w-full max-w-xl bg-[#071122]/94 border-2 p-6 sm:p-7 space-y-5 ${
          isRecoil
            ? 'border-[#EF4444] shadow-[0_0_24px_rgba(239,68,68,0.35),4px_4px_0_rgba(2,6,23,0.9)]'
            : theme.isRainbow
            ? 'pixel-rainbow-glow'
            : ''
        }`}
        style={
          isRecoil || theme.isRainbow
            ? undefined
            : {
                borderColor: theme.primary,
                boxShadow: `0 0 24px ${theme.glowRgba}, 4px 4px 0 rgba(2, 6, 23, 0.9)`,
              }
        }
      >
        {/* Top Answer + Tier */}
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="font-pixel text-[10px] tracking-wider text-slate-400">
              {result.matchedAnswer
                ? th
                  ? 'สถานะที่ยืนยัน'
                  : zh
                  ? '已锁定量子态'
                  : 'STATE OBSERVED'
                : th
                ? 'สูญเสียสถานะควอนตัม'
                : zh
                ? '量子退相干'
                : 'DECOHERENCE'}
            </div>
            <div className="font-display text-2xl sm:text-3xl font-bold text-white mt-0.5 break-words">
              {result.matchedAnswer
                ? result.matchedAnswer.label
                : th
                ? 'ไม่พบคำตอบ'
                : zh
                ? '波函数坍缩失败'
                : 'COLLAPSED'}
            </div>
            {result.autoCorrectedFrom && result.matchedAnswer && (
              <div className="text-xs text-cyan-300/90 mt-0.5 font-mono-num">
                {th
                  ? `แก้คำผิดอัตโนมัติ: "${result.autoCorrectedFrom}" → "${result.matchedAnswer.label}"`
                  : zh
                  ? `自动纠偏: "${result.autoCorrectedFrom}" → "${result.matchedAnswer.label}"`
                  : `Auto-corrected: "${result.autoCorrectedFrom}" → "${result.matchedAnswer.label}"`}
              </div>
            )}
          </div>

          <div className="flex flex-col items-end gap-1.5 shrink-0">
            <TierBadge tier={result.tier} language={language} showPoints />
            {result.rpDelta !== undefined && (
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 border font-pixel text-[11px] font-bold tracking-wide ${
                  result.rpDelta >= 0
                    ? 'bg-amber-950/75 border-[#FACC15] text-[#FEF08A]'
                    : 'bg-rose-950/75 border-rose-500 text-rose-200'
                }`}
              >
                <span>{result.rpDelta >= 0 ? `+${result.rpDelta} RP` : `${result.rpDelta} RP`}</span>
                {result.speedLabel && (
                  <span className="font-mono-num text-[10px] opacity-90">· {result.speedLabel}</span>
                )}
              </span>
            )}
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

        {/* AI Semantic Judge Explanation (Event Horizon / Deep Judge) */}
        {(result.aiReasonZh || result.aiReasonTh || result.aiReasonEn) && (
          <div
            className={`px-3.5 py-2.5 border text-xs sm:text-sm font-sans ${
              isMiss
                ? 'bg-rose-950/45 border-rose-500/50 text-rose-100'
                : 'bg-purple-950/40 border-purple-400/50 text-cyan-100'
            }`}
          >
            <span className="font-pixel text-[10px] uppercase tracking-wider text-amber-300 mr-2">
              {th ? 'ผลวิเคราะห์ AI:' : zh ? 'AI 语义判定:' : 'AI JUDGE:'}
            </span>
            <span>
              {th
                ? result.aiReasonTh || result.aiReasonEn || result.aiReasonZh
                : zh
                ? result.aiReasonZh || result.aiReasonEn || result.aiReasonTh
                : result.aiReasonEn || result.aiReasonTh || result.aiReasonZh}
            </span>
          </div>
        )}

        {/* Short Highest-Tier Answer Reveal when Decoherence (Miss) occurs */}
        {isMiss && deepestSample && (
          <div className="bg-[#0B172B] border border-amber-400/45 px-3.5 py-2.5 flex items-center justify-between gap-3">
            <div className="text-xs sm:text-sm text-slate-200">
              <span className="text-amber-300 font-semibold">
                {th ? 'คำตอบระดับลึก: ' : zh ? '深度参考答案: ' : 'Top-tier answer: '}
              </span>
              <span className="font-bold text-white">{deepestSample.label}</span>
            </div>
            <span className="font-pixel text-[10px] text-amber-300/90 whitespace-nowrap shrink-0">
              {zh ? TIER_META[deepestSample.tier].labelZh : TIER_META[deepestSample.tier].labelEn}
            </span>
          </div>
        )}

        {/* Center Metric Unit Readout + Real-World Comparison + Vertical Gauge */}
        <div className="grid grid-cols-[1fr_auto] gap-6 items-center py-1">
          <div className="space-y-3">
            <div>
              <div className="font-mono-num text-2xl sm:text-4xl font-bold text-white tracking-tight">
                {zh ? formatted.fullTextZh : formatted.fullText}
              </div>
              <div className="flex items-center gap-2 text-sm sm:text-base text-[#38BDF8] font-medium mt-1.5">
                <ScaleReferenceIcon unit={formatted.unit} className="w-6 h-6 shrink-0" />
                <span>
                  {th
                    ? formatted.comparisonTh
                    : zh
                    ? formatted.comparisonZh
                    : formatted.comparisonEn}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <span
                className={`inline-flex items-center gap-1.5 font-pixel text-sm font-bold ${
                  theme.isRainbow && !isRecoil ? 'animate-rainbow-text' : ''
                }`}
                style={
                  theme.isRainbow && !isRecoil
                    ? undefined
                    : { color: isRecoil ? '#F87171' : theme.primary }
                }
              >
                <Minimize2
                  className="w-4 h-4 transition-transform"
                  style={{
                    transform: `scale(${1 - progress * 0.15})`,
                  }}
                />
                {isRecoil
                  ? th
                    ? 'ดีดกลับขึ้น 1 ขั้น (Quantum Foam)'
                    : zh
                    ? '回弹退回 1 阶 (量子泡沫)'
                    : 'RECOILED UP 1 STEP (QUANTUM FOAM)'
                  : formatOrdersDelta(result.ordersShrunk * progress, language)}
              </span>
            </div>

            {crossedNewZone && progress > 0.65 && (
              <div className="inline-block px-3 py-1 bg-cyan-500/15 border-2 border-[#38BDF8] font-pixel text-[11px] text-cyan-200">
                {th
                  ? `เข้าสู่ระดับใหม่: ${endZone.nameTh}`
                  : zh
                  ? `进入新尺度区间: ${endZone.nameZh}`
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
                className="absolute top-0 left-0 right-0"
                style={{
                  height: `${Math.min(startPct, currentPct)}%`,
                  backgroundColor: `rgba(${theme.rgb[0]}, ${theme.rgb[1]}, ${theme.rgb[2]}, 0.35)`,
                }}
              />

              <div
                className="absolute left-0 right-0"
                style={{
                  top: `${Math.min(startPct, currentPct)}%`,
                  height: `${Math.abs(currentPct - startPct)}%`,
                  background:
                    theme.isRainbow && !isRecoil
                      ? 'linear-gradient(to bottom, #EF4444, #F97316, #FACC15, #22C55E, #38BDF8, #A855F7, #EC4899)'
                      : isRecoil
                      ? '#EF4444'
                      : theme.primary,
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

        {/* Paused Footer with Next Question Button */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 border-t-2 border-slate-700/70">
          <div className="text-[11px] font-mono-num text-slate-400">
            {result.matchedAnswer
              ? th
                ? `ความนิยมคำตอบ: ${result.matchedAnswer.sharePct}% · กด SPACE / ENTER ได้`
                : zh
                ? `观测共识率: ${result.matchedAnswer.sharePct}% · 按 SPACE / ENTER 继续`
                : `Observer rate: ${result.matchedAnswer.sharePct}% · Press SPACE / ENTER`
              : th
              ? 'กดปุ่ม หรือ SPACE / ENTER เพื่อไปต่อ'
              : zh
              ? '点击按钮或按 SPACE / ENTER 继续'
              : 'Click button or press SPACE / ENTER'}
          </div>
          <button
            ref={nextBtnRef}
            type="button"
            onClick={finishOverlay}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#38BDF8] hover:bg-cyan-300 border-2 border-[#38BDF8] text-slate-950 font-pixel font-bold text-xs sm:text-sm tracking-wider transition-colors whitespace-nowrap shrink-0 cursor-pointer pixel-cta-glow"
          >
            <span>
              {isLastPrompt
                ? th
                  ? 'สรุปผลการย่อส่วน'
                  : zh
                  ? '查看实验总结'
                  : 'VIEW SUMMARY'
                : th
                ? 'คำถามต่อไป'
                : zh
                ? '下一题'
                : 'NEXT QUESTION'}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
