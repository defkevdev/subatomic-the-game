import React, { useState } from 'react';
import {
  Check,
  Download,
  Edit3,
  Lock,
  LogOut,
  Sparkles,
  Trophy,
  UserCheck,
  X,
} from 'lucide-react';
import { ALL_PROMPTS, CATEGORIES } from '../data/prompts';
import { saveResearcherCustomization } from '../services/researcherService';
import {
  Language,
  PixelAvatarId,
  PixelFrameId,
  ResearcherProfile,
  ResearcherTitleId,
} from '../types/game';
import { QUANTUM_RANKS } from '../utils/quantumRank';
import { formatQuantumScale } from '../utils/quantumScale';
import { renderResearcherIdCardPng } from '../utils/researcherCardCanvas';
import {
  ALL_QUANTUM_RANK_ORDER,
  formatResearcherIdCode,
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
import { PixelAvatar } from './PixelAvatar';
import { PixelFrame } from './PixelFrame';
import { QuantumTrophy } from './QuantumTrophy';

interface ResearcherIdModalProps {
  language: Language;
  profile: ResearcherProfile;
  onProfileUpdated: (next: ResearcherProfile) => void;
  onSignOut: () => void;
  onClose: () => void;
}

type ModalTab = 'overview' | 'vault' | 'customize';

export const ResearcherIdModal: React.FC<ResearcherIdModalProps> = ({
  language,
  profile,
  onProfileUpdated,
  onSignOut,
  onClose,
}) => {
  const th = language === 'th';
  const [activeTab, setActiveTab] = useState<ModalTab>('overview');

  // Editable Profile State
  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState(profile.displayName);
  const [draftAvatar, setDraftAvatar] = useState<PixelAvatarId>(profile.selectedAvatar);
  const [draftFrame, setDraftFrame] = useState<PixelFrameId>(profile.selectedFrame);
  const [draftTitle, setDraftTitle] = useState<ResearcherTitleId>(profile.equippedTitle);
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

  const persistCustomization = async (overrides?: {
    displayName?: string;
    selectedAvatar?: PixelAvatarId;
    selectedFrame?: PixelFrameId;
    equippedTitle?: ResearcherTitleId;
  }) => {
    const nextName = (overrides?.displayName ?? nameInput).trim() || profile.displayName;
    const nextAvatar = overrides?.selectedAvatar ?? draftAvatar;
    const nextFrame = overrides?.selectedFrame ?? draftFrame;
    const nextTitle = overrides?.equippedTitle ?? draftTitle;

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
      soundEngine.playTierSound('rare');
      setSaveMessage(th ? 'บันทึกข้อมูลลง Cloud แล้ว ✓' : 'Saved to Cloud ✓');
      window.setTimeout(() => setSaveMessage(null), 2500);
    } catch {
      setSaveMessage(th ? 'บันทึกไม่สำเร็จ กรุณาลองใหม่' : 'Save failed, please retry.');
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

  const maxCategoryPoints = Math.max(
    100,
    ...masteryEntries.map((m) => m.totalPoints)
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 backdrop-blur-xs px-3 sm:px-4 py-4"
    >
      <div
        className="w-full max-w-3xl bg-[#071122] border-2 p-4 sm:p-6 pixel-cta-glow flex flex-col gap-4 max-h-[93dvh] font-sans"
        style={{ borderColor: titleMeta.accentColor }}
      >
        {/* Top Lab Pass Header Bar */}
        <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <UserCheck className="w-5 h-5 text-[#38BDF8] shrink-0" />
            <div className="min-w-0">
              <div className="font-pixel text-sm sm:text-base font-bold text-white truncate">
                {th ? 'บัตรประจำตัวนักวิจัยควอนตัม' : 'QUANTUM RESEARCHER ID CARD'}
              </div>
              <div className="font-mono-num text-[11px] text-[#38BDF8] tracking-wider">
                RESEARCHER ID: {researcherCode} · CLOUD SYNC ACTIVE
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-[#0B172B] hover:bg-rose-950/60 border border-slate-700 hover:border-rose-400/60 text-xs text-slate-300 hover:text-rose-200 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{th ? 'ออกจากระบบ' : 'Sign Out'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="p-1.5 text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Hero Researcher Card Identity Strip */}
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 bg-[#0B172B]/85 border border-slate-700/80 p-4 shrink-0">
          <div className="flex flex-col items-center gap-2 shrink-0">
            <PixelFrame
              frameId={activeTab === 'customize' ? draftFrame : profile.selectedFrame}
              avatarId={activeTab === 'customize' ? draftAvatar : profile.selectedAvatar}
              sizeClass="w-24 h-24"
            />
            <button
              type="button"
              onClick={() => setActiveTab('customize')}
              className="text-[11px] font-medium text-[#38BDF8] hover:text-cyan-300 underline cursor-pointer"
            >
              {th ? 'เปลี่ยน Avatar / กรอบ' : 'Customize Look'}
            </button>
          </div>

          <div className="flex-1 w-full min-w-0 space-y-2.5 text-center sm:text-left">
            {/* Editable Display Name */}
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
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
                    className="flex-1 px-2.5 py-1 bg-[#050814] border border-[#38BDF8] text-sm font-bold text-white outline-none"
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
                  <h3 className="text-lg sm:text-xl font-bold text-white truncate max-w-full">
                    {profile.displayName}
                  </h3>
                  <button
                    type="button"
                    onClick={() => {
                      setNameInput(profile.displayName);
                      setEditingName(true);
                    }}
                    aria-label="Edit Display Name"
                    className="p-1 text-slate-400 hover:text-[#38BDF8] cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                </>
              )}
            </div>

            {/* Dynamic Clearance Role + Quick Role Switcher */}
            <div className="space-y-1.5">
              <div
                className="text-xs sm:text-sm font-semibold"
                style={{ color: titleMeta.accentColor }}
              >
                {th ? `${titleMeta.titleTh} · ${titleMeta.titleEn}` : titleMeta.titleEn}
              </div>
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-1">
                {RESEARCHER_TITLES.map((t) => {
                  const unlocked = isTitleUnlocked(t.id, profile);
                  const active = profile.equippedTitle === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      disabled={!unlocked || saving}
                      title={th ? t.unlockHintTh : t.unlockHintEn}
                      onClick={() => {
                        setDraftTitle(t.id);
                        void persistCustomization({ equippedTitle: t.id });
                      }}
                      className={`px-2 py-0.5 border text-[10px] font-medium transition-colors ${
                        active
                          ? 'bg-cyan-500/20 border-[#38BDF8] text-white'
                          : unlocked
                          ? 'bg-[#071122] border-slate-700 text-slate-300 hover:border-slate-500 cursor-pointer'
                          : 'bg-[#050814] border-slate-800 text-slate-600 cursor-not-allowed'
                      }`}
                    >
                      {unlocked ? '' : '🔒 '}
                      {th ? t.titleTh : t.titleEn}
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
              <div className="w-full h-3 bg-[#050814] border border-slate-700 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#38BDF8] via-[#A855F7] to-[#FACC15] transition-all duration-500"
                  style={{ width: `${Math.max(2, levelState.progressPct)}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Sub-Tabs Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div className="inline-flex p-1 bg-[#0B172B] border border-slate-700/70 gap-1">
            <button
              type="button"
              onClick={() => setActiveTab('overview')}
              className={`px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'overview'
                  ? 'bg-[#38BDF8]/20 text-[#38BDF8] border border-[#38BDF8]/50'
                  : 'text-slate-400 hover:text-slate-200 border border-transparent'
              }`}
            >
              {th ? 'สถิติ & ความถนัด' : 'Stats & Mastery'}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('vault')}
              className={`px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'vault'
                  ? 'bg-[#38BDF8]/20 text-[#38BDF8] border border-[#38BDF8]/50'
                  : 'text-slate-400 hover:text-slate-200 border border-transparent'
              }`}
            >
              {th
                ? `ถ้วยรางวัล (${profile.unlockedRanks.length}/7) & คลังลึก`
                : `Vault (${profile.unlockedRanks.length}/7)`}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('customize')}
              className={`px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'customize'
                  ? 'bg-[#38BDF8]/20 text-[#38BDF8] border border-[#38BDF8]/50'
                  : 'text-slate-400 hover:text-slate-200 border border-transparent'
              }`}
            >
              {th ? 'ปรับแต่ง Avatar & กรอบ' : 'Avatars & Frames'}
            </button>
          </div>

          {saveMessage && (
            <span className="text-xs font-medium text-emerald-300">{saveMessage}</span>
          )}
        </div>

        {/* Scrollable Tab Content */}
        <div className="flex-1 min-h-[200px] overflow-y-auto pr-1 space-y-4">
          {activeTab === 'overview' && (
            <>
              {/* 4 Core Stat Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div className="bg-[#0B172B]/90 border border-slate-800 px-3 py-2.5">
                  <div className="text-[11px] text-slate-400">
                    {th ? 'สเกลเล็กที่สุด' : 'Smallest Scale'}
                  </div>
                  <div className="font-mono-num text-base font-bold text-[#38BDF8] mt-0.5">
                    {bestExponent > 0 ? bestScaleFmt.shortText : '1 km'}
                  </div>
                </div>
                <div className="bg-[#0B172B]/90 border border-slate-800 px-3 py-2.5">
                  <div className="text-[11px] text-slate-400">
                    {th ? 'ระดับ Planck สะสม' : 'Planck Hits'}
                  </div>
                  <div className="font-mono-num text-base font-bold text-[#FACC15] mt-0.5">
                    {profile.stats.totalPlanckHits}
                  </div>
                </div>
                <div className="bg-[#0B172B]/90 border border-slate-800 px-3 py-2.5">
                  <div className="text-[11px] text-slate-400">
                    {th ? 'จำนวนรอบที่ทดลอง' : 'Total Runs'}
                  </div>
                  <div className="font-mono-num text-base font-bold text-[#F472B6] mt-0.5">
                    {profile.stats.totalRuns}
                  </div>
                </div>
                <div className="bg-[#0B172B]/90 border border-slate-800 px-3 py-2.5">
                  <div className="text-[11px] text-slate-400">
                    {th ? 'โจทย์ที่ค้นพบ' : 'Explored'}
                  </div>
                  <div className="font-mono-num text-base font-bold text-emerald-400 mt-0.5">
                    {profile.seenPromptIds.length}/{ALL_PROMPTS.length}
                  </div>
                </div>
              </div>

              {/* Category Mastery Bars */}
              <div className="space-y-2">
                <div className="text-xs font-semibold text-slate-300">
                  {th ? 'ความถนัดแยกตามหมวดหมู่' : 'Category Mastery'}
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
                            {th ? cat.labelTh : cat.labelEn}
                          </span>
                          <span className="font-mono-num text-[11px] text-slate-400 shrink-0">
                            {runs > 0
                              ? `${totalPoints.toLocaleString()} pts (${runs})`
                              : th
                              ? 'ยังไม่เคยเล่น'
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
          )}

          {activeTab === 'vault' && (
            <>
              {/* Trophy Vault */}
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
                  <Trophy className="w-4 h-4 text-[#FACC15]" />
                  <span>
                    {th
                      ? 'ตู้โชว์ถ้วยรางวัล (Trophy Vault · 7 แรงก์)'
                      : 'Trophy Vault (7 Quantum Ranks)'}
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {ALL_QUANTUM_RANK_ORDER.map((rId) => {
                    const rankInfo = QUANTUM_RANKS[rId];
                    const unlocked = profile.unlockedRanks.includes(rId);
                    return (
                      <div
                        key={rId}
                        className={`flex flex-col items-center text-center p-2.5 border ${
                          unlocked
                            ? 'bg-[#0B172B] border-slate-700'
                            : 'bg-[#050814]/80 border-slate-800/80'
                        }`}
                      >
                        <div className={unlocked ? '' : 'brightness-0 opacity-25'}>
                          <QuantumTrophy rankId={rId} className="w-12 h-12" />
                        </div>
                        <div
                          className="font-pixel text-[10px] font-bold mt-1 truncate w-full"
                          style={{ color: unlocked ? rankInfo.color : '#475569' }}
                        >
                          {rankInfo.titleEn}
                        </div>
                        <div className="text-[11px] text-slate-400 truncate w-full">
                          {unlocked ? rankInfo.titleTh : th ? 'ยังไม่ปลดล็อก' : 'Locked'}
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
                      : `Rarest Discoveries Archive (${profile.rarestAnswers.length})`}
                  </span>
                </div>
                {profile.rarestAnswers.length === 0 ? (
                  <div className="text-xs text-slate-400 py-5 text-center border border-slate-800 bg-[#0B172B]/40">
                    {th
                      ? 'ตอบคำตอบระดับ Quark-Gluon (85 pts) หรือ Planck Singularity (100 pts) เพื่อสะสมในคลังนี้!'
                      : 'Answer Quark-Gluon or Planck Singularity picks to record discoveries here!'}
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    {profile.rarestAnswers.map((item, idx) => (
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

          {activeTab === 'customize' && (
            <div className="space-y-5">
              {/* 10 Pixel Avatars */}
              <div className="space-y-2">
                <div className="text-xs font-semibold text-slate-200">
                  {th
                    ? 'เลือกอวาตาร์นักวิจัย (10 Pixel Avatars)'
                    : 'Choose Researcher Avatar (10 Pixel Avatars)'}
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {PIXEL_AVATARS.map((av) => {
                    const unlocked = isAvatarUnlocked(av.id, profile);
                    const selected = draftAvatar === av.id;
                    return (
                      <button
                        key={av.id}
                        type="button"
                        disabled={!unlocked}
                        title={unlocked ? (th ? av.descTh : av.descEn) : (th ? av.unlockHintTh : av.unlockHintEn)}
                        onClick={() => setDraftAvatar(av.id)}
                        className={`flex flex-col items-center p-2 border-2 text-center transition-colors ${
                          selected
                            ? 'bg-cyan-500/15 border-[#38BDF8]'
                            : unlocked
                            ? 'bg-[#0B172B] border-slate-700 hover:border-slate-500 cursor-pointer'
                            : 'bg-[#050814] border-slate-800 opacity-55 cursor-not-allowed'
                        }`}
                      >
                        <div className="relative">
                          <PixelAvatar
                            avatarId={av.id}
                            className={`w-14 h-14 ${unlocked ? '' : 'grayscale opacity-40'}`}
                          />
                          {!unlocked && (
                            <Lock className="w-4 h-4 text-amber-300 absolute inset-0 m-auto" />
                          )}
                        </div>
                        <div className="text-[11px] font-bold text-white mt-1.5 truncate w-full">
                          {av.code}
                        </div>
                        <div className="text-[10px] text-slate-400 truncate w-full">
                          {unlocked
                            ? th
                              ? av.nameTh
                              : av.nameEn
                            : th
                            ? av.unlockHintTh
                            : av.unlockHintEn}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 10 Pixel Frames */}
              <div className="space-y-2">
                <div className="text-xs font-semibold text-slate-200">
                  {th
                    ? 'เลือกกรอบรูปโปรไฟล์ (10 Pixel Frames)'
                    : 'Choose Profile Frame (10 Pixel Frames)'}
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {PIXEL_FRAMES.map((fr) => {
                    const unlocked = isFrameUnlocked(fr.id, profile);
                    const selected = draftFrame === fr.id;
                    return (
                      <button
                        key={fr.id}
                        type="button"
                        disabled={!unlocked}
                        title={th ? fr.unlockHintTh : fr.unlockHintEn}
                        onClick={() => setDraftFrame(fr.id)}
                        className={`flex flex-col items-center p-2 border-2 text-center transition-colors ${
                          selected
                            ? 'bg-cyan-500/15 border-[#38BDF8]'
                            : unlocked
                            ? 'bg-[#0B172B] border-slate-700 hover:border-slate-500 cursor-pointer'
                            : 'bg-[#050814] border-slate-800 opacity-55 cursor-not-allowed'
                        }`}
                      >
                        <div className="relative">
                          <PixelFrame
                            frameId={fr.id}
                            avatarId={draftAvatar}
                            sizeClass={`w-14 h-14 ${unlocked ? '' : 'grayscale opacity-45'}`}
                          />
                          {!unlocked && (
                            <Lock className="w-4 h-4 text-amber-300 absolute top-1 right-1 z-20" />
                          )}
                        </div>
                        <div
                          className="text-[11px] font-bold mt-1.5 truncate w-full"
                          style={{ color: unlocked ? fr.accentColor : '#64748B' }}
                        >
                          {th ? fr.nameTh : fr.nameEn}
                        </div>
                        <div className="text-[10px] text-slate-400 truncate w-full">
                          {th ? fr.unlockHintTh : fr.unlockHintEn}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex justify-end pt-1">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void persistCustomization()}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-cyan-500 to-purple-600 hover:from-cyan-400 hover:to-purple-500 disabled:opacity-50 border-2 border-cyan-300 text-white font-pixel font-bold text-xs cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  <span>
                    {saving
                      ? th
                        ? 'กำลังบันทึก...'
                        : 'SAVING...'
                      : th
                      ? 'บันทึก Avatar & กรอบลง Cloud'
                      : 'SAVE LOOK TO CLOUD'}
                  </span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800 shrink-0">
          <div className="text-xs text-slate-400 font-mono-num">
            TOTAL XP: {profile.xp.toLocaleString()}
          </div>
          <button
            type="button"
            disabled={downloadingPng}
            onClick={() => void handleDownloadIdPng()}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-cyan-500 to-purple-600 hover:from-cyan-400 hover:to-purple-500 disabled:opacity-50 border-2 border-cyan-300 text-white font-sans font-bold text-xs sm:text-sm cursor-pointer"
          >
            <Download className="w-4 h-4 shrink-0" />
            <span>
              {downloadingPng
                ? th
                  ? 'กำลังสร้างการ์ด PNG...'
                  : 'Exporting PNG...'
                : th
                ? 'ดาวน์โหลดบัตรนักวิจัย (Download ID PNG)'
                : 'Download Researcher ID PNG'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
