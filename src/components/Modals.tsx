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
import { QuantumTrophy } from './QuantumTrophy';
import { ScaleReferenceIcon } from './ScaleReferenceIcon';
import { TierIcon } from './TierBadge';

interface PauseModalProps {
  language: Language;
  onResume: () => void;
  onRestart: () => void;
  onMainMenu: () => void;
}

export const PauseModal: React.FC<PauseModalProps> = ({
  language,
  onResume,
  onRestart,
  onMainMenu,
}) => {
  const th = language === 'th';
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/80 px-4">
      <div className="w-full max-w-sm bg-[#071122] border-2 border-[#38BDF8] p-6 space-y-5 pixel-cta-glow">
        <div className="flex items-center justify-between">
          <h3 className="font-pixel text-xl font-bold text-white">
            {th ? 'หยุดชั่วคราว' : 'PAUSED'}
          </h3>
          <button
            type="button"
            onClick={onResume}
            aria-label="Close"
            className="p-1.5 text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="space-y-2.5">
          <button
            type="button"
            onClick={onResume}
            className="w-full py-3 bg-[#38BDF8] hover:bg-cyan-300 border-2 border-[#38BDF8] text-slate-950 font-pixel font-bold text-xs tracking-wider transition-colors cursor-pointer"
          >
            {th ? 'ดำเนินการต่อ (ESC)' : 'RESUME (ESC)'}
          </button>
          <button
            type="button"
            onClick={onRestart}
            className="w-full py-3 bg-[#0A172D] hover:bg-[#13264A] border-2 border-slate-600 text-slate-100 font-pixel text-xs tracking-wide transition-colors cursor-pointer"
          >
            {th ? 'เริ่มรอบใหม่' : 'NEW RUN'}
          </button>
          <button
            type="button"
            onClick={onMainMenu}
            className="w-full py-3 bg-transparent hover:bg-slate-800/70 border-2 border-slate-700 text-slate-300 font-pixel text-xs tracking-wide transition-colors cursor-pointer"
          >
            {th ? 'กลับหน้าหลัก' : 'MAIN MENU'}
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

interface GameOverModalProps {
  language: Language;
  mode: GameMode;
  category: PromptCategory;
  results: RoundResult[];
  scaleExponent: number;
  totalPoints: number;
  isNewBest: boolean;
  xpSummary?: GameOverXpSummary | null;
  isLoggedIn?: boolean;
  onPlayerLogin?: () => void;
  onOpenResearcherCard?: () => void;
  onOpenLeaderboard?: () => void;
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
  isLoggedIn,
  onPlayerLogin,
  onOpenResearcherCard,
  onOpenLeaderboard,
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

  const th = language === 'th';
  const rank = getQuantumRank(totalPoints, results.length);
  const zone = getQuantumZone(scaleExponent);
  const formatted = formatQuantumScale(scaleExponent);

  const prevLevelState = xpSummary ? getLevelStateFromTotalXp(xpSummary.prevXp) : null;
  const nextLevelState = xpSummary ? getLevelStateFromTotalXp(xpSummary.nextXp) : null;

  useEffect(() => {
    setXpBarAnimated(false);
    const id = window.setTimeout(() => setXpBarAnimated(true), 120);
    return () => window.clearTimeout(id);
  }, [xpSummary?.nextXp]);

  const buildShareText = () => {
    const emojis = results.map((r) => TIER_META[r.tier].emoji).join('');
    const comparisonText = th ? formatted.comparisonTh : formatted.comparisonEn;
    return [
      `SUBATOMIC: UNLIMITED (${mode === 'classic' ? 'Classic 7' : 'Quantum Foam Survival'})`,
      `Size: ${formatted.fullText} (${comparisonText}) · ${totalPoints} pts`,
      `Band: ${th ? zone.nameTh : zone.nameEn}`,
      `Rank: ${rank.titleEn} ${rank.emoji}`,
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
  }, [shareModalOpen, language, mode, category, results, scaleExponent, totalPoints, th]);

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
    setShareFeedback(th ? 'บันทึกรูปภาพ PNG แล้ว!' : 'Saved PNG image!');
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
        setShareFeedback(th ? 'แชร์การ์ดสำเร็จ!' : 'Shared card!');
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
          : 'Image copied! Paste directly into chat.'
      );
      window.setTimeout(() => setShareFeedback(null), 3000);
      return;
    }

    if (!isCoarsePointer) {
      const shareResult = await tryNavigatorShare();
      if (shareResult === 'shared') {
        setShareFeedback(th ? 'แชร์การ์ดสำเร็จ!' : 'Shared card!');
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
          : 'Image clipboard unsupported — copied text summary!'
      );
      window.setTimeout(() => setShareFeedback(null), 3000);
    } catch {
      setShareFeedback(
        th ? 'กรุณากดปุ่มบันทึกรูปภาพ PNG แทน' : 'Please use Download PNG instead.'
      );
      window.setTimeout(() => setShareFeedback(null), 3000);
    }
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/85 px-4 py-4 sm:py-6">
      <div
        className="w-full max-w-2xl bg-[#071122] border-2 p-5 sm:p-7 pixel-cta-glow space-y-4 max-h-[92dvh] flex flex-col"
        style={{ borderColor: rank.id === 'singularity' ? '#FACC15' : '#38BDF8' }}
      >
        {/* Top Rank Trophy Showcase */}
        <div className="shrink-0 flex flex-col items-center text-center pb-4 border-b-2 border-slate-700/70 space-y-2.5">
          <div className="font-pixel text-[11px] text-[#38BDF8] tracking-wide">
            {mode === 'classic'
              ? th
                ? 'สรุปผล CLASSIC SCALE'
                : 'CLASSIC SCALE COMPLETE'
              : th
              ? 'สรุปผล QUANTUM FOAM'
              : 'QUANTUM FOAM COMPLETE'}
            {isNewBest && (
              <span className="text-[#FACC15] font-bold">
                {th ? ' · สถิติใหม่!' : ' · NEW BEST!'}
              </span>
            )}
          </div>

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
              {rank.titleTh}
            </div>
          </div>

          {/* Final Scale + Reference Icon + Points */}
          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs sm:text-sm text-slate-300">
            <span className="font-mono-num text-base sm:text-lg font-bold text-white">
              {formatted.fullText}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ScaleReferenceIcon unit={formatted.unit} className="w-5 h-5 shrink-0" />
              <span className="font-semibold text-[#38BDF8]">
                {th ? formatted.comparisonTh : formatted.comparisonEn}
              </span>
            </span>
            <span className="font-mono-num text-slate-300">
              · {totalPoints} pts · {results.length} {th ? 'ข้อ' : 'prompts'}
            </span>
          </div>

          {/* Praise / Consolation Message */}
          <div className="w-full max-w-lg bg-[#0B172B]/90 border border-slate-700/80 px-4 py-2 text-xs sm:text-sm text-slate-200 leading-relaxed font-sans">
            {th ? rank.messageTh : rank.messageEn}
          </div>

          {/* Quantum XP Progress & Level Up Strip */}
          {xpSummary && prevLevelState && nextLevelState && (
            <div className="w-full max-w-lg bg-[#091529] border border-[#38BDF8]/40 px-3.5 py-2.5 text-left space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2">
                  <span className="font-pixel text-[#FACC15] font-bold">
                    LV. {nextLevelState.level} / {MAX_RESEARCHER_LEVEL}
                  </span>
                  {xpSummary.leveledUp && (
                    <span className="px-1.5 py-0.5 bg-amber-400/20 border border-[#FACC15] font-pixel text-[10px] text-[#FEF08A] animate-pulse">
                      ⚡ LEVEL UP!
                    </span>
                  )}
                </div>
                <span className="font-mono-num font-bold text-[#38BDF8]">
                  +{xpSummary.earnedXp.toLocaleString()} XP
                </span>
              </div>

              <div className="w-full h-2.5 bg-[#050814] border border-slate-700 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#38BDF8] via-[#A855F7] to-[#FACC15] transition-all duration-700 ease-out"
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
                    ? 'MAX LEVEL 333 REACHED'
                    : `${nextLevelState.currentLevelXp.toLocaleString()} / ${nextLevelState.requiredForNext.toLocaleString()} XP`}
                </span>
                {isLoggedIn ? (
                  <button
                    type="button"
                    onClick={onOpenResearcherCard}
                    className="text-emerald-300 hover:text-emerald-200 underline cursor-pointer"
                  >
                    {th ? 'ซิงค์ลงบัตรนักวิจัยแล้ว ✓' : 'Synced to Researcher ID ✓'}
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
                        : 'Sign in with Google to save XP'}
                    </button>
                  )
                )}
              </div>
            </div>
          )}
        </div>

        {/* Prompt-by-Prompt Log */}
        <div className="flex-1 min-h-[110px] overflow-y-auto space-y-2 pr-1">
          {results.map((res, idx) => {
            const meta = TIER_META[res.tier];
            const deepSample =
              res.tier === 'miss' || res.tier === 'plankton'
                ? getDeepestSampleAnswer(res.prompt)
                : null;
            return (
              <div
                key={`${res.prompt.id}-${idx}`}
                className="flex items-center justify-between gap-3 bg-[#0B172B] border border-slate-700/70 px-3.5 py-2.5"
              >
                <div className="min-w-0">
                  <div className="text-xs text-slate-400 truncate">
                    {idx + 1}. {res.prompt.prompt}
                  </div>
                  <div className="text-sm font-semibold text-white truncate">
                    {res.matchedAnswer
                      ? res.matchedAnswer.label
                      : th
                      ? 'Decoherence (พลาดเป้า)'
                      : 'Decoherence'}
                  </div>
                  {deepSample && (
                    <div className="text-[11px] text-slate-400/80 truncate mt-0.5">
                      {th
                        ? `คำตอบระดับลึก: ${deepSample.label}`
                        : `Deep answer: ${deepSample.label}`}
                    </div>
                  )}
                </div>
                <div
                  className={`flex items-center gap-2 shrink-0 text-xs font-pixel ${meta.textClass}`}
                >
                  {res.streakCount && res.streakCount >= 2 && (
                    <span className="text-[10px] text-amber-300 font-mono-num">
                      ⚡x{res.streakCount}
                    </span>
                  )}
                  <TierIcon tier={res.tier} className="w-4 h-4" />
                  <span className="hidden sm:inline">{meta.labelEn}</span>
                  <span className="font-mono-num text-slate-200">
                    {formatOrdersDelta(res.ordersShrunk, language)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2 border-t-2 border-slate-700/70">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopyShare}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 bg-[#0A172D] hover:bg-[#13264A] border-2 border-slate-600 text-xs font-pixel text-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copied ? (
                <Check className="w-4 h-4 text-emerald-400" />
              ) : (
                <Copy className="w-4 h-4 text-[#38BDF8]" />
              )}
              <span>
                {copied
                  ? th
                    ? 'คัดลอกแล้ว!'
                    : 'COPIED!'
                  : th
                  ? 'คัดลอกผล'
                  : 'COPY LOG'}
              </span>
            </button>
            {onOpenLeaderboard && (
              <button
                type="button"
                onClick={onOpenLeaderboard}
                className="inline-flex items-center gap-2 px-3.5 py-2.5 bg-[#0A172D] hover:bg-[#13264A] border-2 border-[#FACC15]/75 hover:border-[#FACC15] text-xs font-pixel text-amber-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Trophy className="w-4 h-4 text-[#FACC15]" />
                <span>{th ? 'อันดับโลก' : 'TOP 50'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onMainMenu}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 bg-transparent hover:bg-slate-800/60 border-2 border-slate-700 text-xs font-pixel text-slate-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Home className="w-4 h-4" />
              <span>{th ? 'หน้าหลัก' : 'MENU'}</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 ml-auto">
            <button
              type="button"
              onClick={() => setShareModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-cyan-500 via-sky-500 to-purple-600 hover:from-cyan-400 hover:via-sky-400 hover:to-purple-500 border-2 border-cyan-300 text-white font-pixel font-bold text-xs tracking-wide shadow-[0_0_18px_rgba(56,189,248,0.4)] transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ImageIcon className="w-4 h-4" />
              <span>{th ? 'สร้างการ์ดอวดเพื่อน' : 'SHARE CARD'}</span>
            </button>

            <button
              type="button"
              onClick={onPlayAgain}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#091326] hover:bg-[#10213F] border-2 border-[#38BDF8] text-white font-pixel font-bold text-xs sm:text-sm tracking-wider transition-colors whitespace-nowrap shrink-0 cursor-pointer pixel-cta-glow"
            >
              <RotateCcw className="w-4 h-4" />
              <span>{th ? 'เล่นรอบใหม่' : 'PLAY AGAIN'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Shareable Quantum Result Card Preview Modal */}
      {shareModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 backdrop-blur-xs px-4 py-4">
          <div className="w-full max-w-lg bg-[#071122] border-2 border-[#38BDF8] p-4 sm:p-5 pixel-cta-glow flex flex-col gap-4 max-h-[94dvh]">
            <div className="flex items-center justify-between gap-3 shrink-0">
              <div>
                <h4 className="font-pixel text-sm sm:text-base font-bold text-white tracking-wide">
                  {th ? 'การ์ดสรุปผลงานควอนตัม' : 'QUANTUM RESULT CARD'}
                </h4>
                <p className="text-xs text-slate-400 font-sans mt-0.5">
                  {th ? 'ภาพความละเอียด HD 1080 × 1350 px' : 'HD 1080 × 1350 px PNG export'}
                </p>
              </div>
              <button
                type="button"
                onClick={handleCloseShareModal}
                aria-label="Close"
                className="p-1.5 text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Card Preview Area */}
            <div className="flex-1 min-h-[240px] flex items-center justify-center bg-[#040814] border border-slate-800 p-2 overflow-hidden">
              {cardLoading ? (
                <div className="flex flex-col items-center gap-3 py-16 text-slate-300">
                  <div className="w-8 h-8 border-2 border-[#38BDF8] border-t-transparent rounded-full animate-spin" />
                  <span className="font-sans text-xs text-slate-400">
                    {th ? 'กำลังเรนเดอร์การ์ดความละเอียดสูง...' : 'Rendering HD card...'}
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
                    {th ? 'ลองใหม่' : 'RETRY'}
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
                <span>{th ? 'บันทึกรูปภาพ (Download PNG)' : 'Download PNG'}</span>
              </button>

              <button
                type="button"
                disabled={!renderedCard || cardLoading}
                onClick={handleShareOrCopyImage}
                className="inline-flex items-center justify-center gap-2 px-4 py-3 bg-[#0A172D] hover:bg-[#13264A] disabled:opacity-50 border-2 border-[#38BDF8] text-slate-100 font-sans font-bold text-xs sm:text-sm transition-colors whitespace-nowrap cursor-pointer"
              >
                <Share2 className="w-4 h-4 text-[#38BDF8] shrink-0" />
                <span>{th ? 'แชร์ / คัดลอกรูปภาพ' : 'Share / Copy Image'}</span>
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

const GUIDE_TIER_ROWS: Array<{
  tier: RarityTier;
  tagTh: string;
  tagEn: string;
  multTh: string;
  multEn: string;
}> = [
  {
    tier: 'krillion',
    tagTh: 'หายากที่สุด',
    tagEn: 'Rarest',
    multTh: 'เล็กลง 100×',
    multEn: '100× smaller',
  },
  {
    tier: 'deep_cut',
    tagTh: 'ลึกมาก',
    tagEn: 'Ultra Deep',
    multTh: 'เล็กลง 50×',
    multEn: '50× smaller',
  },
  {
    tier: 'rare',
    tagTh: 'เฉพาะทาง',
    tagEn: 'Uncommon',
    multTh: 'เล็กลง 16×',
    multEn: '16× smaller',
  },
  {
    tier: 'schooler',
    tagTh: 'ปานกลาง',
    tagEn: 'Moderate',
    multTh: 'เล็กลง 4×',
    multEn: '4× smaller',
  },
  {
    tier: 'too_clever',
    tagTh: 'กับดักคำตอบฮิต',
    tagEn: 'Clever Trap',
    multTh: 'เล็กลง 2×',
    multEn: '2× smaller',
  },
  {
    tier: 'plankton',
    tagTh: 'คำตอบทั่วไป',
    tagEn: 'Obvious',
    multTh: 'เล็กลง 1.6×',
    multEn: '1.6× smaller',
  },
];

const SCALE_STOPS: Array<{
  unit: string;
  labelTh: string;
  labelEn: string;
  dotColor: string;
}> = [
  { unit: '1 km', labelTh: 'เมือง', labelEn: 'City', dotColor: '#38BDF8' },
  { unit: '1 m', labelTh: 'คน', labelEn: 'Human', dotColor: '#2DD4BF' },
  { unit: '1 cm', labelTh: 'เล็บ', labelEn: 'Nail', dotColor: '#34D399' },
  { unit: '1 mm', labelTh: 'เหรียญ', labelEn: 'Coin', dotColor: '#818CF8' },
  { unit: '1 µm', labelTh: 'เซลล์', labelEn: 'Cell', dotColor: '#A78BFA' },
  { unit: '1 nm', labelTh: 'อะตอม', labelEn: 'Atom', dotColor: '#F472B6' },
];

export const LogbookModal: React.FC<LogbookModalProps> = ({
  language,
  stats,
  onResetSeen,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'guide' | 'logbook'>('guide');
  const th = language === 'th';

  const bestClassicFmt = formatQuantumScale(stats.bestClassicExponent);
  const bestEndlessFmt = formatQuantumScale(stats.bestEndlessExponent);

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/85 backdrop-blur-xs px-4 py-6">
      <div className="w-full max-w-2xl bg-[#071122]/96 border border-[#38BDF8]/50 shadow-[0_0_28px_rgba(56,189,248,0.18)] p-6 sm:p-7 space-y-5 font-sans">
        {/* Top Header + Minimal Tab Switcher */}
        <div className="space-y-3.5">
          <div className="flex items-center justify-between">
            <h3 className="font-pixel text-lg sm:text-xl font-bold text-white tracking-wide">
              {th ? 'คู่มือ & บันทึก' : 'GUIDE & LOGBOOK'}
            </h3>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="p-1.5 text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="inline-flex p-1 bg-[#0B172B] border border-slate-700/70 gap-1">
            <button
              type="button"
              onClick={() => setActiveTab('guide')}
              className={`px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === 'guide'
                  ? 'bg-[#38BDF8]/18 text-[#38BDF8] border border-[#38BDF8]/50'
                  : 'text-slate-400 hover:text-slate-200 border border-transparent'
              }`}
            >
              {th ? 'วิธีเล่น & ระดับคะแนน' : 'Guide & Tiers'}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('logbook')}
              className={`px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === 'logbook'
                  ? 'bg-[#38BDF8]/18 text-[#38BDF8] border border-[#38BDF8]/50'
                  : 'text-slate-400 hover:text-slate-200 border border-transparent'
              }`}
            >
              {th ? 'สถิติ & ประวัติ' : 'Stats & History'}
            </button>
          </div>
        </div>

        {activeTab === 'guide' ? (
          <div className="space-y-5">
            {/* 1-Line Core Rule */}
            <p className="text-sm text-slate-200 leading-relaxed bg-[#0B172B]/80 border border-[#38BDF8]/30 px-3.5 py-2">
              {th
                ? 'ตอบคำตอบที่คนนึกไม่ถึง เพื่อย่อตัวจาก 1 km สู่ระดับอะตอม (< 0.1 nm)'
                : 'Pick rarer answers to shrink from 1 km down to atomic scale (< 0.1 nm)'}
            </p>

            {/* 6-Row Single-Column Tier List */}
            <div className="divide-y divide-slate-800/80 border border-slate-800 bg-[#0B172B]/70">
              {GUIDE_TIER_ROWS.map((row) => {
                const meta = TIER_META[row.tier];
                return (
                  <div
                    key={row.tier}
                    className="grid grid-cols-[minmax(175px,1.75fr)_minmax(85px,1fr)_auto] sm:grid-cols-[minmax(205px,1.8fr)_minmax(115px,1fr)_auto] items-center gap-2 sm:gap-4 px-3.5 py-2.5 text-xs sm:text-sm"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <TierIcon tier={row.tier} className={`w-4 h-4 shrink-0 ${meta.textClass}`} />
                      <span className={`font-semibold tracking-normal whitespace-nowrap ${meta.textClass}`}>
                        {meta.labelEn.toUpperCase()}
                      </span>
                    </div>
                    <span className="text-slate-300 font-medium truncate">
                      {th ? row.tagTh : row.tagEn}
                    </span>
                    <span className="font-mono-num text-xs text-slate-200 whitespace-nowrap text-right">
                      +{meta.points} pts{' '}
                      <span className="text-slate-400">({th ? row.multTh : row.multEn})</span>
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Visual Scale Progress Bar (6 landmarks) */}
            <div className="pt-1">
              <div className="relative px-2 sm:px-4">
                <div
                  aria-hidden="true"
                  className="absolute left-5 right-5 top-2.5 h-0.5 bg-gradient-to-r from-[#38BDF8] via-[#818CF8] to-[#F472B6] opacity-75"
                />
                <div className="relative grid grid-cols-6 gap-1">
                  {SCALE_STOPS.map((stop) => (
                    <div key={stop.unit} className="flex flex-col items-center text-center gap-1">
                      <span
                        className="w-3 h-3 rounded-full border-2 border-[#071122] ring-1 ring-white/25 z-10 mt-1"
                        style={{ backgroundColor: stop.dotColor }}
                      />
                      <span className="font-mono-num text-[11px] sm:text-xs font-bold text-white leading-tight">
                        {stop.unit}
                      </span>
                      <span className="text-[11px] text-slate-400 leading-none">
                        {th ? stop.labelTh : stop.labelEn}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4 max-h-[58dvh] overflow-y-auto pr-1">
            {/* Minimal Summary Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <div className="bg-[#0B172B]/80 border border-slate-800 px-3 py-2.5">
                <div className="text-[11px] text-slate-400">
                  {th ? 'จำนวนรอบ' : 'Total Runs'}
                </div>
                <div className="font-mono-num text-base font-bold text-white mt-0.5">
                  {stats.totalRuns}
                </div>
              </div>
              <div className="bg-[#0B172B]/80 border border-slate-800 px-3 py-2.5">
                <div className="text-[11px] text-slate-400">
                  {th ? 'สถิติ Classic' : 'Best Classic'}
                </div>
                <div className="font-mono-num text-base font-bold text-[#38BDF8] mt-0.5">
                  {bestClassicFmt.shortText}
                </div>
              </div>
              <div className="bg-[#0B172B]/80 border border-slate-800 px-3 py-2.5">
                <div className="text-[11px] text-slate-400">
                  {th ? 'สถิติ Foam' : 'Best Foam'}
                </div>
                <div className="font-mono-num text-base font-bold text-[#F472B6] mt-0.5">
                  {bestEndlessFmt.shortText}
                </div>
              </div>
              <div className="bg-[#0B172B]/80 border border-slate-800 px-3 py-2.5">
                <div className="text-[11px] text-slate-400">
                  {th ? 'ระดับพลังค์' : 'Planck Hits'}
                </div>
                <div className="font-mono-num text-base font-bold text-amber-300 mt-0.5">
                  {stats.totalPlanckHits}
                </div>
              </div>
            </div>

            {/* Archive Progress + Reset */}
            <div className="flex items-center justify-between bg-[#0B172B]/80 border border-slate-800 px-4 py-3">
              <div>
                <div className="text-xs font-semibold text-white">
                  {th ? 'คลังโจทย์ที่เล่นไปแล้ว' : 'Explored Prompts'}
                </div>
                <div className="text-xs text-slate-400 font-mono-num mt-0.5">
                  {stats.seenPromptIds.length} / {ALL_PROMPTS.length}{' '}
                  {th ? 'ข้อ' : 'prompts'}
                </div>
              </div>
              {stats.seenPromptIds.length > 0 && (
                <button
                  type="button"
                  onClick={onResetSeen}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-800/90 hover:bg-slate-700 border border-slate-600 text-xs font-medium text-slate-200 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{th ? 'รีเซ็ตคำถาม' : 'Reset Seen'}</span>
                </button>
              )}
            </div>

            {/* Recent Runs */}
            <div className="space-y-2">
              <div className="text-xs font-semibold text-slate-300">
                {th ? 'ประวัติรอบล่าสุด' : 'Recent Runs'}
              </div>
              {stats.recentRuns.length === 0 ? (
                <div className="text-xs text-slate-400 py-5 text-center border border-slate-800/90 bg-[#0B172B]/40">
                  {th
                    ? 'ยังไม่มีประวัติการเล่น ลองเริ่มรอบแรกเลย!'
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
                        className="flex items-center justify-between bg-[#0B172B]/80 border border-slate-800 px-3.5 py-2 text-xs"
                      >
                        <div className="flex items-center gap-2.5">
                          <span className={`font-semibold ${meta.textClass}`}>{meta.labelEn}</span>
                          <span className="text-slate-400 font-mono-num">
                            {rec.mode === 'classic' ? 'Classic' : 'Foam'} · {rec.promptsCount}{' '}
                            {th ? 'ข้อ' : 'prompts'}
                          </span>
                        </div>
                        <span className="font-mono-num font-bold text-[#38BDF8]">
                          {fmt.shortText}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
