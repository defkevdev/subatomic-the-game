import React, { useEffect, useState } from 'react';
import { Volume2, VolumeX, BookOpen, Atom, Infinity as InfinityIcon, Timer, ShieldCheck, LogIn, Trophy, Sparkles, Lock, Zap, Terminal, ShoppingBag } from 'lucide-react';
import { LATEST_PATCH_VERSION } from '../data/patchNotes';
import { ALL_PROMPTS, CATEGORIES } from '../data/prompts';
import { GameMode, Language, PromptCategory, QuantumStats, ResearcherProfile, ThemeSkinId, TimerSetting } from '../types/game';
import {
  formatCooldownHMS,
  getEventHorizonCooldownRemainingMs,
  getEventHorizonRankSnapshot,
} from '../utils/eventHorizonRank';
import { getLevelStateFromTotalXp, MAX_RESEARCHER_LEVEL } from '../utils/researcherProfile';
import { formatQuantumScale } from '../utils/quantumScale';
import { EventHorizonBadge } from './EventHorizonBadge';
import { PixelFrame } from './PixelFrame';
import { QuantaCoinHeaderControl } from './QuantaCoinBadge';
import { ThemeSkinSelector } from './ThemeSkinSelector';

interface TitleScreenProps {
  language: Language;
  muted: boolean;
  mode: GameMode;
  category: PromptCategory;
  timerSetting: TimerSetting;
  themeSkin: ThemeSkinId;
  stats: QuantumStats;
  researcherProfile: ResearcherProfile | null;
  authBusy: boolean;
  quantaClaimBusy: boolean;
  ehRankStep: number;
  ehRp: number;
  ehLastPlayedAtMs: number;
  hasUnreadPatchNotes: boolean;
  onToggleLanguage: () => void;
  onToggleMute: () => void;
  onChangeMode: (m: GameMode) => void;
  onChangeCategory: (c: PromptCategory) => void;
  onChangeTimer: (t: TimerSetting) => void;
  onChangeThemeSkin: (skin: ThemeSkinId) => void;
  onStartRun: () => void;
  onStartEventHorizon: () => void;
  onOpenGuide: () => void;
  onOpenPatchNotes: () => void;
  onOpenLeaderboard: () => void;
  onOpenShop: () => void;
  onOpenAdmin: () => void;
  onPlayerLogin: () => void;
  onOpenQuantaLoginModal: () => void;
  onClaimWelcomeQuanta: () => void;
  onOpenResearcherCard: () => void;
  onOpenTerms: () => void;
  onOpenPrivacy: () => void;
  onOpenReportIssue: () => void;
  isStarting?: boolean;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  language,
  muted,
  mode,
  category,
  timerSetting,
  themeSkin,
  stats,
  researcherProfile,
  authBusy,
  quantaClaimBusy,
  ehRankStep,
  ehRp,
  ehLastPlayedAtMs,
  hasUnreadPatchNotes,
  onToggleLanguage,
  onToggleMute,
  onChangeMode,
  onChangeCategory,
  onChangeTimer,
  onChangeThemeSkin,
  onStartRun,
  onStartEventHorizon,
  onOpenGuide,
  onOpenPatchNotes,
  onOpenLeaderboard,
  onOpenShop,
  onOpenAdmin,
  onPlayerLogin,
  onOpenQuantaLoginModal,
  onClaimWelcomeQuanta,
  onOpenResearcherCard,
  onOpenTerms,
  onOpenPrivacy,
  onOpenReportIssue,
  isStarting = false,
}) => {
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    setNowMs(Date.now());
    const remaining = getEventHorizonCooldownRemainingMs(ehLastPlayedAtMs, Date.now());
    if (remaining <= 0) return;
    const id = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(id);
  }, [ehLastPlayedAtMs]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isStarting) return;
      if (e.key === 'Enter' || e.key === ' ') {
        if (document.querySelector('[role="dialog"], .fixed.inset-0.z-40')) return;
        const tag = (e.target as HTMLElement)?.tagName;
        if (tag === 'BUTTON' || tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
        e.preventDefault();
        onStartRun();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onStartRun, isStarting]);

  const th = language === 'th';
  const zh = language === 'zh';
  const effectiveSeenIds = researcherProfile
    ? researcherProfile.seenPromptIds
    : stats.seenPromptIds;
  const seenIdSet = new Set(effectiveSeenIds);
  const activeCategoryIds = new Set(ALL_PROMPTS.map((p) => p.category));
  const totalCategoryCount = CATEGORIES.filter(
    (c) => c.id !== 'all' && activeCategoryIds.has(c.id)
  ).length;
  const totalPromptCount = ALL_PROMPTS.length;
  const totalSeenCount = ALL_PROMPTS.filter((p) => seenIdSet.has(p.id)).length;
  const categoryPrompts =
    category === 'all'
      ? ALL_PROMPTS
      : ALL_PROMPTS.filter((p) => p.category === category);
  const categoryCount = categoryPrompts.length;
  const categorySeenCount = categoryPrompts.filter((p) => seenIdSet.has(p.id)).length;
  const isCategoryComplete = categorySeenCount >= categoryCount && categoryCount > 0;

  const bestClassic = formatQuantumScale(stats.bestClassicExponent);
  const bestEndless = formatQuantumScale(stats.bestEndlessExponent);
  const researcherLevel = researcherProfile
    ? getLevelStateFromTotalXp(researcherProfile.xp)
    : null;

  const ehCooldownMs = getEventHorizonCooldownRemainingMs(ehLastPlayedAtMs, nowMs);
  const isEhOnCooldown = ehCooldownMs > 0;
  const ehSnap = getEventHorizonRankSnapshot(ehRankStep, ehRp);

  return (
    <div className="relative z-10 min-h-dvh w-full overflow-x-hidden flex flex-col justify-between bg-transparent text-slate-100">
      {/* Top Perimeter Utility Controls */}
      <header className="relative z-20 flex flex-col items-stretch gap-2 px-3 pt-3 md:flex-row md:items-start md:justify-between md:gap-3 md:px-8 md:pt-4 w-full max-w-full min-w-0">
        <div className="flex flex-wrap items-center gap-1.5 md:gap-2 min-w-0">
          {researcherProfile && researcherLevel ? (
            <button
              type="button"
              onClick={onOpenResearcherCard}
              className="inline-flex items-center gap-2.5 pl-1.5 pr-2.5 py-1.5 md:gap-3 md:pl-2 md:pr-3 md:py-1.5 bg-[var(--theme-bg-header)]/95 hover:bg-[var(--theme-bg-hover)] border-2 border-[var(--theme-accent)] text-left transition-colors whitespace-nowrap shrink-0 max-w-full cursor-pointer shadow-[2px_2px_0_rgba(2,6,23,0.9)]"
            >
              <PixelFrame
                frameId={researcherProfile.selectedFrame}
                avatarId={researcherProfile.selectedAvatar}
                sizeClass="w-7 h-7 md:w-8 md:h-8"
              />
              <div className="min-w-0 leading-tight">
                <div className="font-sans text-[11px] md:text-xs font-bold text-white max-w-[96px] md:max-w-[130px] truncate">
                  {researcherProfile.displayName}
                </div>
                <div className="font-pixel text-[9px] md:text-[10px] text-[#FACC15]">
                  LV. {researcherLevel.level}/{MAX_RESEARCHER_LEVEL}
                </div>
              </div>
            </button>
          ) : (
            <button
              type="button"
              disabled={authBusy}
              onClick={onPlayerLogin}
              className="inline-flex items-center gap-1.5 px-2 py-1.5 md:gap-2 md:px-3 md:py-2 bg-[var(--theme-bg-header)]/95 hover:bg-[var(--theme-bg-hover)] disabled:opacity-60 border-2 border-[var(--theme-accent-secondary)]/75 hover:border-[var(--theme-accent)] text-[10px] md:text-xs font-pixel text-slate-100 transition-colors whitespace-nowrap shrink-0 max-w-full cursor-pointer shadow-[2px_2px_0_rgba(2,6,23,0.85)]"
            >
              <LogIn className="w-3.5 h-3.5 md:w-4 md:h-4 text-[var(--theme-accent-secondary-light)] shrink-0" />
              <span>
                {authBusy
                  ? th
                    ? 'กำลังเข้าสู่ระบบ...'
                    : zh
                    ? '正在登录...'
                    : 'SIGNING IN...'
                  : th
                  ? 'เข้าสู่ระบบนักวิจัย'
                  : zh
                  ? '研究员登录'
                  : 'PLAYER LOGIN'}
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenGuide}
            className="inline-flex items-center gap-1.5 px-2 py-1.5 md:gap-2 md:px-3 md:py-2 bg-[var(--theme-bg-header)]/90 hover:bg-[var(--theme-bg-hover)] border-2 border-[var(--theme-accent)]/55 text-[10px] md:text-xs font-pixel text-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-[2px_2px_0_rgba(2,6,23,0.85)]"
          >
            <BookOpen className="w-3.5 h-3.5 md:w-4 md:h-4 text-[var(--theme-accent)] shrink-0" />
            <span>{th ? 'คู่มือ' : zh ? '观测指南' : 'GAME GUIDE'}</span>
          </button>

          <button
            type="button"
            onClick={onOpenAdmin}
            className="inline-flex items-center gap-1 px-2 py-1.5 md:gap-1.5 md:px-3 md:py-2 bg-[var(--theme-bg-header)]/90 hover:bg-[var(--theme-bg-hover)] border-2 border-slate-600/80 hover:border-[var(--theme-accent)]/60 text-[10px] md:text-xs font-pixel text-slate-300 hover:text-[var(--theme-accent-text)] transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-[2px_2px_0_rgba(2,6,23,0.85)]"
          >
            <ShieldCheck className="w-3.5 h-3.5 md:w-4 md:h-4 text-[var(--theme-accent)] shrink-0" />
            <span>{th ? 'แอดมิน' : zh ? '控制台' : 'ADMIN'}</span>
          </button>

          <button
            type="button"
            onClick={onOpenPatchNotes}
            className={`inline-flex items-center gap-1.5 px-2 py-1.5 md:gap-2 md:px-3 md:py-2 border-2 text-[10px] md:text-xs font-pixel transition-colors whitespace-nowrap shrink-0 max-w-full cursor-pointer ${
              hasUnreadPatchNotes
                ? 'bg-[var(--theme-bg-header)]/95 hover:bg-[var(--theme-bg-hover)] border-[#FACC15]/85 hover:border-[#FACC15] text-amber-100 shadow-[0_0_14px_rgba(250,204,21,0.22),2px_2px_0_rgba(2,6,23,0.85)]'
                : 'bg-[var(--theme-bg-header)]/90 hover:bg-[var(--theme-bg-hover)] border-[var(--theme-accent)]/55 hover:border-[var(--theme-accent)] text-slate-100 shadow-[2px_2px_0_rgba(2,6,23,0.85)]'
            }`}
          >
            <Terminal
              className={`w-3.5 h-3.5 md:w-4 md:h-4 shrink-0 ${
                hasUnreadPatchNotes ? 'text-[#FACC15]' : 'text-[var(--theme-accent)]'
              }`}
            />
            <span>
              {th
                ? `บันทึกอัปเดต ${LATEST_PATCH_VERSION}`
                : zh
                ? `更新日志 ${LATEST_PATCH_VERSION}`
                : `PATCH NOTES ${LATEST_PATCH_VERSION}`}
            </span>
            {hasUnreadPatchNotes && (
              <span className="inline-flex items-center gap-1 px-1 py-0.5 md:px-1.5 bg-[#FACC15] text-slate-950 font-pixel text-[8px] md:text-[9px] font-bold leading-none tracking-wider shadow-[0_0_8px_rgba(250,204,21,0.65)]">
                <span className="w-1.5 h-1.5 bg-slate-950 animate-pulse shrink-0" aria-hidden="true" />
                <span>NEW</span>
              </span>
            )}
          </button>
        </div>

        {/* Stacked Right Square Pixel Utility Icons (row on mobile < 768px, stacked right on >= 768px) */}
        <div className="flex flex-row flex-wrap items-center justify-end gap-1.5 w-full md:w-auto md:flex-col md:items-end md:justify-start md:gap-1.5 shrink-0">
          <div className="flex flex-wrap items-center justify-end gap-1.5 mr-auto md:mr-0">
            <QuantaCoinHeaderControl
              language={language}
              balance={researcherProfile?.quantaCoins ?? 0}
              isLoggedIn={Boolean(researcherProfile)}
              hasClaimedWelcome={Boolean(researcherProfile?.quantaWelcomeClaimed)}
              claimBusy={quantaClaimBusy}
              authBusy={authBusy}
              onOpenLoginModal={onOpenQuantaLoginModal}
              onClaimWelcomeQuanta={onClaimWelcomeQuanta}
            />
            <button
              type="button"
              onClick={onOpenShop}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 md:gap-2 md:px-3 md:py-2 bg-[var(--theme-bg-header)]/95 hover:bg-[var(--theme-bg-hover)] border-2 border-[#FACC15]/80 hover:border-[#FEF08A] text-[10px] md:text-xs font-pixel text-[#FEF08A] transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-[0_0_12px_rgba(250,204,21,0.18),2px_2px_0_rgba(2,6,23,0.85)]"
            >
              <ShoppingBag className="w-3.5 h-3.5 md:w-4 md:h-4 text-[#FACC15] shrink-0" />
              <span>{th ? 'ร้านค้า' : zh ? '商店' : 'SHOP'}</span>
            </button>
            <button
              type="button"
              onClick={onOpenLeaderboard}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 md:gap-2 md:px-3 md:py-2 bg-[var(--theme-bg-header)]/95 hover:bg-[var(--theme-bg-hover)] border-2 border-[#FACC15]/75 hover:border-[#FACC15] text-[10px] md:text-xs font-pixel text-amber-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-[2px_2px_0_rgba(2,6,23,0.85)]"
            >
              <Trophy className="w-3.5 h-3.5 md:w-4 md:h-4 text-[#FACC15] shrink-0" />
              <span>{th ? 'อันดับโลก (Top 50)' : zh ? '全球排行榜 (前50)' : 'TOP 50 RANK'}</span>
            </button>
          </div>
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? (zh ? '开启音效' : 'Unmute audio') : zh ? '静音' : 'Mute audio'}
            title={muted ? (zh ? '开启音效' : 'Unmute') : zh ? '静音' : 'Mute'}
            className="w-8 h-8 md:w-9 md:h-9 flex items-center justify-center bg-[var(--theme-bg-header)]/90 hover:bg-[var(--theme-bg-hover)] border-2 border-[var(--theme-accent)]/55 text-slate-100 transition-colors shrink-0 cursor-pointer shadow-[2px_2px_0_rgba(2,6,23,0.85)]"
          >
            {muted ? (
              <VolumeX className="w-3.5 h-3.5 md:w-4 md:h-4 text-slate-400" />
            ) : (
              <Volume2 className="w-3.5 h-3.5 md:w-4 md:h-4 text-[var(--theme-accent)]" />
            )}
          </button>
          <button
            type="button"
            onClick={onToggleLanguage}
            title="TH → EN → 中文"
            aria-label="Switch language (TH / EN / 中文)"
            className="min-w-8 h-8 md:min-w-9 md:h-9 px-2 flex items-center justify-center bg-[var(--theme-bg-header)]/90 hover:bg-[var(--theme-bg-hover)] border-2 border-[var(--theme-accent)]/55 text-[10px] font-pixel text-[var(--theme-accent-text)] transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-[2px_2px_0_rgba(2,6,23,0.85)]"
          >
            {th ? 'TH' : zh ? '中文' : 'EN'}
          </button>
        </div>
      </header>

      {/* Main Centered Pixel Title Lockup + Interactive Command Deck */}
      <main className="relative z-20 flex-1 flex flex-col items-center justify-between px-3 pt-4 pb-4 md:px-8 md:pb-6">
        {/* Collider Zone Title Lockup */}
        <div className="text-center space-y-2.5 mt-4 sm:mt-8">
          <h1 className="font-pixel pixel-title-shadow text-3xl sm:text-5xl md:text-6xl font-bold tracking-widest text-white leading-none">
            SUBATOMIC
          </h1>
          <div className="font-pixel text-xs sm:text-sm tracking-[0.28em] text-[var(--theme-accent)] font-bold">
            {th
              ? 'QUANTUM SCALE · เล่นไม่จำกัด'
              : zh
              ? '量子尺度 · 无限探索'
              : 'QUANTUM SCALE · UNLIMITED'}
          </div>
          <p className="font-mono-num text-xs text-slate-300/90 max-w-xl mx-auto">
            {th
              ? `${totalPromptCount} โจทย์ · ยิ่งตอบหายาก ยิ่งย่อเล็กลงจากระดับ Kilometer (km) สู่ Nanometer (nm)`
              : zh
              ? `收录 ${totalPromptCount} 道题目 · 答案越冷门罕见，坍缩尺度便从千米 (km) 锐减至纳米 (nm)`
              : `${totalPromptCount} prompts · rarer answers shrink from Kilometer (km) down to Nanometer (nm)`}
          </p>
        </div>

        {/* Lower Subatomic Command Deck (below Quantum Horizon) */}
        <div className="w-full max-w-2xl mt-16 sm:mt-20 space-y-3.5">
          {/* Special Ranked Luxury Mode Card: EVENT HORIZON */}
          <button
            type="button"
            disabled={isEhOnCooldown || isStarting}
            onClick={onStartEventHorizon}
            className={`w-full text-left eh-luxury-card p-4 sm:p-5 transition-transform ${
              isEhOnCooldown || isStarting
                ? 'opacity-85 cursor-not-allowed'
                : 'hover:-translate-y-0.5 active:translate-y-0 cursor-pointer'
            }`}
          >
            <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="min-w-0 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2 text-[10px] font-pixel tracking-wider text-[#FACC15]">
                  <Sparkles className="w-3.5 h-3.5 text-[#FACC15] shrink-0" />
                  <span>{zh ? '特别排位 · 15秒 · 实时 AI' : 'SPECIAL RANKED · 15s · LIVE AI'}</span>
                  <span className="text-purple-300">· 2.5× EXP</span>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="font-pixel text-lg sm:text-xl font-bold tracking-wider bg-gradient-to-r from-[#FEF08A] via-[#FACC15] to-[#E879F9] bg-clip-text text-transparent">
                    {zh ? '事件视界 · EVENT HORIZON' : 'EVENT HORIZON'}
                  </span>
                  <span className="font-pixel text-[10px] px-1.5 py-0.5 border border-purple-400/60 bg-purple-950/70 text-purple-200 whitespace-nowrap">
                    {th
                      ? '20 ข้อสดไม่ซ้ำ · 3 ชีวิต'
                      : zh
                      ? '20 道不重复实时题 · 3 次容错'
                      : '20 LIVE PROMPTS · 3 LIVES'}
                  </span>
                </div>

                <div className="font-mono-num text-[11px] text-slate-300/90">
                  {th
                    ? 'ล็อกทุกหมวดหมู่ · สุ่มทุกสเกลอัตโนมัติ · จับเวลา 15 วินาที (หยุดเวลาขณะ AI ตรวจ)'
                    : zh
                    ? '全领域锁定 · 自动跨尺度随机抽题 · 15 秒倒计时（AI 判定期间冻结计时）'
                    : 'All categories & scales · Fixed 15s clock (time-freeze during AI judging)'}
                </div>
              </div>

              <div className="shrink-0 flex flex-wrap md:flex-nowrap sm:flex-col items-center sm:items-end justify-between gap-2 pt-2 sm:pt-0 border-t sm:border-t-0 border-amber-500/25">
                <div className="flex flex-col items-start sm:items-end gap-1">
                  <EventHorizonBadge rankStep={ehRankStep} rp={ehRp} size="sm" />
                  <div className="flex items-center gap-2 w-32">
                    <div className="flex-1 h-1.5 bg-slate-950 border border-amber-500/40 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-[#FACC15] via-[#C084FC] to-[#FB7185]"
                        style={{ width: `${Math.max(4, ehSnap.progressPct)}%` }}
                      />
                    </div>
                    <span className="font-mono-num text-[10px] text-amber-200 whitespace-nowrap">
                      {ehSnap.rp}/{ehSnap.maxRp} RP
                    </span>
                  </div>
                </div>

                {isEhOnCooldown ? (
                  <div className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-rose-950/85 border border-rose-400/70 font-mono-num text-xs font-bold text-rose-200 whitespace-nowrap shrink-0">
                    <Lock className="w-3.5 h-3.5 text-rose-400" />
                    <span>{formatCooldownHMS(ehCooldownMs)}</span>
                  </div>
                ) : (
                  <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-400 text-slate-950 font-pixel text-[11px] font-bold tracking-wider whitespace-nowrap shrink-0 shadow-[0_0_16px_rgba(250,204,21,0.45)]">
                    <Zap className="w-3.5 h-3.5" />
                    <span>{th ? 'เข้าสู่แรงก์ 15s' : zh ? '进入排位 15s' : 'ENTER RANKED'}</span>
                  </div>
                )}
              </div>
            </div>
          </button>

          {/* Primary Pixel CTA */}
          <button
            type="button"
            disabled={isStarting}
            onClick={onStartRun}
            className="w-full py-4 px-6 bg-[var(--theme-bg-panel)]/95 hover:bg-[var(--theme-bg-hover)] active:translate-y-0.5 border-2 border-[var(--theme-accent)] text-white font-pixel text-base sm:text-lg tracking-[0.18em] transition-all cursor-pointer disabled:cursor-wait pixel-cta-glow"
          >
            {th
              ? '▼ เริ่มย่อส่วนทะลุมิติ ▼'
              : zh
              ? '▼ 开始量子坍缩 ▼'
              : '▼ START SHRINKING ▼'}
          </button>

          {/* Compact Pixel Setup Panel */}
          <div className="bg-[var(--theme-bg-card)]/92 border-2 border-[var(--theme-accent)]/55 p-4 sm:p-5 space-y-4 pixel-panel">
            {/* Mode Selector */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => onChangeMode('classic')}
                className={`flex items-center gap-3 px-3.5 py-2.5 border-2 text-left transition-colors cursor-pointer ${
                  mode === 'classic'
                    ? 'bg-[rgba(var(--theme-glow-rgb),0.15)] border-[var(--theme-accent)] text-white'
                    : 'bg-[var(--theme-bg-elevated)]/90 border-slate-700 text-slate-300 hover:border-slate-500'
                }`}
              >
                <Atom
                  className={`w-5 h-5 shrink-0 ${
                    mode === 'classic' ? 'text-[var(--theme-accent)]' : 'text-slate-400'
                  }`}
                />
                <div className="min-w-0">
                  <div className="font-pixel text-xs font-bold tracking-wide truncate">
                    {th ? 'CLASSIC (7 ข้อ)' : zh ? '经典模式 (7 题)' : 'CLASSIC SCALE (7)'}
                  </div>
                  <div className="font-mono-num text-[11px] text-slate-400">
                    {th
                      ? '1 km → 0.1 nm (ระดับอะตอม)'
                      : zh
                      ? '1 km → 0.1 nm (深入原子级)'
                      : '1 km down to 0.1 nm'}
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => onChangeMode('endless')}
                className={`flex items-center gap-3 px-3.5 py-2.5 border-2 text-left transition-colors cursor-pointer ${
                  mode === 'endless'
                    ? 'bg-pink-500/15 border-[#F472B6] text-white'
                    : 'bg-[var(--theme-bg-elevated)]/90 border-slate-700 text-slate-300 hover:border-slate-500'
                }`}
              >
                <InfinityIcon
                  className={`w-5 h-5 shrink-0 ${
                    mode === 'endless' ? 'text-[#F472B6]' : 'text-slate-400'
                  }`}
                />
                <div className="min-w-0">
                  <div className="font-pixel text-xs font-bold tracking-wide truncate">
                    {zh ? '量子泡沫 (∞)' : 'QUANTUM FOAM (∞)'}
                  </div>
                  <div className="font-mono-num text-[11px] text-slate-400">
                    {zh ? '无尽模式 · 3 次量子稳定度' : 'Endless Mode 3 Life Points'}
                  </div>
                </div>
              </button>
            </div>

            {/* Category Pixel Grid */}
            <div className="space-y-2">
              <div className="flex flex-wrap md:flex-nowrap items-center justify-between gap-y-1 text-xs font-mono-num text-slate-400">
                <span className="font-pixel text-[11px] text-[var(--theme-accent)]">
                  {th
                    ? `หมวดหมู่คำถาม (${totalCategoryCount} หมวด)`
                    : zh
                    ? `题目领域分类 (${totalCategoryCount} 类)`
                    : `CATEGORY (${totalCategoryCount})`}
                </span>
                <span className="flex items-center gap-2">
                  {isCategoryComplete ? (
                    <span className="text-amber-300 font-pixel text-[10px] bg-amber-950/75 border border-amber-500/50 px-1.5 py-0.5 animate-pulse">
                      {th
                        ? '★ ครบ 100% (รีเซ็ตรอบใหม่)'
                        : zh
                        ? '★ 已解锁 100% (开启新一轮)'
                        : '★ 100% UNLOCKED'}
                    </span>
                  ) : (
                    <span>
                      {th ? 'เล่นแล้ว' : zh ? '已探索' : 'SEEN'}: {categorySeenCount}/{categoryCount}
                    </span>
                  )}
                  <span className="text-slate-500">
                    ({categoryCount} {th ? 'ข้อ' : zh ? '题' : 'prompts'})
                  </span>
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {CATEGORIES.filter(
                  (cat) => cat.id === 'all' || activeCategoryIds.has(cat.id)
                ).map((cat) => {
                  const active = category === cat.id;
                  const isAll = cat.id === 'all';
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => onChangeCategory(cat.id)}
                      className={
                        isAll
                          ? `inline-flex items-center gap-1.5 px-3 py-1 border-2 text-xs font-pixel font-bold tracking-wider transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                              active
                                ? 'bg-[#FACC15] border-[#FEF08A] text-slate-950 shadow-[0_0_16px_rgba(250,204,21,0.55),2px_2px_0_rgba(2,6,23,0.95)]'
                                : 'bg-[#19150A]/95 border-[#FACC15]/85 text-[#FACC15] hover:bg-[#29210B] hover:border-[#FEF08A] hover:text-[#FEF08A] shadow-[0_0_12px_rgba(250,204,21,0.25),2px_2px_0_rgba(2,6,23,0.9)]'
                            }`
                          : `px-2.5 py-1 border text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                              active
                                ? 'bg-[var(--theme-accent)] border-[var(--theme-accent)] text-slate-950 font-bold'
                                : 'bg-[var(--theme-bg-elevated)]/90 border-slate-700 text-slate-300 hover:border-[var(--theme-accent)]/60 hover:text-white'
                            }`
                      }
                    >
                      {isAll && (
                        <span
                          aria-hidden="true"
                          className={`w-1.5 h-1.5 shrink-0 ${
                            active ? 'bg-slate-950' : 'bg-[#FACC15]'
                          }`}
                        />
                      )}
                      {th ? cat.labelTh : zh ? cat.labelZh : cat.labelEn}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Clock Setting */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-slate-800">
              <div className="flex items-center gap-2 text-xs text-slate-400 font-pixel">
                <Timer className="w-4 h-4 text-[var(--theme-accent)] shrink-0" />
                <span>{th ? 'เวลาต่อข้อ' : zh ? '单题限时' : 'CLOCK'}</span>
              </div>
              <div className="flex items-center gap-1">
                {([30, 45, 0] as TimerSetting[]).map((sec) => {
                  const active = timerSetting === sec;
                  const label =
                    sec === 0
                      ? th
                        ? 'ไม่จับเวลา'
                        : zh
                        ? '不限时'
                        : 'RELAXED'
                      : `${sec}s`;
                  return (
                    <button
                      key={sec}
                      type="button"
                      onClick={() => onChangeTimer(sec)}
                      className={`px-3 py-1 border text-xs font-pixel transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-slate-100 border-slate-100 text-slate-950 font-bold'
                          : 'bg-[var(--theme-bg-elevated)]/90 border-slate-700 text-slate-300 hover:border-slate-500'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3-Skin Lab Theme Selector */}
            <ThemeSkinSelector
              language={language}
              value={themeSkin}
              onChange={onChangeThemeSkin}
              compact
              syncNoteLoggedIn={Boolean(researcherProfile)}
            />
          </div>

          {/* Bottom Clean Pixel Stats Strip */}
          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[11px] text-slate-400 font-mono-num">
            <span>
              {th ? 'ทดลองแล้ว' : zh ? '累计实验' : 'RUNS'}: {stats.totalRuns}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {th ? 'สถิติ Classic' : zh ? '经典最佳' : 'CLASSIC'}: {bestClassic.shortText}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {th ? 'สถิติ Foam' : zh ? '泡沫最佳' : 'FOAM'}: {bestEndless.shortText}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {th ? 'พบแล้ว' : zh ? '已收集' : 'ARCHIVE'}: {totalSeenCount}/{totalPromptCount}
            </span>
          </div>
        </div>
      </main>

      {/* Dark Minimal Space-Grid Legal & AI Transparency Footer */}
      <footer className="relative z-20 w-full px-3 pt-2 pb-3 md:px-8 md:pb-16 lg:pb-5">
        <div
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(var(--theme-grid-rgb), 0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(var(--theme-grid-rgb), 0.045) 1px, transparent 1px)',
            backgroundSize: '18px 18px',
          }}
          className="max-w-2xl mx-auto border-t border-slate-800/90 bg-[var(--theme-bg-pill)]/80 px-4 py-3 text-center space-y-2 rounded-none"
        >
          <nav
            aria-label={
              th
                ? 'ลิงก์กฎหมายและแจ้งปัญหา'
                : zh
                ? '法律条款与问题反馈链接'
                : 'Legal and feedback navigation'
            }
            className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 text-[11px] font-pixel tracking-wide"
          >
            <button
              type="button"
              onClick={onOpenTerms}
              className="text-slate-300 hover:text-[var(--theme-accent)] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {th ? 'ข้อกำหนดการใช้งาน' : zh ? '服务条款' : 'Terms of Service'}
            </button>
            <span aria-hidden="true" className="text-slate-600 select-none">
              /
            </span>
            <button
              type="button"
              onClick={onOpenPrivacy}
              className="text-slate-300 hover:text-[var(--theme-accent)] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {th ? 'นโยบายความเป็นส่วนตัว' : zh ? '隐私政策' : 'Privacy Policy'}
            </button>
            <span aria-hidden="true" className="text-slate-600 select-none">
              /
            </span>
            <button
              type="button"
              onClick={onOpenReportIssue}
              className="text-[#FACC15] hover:text-[#FEF08A] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {th ? 'แจ้งข้อผิดพลาด / AI ตรวจผิด' : zh ? '反馈错误 / AI 误判' : 'Report Issue / AI Error'}
            </button>
          </nav>

          <p className="font-mono-num text-[11px] leading-relaxed text-slate-400/90 max-w-xl mx-auto">
            {th
              ? 'ข้อมูลและคำตัดสินบางส่วนขับเคลื่อนด้วย AI ซึ่งอาจมีความคลาดเคลื่อนได้ หากพบข้อผิดพลาดสามารถกดแจ้งทีมพัฒนาได้ทันที'
              : zh
              ? '部分题目与判定结果由 AI 驱动，可能存在偏差。如发现异常或误判，欢迎随时提交反馈。'
              : 'Some data and evaluations are powered by AI and may contain inaccuracies. Please report any errors to the development team.'}
          </p>
        </div>
      </footer>
    </div>
  );
};
