import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Atom,
  Crown,
  Eye,
  Infinity as InfinityIcon,
  LogIn,
  Medal,
  RefreshCw,
  Sparkles,
  Terminal,
  Trophy,
  X,
} from 'lucide-react';
import { CATEGORIES } from '../data/prompts';
import {
  fetchLeaderboardTop50,
  fetchMyLeaderboardEntry,
  LeaderboardEntry,
  LeaderboardMode,
  LeaderboardQueryError,
  LeaderboardQueryErrorKind,
  toLeaderboardMode,
} from '../lib/leaderboard';
import {
  GameMode,
  Language,
  PromptCategory,
  ResearcherProfile,
} from '../types/game';
import { getEventHorizonRankSnapshot } from '../utils/eventHorizonRank';
import { getLevelStateFromTotalXp, getTitleMeta } from '../utils/researcherProfile';
import { ChaosVoidTitle } from './ChaosVoidTitle';
import { GoldShimmerTitle } from './GoldShimmerTitle';
import { EventHorizonBadge } from './EventHorizonBadge';
import { PixelFrame } from './PixelFrame';
import { PublicResearcherModal } from './PublicResearcherModal';

interface LeaderboardModalProps {
  language: Language;
  initialMode: GameMode | LeaderboardMode;
  initialCategory: PromptCategory;
  currentUid: string | null;
  isAdmin: boolean;
  researcherProfile: ResearcherProfile | null;
  authBusy: boolean;
  onPlayerLogin: () => void;
  onClose: () => void;
}

interface PodiumStyle {
  rank: 1 | 2 | 3;
  borderClass: string;
  bgClass: string;
  badgeColor: string;
  labelTh: string;
  labelZh: string;
  labelEn: string;
  frameSize: string;
  orderClass: string;
  elevationClass: string;
}

const PODIUM_STYLES: Record<1 | 2 | 3, PodiumStyle> = {
  1: {
    rank: 1,
    borderClass: 'border-2 border-[#FACC15] shadow-[0_0_26px_rgba(250,204,21,0.28)]',
    bgClass: 'bg-gradient-to-b from-amber-500/16 via-[#0C1730] to-[#081224]',
    badgeColor: '#FACC15',
    labelTh: 'แชมป์ #1',
    labelZh: '冠军 #1',
    labelEn: 'CHAMPION #1',
    frameSize: 'w-20 h-20',
    orderClass: 'order-1 sm:order-2',
    elevationClass: 'sm:-translate-y-1.5 sm:py-4',
  },
  2: {
    rank: 2,
    borderClass: 'border-2 border-slate-300/75 shadow-[0_0_16px_rgba(203,213,225,0.16)]',
    bgClass: 'bg-gradient-to-b from-slate-300/12 via-[#0B162C] to-[#081224]',
    badgeColor: '#E2E8F0',
    labelTh: 'อันดับ #2',
    labelZh: '亚军 #2',
    labelEn: 'SILVER #2',
    frameSize: 'w-16 h-16',
    orderClass: 'order-2 sm:order-1',
    elevationClass: 'sm:py-3',
  },
  3: {
    rank: 3,
    borderClass: 'border-2 border-amber-600/80 shadow-[0_0_16px_rgba(217,119,6,0.18)]',
    bgClass: 'bg-gradient-to-b from-amber-700/15 via-[#0B162C] to-[#081224]',
    badgeColor: '#F59E0B',
    labelTh: 'อันดับ #3',
    labelZh: '季军 #3',
    labelEn: 'BRONZE #3',
    frameSize: 'w-16 h-16',
    orderClass: 'order-3 sm:order-3',
    elevationClass: 'sm:py-3',
  },
};

const DevBadge: React.FC<{ th: boolean; zh: boolean }> = ({ th, zh }) => (
  <span
    title={
      th
        ? 'บัญชีผู้พัฒนาเกม (Developer Benchmark)'
        : zh
        ? '开发者基准账号 (Developer Benchmark)'
        : 'Game Developer (Developer Benchmark)'
    }
    className="inline-flex items-center px-1.5 py-[2px] border border-[#FACC15]/85 bg-[#070B18] text-[#FDE047] font-pixel text-[9px] font-bold tracking-wider uppercase leading-none shrink-0 shadow-[0_0_8px_rgba(250,204,21,0.25)]"
  >
    DEV
  </span>
);

export const LeaderboardModal: React.FC<LeaderboardModalProps> = ({
  language,
  initialMode,
  initialCategory,
  currentUid,
  isAdmin,
  researcherProfile,
  authBusy,
  onPlayerLogin,
  onClose,
}) => {
  const th = language === 'th';
  const zh = language === 'zh';
  const [selectedMode, setSelectedMode] = useState<LeaderboardMode>(() =>
    toLeaderboardMode(initialMode)
  );
  const [selectedCategory, setSelectedCategory] = useState<PromptCategory>(initialCategory);

  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [myExternalEntry, setMyExternalEntry] = useState<LeaderboardEntry | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorState, setErrorState] = useState<{
    kind: LeaderboardQueryErrorKind;
    indexUrl: string | null;
  } | null>(null);
  const [inspectedTarget, setInspectedTarget] = useState<{
    entry: LeaderboardEntry;
    isDev: boolean;
  } | null>(null);

  const inspectHint = th
    ? 'คลิกเพื่อส่องโปรไฟล์'
    : zh
    ? '点击查看档案'
    : 'Click to inspect profile';
  const inspectShortTag = th ? 'ส่องโปรไฟล์' : zh ? '查看档案' : 'INSPECT';

  const activeCategoryQuery: PromptCategory =
    selectedMode === 'event_horizon' ? 'all' : selectedCategory;

  const loadLeaderboard = useCallback(async () => {
    setLoading(true);
    setErrorState(null);
    setMyExternalEntry(null);

    try {
      const top50 = await fetchLeaderboardTop50(selectedMode, activeCategoryQuery);
      setEntries(top50);

      // If logged-in player (including developer account) isn't in Top 50, check their personal best with 1 single-doc read
      if (currentUid) {
        const alreadyInTop50 = top50.some((e) => e.uid === currentUid);
        if (!alreadyInTop50) {
          const own = await fetchMyLeaderboardEntry(currentUid, selectedMode, activeCategoryQuery);
          setMyExternalEntry(own);
        }
      }
    } catch (err) {
      setEntries([]);
      if (err instanceof LeaderboardQueryError) {
        setErrorState({ kind: err.kind, indexUrl: err.indexUrl });
      } else {
        setErrorState({ kind: 'unknown', indexUrl: null });
      }
    } finally {
      setLoading(false);
    }
  }, [selectedMode, activeCategoryQuery, currentUid]);

  useEffect(() => {
    void loadLeaderboard();
  }, [loadLeaderboard]);

  const activeCategoryMeta = useMemo(
    () => CATEGORIES.find((c) => c.id === selectedCategory) ?? CATEGORIES[0],
    [selectedCategory]
  );

  const myTop50Index = useMemo(() => {
    if (!currentUid) return -1;
    return entries.findIndex((e) => e.uid === currentUid);
  }, [entries, currentUid]);

  const myTop50Entry = myTop50Index >= 0 ? entries[myTop50Index] : null;
  const myResolvedLevel = researcherProfile
    ? getLevelStateFromTotalXp(researcherProfile.xp).level
    : null;
  const podiumEntries = entries.slice(0, 3);
  const listEntries = entries.slice(3, 50);

  const renderPodiumCard = (rank: 1 | 2 | 3) => {
    const style = PODIUM_STYLES[rank];
    const entry = podiumEntries[rank - 1] ?? null;

    if (!entry) {
      return (
        <div
          key={`empty-podium-${rank}`}
          className={`${style.orderClass} flex flex-col items-center justify-center text-center p-3.5 border border-dashed border-slate-800 bg-[#071021]/60 min-h-[188px]`}
        >
          <span className="font-pixel text-xs text-slate-600">#{rank}</span>
          <span className="text-xs text-slate-500 mt-1.5">
            {th ? 'รอผู้ท้าชิง' : zh ? '虚位以待' : 'Awaiting Challenger'}
          </span>
        </div>
      );
    }

    const isSelf = Boolean(currentUid && entry.uid === currentUid);
    const isDevEntry = Boolean(entry.isAdmin || (isAdmin && isSelf));
    const titleMeta = getTitleMeta(entry.equippedTitle);

    return (
      <button
        key={entry.id}
        type="button"
        title={inspectHint}
        onClick={() => setInspectedTarget({ entry, isDev: isDevEntry })}
        className={`${style.orderClass} ${style.bgClass} ${
          isSelf
            ? 'border-2 border-[#22D3EE] shadow-[0_0_24px_rgba(34,211,238,0.34)]'
            : style.borderClass
        } ${style.elevationClass} group relative flex flex-col items-center text-center px-3 py-3.5 transition-all cursor-pointer hover:border-[#38BDF8] hover:shadow-[0_0_26px_rgba(56,189,248,0.42)] hover:-translate-y-0.5 focus:outline-none focus:border-[#38BDF8]`}
      >
        {/* Top Rank Header */}
        <div className="flex items-center justify-center gap-1.5 mb-2">
          {rank === 1 ? (
            <Crown className="w-4 h-4 text-[#FACC15] shrink-0" />
          ) : (
            <Medal className="w-4 h-4 shrink-0" style={{ color: style.badgeColor }} />
          )}
          <span
            className="font-pixel text-[11px] font-bold tracking-wider"
            style={{ color: style.badgeColor }}
          >
            {th ? style.labelTh : zh ? style.labelZh : style.labelEn}
          </span>
        </div>

        {/* Pixel Avatar + Frame */}
        <PixelFrame
          frameId={entry.frameId}
          avatarId={entry.avatarId}
          sizeClass={style.frameSize}
        />

        {/* Level */}
        <div className="font-pixel text-[10px] text-[#FACC15] font-bold mt-2 tracking-wide">
          LV. {isSelf && myResolvedLevel !== null ? myResolvedLevel : entry.level}
        </div>

        {/* Display Name + DEV badge + YOU highlight */}
        <div className="w-full mt-0.5 flex items-center justify-center gap-1.5 min-w-0">
          <span className="text-sm font-bold text-white group-hover:text-[#38BDF8] transition-colors truncate">
            {entry.displayName}
          </span>
          {isDevEntry && <DevBadge th={th} zh={zh} />}
        </div>
        {isSelf && (
          <span className="font-pixel text-[10px] text-[#22D3EE] font-bold mt-0.5">
            {th ? '(คุณ / YOU)' : zh ? '(你 / YOU)' : '(YOU)'}
          </span>
        )}

        {/* Equipped Title / Job Role */}
        {titleMeta.id === 'chaos_void' ? (
          <div className="w-full mt-1 flex justify-center min-w-0">
            <ChaosVoidTitle language={language} variant="inline" />
          </div>
        ) : titleMeta.id === 'gratitude_gold' ? (
          <div className="w-full mt-1 flex justify-center min-w-0">
            <GoldShimmerTitle language={language} variant="inline" />
          </div>
        ) : (
          <div
            className="text-[11px] font-medium truncate w-full mt-0.5"
            style={{ color: titleMeta.accentColor }}
          >
            {th ? titleMeta.titleTh : zh ? titleMeta.titleZh : titleMeta.titleEn}
          </div>
        )}

        {/* Score & Smallest Scale OR Event Horizon Rank + RP */}
        {selectedMode === 'event_horizon' ? (
          (() => {
            const snap = getEventHorizonRankSnapshot(entry.ehRankStep ?? 0, entry.ehRp ?? 0);
            return (
              <div className="w-full mt-2.5 pt-2 border-t border-amber-500/30 flex flex-col items-center gap-1">
                <EventHorizonBadge rankStep={snap.rankStep} rp={snap.rp} size="sm" />
                <div className="font-mono-num text-[11px] text-amber-200 font-bold">
                  {snap.rp} / {snap.maxRp} RP
                </div>
              </div>
            );
          })()
        ) : (
          <div className="w-full mt-2.5 pt-2 border-t border-slate-700/70 space-y-0.5">
            <div className="font-mono-num tabular-nums text-base sm:text-lg font-bold text-white leading-tight">
              {entry.bestScore.toLocaleString()}{' '}
              <span className="text-[11px] font-normal text-slate-400">pts</span>
            </div>
            <div className="font-mono-num text-[11px] text-[#38BDF8] truncate">
              {entry.bestScaleLabel}
            </div>
          </div>
        )}

        {/* Inspect Hint */}
        <div className="mt-2 inline-flex items-center gap-1 text-[9px] font-pixel text-slate-500 group-hover:text-[#38BDF8] transition-colors">
          <Eye className="w-3 h-3 shrink-0" />
          <span>{inspectHint}</span>
        </div>
      </button>
    );
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={
        th
          ? 'กระดานผู้นำอันดับโลก Top 50'
          : zh
          ? '全球排行榜 TOP 50'
          : 'Global Leaderboard Top 50'
      }
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 backdrop-blur-xs px-3 sm:px-4 py-4"
    >
      <div className="w-full max-w-4xl bg-[var(--theme-bg-panel)] border-2 border-[var(--theme-accent)] pixel-cta-glow flex flex-col max-h-[93dvh] font-sans overflow-hidden">
        {/* Top Modal Header */}
        <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-4 border-b border-slate-800 shrink-0 bg-[var(--theme-bg-card)]">
          <div className="flex items-center gap-3 min-w-0">
            <Trophy className="w-6 h-6 text-[#FACC15] shrink-0" />
            <div className="min-w-0">
              <h3 className="font-pixel text-sm sm:text-base font-bold text-white tracking-wide truncate">
                {th
                  ? 'อันดับโลก (GLOBAL TOP 50)'
                  : zh
                  ? '全球排行榜 (GLOBAL TOP 50)'
                  : 'GLOBAL LEADERBOARD (TOP 50)'}
              </h3>
              <div className="flex flex-wrap items-center gap-x-2 text-xs text-slate-400 mt-0.5">
                <span
                  className={
                    selectedMode === 'event_horizon'
                      ? 'text-[#FACC15] font-medium'
                      : 'text-[var(--theme-accent)] font-medium'
                  }
                >
                  {selectedMode === 'event_horizon'
                    ? zh
                      ? '事件视界排位 · EVENT HORIZON'
                      : 'EVENT HORIZON RANKED'
                    : selectedMode === 'classic'
                    ? th
                      ? 'CLASSIC (7 ข้อ)'
                      : zh
                      ? '经典模式 (7 题)'
                      : 'CLASSIC (7 Prompts)'
                    : zh
                    ? '量子泡沫 (∞)'
                    : 'QUANTUM FOAM (∞)'}
                </span>
                <span aria-hidden="true">·</span>
                <span className="text-slate-200 truncate">
                  {selectedMode === 'event_horizon'
                    ? th
                      ? 'เรียงตาม Rank / ★ / RP สูงสุด'
                      : zh
                      ? '按段位 · 星数 ★ · 胜点 RP 排序'
                      : 'Sorted by Rank · Stars · RP'
                    : selectedCategory === 'all'
                    ? th
                      ? 'รวมทุกหมวด (All Depths)'
                      : zh
                      ? '全部分类 (All Depths)'
                      : 'All Depths'
                    : th
                    ? activeCategoryMeta.labelTh
                    : zh
                    ? activeCategoryMeta.labelZh
                    : activeCategoryMeta.labelEn}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              disabled={loading}
              onClick={() => void loadLeaderboard()}
              aria-label={th ? 'รีเฟรชอันดับ' : zh ? '刷新排行榜' : 'Refresh leaderboard'}
              title={th ? 'รีเฟรชอันดับ' : zh ? '刷新排行榜' : 'Refresh'}
              className="p-2 bg-[var(--theme-bg-surface)] hover:bg-[var(--theme-bg-hover)] border border-slate-700 text-slate-300 hover:text-[var(--theme-accent)] disabled:opacity-50 transition-colors cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-[var(--theme-accent)]' : ''}`} />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label={zh ? '关闭排行榜' : 'Close'}
              className="p-2 text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Mode & Category Filter Bar */}
        <div className="px-4 sm:px-6 py-3.5 border-b border-slate-800/90 bg-[var(--theme-bg-header)] space-y-3 shrink-0">
          {/* Mode Toggle */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => setSelectedMode('classic')}
              className={`inline-flex items-center justify-center gap-2 py-2.5 px-3 border-2 text-xs font-pixel font-bold tracking-wide transition-colors whitespace-nowrap cursor-pointer ${
                selectedMode === 'classic'
                  ? 'bg-[rgba(var(--theme-glow-rgb),0.18)] border-[var(--theme-accent)] text-white shadow-[0_0_14px_rgba(var(--theme-glow-rgb),0.22)]'
                  : 'bg-[var(--theme-bg-elevated)] border-slate-700 text-slate-400 hover:text-slate-200 hover:border-slate-500'
              }`}
            >
              <Atom
                className={`w-4 h-4 shrink-0 ${
                  selectedMode === 'classic' ? 'text-[var(--theme-accent)]' : 'text-slate-500'
                }`}
              />
              <span>
                {th ? 'CLASSIC (7 ข้อ)' : zh ? '经典模式 (7)' : 'CLASSIC (7)'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setSelectedMode('foam')}
              className={`inline-flex items-center justify-center gap-2 py-2.5 px-3 border-2 text-xs font-pixel font-bold tracking-wide transition-colors whitespace-nowrap cursor-pointer ${
                selectedMode === 'foam'
                  ? 'bg-pink-500/18 border-[#F472B6] text-white shadow-[0_0_14px_rgba(244,114,182,0.22)]'
                  : 'bg-[var(--theme-bg-elevated)] border-slate-700 text-slate-400 hover:text-slate-200 hover:border-slate-500'
              }`}
            >
              <InfinityIcon
                className={`w-4 h-4 shrink-0 ${
                  selectedMode === 'foam' ? 'text-[#F472B6]' : 'text-slate-500'
                }`}
              />
              <span>{zh ? '量子泡沫 (∞)' : 'QUANTUM FOAM (∞)'}</span>
            </button>

            <button
              type="button"
              onClick={() => setSelectedMode('event_horizon')}
              className={`inline-flex items-center justify-center gap-2 py-2.5 px-3 border-2 text-xs font-pixel font-bold tracking-wide transition-colors whitespace-nowrap cursor-pointer ${
                selectedMode === 'event_horizon'
                  ? 'bg-gradient-to-r from-amber-500/20 via-purple-600/20 to-rose-600/20 border-[#FACC15] text-[#FEF08A] shadow-[0_0_16px_rgba(250,204,21,0.28)]'
                  : 'bg-[var(--theme-bg-elevated)] border-slate-700 text-slate-400 hover:text-amber-200 hover:border-amber-500/60'
              }`}
            >
              <Sparkles
                className={`w-4 h-4 shrink-0 ${
                  selectedMode === 'event_horizon' ? 'text-[#FACC15]' : 'text-slate-500'
                }`}
              />
              <span>{zh ? '事件视界排位' : 'EVENT HORIZON RANKED'}</span>
            </button>
          </div>

          {/* Category Filter Strip (Classic & Foam only; Event Horizon locks all scales) */}
          {selectedMode !== 'event_horizon' && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[10px] font-pixel text-slate-400 tracking-wider">
                <span>
                  {th
                    ? `ตัวกรองหมวดหมู่ (${CATEGORIES.filter((c) => c.id !== 'all').length} หมวด)`
                    : zh
                    ? `分类筛选 (${CATEGORIES.filter((c) => c.id !== 'all').length} 类)`
                    : `CATEGORY FILTER (${CATEGORIES.filter((c) => c.id !== 'all').length})`}
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5 max-h-[84px] overflow-y-auto pr-1">
              {CATEGORIES.map((cat) => {
                const active = selectedCategory === cat.id;
                const label =
                  cat.id === 'all'
                    ? th
                      ? 'รวมทุกหมวด (All Depths)'
                      : zh
                      ? '全部分类 (All Depths)'
                      : 'All Depths'
                    : th
                    ? cat.labelTh
                    : zh
                    ? cat.labelZh
                    : cat.labelEn;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`px-2.5 py-1 border text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[var(--theme-accent)] border-[var(--theme-accent)] text-slate-950 font-bold'
                        : 'bg-[var(--theme-bg-elevated)] border-slate-700/90 text-slate-300 hover:border-[var(--theme-accent)]/60 hover:text-white'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
              </div>
            </div>
          )}
        </div>

        {/* Main Scrollable Leaderboard Body */}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-4 sm:px-6 py-4 space-y-5">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-16 gap-3 text-slate-300">
              <div className="w-8 h-8 border-2 border-[var(--theme-accent)] border-t-transparent rounded-full animate-spin" />
              <div className="font-pixel text-xs text-slate-400 tracking-wide">
                {th
                  ? 'กำลังดึงข้อมูลอันดับโลก...'
                  : zh
                  ? '正在扫描全球量子排名...'
                  : 'SCANNING GLOBAL RANKINGS...'}
              </div>
            </div>
          ) : errorState ? (
            <div className="border-2 border-amber-500/60 bg-amber-950/25 p-5 text-center space-y-3 max-w-xl mx-auto my-6">
              <AlertTriangle className="w-8 h-8 text-amber-400 mx-auto" />
              {errorState.kind === 'missing_index' ? (
                <>
                  <div className="font-pixel text-xs sm:text-sm font-bold text-amber-200">
                    {th
                      ? 'ยังไม่ได้สร้าง Firestore Composite Index สำหรับตารางอันดับ'
                      : zh
                      ? '排行榜需要创建 Firestore 复合索引'
                      : 'Firestore Composite Index Required'}
                  </div>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    {th
                      ? 'กรุณาเปิด DevTools Console (F12) เพื่อคลิกลิงก์สร้าง Index อัตโนมัติสำหรับคอลเลกชัน leaderboards (mode, category, bestScore DESC) จากนั้นรอสักครู่แล้วกดลองใหม่'
                      : zh
                      ? '请打开浏览器开发者控制台 (F12) 点击自动创建 leaderboards 集合复合索引 (mode, category, bestScore DESC) 的链接，生效后再点击重试。'
                      : 'Open your browser DevTools Console (F12) to access the direct Firebase Console link for the leaderboards composite index (mode, category, bestScore DESC), then retry once active.'}
                  </p>
                  {errorState.indexUrl && (
                    <div className="text-[11px] font-mono-num text-cyan-300 bg-[#050814] border border-slate-700 p-2 break-all select-all text-left">
                      {errorState.indexUrl}
                    </div>
                  )}
                </>
              ) : errorState.kind === 'quota_exceeded' ? (
                <>
                  <div className="font-pixel text-xs sm:text-sm font-bold text-amber-200">
                    {th
                      ? 'โควตาการใช้งานฐานข้อมูลเต็มชั่วคราว'
                      : zh
                      ? '数据库每日读取配额已满'
                      : 'Database Quota Reached'}
                  </div>
                  <p className="text-xs sm:text-sm text-slate-300">
                    {th
                      ? 'โควตาการอ่านข้อมูลประจำวันของ Firestore เต็มแล้ว และจะรีเซ็ตใหม่ในวันถัดไป'
                      : zh
                      ? 'Firestore 今日读取配额已达上限，将于次日自动重置。'
                      : 'Daily Firestore read quota has been reached and resets the next day.'}
                  </p>
                </>
              ) : (
                <>
                  <div className="font-pixel text-xs sm:text-sm font-bold text-rose-200">
                    {th
                      ? 'ไม่สามารถโหลดกระดานผู้นำได้ในขณะนี้'
                      : zh
                      ? '暂时无法加载排行榜'
                      : 'Could Not Load Leaderboard'}
                  </div>
                  <p className="text-xs sm:text-sm text-slate-300">
                    {th
                      ? 'โปรดตรวจสอบการเชื่อมต่ออินเทอร์เน็ตแล้วลองใหม่อีกครั้ง'
                      : zh
                      ? '请检查网络连接后重试。'
                      : 'Please check your connection and try again.'}
                  </p>
                </>
              )}
              <button
                type="button"
                onClick={() => void loadLeaderboard()}
                className="inline-flex items-center gap-2 px-4 py-2 bg-[#0B172B] hover:bg-[#13264A] border border-[#38BDF8] text-xs font-pixel text-white cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>{th ? 'ลองใหม่' : zh ? '重试' : 'RETRY'}</span>
              </button>
            </div>
          ) : entries.length === 0 ? (
            <div className="border border-slate-800 bg-[#0B172B]/50 py-14 px-4 text-center space-y-2.5">
              <Trophy className="w-10 h-10 text-slate-600 mx-auto" />
              <div className="font-pixel text-xs sm:text-sm text-slate-200">
                {th
                  ? 'ยังไม่มีนักวิจัยติดอันดับในหมวดนี้'
                  : zh
                  ? '该分类暂无上榜研究员'
                  : 'NO RANKED RESEARCHERS YET'}
              </div>
              <p className="text-xs text-slate-400 max-w-md mx-auto">
                {th
                  ? 'ล็อกอินด้วยบัญชี Google แล้วเล่นจบรอบในโหมดและหมวดหมู่นี้เพื่อขึ้นครองอันดับ #1 คนแรก!'
                  : zh
                  ? '使用 Google 账号登录并完成该模式与分类的一局挑战，抢占榜首 #1！'
                  : 'Sign in with Google and complete a run in this mode & category to claim #1!'}
              </p>
            </div>
          ) : (
            <>
              {/* Top 3 Podium Showcase */}
              <section
                aria-label={
                  th ? 'แชมป์ 3 อันดับแรก' : zh ? '前三甲领奖台' : 'Top 3 Podium'
                }
                className="space-y-2.5"
              >
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span className="font-pixel text-[11px] text-[#FACC15] tracking-wider">
                    {th
                      ? 'TOP 3 PODIUM · แชมป์ควอนตัม'
                      : zh
                      ? 'TOP 3 荣耀领奖台'
                      : 'TOP 3 PODIUM'}
                  </span>
                  <span className="font-mono-num flex items-center gap-2">
                    <span className="hidden sm:inline-flex items-center gap-1 text-[10px] text-[#38BDF8]/85">
                      <Eye className="w-3 h-3" />
                      <span>{inspectHint}</span>
                    </span>
                    <span>
                      {entries.length} / 50 {th ? 'นักวิจัย' : zh ? '位研究员' : 'ranked'}
                    </span>
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 items-end gap-3 pt-1">
                  {renderPodiumCard(2)}
                  {renderPodiumCard(1)}
                  {renderPodiumCard(3)}
                </div>
              </section>

              {/* Ranks #4 – #50 Scrollable List */}
              {listEntries.length > 0 && (
                <section
                  aria-label={
                    th ? 'อันดับ 4 ถึง 50' : zh ? '第 4 至 50 名' : 'Ranks 4 to 50'
                  }
                  className="space-y-2"
                >
                  <div className="flex items-center justify-between px-3 text-[11px] text-slate-400 font-pixel">
                    <span>
                      {th ? 'อันดับ 4 – 50' : zh ? '第 #4 – #50 名' : 'RANKS #4 – #50'}
                    </span>
                    <span>
                      {selectedMode === 'event_horizon'
                        ? th
                          ? 'ยศ / ดาว ★ / แต้ม RP'
                          : zh
                          ? '段位 / 星数 ★ / RP'
                          : 'RANK / STARS / RP'
                        : th
                        ? 'คะแนน / สเกลเล็กสุด'
                        : zh
                        ? '总分 / 最小尺度'
                        : 'SCORE / SMALLEST SCALE'}
                    </span>
                  </div>

                  <div className="max-h-[420px] overflow-y-auto pr-1 space-y-1.5 border border-slate-800/80 bg-[#050C1B]/65 p-2">
                    {listEntries.map((entry, idx) => {
                      const rankNum = idx + 4;
                      const isSelf = Boolean(currentUid && entry.uid === currentUid);
                      const isDevEntry = Boolean(entry.isAdmin || (isAdmin && isSelf));
                      const titleMeta = getTitleMeta(entry.equippedTitle);
                      const ehSnap =
                        selectedMode === 'event_horizon'
                          ? getEventHorizonRankSnapshot(entry.ehRankStep ?? 0, entry.ehRp ?? 0)
                          : null;

                      return (
                        <button
                          key={entry.id}
                          type="button"
                          title={inspectHint}
                          onClick={() => setInspectedTarget({ entry, isDev: isDevEntry })}
                          className={`w-full text-left flex items-center justify-between gap-3 px-3 py-2 transition-all cursor-pointer group ${
                            isSelf
                              ? 'border-2 border-[#22D3EE] bg-cyan-500/12 shadow-[0_0_16px_rgba(34,211,238,0.28)] hover:border-[#38BDF8] hover:shadow-[0_0_22px_rgba(56,189,248,0.45)]'
                              : 'border border-slate-800/90 bg-[#0B172B]/85 hover:border-[#38BDF8] hover:bg-[#10213F] hover:shadow-[0_0_16px_rgba(56,189,248,0.28)]'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                            <span
                              className={`font-pixel text-xs tabular-nums w-8 text-right shrink-0 ${
                                isSelf ? 'text-[#22D3EE] font-bold' : 'text-slate-400'
                              }`}
                            >
                              #{rankNum}
                            </span>

                            <PixelFrame
                              frameId={entry.frameId}
                              avatarId={entry.avatarId}
                              sizeClass="w-10 h-10"
                            />

                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                                {ehSnap && (
                                  <EventHorizonBadge
                                    rankStep={ehSnap.rankStep}
                                    rp={ehSnap.rp}
                                    size="xs"
                                    showText={false}
                                  />
                                )}
                                <span className="text-xs sm:text-sm font-bold text-white group-hover:text-[#38BDF8] transition-colors truncate">
                                  {entry.displayName}
                                </span>
                                {isDevEntry && <DevBadge th={th} zh={zh} />}
                                {isSelf && (
                                  <span className="font-pixel text-[10px] text-[#22D3EE] font-bold whitespace-nowrap shrink-0">
                                    {th ? '(คุณ / YOU)' : zh ? '(你 / YOU)' : '(YOU)'}
                                  </span>
                                )}
                              </div>
                              <div className="flex items-center gap-2 text-[11px] min-w-0">
                                <span className="font-pixel text-[10px] text-[#FACC15] shrink-0">
                                  LV. {isSelf && myResolvedLevel !== null ? myResolvedLevel : entry.level}
                                </span>
                                <span aria-hidden="true" className="text-slate-600">
                                  ·
                                </span>
                                {titleMeta.id === 'chaos_void' ? (
                                  <ChaosVoidTitle language={language} variant="inline" />
                                ) : titleMeta.id === 'gratitude_gold' ? (
                                  <GoldShimmerTitle language={language} variant="inline" />
                                ) : (
                                  <span
                                    className="truncate"
                                    style={{ color: titleMeta.accentColor }}
                                  >
                                    {th
                                      ? titleMeta.titleTh
                                      : zh
                                      ? titleMeta.titleZh
                                      : titleMeta.titleEn}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-3 shrink-0">
                            <span className="hidden sm:inline-flex items-center gap-1 px-1.5 py-0.5 bg-[#050C1B] border border-slate-700/80 group-hover:border-[#38BDF8]/85 text-[9px] font-pixel text-slate-400 group-hover:text-[#38BDF8] transition-colors shrink-0">
                              <Eye className="w-2.5 h-2.5" />
                              <span>{inspectShortTag}</span>
                            </span>

                            <div className="text-right shrink-0">
                              {ehSnap ? (
                                <>
                                  <div className="flex justify-end">
                                    <EventHorizonBadge
                                      rankStep={ehSnap.rankStep}
                                      rp={ehSnap.rp}
                                      size="xs"
                                    />
                                  </div>
                                  <div className="font-mono-num text-[11px] text-amber-200 whitespace-nowrap mt-0.5">
                                    {ehSnap.rp} / {ehSnap.maxRp} RP
                                  </div>
                                </>
                              ) : (
                                <>
                                  <div className="font-mono-num tabular-nums text-xs sm:text-sm font-bold text-white">
                                    {entry.bestScore.toLocaleString()}{' '}
                                    <span className="text-[10px] font-normal text-slate-400">pts</span>
                                  </div>
                                  <div className="font-mono-num text-[11px] text-[#38BDF8] whitespace-nowrap">
                                    {entry.bestScaleLabel}
                                  </div>
                                </>
                              )}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </section>
              )}
            </>
          )}
        </div>

        {/* My Rank Sticky Bar (Pinned Bottom Footer) */}
        <div className="shrink-0 bg-[var(--theme-bg-pill)] border-t-2 border-[var(--theme-accent)]/55 px-4 sm:px-6 py-3">
          {!currentUid ? (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-xs sm:text-sm font-bold text-white">
                  {th
                    ? 'ยังไม่ได้เข้าสู่ระบบ (โหมดผู้เยี่ยมชม)'
                    : zh
                    ? '尚未登录（访客模式）'
                    : 'Playing as Guest — Not Ranked Yet'}
                </div>
                <div className="text-xs text-slate-400">
                  {th
                    ? 'ล็อกอินด้วยบัญชี Google เพื่อบันทึกสถิติส่วนตัวและติดอันดับโลก Top 50'
                    : zh
                    ? '使用 Google 账号登录即可保存个人战绩并冲击全球 Top 50 排行榜。'
                    : 'Sign in with Google to save Personal Bests and compete in the Global Top 50.'}
                </div>
              </div>
              <button
                type="button"
                disabled={authBusy}
                onClick={onPlayerLogin}
                className="inline-flex items-center gap-2 px-4 py-2 bg-[#0B172B] hover:bg-[#13264A] disabled:opacity-50 border-2 border-[#A855F7] hover:border-[#38BDF8] text-xs font-pixel text-white whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LogIn className="w-4 h-4 text-[#C084FC]" />
                <span>
                  {authBusy
                    ? th
                      ? 'กำลังเข้าสู่ระบบ...'
                      : zh
                      ? '正在登录...'
                      : 'SIGNING IN...'
                    : th
                    ? 'เข้าสู่ระบบ Google'
                    : zh
                    ? '使用 Google 登录'
                    : 'GOOGLE SIGN IN'}
                </span>
              </button>
            </div>
          ) : myTop50Entry ? (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <PixelFrame
                  frameId={researcherProfile?.selectedFrame ?? myTop50Entry.frameId}
                  avatarId={researcherProfile?.selectedAvatar ?? myTop50Entry.avatarId}
                  sizeClass="w-10 h-10"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-pixel text-xs text-[#22D3EE] font-bold">
                      {th
                        ? `อันดับของคุณ: #${myTop50Index + 1}`
                        : zh
                        ? `你的当前排名: #${myTop50Index + 1}`
                        : `YOUR RANK: #${myTop50Index + 1}`}
                    </span>
                    <span className="font-pixel text-[10px] text-[#FACC15]">
                      LV. {myResolvedLevel ?? myTop50Entry.level}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="text-xs text-slate-300 truncate">
                      {researcherProfile?.displayName ?? myTop50Entry.displayName}
                    </span>
                    {(myTop50Entry.isAdmin || isAdmin) && <DevBadge th={th} zh={zh} />}
                  </div>
                </div>
              </div>
              <div className="text-right shrink-0 ml-auto">
                {selectedMode === 'event_horizon' ? (
                  (() => {
                    const snap = getEventHorizonRankSnapshot(
                      myTop50Entry.ehRankStep ?? 0,
                      myTop50Entry.ehRp ?? 0
                    );
                    return (
                      <>
                        <EventHorizonBadge rankStep={snap.rankStep} rp={snap.rp} size="xs" />
                        <div className="font-mono-num text-[11px] text-amber-200 mt-0.5">
                          {snap.rp} / {snap.maxRp} RP
                        </div>
                      </>
                    );
                  })()
                ) : (
                  <>
                    <div className="font-mono-num tabular-nums text-sm font-bold text-white">
                      {myTop50Entry.bestScore.toLocaleString()}{' '}
                      <span className="text-[11px] font-normal text-slate-400">pts</span>
                    </div>
                    <div className="font-mono-num text-[11px] text-[#38BDF8]">
                      {myTop50Entry.bestScaleLabel}
                    </div>
                  </>
                )}
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                {researcherProfile && (
                  <PixelFrame
                    frameId={researcherProfile.selectedFrame}
                    avatarId={researcherProfile.selectedAvatar}
                    sizeClass="w-10 h-10"
                  />
                )}
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-pixel text-xs text-slate-200 font-bold">
                      {th
                        ? 'อันดับของคุณ: ยังไม่ติด Top 50'
                        : zh
                        ? '你的当前排名: 暂未进入 Top 50'
                        : 'YOUR RANK: NOT IN TOP 50'}
                    </span>
                    {researcherProfile && (
                      <span className="font-pixel text-[10px] text-[#FACC15]">
                        LV. {myResolvedLevel ?? researcherProfile.level}
                      </span>
                    )}
                    {isAdmin && <DevBadge th={th} zh={zh} />}
                  </div>
                  <div className="text-xs text-slate-400 truncate">
                    {myExternalEntry
                      ? th
                        ? 'ทำคะแนนให้สูงขึ้นเพื่อแซงเข้าสู่ Top 50!'
                        : zh
                        ? '继续刷新个人最佳成绩，冲入全球 Top 50！'
                        : 'Beat your personal best to break into the Top 50!'
                      : th
                      ? 'ยังไม่มีสถิติในโหมดและหมวดหมู่นี้ — ลองเล่นจบรอบแรกเลย!'
                      : zh
                      ? '你在该模式与分类下暂无成绩，完成一局即可上榜！'
                      : 'No record in this mode & category yet — finish a run to rank!'}
                  </div>
                </div>
              </div>
              {myExternalEntry && (
                <div className="text-right shrink-0 ml-auto">
                  {selectedMode === 'event_horizon' ? (
                    (() => {
                      const snap = getEventHorizonRankSnapshot(
                        myExternalEntry.ehRankStep ?? 0,
                        myExternalEntry.ehRp ?? 0
                      );
                      return (
                        <>
                          <EventHorizonBadge rankStep={snap.rankStep} rp={snap.rp} size="xs" />
                          <div className="font-mono-num text-[11px] text-amber-200 mt-0.5">
                            {snap.rp} / {snap.maxRp} RP
                          </div>
                        </>
                      );
                    })()
                  ) : (
                    <>
                      <div className="font-mono-num tabular-nums text-sm font-bold text-white">
                        {myExternalEntry.bestScore.toLocaleString()}{' '}
                        <span className="text-[11px] font-normal text-slate-400">pts</span>
                      </div>
                      <div className="font-mono-num text-[11px] text-[#38BDF8]">
                        {myExternalEntry.bestScaleLabel}
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Developer Benchmark Footnote Strip */}
        <div className="shrink-0 bg-[var(--theme-bg-deep)] border-t border-slate-800/90 px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
          <div className="flex items-center gap-2">
            <Terminal className="w-3.5 h-3.5 text-[#FACC15] shrink-0" />
            <span>
              {th
                ? 'รายชื่อที่มีป้ายกำกับ [DEV] คือบัญชีผู้พัฒนาเกม (Developer Benchmark)'
                : zh
                ? '带有 [DEV] 徽章的条目为游戏开发者基准账号 (Developer Benchmark)。'
                : 'Entries tagged [DEV] belong to the game developer (Developer Benchmark).'}
            </span>
          </div>
          <span className="inline-flex items-center gap-1 text-[var(--theme-accent)] font-pixel text-[10px]">
            <Eye className="w-3 h-3 shrink-0" />
            <span>{inspectHint}</span>
          </span>
        </div>
      </div>

      {inspectedTarget && (
        <PublicResearcherModal
          language={language}
          entry={inspectedTarget.entry}
          isDev={inspectedTarget.isDev}
          ownProfile={
            currentUid && inspectedTarget.entry.uid === currentUid
              ? researcherProfile
              : null
          }
          onClose={() => setInspectedTarget(null)}
        />
      )}
    </div>
  );
};
