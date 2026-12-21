import React, { useState } from 'react';
import { Award, Check, Lock, Pin, Sparkles, Trophy, X } from 'lucide-react';
import {
  AchievementBranch,
  Language,
  ResearcherProfile,
  TrophyId,
} from '../types/game';
import {
  ACHIEVEMENTS,
  ALL_TROPHY_ORDER,
  APEX_TROPHIES,
  isApexTrophyId,
  MAX_TROPHY_COUNT,
} from '../utils/progression';
import { QUANTUM_RANKS, QuantumRankId } from '../utils/quantumRank';
import {
  getAllUnlockedShowcaseItems,
  getLocalizedShowcaseLabels,
  getShowcaseItemMeta,
  isShowcaseItemUnlocked,
  isTrophyUnlocked,
  ShowcaseItemMeta,
} from '../utils/showcase';
import { soundEngine } from '../utils/sound';
import { AchievementBadge } from './AchievementBadge';
import { QuantumTrophy } from './QuantumTrophy';

interface ShowcasePickerModalProps {
  language: Language;
  profile: ResearcherProfile;
  initialTargetSlot?: number;
  isOpen: boolean;
  onClose: () => void;
  onSaveShowcase: (nextShowcase: string[]) => Promise<void>;
}

type FilterTab = 'all' | 'trophies' | 'achievements';

export const ShowcasePickerModal: React.FC<ShowcasePickerModalProps> = ({
  language,
  profile,
  initialTargetSlot = 0,
  isOpen,
  onClose,
  onSaveShowcase,
}) => {
  const th = language === 'th';
  const zh = language === 'zh';

  const [activeTab, setActiveTab] = useState<FilterTab>('all');
  const [targetSlot, setTargetSlot] = useState<number>(initialTargetSlot);
  const [draftShowcase, setDraftShowcase] = useState<string[]>(() => {
    return (profile.pinnedShowcase ?? []).slice(0, 3);
  });
  const [saving, setSaving] = useState(false);

  if (!isOpen) return null;

  const unlockedItems = getAllUnlockedShowcaseItems(profile);
  const unlockedCount = unlockedItems.length;

  const handleToggleItem = (itemId: string) => {
    const existingIndex = draftShowcase.indexOf(itemId);

    if (existingIndex !== -1) {
      // Unpin item
      const next = draftShowcase.filter((id) => id !== itemId);
      setDraftShowcase(next);
      soundEngine.playTierSound('plankton');
      return;
    }

    // Pin item
    const next = [...draftShowcase];
    if (targetSlot >= 0 && targetSlot < 3) {
      // If target slot is already chosen, assign to target slot
      if (next.length > targetSlot) {
        next[targetSlot] = itemId;
      } else {
        // Pad with empty if needed
        while (next.length < targetSlot) {
          next.push('');
        }
        next.push(itemId);
      }
      // Filter out any empty holes
      const clean = next.filter(Boolean).slice(0, 3);
      setDraftShowcase(clean);
      // Advance target slot to next empty
      const nextEmpty = [0, 1, 2].find((idx) => !clean[idx]);
      setTargetSlot(nextEmpty !== undefined ? nextEmpty : 0);
    } else {
      if (next.length < 3) {
        next.push(itemId);
      } else {
        // Replace 3rd slot
        next[2] = itemId;
      }
      setDraftShowcase(next.slice(0, 3));
    }

    soundEngine.playTierSound('rare');
  };

  const handleClearSlot = (slotIndex: number, e: React.MouseEvent) => {
    e.stopPropagation();
    if (slotIndex < draftShowcase.length) {
      const next = draftShowcase.filter((_, idx) => idx !== slotIndex);
      setDraftShowcase(next);
      setTargetSlot(slotIndex);
      soundEngine.playTierSound('plankton');
    }
  };

  const handleSaveAndClose = async () => {
    setSaving(true);
    try {
      await onSaveShowcase(draftShowcase);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  // Build the list of selectable items based on activeTab
  let displayItems: {
    id: string;
    unlocked: boolean;
    meta: ShowcaseItemMeta | null;
  }[] = [];

  if (activeTab === 'all') {
    // Show all unlocked items first, then locked trophies and achievements
    const allTrophyIds = ALL_TROPHY_ORDER;
    const allAchIds = ACHIEVEMENTS.map((a) => a.id);
    const combined = [...allTrophyIds, ...allAchIds];

    displayItems = combined
      .map((id) => ({
        id,
        unlocked: isShowcaseItemUnlocked(id, profile),
        meta: getShowcaseItemMeta(id),
      }))
      .sort((a, b) => {
        if (a.unlocked && !b.unlocked) return -1;
        if (!a.unlocked && b.unlocked) return 1;
        return 0;
      });
  } else if (activeTab === 'trophies') {
    displayItems = ALL_TROPHY_ORDER.map((id) => ({
      id,
      unlocked: isTrophyUnlocked(id, profile),
      meta: getShowcaseItemMeta(id),
    })).sort((a, b) => {
      if (a.unlocked && !b.unlocked) return -1;
      if (!a.unlocked && b.unlocked) return 1;
      return 0;
    });
  } else {
    displayItems = ACHIEVEMENTS.map((a) => ({
      id: a.id,
      unlocked: isShowcaseItemUnlocked(a.id, profile),
      meta: getShowcaseItemMeta(a.id),
    })).sort((a, b) => {
      if (a.unlocked && !b.unlocked) return -1;
      if (!a.unlocked && b.unlocked) return 1;
      return 0;
    });
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/92 backdrop-blur-xs px-3 sm:px-4 py-4"
    >
      <div className="w-full max-w-3xl bg-[#071122] border-2 border-amber-400 p-4 sm:p-6 pixel-cta-glow flex flex-col gap-3.5 max-h-[92dvh] font-sans">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <Trophy className="w-5 h-5 text-amber-400 shrink-0" />
            <div className="min-w-0">
              <h3 className="font-pixel text-sm sm:text-base font-bold text-white truncate">
                {th
                  ? 'จัดตู้โชว์เกียรติยศ (Pinned Showcase — 3 ช่อง)'
                  : zh
                  ? '配置专属荣誉展柜 (Pinned Showcase · 3 展位)'
                  : 'PINNED SHOWCASE (3 SLOTS)'}
              </h3>
              <p className="text-xs text-slate-400 truncate">
                {th
                  ? 'เลือกถ้วยรางวัลหรือเหรียญตราที่ปลดล็อกแล้วมาจัดแสดงบนบัตรนักวิจัย'
                  : zh
                  ? '挑选已解锁的荣誉奖杯或成就徽章展示于您的研究员档案卡'
                  : 'Select unlocked trophies or achievements to display on your ID pass'}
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

        {/* 3 Showcase Slots Stage */}
        <div className="bg-[#0A152B]/90 border border-slate-700/80 p-3 sm:p-3.5 space-y-2 shrink-0">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="font-pixel text-amber-300 text-[11px] tracking-wider uppercase">
              {th ? 'ตำแหน่งในตู้โชว์ (คลิกช่องเพื่อเจาะจง)' : zh ? '展柜展示位（点击槽位以选定）' : 'SHOWCASE SLOTS (CLICK TO TARGET)'}
            </span>
            <span className="font-mono-num text-slate-400 text-[11px]">
              {draftShowcase.length} / 3 {th ? 'ชิ้น' : zh ? '项' : 'slotted'}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2 sm:gap-3">
            {[0, 1, 2].map((slotIdx) => {
              const itemId = draftShowcase[slotIdx];
              const meta = itemId ? getShowcaseItemMeta(itemId) : null;
              const isTarget = targetSlot === slotIdx;
              const labels = meta ? getLocalizedShowcaseLabels(meta, language) : null;

              if (meta && labels) {
                return (
                  <div
                    key={slotIdx}
                    onClick={() => setTargetSlot(slotIdx)}
                    className={`relative flex items-center gap-2 p-2 sm:p-2.5 border-2 transition-all cursor-pointer bg-[#050B17] ${
                      isTarget
                        ? 'border-[#38BDF8] shadow-[0_0_14px_rgba(56,189,248,0.4)]'
                        : 'hover:border-slate-500'
                    }`}
                    style={!isTarget ? { borderColor: `${meta.accentColor}99` } : undefined}
                  >
                    {/* Slot badge indicator */}
                    <span className="absolute -top-2 left-2 px-1 bg-[#071122] border border-slate-700 text-[9px] font-pixel text-slate-400">
                      {th ? `ช่อง ${slotIdx + 1}` : zh ? `展位 ${slotIdx + 1}` : `SLOT ${slotIdx + 1}`}
                    </span>

                    {/* Unpin button */}
                    <button
                      type="button"
                      title={th ? 'ปลดหมุดออกจากช่องนี้' : zh ? '从该展位移除' : 'Clear slot'}
                      onClick={(e) => handleClearSlot(slotIdx, e)}
                      className="absolute -top-2 -right-1 p-0.5 bg-rose-950/80 border border-rose-500/80 text-rose-300 hover:bg-rose-900 transition-colors cursor-pointer"
                    >
                      <X className="w-2.5 h-2.5" />
                    </button>

                    <div className="w-8 h-8 sm:w-9 sm:h-9 shrink-0 flex items-center justify-center">
                      {meta.kind === 'trophy' && meta.trophyId ? (
                        <QuantumTrophy rankId={meta.trophyId} className="w-8 h-8" />
                      ) : (
                        <AchievementBadge
                          branch={meta.branch ?? 'speed'}
                          unlocked={true}
                          accentColor={meta.accentColor}
                          className="w-8 h-8"
                        />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div
                        className="text-[9px] font-pixel truncate"
                        style={{ color: meta.accentColor }}
                      >
                        {labels.rarity}
                      </div>
                      <div className="text-[11px] font-bold text-white truncate leading-tight mt-0.5">
                        {labels.shortTitle}
                      </div>
                    </div>
                  </div>
                );
              }

              // Empty slot
              return (
                <button
                  key={slotIdx}
                  type="button"
                  onClick={() => setTargetSlot(slotIdx)}
                  className={`flex flex-col items-center justify-center p-2.5 sm:p-3 border-2 border-dashed transition-all cursor-pointer min-h-[52px] ${
                    isTarget
                      ? 'border-[#38BDF8] bg-[#38BDF8]/10 text-[#38BDF8]'
                      : 'border-slate-700 hover:border-slate-500 bg-[#050814]/60 text-slate-400 hover:text-slate-300'
                  }`}
                >
                  <span className="text-[9px] font-pixel uppercase tracking-wider mb-0.5">
                    {th ? `ช่อง ${slotIdx + 1}` : zh ? `展位 ${slotIdx + 1}` : `SLOT ${slotIdx + 1}`}
                  </span>
                  <div className="flex items-center gap-1 text-[11px] font-semibold">
                    <span className="text-base font-bold leading-none">+</span>
                    <span>{th ? 'เลือกโชว์' : zh ? '选择展示' : 'Select'}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div className="inline-flex p-1 bg-[#0B172B] border border-slate-700/80 gap-1">
            <button
              type="button"
              onClick={() => setActiveTab('all')}
              className={`px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === 'all'
                  ? 'bg-amber-400/20 text-amber-300 border border-amber-400/60'
                  : 'text-slate-400 hover:text-slate-200 border border-transparent'
              }`}
            >
              {th
                ? `ทั้งหมด (${unlockedCount} ปลดล็อก)`
                : zh
                ? `全部（已解锁 ${unlockedCount}）`
                : `All (${unlockedCount} Unlocked)`}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('trophies')}
              className={`px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === 'trophies'
                  ? 'bg-amber-400/20 text-amber-300 border border-amber-400/60'
                  : 'text-slate-400 hover:text-slate-200 border border-transparent'
              }`}
            >
              <Trophy className="w-3.5 h-3.5 inline mr-1 text-amber-400" />
              <span>
                {th
                  ? `ถ้วยรางวัล (${MAX_TROPHY_COUNT})`
                  : zh
                  ? `荣誉奖杯 (${MAX_TROPHY_COUNT})`
                  : `Trophies (${MAX_TROPHY_COUNT})`}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('achievements')}
              className={`px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === 'achievements'
                  ? 'bg-amber-400/20 text-amber-300 border border-amber-400/60'
                  : 'text-slate-400 hover:text-slate-200 border border-transparent'
              }`}
            >
              <Award className="w-3.5 h-3.5 inline mr-1 text-[#38BDF8]" />
              <span>{th ? 'เหรียญตรา (20)' : zh ? '成就徽章 (20)' : 'Achievements (20)'}</span>
            </button>
          </div>
          <div className="text-[11px] text-slate-400 font-mono-num hidden sm:block">
            {th ? 'คลิกไอเทมเพื่อปักหมุดหรือสลับช่อง' : zh ? '点击任意项目以固定或替换展位' : 'Click item to pin or swap slot'}
          </div>
        </div>

        {/* Items Grid */}
        <div className="flex-1 min-h-[220px] overflow-y-auto pr-1 space-y-2">
          {displayItems.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-400 bg-[#0B172B]/50 border border-slate-800">
              {th ? 'ไม่พบรายการ' : zh ? '未找到对应项目' : 'No items found'}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {displayItems.map(({ id, unlocked, meta }) => {
                if (!meta) return null;
                const labels = getLocalizedShowcaseLabels(meta, language);
                const pinnedSlotIdx = draftShowcase.indexOf(id);
                const isPinned = pinnedSlotIdx !== -1;

                return (
                  <button
                    key={id}
                    type="button"
                    disabled={!unlocked}
                    onClick={() => handleToggleItem(id)}
                    className={`flex items-start gap-2.5 p-2.5 border-2 text-left transition-all ${
                      isPinned
                        ? 'bg-amber-400/10 border-amber-400 shadow-[0_0_12px_rgba(250,204,21,0.25)]'
                        : unlocked
                        ? 'bg-[#0B172B] border-slate-700 hover:border-slate-500 cursor-pointer'
                        : 'bg-[#050814]/85 border-slate-800 opacity-55 cursor-not-allowed'
                    }`}
                  >
                    <div className="shrink-0 p-1 bg-[#050814] border border-slate-800">
                      {meta.kind === 'trophy' && meta.trophyId ? (
                        <div className={unlocked ? '' : 'brightness-0 opacity-30'}>
                          <QuantumTrophy rankId={meta.trophyId} className="w-10 h-10" />
                        </div>
                      ) : (
                        <AchievementBadge
                          branch={meta.branch ?? 'speed'}
                          unlocked={unlocked}
                          accentColor={meta.accentColor}
                          className="w-10 h-10"
                        />
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1.5">
                        <span
                          className="text-[9px] font-pixel tracking-wider uppercase truncate"
                          style={{ color: unlocked ? meta.accentColor : '#64748B' }}
                        >
                          {labels.rarity}
                        </span>

                        {isPinned ? (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-amber-400/20 border border-amber-400 text-amber-200 text-[9px] font-pixel shrink-0">
                            <Pin className="w-2.5 h-2.5 text-amber-300" />
                            <span>
                              {th ? `ช่อง ${pinnedSlotIdx + 1}` : zh ? `展位 ${pinnedSlotIdx + 1}` : `SLOT ${pinnedSlotIdx + 1}`}
                            </span>
                          </span>
                        ) : unlocked ? (
                          <span className="text-[10px] text-slate-400 hover:text-amber-300 inline-flex items-center gap-0.5 shrink-0">
                            <Pin className="w-3 h-3" />
                            <span>{th ? 'เลือก' : zh ? '展示' : 'Equip'}</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-0.5 text-[10px] text-slate-500 shrink-0">
                            <Lock className="w-3 h-3" />
                            <span>{th ? 'ล็อค' : zh ? '未解锁' : 'Locked'}</span>
                          </span>
                        )}
                      </div>

                      <div className="text-xs font-bold text-white truncate mt-0.5">
                        {labels.title}
                      </div>

                      <div className="text-[10px] text-slate-400 line-clamp-2 mt-0.5 leading-snug">
                        {labels.desc}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between gap-3 pt-3 border-t border-slate-800 shrink-0">
          <div className="text-xs text-slate-400">
            {draftShowcase.length === 0 ? (
              <span className="text-slate-500">{th ? 'ยังไม่ได้เลือกไอเทม' : zh ? '当前展柜为空' : 'No items selected'}</span>
            ) : (
              <span className="text-amber-300">
                {th
                  ? `เลือกแล้ว ${draftShowcase.length} จาก 3 ช่อง`
                  : zh
                  ? `已选定 ${draftShowcase.length} / 3 项`
                  : `${draftShowcase.length} / 3 slots filled`}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={saving}
              onClick={onClose}
              className="px-4 py-2 bg-transparent hover:bg-slate-800/70 border border-slate-700 text-xs font-semibold text-slate-300 transition-colors cursor-pointer"
            >
              {th ? 'ยกเลิก' : zh ? '取消' : 'Cancel'}
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => void handleSaveAndClose()}
              className="inline-flex items-center gap-2 px-5 py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 border border-amber-300 text-slate-950 font-sans font-bold text-xs sm:text-sm cursor-pointer shadow-[0_0_14px_rgba(250,204,21,0.3)]"
            >
              <Check className="w-4 h-4 stroke-[2.5]" />
              <span>
                {saving
                  ? th
                    ? 'กำลังบันทึก...'
                    : zh
                    ? '保存中...'
                    : 'Saving...'
                  : th
                  ? 'เสร็จสิ้น (Done)'
                  : zh
                  ? '完成配置'
                  : 'Done'}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
