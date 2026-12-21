import React, { useState } from 'react';
import {
  Award,
  BookOpen,
  Check,
  Download,
  Edit3,
  Frame,
  Lock,
  LogOut,
  Palette,
  Pin,
  ShoppingBag,
  Sparkles,
  Terminal,
  Trophy,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { ALL_PROMPTS, CATEGORIES } from '../data/prompts';
import { SHOP_ITEMS } from '../data/shopItems';
import {
  saveResearcherCustomization,
  saveResearcherShowcase,
} from '../services/researcherService';
import { ResearcherShowcase } from './ResearcherShowcase';
import { ShowcasePickerModal } from './ShowcasePickerModal';
import {
  AchievementBranch,
  Language,
  PixelAvatarId,
  PixelFrameId,
  ResearcherProfile,
  ResearcherTitleId,
  ThemeSkinId,
  TrophyId,
} from '../types/game';
import {
  ACHIEVEMENTS,
  ALL_TROPHY_ORDER,
  APEX_TROPHIES,
  isApexTrophyId,
  isApexTrophyUnlocked,
} from '../utils/progression';
import { QUANTUM_RANKS, QuantumRankId } from '../utils/quantumRank';
import { formatQuantumScale } from '../utils/quantumScale';
import { renderResearcherIdCardPng } from '../utils/researcherCardCanvas';
import {
  formatResearcherIdCode,
  getHighestUnlockedTitle,
  getLevelStateFromTotalXp,
  getTitleMeta,
  isAvatarUnlocked,
  isFrameUnlocked,
  isTitleUnlocked,
  MAX_RESEARCHER_LEVEL,
  PIXEL_AVATARS,
  PIXEL_FRAMES,
  RESEARCHER_TITLES,
} from '../utils/researcherProfile';
import { soundEngine } from '../utils/sound';
import { AchievementBadge } from './AchievementBadge';
import { ChaosVoidTitle } from './ChaosVoidTitle';
import { GoldShimmerTitle } from './GoldShimmerTitle';
import { PixelAvatar } from './PixelAvatar';
import { PixelFrame } from './PixelFrame';
import { QuantumTrophy } from './QuantumTrophy';
import { EventHorizonBadge } from './EventHorizonBadge';
import { getEventHorizonRankSnapshot } from '../utils/eventHorizonRank';
import { ThemeSkinSelector } from './ThemeSkinSelector';

interface ResearcherIdModalProps {
  language: Language;
  profile: ResearcherProfile;
  themeSkin: ThemeSkinId;
  onChangeThemeSkin: (skin: ThemeSkinId) => void;
  onProfileUpdated: (next: ResearcherProfile) => void;
  onOpenLeaderboard: () => void;
  onOpenLogbook: () => void;
  onOpenShop?: () => void;
  onSignOut: () => void;
  onClose: () => void;
}

type ProfileMainTab = 'overview' | 'event_horizon' | 'vault';
type CustomizerTab = 'avatars' | 'frames' | 'titles';

export const ResearcherIdModal: React.FC<ResearcherIdModalProps> = ({
  language,
  profile,
  themeSkin,
  onChangeThemeSkin,
  onProfileUpdated,
  onOpenLeaderboard,
  onOpenLogbook,
  onOpenShop,
  onSignOut,
  onClose,
}) => {
  const th = language === 'th';
  const zh = language === 'zh';
  const [activeTab, setActiveTab] = useState<ProfileMainTab>('overview');
  const [achievementFilter, setAchievementFilter] = useState<'all' | AchievementBranch>('all');

  // Dedicated Avatar, Frame & Title Customizer Dialog State
  const [customizerOpen, setCustomizerOpen] = useState(false);
  const [customizerTab, setCustomizerTab] = useState<CustomizerTab>('avatars');
  const [draftAvatar, setDraftAvatar] = useState<PixelAvatarId>(profile.selectedAvatar);
  const [draftFrame, setDraftFrame] = useState<PixelFrameId>(profile.selectedFrame);
  const [draftTitle, setDraftTitle] = useState<ResearcherTitleId>(profile.equippedTitle);

  // Dedicated Pinned Showcase Dialog State
  const [showcasePickerOpen, setShowcasePickerOpen] = useState(false);
  const [pickerTargetSlot, setPickerTargetSlot] = useState(0);

  // Editable Profile State
  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState(profile.displayName);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [downloadingPng, setDownloadingPng] = useState(false);

  const levelState = getLevelStateFromTotalXp(profile.xp);
  const titleMeta = getTitleMeta(profile.equippedTitle);
  const researcherCode = formatResearcherIdCode(profile.uid);
  const bestExponent = Math.max(
    profile.stats.bestClassicExponent,
    profile.stats.bestEndlessExponent
  );
  const bestScaleFmt = formatQuantumScale(bestExponent);

  const currentEhRankStep = profile.ehRankStep ?? 0;
  const currentEhRp = profile.ehRp ?? 0;
  const peakEhRankStep = profile.ehPeakRankStep ?? currentEhRankStep;
  const currentEhSnap = getEventHorizonRankSnapshot(currentEhRankStep, currentEhRp);
  const peakEhSnap = getEventHorizonRankSnapshot(peakEhRankStep, 0);

  const ehRunsCount = profile.ehRuns ?? 0;
  const ehBestCorrect = profile.ehBestCorrect ?? 0;
  const ehTotalAns = profile.ehTotalAnswers ?? 0;
  const ehTotalCor = profile.ehTotalCorrect ?? 0;
  const ehTotalDur = profile.ehTotalDurationSec ?? 0;
  const ehAvgSpeed = ehTotalAns > 0 ? Number((ehTotalDur / ehTotalAns).toFixed(1)) : 0.0;
  const ehAccuracy = ehTotalAns > 0 ? Math.round((ehTotalCor / ehTotalAns) * 100) : 0;
  const ehRunsHistory = (profile.recentRuns ?? []).filter((r) => r.mode === 'event_horizon');

  const activeDraftAvatarMeta =
    PIXEL_AVATARS.find((a) => a.id === draftAvatar) ?? PIXEL_AVATARS[0];
  const activeDraftFrameMeta =
    PIXEL_FRAMES.find((f) => f.id === draftFrame) ?? PIXEL_FRAMES[0];

  const openCustomizer = (initialTab: CustomizerTab = 'avatars') => {
    setDraftAvatar(profile.selectedAvatar);
    setDraftFrame(profile.selectedFrame);
    setDraftTitle(profile.equippedTitle);
    setCustomizerTab(initialTab);
    setCustomizerOpen(true);
  };

  const persistCustomization = async (
    overrides?: {
      displayName?: string;
      selectedAvatar?: PixelAvatarId;
      selectedFrame?: PixelFrameId;
      equippedTitle?: ResearcherTitleId;
    },
    closeCustomizerOnSuccess = false
  ) => {
    const nextName = (overrides?.displayName ?? profile.displayName).trim() || profile.displayName;
    const nextAvatar = overrides?.selectedAvatar ?? profile.selectedAvatar;
    const nextFrame = overrides?.selectedFrame ?? profile.selectedFrame;
    const nextTitle = overrides?.equippedTitle ?? profile.equippedTitle;

    setSaving(true);
    setSaveMessage(null);
    try {
      await saveResearcherCustomization(profile.uid, {
        displayName: nextName.slice(0, 40),
        selectedAvatar: nextAvatar,
        selectedFrame: nextFrame,
        equippedTitle: nextTitle,
      });
      onProfileUpdated({
        ...profile,
        displayName: nextName.slice(0, 40),
        selectedAvatar: nextAvatar,
        selectedFrame: nextFrame,
        equippedTitle: nextTitle,
      });
      setEditingName(false);
      if (closeCustomizerOnSuccess) {
        setCustomizerOpen(false);
      }
      soundEngine.playTierSound('rare');
      setSaveMessage(th ? 'บันทึกการเปลี่ยนแปลงแล้ว' : zh ? '更改已保存' : 'Changes saved');
      window.setTimeout(() => setSaveMessage(null), 2600);
    } catch {
      setSaveMessage(
        th
          ? 'บันทึกไม่สำเร็จ กรุณาลองใหม่'
          : zh
          ? '保存失败，请重试。'
          : 'Save failed, please retry.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleQuickPinToggle = async (itemId: string) => {
    const current = (profile.pinnedShowcase ?? []).slice(0, 3);
    const exists = current.includes(itemId);
    let next: string[];

    if (exists) {
      next = current.filter((id) => id !== itemId);
      soundEngine.playTierSound('plankton');
    } else {
      if (current.length < 3) {
        next = [...current, itemId];
        soundEngine.playTierSound('rare');
      } else {
        setPickerTargetSlot(2);
        setShowcasePickerOpen(true);
        return;
      }
    }

    setSaving(true);
    try {
      await saveResearcherShowcase(profile.uid, next);
      onProfileUpdated({
        ...profile,
        pinnedShowcase: next,
      });
      setSaveMessage(
        exists
          ? th
            ? 'ปลดหมุดออกจากตู้โชว์แล้ว'
            : zh
            ? '已从展柜移除'
            : 'Unpinned from showcase'
          : th
          ? 'ปักหมุดในตู้โชว์สำเร็จ'
          : zh
          ? '已固定至专属展柜'
          : 'Pinned to showcase'
      );
      window.setTimeout(() => setSaveMessage(null), 2500);
    } catch {
      setSaveMessage(th ? 'บันทึกไม่สำเร็จ' : zh ? '保存失败' : 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveShowcase = async (nextShowcase: string[]) => {
    setSaving(true);
    try {
      await saveResearcherShowcase(profile.uid, nextShowcase);
      onProfileUpdated({
        ...profile,
        pinnedShowcase: nextShowcase,
      });
      soundEngine.playTierSound('rare');
      setSaveMessage(th ? 'บันทึกตู้โชว์เกียรติยศแล้ว' : zh ? '展柜已更新' : 'Showcase updated');
      window.setTimeout(() => setSaveMessage(null), 2500);
    } catch {
      setSaveMessage(th ? 'บันทึกไม่สำเร็จ' : zh ? '保存失败' : 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const handleDownloadIdPng = async () => {
    setDownloadingPng(true);
    try {
      const { blob, filename } = await renderResearcherIdCardPng(profile, language);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      soundEngine.playTierSound('krillion');
    } finally {
      setDownloadingPng(false);
    }
  };

  const masteryEntries = CATEGORIES.filter((c) => c.id !== 'all')
    .map((cat) => {
      const stat = profile.categoryStats[cat.id];
      return {
        cat,
        runs: stat?.runs ?? 0,
        prompts: stat?.prompts ?? 0,
        totalPoints: stat?.totalPoints ?? 0,
        bestExponent: stat?.bestExponent ?? 0,
      };
    })
    .sort((a, b) => b.totalPoints - a.totalPoints);

  const maxCategoryPoints = Math.max(100, ...masteryEntries.map((m) => m.totalPoints));

  const isTrophyUnlocked = (trophyId: TrophyId): boolean =>
    isApexTrophyId(trophyId)
      ? isApexTrophyUnlocked(trophyId, profile)
      : profile.unlockedRanks.includes(trophyId);

  const unlockedTrophyCount = ALL_TROPHY_ORDER.filter(isTrophyUnlocked).length;

  const unlockedAchievementIds = new Set<string>(profile.unlockedAchievements ?? []);
  for (const ach of ACHIEVEMENTS) {
    if (ach.isConditionMet(profile)) {
      unlockedAchievementIds.add(ach.id);
    }
  }
  const unlockedAchievementCount = unlockedAchievementIds.size;
  const filteredAchievements =
    achievementFilter === 'all'
      ? ACHIEVEMENTS
      : ACHIEVEMENTS.filter((a) => a.branch === achievementFilter);

  const unlockedAvatarCount = PIXEL_AVATARS.filter((av) => isAvatarUnlocked(av.id, profile)).length;
  const unlockedFrameCount = PIXEL_FRAMES.filter((fr) => isFrameUnlocked(fr.id, profile)).length;
  const unlockedTitleCount = RESEARCHER_TITLES.filter((t) => isTitleUnlocked(t.id, profile)).length;
  const isChaosVoidEquipped = profile.equippedTitle === 'chaos_void';
  const isGoldSpecialEquipped = profile.equippedTitle === 'gratitude_gold';
  const isGoldSpecialOwned = Boolean(profile.mysteryRewardClaimed);

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 backdrop-blur-xs px-3 sm:px-4 py-4"
    >
      {/* Main Researcher ID Card Dialog */}
      <div
        className={`w-full max-w-full md:max-w-3xl min-w-0 overflow-x-hidden bg-[var(--theme-bg-panel)] border-2 p-3 md:p-6 flex flex-col gap-3 md:gap-4 max-h-[93dvh] font-sans ${
          isChaosVoidEquipped ? 'chaos-void-card-shell' : 'pixel-cta-glow'
        }`}
        style={{ borderColor: titleMeta.accentColor }}
      >
        {/* Top Lab Pass Header Bar */}
        <div className="flex items-center justify-between gap-2 md:gap-3 pb-3 border-b border-slate-800 shrink-0 min-w-0">
          <div className="flex items-center gap-2 md:gap-2.5 min-w-0">
            <UserCheck className="w-5 h-5 text-[var(--theme-accent)] shrink-0" />
            <div className="min-w-0">
              <div className="font-pixel text-xs md:text-base font-bold text-white truncate">
                {th
                  ? 'บัตรประจำตัวนักวิจัยควอนตัม'
                  : zh
                  ? '量子研究员档案卡'
                  : 'QUANTUM RESEARCHER ID CARD'}
              </div>
              <div className="font-mono-num text-[10px] md:text-[11px] text-[var(--theme-accent)] tracking-wider truncate">
                {zh ? `研究员编号: ${researcherCode} · 云端同步已开启` : `RESEARCHER ID: ${researcherCode} · CLOUD SYNC ACTIVE`}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 md:gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenLeaderboard}
              className="inline-flex items-center gap-1.5 px-2 md:px-2.5 py-1.5 bg-[var(--theme-bg-surface)] hover:bg-[var(--theme-bg-hover)] border border-[#FACC15]/60 hover:border-[#FACC15] text-xs font-pixel text-amber-200 transition-colors cursor-pointer"
            >
              <Trophy className="w-3.5 h-3.5 text-[#FACC15]" />
              <span className="hidden md:inline">{th ? 'อันดับโลก' : zh ? '排行榜' : 'Top 50'}</span>
            </button>
            <button
              type="button"
              onClick={onOpenLogbook}
              className="inline-flex items-center gap-1.5 px-2 md:px-2.5 py-1.5 bg-[var(--theme-bg-surface)] hover:bg-[var(--theme-bg-hover)] border border-[var(--theme-accent)]/60 hover:border-[var(--theme-accent)] text-xs font-pixel text-[var(--theme-accent-text)] transition-colors cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5 text-[var(--theme-accent)]" />
              <span className="hidden md:inline">
                {th ? 'สถิติ & ประวัติ' : zh ? '统计与记录' : 'Stats & History'}
              </span>
            </button>
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex items-center gap-1.5 px-2 md:px-2.5 py-1.5 bg-[var(--theme-bg-surface)] hover:bg-rose-950/60 border border-slate-700 hover:border-rose-400/60 text-xs text-slate-300 hover:text-rose-200 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden md:inline">{th ? 'ออกจากระบบ' : zh ? '退出登录' : 'Sign Out'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label={zh ? '关闭' : 'Close'}
              className="p-1 md:p-1.5 text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Hero Researcher Card Identity Strip */}
        <div className="flex flex-col md:flex-row items-center md:items-start gap-3 md:gap-4 bg-[var(--theme-bg-surface)]/85 border border-slate-700/80 p-3 md:p-4 shrink-0 w-full max-w-full min-w-0 overflow-hidden">
          <div className="flex flex-col items-center gap-2.5 shrink-0">
            <PixelFrame
              frameId={profile.selectedFrame}
              avatarId={profile.selectedAvatar}
              sizeClass="w-24 h-24"
            />
            <button
              type="button"
              onClick={() => openCustomizer('avatars')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[var(--theme-bg-elevated)] hover:bg-[var(--theme-bg-hover)] border border-[var(--theme-accent)]/80 text-[11px] font-semibold text-[var(--theme-accent-text)] hover:text-white transition-colors whitespace-nowrap cursor-pointer shadow-[0_0_12px_rgba(var(--theme-glow-rgb),0.2)]"
            >
              <Palette className="w-3.5 h-3.5 text-[var(--theme-accent)] shrink-0" />
              <span>
                {th
                  ? 'ปรับแต่ง Avatar / กรอบ / ฉายา'
                  : zh
                  ? '自定义头像 / 相框 / 称号'
                  : 'Customize Look / Title'}
              </span>
            </button>
          </div>

          <div className="flex-1 w-full min-w-0 space-y-2.5 text-center md:text-left">
            {/* Editable Display Name */}
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
              {editingName ? (
                <div className="flex items-center gap-1.5 w-full max-w-xs">
                  <input
                    type="text"
                    maxLength={40}
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        void persistCustomization({ displayName: nameInput });
                      }
                    }}
                    className="flex-1 px-2.5 py-1 bg-[var(--theme-bg-root)] border border-[var(--theme-accent)] text-sm font-bold text-white outline-none"
                    autoFocus
                  />
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => void persistCustomization({ displayName: nameInput })}
                    className="px-2.5 py-1 bg-emerald-500/20 border border-emerald-400 text-xs text-emerald-200 cursor-pointer"
                  >
                    <Check className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <>
                  <div className="flex flex-wrap md:flex-nowrap items-center justify-center md:justify-start gap-2 min-w-0 max-w-full">
                    <h3 className="text-lg md:text-xl font-bold text-white truncate max-w-full">
                      {profile.displayName}
                    </h3>
                    <EventHorizonBadge rankStep={currentEhRankStep} rp={currentEhRp} size="sm" />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setNameInput(profile.displayName);
                      setEditingName(true);
                    }}
                    aria-label="Edit Display Name"
                    className="p-1 text-slate-400 hover:text-[var(--theme-accent)] cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                </>
              )}
            </div>

            {/* Dynamic Clearance Role + Quick Role Switcher */}
            <div className="space-y-1.5">
              {isChaosVoidEquipped ? (
                <div className="flex justify-center md:justify-start">
                  <ChaosVoidTitle language={language} variant="card" showLimitedTag />
                </div>
              ) : isGoldSpecialEquipped ? (
                <div className="flex justify-center md:justify-start">
                  <GoldShimmerTitle language={language} variant="card" showSpecialTag />
                </div>
              ) : (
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
              )}
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-1">
                {RESEARCHER_TITLES.map((t) => {
                  const unlocked = isTitleUnlocked(t.id, profile);
                  const active = profile.equippedTitle === t.id;
                  const isLimitedTitle = t.tier === 'limited';
                  const isGoldTitle = t.tier === 'gold_special';
                  return (
                    <button
                      key={t.id}
                      type="button"
                      disabled={!unlocked || saving}
                      title={th ? t.unlockHintTh : zh ? t.unlockHintZh : t.unlockHintEn}
                      onClick={() =>
                        void persistCustomization({
                          equippedTitle:
                            active && (isLimitedTitle || isGoldTitle)
                              ? getHighestUnlockedTitle(profile)
                              : t.id,
                        })
                      }
                      className={`px-2 py-0.5 border text-[10px] font-medium transition-colors inline-flex items-center gap-1 ${
                        isLimitedTitle
                          ? active
                            ? 'relative overflow-hidden bg-[#021A0B] border-[#00FF66] text-[#ECFDF5] font-bold shadow-[0_0_14px_rgba(0,255,102,0.45)] cursor-pointer'
                            : unlocked
                            ? 'relative overflow-hidden bg-[#010E06] border-[#00FF66]/80 hover:border-[#86EFAC] text-[#86EFAC] font-bold shadow-[0_0_10px_rgba(0,255,102,0.25)] cursor-pointer'
                            : 'bg-[#010904] border-[#00FF66]/35 text-[#10B981]/65 cursor-not-allowed'
                          : isGoldTitle
                          ? active
                            ? 'relative overflow-hidden bg-gradient-to-r from-[#261B04] via-[#171003] to-[#261B04] border-[#FEF08A] text-[#FEF9C3] font-bold shadow-[0_0_14px_rgba(250,204,21,0.5)] cursor-pointer'
                            : unlocked
                            ? 'relative overflow-hidden bg-[#181103] border-[#FACC15]/85 hover:border-[#FEF08A] text-[#FDE047] font-bold shadow-[0_0_10px_rgba(250,204,21,0.25)] cursor-pointer'
                            : 'bg-[#120D03] border-[#FACC15]/30 text-[#CA8A04]/60 cursor-not-allowed'
                          : active
                          ? 'bg-[rgba(var(--theme-glow-rgb),0.2)] border-[var(--theme-accent)] text-white'
                          : unlocked
                          ? 'bg-[var(--theme-bg-panel)] border-slate-700 text-slate-300 hover:border-slate-500 cursor-pointer'
                          : 'bg-[var(--theme-bg-root)] border-slate-800 text-slate-600 cursor-not-allowed'
                      }`}
                    >
                      {isLimitedTitle && (
                        <span className="px-1 py-[1px] bg-[#00FF66] text-[#010A04] font-chaos-mono text-[8px] font-bold tracking-wider leading-none uppercase shrink-0">
                          LIMITED
                        </span>
                      )}
                      {isGoldTitle && (
                        <span className="px-1 py-[1px] bg-[#FACC15] text-[#140D02] font-mono-num text-[8px] font-black tracking-wider leading-none uppercase shrink-0">
                          GOLD
                        </span>
                      )}
                      {!unlocked && <Lock className="w-2.5 h-2.5 shrink-0" />}
                      <span
                        className={
                          isLimitedTitle && !th && !zh
                            ? 'font-chaos-display tracking-[0.08em]'
                            : isGoldTitle && unlocked
                            ? 'luxury-gold-text'
                            : ''
                        }
                      >
                        {th ? t.titleTh : zh ? t.titleZh : t.titleEn}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Level & XP Progress Bar */}
            <div className="space-y-1 pt-1">
              <div className="flex items-center justify-between text-xs font-mono-num">
                <span className="font-pixel text-[#FACC15] font-bold">
                  LV. {levelState.level} / {MAX_RESEARCHER_LEVEL}
                </span>
                <span className="text-slate-300">
                  {levelState.isMaxLevel
                    ? 'MAX LEVEL 333'
                    : `${levelState.currentLevelXp.toLocaleString()} / ${levelState.requiredForNext.toLocaleString()} XP`}
                </span>
              </div>
              <div className="w-full h-3 bg-[var(--theme-bg-root)] border border-slate-700 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[var(--theme-accent)] via-[var(--theme-accent-secondary)] to-[#FACC15] transition-all duration-500"
                  style={{ width: `${Math.max(2, levelState.progressPct)}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Pinned Showcase 3-Slot Strip */}
        <ResearcherShowcase
          language={language}
          profile={profile}
          onOpenPicker={(slotIdx) => {
            setPickerTargetSlot(slotIdx ?? 0);
            setShowcasePickerOpen(true);
          }}
        />

        {/* Main Card Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-2 shrink-0 w-full max-w-full min-w-0">
          <div className="grid grid-cols-3 w-full md:w-auto md:inline-flex p-1 bg-[var(--theme-bg-surface)] border border-slate-700/70 gap-1 md:overflow-x-auto max-w-full">
            <button
              type="button"
              onClick={() => setActiveTab('overview')}
              className={`min-w-0 flex items-center justify-center text-center px-1.5 py-1.5 text-[10px] leading-tight whitespace-normal break-words md:block md:px-3.5 md:py-1.5 md:text-xs md:leading-normal md:whitespace-nowrap font-semibold transition-colors cursor-pointer ${
                activeTab === 'overview'
                  ? 'bg-[rgba(var(--theme-glow-rgb),0.2)] text-[var(--theme-accent)] border border-[var(--theme-accent)]/50'
                  : 'text-slate-400 hover:text-slate-200 border border-transparent'
              }`}
            >
              {th ? 'สถิติ & ความถนัด' : zh ? '统计与专精领域' : 'Stats & Mastery'}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('event_horizon')}
              className={`min-w-0 flex items-center justify-center text-center px-1.5 py-1.5 text-[10px] leading-tight whitespace-normal break-words md:block md:px-3.5 md:py-1.5 md:text-xs md:leading-normal md:whitespace-nowrap font-semibold transition-colors cursor-pointer ${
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
              className={`min-w-0 flex items-center justify-center text-center px-1.5 py-1.5 text-[10px] leading-tight whitespace-normal break-words md:block md:px-3.5 md:py-1.5 md:text-xs md:leading-normal md:whitespace-nowrap font-semibold transition-colors cursor-pointer ${
                activeTab === 'vault'
                  ? 'bg-[rgba(var(--theme-glow-rgb),0.2)] text-[var(--theme-accent)] border border-[var(--theme-accent)]/50'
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

          {saveMessage && (
            <span className="text-xs font-medium text-emerald-300">{saveMessage}</span>
          )}
        </div>

        {/* Scrollable Main Content */}
        <div className="flex-1 min-h-0 min-w-0 w-full max-w-full overflow-y-auto overscroll-contain overflow-x-hidden pr-0 md:pr-1 space-y-3 md:space-y-4">
          {activeTab === 'overview' ? (
            <>
              {/* 4 Core Stat Cards */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2 md:gap-2.5 w-full max-w-full">
                <div className="min-w-0 max-w-full overflow-hidden bg-[var(--theme-bg-surface)]/90 border border-slate-800 px-2.5 py-2 md:px-3 md:py-2.5">
                  <div className="text-[10px] md:text-[11px] text-slate-400 truncate">
                    {th ? 'สเกลเล็กที่สุด' : zh ? '触及最小尺度' : 'Smallest Scale'}
                  </div>
                  <div className="font-mono-num text-sm md:text-base font-bold text-[var(--theme-accent)] mt-0.5 break-words">
                    {bestExponent > 0 ? bestScaleFmt.shortText : '1 km'}
                  </div>
                </div>
                <div className="min-w-0 max-w-full overflow-hidden bg-[var(--theme-bg-surface)]/90 border border-slate-800 px-2.5 py-2 md:px-3 md:py-2.5">
                  <div className="text-[10px] md:text-[11px] text-slate-400 truncate">
                    {th ? 'ระดับ Planck สะสม' : zh ? '普朗克命中' : 'Planck Hits'}
                  </div>
                  <div className="font-mono-num text-sm md:text-base font-bold text-[#FACC15] mt-0.5 break-words">
                    {profile.stats.totalPlanckHits}
                  </div>
                </div>
                <div className="min-w-0 max-w-full overflow-hidden bg-[var(--theme-bg-surface)]/90 border border-slate-800 px-2.5 py-2 md:px-3 md:py-2.5">
                  <div className="text-[10px] md:text-[11px] text-slate-400 truncate">
                    {th ? 'จำนวนรอบที่ทดลอง' : zh ? '实验总场次' : 'Total Runs'}
                  </div>
                  <div className="font-mono-num text-sm md:text-base font-bold text-[#F472B6] mt-0.5 break-words">
                    {profile.stats.totalRuns}
                  </div>
                </div>
                <div className="min-w-0 max-w-full overflow-hidden bg-[var(--theme-bg-surface)]/90 border border-slate-800 px-2.5 py-2 md:px-3 md:py-2.5">
                  <div className="text-[10px] md:text-[11px] text-slate-400 truncate">
                    {th ? 'โจทย์ที่ค้นพบ' : zh ? '已探索题目' : 'Explored'}
                  </div>
                  <div className="font-mono-num text-sm md:text-base font-bold text-emerald-400 mt-0.5 break-words">
                    {profile.seenPromptIds.length}/{ALL_PROMPTS.length}
                  </div>
                </div>
              </div>

              {/* 6-Skin Lab Theme Switcher */}
              <ThemeSkinSelector
                language={language}
                value={themeSkin}
                onChange={onChangeThemeSkin}
                syncNoteLoggedIn
              />

              {/* Shop Exclusives Quick Equip / Unequip Toggles */}
              <div className="space-y-2 min-w-0 max-w-full bg-[var(--theme-bg-card)]/95 border border-[#FACC15]/45 p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-pixel text-[#FEF08A]">
                    <ShoppingBag className="w-3.5 h-3.5 text-[#FACC15] shrink-0" />
                    <span>
                      {th
                        ? 'ไอเทมพิเศษจากร้านค้า (สวมใส่ / ถอดออก)'
                        : zh
                        ? '商店典藏外观（装备 / 卸下切换）'
                        : 'SHOP EXCLUSIVES (EQUIP / UNEQUIP)'}
                    </span>
                  </div>
                  {onOpenShop && (
                    <button
                      type="button"
                      onClick={onOpenShop}
                      className="px-2 py-1 bg-[var(--theme-bg-surface)] hover:bg-[var(--theme-bg-hover)] border border-[#FACC15]/60 text-[10px] font-pixel text-[#FEF08A] cursor-pointer"
                    >
                      {th ? 'เปิดร้านค้า' : zh ? '前往商店' : 'OPEN SHOP'}
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {SHOP_ITEMS.map((item) => {
                    const owned = Boolean(profile.ownedShopItems?.includes(item.id));
                    const isLimited = item.tier === 'limited';
                    const isEquipped =
                      item.kind === 'avatar'
                        ? profile.selectedAvatar === item.avatarId
                        : item.kind === 'frame'
                        ? profile.selectedFrame === item.frameId
                        : profile.equippedTitle === item.titleId;
                    const itemTitle = th ? item.nameTh : zh ? item.nameZh : item.nameEn;

                    return (
                      <div
                        key={item.id}
                        className={`relative overflow-hidden flex flex-wrap sm:flex-nowrap items-center justify-between gap-2.5 px-2.5 py-2 border transition-colors ${
                          isLimited
                            ? `md:col-span-2 chaos-void-card-shell bg-gradient-to-r from-[#021A0B] via-[#010C05] to-[#000502] ${
                                isEquipped
                                  ? 'border-[#00FF66] shadow-[0_0_22px_rgba(0,255,102,0.36)]'
                                  : owned
                                  ? 'border-[#00FF66]/80 shadow-[0_0_16px_rgba(0,255,102,0.22)]'
                                  : 'border-[#00FF66]/45'
                              }`
                            : isEquipped
                            ? 'bg-[var(--theme-bg-elevated)] border-emerald-400/75'
                            : owned
                            ? 'bg-[var(--theme-bg-surface)] border-[#FACC15]/45'
                            : 'bg-[var(--theme-bg-root)]/85 border-slate-800'
                        }`}
                      >
                        {isLimited && (
                          <>
                            <div aria-hidden="true" className="pointer-events-none chaos-void-sweep-bar opacity-45" />
                            <div aria-hidden="true" className="pointer-events-none chaos-void-scanlines opacity-30" />
                          </>
                        )}

                        <div className="relative z-10 flex items-center gap-2.5 min-w-0 flex-1">
                          {item.kind === 'title' ? (
                            <div className="min-w-0 flex-1 space-y-1">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="chaos-void-limited-badge inline-flex items-center gap-1 px-1.5 py-0.5 bg-[#00FF66] text-[#010A04] font-chaos-mono text-[8px] font-bold tracking-[0.14em] uppercase shrink-0">
                                  <Terminal className="w-2.5 h-2.5 shrink-0" />
                                  <span>LIMITED</span>
                                </span>
                                <span className="font-mono-num text-[10px] text-[#86EFAC]/85 truncate">
                                  {owned
                                    ? isEquipped
                                      ? th
                                        ? 'กำลังสวมใส่อยู่'
                                        : zh
                                        ? '当前已装备'
                                        : 'Currently equipped'
                                      : th
                                      ? 'ครอบครองแล้ว'
                                      : zh
                                      ? '已拥有 · 未装备'
                                      : 'Owned · Ready'
                                    : th
                                    ? `ยังไม่ครอบครอง (${item.price} Quanta Coin)`
                                    : zh
                                    ? `未解锁 (${item.price} 量子币)`
                                    : `Not owned (${item.price} Quanta Coin)`}
                                </span>
                              </div>
                              <ChaosVoidTitle
                                language={language}
                                variant="selector"
                                muted={!owned}
                                className="w-full"
                              />
                            </div>
                          ) : (
                            <>
                              <div className="shrink-0">
                                {item.kind === 'avatar' && item.avatarId ? (
                                  <PixelAvatar
                                    avatarId={item.avatarId}
                                    className={`w-10 h-10 ${owned ? '' : 'grayscale opacity-40'}`}
                                  />
                                ) : (
                                  <PixelFrame
                                    frameId={item.frameId ?? 'quantum_aureole'}
                                    avatarId={profile.selectedAvatar}
                                    sizeClass={`w-10 h-10 ${owned ? '' : 'grayscale opacity-40'}`}
                                  />
                                )}
                              </div>
                              <div className="min-w-0">
                                <div className="text-xs font-bold text-white truncate">
                                  {itemTitle}
                                </div>
                                <div className="font-mono-num text-[10px] text-slate-400 truncate">
                                  {owned
                                    ? isEquipped
                                      ? th
                                        ? 'กำลังสวมใส่อยู่'
                                        : zh
                                        ? '当前已装备'
                                        : 'Currently equipped'
                                      : th
                                      ? 'ครอบครองแล้ว'
                                      : zh
                                      ? '已拥有 · 未装备'
                                      : 'Owned · Ready'
                                    : th
                                    ? `ยังไม่ครอบครอง (${item.price} Quanta Coin)`
                                    : zh
                                    ? `未解锁 (${item.price} 量子币)`
                                    : `Not owned (${item.price} Quanta Coin)`}
                                </div>
                              </div>
                            </>
                          )}
                        </div>

                        {owned ? (
                          <button
                            type="button"
                            disabled={saving}
                            onClick={() => {
                              if (item.kind === 'avatar' && item.avatarId) {
                                void persistCustomization({
                                  selectedAvatar: isEquipped ? 'scientist_01' : item.avatarId,
                                });
                              } else if (item.kind === 'frame' && item.frameId) {
                                void persistCustomization({
                                  selectedFrame: isEquipped ? 'standard_steel' : item.frameId,
                                });
                              } else if (item.kind === 'title' && item.titleId) {
                                void persistCustomization({
                                  equippedTitle: isEquipped
                                    ? getHighestUnlockedTitle(profile)
                                    : item.titleId,
                                });
                              }
                            }}
                            className={`relative z-10 px-2.5 py-1.5 border font-pixel text-[10px] font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors disabled:opacity-50 ${
                              isEquipped
                                ? 'bg-slate-900 hover:bg-rose-950/60 border-slate-600 hover:border-rose-400/70 text-slate-200'
                                : isLimited
                                ? 'bg-[#00FF66] hover:bg-[#4ADE80] border-[#DCFCE7] text-[#010A04] shadow-[0_0_14px_rgba(0,255,102,0.35)]'
                                : 'bg-[rgba(var(--theme-glow-rgb),0.2)] hover:bg-[rgba(var(--theme-glow-rgb),0.35)] border-[var(--theme-accent)] text-[var(--theme-accent-text)]'
                            }`}
                          >
                            {isEquipped
                              ? th
                                ? 'ถอดออก (ค่าเริ่มต้น)'
                                : zh
                                ? '卸下 (恢复默认)'
                                : 'UNEQUIP (DEFAULT)'
                              : th
                              ? 'สวมใส่'
                              : zh
                              ? '装备'
                              : 'EQUIP'}
                          </button>
                        ) : (
                          <span
                            className={`relative z-10 inline-flex items-center gap-1 px-2 py-1 border font-pixel text-[9px] shrink-0 ${
                              isLimited
                                ? 'border-[#00FF66]/45 bg-[#010A04] text-[#86EFAC]/80'
                                : 'border-slate-800 bg-[var(--theme-bg-root)] text-slate-500'
                            }`}
                          >
                            <Lock className="w-2.5 h-2.5" />
                            <span>{item.price} QC</span>
                          </span>
                        )}
                      </div>
                    );
                  })}

                  {/* Mystery Free Reward: Luxury Gold Shimmer Special Title */}
                  <div
                    className={`relative overflow-hidden md:col-span-2 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2.5 px-2.5 py-2 border transition-colors bg-gradient-to-r from-[#1D1504] via-[#100C02] to-[#1D1504] ${
                      isGoldSpecialEquipped
                        ? 'border-[#FEF08A] shadow-[0_0_22px_rgba(250,204,21,0.4)]'
                        : isGoldSpecialOwned
                        ? 'border-[#FACC15]/85 shadow-[0_0_16px_rgba(250,204,21,0.22)]'
                        : 'border-[#FACC15]/40'
                    }`}
                  >
                    <div aria-hidden="true" className="pointer-events-none luxury-gold-sweep-bar opacity-45" />
                    <div className="relative z-10 min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-[#FACC15] text-[#140D02] font-mono-num text-[8px] font-black tracking-[0.14em] uppercase shrink-0">
                          <Sparkles className="w-2.5 h-2.5 shrink-0" />
                          <span>{th ? 'พิเศษ · ทองคำ' : zh ? '特别金色称号' : 'LUXURY GOLD'}</span>
                        </span>
                        <span className="font-mono-num text-[10px] text-[#FEF08A]/90 truncate">
                          {isGoldSpecialOwned
                            ? isGoldSpecialEquipped
                              ? th
                                ? 'กำลังสวมใส่อยู่'
                                : zh
                                ? '当前已装备'
                                : 'Currently equipped'
                              : th
                              ? 'ครอบครองแล้ว'
                              : zh
                              ? '已拥有 · 未装备'
                              : 'Owned · Ready'
                            : th
                            ? 'ยังไม่ครอบครอง (กดรับฟรีในร้านค้าควอนตัม)'
                            : zh
                            ? '未解锁 (前往量子商店免费领取)'
                            : 'Locked (Claim free in Quantum Shop)'}
                        </span>
                      </div>
                      <GoldShimmerTitle
                        language={language}
                        variant="selector"
                        muted={!isGoldSpecialOwned}
                        className="w-full"
                      />
                    </div>

                    {isGoldSpecialOwned ? (
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() =>
                          void persistCustomization({
                            equippedTitle: isGoldSpecialEquipped
                              ? getHighestUnlockedTitle(profile)
                              : 'gratitude_gold',
                          })
                        }
                        className={`relative z-10 px-2.5 py-1.5 border font-pixel text-[10px] font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors disabled:opacity-50 ${
                          isGoldSpecialEquipped
                            ? 'bg-slate-900 hover:bg-rose-950/60 border-[#FACC15]/75 hover:border-rose-400/70 text-[#FEF08A] hover:text-rose-200'
                            : 'bg-gradient-to-b from-[#FDE047] to-[#CA8A04] hover:from-[#FEF08A] hover:to-[#EAB308] border-[#FEF9C3] text-slate-950 shadow-[0_0_14px_rgba(250,204,21,0.35)]'
                        }`}
                      >
                        {isGoldSpecialEquipped
                          ? th
                            ? 'ถอดออก (ค่าเริ่มต้น)'
                            : zh
                            ? '卸下 (恢复默认)'
                            : 'UNEQUIP (DEFAULT)'
                          : th
                          ? 'สวมใส่'
                          : zh
                          ? '装备'
                          : 'EQUIP'}
                      </button>
                    ) : (
                      <span className="relative z-10 inline-flex items-center gap-1 px-2 py-1 border border-[#FACC15]/45 bg-[#120C02] font-pixel text-[9px] text-[#FEF08A]/85 shrink-0">
                        <Lock className="w-2.5 h-2.5" />
                        <span>{th ? 'ฟรีในร้านค้า' : zh ? '商店免费' : 'FREE'}</span>
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Category Mastery Bars */}
              <div className="space-y-2 min-w-0 max-w-full">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-300">
                  <span>
                    {th
                      ? `ความถนัดแยกตามหมวดหมู่ (${masteryEntries.length} หมวด)`
                      : zh
                      ? `各分类专精程度 (${masteryEntries.length} 类)`
                      : `Category Mastery (${masteryEntries.length})`}
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 w-full max-w-full">
                  {masteryEntries.map(({ cat, runs, totalPoints }) => {
                    const pct =
                      totalPoints > 0
                        ? Math.max(8, Math.round((totalPoints / maxCategoryPoints) * 100))
                        : 0;
                    return (
                      <div
                        key={cat.id}
                        className="min-w-0 max-w-full overflow-hidden bg-[var(--theme-bg-surface)]/75 border border-slate-800 px-2.5 md:px-3 py-2 space-y-1"
                      >
                        <div className="flex items-center justify-between gap-2 text-xs min-w-0">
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
                        <div className="w-full h-1.5 bg-[var(--theme-bg-root)] overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-[var(--theme-accent)] to-[var(--theme-accent-secondary)]"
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
              <div className="w-full max-w-full min-w-0 overflow-hidden bg-gradient-to-br from-[#0D0718] via-[#090412] to-[#150D2A] border-2 border-[#FACC15]/70 p-3 md:p-5 shadow-[0_0_35px_rgba(250,204,21,0.22)] space-y-3 md:space-y-4">
                <div className="flex flex-wrap md:flex-nowrap items-center justify-between gap-2 border-b border-purple-500/30 pb-3 min-w-0">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Sparkles className="w-5 h-5 text-[#FACC15] shrink-0" />
                    <div className="min-w-0">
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
                  <div className="text-left md:text-right shrink-0">
                    <div className="text-[11px] text-purple-300 font-pixel">
                      {th ? 'ยศสูงสุดตลอดกาล' : zh ? '历史最高段位' : 'PEAK RANK'}
                    </div>
                    <div className="font-pixel text-xs md:text-sm font-bold text-[#FACC15]">
                      {peakEhSnap.displayLabel}
                    </div>
                  </div>
                </div>

                {/* Current Rank & RP Progress */}
                <div className="flex flex-col md:flex-row items-center justify-between gap-3 md:gap-4 bg-[#0A0412]/80 border border-purple-500/40 p-3 md:p-4 min-w-0">
                  <div className="flex items-center gap-3 shrink-0">
                    <EventHorizonBadge rankStep={currentEhRankStep} rp={currentEhRp} size="lg" />
                  </div>
                  <div className="flex-1 w-full max-w-sm space-y-1.5 min-w-0">
                    <div className="flex items-center justify-between gap-2 text-xs font-mono-num">
                      <span className="font-pixel text-amber-200 truncate">
                        {currentEhSnap.displayLabel}
                      </span>
                      <span className="text-slate-300 shrink-0">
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
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2 md:gap-2.5 w-full max-w-full">
                <div className="min-w-0 max-w-full overflow-hidden bg-[#0A0412]/90 border border-purple-500/40 px-2.5 py-2 md:px-3 md:py-2.5">
                  <div className="text-[10px] md:text-[11px] text-purple-300 truncate">
                    {th ? 'รอบที่เล่น' : zh ? '排位场次' : 'Matches Played'}
                  </div>
                  <div className="font-mono-num text-sm md:text-base font-bold text-[#FACC15] mt-0.5 break-words">
                    {ehRunsCount}
                  </div>
                </div>
                <div className="min-w-0 max-w-full overflow-hidden bg-[#0A0412]/90 border border-purple-500/40 px-2.5 py-2 md:px-3 md:py-2.5">
                  <div className="text-[10px] md:text-[11px] text-purple-300 truncate">
                    {th ? 'ผลงานดีที่สุด' : zh ? '最佳战绩' : 'Best Run'}
                  </div>
                  <div className="font-mono-num text-sm md:text-base font-bold text-[#38BDF8] mt-0.5 break-words">
                    {ehBestCorrect} / 20 Qs
                  </div>
                </div>
                <div className="min-w-0 max-w-full overflow-hidden bg-[#0A0412]/90 border border-purple-500/40 px-2.5 py-2 md:px-3 md:py-2.5">
                  <div className="text-[10px] md:text-[11px] text-purple-300 truncate">
                    {th ? 'ความเร็วเฉลี่ย' : zh ? '平均作答耗时' : 'Avg. Speed'}
                  </div>
                  <div className="font-mono-num text-sm md:text-base font-bold text-[#C084FC] mt-0.5 break-words">
                    {ehAvgSpeed}s
                  </div>
                </div>
                <div className="min-w-0 max-w-full overflow-hidden bg-[#0A0412]/90 border border-purple-500/40 px-2.5 py-2 md:px-3 md:py-2.5">
                  <div className="text-[10px] md:text-[11px] text-purple-300 truncate">
                    {th ? 'ความแม่นยำ' : zh ? '准确率' : 'Accuracy'}
                  </div>
                  <div className="font-mono-num text-sm md:text-base font-bold text-emerald-400 mt-0.5 break-words">
                    {ehAccuracy}%
                  </div>
                </div>
              </div>

              {/* Recent Event Horizon Match History */}
              <div className="space-y-2 min-w-0 max-w-full">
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
                      ? 'ยังไม่มีประวัติการเล่นโหมด EVENT HORIZON เล่นเลยตอนนี้เพื่อไต่อันดับ!'
                      : zh
                      ? '暂无事件视界排位记录，立即开启挑战冲刺段位！'
                      : 'No Event Horizon matches played yet. Start a run to begin your ranked ascent!'}
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    {ehRunsHistory.map((run) => {
                      const netRp = run.ehNetRp ?? 0;
                      const correct = run.ehCorrectCount ?? run.promptsCount;
                      return (
                        <div
                          key={run.id}
                          className="min-w-0 max-w-full flex items-center justify-between gap-2 md:gap-3 bg-[#0A0412] border border-purple-500/30 px-2.5 py-2 md:px-3.5 md:py-2.5 text-xs"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="font-medium text-white truncate">
                              {th
                                ? 'การแข่งขัน EVENT HORIZON'
                                : zh
                                ? '事件视界排位赛'
                                : 'Event Horizon Ranked Run'}
                            </div>
                            <div className="font-mono-num text-[11px] text-slate-400 truncate">
                              {new Date(run.dateIso).toLocaleString()} · {correct} / {run.promptsCount}{' '}
                              {th ? 'ข้อ' : zh ? '题命中' : 'correct'}
                            </div>
                          </div>
                          <div className="text-right shrink-0">
                            <div className={`font-mono-num font-bold text-sm ${netRp >= 0 ? 'text-[#FACC15]' : 'text-rose-400'}`}>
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
              {/* Trophy Vault (14 Trophies: 7 Quantum Ranks + 7 Apex Trophies) */}
              <div className="space-y-2.5 min-w-0 max-w-full">
                <div className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-200 min-w-0">
                  <div className="flex items-center gap-2 min-w-0">
                    <Trophy className="w-4 h-4 text-[#FACC15] shrink-0" />
                    <span className="truncate">
                      {th
                        ? `ตู้โชว์ถ้วยรางวัล (Trophy Vault · ${unlockedTrophyCount}/14)`
                        : zh
                        ? `量子奖杯陈列柜（${unlockedTrophyCount}/14）`
                        : `Trophy Vault (${unlockedTrophyCount}/14)`}
                    </span>
                  </div>
                  <span className="font-mono-num text-[11px] text-[var(--theme-accent)] shrink-0">
                    {Math.round((unlockedTrophyCount / 14) * 100)}%
                  </span>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2 md:gap-2.5 w-full max-w-full">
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

                    const isPinned = (profile.pinnedShowcase ?? []).includes(rId);

                    return (
                      <div
                        key={rId}
                        className={`relative min-w-0 max-w-full w-full overflow-hidden flex flex-col items-center text-center p-2 md:p-2.5 border transition-colors ${
                          isPinned
                            ? 'bg-[var(--theme-bg-elevated)] border-amber-400 shadow-[0_0_12px_rgba(250,204,21,0.25)]'
                            : unlocked
                            ? apex
                              ? 'bg-[var(--theme-bg-elevated)] border-amber-400/55 shadow-[0_0_12px_rgba(250,204,21,0.12)]'
                              : 'bg-[var(--theme-bg-surface)] border-slate-700'
                            : 'bg-[var(--theme-bg-root)]/85 border-slate-800/80'
                        }`}
                      >
                        <div className="w-full flex items-center justify-between text-[9px] font-pixel mb-1 min-w-0">
                          <span className={apex ? 'text-amber-300/80' : 'text-cyan-400/75'}>
                            {apex ? 'APEX' : 'RANK'}
                          </span>
                          <div className="flex items-center gap-1 shrink-0">
                            {unlocked ? (
                              <button
                                type="button"
                                title={
                                  isPinned
                                    ? th
                                      ? 'ปลดการปักหมุดออกจากตู้โชว์'
                                      : zh
                                      ? '取消固定至展柜'
                                      : 'Unpin from showcase'
                                    : th
                                    ? 'ปักหมุดโชว์เกียรติยศ'
                                    : zh
                                    ? '固定至荣誉展柜'
                                    : 'Pin to showcase'
                                }
                                onClick={() => void handleQuickPinToggle(rId)}
                                className={`p-1 border transition-colors cursor-pointer ${
                                  isPinned
                                    ? 'bg-amber-400/25 border-amber-400 text-amber-300 shadow-[0_0_8px_rgba(250,204,21,0.35)]'
                                    : 'bg-[#040814] border-slate-700 text-slate-400 hover:text-amber-300 hover:border-amber-400/70'
                                }`}
                              >
                                <Pin className="w-2.5 h-2.5" />
                              </button>
                            ) : (
                              <Lock className="w-3 h-3 text-slate-500" />
                            )}
                          </div>
                        </div>
                        <div className={unlocked ? '' : 'brightness-0 opacity-25'}>
                          <QuantumTrophy rankId={rId} className="w-10 h-10 md:w-12 md:h-12" />
                        </div>
                        <div
                          className="font-pixel text-[9px] md:text-[10px] font-bold mt-1.5 leading-tight line-clamp-2 w-full break-words"
                          style={{ color: unlocked ? accent : '#64748B' }}
                        >
                          {titleEn}
                        </div>
                        <div className="text-[9px] md:text-[10px] text-slate-400 leading-tight line-clamp-2 mt-1 w-full break-words">
                          {subLabel}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Achievements Section (20 Medals across 4 Branches) */}
              <div className="space-y-3 pt-2 border-t border-slate-800/90">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
                    <Award className="w-4 h-4 text-[var(--theme-accent)]" />
                    <span>
                      {th
                        ? `เหรียญตราความสำเร็จ (Achievements · ${unlockedAchievementCount}/20)`
                        : zh
                        ? `成就徽章系统（${unlockedAchievementCount}/20）`
                        : `Achievements (${unlockedAchievementCount}/20)`}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-24 h-2 bg-[var(--theme-bg-root)] border border-slate-700 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-[var(--theme-accent)] to-[#FACC15]"
                        style={{ width: `${Math.round((unlockedAchievementCount / 20) * 100)}%` }}
                      />
                    </div>
                    <span className="font-mono-num text-[11px] text-[#FACC15]">
                      {unlockedAchievementCount}/20
                    </span>
                  </div>
                </div>

                {/* Branch Filter Tabs */}
                <div className="flex flex-wrap gap-1 md:gap-1.5">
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
                        className={`px-2 md:px-2.5 py-1 border text-[10px] md:text-[11px] font-semibold transition-colors cursor-pointer ${
                          active
                            ? 'bg-[rgba(var(--theme-glow-rgb),0.2)] border-[var(--theme-accent)] text-white'
                            : 'bg-[var(--theme-bg-panel)] border-slate-700 text-slate-400 hover:text-slate-200 hover:border-slate-500'
                        }`}
                      >
                        {th ? tab.th : zh ? tab.zh : tab.en}
                      </button>
                    );
                  })}
                </div>

                {/* Achievement Cards Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 md:gap-2.5 w-full max-w-full">
                  {filteredAchievements.map((ach) => {
                    const unlocked = unlockedAchievementIds.has(ach.id);
                    const masked = Boolean(ach.isSecret && !unlocked);
                    const currentVal = ach.getCurrent(profile);
                    const pct = unlocked
                      ? 100
                      : masked
                      ? 0
                      : Math.min(100, Math.round((currentVal / ach.target) * 100));

                    const isPinned = (profile.pinnedShowcase ?? []).includes(ach.id);

                    return (
                      <div
                        key={ach.id}
                        className={`min-w-0 max-w-full overflow-hidden flex items-start gap-2 md:gap-3 p-2.5 md:p-3 border transition-colors ${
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
                              {unlocked && (
                                <button
                                  type="button"
                                  title={
                                    isPinned
                                      ? th
                                        ? 'ปลดการปักหมุดออกจากตู้โชว์'
                                        : zh
                                        ? '取消固定至展柜'
                                        : 'Unpin from showcase'
                                      : th
                                      ? 'ปักหมุดโชว์เกียรติยศ'
                                      : zh
                                      ? '固定至荣誉展柜'
                                      : 'Pin to showcase'
                                  }
                                  onClick={() => void handleQuickPinToggle(ach.id)}
                                  className={`p-1 border transition-colors cursor-pointer ${
                                    isPinned
                                      ? 'bg-amber-400/25 border-amber-400 text-amber-300 shadow-[0_0_8px_rgba(250,204,21,0.35)]'
                                      : 'bg-[#040814] border-slate-700 text-slate-400 hover:text-amber-300 hover:border-amber-400/70'
                                  }`}
                                >
                                  <Pin className="w-2.5 h-2.5" />
                                </button>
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
                      ? `คลังคำตอบระดับตำนาน (Quark & Planck · ${profile.rarestAnswers.length})`
                      : zh
                      ? `稀有观测档案馆（夸克 & 普朗克 · ${profile.rarestAnswers.length}）`
                      : `Rarest Discoveries Archive (${profile.rarestAnswers.length})`}
                  </span>
                </div>
                {profile.rarestAnswers.length === 0 ? (
                  <div className="text-xs text-slate-400 py-5 text-center border border-slate-800 bg-[var(--theme-bg-surface)]/40">
                    {th
                      ? 'ตอบคำตอบระดับ Quark-Gluon (85 pts) หรือ Planck Singularity (100 pts) เพื่อสะสมในคลังนี้!'
                      : zh
                      ? '命中夸克胶子级 (85 pts) 或普朗克奇点级 (100 pts) 答案即可永久收录至此档案馆！'
                      : 'Answer Quark-Gluon or Planck Singularity picks to record discoveries here!'}
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    {profile.rarestAnswers.map((item, idx) => (
                      <div
                        key={`${item.promptId}-${idx}`}
                        className="min-w-0 max-w-full overflow-hidden flex items-center justify-between gap-2 md:gap-3 bg-[var(--theme-bg-surface)] border border-slate-800 px-2.5 md:px-3 py-2 text-xs"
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

        {/* Footer Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 md:gap-3 pt-2 border-t border-slate-800 shrink-0 min-w-0">
          <div className="text-xs text-slate-400 font-mono-num">
            TOTAL XP: {profile.xp.toLocaleString()}
          </div>
          <button
            type="button"
            disabled={downloadingPng}
            onClick={() => void handleDownloadIdPng()}
            className="w-full md:w-auto inline-flex items-center justify-center gap-2 px-3 py-2 md:px-4 md:py-2.5 bg-gradient-to-r from-cyan-500 to-purple-600 hover:from-cyan-400 hover:to-purple-500 disabled:opacity-50 border-2 border-cyan-300 text-white font-sans font-bold text-xs md:text-sm cursor-pointer"
          >
            <Download className="w-4 h-4 shrink-0" />
            <span>
              {downloadingPng
                ? th
                  ? 'กำลังสร้างการ์ด PNG...'
                  : zh
                  ? '正在生成 PNG 档案卡...'
                  : 'Exporting PNG...'
                : th
                ? 'ดาวน์โหลดบัตรนักวิจัย (Download ID PNG)'
                : zh
                ? '下载研究员档案卡 (PNG)'
                : 'Download Researcher ID PNG'}
            </span>
          </button>
        </div>
      </div>

      {/* Separate Dedicated Avatar & Frame Customizer Modal */}
      {customizerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/92 backdrop-blur-sm px-3 sm:px-4 py-4"
        >
          <div className="w-full max-w-full md:max-w-2xl min-w-0 overflow-x-hidden bg-[var(--theme-bg-panel)] border-2 border-[var(--theme-accent)] p-3 md:p-6 pixel-cta-glow flex flex-col gap-3 md:gap-4 max-h-[92dvh] font-sans">
            {/* Customizer Header */}
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-800 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <Palette className="w-5 h-5 text-[var(--theme-accent)] shrink-0" />
                <div className="min-w-0">
                  <h4 className="font-pixel text-sm sm:text-base font-bold text-white truncate">
                    {th
                      ? 'ปรับแต่ง Avatar & กรอบรูป'
                      : zh
                      ? '自定义像素头像与边框'
                      : 'CUSTOMIZE AVATAR & FRAME'}
                  </h4>
                  <p className="text-xs text-slate-400">
                    {th
                      ? 'เลือกตัวละครนักวิจัยและกรอบรูปที่ปลดล็อกแล้ว'
                      : zh
                      ? '预览并装备已解锁的研究员像素头像与荣誉边框'
                      : 'Preview and equip unlocked pixel avatars & frames'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setCustomizerOpen(false)}
                aria-label={zh ? '关闭自定义窗口' : 'Close customizer'}
                className="p-1.5 text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Top Real-Time Preview Stage */}
            <div className="flex flex-col sm:flex-row items-center gap-4 bg-[var(--theme-bg-surface)] border border-slate-700/80 px-4 py-3.5 shrink-0">
              <div
                className="p-1.5 bg-[var(--theme-bg-root)] border border-slate-700/80 shrink-0"
                style={{
                  boxShadow: `0 0 22px ${activeDraftFrameMeta.accentColor}40`,
                }}
              >
                <PixelFrame
                  frameId={draftFrame}
                  avatarId={draftAvatar}
                  sizeClass="w-24 h-24 sm:w-28 sm:h-28"
                />
              </div>
              <div className="flex-1 min-w-0 text-center sm:text-left space-y-1.5">
                <div className="text-[11px] font-pixel text-[var(--theme-accent)] tracking-wider">
                  {th ? 'ตัวอย่างแบบเรียลไทม์' : zh ? '实时预览' : 'LIVE PREVIEW'}
                </div>
                <div className="text-base font-bold text-white truncate">
                  {activeDraftAvatarMeta.code} ·{' '}
                  {th
                    ? activeDraftAvatarMeta.nameTh
                    : zh
                    ? activeDraftAvatarMeta.nameZh
                    : activeDraftAvatarMeta.nameEn}
                </div>
                <div className="text-xs text-slate-300">
                  {th
                    ? activeDraftAvatarMeta.descTh
                    : zh
                    ? activeDraftAvatarMeta.descZh
                    : activeDraftAvatarMeta.descEn}
                </div>
                <div className="text-xs font-medium pt-0.5">
                  <span className="text-slate-400">
                    {th ? 'กรอบที่เลือก: ' : zh ? '当前边框: ' : 'Frame: '}
                  </span>
                  <span style={{ color: activeDraftFrameMeta.accentColor }}>
                    {th
                      ? activeDraftFrameMeta.nameTh
                      : zh
                      ? activeDraftFrameMeta.nameZh
                      : activeDraftFrameMeta.nameEn}
                  </span>
                </div>
                <div className="pt-0.5">
                  {draftTitle === 'chaos_void' ? (
                    <ChaosVoidTitle language={language} variant="card" showLimitedTag />
                  ) : draftTitle === 'gratitude_gold' ? (
                    <GoldShimmerTitle language={language} variant="card" showSpecialTag />
                  ) : (
                    (() => {
                      const draftMeta = getTitleMeta(draftTitle);
                      return (
                        <div className="text-xs font-medium" style={{ color: draftMeta.accentColor }}>
                          {th ? draftMeta.titleTh : zh ? draftMeta.titleZh : draftMeta.titleEn}
                        </div>
                      );
                    })()
                  )}
                </div>
              </div>
            </div>

            {/* 3 Clear Tabs: Avatars vs Frames vs Titles */}
            <div className="grid grid-cols-3 gap-1 md:gap-2 p-1 bg-[var(--theme-bg-surface)] border border-slate-700/80 shrink-0 w-full max-w-full">
              <button
                type="button"
                onClick={() => setCustomizerTab('avatars')}
                className={`min-w-0 inline-flex items-center justify-center gap-1 md:gap-1.5 py-2 md:py-2.5 px-1.5 md:px-2.5 text-[10px] md:text-xs leading-tight font-semibold transition-all cursor-pointer whitespace-normal md:whitespace-nowrap text-center ${
                  customizerTab === 'avatars'
                    ? 'bg-[rgba(var(--theme-glow-rgb),0.2)] border border-[var(--theme-accent)] text-white shadow-[0_0_12px_rgba(var(--theme-glow-rgb),0.28)]'
                    : 'border border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <Users className="w-3.5 h-3.5 text-[var(--theme-accent)] shrink-0" />
                <span>
                  {th
                    ? `นักวิจัย (${unlockedAvatarCount}/${PIXEL_AVATARS.length})`
                    : zh
                    ? `头像 (${unlockedAvatarCount}/${PIXEL_AVATARS.length})`
                    : `Avatars (${unlockedAvatarCount}/${PIXEL_AVATARS.length})`}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setCustomizerTab('frames')}
                className={`min-w-0 inline-flex items-center justify-center gap-1 md:gap-1.5 py-2 md:py-2.5 px-1.5 md:px-2.5 text-[10px] md:text-xs leading-tight font-semibold transition-all cursor-pointer whitespace-normal md:whitespace-nowrap text-center ${
                  customizerTab === 'frames'
                    ? 'bg-[#A855F7]/25 border border-[#C084FC] text-white shadow-[0_0_12px_rgba(192,132,252,0.3)]'
                    : 'border border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <Frame className="w-3.5 h-3.5 text-[#C084FC] shrink-0" />
                <span>
                  {th
                    ? `กรอบรูป (${unlockedFrameCount}/${PIXEL_FRAMES.length})`
                    : zh
                    ? `边框 (${unlockedFrameCount}/${PIXEL_FRAMES.length})`
                    : `Frames (${unlockedFrameCount}/${PIXEL_FRAMES.length})`}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setCustomizerTab('titles')}
                className={`min-w-0 inline-flex items-center justify-center gap-1 md:gap-1.5 py-2 md:py-2.5 px-1.5 md:px-2.5 text-[10px] md:text-xs leading-tight font-semibold transition-all cursor-pointer whitespace-normal md:whitespace-nowrap text-center ${
                  customizerTab === 'titles'
                    ? 'bg-[#021A0B] border border-[#00FF66] text-[#ECFDF5] shadow-[0_0_12px_rgba(0,255,102,0.3)]'
                    : 'border border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <Terminal className="w-3.5 h-3.5 text-[#00FF66] shrink-0" />
                <span>
                  {th
                    ? `ฉายา (${unlockedTitleCount}/${RESEARCHER_TITLES.length})`
                    : zh
                    ? `称号 (${unlockedTitleCount}/${RESEARCHER_TITLES.length})`
                    : `Titles (${unlockedTitleCount}/${RESEARCHER_TITLES.length})`}
                </span>
              </button>
            </div>

            {/* Selection Grid */}
            <div className="flex-1 min-h-0 min-w-0 w-full max-w-full overflow-y-auto overscroll-contain overflow-x-hidden pr-0 md:pr-1">
              {customizerTab === 'avatars' ? (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2 md:gap-2.5 w-full max-w-full">
                  {PIXEL_AVATARS.map((av) => {
                    const unlocked = isAvatarUnlocked(av.id, profile);
                    const selected = draftAvatar === av.id;
                    return (
                      <button
                        key={av.id}
                        type="button"
                        disabled={!unlocked}
                        title={
                          unlocked
                            ? th
                              ? av.descTh
                              : zh
                              ? av.descZh
                              : av.descEn
                            : th
                            ? av.unlockHintTh
                            : zh
                            ? av.unlockHintZh
                            : av.unlockHintEn
                        }
                        onClick={() => setDraftAvatar(av.id)}
                        className={`relative min-w-0 max-w-full w-full overflow-hidden flex flex-col items-center p-2 md:p-2.5 border-2 text-center transition-all ${
                          selected
                            ? 'bg-[rgba(var(--theme-glow-rgb),0.2)] border-[var(--theme-accent)] shadow-[0_0_16px_rgba(var(--theme-glow-rgb),0.45)]'
                            : unlocked
                            ? 'bg-[var(--theme-bg-surface)] border-slate-700 hover:border-[var(--theme-accent)]/60 cursor-pointer'
                            : 'bg-[var(--theme-bg-root)] border-slate-800 opacity-65 cursor-not-allowed'
                        }`}
                      >
                        {selected && (
                          <span className="absolute top-1.5 right-1.5 w-4 h-4 flex items-center justify-center bg-[var(--theme-accent)] text-slate-950">
                            <Check className="w-3 h-3 stroke-[3]" />
                          </span>
                        )}
                        <div className="relative">
                          <PixelAvatar
                            avatarId={av.id}
                            className={`w-16 h-16 ${unlocked ? '' : 'grayscale opacity-40'}`}
                          />
                          {!unlocked && (
                            <Lock className="w-4 h-4 text-amber-300 absolute inset-0 m-auto" />
                          )}
                        </div>
                        <div className="text-[11px] font-bold text-white mt-1.5 truncate w-full">
                          {av.code}{' '}
                          {!unlocked && (
                            <Lock className="w-2.5 h-2.5 inline text-amber-300 -mt-0.5" />
                          )}
                        </div>
                        <div className="text-[10px] text-slate-300 leading-tight line-clamp-2 w-full mt-0.5">
                          {unlocked
                            ? th
                              ? av.nameTh
                              : zh
                              ? av.nameZh
                              : av.nameEn
                            : th
                            ? av.unlockHintTh
                            : zh
                            ? av.unlockHintZh
                            : av.unlockHintEn}
                        </div>
                      </button>
                    );
                  })}
                </div>
              ) : customizerTab === 'frames' ? (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2 md:gap-2.5 w-full max-w-full">
                  {PIXEL_FRAMES.map((fr) => {
                    const unlocked = isFrameUnlocked(fr.id, profile);
                    const selected = draftFrame === fr.id;
                    return (
                      <button
                        key={fr.id}
                        type="button"
                        disabled={!unlocked}
                        title={
                          th ? fr.unlockHintTh : zh ? fr.unlockHintZh : fr.unlockHintEn
                        }
                        onClick={() => setDraftFrame(fr.id)}
                        className={`relative min-w-0 max-w-full w-full overflow-hidden flex flex-col items-center p-2 md:p-2.5 border-2 text-center transition-all ${
                          selected
                            ? 'bg-purple-500/20 border-[#38BDF8] shadow-[0_0_16px_rgba(56,189,248,0.45)]'
                            : unlocked
                            ? 'bg-[#0B172B] border-slate-700 hover:border-purple-400/60 cursor-pointer'
                            : 'bg-[#050814] border-slate-800 opacity-65 cursor-not-allowed'
                        }`}
                      >
                        {selected && (
                          <span className="absolute top-1.5 right-1.5 z-20 w-4 h-4 flex items-center justify-center bg-[#38BDF8] text-slate-950">
                            <Check className="w-3 h-3 stroke-[3]" />
                          </span>
                        )}
                        <div className="relative">
                          <PixelFrame
                            frameId={fr.id}
                            sizeClass={`w-16 h-16 ${unlocked ? '' : 'grayscale opacity-45'}`}
                          />
                          {!unlocked && (
                            <Lock className="w-4 h-4 text-amber-300 absolute bottom-1 right-1 z-20" />
                          )}
                        </div>
                        <div
                          className="text-[11px] font-bold mt-1.5 truncate w-full"
                          style={{ color: unlocked ? fr.accentColor : '#64748B' }}
                        >
                          {!unlocked && (
                            <Lock className="w-2.5 h-2.5 inline text-amber-300 mr-1 -mt-0.5" />
                          )}
                          {th ? fr.nameTh : zh ? fr.nameZh : fr.nameEn}
                        </div>
                        <div className="text-[10px] text-slate-400 leading-tight line-clamp-2 w-full mt-0.5">
                          {th ? fr.unlockHintTh : zh ? fr.unlockHintZh : fr.unlockHintEn}
                        </div>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 md:gap-2.5 w-full max-w-full">
                  {[...RESEARCHER_TITLES]
                    .sort((a, b) => {
                      const rank = (tier?: string) =>
                        tier === 'gold_special' ? 2 : tier === 'limited' ? 1 : 0;
                      return rank(b.tier) - rank(a.tier);
                    })
                    .map((t) => {
                      const unlocked = isTitleUnlocked(t.id, profile);
                      const selected = draftTitle === t.id;
                      const isLimitedTitle = t.tier === 'limited';
                      const isGoldTitle = t.tier === 'gold_special';
                      return (
                        <button
                          key={t.id}
                          type="button"
                          disabled={!unlocked}
                          title={th ? t.unlockHintTh : zh ? t.unlockHintZh : t.unlockHintEn}
                          onClick={() =>
                            setDraftTitle(
                              selected && (isGoldTitle || isLimitedTitle)
                                ? getHighestUnlockedTitle(profile)
                                : t.id
                            )
                          }
                          className={`relative min-w-0 max-w-full w-full overflow-hidden flex flex-col gap-1.5 p-2.5 border-2 text-left transition-all ${
                            isLimitedTitle
                              ? `sm:col-span-2 chaos-void-card-shell bg-gradient-to-br from-[#021A0B] via-[#010C05] to-[#000502] ${
                                  selected
                                    ? 'border-[#00FF66] shadow-[0_0_24px_rgba(0,255,102,0.45)]'
                                    : unlocked
                                    ? 'border-[#00FF66]/80 hover:border-[#86EFAC] cursor-pointer'
                                    : 'border-[#00FF66]/35 opacity-75 cursor-not-allowed'
                                }`
                              : isGoldTitle
                              ? `sm:col-span-2 bg-gradient-to-br from-[#1F1604] via-[#100B02] to-[#1F1604] ${
                                  selected
                                    ? 'border-[#FEF08A] shadow-[0_0_24px_rgba(250,204,21,0.5)]'
                                    : unlocked
                                    ? 'border-[#FACC15]/85 hover:border-[#FEF08A] cursor-pointer'
                                    : 'border-[#FACC15]/35 opacity-75 cursor-not-allowed'
                                }`
                              : selected
                              ? 'bg-[rgba(var(--theme-glow-rgb),0.2)] border-[var(--theme-accent)] shadow-[0_0_16px_rgba(var(--theme-glow-rgb),0.4)]'
                              : unlocked
                              ? 'bg-[var(--theme-bg-surface)] border-slate-700 hover:border-slate-500 cursor-pointer'
                              : 'bg-[var(--theme-bg-root)] border-slate-800 opacity-65 cursor-not-allowed'
                          }`}
                        >
                          {selected && (
                            <span
                              className={`absolute top-2 right-2 z-20 w-4 h-4 flex items-center justify-center ${
                                isLimitedTitle
                                  ? 'bg-[#00FF66] text-[#010A04]'
                                  : isGoldTitle
                                  ? 'bg-[#FACC15] text-[#140D02]'
                                  : 'bg-[var(--theme-accent)] text-slate-950'
                              }`}
                            >
                              <Check className="w-3 h-3 stroke-[3]" />
                            </span>
                          )}
                          {isLimitedTitle ? (
                            <>
                              <div className="flex flex-wrap items-center gap-1.5 pr-6">
                                <span className="chaos-void-limited-badge inline-flex items-center gap-1 px-2 py-0.5 bg-[#00FF66] text-[#010A04] font-chaos-mono text-[9px] font-bold tracking-[0.14em] uppercase">
                                  <Terminal className="w-2.5 h-2.5 shrink-0" />
                                  <span>LIMITED EDITION</span>
                                </span>
                                {!unlocked && (
                                  <span className="inline-flex items-center gap-1 text-[10px] font-mono-num text-[#86EFAC]/80">
                                    <Lock className="w-3 h-3" />
                                    <span>33 QC</span>
                                  </span>
                                )}
                              </div>
                              <ChaosVoidTitle
                                language={language}
                                variant="selector"
                                muted={!unlocked}
                                className="w-full"
                              />
                              <div className="text-[10px] text-[#86EFAC]/75 leading-tight">
                                {th ? t.unlockHintTh : zh ? t.unlockHintZh : t.unlockHintEn}
                              </div>
                            </>
                          ) : isGoldTitle ? (
                            <>
                              <div className="flex flex-wrap items-center gap-1.5 pr-6">
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#FACC15] text-[#140D02] font-mono-num text-[9px] font-black tracking-[0.14em] uppercase">
                                  <Sparkles className="w-2.5 h-2.5 shrink-0" />
                                  <span>LUXURY GOLD</span>
                                </span>
                                {!unlocked ? (
                                  <span className="inline-flex items-center gap-1 text-[10px] font-mono-num text-[#FEF08A]/80">
                                    <Lock className="w-3 h-3" />
                                    <span>{th ? 'ฟรีในร้านค้า' : zh ? '商店免费' : 'FREE IN SHOP'}</span>
                                  </span>
                                ) : selected ? (
                                  <span className="text-[10px] font-mono-num text-[#FEF08A]/85">
                                    {th ? 'กดซ้ำเพื่อถอดออก' : zh ? '再次点击卸下' : 'Click again to unequip'}
                                  </span>
                                ) : null}
                              </div>
                              <GoldShimmerTitle
                                language={language}
                                variant="selector"
                                muted={!unlocked}
                                className="w-full"
                              />
                              <div className="text-[10px] text-[#FEF08A]/75 leading-tight">
                                {th ? t.unlockHintTh : zh ? t.unlockHintZh : t.unlockHintEn}
                              </div>
                            </>
                          ) : (
                            <>
                              <div
                                className="text-xs font-bold truncate pr-6"
                                style={{ color: unlocked ? t.accentColor : '#64748B' }}
                              >
                                {!unlocked && (
                                  <Lock className="w-2.5 h-2.5 inline text-amber-300 mr-1 -mt-0.5" />
                                )}
                                {th ? t.titleTh : zh ? t.titleZh : t.titleEn}
                              </div>
                              <div className="text-[10px] text-slate-400 leading-tight">
                                {th ? t.unlockHintTh : zh ? t.unlockHintZh : t.unlockHintEn}
                              </div>
                            </>
                          )}
                        </button>
                      );
                    })}
                </div>
              )}
            </div>

            {/* Customizer Save / Cancel Actions */}
            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-800 shrink-0">
              <button
                type="button"
                disabled={saving}
                onClick={() => setCustomizerOpen(false)}
                className="px-4 py-2.5 bg-transparent hover:bg-slate-800/70 border border-slate-700 text-xs font-semibold text-slate-300 transition-colors cursor-pointer"
              >
                {th ? 'ยกเลิก' : zh ? '取消' : 'Cancel'}
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() =>
                  void persistCustomization(
                    {
                      selectedAvatar: draftAvatar,
                      selectedFrame: draftFrame,
                      equippedTitle: draftTitle,
                    },
                    true
                  )
                }
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-cyan-500 to-purple-600 hover:from-cyan-400 hover:to-purple-500 disabled:opacity-50 border-2 border-cyan-300 text-white font-sans font-bold text-xs sm:text-sm transition-all cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>
                  {saving
                    ? th
                      ? 'กำลังบันทึก...'
                      : zh
                      ? '保存中...'
                      : 'Saving...'
                    : th
                    ? 'บันทึกการเปลี่ยนแปลง (Save)'
                    : zh
                    ? '保存更改'
                    : 'Save Changes'}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Dedicated Showcase Picker Modal */}
      <ShowcasePickerModal
        language={language}
        profile={profile}
        initialTargetSlot={pickerTargetSlot}
        isOpen={showcasePickerOpen}
        onClose={() => setShowcasePickerOpen(false)}
        onSaveShowcase={handleSaveShowcase}
      />
    </div>
  );
};
