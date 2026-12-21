import React, { useEffect, useState } from 'react';
import {
  Copy,
  Check,
  RotateCcw,
  Home,
  X,
  Trash2,
  Image as ImageIcon,
  Download,
  Share2,
  Trophy,
  BookOpen,
  Lock,
  Sparkles,
} from 'lucide-react';
import { ALL_PROMPTS, getDeepestSampleAnswer, TIER_META } from '../data/prompts';
import {
  GameMode,
  Language,
  PromptCategory,
  QuantumStats,
  RarityTier,
  RoundResult,
} from '../types/game';
import {
  formatCooldownHMS,
  getEventHorizonCooldownRemainingMs,
  getEventHorizonRankSnapshot,
  PromotionKind,
} from '../utils/eventHorizonRank';
import { getQuantumRank } from '../utils/quantumRank';
import {
  formatOrdersDelta,
  formatQuantumScale,
  getQuantumZone,
} from '../utils/quantumScale';
import { RenderedShareCard, renderQuantumShareCard } from '../utils/shareCard';
import {
  getLevelStateFromTotalXp,
  MAX_RESEARCHER_LEVEL,
} from '../utils/researcherProfile';
import { soundEngine } from '../utils/sound';
import { stripEmojis } from '../utils/staticAnswerNote';
import { EventHorizonBadge } from './EventHorizonBadge';
import { QuantumTrophy } from './QuantumTrophy';
import { ScaleReferenceIcon } from './ScaleReferenceIcon';
import { TierIcon } from './TierBadge';

interface PauseModalProps {
  language: Language;
  mode?: GameMode;
  onResume: () => void;
  onRestart: () => void;
  onMainMenu: () => void;
}

export const PauseModal: React.FC<PauseModalProps> = ({
  language,
  mode = 'classic',
  onResume,
  onRestart,
  onMainMenu,
}) => {
  const th = language === 'th';
  const zh = language === 'zh';
  const isFoam = mode === 'endless';
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/80 px-4">
      <div
        className={`w-full max-w-sm border-2 p-6 space-y-5 ${
          isFoam
            ? 'bg-[#12071D] border-[#F472B6] pixel-foam-glow'
            : 'bg-[var(--theme-bg-panel)] border-[var(--theme-accent)] pixel-cta-glow'
        }`}
      >
        <div className="flex items-center justify-between">
          <h3 className="font-pixel text-xl font-bold text-white">
            {th ? 'หยุดชั่วคราว' : zh ? '实验暂停' : 'PAUSED'}
          </h3>
          <button
            type="button"
            onClick={onResume}
            aria-label={zh ? '关闭' : 'Close'}
            className="p-1.5 text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="space-y-2.5">
          <button
            type="button"
            onClick={onResume}
            className={`w-full py-3 border-2 text-slate-950 font-pixel font-bold text-xs tracking-wider transition-colors cursor-pointer ${
              isFoam
                ? 'bg-[#F472B6] hover:bg-[#F9A8D4] border-[#F472B6]'
                : 'bg-[var(--theme-accent)] hover:bg-[var(--theme-accent-light)] border-[var(--theme-accent)]'
            }`}
          >
            {th ? 'ดำเนินการต่อ (ESC)' : zh ? '继续观测 (ESC)' : 'RESUME (ESC)'}
          </button>
          {mode !== 'event_horizon' && (
            <button
              type="button"
              onClick={onRestart}
              className="w-full py-3 bg-[var(--theme-bg-elevated)] hover:bg-[var(--theme-bg-hover)] border-2 border-slate-600 text-slate-100 font-pixel text-xs tracking-wide transition-colors cursor-pointer"
            >
              {th ? 'เริ่มรอบใหม่' : zh ? '重新开始本轮' : 'NEW RUN'}
            </button>
          )}
          <button
            type="button"
            onClick={onMainMenu}
            className="w-full py-3 bg-transparent hover:bg-slate-800/70 border-2 border-slate-700 text-slate-300 font-pixel text-xs tracking-wide transition-colors cursor-pointer"
          >
            {th ? 'กลับหน้าหลัก' : zh ? '返回主菜单' : 'MAIN MENU'}
          </button>
        </div>
      </div>
    </div>
  );
};

export interface GameOverXpSummary {
  prevXp: number;
  nextXp: number;
  earnedXp: number;
  prevLevel: number;
  newLevel: number;
  leveledUp: boolean;
}

export interface GameOverEventHorizonSummary {
  prevStep: number;
  prevRp: number;
  nextStep: number;
  nextRp: number;
  netRp: number;
  promotionKind: PromotionKind;
  cooldownLastPlayedAtMs: number;
}

interface GameOverModalProps {
  language: Language;
  mode: GameMode;
  category: PromptCategory;
  results: RoundResult[];
  scaleExponent: number;
  totalPoints: number;
  isNewBest: boolean;
  xpSummary?: GameOverXpSummary | null;
  ehSummary?: GameOverEventHorizonSummary | null;
  isLoggedIn?: boolean;
  onPlayerLogin?: () => void;
  onOpenResearcherCard?: () => void;
  onOpenLeaderboard?: () => void;
  onOpenReportIssue?: () => void;
  onPlayAgain: () => void;
  onMainMenu: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  language,
  mode,
  category,
  results,
  scaleExponent,
  totalPoints,
  isNewBest,
  xpSummary,
  ehSummary,
  isLoggedIn,
  onPlayerLogin,
  onOpenResearcherCard,
  onOpenLeaderboard,
  onOpenReportIssue,
  onPlayAgain,
  onMainMenu,
}) => {
  const [copied, setCopied] = useState(false);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [cardLoading, setCardLoading] = useState(false);
  const [cardError, setCardError] = useState<string | null>(null);
  const [renderedCard, setRenderedCard] = useState<RenderedShareCard | null>(null);
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);
  const [xpBarAnimated, setXpBarAnimated] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());

  const th = language === 'th';
  const zh = language === 'zh';
  const isEh = mode === 'event_horizon';
  const rank = getQuantumRank(totalPoints, results.length);
  const zone = getQuantumZone(scaleExponent);
  const formatted = formatQuantumScale(scaleExponent);

  const prevLevelState = xpSummary ? getLevelStateFromTotalXp(xpSummary.prevXp) : null;
  const nextLevelState = xpSummary ? getLevelStateFromTotalXp(xpSummary.nextXp) : null;
  const ehPrevSnap = ehSummary
    ? getEventHorizonRankSnapshot(ehSummary.prevStep, ehSummary.prevRp)
    : null;
  const ehNextSnap = ehSummary
    ? getEventHorizonRankSnapshot(ehSummary.nextStep, ehSummary.nextRp)
    : null;

  useEffect(() => {
    setXpBarAnimated(false);
    const id = window.setTimeout(() => setXpBarAnimated(true), 140);
    return () => window.clearTimeout(id);
  }, [xpSummary?.nextXp, ehSummary?.nextStep, ehSummary?.nextRp]);

  useEffect(() => {
    if (!isEh || !ehSummary?.cooldownLastPlayedAtMs) return;
    setNowMs(Date.now());
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [isEh, ehSummary?.cooldownLastPlayedAtMs]);

  const buildShareText = () => {
    const emojis = results.map((r) => TIER_META[r.tier].emoji).join('');
    const comparisonText = th
      ? formatted.comparisonTh
      : zh
      ? formatted.comparisonZh
      : formatted.comparisonEn;
    const modeTitle =
      mode === 'event_horizon'
        ? zh
          ? '事件视界排位'
          : 'Event Horizon Ranked'
        : mode === 'classic'
        ? zh
          ? '经典模式 (7题)'
          : 'Classic 7'
        : zh
        ? '量子泡沫生存'
        : 'Quantum Foam Survival';
    const ehLine = ehNextSnap && ehSummary
      ? `Event Horizon Rank: ${ehNextSnap.displayLabel} (${ehSummary.netRp >= 0 ? `+${ehSummary.netRp}` : ehSummary.netRp} RP)`
      : null;
    return [
      `SUBATOMIC: UNLIMITED (${modeTitle})`,
      ...(ehLine ? [ehLine] : []),
      `${zh ? '尺度' : 'Size'}: ${zh ? formatted.fullTextZh : formatted.fullText} (${comparisonText}) · ${totalPoints} pts`,
      `${zh ? '区间' : 'Band'}: ${th ? zone.nameTh : zh ? zone.nameZh : zone.nameEn}`,
      `${zh ? '评级' : 'Rank'}: ${zh ? `${rank.titleEn} (${rank.titleZh})` : rank.titleEn} ${rank.emoji}`,
      emojis,
    ].join('\n');
  };

  const handleCopyShare = async () => {
    try {
      await navigator.clipboard.writeText(buildShareText());
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  useEffect(() => {
    if (!shareModalOpen) return;
    let cancelled = false;
    let createdUrl: string | null = null;

    setCardLoading(true);
    setCardError(null);
    setShareFeedback(null);

    renderQuantumShareCard({
      language,
      mode,
      category,
      results,
      scaleExponent,
      totalPoints,
    })
      .then((card) => {
        if (cancelled) {
          URL.revokeObjectURL(card.objectUrl);
          return;
        }
        createdUrl = card.objectUrl;
        setRenderedCard((prev) => {
          if (prev) URL.revokeObjectURL(prev.objectUrl);
          return card;
        });
        setCardLoading(false);
      })
      .catch(() => {
        if (!cancelled) {
          setCardError(
            th
              ? 'ไม่สามารถสร้างการ์ดภาพได้ กรุณาลองใหม่อีกครั้ง'
              : zh
              ? '暂时无法生成分享卡片，请重试。'
              : 'Could not render the share card. Please try again.'
          );
          setCardLoading(false);
        }
      });

    return () => {
      cancelled = true;
      if (createdUrl) {
        URL.revokeObjectURL(createdUrl);
      }
    };
  }, [shareModalOpen, language, mode, category, results, scaleExponent, totalPoints, th, zh]);

  const handleCloseShareModal = () => {
    setShareModalOpen(false);
    setShareFeedback(null);
    setRenderedCard((prev) => {
      if (prev) URL.revokeObjectURL(prev.objectUrl);
      return null;
    });
  };

  const handleDownloadPng = () => {
    if (!renderedCard) return;
    soundEngine.playTierSound('krillion');
    const link = document.createElement('a');
    link.href = renderedCard.objectUrl;
    link.download = renderedCard.filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setShareFeedback(th ? 'บันทึกรูปภาพ PNG แล้ว!' : zh ? '已保存 PNG 图片！' : 'Saved PNG image!');
    window.setTimeout(() => setShareFeedback(null), 2600);
  };

  const handleShareOrCopyImage = async () => {
    if (!renderedCard) return;

    const file = new File([renderedCard.blob], renderedCard.filename, {
      type: 'image/png',
    });
    const shareText = buildShareText();
    const isCoarsePointer =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(pointer: coarse)').matches;

    const tryNavigatorShare = async (): Promise<'shared' | 'aborted' | 'unavailable'> => {
      if (typeof navigator === 'undefined' || typeof navigator.share !== 'function') {
        return 'unavailable';
      }
      try {
        if (typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] })) {
          await navigator.share({
            files: [file],
            title: `SUBATOMIC · ${rank.titleEn}`,
            text: shareText,
          });
          return 'shared';
        }
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') {
          return 'aborted';
        }
      }
      return 'unavailable';
    };

    const tryCopyClipboardImage = async (): Promise<boolean> => {
      if (
        typeof navigator === 'undefined' ||
        !navigator.clipboard ||
        typeof navigator.clipboard.write !== 'function' ||
        typeof ClipboardItem === 'undefined'
      ) {
        return false;
      }
      try {
        await navigator.clipboard.write([
          new ClipboardItem({ 'image/png': renderedCard.blob }),
        ]);
        return true;
      } catch {
        return false;
      }
    };

    if (isCoarsePointer) {
      const shareResult = await tryNavigatorShare();
      if (shareResult === 'shared') {
        setShareFeedback(th ? 'แชร์การ์ดสำเร็จ!' : zh ? '卡片分享成功！' : 'Shared card!');
        window.setTimeout(() => setShareFeedback(null), 2600);
        return;
      }
      if (shareResult === 'aborted') return;
    }

    const copiedImg = await tryCopyClipboardImage();
    if (copiedImg) {
      soundEngine.playTierSound('rare');
      setShareFeedback(
        th
          ? 'คัดลอกรูปภาพแล้ว! กด Ctrl+V วางในแชทได้เลย'
          : zh
          ? '已复制图片！可直接 Ctrl+V 粘贴到聊天窗口'
          : 'Image copied! Paste directly into chat.'
      );
      window.setTimeout(() => setShareFeedback(null), 3000);
      return;
    }

    if (!isCoarsePointer) {
      const shareResult = await tryNavigatorShare();
      if (shareResult === 'shared') {
        setShareFeedback(th ? 'แชร์การ์ดสำเร็จ!' : zh ? '卡片分享成功！' : 'Shared card!');
        window.setTimeout(() => setShareFeedback(null), 2600);
        return;
      }
      if (shareResult === 'aborted') return;
    }

    try {
      await navigator.clipboard.writeText(shareText);
      setShareFeedback(
        th
          ? 'เบราว์เซอร์ไม่รองรับการคัดลอกภาพ — คัดลอกข้อความสรุปผลแล้ว!'
          : zh
          ? '当前浏览器不支持复制图片 — 已复制文本战报！'
          : 'Image clipboard unsupported — copied text summary!'
      );
      window.setTimeout(() => setShareFeedback(null), 3000);
    } catch {
      setShareFeedback(
        th
          ? 'กรุณากดปุ่มบันทึกรูปภาพ PNG แทน'
          : zh
          ? '请改用“保存 PNG 图片”按钮。'
          : 'Please use Download PNG instead.'
      );
      window.setTimeout(() => setShareFeedback(null), 3000);
    }
  };

  const ehCooldownRemaining =
    isEh && ehSummary
      ? getEventHorizonCooldownRemainingMs(ehSummary.cooldownLastPlayedAtMs, nowMs)
      : 0;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/85 px-4 py-4 sm:py-6">
      <div
        className="w-full max-w-2xl bg-[var(--theme-bg-panel)] border-2 p-5 sm:p-7 pixel-cta-glow space-y-4 max-h-[92dvh] flex flex-col"
        style={{ borderColor: isEh || rank.id === 'singularity' ? '#FACC15' : 'var(--theme-accent)' }}
      >
        {/* Top Rank Trophy Showcase */}
        <div className="shrink-0 flex flex-col items-center text-center pb-4 border-b-2 border-slate-700/70 space-y-2.5">
          <div className="font-pixel text-[11px] text-[var(--theme-accent)] tracking-wide">
            {mode === 'event_horizon'
              ? th
                ? 'สรุปผล EVENT HORIZON RANKED'
                : zh
                ? '事件视界排位战报'
                : 'EVENT HORIZON RANKED COMPLETE'
              : mode === 'classic'
              ? th
                ? 'สรุปผล CLASSIC SCALE'
                : zh
                ? '经典模式实验报告'
                : 'CLASSIC SCALE COMPLETE'
              : th
              ? 'สรุปผล QUANTUM FOAM'
              : zh
              ? '量子泡沫生存总结'
              : 'QUANTUM FOAM COMPLETE'}
            {isNewBest && (
              <span className="text-[#FACC15] font-bold">
                {th ? ' · สถิติใหม่!' : zh ? ' · 新纪录！' : ' · NEW BEST!'}
              </span>
            )}
          </div>

          {isEh && ehSummary && ehPrevSnap && ehNextSnap ? (
            <div className="w-full max-w-lg eh-luxury-card px-4 py-3.5 space-y-2.5 text-left">
              <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
                <EventHorizonBadge
                  rankStep={ehSummary.nextStep}
                  rp={ehSummary.nextRp}
                  size="lg"
                />
                <div
                  className={`font-pixel text-sm sm:text-base font-bold px-2.5 py-1 border ${
                    ehSummary.netRp >= 0
                      ? 'bg-emerald-950/75 border-emerald-400 text-emerald-300'
                      : 'bg-rose-950/75 border-rose-500 text-rose-300'
                  }`}
                >
                  {ehSummary.netRp >= 0 ? `+${ehSummary.netRp} RP` : `${ehSummary.netRp} RP`}
                </div>
              </div>

              {ehSummary.promotionKind !== 'none' && (
                <div
                  className={`relative z-10 px-3 py-1.5 border font-pixel text-xs font-bold text-center tracking-wider ${
                    ehSummary.promotionKind === 'demote'
                      ? 'bg-rose-950/80 border-rose-400 text-rose-200'
                      : 'bg-gradient-to-r from-amber-500/30 via-yellow-400/25 to-purple-600/30 border-[#FACC15] text-[#FEF08A] animate-pulse'
                  }`}
                >
                  {ehSummary.promotionKind === 'star_up'
                    ? zh
                      ? `★ 星耀晋升 ★! ${ehNextSnap.displayLabel}`
                      : `★ STAR ASCENSION ★! ${ehNextSnap.displayLabel}`
                    : ehSummary.promotionKind === 'rank_up'
                    ? zh
                      ? `⚡ 段位晋级！${ehNextSnap.displayLabel}`
                      : `⚡ RANK UP! ${ehNextSnap.displayLabel}`
                    : ehSummary.promotionKind === 'phase_up'
                    ? zh
                      ? `▲ 阶段晋升！${ehNextSnap.displayLabel}`
                      : `▲ PHASE UP! ${ehNextSnap.displayLabel}`
                    : th
                    ? `▼ ลดขั้นลงเป็น ${ehNextSnap.displayLabel}`
                    : zh
                    ? `▼ 段位降级至 ${ehNextSnap.displayLabel}`
                    : `▼ DEMOTED TO ${ehNextSnap.displayLabel}`}
                </div>
              )}

              <div className="relative z-10 space-y-1">
                <div className="w-full h-3 bg-[#050814] border border-amber-400/50 overflow-hidden">
                  <div
                    className={`h-full transition-all duration-700 ease-out ${
                      ehSummary.netRp >= 0
                        ? 'bg-gradient-to-r from-[#FACC15] via-[#C084FC] to-[#38BDF8]'
                        : 'bg-gradient-to-r from-rose-500 to-amber-400'
                    }`}
                    style={{
                      width: `${Math.max(
                        3,
                        xpBarAnimated
                          ? ehNextSnap.progressPct
                          : ehSummary.nextStep > ehSummary.prevStep
                          ? 0
                          : ehSummary.nextStep < ehSummary.prevStep
                          ? 100
                          : ehPrevSnap.progressPct
                      )}%`,
                    }}
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] font-mono-num text-slate-300">
                  <span>{ehNextSnap.displayLabel}</span>
                  <span className="text-amber-200 font-bold">
                    {ehNextSnap.rp} / {ehNextSnap.maxRp} RP
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <>
              <QuantumTrophy rankId={rank.id} className="w-24 h-24" />

              <div className="space-y-0.5">
                <h3
                  className={`font-pixel text-xl sm:text-2xl font-bold tracking-wider ${
                    rank.id === 'singularity'
                      ? 'bg-gradient-to-r from-[#FACC15] via-[#FEF08A] to-[#C084FC] bg-clip-text text-transparent'
                      : ''
                  }`}
                  style={rank.id === 'singularity' ? undefined : { color: rank.color }}
                >
                  {rank.titleEn}
                </h3>
                <div className="font-sans text-sm font-semibold text-slate-200">
                  {zh ? rank.titleZh : rank.titleTh}
                </div>
              </div>
            </>
          )}

          {/* Final Scale + Reference Icon + Points */}
          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs sm:text-sm text-slate-300">
            <span className="font-mono-num text-base sm:text-lg font-bold text-white">
              {zh ? formatted.fullTextZh : formatted.fullText}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ScaleReferenceIcon unit={formatted.unit} className="w-5 h-5 shrink-0" />
              <span className="font-semibold text-[var(--theme-accent)]">
                {th
                  ? formatted.comparisonTh
                  : zh
                  ? formatted.comparisonZh
                  : formatted.comparisonEn}
              </span>
            </span>
            <span className="font-mono-num text-slate-300">
              · {totalPoints} pts · {results.length} {th ? 'ข้อ' : zh ? '题' : 'prompts'}
            </span>
          </div>

          {/* Praise / Consolation Message */}
          {!isEh && (
            <div className="w-full max-w-lg bg-[var(--theme-bg-surface)]/90 border border-slate-700/80 px-4 py-2 text-xs sm:text-sm text-slate-200 leading-relaxed font-sans">
              {th ? rank.messageTh : zh ? rank.messageZh : rank.messageEn}
            </div>
          )}

          {/* Quantum XP Progress & Level Up Strip */}
          {xpSummary && prevLevelState && nextLevelState && (
            <div className="w-full max-w-lg bg-[var(--theme-bg-card)] border border-[var(--theme-accent)]/40 px-3.5 py-2.5 text-left space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2">
                  <span className="font-pixel text-[#FACC15] font-bold">
                    LV. {nextLevelState.level} / {MAX_RESEARCHER_LEVEL}
                  </span>
                  {xpSummary.leveledUp && (
                    <span className="px-1.5 py-0.5 bg-amber-400/20 border border-[#FACC15] font-pixel text-[10px] text-[#FEF08A] animate-pulse">
                      {zh ? '⚡ 等级提升！' : '⚡ LEVEL UP!'}
                    </span>
                  )}
                  {isEh && (
                    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-purple-900/60 border border-purple-400/70 font-pixel text-[10px] text-purple-200">
                      <Sparkles className="w-3 h-3 text-[#FACC15]" />
                      <span>2.5× EXP</span>
                    </span>
                  )}
                </div>
                <span className="font-mono-num font-bold text-[var(--theme-accent)]">
                  +{xpSummary.earnedXp.toLocaleString()} XP
                </span>
              </div>

              <div className="w-full h-2.5 bg-[var(--theme-bg-root)] border border-slate-700 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[var(--theme-accent)] via-[var(--theme-accent-secondary)] to-[#FACC15] transition-all duration-700 ease-out"
                  style={{
                    width: `${Math.max(
                      2,
                      xpBarAnimated
                        ? nextLevelState.progressPct
                        : xpSummary.leveledUp
                        ? 0
                        : prevLevelState.progressPct
                    )}%`,
                  }}
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-sans">
                <span className="font-mono-num text-slate-400">
                  {nextLevelState.isMaxLevel
                    ? zh
                      ? '已达最高等级 LV.333'
                      : 'MAX LEVEL 333 REACHED'
                    : `${nextLevelState.currentLevelXp.toLocaleString()} / ${nextLevelState.requiredForNext.toLocaleString()} XP`}
                </span>
                {isLoggedIn ? (
                  <button
                    type="button"
                    onClick={onOpenResearcherCard}
                    className="text-emerald-300 hover:text-emerald-200 underline cursor-pointer"
                  >
                    {th
                      ? 'ซิงค์ลงบัตรนักวิจัยแล้ว ✓'
                      : zh
                      ? '已同步至研究员档案 ✓'
                      : 'Synced to Researcher ID ✓'}
                  </button>
                ) : (
                  onPlayerLogin && (
                    <button
                      type="button"
                      onClick={onPlayerLogin}
                      className="text-[#C084FC] hover:text-purple-200 underline cursor-pointer"
                    >
                      {th
                        ? 'ล็อกอิน Google เพื่อเก็บเลเวลถาวร'
                        : zh
                        ? '登录 Google 账号以永久保存经验值'
                        : 'Sign in with Google to save XP'}
                    </button>
                  )
                )}
              </div>
            </div>
          )}
        </div>

        {/* Prompt-by-Prompt Log */}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain space-y-2 pr-1">
          {results.map((res, idx) => {
            const meta = TIER_META[res.tier];
            const deepSample =
              res.tier === 'miss' || res.tier === 'plankton'
                ? getDeepestSampleAnswer(res.prompt)
                : null;
            const reasonText = stripEmojis(
              (th
                ? res.aiReasonTh || res.aiReasonEn || res.aiReasonZh
                : zh
                ? res.aiReasonZh || res.aiReasonEn || res.aiReasonTh
                : res.aiReasonEn || res.aiReasonTh || res.aiReasonZh) || ''
            );
            return (
              <div
                key={`${res.prompt.id}-${idx}`}
                className="flex items-center justify-between gap-3 bg-[var(--theme-bg-surface)] border border-slate-700/70 px-3.5 py-2.5"
              >
                <div className="min-w-0">
                  <div className="text-xs text-slate-400 truncate">
                    {idx + 1}. {zh && res.prompt.promptZh ? res.prompt.promptZh : res.prompt.prompt}
                  </div>
                  <div className="text-sm font-semibold text-white truncate">
                    {res.matchedAnswer
                      ? res.matchedAnswer.label
                      : th
                      ? 'Decoherence (พลาดเป้า)'
                      : zh
                      ? '量子退相干 (未命中)'
                      : 'Decoherence'}
                  </div>
                  {reasonText && (
                    <div className="font-mono-num text-[11px] text-slate-300/90 truncate mt-0.5">
                      {reasonText}
                    </div>
                  )}
                  {deepSample && (
                    <div className="text-[11px] text-slate-400/80 truncate mt-0.5">
                      {th
                        ? `คำตอบระดับลึก: ${deepSample.label}`
                        : zh
                        ? `深度参考答案: ${deepSample.label}`
                        : `Deep answer: ${deepSample.label}`}
                    </div>
                  )}
                </div>
                <div
                  className={`flex items-center gap-2 shrink-0 text-xs font-pixel ${meta.textClass}`}
                >
                  {res.rpDelta !== undefined && (
                    <span
                      className={`text-[10px] font-mono-num font-bold px-1.5 py-0.5 border ${
                        res.rpDelta >= 0
                          ? 'border-amber-400/60 text-amber-200 bg-amber-950/50'
                          : 'border-rose-500/60 text-rose-300 bg-rose-950/50'
                      }`}
                    >
                      {res.rpDelta >= 0 ? `+${res.rpDelta} RP` : `${res.rpDelta} RP`}
                    </span>
                  )}
                  {res.streakCount && res.streakCount >= 2 && (
                    <span className="text-[10px] text-amber-300 font-mono-num">
                      ⚡x{res.streakCount}
                    </span>
                  )}
                  <TierIcon tier={res.tier} className="w-4 h-4" />
                  <span className="hidden sm:inline">{zh ? meta.labelZh : meta.labelEn}</span>
                  <span className="font-mono-num text-slate-200">
                    {formatOrdersDelta(res.ordersShrunk, language)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Actions */}
        <div className="shrink-0 space-y-2.5 pt-3 border-t-2 border-slate-700/70">
          {/* Primary Navigation & Replay Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={onMainMenu}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#FACC15] hover:bg-amber-300 active:translate-y-0.5 border-2 border-[#FEF08A] text-slate-950 font-pixel font-bold text-xs sm:text-sm tracking-wider shadow-[0_0_24px_rgba(250,204,21,0.48),4px_4px_0_rgba(2,6,23,0.9)] transition-all whitespace-nowrap cursor-pointer"
            >
              <Home className="w-4 h-4 stroke-[2.5] shrink-0" />
              <span>{th ? 'กลับสู่หน้าหลัก' : zh ? '返回主菜单' : 'MAIN MENU'}</span>
            </button>

            {isEh && ehCooldownRemaining > 0 ? (
              <button
                type="button"
                disabled
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 bg-rose-950/75 border-2 border-rose-500/70 text-rose-200 font-mono-num font-bold text-xs tracking-wider whitespace-nowrap cursor-not-allowed"
              >
                <Lock className="w-4 h-4 text-rose-400 shrink-0" />
                <span>
                  {zh ? '冷却中' : 'COOLDOWN'} {formatCooldownHMS(ehCooldownRemaining)}
                </span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onPlayAgain}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 bg-[var(--theme-bg-card)] hover:bg-[var(--theme-bg-hover)] border-2 border-[var(--theme-accent)] text-white font-pixel font-bold text-xs sm:text-sm tracking-wider transition-colors whitespace-nowrap cursor-pointer pixel-cta-glow"
              >
                <RotateCcw className="w-4 h-4 shrink-0" />
                <span>{th ? 'เล่นรอบใหม่' : zh ? '再来一局' : 'PLAY AGAIN'}</span>
              </button>
            )}
          </div>

          {/* Secondary Utility & Share Row */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopyShare}
                className="inline-flex items-center gap-2 px-3.5 py-2 bg-[var(--theme-bg-elevated)] hover:bg-[var(--theme-bg-hover)] border-2 border-slate-600 text-xs font-pixel text-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copied ? (
                  <Check className="w-4 h-4 text-emerald-400" />
                ) : (
                  <Copy className="w-4 h-4 text-[var(--theme-accent)]" />
                )}
                <span>
                  {copied
                    ? th
                      ? 'คัดลอกแล้ว!'
                      : zh
                      ? '已复制！'
                      : 'COPIED!'
                    : th
                    ? 'คัดลอกผล'
                    : zh
                    ? '复制战报'
                    : 'COPY LOG'}
                </span>
              </button>
              {onOpenLeaderboard && (
                <button
                  type="button"
                  onClick={onOpenLeaderboard}
                  className="inline-flex items-center gap-2 px-3.5 py-2 bg-[#0A172D] hover:bg-[#13264A] border-2 border-[#FACC15]/75 hover:border-[#FACC15] text-xs font-pixel text-amber-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Trophy className="w-4 h-4 text-[#FACC15]" />
                  <span>{th ? 'อันดับโลก' : zh ? '排行榜' : 'TOP 50'}</span>
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => setShareModalOpen(true)}
              className="ml-auto inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-cyan-500 via-sky-500 to-purple-600 hover:from-cyan-400 hover:via-sky-400 hover:to-purple-500 border-2 border-cyan-300 text-white font-pixel font-bold text-xs tracking-wide shadow-[0_0_18px_rgba(56,189,248,0.4)] transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ImageIcon className="w-4 h-4" />
              <span>{th ? 'สร้างการ์ดอวดเพื่อน' : zh ? '生成战绩卡片' : 'SHARE CARD'}</span>
            </button>
          </div>

          {onOpenReportIssue && (
            <div className="pt-1 flex justify-center">
              <button
                type="button"
                onClick={onOpenReportIssue}
                className="font-mono-num text-[11px] text-slate-400 hover:text-[#FACC15] hover:underline underline-offset-4 transition-colors cursor-pointer"
              >
                {th
                  ? 'พบข้อผิดพลาดหรือ AI ตรวจคำตอบคลาดเคลื่อน? แจ้งทีมพัฒนา'
                  : zh
                  ? '发现题目错误或 AI 误判？点击向开发团队反馈'
                  : 'Spot an error or AI misjudgment? Report Issue'}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Shareable Quantum Result Card Preview Modal */}
      {shareModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 backdrop-blur-xs px-4 py-4">
          <div className="w-full max-w-lg bg-[var(--theme-bg-panel)] border-2 border-[var(--theme-accent)] p-4 sm:p-5 pixel-cta-glow flex flex-col gap-4 max-h-[94dvh]">
            <div className="flex items-center justify-between gap-3 shrink-0">
              <div>
                <h4 className="font-pixel text-sm sm:text-base font-bold text-white tracking-wide">
                  {th
                    ? 'การ์ดสรุปผลงานควอนตัม'
                    : zh
                    ? '量子观测战绩卡片'
                    : 'QUANTUM RESULT CARD'}
                </h4>
                <p className="text-xs text-slate-400 font-sans mt-0.5">
                  {th
                    ? 'ภาพความละเอียด HD 1080 × 1350 px'
                    : zh
                    ? '高清 PNG 导出 (1080 × 1350 px)'
                    : 'HD 1080 × 1350 px PNG export'}
                </p>
              </div>
              <button
                type="button"
                onClick={handleCloseShareModal}
                aria-label={zh ? '关闭' : 'Close'}
                className="p-1.5 text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Card Preview Area */}
            <div className="flex-1 min-h-0 flex items-center justify-center bg-[var(--theme-bg-deep)] border border-slate-800 p-2 overflow-hidden">
              {cardLoading ? (
                <div className="flex flex-col items-center gap-3 py-16 text-slate-300">
                  <div className="w-8 h-8 border-2 border-[var(--theme-accent)] border-t-transparent rounded-full animate-spin" />
                  <span className="font-sans text-xs text-slate-400">
                    {th
                      ? 'กำลังเรนเดอร์การ์ดความละเอียดสูง...'
                      : zh
                      ? '正在渲染高清战绩卡片...'
                      : 'Rendering HD card...'}
                  </span>
                </div>
              ) : cardError ? (
                <div className="text-center space-y-3 py-12 px-4">
                  <p className="font-sans text-sm text-rose-300">{cardError}</p>
                  <button
                    type="button"
                    onClick={() => {
                      setShareModalOpen(false);
                      window.setTimeout(() => setShareModalOpen(true), 20);
                    }}
                    className="px-4 py-2 bg-[#0A172D] border border-[#38BDF8] text-xs font-pixel text-white cursor-pointer"
                  >
                    {th ? 'ลองใหม่' : zh ? '重试' : 'RETRY'}
                  </button>
                </div>
              ) : renderedCard ? (
                <img
                  src={renderedCard.objectUrl}
                  alt={`SUBATOMIC ${rank.titleEn} Result Card`}
                  className="max-h-[58dvh] w-auto object-contain border border-slate-700/80 shadow-[0_0_24px_rgba(56,189,248,0.2)]"
                />
              ) : null}
            </div>

            {shareFeedback && (
              <div className="text-center font-sans text-xs font-medium text-emerald-300 bg-emerald-950/60 border border-emerald-500/40 px-3 py-2 shrink-0">
                {shareFeedback}
              </div>
            )}

            {/* Download & Share Buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 shrink-0">
              <button
                type="button"
                disabled={!renderedCard || cardLoading}
                onClick={handleDownloadPng}
                className="inline-flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-cyan-500 to-purple-600 hover:from-cyan-400 hover:to-purple-500 disabled:opacity-50 border-2 border-cyan-300 text-white font-sans font-bold text-xs sm:text-sm transition-all whitespace-nowrap cursor-pointer"
              >
                <Download className="w-4 h-4 shrink-0" />
                <span>
                  {th
                    ? 'บันทึกรูปภาพ (Download PNG)'
                    : zh
                    ? '保存 PNG 图片'
                    : 'Download PNG'}
                </span>
              </button>

              <button
                type="button"
                disabled={!renderedCard || cardLoading}
                onClick={handleShareOrCopyImage}
                className="inline-flex items-center justify-center gap-2 px-4 py-3 bg-[#0A172D] hover:bg-[#13264A] disabled:opacity-50 border-2 border-[#38BDF8] text-slate-100 font-sans font-bold text-xs sm:text-sm transition-colors whitespace-nowrap cursor-pointer"
              >
                <Share2 className="w-4 h-4 text-[#38BDF8] shrink-0" />
                <span>
                  {th
                    ? 'แชร์ / คัดลอกรูปภาพ'
                    : zh
                    ? '分享 / 复制图片'
                    : 'Share / Copy Image'}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

interface LogbookModalProps {
  language: Language;
  stats: QuantumStats;
  onResetSeen: () => void;
  onClose: () => void;
}

export const LogbookModal: React.FC<LogbookModalProps> = ({
  language,
  stats,
  onResetSeen,
  onClose,
}) => {
  const th = language === 'th';
  const zh = language === 'zh';

  const bestClassicFmt = formatQuantumScale(stats.bestClassicExponent);
  const bestEndlessFmt = formatQuantumScale(stats.bestEndlessExponent);

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/85 backdrop-blur-xs px-4 py-6">
      <div className="w-full max-w-2xl bg-[var(--theme-bg-panel)]/96 border border-[var(--theme-accent)]/50 shadow-[0_0_28px_rgba(var(--theme-glow-rgb),0.18)] p-6 sm:p-7 space-y-5 font-sans max-h-[92dvh] flex flex-col">
        {/* Top Header + Minimal Tab Switcher */}
        <div className="space-y-3.5 shrink-0">
          <div className="flex items-center justify-between">
            <h3 className="font-pixel text-lg sm:text-xl font-bold text-white tracking-wide">
              {th ? 'สถิติ & ประวัติ' : zh ? '统计与观测记录' : 'STATS & HISTORY'}
            </h3>
            <button
              type="button"
              onClick={onClose}
              aria-label={zh ? '关闭' : 'Close'}
              className="p-1.5 text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="inline-flex p-1 bg-[var(--theme-bg-surface)] border border-slate-700/70 gap-1">
            <button
              type="button"
              className="px-3.5 py-1.5 text-xs font-semibold bg-[rgba(var(--theme-glow-rgb),0.18)] text-[var(--theme-accent)] border border-[var(--theme-accent)]/50 cursor-default"
            >
              {th ? 'สถิติ & ประวัติ' : zh ? '统计与历史记录' : 'Stats & History'}
            </button>
          </div>
        </div>

        <div className="flex-1 min-h-0 space-y-4 overflow-y-auto overscroll-contain pr-1">
          {/* Minimal Summary Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <div className="bg-[var(--theme-bg-surface)]/80 border border-slate-800 px-3 py-2.5">
              <div className="text-[11px] text-slate-400">
                {th ? 'จำนวนรอบ' : zh ? '累计实验次数' : 'Total Runs'}
              </div>
              <div className="font-mono-num text-base font-bold text-white mt-0.5">
                {stats.totalRuns}
              </div>
            </div>
            <div className="bg-[var(--theme-bg-surface)]/80 border border-slate-800 px-3 py-2.5">
              <div className="text-[11px] text-slate-400">
                {th ? 'สถิติ Classic' : zh ? '经典最佳尺度' : 'Best Classic'}
              </div>
              <div className="font-mono-num text-base font-bold text-[var(--theme-accent)] mt-0.5">
                {bestClassicFmt.shortText}
              </div>
            </div>
            <div className="bg-[var(--theme-bg-surface)]/80 border border-slate-800 px-3 py-2.5">
              <div className="text-[11px] text-slate-400">
                {th ? 'สถิติ Foam' : zh ? '泡沫最佳尺度' : 'Best Foam'}
              </div>
              <div className="font-mono-num text-base font-bold text-[#F472B6] mt-0.5">
                {bestEndlessFmt.shortText}
              </div>
            </div>
            <div className="bg-[var(--theme-bg-surface)]/80 border border-slate-800 px-3 py-2.5">
              <div className="text-[11px] text-slate-400">
                {th ? 'ระดับพลังค์' : zh ? '普朗克命中' : 'Planck Hits'}
              </div>
              <div className="font-mono-num text-base font-bold text-amber-300 mt-0.5">
                {stats.totalPlanckHits}
              </div>
            </div>
          </div>

          {/* Archive Progress + Reset */}
          <div className="flex items-center justify-between bg-[var(--theme-bg-surface)]/80 border border-slate-800 px-4 py-3">
            <div>
              <div className="text-xs font-semibold text-white">
                {th ? 'คลังโจทย์ที่เล่นไปแล้ว' : zh ? '已探索题目档案馆' : 'Explored Prompts'}
              </div>
              <div className="text-xs text-slate-400 font-mono-num mt-0.5">
                {stats.seenPromptIds.length} / {ALL_PROMPTS.length}{' '}
                {th ? 'ข้อ' : zh ? '题' : 'prompts'}
              </div>
            </div>
            {stats.seenPromptIds.length > 0 && (
              <button
                type="button"
                onClick={onResetSeen}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-800/90 hover:bg-slate-700 border border-slate-600 text-xs font-medium text-slate-200 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{th ? 'รีเซ็ตคำถาม' : zh ? '重置已遇题目' : 'Reset Seen'}</span>
              </button>
            )}
          </div>

          {/* Recent Runs */}
          <div className="space-y-2">
            <div className="text-xs font-semibold text-slate-300">
              {th ? 'ประวัติรอบล่าสุด' : zh ? '最近实验记录' : 'Recent Runs'}
            </div>
            {stats.recentRuns.length === 0 ? (
              <div className="text-xs text-slate-400 py-5 text-center border border-slate-800/90 bg-[#0B172B]/40">
                {th
                  ? 'ยังไม่มีประวัติการเล่น ลองเริ่มรอบแรกเลย!'
                  : zh
                  ? '暂无实验记录，立刻开启你的第一轮坍缩吧！'
                  : 'No runs logged yet. Start your first run!'}
              </div>
            ) : (
              <div className="space-y-1.5">
                {stats.recentRuns.map((rec) => {
                  const meta = TIER_META[rec.overallTier];
                  const fmt = formatQuantumScale(rec.totalScaleExponent);
                  return (
                    <div
                      key={rec.id}
                      className="flex items-center justify-between bg-[var(--theme-bg-surface)]/80 border border-slate-800 px-3.5 py-2 text-xs"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className={`font-semibold ${meta.textClass}`}>
                          {zh ? meta.labelZh : meta.labelEn}
                        </span>
                        <span className="text-slate-400 font-mono-num">
                          {rec.mode === 'event_horizon'
                            ? zh
                              ? '事件视界'
                              : 'Event Horizon'
                            : rec.mode === 'classic'
                            ? zh
                              ? '经典模式'
                              : 'Classic'
                            : zh
                            ? '量子泡沫'
                            : 'Foam'}{' '}
                          · {rec.promptsCount} {th ? 'ข้อ' : zh ? '题' : 'prompts'}
                          {rec.ehNetRp !== undefined && (
                            <span className={rec.ehNetRp >= 0 ? ' text-amber-300' : ' text-rose-300'}>
                              {' '}
                              · {rec.ehNetRp >= 0 ? `+${rec.ehNetRp} RP` : `${rec.ehNetRp} RP`}
                            </span>
                          )}
                        </span>
                      </div>
                      <span className="font-mono-num font-bold text-[var(--theme-accent)]">
                        {fmt.shortText}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export interface GuideModalProps {
  language: Language;
  onClose: () => void;
}

const GUIDE_TIERS: Array<{
  tier: RarityTier;
  multTh: string;
  multEn: string;
  multZh: string;
  tagTh: string;
  tagEn: string;
  tagZh: string;
  descTh: string;
  descEn: string;
  descZh: string;
}> = [
  {
    tier: 'krillion',
    multTh: 'ย่อ 100×',
    multEn: '100× shrink',
    multZh: '缩小 100×',
    tagTh: 'หายากที่สุด (< 1%)',
    tagEn: 'Rarest (< 1%)',
    tagZh: '极稀有 (< 1%)',
    descTh: 'คำตอบเฉพาะทางระดับลึกพิเศษที่แทบไม่มีใครนึกถึง',
    descEn: 'Ultra-obscure niche answer few players know',
    descZh: '鲜为人知的高深度冷门答案，只有极少数玩家能想到',
  },
  {
    tier: 'deep_cut',
    multTh: 'ย่อ 50×',
    multEn: '50× shrink',
    multZh: '缩小 50×',
    tagTh: 'ลึกมาก',
    tagEn: 'Deep Cut',
    tagZh: '深层答案',
    descTh: 'คำตอบที่ถูกต้องแต่ผู้คนมักมองข้าม',
    descEn: 'Legitimate valid answer often overlooked',
    descZh: '准确合规却容易被大众忽略的冷门有效答案',
  },
  {
    tier: 'rare',
    multTh: 'ย่อ 16×',
    multEn: '16× shrink',
    multZh: '缩小 16×',
    tagTh: 'เฉพาะทาง',
    tagEn: 'Uncommon',
    tagZh: '专业冷门',
    descTh: 'คำตอบที่ไม่ใช่ตัวเลือกแรกๆ ของคนส่วนใหญ่',
    descEn: 'Not the top obvious choice of the crowd',
    descZh: '并非大多数人第一反应会脱口而出的常规答案',
  },
  {
    tier: 'schooler',
    multTh: 'ย่อ 4×',
    multEn: '4× shrink',
    multZh: '缩小 4×',
    tagTh: 'ปานกลาง',
    tagEn: 'Moderate',
    tagZh: '中等常见',
    descTh: 'คำตอบระดับความรู้รอบตัวมาตรฐานทั่วไป',
    descEn: 'Standard general knowledge answer',
    descZh: '大众百科知识范畴内的标准正确回答',
  },
  {
    tier: 'too_clever',
    multTh: 'ย่อ 2×',
    multEn: '2× shrink',
    multZh: '缩小 2×',
    tagTh: 'กับดักคำตอบฮิต',
    tagEn: 'Clever Trap',
    tagZh: '热门陷阱',
    descTh: 'คำตอบที่คิดว่าลึกแต่คนเลือกซ้ำกันเยอะ',
    descEn: 'Seems clever, but many players think of it too',
    descZh: '看似冷门巧妙，但其实大量玩家也会撞车的答案',
  },
  {
    tier: 'plankton',
    multTh: 'ย่อ 1.6×',
    multEn: '1.6× shrink',
    multZh: '缩小 1.6×',
    tagTh: 'คำตอบทั่วไป',
    tagEn: 'Obvious',
    tagZh: '大众首选',
    descTh: 'คำตอบพื้นฐานอันดับ 1 ที่ทุกคนนึกถึง',
    descEn: 'The #1 obvious answer, gives minimum points',
    descZh: '所有人最先想到的第一反应常见答案，得分最低',
  },
];

const SCALE_LANDMARKS: Array<{
  unit: string;
  labelTh: string;
  labelEn: string;
  labelZh: string;
  dotColor: string;
}> = [
  { unit: '1 km', labelTh: 'เมือง', labelEn: 'City', labelZh: '城市', dotColor: '#38BDF8' },
  { unit: '1 m', labelTh: 'มนุษย์', labelEn: 'Human', labelZh: '人体', dotColor: '#2DD4BF' },
  { unit: '1 cm', labelTh: 'เล็บ', labelEn: 'Nail', labelZh: '指甲', dotColor: '#34D399' },
  { unit: '1 mm', labelTh: 'เหรียญ', labelEn: 'Coin', labelZh: '硬币', dotColor: '#818CF8' },
  { unit: '1 µm', labelTh: 'เซลล์', labelEn: 'Cell', labelZh: '细胞', dotColor: '#A78BFA' },
  { unit: '1 nm', labelTh: 'อะตอม', labelEn: 'Atom', labelZh: '原子', dotColor: '#F472B6' },
  { unit: '< 0.1 nm', labelTh: 'พลังค์', labelEn: 'Planck', labelZh: '普朗克', dotColor: '#FACC15' },
];

export const GuideModal: React.FC<GuideModalProps> = ({ language, onClose }) => {
  const th = language === 'th';
  const zh = language === 'zh';

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-xs px-4 py-6"
    >
      <div className="w-full max-w-2xl bg-[var(--theme-bg-panel)]/98 border border-[var(--theme-accent)]/50 shadow-[0_0_32px_rgba(var(--theme-glow-rgb),0.22)] p-5 sm:p-7 space-y-4 sm:space-y-5 font-sans max-h-[92dvh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-2.5">
            <BookOpen className="w-5 h-5 text-[var(--theme-accent)]" />
            <div>
              <h3 className="font-pixel text-base sm:text-lg font-bold text-white tracking-wide">
                {th
                  ? 'คู่มือการเล่น & ตารางคะแนน'
                  : zh
                  ? '观测指南与稀有度评分表'
                  : 'GAME GUIDE & SCORE TIERS'}
              </h3>
              <p className="text-[11px] text-slate-400 mt-0.5">
                {th
                  ? 'กติกาการดำดิ่งสู่ระดับควอนตัม และตารางคะแนนตามความหายาก'
                  : zh
                  ? '潜入亚原子量子尺度的玩法规则与答案稀有度评分等级'
                  : 'Rules for shrinking to quantum scale & rarity score tiers'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={zh ? '关闭' : 'Close'}
            className="p-1.5 text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 min-h-0 space-y-4 sm:space-y-5 overflow-y-auto overscroll-contain pr-1">
          {/* Section 1: Brief Rules Explanation */}
          <div className="space-y-2.5">
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-3.5 bg-[var(--theme-accent)]" />
              <h4 className="font-pixel text-xs sm:text-sm font-bold text-[var(--theme-accent-text)]">
                {th ? 'กติกาเกมสั้นๆ (HOW TO PLAY)' : zh ? '核心玩法说明' : 'HOW TO PLAY'}
              </h4>
            </div>

            {/* Core Idea */}
            <div className="bg-[var(--theme-bg-surface)]/90 border border-[var(--theme-accent)]/35 p-3.5 text-xs sm:text-sm text-slate-200 leading-relaxed">
              <p className="font-medium">
                🎯{' '}
                {th ? (
                  <>
                    พิมพ์คำตอบที่ <span className="text-[#38BDF8] font-bold">ถูกต้อง</span> และ{' '}
                    <span className="text-[#FACC15] font-bold">คนนึกไม่ถึง</span>{' '}
                    ยิ่งคำตอบหายากมากเท่าไร คุณจะยิ่งย่อส่วนเล็กลงจากระดับเมือง (1 km) ดำดิ่งสู่อะตอมและระดับพลังค์ (&lt; 0.1 nm) ได้เร็วขึ้น!
                  </>
                ) : zh ? (
                  <>
                    输入既<span className="text-[#38BDF8] font-bold">准确无误</span>又<span className="text-[#FACC15] font-bold">冷门罕见</span>的答案。答案越冷门，你的观测尺度便越快从城市级别 (1 km) 坍缩深入至原子乃至普朗克尺度 (&lt; 0.1 nm)！
                  </>
                ) : (
                  <>
                    Submit answers that are <span className="text-[#38BDF8] font-bold">correct</span> and{' '}
                    <span className="text-[#FACC15] font-bold">obscure</span>.{' '}
                    The rarer your answer, the faster you shrink from city scale (1 km) down to atomic and Planck scale (&lt; 0.1 nm)!
                  </>
                )}
              </p>
            </div>

            {/* 2 Modes */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              <div className="bg-[#0B172B]/75 border border-slate-800 p-3">
                <div className="font-pixel text-xs font-bold text-[#38BDF8] flex items-center gap-1.5">
                  <span>🧪</span>
                  <span>
                    {th
                      ? 'CLASSIC (7 ข้อ)'
                      : zh
                      ? '经典模式 (7 题)'
                      : 'CLASSIC MODE (7 Prompts)'}
                  </span>
                </div>
                <p className="text-slate-300 mt-1 leading-normal">
                  {th
                    ? 'ตอบให้เฉพาะทางที่สุดเพื่อย่อตัวลงสู่ระดับพลังค์ก่อนครบ 7 ข้อ ยิ่งตัวเล็กยิ่งได้ระดับนักวิจัยสูง'
                    : zh
                    ? '共 7 道题。尽量选择最冷门的正确答案以达成最大尺度坍缩，在结束后获得更高量子头衔。'
                    : '7 prompts total. Pick the rarest answers to achieve maximum shrinkage before the run ends.'}
                </p>
              </div>

              <div className="bg-[#0B172B]/75 border border-slate-800 p-3">
                <div className="font-pixel text-xs font-bold text-[#F472B6] flex items-center gap-1.5">
                  <span>⚛️</span>
                  <span>
                    {th
                      ? 'QUANTUM FOAM (เอาชีวิตรอด)'
                      : zh
                      ? '量子泡沫 (无尽生存)'
                      : 'QUANTUM FOAM (Endless)'}
                  </span>
                </div>
                <p className="text-slate-300 mt-1 leading-normal">
                  {th
                    ? 'จับเวลา 30 วินาทีต่อข้อ (ล็อกตัวเลือกเวลา) เสีย 1 ชีวิตเฉพาะเมื่อตอบคำถามผิด 1 ครั้งเท่านั้น (ไม่มีการได้ชีวิตคืนทุกกรณี) เกมจบเมื่อเสียครบ 3 ชีวิต'
                    : zh
                    ? '每题锁定 30 秒倒计时（不可更改计时选项）。仅在答错 1 次时扣除 1 次稳定度（任何情况下均不可恢复），3 次耗尽即结束挑战。'
                    : '30s timer per question (clock selector locked). Lose 1 life only when submitting a wrong answer (lives are never restored). Game ends after 3 lives are lost.'}
                </p>
              </div>
            </div>
          </div>

          {/* Section 2: Event Horizon Special Ranked Mode */}
          <div className="space-y-3 bg-[#0B172B]/95 border border-[#FACC15]/40 p-4 shadow-[0_0_20px_rgba(250,204,21,0.12)]">
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-3.5 bg-[#FACC15]" />
              <h4 className="font-pixel text-xs sm:text-sm font-bold text-amber-300">
                {th
                  ? 'EVENT HORIZON (โหมดจัดอันดับพิเศษ 15 วินาที)'
                  : zh
                  ? '事件视界 · EVENT HORIZON（15 秒特别排位）'
                  : 'EVENT HORIZON (Special Ranked Mode - 15s)'}
              </h4>
            </div>

            {/* Overview & Rules */}
            <div className="text-xs text-slate-200 space-y-2 leading-relaxed">
              <p>
                {th ? (
                  <>
                    <strong className="text-amber-200 font-semibold">ภาพรวมและกติกา:</strong> โหมดแข่งขันจัดอันดับความเร็วสูง (15 วินาทีต่อข้อ) สุ่มคำถามสดใหม่จาก AI 100% ทุกครั้งที่เริ่มรอบ (ไม่ซ้ำกับโหมด Classic และ Quantum Foam) บังคับสุ่มจากทุกหมวดหมู่ (ไม่สามารถเลือกหมวดเฉพาะได้) และใช้กติกา <span className="text-rose-400 font-bold">3 ชีวิต</span> (ตอบผิด / หมดเวลา / ยอมแพ้ เสีย 1 ชีวิต ครบ 3 ครั้งจบเกมทันที ไม่มีคืนชีวิต) พร้อมจำกัดสิทธิ์เข้าเล่น 1 รอบ ทุกๆ 12 ชั่วโมง (มีเวลานับถอยหลัง Cooldown บนปุ่มเข้าโหมด)
                  </>
                ) : zh ? (
                  <>
                    <strong className="text-amber-200 font-semibold">模式总览与规则:</strong> 高速排位模式（每题限时 15 秒），每局 100% 由 AI 实时生成不与普通题库重复的新题。锁定全领域跨尺度随机抽题，采用 <span className="text-rose-400 font-bold">3 次生命值</span>机制（答错、超时或跳过扣 1 点生命，耗尽立即结束且无法恢复）。每 12 小时可挑战 1 轮（入口按钮实时显示冷却倒计时）。
                  </>
                ) : (
                  <>
                    <strong className="text-amber-200 font-semibold">Overview & Rules:</strong> High-speed ranked mode (15s per question) with 100% fresh AI-generated questions every round (non-overlapping with Classic & Quantum Foam). Forced random categories, 3-lives rule (wrong answer / timeout / surrender costs 1 life, 3 strikes = game over instantly, no life recovery). Cooldown limit of 1 play every 12 hours (countdown timer displayed on mode entry button).
                  </>
                )}
              </p>
            </div>

            {/* Scoring, Speed Bonus & EXP */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs pt-1">
              <div className="bg-[#071122]/90 border border-slate-700/80 p-3 space-y-1.5">
                <div className="font-pixel text-[11px] font-bold text-[#38BDF8]">
                  {th
                    ? '⚡ โบนัสความเร็ว RP (Speed Bonus)'
                    : zh
                    ? '⚡ 极速作答加成与 RP 规则'
                    : '⚡ Speed Multiplier & RP'}
                </div>
                <ul className="text-slate-300 space-y-1 text-[11px] leading-relaxed">
                  <li>
                    •{' '}
                    {th
                      ? 'ภายใน 3 วินาทีแรก: Speed x2.0 (RP & คะแนนสูงสุด)'
                      : zh
                      ? '3 秒内作答: 速度倍率 x2.0（最高 RP 与积分）'
                      : 'Within 3s: Speed x2.0 (Max RP & Score)'}
                  </li>
                  <li>
                    •{' '}
                    {th
                      ? '3.01 - 7.00 วินาที: Speed x1.5'
                      : zh
                      ? '3.01 - 7.00 秒: 速度倍率 x1.5'
                      : '3.01 - 7.00s: Speed x1.5'}
                  </li>
                  <li>
                    •{' '}
                    {th
                      ? '7.01 - 15.00 วินาที: ตัวคูณปกติ x1.0'
                      : zh
                      ? '7.01 - 15.00 秒: 标准倍率 x1.0'
                      : '7.01 - 15.00s: Normal x1.0'}
                  </li>
                  <li>
                    •{' '}
                    {th
                      ? 'ตอบผิด/หมดเวลา/ยอมแพ้: หัก RP ทันที (-40 RP ปกติ / -55 RP ใน SINGULARITY ★) อาจลดเฟส แรงค์ หรือดาวได้'
                      : zh
                      ? '答错/超时/跳过: 立即扣除 RP（常规 -40 RP / SINGULARITY ★ -55 RP），可能触发阶段、段位或星级降级。'
                      : 'Wrong/Timeout/Surrender: Immediate RP penalty (-40 RP normal / -55 RP Singularity ★), can demote phase/rank/star.'}
                  </li>
                </ul>
              </div>

              <div className="bg-[#071122]/90 border border-slate-700/80 p-3 space-y-1.5">
                <div className="font-pixel text-[11px] font-bold text-[#FACC15]">
                  {th
                    ? '✨ โบนัส EXP & ข้อจำกัดรอบ'
                    : zh
                    ? '✨ 经验加成与排位机制'
                    : '✨ EXP Bonus & Restrictions'}
                </div>
                <ul className="text-slate-300 space-y-1 text-[11px] leading-relaxed">
                  <li>
                    •{' '}
                    {th
                      ? 'โบนัส EXP: ได้รับ EXP มากกว่าโหมดปกติ 2.5 เท่า'
                      : zh
                      ? 'EXP 加成: 获得普通模式 2.5 倍的研究员经验值。'
                      : 'EXP Bonus: Earn 2.5x more EXP than normal mode.'}
                  </li>
                  <li>
                    •{' '}
                    {th
                      ? 'คำถามสดใหม่จาก AI: อัลกอริทึมสร้างคำถามใหม่แบบไดนามิก ป้องกันการจำคำตอบ'
                      : zh
                      ? '实时 AI 出题: 动态生成不重复题目，杜绝背题。'
                      : 'Fresh AI Questions: Dynamically synthesized questions, preventing repetition.'}
                  </li>
                  <li>
                    •{' '}
                    {th
                      ? 'ระบบจัดอันดับสากล: บันทึกแต้ม RP และแรงค์ลงลีดเดอร์บอร์ดเรียลไทม์'
                      : zh
                      ? '全球排位同步: RP 与段位实时同步至全球排行榜。'
                      : 'Global Ranking: Syncs RP and rank to global leaderboard in real-time.'}
                  </li>
                </ul>
              </div>
            </div>

            {/* Rank Tiers & Prestige Star System */}
            <div className="space-y-2 pt-2 border-t border-[#FACC15]/20">
              <div className="font-pixel text-[11px] font-bold text-amber-200">
                {th
                  ? '🏆 ตารางแรงค์ 6 ระดับ (3 Phases ต่อแรงค์) และระบบ Prestige Star'
                  : zh
                  ? '🏆 6 大量子段位（每段 3 阶）与无尽星耀系统'
                  : '🏆 6 Rank Tiers (3 Phases Each) & Prestige Star System'}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 text-[11px]">
                <div className="bg-[#071122]/80 border border-sky-400/40 p-2">
                  <div className="font-pixel font-bold text-sky-400">1. QUARK</div>
                  <div className="text-slate-300 text-[10px]">Phase I–III • 100 RP</div>
                </div>
                <div className="bg-[#071122]/80 border border-emerald-400/40 p-2">
                  <div className="font-pixel font-bold text-emerald-400">2. LEPTON</div>
                  <div className="text-slate-300 text-[10px]">Phase I–III • 150 RP</div>
                </div>
                <div className="bg-[#071122]/80 border border-violet-400/40 p-2">
                  <div className="font-pixel font-bold text-violet-400">3. HADRON</div>
                  <div className="text-slate-300 text-[10px]">Phase I–III • 200 RP</div>
                </div>
                <div className="bg-[#071122]/80 border border-pink-400/40 p-2">
                  <div className="font-pixel font-bold text-pink-400">4. BOSON</div>
                  <div className="text-slate-300 text-[10px]">Phase I–III • 250 RP</div>
                </div>
                <div className="bg-[#071122]/80 border border-orange-400/40 p-2">
                  <div className="font-pixel font-bold text-orange-400">5. NEUTRON STAR</div>
                  <div className="text-slate-300 text-[10px]">Phase I–III • 300 RP</div>
                </div>
                <div className="bg-[#071122]/80 border border-amber-400/60 p-2">
                  <div className="font-pixel font-bold text-amber-300">6. SINGULARITY</div>
                  <div className="text-slate-300 text-[10px]">Phase I–III • 400 RP</div>
                </div>
              </div>

              <div className="bg-[#071122]/90 border border-amber-500/30 p-2.5 text-[11px] text-slate-300 leading-relaxed">
                <p>
                  ⭐{' '}
                  <strong className="text-amber-200">
                    {th
                      ? 'ระบบ SINGULARITY ★ (Prestige Star):'
                      : zh
                      ? 'SINGULARITY ★ 无尽星耀机制:'
                      : 'SINGULARITY ★ (Prestige Star System):'}
                  </strong>{' '}
                  {th
                    ? 'เมื่อเก็บ RP เต็ม 400/400 ของ SINGULARITY III จะเลื่อนขั้นเป็น SINGULARITY ★ 1, ★ 2, ★ 3 ... ได้ไม่จำกัด โดยเพดาน RP ของแต่ละดาวจะเพิ่มขึ้นทีละ +150 RP ต่อดาว และมีความเข้มงวดในการคิดคะแนนสูงขึ้น'
                    : zh
                    ? '在 SINGULARITY III 集满 400/400 RP 后，将无限晋升至 SINGULARITY ★ 1, ★ 2, ★ 3 ... 每颗星上限递增 +150 RP，且对作答评分更加严苛。'
                    : 'When RP reaches max 400/400 of SINGULARITY III, advances to SINGULARITY ★ 1, ★ 2, ★ 3 ... indefinitely. Each star increases RP ceiling by +150 RP and has stricter scoring rigor.'}
                </p>
              </div>
            </div>
          </div>

          {/* Section 3: Score Tier Table */}
          <div className="space-y-2.5">
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-3.5 bg-[#FACC15]" />
              <h4 className="font-pixel text-xs sm:text-sm font-bold text-amber-200">
                {th
                  ? 'ตารางคะแนน & อัตราการย่อขนาด (SCORE TIERS)'
                  : zh
                  ? '答案稀有度与尺度坍缩表'
                  : 'SCORE TIERS & SHRINKAGE'}
              </h4>
            </div>

            <div className="divide-y divide-slate-800/90 border border-slate-800 bg-[#0B172B]/80 text-xs">
              {GUIDE_TIERS.map((row) => {
                const meta = TIER_META[row.tier];
                return (
                  <div
                    key={row.tier}
                    className="p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-[#101F38]/50 transition-colors"
                  >
                    <div className="flex items-center gap-2.5 min-w-[200px]">
                      <TierIcon tier={row.tier} className={`w-4 h-4 shrink-0 ${meta.textClass}`} />
                      <div>
                        <div className="flex items-center gap-2">
                          <span className={`font-pixel font-bold ${meta.textClass}`}>
                            {zh ? meta.labelZh : meta.labelEn}
                          </span>
                          <span className="text-[10px] font-mono-num px-1.5 py-0.2 bg-slate-900 border border-slate-700 text-slate-300">
                            {th ? row.tagTh : zh ? row.tagZh : row.tagEn}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-400 mt-0.5">
                          {th ? row.descTh : zh ? row.descZh : row.descEn}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 sm:gap-3 shrink-0 self-end sm:self-center font-mono-num text-xs">
                      <span className="px-2 py-0.5 sm:py-1 bg-[#071122] border border-slate-700/80 text-slate-200">
                        {th ? row.multTh : zh ? row.multZh : row.multEn}
                      </span>
                      <span className="font-bold text-[#FACC15] px-2 py-0.5 sm:py-1 bg-amber-950/40 border border-amber-500/30">
                        +{meta.points} pts
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Section 3: Visual Scale Progress Bar */}
          <div className="space-y-2 pt-1 pb-1">
            <div className="text-[11px] font-semibold text-slate-400 text-center">
              {th
                ? 'หมุดหมายขนาดจากใหญ่สู่เล็ก (1 km ➔ < 0.1 nm)'
                : zh
                ? '宏观至亚原子尺度地标 (1 km ➔ < 0.1 nm)'
                : 'Scale Landmarks (1 km ➔ < 0.1 nm)'}
            </div>
            <div className="relative px-2 sm:px-4 pt-1">
              <div
                aria-hidden="true"
                className="absolute left-6 right-6 top-3 h-0.5 bg-gradient-to-r from-[#38BDF8] via-[#818CF8] to-[#FACC15] opacity-75"
              />
              <div className="relative grid grid-cols-7 gap-1">
                {SCALE_LANDMARKS.map((stop) => (
                  <div key={stop.unit} className="flex flex-col items-center text-center gap-1">
                    <span
                      className="w-3 h-3 rounded-full border-2 border-[#071122] ring-1 ring-white/25 z-10 mt-1.5"
                      style={{ backgroundColor: stop.dotColor }}
                    />
                    <span className="font-mono-num text-[10px] sm:text-xs font-bold text-white leading-tight">
                      {stop.unit}
                    </span>
                    <span className="text-[10px] text-slate-400 leading-none">
                      {th ? stop.labelTh : zh ? stop.labelZh : stop.labelEn}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Footer Button */}
        <div className="pt-3 border-t border-slate-800 shrink-0 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-5 py-2.5 bg-[var(--theme-accent)] hover:bg-[var(--theme-accent-light)] text-slate-950 font-pixel text-xs font-bold transition-colors cursor-pointer shadow-[2px_2px_0_rgba(2,6,23,0.9)]"
          >
            {th ? 'เข้าใจแล้ว เริ่มเล่นเลย' : zh ? '明白了，开始探索！' : 'GOT IT, LET’S PLAY'}
          </button>
        </div>
      </div>
    </div>
  );
};


