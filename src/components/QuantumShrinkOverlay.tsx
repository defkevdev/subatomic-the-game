import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Award,
  Check,
  Database,
  Eye,
  Minimize2,
  Sparkles,
  X,
  Zap,
} from 'lucide-react';
import { getDeepestSampleAnswer, TIER_META } from '../data/prompts';
import { Language, RoundResult } from '../types/game';
import { getAnswerVisualTheme } from '../utils/answerTheme';
import {
  formatMetricTick,
  formatOrdersDelta,
  formatQuantumScale,
  getQuantumZone,
} from '../utils/quantumScale';
import { resolveStaticAnswerNote, stripEmojis } from '../utils/staticAnswerNote';
import { ScaleReferenceIcon } from './ScaleReferenceIcon';
import { TierIcon } from './TierBadge';

interface QuantumShrinkOverlayProps {
  language: Language;
  result: RoundResult;
  startExponent: number;
  endExponent: number;
  isLastPrompt?: boolean;
  onComplete: () => void;
}

const GAUGE_DIVIDERS = [3, 6, 9, 12]; // 1 m, 1 mm, 1 µm, 1 nm

function formatSpeedBonusLabel(
  speedLabel: string,
  speedMultiplier: number | undefined,
  language: Language
): string {
  const th = language === 'th';
  const zh = language === 'zh';
  const clean = speedLabel.replace(/!$/, '').trim();
  if (speedMultiplier && speedMultiplier >= 2) {
    return th
      ? 'โบนัสความเร็ว: LIGHTSPEED 2.0×'
      : zh
      ? '极速加成: LIGHTSPEED 2.0×'
      : 'SPEED BONUS: LIGHTSPEED 2.0×';
  }
  if (speedMultiplier && speedMultiplier >= 1.5) {
    return th
      ? 'โบนัสความเร็ว: HYPERDRIVE 1.5×'
      : zh
      ? '疾速加成: HYPERDRIVE 1.5×'
      : 'SPEED BONUS: HYPERDRIVE 1.5×';
  }
  if (clean === 'DECOHERENCE' || clean.includes('PENALTY')) {
    return th ? 'บทลงโทษเวลา / คลาดเคลื่อน' : zh ? '失相干惩罚' : clean;
  }
  return th
    ? `ความเร็วมาตรฐาน ${clean}`
    : zh
    ? `标准速度 ${clean}`
    : clean;
}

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

  // Localized texts & states
  const statusHeadline = isMiss
    ? isRecoil
      ? th
        ? 'คลาดเคลื่อน · ดีดกลับ 1 ขั้น'
        : zh
        ? '未命中 · 回弹退回 1 阶'
        : 'MISSED · RECOIL -1 STEP'
      : th
      ? 'คลาดเคลื่อน · สูญเสียสถานะ'
      : zh
      ? '未命中 · 量子退相干'
      : 'MISSED · DECOHERENCE'
    : result.answerSource === 'ai_judge'
    ? th
      ? 'ผ่าน · ยืนยันคำตอบ'
      : zh
      ? '通过 · AI 核验'
      : 'PASSED · VERIFIED'
    : th
    ? 'ผ่าน · ยืนยันสถานะ'
    : zh
    ? '通过 · 已确认'
    : 'PASSED · CONFIRMED';

  const tierDisplayName = th
    ? `${meta.labelEn} (${meta.labelTh})`
    : zh
    ? `${meta.labelEn} (${meta.labelZh})`
    : meta.labelEn;

  const rawAiReason = th
    ? result.aiReasonTh || result.aiReasonEn || result.aiReasonZh
    : zh
    ? result.aiReasonZh || result.aiReasonEn || result.aiReasonTh
    : result.aiReasonEn || result.aiReasonTh || result.aiReasonZh;

  const fallbackTarget = result.matchedAnswer ?? (isMiss ? deepestSample : null);
  const resolvedFallbackNote = fallbackTarget
    ? (() => {
        const notes = resolveStaticAnswerNote(result.prompt, fallbackTarget, language);
        return th ? notes.noteTh : zh ? notes.noteZh : notes.noteEn;
      })()
    : '';

  const aiNoteText = stripEmojis(
    !isMiss
      ? rawAiReason || resolvedFallbackNote
      : result.userInput.trim() && rawAiReason
      ? rawAiReason
      : resolvedFallbackNote || rawAiReason || ''
  );

  const showInputNote =
    Boolean(result.matchedAnswer) &&
    Boolean(result.userInput) &&
    !result.autoCorrectedFrom &&
    result.userInput.trim().toLowerCase() !== result.matchedAnswer!.label.trim().toLowerCase();

  const hasArchiveUnlock = Boolean(result.isNewVaultDiscovery || result.isNewAiCachedAnswer);
  const hasBadgeUnlock = Boolean(result.unlockedBadgeLabels && result.unlockedBadgeLabels.length > 0);
  const hasScaleUnlock = crossedNewZone && progress > 0.65;
  const hasAnyUnlock = hasArchiveUnlock || hasBadgeUnlock || hasScaleUnlock;

  const statusColorHex = isMiss ? '#F87171' : theme.isRainbow ? '#FACC15' : theme.primary;
  const pointsAccentClass = isMiss
    ? 'text-slate-400'
    : result.tier === 'krillion' || result.tier === 'deep_cut'
    ? 'text-[#FACC15]'
    : 'text-[#38BDF8]';

  return (
    <div className="relative z-20 min-h-dvh w-full flex flex-col items-center justify-end sm:justify-center px-4 pt-36 sm:pt-48 pb-8 select-none">
      <div
        className={`w-full max-w-2xl rounded-none bg-[#060D1D]/95 bg-[linear-gradient(to_right,rgba(56,189,248,0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgba(56,189,248,0.04)_1px,transparent_1px)] bg-[size:24px_24px] border-2 p-5 sm:p-7 space-y-5 ${
          isRecoil
            ? 'border-[#EF4444] shadow-[0_0_26px_rgba(239,68,68,0.35),4px_4px_0_rgba(2,6,23,0.94)]'
            : theme.isRainbow
            ? 'pixel-rainbow-glow'
            : ''
        }`}
        style={
          isRecoil || theme.isRainbow
            ? undefined
            : {
                borderColor: theme.primary,
                boxShadow: `0 0 26px ${theme.glowRgba}, 4px 4px 0 rgba(2, 6, 23, 0.94)`,
              }
        }
      >
        {/* ================================================================
            ZONE 1: RESULT & POINTS (Score First Focal Anchor + Status + Tags)
            ================================================================ */}
        <section aria-label="Result and Points" className="pb-4 border-b border-slate-700/80 space-y-3.5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            {/* PRIMARY FOCAL ANCHOR: High-Contrast Earned Score Placed First */}
            <div className="flex items-stretch gap-2.5 shrink-0">
              <div
                className={`px-4 py-2.5 rounded-none border-2 flex flex-col justify-center ${
                  isMiss
                    ? 'bg-rose-950/55 border-rose-500/75'
                    : result.tier === 'krillion' || result.tier === 'deep_cut'
                    ? 'bg-[#121226] border-[#FACC15]'
                    : 'bg-[#081A36]'
                }`}
                style={
                  isMiss
                    ? undefined
                    : result.tier === 'krillion' || result.tier === 'deep_cut'
                    ? {
                        boxShadow: '0 0 22px rgba(250, 204, 21, 0.28), 3px 3px 0 rgba(2, 6, 23, 0.9)',
                      }
                    : {
                        borderColor: theme.primary,
                        boxShadow: `0 0 20px ${theme.glowRgba}, 3px 3px 0 rgba(2, 6, 23, 0.9)`,
                      }
                }
              >
                <span
                  className={`font-pixel text-[10px] tracking-widest uppercase leading-none mb-1.5 ${
                    isMiss ? 'text-rose-300' : pointsAccentClass
                  }`}
                >
                  {th ? 'คะแนนที่ได้' : zh ? '本轮得分' : 'POINTS EARNED'}
                </span>
                <div className="flex items-baseline leading-none">
                  <span
                    className={`font-mono-num text-4xl sm:text-5xl font-bold tracking-tight tabular-nums ${
                      isMiss ? 'text-slate-200' : 'text-white'
                    }`}
                    style={
                      isMiss
                        ? undefined
                        : {
                            textShadow: `0 0 16px ${
                              result.tier === 'krillion' || result.tier === 'deep_cut'
                                ? 'rgba(250, 204, 21, 0.45)'
                                : theme.glowRgba
                            }`,
                          }
                    }
                  >
                    +{result.points}
                  </span>
                  <span
                    className={`font-pixel text-sm sm:text-base font-bold ml-2 ${pointsAccentClass}`}
                  >
                    pts
                  </span>
                </div>
              </div>

              {result.rpDelta !== undefined && (
                <div
                  className={`px-3 py-2.5 rounded-none border-2 flex flex-col justify-center shrink-0 ${
                    result.rpDelta >= 0
                      ? 'bg-amber-950/75 border-[#FACC15] text-[#FEF08A]'
                      : 'bg-rose-950/75 border-rose-500 text-rose-200'
                  }`}
                >
                  <span className="font-pixel text-[10px] tracking-widest uppercase opacity-85 leading-none mb-1.5">
                    RANK RP
                  </span>
                  <span className="font-mono-num text-xl sm:text-2xl font-bold tabular-nums leading-none">
                    {result.rpDelta >= 0 ? `+${result.rpDelta}` : result.rpDelta}
                  </span>
                </div>
              )}
            </div>

            {/* Result Status Headline */}
            <div className="flex items-center gap-3 min-w-0 sm:justify-end sm:text-right">
              <div
                className={`w-9 h-9 rounded-none border-2 flex items-center justify-center shrink-0 sm:order-2 ${
                  isMiss
                    ? 'bg-rose-950/80 border-rose-500 text-rose-300'
                    : 'bg-[#081933] border-[#38BDF8] text-white'
                }`}
                style={
                  isMiss
                    ? undefined
                    : {
                        borderColor: statusColorHex,
                        color: statusColorHex,
                      }
                }
              >
                {isMiss ? <X className="w-5 h-5" /> : <Check className="w-5 h-5" />}
              </div>
              <div className="min-w-0 sm:order-1">
                <div
                  className={`font-pixel text-sm sm:text-base font-bold tracking-wider uppercase ${
                    theme.isRainbow && !isMiss ? 'animate-rainbow-text' : ''
                  }`}
                  style={theme.isRainbow && !isMiss ? undefined : { color: statusColorHex }}
                >
                  {statusHeadline}
                </div>
                <div className="font-sans text-xs text-slate-300 mt-0.5 leading-snug">
                  {th ? meta.descTh : zh ? meta.descZh : meta.descEn}
                </div>
              </div>
            </div>
          </div>

          {/* Horizontal Bonus & Effect Strip */}
          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            {/* Tier Tag */}
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-none border text-[11px] font-pixel font-bold tracking-wide whitespace-nowrap ${meta.bgClass} ${meta.borderClass} ${meta.textClass}`}
            >
              <TierIcon tier={result.tier} className="w-3.5 h-3.5 shrink-0" />
              <span>{tierDisplayName}</span>
            </span>

            {/* Speed Bonus / Response Time Tag */}
            {result.speedLabel ? (
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-none border text-[11px] font-pixel font-bold tracking-wide whitespace-nowrap ${
                  result.speedMultiplier && result.speedMultiplier > 1
                    ? 'bg-amber-950/70 border-[#FACC15]/80 text-[#FEF08A]'
                    : result.tier === 'miss'
                    ? 'bg-rose-950/70 border-rose-500/70 text-rose-200'
                    : 'bg-slate-900/90 border-cyan-500/60 text-cyan-200'
                }`}
              >
                <Zap className="w-3.5 h-3.5 shrink-0" />
                <span>
                  {formatSpeedBonusLabel(result.speedLabel, result.speedMultiplier, language)}
                  {result.answerElapsedSec !== undefined
                    ? ` (${result.answerElapsedSec.toFixed(1)}s)`
                    : ''}
                </span>
              </span>
            ) : (
              !isMiss &&
              result.answerElapsedSec !== undefined && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-none border border-cyan-500/50 bg-cyan-950/40 text-cyan-200 text-[11px] font-mono-num font-semibold whitespace-nowrap">
                  <Zap className="w-3.5 h-3.5 text-[#38BDF8] shrink-0" />
                  <span>
                    {th
                      ? `เวลาตอบ ${result.answerElapsedSec.toFixed(1)} วิ`
                      : zh
                      ? `作答耗时 ${result.answerElapsedSec.toFixed(1)}s`
                      : `SPEED ${result.answerElapsedSec.toFixed(1)}s`}
                  </span>
                </span>
              )
            )}

            {/* Observer Effect / Observer Rate Tag */}
            {result.matchedAnswer && (
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-none border text-[11px] font-mono-num font-semibold whitespace-nowrap ${
                  result.tier === 'too_clever'
                    ? 'bg-amber-950/60 border-amber-400/75 text-amber-200'
                    : 'bg-slate-900/85 border-slate-600/80 text-slate-200'
                }`}
              >
                <Eye className="w-3.5 h-3.5 shrink-0" />
                <span>
                  {result.tier === 'too_clever'
                    ? th
                      ? `OBSERVER EFFECT · ผู้ตอบ ${result.matchedAnswer.sharePct}%`
                      : zh
                      ? `观测者陷阱 · 共识率 ${result.matchedAnswer.sharePct}%`
                      : `OBSERVER EFFECT · ${result.matchedAnswer.sharePct}%`
                    : th
                    ? `สัดส่วนผู้ตอบ ${result.matchedAnswer.sharePct}%`
                    : zh
                    ? `观测共识率 ${result.matchedAnswer.sharePct}%`
                    : `OBSERVER RATE ${result.matchedAnswer.sharePct}%`}
                </span>
              </span>
            )}

            {/* Quantum Streak Tag */}
            {hasStreak && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-none border border-[#FACC15] bg-purple-950/75 text-[#FEF08A] text-[11px] font-pixel font-bold tracking-wide whitespace-nowrap">
                <Zap className="w-3.5 h-3.5 text-[#FACC15] shrink-0" />
                <span>
                  {th
                    ? `STREAK ×${result.streakCount} · คูณ 1.25×`
                    : zh
                    ? `连续跃迁 ×${result.streakCount} · 1.25×`
                    : `STREAK ×${result.streakCount} · 1.25×`}
                </span>
              </span>
            )}
          </div>
        </section>

        {/* ================================================================
            ZONE 2: ANSWER, SCALE & AI NOTE
            ================================================================ */}
        <section aria-label="Answer, Scale, and AI Explanation" className="pb-4 border-b border-slate-700/80 space-y-4">
          <div className="grid grid-cols-[1fr_auto] gap-5 items-center">
            <div className="min-w-0 space-y-4">
              {/* Player Answer & Matched Entity */}
              <div>
                <div className="font-pixel text-[10px] tracking-widest uppercase text-slate-400">
                  {result.matchedAnswer
                    ? th
                      ? 'คำตอบที่ยืนยัน'
                      : zh
                      ? '已确认答案'
                      : 'CONFIRMED ANSWER'
                    : th
                    ? 'คำตอบของคุณ'
                    : zh
                    ? '你的作答'
                    : 'YOUR SUBMISSION'}
                </div>

                <div className="font-display text-xl sm:text-2xl font-bold text-white mt-1 leading-snug break-words">
                  {result.matchedAnswer
                    ? result.matchedAnswer.label
                    : result.userInput
                    ? `"${result.userInput}"`
                    : th
                    ? 'ไม่ได้ส่งคำตอบ'
                    : zh
                    ? '未提交答案'
                    : 'NO SUBMISSION'}
                </div>

                {result.autoCorrectedFrom && result.matchedAnswer && (
                  <div className="text-xs text-cyan-300 mt-1 font-mono-num">
                    {th
                      ? `แก้คำผิดอัตโนมัติ: "${result.autoCorrectedFrom}" -> "${result.matchedAnswer.label}"`
                      : zh
                      ? `自动纠偏: "${result.autoCorrectedFrom}" -> "${result.matchedAnswer.label}"`
                      : `Auto-corrected: "${result.autoCorrectedFrom}" -> "${result.matchedAnswer.label}"`}
                  </div>
                )}

                {showInputNote && (
                  <div className="text-xs text-slate-300 mt-1 font-mono-num">
                    {th
                      ? `คำตอบที่พิมพ์: "${result.userInput}"`
                      : zh
                      ? `输入原文: "${result.userInput}"`
                      : `Your input: "${result.userInput}"`}
                  </div>
                )}

                {/* Deepest sample reference when missed */}
                {isMiss && deepestSample && (
                  <div className="mt-2.5 bg-[#0A1529] border border-amber-400/55 px-3 py-2 rounded-none flex items-center justify-between gap-3">
                    <div className="text-xs sm:text-sm text-slate-200 min-w-0">
                      <span className="text-[#FACC15] font-semibold">
                        {th ? 'ตัวอย่างคำตอบระดับลึก: ' : zh ? '深度参考答案: ' : 'Top-tier example: '}
                      </span>
                      <span className="font-bold text-white break-words">{deepestSample.label}</span>
                    </div>
                    <span className="font-pixel text-[10px] text-[#FACC15] whitespace-nowrap shrink-0">
                      {zh ? TIER_META[deepestSample.tier].labelZh : TIER_META[deepestSample.tier].labelEn}
                    </span>
                  </div>
                )}
              </div>

              {/* Scale Achieved & Intuitive Comparison (Consolidated, Zero Duplication) */}
              <div className="space-y-2.5">
                <div className="font-pixel text-[10px] tracking-widest uppercase text-slate-400">
                  {th ? 'ระดับสเกลปัจจุบันและอัตราการย่อ' : zh ? '当前尺度与收缩倍率' : 'SCALE & SHRINKAGE RATE'}
                </div>

                <div>
                  <div className="font-mono-num text-2xl sm:text-3xl font-bold text-white tracking-tight tabular-nums leading-tight">
                    {zh ? formatted.fullTextZh : formatted.fullText}
                  </div>

                  <div className="flex items-center gap-2 mt-1.5 text-sm sm:text-base text-[#38BDF8] font-medium leading-snug">
                    <ScaleReferenceIcon unit={formatted.unit} className="w-5 h-5 shrink-0" />
                    <span className="font-sans">
                      {th
                        ? formatted.intuitiveTh
                        : zh
                        ? formatted.intuitiveZh
                        : formatted.intuitiveEn}
                    </span>
                  </div>
                </div>

                {/* Highlighted Shrinkage Rate Bar */}
                <div className="inline-flex flex-wrap items-center gap-2.5 px-3 py-1.5 rounded-none bg-[#0A162B] border border-slate-700/90">
                  <Minimize2
                    className="w-4 h-4 shrink-0 transition-transform"
                    style={{
                      color: isRecoil ? '#F87171' : statusColorHex,
                      transform: `scale(${1 - progress * 0.15})`,
                    }}
                  />
                  <span
                    className={`font-pixel text-sm sm:text-base font-bold tracking-wide ${
                      theme.isRainbow && !isRecoil ? 'animate-rainbow-text' : ''
                    }`}
                    style={
                      theme.isRainbow && !isRecoil
                        ? undefined
                        : { color: isRecoil ? '#FCA5A5' : theme.isRainbow ? '#FACC15' : theme.light }
                    }
                  >
                    {isRecoil
                      ? th
                        ? 'ดีดกลับขึ้น 1 ขั้น (Quantum Foam)'
                        : zh
                        ? '回弹退回 1 阶 (量子泡沫)'
                        : 'RECOILED UP 1 STEP'
                      : formatOrdersDelta(result.ordersShrunk * progress, language)}
                  </span>
                  {!isMiss && result.ordersShrunk > 0 && (
                    <span className="font-mono-num text-xs text-slate-300 tabular-nums border-l border-slate-700 pl-2.5">
                      {th
                        ? `-${(result.ordersShrunk * progress).toFixed(1)} ระดับสเกล`
                        : zh
                        ? `-${(result.ordersShrunk * progress).toFixed(1)} 数量级`
                        : `-${(result.ordersShrunk * progress).toFixed(1)} orders`}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Vertical Pixel Metric Scale Bar */}
            <div className="flex items-center gap-3 pr-1">
              <div className="hidden sm:flex flex-col justify-between h-44 text-[10px] font-pixel text-slate-400 text-right">
                <span>1 km</span>
                <span>1 mm</span>
                <span>{formatMetricTick(gaugeMax)}</span>
              </div>
              <div className="relative w-4 h-44 bg-slate-950 border-2 border-slate-600 rounded-none overflow-hidden">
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

          {/* Concise Answer Expansion / Trivia Note (Dark Minimal, sharp angular font, no emojis) */}
          {aiNoteText && (
            <div
              className={`px-3.5 py-2.5 rounded-none border border-l-2 font-mono-num text-xs sm:text-[13px] ${
                isMiss
                  ? 'bg-[#12070D]/95 border-rose-500/40 border-l-rose-400 text-rose-100'
                  : 'bg-[#050B16]/95 border-slate-700/85 border-l-[#FACC15] text-slate-200'
              }`}
            >
              <div className="flex items-start gap-2.5">
                <span
                  className={`font-pixel text-[10px] tracking-widest uppercase shrink-0 mt-0.5 ${
                    isMiss ? 'text-rose-300' : 'text-[#FACC15]'
                  }`}
                >
                  {zh ? 'AI 解析:' : 'AI NOTE:'}
                </span>
                <p className="font-mono-num leading-relaxed tracking-normal min-w-0">
                  {aiNoteText}
                </p>
              </div>
            </div>
          )}
        </section>

        {/* ================================================================
            ZONE 3: UNLOCK & NEXT (Archive Unlocks, Bonuses & Next Button)
            ================================================================ */}
        <section aria-label="Unlocks and Next Action" className="space-y-4">
          {hasAnyUnlock && (
            <div className="space-y-2">
              {hasArchiveUnlock && (
                <div className="px-3.5 py-2 rounded-none border border-[#FACC15]/80 bg-amber-950/30 text-[#FEF08A] flex items-center gap-2.5 text-xs font-pixel tracking-wide">
                  <Database className="w-4 h-4 text-[#FACC15] shrink-0" />
                  <span className="min-w-0 leading-snug">
                    {result.isNewVaultDiscovery
                      ? th
                        ? `ปลดล็อกคำตอบใหม่ลงคลังหายาก: "${result.matchedAnswer?.label}"`
                        : zh
                        ? `已解锁稀有答案并收录至档案馆: "${result.matchedAnswer?.label}"`
                        : `ARCHIVE UNLOCK: "${result.matchedAnswer?.label}" ADDED TO VAULT`
                      : th
                      ? 'บันทึกคำตอบใหม่จาก AI ลงคลังคำตอบแล้ว'
                      : zh
                      ? '已将 AI 验证的新答案收录至词库'
                      : 'NEW AI-VERIFIED ANSWER SAVED TO ARCHIVE'}
                  </span>
                </div>
              )}

              {hasBadgeUnlock && result.unlockedBadgeLabels && (
                <div className="px-3.5 py-2 rounded-none border border-purple-400/80 bg-purple-950/35 text-purple-100 flex items-center justify-between gap-3 text-xs font-pixel tracking-wide">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Award className="w-4 h-4 text-[#FACC15] shrink-0" />
                    <span className="truncate">
                      {th
                        ? `ปลดล็อกรางวัลใหม่: ${result.unlockedBadgeLabels.map((b) => b.th).join(', ')}`
                        : zh
                        ? `解锁新荣誉: ${result.unlockedBadgeLabels.map((b) => b.zh).join(', ')}`
                        : `UNLOCKED: ${result.unlockedBadgeLabels.map((b) => b.en).join(', ')}`}
                    </span>
                  </div>
                  {result.roundBonusXp && (
                    <span className="font-mono-num text-[#FACC15] font-bold whitespace-nowrap shrink-0">
                      +{result.roundBonusXp} XP
                    </span>
                  )}
                </div>
              )}

              {hasScaleUnlock && (
                <div className="px-3.5 py-2 rounded-none border border-[#38BDF8]/70 bg-cyan-950/30 text-cyan-100 flex items-center justify-between gap-2.5 text-xs font-pixel tracking-wide">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Sparkles className="w-4 h-4 text-[#38BDF8] shrink-0" />
                    <span className="truncate">
                      {th
                        ? `ปลดล็อกโซนสเกลใหม่: ${endZone.nameTh}`
                        : zh
                        ? `进入新尺度区间: ${endZone.nameZh}`
                        : `NEW SCALE ZONE: ${endZone.nameEn}`}
                    </span>
                  </div>
                  <span className="font-mono-num text-[11px] text-[#38BDF8] whitespace-nowrap shrink-0">
                    {endZone.rangeLabel}
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Action Bar */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="text-xs font-mono-num text-slate-300">
              {th
                ? 'กดปุ่ม หรือ SPACE / ENTER เพื่อไปต่อ'
                : zh
                ? '点击按钮或按 SPACE / ENTER 继续'
                : 'Press SPACE / ENTER to continue'}
            </div>
            <button
              ref={nextBtnRef}
              type="button"
              onClick={finishOverlay}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-none bg-[#38BDF8] hover:bg-cyan-300 border-2 border-[#38BDF8] text-slate-950 font-pixel font-bold text-xs sm:text-sm tracking-wider transition-colors whitespace-nowrap shrink-0 cursor-pointer pixel-cta-glow"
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
        </section>
      </div>
    </div>
  );
};
