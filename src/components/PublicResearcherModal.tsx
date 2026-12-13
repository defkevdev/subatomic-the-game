import React, { useEffect, useState } from 'react';
import { Award, Eye, Lock, Sparkles, Trophy, X } from 'lucide-react';
import { ALL_PROMPTS, CATEGORIES } from '../data/prompts';
import type { LeaderboardEntry } from '../lib/leaderboard';
import { fetchPublicResearcherProfile } from '../services/researcherService';
import {
  AchievementBranch,
  Language,
  ResearcherProfile,
  TrophyId,
} from '../types/game';
import { getEventHorizonRankSnapshot } from '../utils/eventHorizonRank';
import {
  ACHIEVEMENTS,
  ALL_TROPHY_ORDER,
  APEX_TROPHIES,
  isApexTrophyId,
  isApexTrophyUnlocked,
} from '../utils/progression';
import { QUANTUM_RANKS, QuantumRankId } from '../utils/quantumRank';
import { formatQuantumScale } from '../utils/quantumScale';
import {
  formatResearcherIdCode,
  getLevelStateFromTotalXp,
  getTitleMeta,
  MAX_RESEARCHER_LEVEL,
} from '../utils/researcherProfile';
import { AchievementBadge } from './AchievementBadge';
import { EventHorizonBadge } from './EventHorizonBadge';
import { PixelFrame } from './PixelFrame';
import { QuantumTrophy } from './QuantumTrophy';
import { ResearcherShowcase } from './ResearcherShowcase';

interface PublicResearcherModalProps {
  language: Language;
  entry: LeaderboardEntry;
  isDev: boolean;
  ownProfile?: ResearcherProfile | null;
  onClose: () => void;
}

type PublicProfileTab = 'overview' | 'event_horizon' | 'vault';

export const PublicResearcherModal: React.FC<PublicResearcherModalProps> = ({
  language,
  entry,
  isDev,
  ownProfile,
  onClose,
}) => {
  const th = language === 'th';
  const zh = language === 'zh';

  const [activeTab, setActiveTab] = useState<PublicProfileTab>('overview');
  const [achievementFilter, setAchievementFilter] = useState<'all' | AchievementBranch>('all');
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<ResearcherProfile | null>(null);
  const [isFallbackOnly, setIsFallbackOnly] = useState(false);

  useEffect(() => {
    let cancelled = false;

    if (ownProfile && ownProfile.uid === entry.uid) {
      setProfile(ownProfile);
      setIsFallbackOnly(false);
      setLoading(false);
      return;
    }

    setLoading(true);
    setActiveTab('overview');
    setAchievementFilter('all');

    void fetchPublicResearcherProfile(entry).then((res) => {
      if (cancelled) return;
      setProfile(res.profile);
      setIsFallbackOnly(res.isFallbackOnly);
      setLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [entry, ownProfile]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [onClose]);

  const researcherCode = formatResearcherIdCode(entry.uid);
  const activeProfile = profile;
  const titleMeta = getTitleMeta(activeProfile?.equippedTitle ?? entry.equippedTitle);

  const levelState = getLevelStateFromTotalXp(activeProfile?.xp ?? 0);
  const displayLevel = activeProfile ? levelState.level : entry.level;
  const bestExponent = activeProfile
    ? Math.max(
        activeProfile.stats.bestClassicExponent,
        activeProfile.stats.bestEndlessExponent
      )
    : 0;
  const bestScaleFmt = formatQuantumScale(bestExponent);

  const currentEhRankStep = activeProfile?.ehRankStep ?? entry.ehRankStep ?? 0;
  const currentEhRp = activeProfile?.ehRp ?? entry.ehRp ?? 0;
  const peakEhRankStep = activeProfile?.ehPeakRankStep ?? currentEhRankStep;
  const currentEhSnap = getEventHorizonRankSnapshot(currentEhRankStep, currentEhRp);
  const peakEhSnap = getEventHorizonRankSnapshot(peakEhRankStep, 0);

  const ehRunsCount = activeProfile?.ehRuns ?? entry.ehRuns ?? 0;
  const ehBestCorrect = activeProfile?.ehBestCorrect ?? 0;
  const ehTotalAns = activeProfile?.ehTotalAnswers ?? 0;
  const ehTotalCor = activeProfile?.ehTotalCorrect ?? 0;
  const ehTotalDur = activeProfile?.ehTotalDurationSec ?? 0;
  const ehAvgSpeed = ehTotalAns > 0 ? Number((ehTotalDur / ehTotalAns).toFixed(1)) : 0.0;
  const ehAccuracy = ehTotalAns > 0 ? Math.round((ehTotalCor / ehTotalAns) * 100) : 0;
  const ehRunsHistory = (activeProfile?.recentRuns ?? []).filter(
    (r) => r.mode === 'event_horizon'
  );

  const masteryEntries = CATEGORIES.filter((c) => c.id !== 'all')
    .map((cat) => {
      const stat = activeProfile?.categoryStats?.[cat.id];
      return {
        cat,
        runs: stat?.runs ?? 0,
        totalPoints: stat?.totalPoints ?? 0,
      };
    })
    .sort((a, b) => b.totalPoints - a.totalPoints);

  const maxCategoryPoints = Math.max(100, ...masteryEntries.map((m) => m.totalPoints));

  const isTrophyUnlocked = (trophyId: TrophyId): boolean => {
    if (!activeProfile) return false;
    return isApexTrophyId(trophyId)
      ? isApexTrophyUnlocked(trophyId, activeProfile)
      : activeProfile.unlockedRanks.includes(trophyId);
  };

  const unlockedTrophyCount = activeProfile
    ? ALL_TROPHY_ORDER.filter(isTrophyUnlocked).length
    : 0;

  const unlockedAchievementIds = new Set<string>(activeProfile?.unlockedAchievements ?? []);
  if (activeProfile) {
    for (const ach of ACHIEVEMENTS) {
      if (ach.isConditionMet(activeProfile)) {
        unlockedAchievementIds.add(ach.id);
      }
    }
  }
  const unlockedAchievementCount = unlockedAchievementIds.size;
  const filteredAchievements =
    achievementFilter === 'all'
      ? ACHIEVEMENTS
      : ACHIEVEMENTS.filter((a) => a.branch === achievementFilter);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={
        th
          ? `โปรไฟล์สาธารณะของ ${entry.displayName}`
          : zh
          ? `${entry.displayName} 的公开研究员档案`
          : `Public Researcher Profile: ${entry.displayName}`
      }
      onClick={onClose}
      className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/90 backdrop-blur-xs px-3 sm:px-4 py-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl bg-[#071122] border-2 p-4 sm:p-6 pixel-cta-glow flex flex-col gap-4 max-h-[93dvh] font-sans"
        style={{ borderColor: titleMeta.accentColor }}
      >
        {/* Top Lab Pass Header Bar */}
        <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <Eye className="w-5 h-5 text-[#38BDF8] shrink-0" />
            <div className="min-w-0">
              <div className="flex items-center gap-2 min-w-0">
                <h3 className="font-pixel text-sm sm:text-base font-bold text-white truncate">
                  {th
                    ? 'โปรไฟล์นักวิจัยควอนตัม'
                    : zh
                    ? '公开量子研究员档案卡'
                    : 'PUBLIC RESEARCHER ID CARD'}
                </h3>
                <span className="px-1.5 py-0.5 bg-[#050C1B] border border-[#38BDF8]/60 font-pixel text-[9px] text-[#38BDF8] tracking-wider uppercase shrink-0">
                  {th ? 'ดูอย่างเดียว' : zh ? '只读' : 'READ-ONLY'}
                </span>
              </div>
              <div className="font-mono-num text-[11px] text-[#38BDF8] tracking-wider truncate">
                {zh
                  ? `研究员编号: ${researcherCode}`
                  : `RESEARCHER ID: ${researcherCode}`}
                {isFallbackOnly &&
                  (th
                    ? ' · แสดงข้อมูลพื้นฐานจากอันดับโลก'
                    : zh
                    ? ' · 排行榜基础档案'
                    : ' · LEADERBOARD SNAPSHOT')}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={th ? 'ปิดหน้าต่างโปรไฟล์' : zh ? '关闭档案' : 'Close profile'}
            className="p-1.5 text-slate-400 hover:text-white transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {loading || !activeProfile ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3 text-slate-300">
            <div className="w-9 h-9 border-2 border-[#38BDF8] border-t-transparent rounded-full animate-spin" />
            <div className="font-pixel text-xs text-[#38BDF8] tracking-wider">
              {th
                ? `กำลังดึงข้อมูลนักวิจัย ${entry.displayName}...`
                : zh
                ? `正在读取 ${entry.displayName} 的研究员档案...`
                : `INSPECTING ${entry.displayName.toUpperCase()}...`}
            </div>
          </div>
        ) : (
          <>
            {/* Hero Researcher Card Identity Strip (Read-Only) */}
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 bg-[#0B172B]/85 border border-slate-700/80 p-4 shrink-0">
              <div className="flex flex-col items-center shrink-0">
                <PixelFrame
                  frameId={activeProfile.selectedFrame}
                  avatarId={activeProfile.selectedAvatar}
                  sizeClass="w-24 h-24"
                />
              </div>

              <div className="flex-1 w-full min-w-0 space-y-2 text-center sm:text-left">
                {/* Display Name + [DEV] + Event Horizon Badge */}
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                  <h4 className="text-lg sm:text-xl font-bold text-white truncate max-w-full">
                    {activeProfile.displayName}
                  </h4>
                  {isDev && (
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
                  )}
                  <EventHorizonBadge rankStep={currentEhRankStep} rp={currentEhRp} size="sm" />
                </div>

                {/* Equipped Title (Read-Only) */}
                <div
                  className="text-xs sm:text-sm font-semibold"
                  style={{ color: titleMeta.accentColor }}
                >
                  {th
                    ? `${titleMeta.titleTh} · ${titleMeta.titleEn}`
                    : zh
                    ? `${titleMeta.titleZh} · ${titleMeta.titleEn}`
                    : titleMeta.titleEn}
                </div>

                {/* Level & XP Progress Bar */}
                <div className="space-y-1 pt-1">
                  <div className="flex items-center justify-between text-xs font-mono-num">
                    <span className="font-pixel text-[#FACC15] font-bold">
                      LV. {displayLevel} / {MAX_RESEARCHER_LEVEL}
                    </span>
                    <span className="text-slate-300">
                      {levelState.isMaxLevel
                        ? 'MAX LEVEL 333'
                        : `${levelState.currentLevelXp.toLocaleString()} / ${levelState.requiredForNext.toLocaleString()} XP`}
                    </span>
                  </div>
                  <div className="w-full h-3 bg-[#050814] border border-slate-700 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[#38BDF8] via-[#A855F7] to-[#FACC15] transition-all duration-500"
                      style={{ width: `${Math.max(2, levelState.progressPct)}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Pinned Showcase 3-Slot Strip (Read-Only, Hover/Click to inspect) */}
            <ResearcherShowcase language={language} profile={activeProfile} readOnly />

            {/* Main Public Tabs */}
            <div className="flex flex-wrap items-center justify-between gap-2 shrink-0">
              <div className="inline-flex p-1 bg-[#0B172B] border border-slate-700/70 gap-1 overflow-x-auto max-w-full">
                <button
                  type="button"
                  onClick={() => setActiveTab('overview')}
                  className={`px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    activeTab === 'overview'
                      ? 'bg-[#38BDF8]/20 text-[#38BDF8] border border-[#38BDF8]/50'
                      : 'text-slate-400 hover:text-slate-200 border border-transparent'
                  }`}
                >
                  {th ? 'สถิติ & ความถนัด' : zh ? '统计与专精领域' : 'Stats & Mastery'}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('event_horizon')}
                  className={`px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    activeTab === 'event_horizon'
                      ? 'bg-amber-500/20 text-[#FEF08A] border border-[#FACC15]/60'
                      : 'text-slate-400 hover:text-slate-200 border border-transparent'
                  }`}
                >
                  {th
                    ? 'EVENT HORIZON (จัดอันดับ)'
                    : zh
                    ? '事件视界排位战绩'
                    : 'Event Horizon Ranked'}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('vault')}
                  className={`px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    activeTab === 'vault'
                      ? 'bg-[#38BDF8]/20 text-[#38BDF8] border border-[#38BDF8]/50'
                      : 'text-slate-400 hover:text-slate-200 border border-transparent'
                  }`}
                >
                  {th
                    ? `ถ้วยรางวัล (${unlockedTrophyCount}/14) & เหรียญตรา`
                    : zh
                    ? `奖杯 (${unlockedTrophyCount}/14) 与成就徽章`
                    : `Vault (${unlockedTrophyCount}/14)`}
                </button>
              </div>
            </div>

            {/* Scrollable Tab Content */}
            <div className="flex-1 min-h-[200px] overflow-y-auto pr-1 space-y-4">
              {activeTab === 'overview' ? (
                <>
                  {/* 4 Core Stat Cards */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    <div className="bg-[#0B172B]/90 border border-slate-800 px-3 py-2.5">
                      <div className="text-[11px] text-slate-400">
                        {th ? 'สเกลเล็กที่สุด' : zh ? '触及最小尺度' : 'Smallest Scale'}
                      </div>
                      <div className="font-mono-num text-base font-bold text-[#38BDF8] mt-0.5">
                        {bestExponent > 0
                          ? bestScaleFmt.shortText
                          : entry.mode !== 'event_horizon' && entry.bestScaleLabel
                          ? entry.bestScaleLabel
                          : '1 km'}
                      </div>
                    </div>
                    <div className="bg-[#0B172B]/90 border border-slate-800 px-3 py-2.5">
                      <div className="text-[11px] text-slate-400">
                        {th ? 'ระดับ Planck สะสม' : zh ? '普朗克命中' : 'Planck Hits'}
                      </div>
                      <div className="font-mono-num text-base font-bold text-[#FACC15] mt-0.5">
                        {activeProfile.stats.totalPlanckHits}
                      </div>
                    </div>
                    <div className="bg-[#0B172B]/90 border border-slate-800 px-3 py-2.5">
                      <div className="text-[11px] text-slate-400">
                        {th ? 'จำนวนรอบที่ทดลอง' : zh ? '实验总场次' : 'Total Runs'}
                      </div>
                      <div className="font-mono-num text-base font-bold text-[#F472B6] mt-0.5">
                        {activeProfile.stats.totalRuns}
                      </div>
                    </div>
                    <div className="bg-[#0B172B]/90 border border-slate-800 px-3 py-2.5">
                      <div className="text-[11px] text-slate-400">
                        {th ? 'โจทย์ที่ค้นพบ' : zh ? '已探索题目' : 'Explored'}
                      </div>
                      <div className="font-mono-num text-base font-bold text-emerald-400 mt-0.5">
                        {activeProfile.seenPromptIds.length}/{ALL_PROMPTS.length}
                      </div>
                    </div>
                  </div>

                  {/* Category Mastery Bars (18 Categories) */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs font-semibold text-slate-300">
                      <span>
                        {th
                          ? `ความถนัดแยกตามหมวดหมู่ (${masteryEntries.length} หมวด)`
                          : zh
                          ? `各分类专精程度 (${masteryEntries.length} 类)`
                          : `Category Mastery (${masteryEntries.length})`}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {masteryEntries.map(({ cat, runs, totalPoints }) => {
                        const pct =
                          totalPoints > 0
                            ? Math.max(8, Math.round((totalPoints / maxCategoryPoints) * 100))
                            : 0;
                        return (
                          <div
                            key={cat.id}
                            className="bg-[#0B172B]/75 border border-slate-800 px-3 py-2 space-y-1"
                          >
                            <div className="flex items-center justify-between text-xs">
                              <span className="text-slate-200 font-medium truncate">
                                {th ? cat.labelTh : zh ? cat.labelZh : cat.labelEn}
                              </span>
                              <span className="font-mono-num text-[11px] text-slate-400 shrink-0">
                                {runs > 0
                                  ? `${totalPoints.toLocaleString()} pts (${runs})`
                                  : th
                                  ? 'ยังไม่เคยเล่น'
                                  : zh
                                  ? '尚未涉足'
                                  : '0 pts'}
                              </span>
                            </div>
                            <div className="w-full h-1.5 bg-[#050814] overflow-hidden">
                              <div
                                className="h-full bg-gradient-to-r from-[#38BDF8] to-[#A855F7]"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </>
              ) : activeTab === 'event_horizon' ? (
                <>
                  {/* Dark Luxury Event Horizon Ranked Card */}
                  <div className="bg-gradient-to-br from-[#0D0718] via-[#090412] to-[#150D2A] border-2 border-[#FACC15]/70 p-4 sm:p-5 shadow-[0_0_35px_rgba(250,204,21,0.22)] space-y-4">
                    <div className="flex items-center justify-between border-b border-purple-500/30 pb-3">
                      <div className="flex items-center gap-2.5">
                        <Sparkles className="w-5 h-5 text-[#FACC15]" />
                        <div>
                          <div className="font-pixel text-xs tracking-widest text-amber-300">
                            {zh ? '事件视界 · EVENT HORIZON 排位' : 'EVENT HORIZON RANKED'}
                          </div>
                          <div className="text-xs text-slate-300">
                            {th
                              ? 'โหมดจัดอันดับพิเศษ 15 วินาที สังเคราะห์ด้วย AI'
                              : zh
                              ? '特殊排位模式 · 15 秒极速判定 · AI 实时出题'
                              : 'Special Ranked Mode · 15s Limit'}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-[11px] text-purple-300 font-pixel">
                          {th ? 'ยศสูงสุดตลอดกาล' : zh ? '历史最高段位' : 'PEAK RANK'}
                        </div>
                        <div className="font-pixel text-xs sm:text-sm font-bold text-[#FACC15]">
                          {peakEhSnap.displayLabel}
                        </div>
                      </div>
                    </div>

                    {/* Current Rank & RP Progress */}
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-[#0A0412]/80 border border-purple-500/40 p-4">
                      <div className="flex items-center gap-3">
                        <EventHorizonBadge rankStep={currentEhRankStep} rp={currentEhRp} size="lg" />
                      </div>
                      <div className="flex-1 w-full max-w-sm space-y-1.5">
                        <div className="flex items-center justify-between text-xs font-mono-num">
                          <span className="font-pixel text-amber-200">
                            {currentEhSnap.displayLabel}
                          </span>
                          <span className="text-slate-300">
                            {currentEhSnap.rp} / {currentEhSnap.maxRp} RP
                          </span>
                        </div>
                        <div className="w-full h-3 bg-[#050814] border border-amber-500/40 overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-[#C084FC] via-[#F59E0B] to-[#FACC15] transition-all duration-500"
                            style={{ width: `${Math.max(2, currentEhSnap.progressPct)}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* 4 Stat Cards */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    <div className="bg-[#0A0412]/90 border border-purple-500/40 px-3 py-2.5">
                      <div className="text-[11px] text-purple-300">
                        {th ? 'รอบที่เล่น' : zh ? '排位场次' : 'Matches Played'}
                      </div>
                      <div className="font-mono-num text-base font-bold text-[#FACC15] mt-0.5">
                        {ehRunsCount}
                      </div>
                    </div>
                    <div className="bg-[#0A0412]/90 border border-purple-500/40 px-3 py-2.5">
                      <div className="text-[11px] text-purple-300">
                        {th ? 'ผลงานดีที่สุด' : zh ? '最佳战绩' : 'Best Run'}
                      </div>
                      <div className="font-mono-num text-base font-bold text-[#38BDF8] mt-0.5">
                        {ehBestCorrect} / 20 Qs
                      </div>
                    </div>
                    <div className="bg-[#0A0412]/90 border border-purple-500/40 px-3 py-2.5">
                      <div className="text-[11px] text-purple-300">
                        {th ? 'ความเร็วเฉลี่ย' : zh ? '平均作答耗时' : 'Avg. Speed'}
                      </div>
                      <div className="font-mono-num text-base font-bold text-[#C084FC] mt-0.5">
                        {ehAvgSpeed}s
                      </div>
                    </div>
                    <div className="bg-[#0A0412]/90 border border-purple-500/40 px-3 py-2.5">
                      <div className="text-[11px] text-purple-300">
                        {th ? 'ความแม่นยำ' : zh ? '准确率' : 'Accuracy'}
                      </div>
                      <div className="font-mono-num text-base font-bold text-emerald-400 mt-0.5">
                        {ehAccuracy}%
                      </div>
                    </div>
                  </div>

                  {/* Recent Event Horizon Match History */}
                  <div className="space-y-2">
                    <div className="text-xs font-semibold text-purple-200">
                      {th
                        ? 'ประวัติการเล่น EVENT HORIZON ล่าสุด'
                        : zh
                        ? '近期事件视界排位战绩'
                        : 'Recent Event Horizon Match History'}
                    </div>
                    {ehRunsHistory.length === 0 ? (
                      <div className="text-xs text-slate-400 py-6 text-center border border-purple-500/30 bg-[#0A0412]/50">
                        {th
                          ? 'ยังไม่มีประวัติการเล่นโหมด EVENT HORIZON'
                          : zh
                          ? '暂无事件视界排位记录'
                          : 'No Event Horizon matches recorded yet.'}
                      </div>
                    ) : (
                      <div className="space-y-1.5">
                        {ehRunsHistory.map((run) => {
                          const netRp = run.ehNetRp ?? 0;
                          const correct = run.ehCorrectCount ?? run.promptsCount;
                          return (
                            <div
                              key={run.id}
                              className="flex items-center justify-between gap-3 bg-[#0A0412] border border-purple-500/30 px-3.5 py-2.5 text-xs"
                            >
                              <div>
                                <div className="font-medium text-white">
                                  {th
                                    ? 'การแข่งขัน EVENT HORIZON'
                                    : zh
                                    ? '事件视界排位赛'
                                    : 'Event Horizon Ranked Run'}
                                </div>
                                <div className="font-mono-num text-[11px] text-slate-400">
                                  {new Date(run.dateIso).toLocaleString()} · {correct} /{' '}
                                  {run.promptsCount}{' '}
                                  {th ? 'ข้อ' : zh ? '题命中' : 'correct'}
                                </div>
                              </div>
                              <div className="text-right">
                                <div
                                  className={`font-mono-num font-bold text-sm ${
                                    netRp >= 0 ? 'text-[#FACC15]' : 'text-rose-400'
                                  }`}
                                >
                                  {netRp >= 0 ? `+${netRp} RP` : `${netRp} RP`}
                                </div>
                                <div className="text-[10px] text-slate-400 uppercase">
                                  {run.overallTier}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <>
                  {/* Trophy Vault (14 Trophies — Read-Only) */}
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-200">
                      <div className="flex items-center gap-2">
                        <Trophy className="w-4 h-4 text-[#FACC15]" />
                        <span>
                          {th
                            ? `ตู้โชว์ถ้วยรางวัล (Trophy Vault · ${unlockedTrophyCount}/14)`
                            : zh
                            ? `量子奖杯陈列柜（${unlockedTrophyCount}/14）`
                            : `Trophy Vault (${unlockedTrophyCount}/14)`}
                        </span>
                      </div>
                      <span className="font-mono-num text-[11px] text-[#38BDF8]">
                        {Math.round((unlockedTrophyCount / 14) * 100)}%
                      </span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      {ALL_TROPHY_ORDER.map((rId) => {
                        const apex = isApexTrophyId(rId);
                        const apexMeta = apex ? APEX_TROPHIES[rId] : null;
                        const rankInfo = !apex ? QUANTUM_RANKS[rId as QuantumRankId] : null;
                        const unlocked = isTrophyUnlocked(rId);
                        const accent = apexMeta ? apexMeta.color : rankInfo!.color;
                        const titleEn = apexMeta ? apexMeta.titleEn : rankInfo!.titleEn;
                        const subLabel = apexMeta
                          ? unlocked
                            ? th
                              ? apexMeta.titleTh
                              : zh
                              ? apexMeta.titleZh
                              : apexMeta.titleEn
                            : th
                            ? apexMeta.descTh
                            : zh
                            ? apexMeta.descZh
                            : apexMeta.descEn
                          : unlocked
                          ? th
                            ? rankInfo!.titleTh
                            : zh
                            ? rankInfo!.titleZh
                            : rankInfo!.titleEn
                          : th
                          ? 'ยังไม่ปลดล็อก'
                          : zh
                          ? '未解锁'
                          : 'Locked';

                        const isPinned = (activeProfile.pinnedShowcase ?? []).includes(rId);

                        return (
                          <div
                            key={rId}
                            className={`relative flex flex-col items-center text-center p-2.5 border transition-colors ${
                              isPinned
                                ? 'bg-[#0D162E] border-amber-400 shadow-[0_0_12px_rgba(250,204,21,0.25)]'
                                : unlocked
                                ? apex
                                  ? 'bg-[#0D162E] border-amber-400/55 shadow-[0_0_12px_rgba(250,204,21,0.12)]'
                                  : 'bg-[#0B172B] border-slate-700'
                                : 'bg-[#050814]/85 border-slate-800/80'
                            }`}
                          >
                            <div className="w-full flex items-center justify-between text-[9px] font-pixel mb-1">
                              <span className={apex ? 'text-amber-300/80' : 'text-cyan-400/75'}>
                                {apex ? 'APEX' : 'RANK'}
                              </span>
                              <div className="flex items-center gap-1">
                                {isPinned ? (
                                  <span className="px-1 py-0.5 bg-amber-400/20 border border-amber-400 text-[8px] text-amber-300">
                                    PINNED
                                  </span>
                                ) : !unlocked ? (
                                  <Lock className="w-3 h-3 text-slate-500" />
                                ) : null}
                              </div>
                            </div>
                            <div className={unlocked ? '' : 'brightness-0 opacity-25'}>
                              <QuantumTrophy rankId={rId} className="w-12 h-12" />
                            </div>
                            <div
                              className="font-pixel text-[10px] font-bold mt-1.5 leading-tight line-clamp-2 w-full"
                              style={{ color: unlocked ? accent : '#64748B' }}
                            >
                              {titleEn}
                            </div>
                            <div className="text-[10px] text-slate-400 leading-tight line-clamp-2 mt-1 w-full">
                              {subLabel}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Achievements Section (20 Medals — Read-Only, Secret Locked = ???) */}
                  <div className="space-y-3 pt-2 border-t border-slate-800/90">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
                        <Award className="w-4 h-4 text-[#38BDF8]" />
                        <span>
                          {th
                            ? `เหรียญตราความสำเร็จ (Achievements · ${unlockedAchievementCount}/20)`
                            : zh
                            ? `成就徽章系统（${unlockedAchievementCount}/20）`
                            : `Achievements (${unlockedAchievementCount}/20)`}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-24 h-2 bg-[#050814] border border-slate-700 overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-[#38BDF8] to-[#FACC15]"
                            style={{
                              width: `${Math.round((unlockedAchievementCount / 20) * 100)}%`,
                            }}
                          />
                        </div>
                        <span className="font-mono-num text-[11px] text-[#FACC15]">
                          {unlockedAchievementCount}/20
                        </span>
                      </div>
                    </div>

                    {/* Branch Filter Tabs */}
                    <div className="flex flex-wrap gap-1.5">
                      {(
                        [
                          { id: 'all', th: 'ทั้งหมด (20)', en: 'All (20)', zh: '全部 (20)' },
                          { id: 'speed', th: 'สายความเร็ว (5)', en: 'Speed (5)', zh: '极速 (5)' },
                          { id: 'depth', th: 'สายความลึก (5)', en: 'Depth (5)', zh: '深潜 (5)' },
                          { id: 'collector', th: 'สายสะสมสถิติ (5)', en: 'Stats (5)', zh: '典藏 (5)' },
                          { id: 'secret', th: 'สายลับ (5)', en: 'Secret (5)', zh: '秘密 (5)' },
                        ] as const
                      ).map((tab) => {
                        const active = achievementFilter === tab.id;
                        return (
                          <button
                            key={tab.id}
                            type="button"
                            onClick={() => setAchievementFilter(tab.id)}
                            className={`px-2.5 py-1 border text-[11px] font-semibold transition-colors cursor-pointer ${
                              active
                                ? 'bg-[#38BDF8]/20 border-[#38BDF8] text-white'
                                : 'bg-[#071122] border-slate-700 text-slate-400 hover:text-slate-200 hover:border-slate-500'
                            }`}
                          >
                            {th ? tab.th : zh ? tab.zh : tab.en}
                          </button>
                        );
                      })}
                    </div>

                    {/* Achievement Cards Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {filteredAchievements.map((ach) => {
                        const unlocked = unlockedAchievementIds.has(ach.id);
                        const masked = Boolean(ach.isSecret && !unlocked);
                        const currentVal = ach.getCurrent(activeProfile);
                        const pct = unlocked
                          ? 100
                          : masked
                          ? 0
                          : Math.min(100, Math.round((currentVal / ach.target) * 100));

                        const isPinned = (activeProfile.pinnedShowcase ?? []).includes(ach.id);

                        return (
                          <div
                            key={ach.id}
                            className={`flex items-start gap-3 p-3 border transition-colors ${
                              isPinned
                                ? 'bg-[#0D162E] border-amber-400 shadow-[0_0_12px_rgba(250,204,21,0.22)]'
                                : unlocked
                                ? 'bg-[#0B172B] border-slate-600'
                                : 'bg-[#050814]/85 border-slate-800/90'
                            }`}
                            style={
                              !isPinned && unlocked
                                ? { borderColor: `${ach.accentColor}88` }
                                : undefined
                            }
                          >
                            <div className="bg-[#040814] border border-slate-800 p-1 shrink-0">
                              <AchievementBadge
                                branch={ach.branch}
                                unlocked={unlocked}
                                isSecret={ach.isSecret}
                                accentColor={ach.accentColor}
                                className="w-10 h-10"
                              />
                            </div>
                            <div className="flex-1 min-w-0 space-y-1.5">
                              <div className="flex items-start justify-between gap-2">
                                <div
                                  className="text-xs font-bold leading-snug truncate"
                                  style={{ color: unlocked ? ach.accentColor : '#94A3B8' }}
                                >
                                  {masked
                                    ? '???'
                                    : th
                                    ? ach.titleTh
                                    : zh
                                    ? ach.titleZh
                                    : ach.titleEn}
                                </div>
                                <div className="flex items-center gap-1.5 shrink-0">
                                  {isPinned && (
                                    <span className="px-1 py-0.5 bg-amber-400/20 border border-amber-400 font-pixel text-[8px] text-amber-300">
                                      PINNED
                                    </span>
                                  )}
                                  <span
                                    className={`font-mono-num text-[10px] font-bold px-1.5 py-0.5 border shrink-0 ${
                                      unlocked
                                        ? 'bg-amber-500/15 border-[#FACC15]/70 text-[#FACC15]'
                                        : 'bg-[#091224] border-slate-700 text-slate-400'
                                    }`}
                                  >
                                    +{ach.expReward} EXP
                                  </span>
                                </div>
                              </div>
                              <div className="text-[11px] text-slate-400 leading-snug line-clamp-2">
                                {masked
                                  ? '???'
                                  : th
                                  ? ach.descTh
                                  : zh
                                  ? ach.descZh
                                  : ach.descEn}
                              </div>
                              <div className="flex items-center gap-2 pt-0.5">
                                <div className="flex-1 h-1.5 bg-[#040814] border border-slate-800 overflow-hidden">
                                  <div
                                    className="h-full transition-all duration-300"
                                    style={{
                                      width: `${pct}%`,
                                      backgroundColor: unlocked ? ach.accentColor : '#38BDF8',
                                    }}
                                  />
                                </div>
                                <span className="font-mono-num text-[10px] text-slate-300 shrink-0">
                                  {masked
                                    ? '???'
                                    : unlocked
                                    ? `${ach.target}/${ach.target}`
                                    : `${currentVal}/${ach.target}`}
                                </span>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Rarest Discoveries Archive */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
                      <Sparkles className="w-4 h-4 text-[#F472B6]" />
                      <span>
                        {th
                          ? `คลังคำตอบระดับตำนาน (Quark & Planck · ${activeProfile.rarestAnswers.length})`
                          : zh
                          ? `稀有观测档案馆（夸克 & 普朗克 · ${activeProfile.rarestAnswers.length}）`
                          : `Rarest Discoveries Archive (${activeProfile.rarestAnswers.length})`}
                      </span>
                    </div>
                    {activeProfile.rarestAnswers.length === 0 ? (
                      <div className="text-xs text-slate-400 py-5 text-center border border-slate-800 bg-[#0B172B]/40">
                        {th
                          ? 'ยังไม่มีรายการค้นพบระดับตำนาน'
                          : zh
                          ? '暂无稀有观测记录'
                          : 'No Quark or Planck discoveries archived yet.'}
                      </div>
                    ) : (
                      <div className="space-y-1.5">
                        {activeProfile.rarestAnswers.map((item, idx) => (
                          <div
                            key={`${item.promptId}-${idx}`}
                            className="flex items-center justify-between gap-3 bg-[#0B172B] border border-slate-800 px-3 py-2 text-xs"
                          >
                            <div className="min-w-0">
                              <div className="font-bold text-white truncate">
                                {item.answerLabel}
                              </div>
                              <div className="text-[11px] text-slate-400 truncate">
                                {item.promptText}
                              </div>
                            </div>
                            <div className="text-right shrink-0">
                              <div
                                className={`font-pixel text-[10px] ${
                                  item.tier === 'krillion' ? 'text-[#FACC15]' : 'text-[#F472B6]'
                                }`}
                              >
                                {item.tier === 'krillion' ? 'PLANCK' : 'QUARK'}
                              </div>
                              <div className="font-mono-num text-[11px] text-slate-300">
                                {item.sharePct}%
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>

            {/* Footer Action Bar (Read-Only) */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800 shrink-0">
              <div className="text-xs text-slate-400 font-mono-num">
                TOTAL XP: {activeProfile.xp.toLocaleString()}
              </div>
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 bg-[#0B172B] hover:bg-[#13264A] border border-slate-600 hover:border-[#38BDF8] text-xs font-pixel text-slate-200 hover:text-white transition-colors cursor-pointer"
              >
                {th ? 'ปิดหน้าต่าง' : zh ? '关闭' : 'CLOSE'}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
