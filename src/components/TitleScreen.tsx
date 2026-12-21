import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Atom,
  Check,
  ChevronDown,
  Gift,
  Infinity as InfinityIcon,
  Lock,
  LogIn,
  Play,
  Settings,
  ShoppingBag,
  Sparkles,
  Timer,
  Trophy,
  X,
  Zap,
} from 'lucide-react';
import { ALL_PROMPTS, CATEGORIES } from '../data/prompts';
import {
  GameMode,
  Language,
  PromptCategory,
  QUANTUM_FOAM_TIME_LIMIT_SEC,
  QuantumStats,
  ResearcherProfile,
  ThemeSkinId,
  TimerSetting,
} from '../types/game';
import {
  formatCooldownHMS,
  getEventHorizonCooldownRemainingMs,
  getEventHorizonRankSnapshot,
} from '../utils/eventHorizonRank';
import {
  DAILY_QUANTA_COIN_AMOUNT,
  getDailyCoinRemainingMs,
} from '../utils/dailyCoin';
import { getLevelStateFromTotalXp, MAX_RESEARCHER_LEVEL } from '../utils/researcherProfile';
import { formatQuantumScale } from '../utils/quantumScale';
import { EventHorizonBadge } from './EventHorizonBadge';
import { ChristmasNeonLights } from './ChristmasNeonLights';
import { ChristmasFrostCap } from './ChristmasFrostCap';
import { PixelFrame } from './PixelFrame';
import { QuantaCoinHeaderControl, QuantaCoinIcon } from './QuantaCoinBadge';

interface TitleScreenProps {
  language: Language;
  mode: GameMode;
  category: PromptCategory;
  timerSetting: TimerSetting;
  stats: QuantumStats;
  researcherProfile: ResearcherProfile | null;
  authBusy: boolean;
  quantaClaimBusy: boolean;
  dailyCoinLastClaimAtMs: number;
  dailyCoinClaimBusy: boolean;
  dailyCoinError?: { code: string; message: string } | null;
  dailyCoinNotice: { type: 'success' | 'warning' | 'error'; message: string } | null;
  showDailyNotiBanner: boolean;
  ehRankStep: number;
  ehRp: number;
  ehLastPlayedAtMs: number;
  hasUnreadPatchNotes: boolean;
  onChangeMode: (m: GameMode) => void;
  onChangeCategory: (c: PromptCategory) => void;
  onChangeTimer: (t: TimerSetting) => void;
  onStartRun: () => void;
  onStartEventHorizon: () => void;
  onOpenSettings: () => void;
  onOpenLeaderboard: () => void;
  onOpenShop: () => void;
  onPlayerLogin: () => void;
  onOpenQuantaLoginModal: () => void;
  onClaimWelcomeQuanta: () => void;
  onClaimDailyCoin: () => void;
  onDismissDailyNoti: () => void;
  onDismissDailyNotice: () => void;
  onOpenResearcherCard: () => void;
  onOpenTerms: () => void;
  onOpenPrivacy: () => void;
  onOpenReportIssue: () => void;
  themeSkin?: ThemeSkinId;
  christmasPackClaimed?: boolean;
  isStarting?: boolean;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  language,
  mode,
  category,
  timerSetting,
  stats,
  researcherProfile,
  authBusy,
  quantaClaimBusy,
  dailyCoinLastClaimAtMs,
  dailyCoinClaimBusy,
  dailyCoinError = null,
  dailyCoinNotice,
  showDailyNotiBanner,
  ehRankStep,
  ehRp,
  ehLastPlayedAtMs,
  hasUnreadPatchNotes,
  onChangeMode,
  onChangeCategory,
  onChangeTimer,
  onStartRun,
  onStartEventHorizon,
  onOpenSettings,
  onOpenLeaderboard,
  onOpenShop,
  onPlayerLogin,
  onOpenQuantaLoginModal,
  onClaimWelcomeQuanta,
  onClaimDailyCoin,
  onDismissDailyNoti,
  onDismissDailyNotice,
  onOpenResearcherCard,
  onOpenTerms,
  onOpenPrivacy,
  onOpenReportIssue,
  themeSkin,
  christmasPackClaimed = false,
  isStarting = false,
}) => {
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [categoryMenuOpen, setCategoryMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  const isLoggedIn = Boolean(researcherProfile);

  useEffect(() => {
    setNowMs(Date.now());
    const ehRemaining = getEventHorizonCooldownRemainingMs(ehLastPlayedAtMs, Date.now());
    const dailyRemaining = isLoggedIn
      ? getDailyCoinRemainingMs(dailyCoinLastClaimAtMs, Date.now())
      : 0;
    if (ehRemaining <= 0 && dailyRemaining <= 0) return;
    const id = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(id);
  }, [ehLastPlayedAtMs, dailyCoinLastClaimAtMs, isLoggedIn]);

  useEffect(() => {
    if (!categoryMenuOpen) return;
    const handleOutsidePointerDown = (e: PointerEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setCategoryMenuOpen(false);
      }
    };
    document.addEventListener('pointerdown', handleOutsidePointerDown);
    return () => document.removeEventListener('pointerdown', handleOutsidePointerDown);
  }, [categoryMenuOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (categoryMenuOpen) {
        if (e.key === 'Escape') {
          e.preventDefault();
          setCategoryMenuOpen(false);
        }
        return;
      }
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
  }, [onStartRun, isStarting, categoryMenuOpen]);

  const th = language === 'th';
  const zh = language === 'zh';
  const isFoamMode = mode === 'endless';

  const effectiveSeenIds = researcherProfile
    ? researcherProfile.seenPromptIds
    : stats.seenPromptIds;

  const {
    totalCategoryCount,
    totalPromptCount,
    totalSeenCount,
    visibleCategories,
    categoryMetaById,
    selectedCategoryMeta,
  } = useMemo(() => {
    const seenSet = new Set(effectiveSeenIds);
    const countMap = new Map<PromptCategory, { total: number; seen: number }>();

    for (const prompt of ALL_PROMPTS) {
      const entry = countMap.get(prompt.category) ?? { total: 0, seen: 0 };
      entry.total += 1;
      if (seenSet.has(prompt.id)) {
        entry.seen += 1;
      }
      countMap.set(prompt.category, entry);
    }

    const totalCount = ALL_PROMPTS.length;
    const totalSeen = ALL_PROMPTS.filter((p) => seenSet.has(p.id)).length;
    countMap.set('all', { total: totalCount, seen: totalSeen });

    const activeCats = CATEGORIES.filter((cat) => {
      if (cat.id === 'all') return true;
      return (countMap.get(cat.id)?.total ?? 0) > 0;
    });

    const catCount = activeCats.filter((c) => c.id !== 'all').length;
    const current = activeCats.find((c) => c.id === category) ?? activeCats[0];

    return {
      totalCategoryCount: catCount,
      totalPromptCount: totalCount,
      totalSeenCount: totalSeen,
      visibleCategories: activeCats,
      categoryMetaById: countMap,
      selectedCategoryMeta: current,
    };
  }, [effectiveSeenIds, category]);

  const currentStats = categoryMetaById.get(category) ?? {
    total: totalPromptCount,
    seen: totalSeenCount,
  };
  const categoryCount = currentStats.total;
  const categorySeenCount = currentStats.seen;
  const isCategoryComplete = categorySeenCount >= categoryCount && categoryCount > 0;

  const allCategoryMeta = useMemo(
    () => visibleCategories.find((cat) => cat.id === 'all') ?? CATEGORIES[0],
    [visibleCategories]
  );
  const specificCategories = useMemo(
    () => visibleCategories.filter((cat) => cat.id !== 'all'),
    [visibleCategories]
  );

  const getCategoryLabel = (cat: (typeof CATEGORIES)[number]) =>
    th ? cat.labelTh : zh ? cat.labelZh : cat.labelEn;

  const categoryCountLabel = th
    ? `${totalCategoryCount} หมวดหมู่`
    : zh
    ? `${totalCategoryCount} 个领域`
    : `${totalCategoryCount} categories`;

  const bestClassic = formatQuantumScale(stats.bestClassicExponent);
  const bestEndless = formatQuantumScale(stats.bestEndlessExponent);
  const researcherLevel = researcherProfile
    ? getLevelStateFromTotalXp(researcherProfile.xp)
    : null;

  const ehCooldownMs = getEventHorizonCooldownRemainingMs(ehLastPlayedAtMs, nowMs);
  const isEhOnCooldown = ehCooldownMs > 0;
  const ehSnap = getEventHorizonRankSnapshot(ehRankStep, ehRp);

  const dailyCoinRemainingMs = isLoggedIn
    ? getDailyCoinRemainingMs(dailyCoinLastClaimAtMs, nowMs)
    : 0;
  const dailyCoinReady = isLoggedIn && dailyCoinRemainingMs <= 0;

  const timerLabel = isFoamMode
    ? `${QUANTUM_FOAM_TIME_LIMIT_SEC}s`
    : timerSetting === 0
    ? th
      ? 'ไม่จับเวลา'
      : zh
      ? '不限时'
      : 'RELAXED'
    : `${timerSetting}s`;

  const modeShortLabel = isFoamMode
    ? zh
      ? '量子泡沫 ∞'
      : 'QUANTUM FOAM ∞'
    : th
    ? 'CLASSIC 7 ข้อ'
    : zh
    ? '经典模式 7 题'
    : 'CLASSIC 7';

  return (
    <div className="relative z-10 min-h-dvh w-full overflow-x-hidden flex flex-col justify-between bg-transparent text-slate-100">
      {/* Top Perimeter Utility Bar */}
      <header className="relative z-20 flex flex-col items-stretch gap-2 px-3 pt-3 md:flex-row md:items-start md:justify-between md:gap-3 md:px-6 md:pt-3.5 w-full max-w-full min-w-0">
        <div className="flex flex-wrap items-center gap-1.5 min-w-0">
          {researcherProfile && researcherLevel ? (
            <button
              type="button"
              onClick={onOpenResearcherCard}
              className="inline-flex items-center gap-2 pl-1.5 pr-2.5 py-1 bg-[var(--theme-bg-header)]/78 backdrop-blur-sm hover:bg-[var(--theme-bg-hover)]/90 border border-[var(--theme-accent)]/85 text-left transition-colors whitespace-nowrap shrink-0 max-w-full cursor-pointer shadow-[2px_2px_0_rgba(2,6,23,0.85)]"
            >
              <PixelFrame
                frameId={researcherProfile.selectedFrame}
                avatarId={researcherProfile.selectedAvatar}
                sizeClass="w-7 h-7"
              />
              <div className="min-w-0 leading-tight">
                <div className="font-sans text-xs font-bold text-white max-w-[104px] md:max-w-[136px] truncate leading-snug">
                  {researcherProfile.displayName}
                </div>
                <div className="font-mono-num text-[10px] font-semibold text-[#FACC15] tabular-nums tracking-wide">
                  LV. {researcherLevel.level}/{MAX_RESEARCHER_LEVEL}
                </div>
              </div>
            </button>
          ) : (
            <button
              type="button"
              disabled={authBusy}
              onClick={onPlayerLogin}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-[var(--theme-bg-header)]/78 backdrop-blur-sm hover:bg-[var(--theme-bg-hover)]/90 disabled:opacity-60 border border-[var(--theme-accent)]/60 hover:border-[var(--theme-accent)] text-[11px] font-pixel font-semibold tracking-wide text-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-[2px_2px_0_rgba(2,6,23,0.8)]"
            >
              <LogIn className="w-3.5 h-3.5 text-[var(--theme-accent-light)] shrink-0" />
              <span>
                {authBusy
                  ? th
                    ? 'กำลังเข้าสู่ระบบ...'
                    : zh
                    ? '正在登录...'
                    : 'SIGNING IN...'
                  : th
                  ? 'เข้าสู่ระบบ'
                  : zh
                  ? '研究员登录'
                  : 'LOGIN'}
              </span>
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-end gap-1.5 shrink-0">
          <QuantaCoinHeaderControl
            language={language}
            balance={researcherProfile?.quantaCoins ?? 0}
            isLoggedIn={isLoggedIn}
            hasClaimedWelcome={Boolean(researcherProfile?.quantaWelcomeClaimed)}
            claimBusy={quantaClaimBusy}
            dailyCoinReady={dailyCoinReady}
            dailyCoinRemainingMs={dailyCoinRemainingMs}
            dailyCoinClaimBusy={dailyCoinClaimBusy}
            dailyCoinError={dailyCoinError}
            authBusy={authBusy}
            onOpenLoginModal={onOpenQuantaLoginModal}
            onClaimWelcomeQuanta={onClaimWelcomeQuanta}
            onClaimDailyCoin={onClaimDailyCoin}
          />
          <button
            type="button"
            onClick={onOpenShop}
            className="relative inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-[var(--theme-bg-header)]/80 backdrop-blur-sm hover:bg-[var(--theme-bg-hover)] border border-[#FACC15]/75 hover:border-[#FEF08A] text-[11px] font-pixel font-semibold tracking-wide text-[#FEF08A] transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-[2px_2px_0_rgba(2,6,23,0.8)]"
          >
            <ShoppingBag className="w-3.5 h-3.5 text-[#FACC15] shrink-0" />
            <span>{th ? 'ร้านค้า' : zh ? '商店' : 'SHOP'}</span>
            {dailyCoinReady && !dailyCoinError && (
              <span
                aria-label={
                  th
                    ? 'รับฟรี +5 QC ได้ที่ร้านค้า'
                    : zh
                    ? '商店有每日免费 +5 QC 可领取'
                    : 'Daily +5 QC ready in shop'
                }
                className="absolute -top-1.5 -right-1.5 inline-flex items-center justify-center px-1 h-4 bg-rose-600 border border-rose-200 font-mono-num text-[9px] font-bold text-white leading-none tabular-nums shadow-[0_0_8px_rgba(244,63,94,0.8)] animate-daily-noti-dot"
              >
                +{DAILY_QUANTA_COIN_AMOUNT}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={onOpenLeaderboard}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-[var(--theme-bg-header)]/80 backdrop-blur-sm hover:bg-[var(--theme-bg-hover)] border border-[#FACC15]/65 hover:border-[#FACC15] text-[11px] font-pixel font-semibold tracking-wide text-amber-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-[2px_2px_0_rgba(2,6,23,0.8)]"
          >
            <Trophy className="w-3.5 h-3.5 text-[#FACC15] shrink-0" />
            <span>{th ? 'อันดับโลก' : zh ? '排行榜' : 'TOP 50'}</span>
          </button>
          <button
            type="button"
            onClick={onOpenSettings}
            aria-label={th ? 'ตั้งค่า' : zh ? '设置' : 'Settings'}
            title={th ? 'ตั้งค่า' : zh ? '设置' : 'Settings'}
            className="relative inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-[var(--theme-bg-header)]/80 backdrop-blur-sm hover:bg-[var(--theme-bg-hover)] border border-[var(--theme-accent)]/60 hover:border-[var(--theme-accent)] text-[11px] font-pixel font-semibold tracking-wide text-[var(--theme-accent-text)] transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-[2px_2px_0_rgba(2,6,23,0.8)]"
          >
            <Settings className="w-3.5 h-3.5 text-[var(--theme-accent)] shrink-0" />
            <span>{th ? 'ตั้งค่า' : zh ? '设置' : 'SETTINGS'}</span>
            {hasUnreadPatchNotes && (
              <span
                aria-label={th ? 'มีอัปเดตใหม่' : zh ? '有新更新' : 'New update notes'}
                className="w-1.5 h-1.5 bg-[#FACC15] shrink-0"
              />
            )}
          </button>
        </div>
      </header>

      {themeSkin === 'christmas-lab' && <ChristmasNeonLights />}

      {themeSkin === 'christmas-lab' && (
        <div className="relative z-30 w-full px-3 pt-2.5 md:px-6 flex justify-center">
          <div className="relative w-full max-w-[600px]">
            <ChristmasFrostCap variant="banner" />
            <button
              type="button"
              onClick={onOpenShop}
              className="w-full flex flex-wrap items-center justify-between gap-2 px-3 py-1.5 bg-[#061822]/92 hover:bg-[#092431]/95 backdrop-blur-sm border border-cyan-300/55 hover:border-emerald-300/75 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-2 min-w-0">
                <Gift className="w-3.5 h-3.5 text-red-300 shrink-0" />
                <span className="font-mono-num text-[11px] text-emerald-100 truncate">
                  {!isLoggedIn
                    ? th
                      ? 'ชุดคริสต์มาส 2027 ฟรี (เฉพาะผู้ล็อกอิน)'
                      : zh
                      ? '圣诞 2027 免费套装（登录专享）'
                      : 'Free Christmas 2027 Pack (signed-in only)'
                    : christmasPackClaimed
                    ? th
                      ? 'ชุดคริสต์มาส 2027: รับแล้ว · เปิดร้านค้าเพื่อสวมใส่'
                      : zh
                      ? '圣诞 2027 套装：已领取 · 打开商店装备'
                      : 'Christmas 2027 Pack: Claimed · Open Shop to equip'
                    : th
                    ? 'รับชุดคริสต์มาส 2027 ฟรี (0 QC · 3 ชิ้น)'
                    : zh
                    ? '免费领取圣诞 2027 套装（0 QC · 3 件）'
                    : 'Claim Free Christmas 2027 Pack (0 QC · 3 Items)'}
                </span>
              </div>
              <span className="font-pixel text-[9px] text-emerald-100 border border-cyan-300/45 px-2 py-0.5 bg-cyan-950/80 shrink-0 whitespace-nowrap">
                {!isLoggedIn
                  ? th
                    ? 'เข้าสู่ระบบเพื่อรับฟรี'
                    : zh
                    ? '登录免费领取'
                    : 'SIGN IN'
                  : christmasPackClaimed
                  ? th
                    ? 'รับแล้ว'
                    : zh
                    ? '已领取'
                    : 'CLAIMED'
                  : th
                  ? 'เปิดร้านค้า'
                  : zh
                  ? '前往商店'
                  : 'OPEN SHOP'}
              </span>
            </button>
          </div>
        </div>
      )}

      {/* Subtle Lobby Daily Free Coin Notification Banner / Claim Toast */}
      {isLoggedIn && dailyCoinReady && !dailyCoinError && showDailyNotiBanner && !dailyCoinNotice && (
        <div
          role="status"
          className="relative z-30 w-full px-3 pt-2 md:px-6 flex justify-center animate-daily-toast-enter"
        >
          <div className="w-full max-w-[600px] flex flex-wrap items-center justify-between gap-2.5 px-3 py-2 bg-[var(--theme-bg-panel)]/92 backdrop-blur-sm border border-[#FACC15]/85 shadow-[0_0_18px_rgba(250,204,21,0.22),3px_3px_0_rgba(2,6,23,0.9)]">
            <div className="flex items-center gap-2 min-w-0">
              <span className="relative flex items-center justify-center w-6 h-6 bg-amber-500/15 border border-[#FACC15]/70 shrink-0">
                <Gift className="w-3.5 h-3.5 text-[#FACC15]" />
                <span
                  aria-hidden="true"
                  className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-rose-500 border border-slate-950 animate-daily-noti-dot"
                />
              </span>
              <span className="font-sans text-xs text-amber-100 leading-relaxed tabular-nums">
                {th
                  ? `สิทธิ์รับฟรีประจำวันพร้อมแล้ว: รับ +${DAILY_QUANTA_COIN_AMOUNT} Quanta Coin`
                  : zh
                  ? `今日免费量子币已就绪：可领取 +${DAILY_QUANTA_COIN_AMOUNT} QC`
                  : `Daily free reward ready: claim +${DAILY_QUANTA_COIN_AMOUNT} Quanta Coin`}
              </span>
            </div>
            <div className="flex items-center gap-1.5 ml-auto shrink-0">
              <button
                type="button"
                disabled={dailyCoinClaimBusy}
                onClick={onClaimDailyCoin}
                className="inline-flex items-center gap-1 px-2.5 py-1 bg-gradient-to-b from-[#FACC15] to-[#CA8A04] hover:from-[#FEF08A] hover:to-[#EAB308] disabled:opacity-60 border border-[#FEF08A] font-mono-num text-[11px] font-bold text-slate-950 tabular-nums whitespace-nowrap cursor-pointer"
              >
                <QuantaCoinIcon size={12} />
                <span>
                  {dailyCoinClaimBusy
                    ? th
                      ? 'กำลังรับ...'
                      : zh
                      ? '领取中...'
                      : 'CLAIMING...'
                    : th
                    ? `รับฟรี +${DAILY_QUANTA_COIN_AMOUNT} QC`
                    : zh
                    ? `领取 +${DAILY_QUANTA_COIN_AMOUNT} QC`
                    : `CLAIM +${DAILY_QUANTA_COIN_AMOUNT} QC`}
                </span>
              </button>
              <button
                type="button"
                onClick={onDismissDailyNoti}
                aria-label={th ? 'ปิดการแจ้งเตือน' : zh ? '关闭提醒' : 'Dismiss notification'}
                className="w-6 h-6 flex items-center justify-center text-slate-400 hover:text-white border border-slate-700/80 hover:border-slate-500 cursor-pointer shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {dailyCoinNotice && (
        <div
          role="status"
          className="relative z-30 w-full px-3 pt-2 md:px-6 flex justify-center animate-daily-toast-enter"
        >
          <div
            className={`w-full max-w-[600px] flex items-center justify-between gap-2.5 px-3 py-2 backdrop-blur-sm border shadow-[3px_3px_0_rgba(2,6,23,0.9)] ${
              dailyCoinNotice.type === 'success'
                ? 'bg-emerald-950/90 border-emerald-400/85 text-emerald-100'
                : dailyCoinNotice.type === 'warning'
                ? 'bg-amber-950/90 border-[#FACC15]/85 text-amber-100'
                : 'bg-rose-950/90 border-rose-400/85 text-rose-100'
            }`}
          >
            <span className="font-sans text-[11px] sm:text-xs leading-snug">
              {dailyCoinNotice.message}
            </span>
            <button
              type="button"
              onClick={onDismissDailyNotice}
              aria-label={th ? 'ปิดข้อความ' : zh ? '关闭' : 'Close notice'}
              className="w-6 h-6 flex items-center justify-center text-current opacity-80 hover:opacity-100 border border-current/35 cursor-pointer shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Main Stationary Floating Game HUD (right padding keeps Lobby scale bar clear) */}
      <main
        className={`relative flex-1 flex flex-col items-center justify-center px-3 pr-11 sm:px-8 sm:pr-24 md:pr-28 lg:px-20 xl:px-8 py-4 md:py-5 gap-4 sm:gap-5 ${
          categoryMenuOpen ? 'z-30' : 'z-20'
        }`}
      >
        {/* Title Lockup floating directly over the live quantum canvas */}
        <div className="text-center space-y-2 select-none">
          <h1 className="font-logo-pixel pixel-title-shadow text-3xl sm:text-5xl md:text-[56px] font-bold tracking-[0.14em] text-white leading-none">
            SUBATOMIC
          </h1>
          <div className="font-pixel text-xs sm:text-[13px] tracking-[0.2em] text-[var(--theme-accent-light)] font-bold leading-snug">
            {th
              ? 'QUANTUM SCALE · เล่นไม่จำกัด'
              : zh
              ? '量子尺度 · 无限探索'
              : 'QUANTUM SCALE · UNLIMITED'}
          </div>
          <p className="font-mono-num text-xs text-slate-200/90 tracking-wide leading-relaxed tabular-nums">
            <span>{totalPromptCount} {th ? 'โจทย์' : zh ? '题' : 'prompts'}</span>
            <span aria-hidden="true" className="mx-1.5 text-slate-500">·</span>
            <span>{totalCategoryCount} {th ? 'หมวดหมู่' : zh ? '分类' : 'categories'}</span>
            <span aria-hidden="true" className="mx-1.5 text-slate-500">·</span>
            <span className="text-[var(--theme-accent-text)]">1 km → 0.1 nm</span>
          </p>
        </div>

        {/* Center Game HUD Stack (Floating Translucent Deck) */}
        <div className="w-full max-w-[600px] space-y-2.5 sm:space-y-3">
          {/* Primary Game Launch CTA — Most Prominent Focal Anchor */}
          <div className={`relative ${themeSkin === 'christmas-lab' ? 'pt-0.5' : ''}`}>
            {themeSkin === 'christmas-lab' && <ChristmasFrostCap variant="cta" />}
            <button
              type="button"
              disabled={isStarting}
              onClick={onStartRun}
              className={`w-full py-3.5 sm:py-4 px-5 flex flex-col items-center justify-center gap-1 transition-transform duration-150 cursor-pointer disabled:cursor-wait active:translate-y-0.5 hover:-translate-y-0.5 lobby-cta-sheen ${
                isFoamMode ? 'lobby-cta-foam' : 'lobby-cta-primary'
              }`}
            >
              <span className="relative z-10 inline-flex items-center gap-2.5 font-pixel text-lg sm:text-[22px] font-bold tracking-[0.1em] whitespace-nowrap leading-snug">
                <Play className="w-4 h-4 sm:w-5 sm:h-5 fill-current shrink-0" />
                <span>
                  {th
                    ? 'เริ่มย่อส่วนทะลุมิติ'
                    : zh
                    ? '开始量子坍缩'
                    : 'START SHRINKING'}
                </span>
              </span>
              <span className="relative z-10 inline-flex items-center justify-center gap-1.5 font-mono-num text-[11px] sm:text-xs font-semibold tracking-[0.04em] leading-snug tabular-nums max-w-full min-w-0">
                <span className="opacity-85 shrink-0">{modeShortLabel}</span>
                <span aria-hidden="true" className="opacity-65 shrink-0">·</span>
                <span className="inline-flex items-center gap-1 min-w-0">
                  <span
                    aria-hidden="true"
                    className="font-sans text-[11px] sm:text-xs leading-none shrink-0 select-none"
                  >
                    {selectedCategoryMeta.emoji}
                  </span>
                  <span className="opacity-85 truncate">
                    {getCategoryLabel(selectedCategoryMeta)}
                  </span>
                </span>
                <span aria-hidden="true" className="opacity-65 shrink-0">·</span>
                <span className="opacity-85 shrink-0">{timerLabel}</span>
              </span>
            </button>
          </div>

          {/* Compact Translucent Floating Setup Panel */}
          <div
            className={`lobby-hud-panel hud-corner-brackets p-3 sm:p-4 space-y-3 ${
              categoryMenuOpen ? 'z-40' : 'z-10'
            }`}
          >
            {themeSkin === 'christmas-lab' && <ChristmasFrostCap variant="panel" />}
            {/* Mode Toggle: Classic (theme accent) vs Quantum Foam (strict magenta/pink) */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onChangeMode('classic')}
                className={`min-h-[56px] flex items-center gap-2.5 px-3 py-2.5 border text-left transition-colors cursor-pointer ${
                  !isFoamMode
                    ? 'bg-[rgba(var(--theme-glow-rgb),0.18)] border-[var(--theme-accent)] text-white shadow-[inset_0_1px_0_rgba(var(--theme-glow-rgb),0.35),0_0_14px_rgba(var(--theme-glow-rgb),0.2)]'
                    : 'bg-[var(--theme-bg-deep)]/50 border-slate-700/80 text-slate-300 hover:border-[var(--theme-accent)]/55 hover:text-white'
                }`}
              >
                <Atom
                  className={`w-4 h-4 sm:w-5 sm:h-5 shrink-0 ${
                    !isFoamMode ? 'text-[var(--theme-accent-light)]' : 'text-slate-400'
                  }`}
                />
                <div className="min-w-0 space-y-0.5">
                  <div className="font-pixel text-[11px] sm:text-[13px] font-bold tracking-[0.04em] leading-snug truncate">
                    {th ? 'CLASSIC (7)' : zh ? '经典模式 (7)' : 'CLASSIC (7)'}
                  </div>
                  <div className="font-mono-num text-[11px] sm:text-xs leading-relaxed text-slate-200/85 tabular-nums truncate">
                    {th ? '1 km → 0.1 nm' : zh ? '1 km → 0.1 nm' : '1 km → 0.1 nm'}
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => onChangeMode('endless')}
                className={`min-h-[56px] flex items-center gap-2.5 px-3 py-2.5 border text-left transition-colors cursor-pointer ${
                  isFoamMode
                    ? 'bg-pink-500/20 border-[#F472B6] text-white shadow-[inset_0_1px_0_rgba(244,114,182,0.45),0_0_16px_rgba(244,114,182,0.28)]'
                    : 'bg-[var(--theme-bg-deep)]/50 border-slate-700/80 text-slate-300 hover:border-[#F472B6]/60 hover:text-white'
                }`}
              >
                <InfinityIcon
                  className={`w-4 h-4 sm:w-5 sm:h-5 shrink-0 ${
                    isFoamMode ? 'text-[#F472B6]' : 'text-slate-400'
                  }`}
                />
                <div className="min-w-0 space-y-0.5">
                  <div
                    className={`font-pixel text-[11px] sm:text-[13px] font-bold tracking-[0.04em] leading-snug truncate ${
                      isFoamMode ? 'text-pink-100' : ''
                    }`}
                  >
                    {zh ? '量子泡沫 (∞)' : 'QUANTUM FOAM'}
                  </div>
                  <div className="font-mono-num text-[11px] sm:text-xs leading-relaxed text-slate-200/85 tabular-nums truncate">
                    {th ? 'ไม่จำกัด · 30s · 3 ชีวิต' : zh ? '无尽 · 30s · 3 稳定度' : 'Endless · 30s · 3 Lives'}
                  </div>
                </div>
              </button>
            </div>

            {/* Category Dropdown / Popover Menu */}
            <div ref={dropdownRef} className="relative z-40 space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-[11px] font-mono-num text-slate-300/90 tabular-nums">
                <span className="font-pixel text-[11px] font-semibold text-[var(--theme-accent-light)] tracking-[0.06em] whitespace-nowrap">
                  {th
                    ? 'หมวดหมู่คำถาม'
                    : zh
                    ? '题目领域'
                    : 'CATEGORY'}
                </span>
                <span className="flex items-center gap-1.5 truncate">
                  {isCategoryComplete ? (
                    <span className="text-[#FACC15] font-pixel text-[10px] font-semibold whitespace-nowrap">
                      {th ? '100% รีเซ็ตรอบใหม่' : zh ? '100% 已解锁' : '100% COMPLETE'}
                    </span>
                  ) : (
                    <span className="tabular-nums whitespace-nowrap">
                      {th ? 'เล่นแล้ว' : zh ? '已探索' : 'SEEN'} {categorySeenCount}/{categoryCount}
                    </span>
                  )}
                </span>
              </div>

              <button
                type="button"
                aria-haspopup="listbox"
                aria-expanded={categoryMenuOpen}
                onClick={() => setCategoryMenuOpen((open) => !open)}
                className={`w-full min-h-[44px] flex items-center justify-between gap-2.5 px-3 py-2 border text-left transition-colors cursor-pointer ${
                  categoryMenuOpen
                    ? isFoamMode
                      ? 'bg-pink-500/18 border-[#F472B6] text-white shadow-[0_0_16px_rgba(244,114,182,0.28)]'
                      : 'bg-[rgba(var(--theme-glow-rgb),0.16)] border-[var(--theme-accent)] text-white shadow-[0_0_16px_rgba(var(--theme-glow-rgb),0.26)]'
                    : category === 'all'
                    ? 'bg-[#19150A]/78 border-[#FACC15]/75 hover:border-[#FEF08A] text-[#FEF08A] shadow-[0_0_12px_rgba(250,204,21,0.16)]'
                    : isFoamMode
                    ? 'bg-[var(--theme-bg-deep)]/75 border-[#F472B6]/65 hover:border-[#F472B6] text-white'
                    : 'bg-[var(--theme-bg-deep)]/75 border-[var(--theme-accent)]/60 hover:border-[var(--theme-accent-light)] text-white'
                }`}
              >
                <span className="flex items-center gap-2 min-w-0">
                  <span
                    aria-hidden="true"
                    className={`font-sans text-sm sm:text-[15px] leading-none shrink-0 select-none ${
                      selectedCategoryMeta.id === 'poker'
                        ? 'drop-shadow-[0_0_2px_rgba(248,250,252,0.75)]'
                        : ''
                    }`}
                  >
                    {selectedCategoryMeta.emoji}
                  </span>
                  <span className="font-sans text-[13px] sm:text-sm font-semibold truncate leading-snug">
                    {getCategoryLabel(selectedCategoryMeta)}
                  </span>
                </span>

                <span className="flex items-center gap-2 shrink-0">
                  <span className="font-mono-num text-[11px] text-slate-300/90 tabular-nums whitespace-nowrap">
                    {categoryCountLabel}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 shrink-0 transition-transform duration-150 ${
                      categoryMenuOpen ? 'rotate-180' : ''
                    } ${
                      category === 'all' && !categoryMenuOpen
                        ? 'text-[#FACC15]'
                        : isFoamMode
                        ? 'text-[#F472B6]'
                        : 'text-[var(--theme-accent-light)]'
                    }`}
                  />
                </span>
              </button>

              {categoryMenuOpen && (
                <div
                  role="listbox"
                  aria-label={
                    th
                      ? 'เลือกหมวดหมู่คำถามทั้งหมด'
                      : zh
                      ? '选择全部题目领域'
                      : 'All categories menu'
                  }
                  className={`absolute left-0 right-0 top-full mt-1.5 z-50 bg-[var(--theme-bg-card)]/96 backdrop-blur-md border-2 p-2.5 sm:p-3 space-y-2 max-h-[60dvh] overflow-y-auto ${
                    isFoamMode
                      ? 'border-[#F472B6] shadow-[0_18px_42px_rgba(2,6,23,0.9),0_0_24px_rgba(244,114,182,0.28),4px_4px_0_rgba(2,6,23,0.95)]'
                      : 'border-[var(--theme-accent)] shadow-[0_18px_42px_rgba(2,6,23,0.9),0_0_24px_rgba(var(--theme-glow-rgb),0.22),4px_4px_0_rgba(2,6,23,0.95)]'
                  }`}
                >
                  {/* Top Featured Button: All Scales / Select All */}
                  {(() => {
                    const allActive = category === 'all';
                    const allEntry = categoryMetaById.get('all') ?? {
                      total: totalPromptCount,
                      seen: totalSeenCount,
                    };
                    return (
                      <button
                        type="button"
                        role="option"
                        aria-selected={allActive}
                        onClick={() => {
                          onChangeCategory(allCategoryMeta.id);
                          setCategoryMenuOpen(false);
                        }}
                        className={`w-full min-h-[40px] flex items-center justify-between gap-2 px-3 py-2 border text-left transition-colors cursor-pointer ${
                          allActive
                            ? 'bg-[#FACC15] border-[#FEF08A] text-slate-950 font-bold shadow-[0_0_14px_rgba(250,204,21,0.35)]'
                            : 'bg-[#19150A]/85 border-[#FACC15]/70 text-[#FEF08A] hover:border-[#FEF08A] hover:bg-[#29210B]'
                        }`}
                      >
                        <span className="inline-flex items-center gap-2 min-w-0">
                          {allActive && <Check className="w-3.5 h-3.5 shrink-0 stroke-[3]" />}
                          <span className="inline-flex items-center gap-1.5 min-w-0">
                            <span
                              aria-hidden="true"
                              className="font-sans text-[13px] leading-none shrink-0 select-none"
                            >
                              {allCategoryMeta.emoji}
                            </span>
                            <span className="font-pixel text-xs font-bold tracking-[0.04em] truncate leading-snug">
                              {th
                                ? `เลือกทั้งหมด / ${allCategoryMeta.labelTh}`
                                : zh
                                ? `选择全部 / ${allCategoryMeta.labelZh}`
                                : `ALL / ${allCategoryMeta.labelEn}`}
                            </span>
                          </span>
                        </span>
                        <span
                          className={`font-mono-num text-[11px] tabular-nums whitespace-nowrap shrink-0 ${
                            allActive ? 'text-slate-900 font-bold' : 'text-amber-200/90'
                          }`}
                        >
                          {allEntry.seen}/{allEntry.total}
                        </span>
                      </button>
                    );
                  })()}

                  {/* Full 2-col Mobile / 3-col Desktop Category Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                    {specificCategories.map((cat) => {
                      const active = category === cat.id;
                      const entry = categoryMetaById.get(cat.id) ?? { total: 0, seen: 0 };
                      const done = entry.total > 0 && entry.seen >= entry.total;
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          role="option"
                          aria-selected={active}
                          onClick={() => {
                            onChangeCategory(cat.id);
                            setCategoryMenuOpen(false);
                          }}
                          className={`min-h-[44px] px-2.5 py-1.5 border text-left transition-colors cursor-pointer flex flex-col justify-between gap-0.5 ${
                            active
                              ? isFoamMode
                                ? 'bg-pink-500/24 border-[#F472B6] text-white shadow-[0_0_12px_rgba(244,114,182,0.28)]'
                                : 'bg-[rgba(var(--theme-glow-rgb),0.22)] border-[var(--theme-accent)] text-white shadow-[0_0_12px_rgba(var(--theme-glow-rgb),0.28)]'
                              : 'bg-[var(--theme-bg-deep)]/75 border-slate-700/80 text-slate-200 hover:border-[var(--theme-accent)]/60 hover:text-white hover:bg-[var(--theme-bg-hover)]/70'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1 min-w-0">
                            <span className="inline-flex items-center gap-1.5 min-w-0">
                              <span
                                aria-hidden="true"
                                className={`font-sans text-[13px] leading-none shrink-0 select-none ${
                                  cat.id === 'poker'
                                    ? 'drop-shadow-[0_0_2px_rgba(248,250,252,0.75)]'
                                    : ''
                                }`}
                              >
                                {cat.emoji}
                              </span>
                              <span className="font-sans text-xs font-medium leading-snug truncate">
                                {getCategoryLabel(cat)}
                              </span>
                            </span>
                            {active && (
                              <Check
                                className={`w-3 h-3 shrink-0 stroke-[3] ${
                                  isFoamMode ? 'text-[#F472B6]' : 'text-[var(--theme-accent-light)]'
                                }`}
                              />
                            )}
                          </div>
                          <div className="flex items-center justify-between gap-1 font-mono-num text-[10px] tabular-nums">
                            <span className={done ? 'text-[#FACC15]' : 'text-slate-400'}>
                              {entry.seen}/{entry.total}
                            </span>
                            {done && <span className="text-[#FACC15] font-mono-num text-[9px] font-bold">100%</span>}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Clock Setting */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-700/60">
              <div className="flex items-center gap-1.5 text-[11px] sm:text-xs text-slate-200 font-pixel font-semibold tracking-[0.04em]">
                <Timer
                  className={`w-3.5 h-3.5 shrink-0 ${
                    isFoamMode ? 'text-[#F472B6]' : 'text-[var(--theme-accent)]'
                  }`}
                />
                <span>{th ? 'เวลาต่อข้อ' : zh ? '单题限时' : 'CLOCK'}</span>
                {isFoamMode && (
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 border border-[#F472B6]/80 bg-pink-500/15 text-[10px] font-mono-num font-bold text-pink-200 tabular-nums whitespace-nowrap shrink-0">
                    <Lock className="w-2.5 h-2.5 text-[#F472B6] shrink-0" />
                    <span>{th ? 'ล็อก 30s' : zh ? '已锁定 30s' : 'LOCKED 30s'}</span>
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1">
                {([30, 45, 0] as TimerSetting[]).map((sec) => {
                  const isLockedActive = isFoamMode && sec === QUANTUM_FOAM_TIME_LIMIT_SEC;
                  const active = isFoamMode ? isLockedActive : timerSetting === sec;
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
                      disabled={isFoamMode}
                      aria-disabled={isFoamMode}
                      title={
                        isFoamMode
                          ? th
                            ? 'โหมด Quantum Foam ล็อกเวลา 30 วินาทีต่อข้อ'
                            : zh
                            ? '量子泡沫模式已锁定每题 30 秒'
                            : 'Quantum Foam locks timer to 30s per question'
                          : undefined
                      }
                      onClick={() => {
                        if (isFoamMode) return;
                        onChangeTimer(sec);
                      }}
                      className={`min-h-[34px] px-3 py-1 border text-[11px] sm:text-xs font-mono-num font-semibold tracking-wide tabular-nums transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1 ${
                        isFoamMode
                          ? isLockedActive
                            ? 'bg-pink-500/25 border-[#F472B6] text-pink-100 font-bold shadow-[0_0_12px_rgba(244,114,182,0.3)] cursor-not-allowed'
                            : 'bg-[var(--theme-bg-deep)]/35 border-slate-800/80 text-slate-500 opacity-45 cursor-not-allowed'
                          : active
                          ? 'bg-[var(--theme-accent)] border-[var(--theme-accent-light)] text-slate-950 font-bold shadow-[0_0_10px_rgba(var(--theme-glow-rgb),0.3)] cursor-pointer'
                          : 'bg-[var(--theme-bg-deep)]/60 border-slate-700/80 text-slate-300 hover:border-[var(--theme-accent)]/55 hover:text-white cursor-pointer'
                      }`}
                    >
                      {isLockedActive && <Lock className="w-3 h-3 text-[#F472B6] shrink-0" />}
                      <span>{label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Special Ranked Card: EVENT HORIZON */}
          <div className="relative z-0">
            {themeSkin === 'christmas-lab' && <ChristmasFrostCap variant="eh" />}
            <button
              type="button"
              disabled={isEhOnCooldown || isStarting}
              onClick={onStartEventHorizon}
              className={`lobby-eh-card z-0 w-full text-left p-3 sm:p-4 transition-transform duration-150 ${
                isEhOnCooldown
                  ? 'cursor-not-allowed'
                  : 'hover:-translate-y-0.5 active:translate-y-0 cursor-pointer'
              } ${isStarting ? 'opacity-80 cursor-wait' : ''}`}
            >
            <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="min-w-0 flex-1 space-y-2">
                <div className="flex items-center gap-1.5 text-[10.5px] sm:text-[11px] font-mono-num font-semibold tracking-[0.08em] text-[#FACC15] tabular-nums">
                  <Sparkles className="w-3.5 h-3.5 text-[#FACC15] shrink-0" />
                  <span className="leading-snug">
                    {th
                      ? 'SPECIAL RANKED · 15S · LIVE AI · 2.5x EXP'
                      : zh
                      ? '特别排位 · 15S · 实时 AI · 2.5x EXP'
                      : 'SPECIAL RANKED · 15S · LIVE AI · 2.5x EXP'}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-pixel text-[17px] sm:text-[22px] font-bold tracking-[0.08em] bg-gradient-to-r from-[#FEF08A] via-[#FACC15] to-[#E879F9] bg-clip-text text-transparent leading-tight">
                    {zh ? '事件视界 · EVENT HORIZON' : 'EVENT HORIZON'}
                  </span>
                  <span className="inline-flex items-center px-2 py-0.5 bg-purple-950/90 border border-purple-400/75 font-mono-num text-[10px] sm:text-[11px] font-semibold text-purple-100 tracking-[0.03em] tabular-nums whitespace-nowrap shrink-0">
                    {th
                      ? '20 ข้อสดไม่ซ้ำ · 3 ชีวิต'
                      : zh
                      ? '20 道实时不重复 · 3 条生命'
                      : '20 Live Unique · 3 Lives'}
                  </span>
                </div>

                <div className="font-sans text-[11.5px] sm:text-xs leading-relaxed text-purple-100/90 tabular-nums">
                  {th
                    ? 'ล็อกทุกหมวดหมู่ · สุ่มทุกสเกลอัตโนมัติ · จับเวลา 15 วินาที (หยุดเวลาขณะ AI ตรวจ)'
                    : zh
                    ? '锁定全部领域 · 自动随机尺度 · 15 秒限时（AI 判定期间暂停计时）'
                    : 'All categories locked · Auto random scales · 15s timer (pauses during AI check)'}
                </div>
              </div>

              <div className="shrink-0 flex sm:flex-col items-center sm:items-end justify-between gap-2 pt-2 sm:pt-0 border-t sm:border-t-0 border-amber-400/20">
                <div className="flex flex-col items-start sm:items-end gap-1">
                  <EventHorizonBadge rankStep={ehRankStep} rp={ehRp} size="sm" />
                  <div className="flex items-center gap-1.5 w-28 sm:w-32">
                    <div className="flex-1 h-1.5 bg-slate-950/90 border border-amber-400/45 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-[#FACC15] via-[#C084FC] to-[#FB7185]"
                        style={{ width: `${Math.max(4, ehSnap.progressPct)}%` }}
                      />
                    </div>
                    <span className="font-mono-num text-[10px] sm:text-[11px] font-semibold text-amber-200 whitespace-nowrap tabular-nums">
                      {ehSnap.rp}/{ehSnap.maxRp}
                    </span>
                  </div>
                </div>

                {isEhOnCooldown ? (
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-rose-950/90 border border-rose-400/80 font-mono-num text-xs font-bold text-rose-200 whitespace-nowrap shrink-0 tabular-nums shadow-[0_0_12px_rgba(244,63,94,0.22)]">
                    <Lock className="w-3 h-3 text-rose-400 shrink-0" />
                    <span>{formatCooldownHMS(ehCooldownMs)}</span>
                  </div>
                ) : (
                  <div className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-400 text-slate-950 font-pixel text-[11px] font-bold tracking-[0.06em] tabular-nums whitespace-nowrap shrink-0 shadow-[0_0_14px_rgba(250,204,21,0.42)]">
                    <Zap className="w-3 h-3 shrink-0" />
                    <span>{th ? 'เข้าแรงก์ 15s' : zh ? '进入排位' : 'ENTER RANKED'}</span>
                  </div>
                )}
              </div>
              </div>
            </button>
          </div>

          {/* Compact Floating Stats Strip */}
          <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-[11px] sm:text-xs leading-relaxed tracking-[0.03em] text-slate-200/90 font-mono-num tabular-nums">
            <span>
              {th ? 'ทดลอง' : zh ? '实验' : 'RUNS'} {stats.totalRuns}
            </span>
            <span aria-hidden="true" className="text-slate-600">·</span>
            <span>
              CLASSIC {bestClassic.shortText}
            </span>
            <span aria-hidden="true" className="text-slate-600">·</span>
            <span className={isFoamMode ? 'text-[#F472B6]' : ''}>
              FOAM {bestEndless.shortText}
            </span>
            <span aria-hidden="true" className="text-slate-600">·</span>
            <span>
              {th ? 'พบแล้ว' : zh ? '已探索' : 'SEEN'} {totalSeenCount}/{totalPromptCount}
            </span>
          </div>
        </div>
      </main>

      {/* Minimal Dark Space-Grid Legal & AI Transparency Footer */}
      <footer className="relative z-20 w-full px-3 pt-1 pb-3 md:px-6 md:pb-4">
        <div className="max-w-[600px] mx-auto border-t border-slate-700/60 bg-[var(--theme-bg-pill)]/58 backdrop-blur-[4px] px-3 py-2 text-center space-y-1">
          <nav
            aria-label={
              th
                ? 'ลิงก์กฎหมายและแจ้งปัญหา'
                : zh
                ? '法律条款与问题反馈链接'
                : 'Legal and feedback navigation'
            }
            className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-[11px] font-pixel font-medium tracking-[0.04em]"
          >
            <button
              type="button"
              onClick={onOpenTerms}
              className="text-slate-300 hover:text-[var(--theme-accent)] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {th ? 'ข้อกำหนดการใช้งาน' : zh ? '服务条款' : 'Terms of Service'}
            </button>
            <span aria-hidden="true" className="text-slate-600 select-none">/</span>
            <button
              type="button"
              onClick={onOpenPrivacy}
              className="text-slate-300 hover:text-[var(--theme-accent)] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {th ? 'นโยบายความเป็นส่วนตัว' : zh ? '隐私政策' : 'Privacy Policy'}
            </button>
            <span aria-hidden="true" className="text-slate-600 select-none">/</span>
            <button
              type="button"
              onClick={onOpenReportIssue}
              className="text-[#FACC15] hover:text-[#FEF08A] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {th ? 'แจ้งข้อผิดพลาด / AI ตรวจผิด' : zh ? '反馈错误 / AI 误判' : 'Report Issue / AI Error'}
            </button>
          </nav>

          <p className="font-sans text-[11px] leading-relaxed text-slate-400/95 max-w-lg mx-auto">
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
