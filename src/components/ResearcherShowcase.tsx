import React, { useState } from 'react';
import { Plus, Sparkles } from 'lucide-react';
import { Language, ResearcherProfile } from '../types/game';
import {
  getLocalizedShowcaseLabels,
  getShowcaseItemMeta,
  ShowcaseItemMeta,
} from '../utils/showcase';
import { AchievementBadge } from './AchievementBadge';
import { QuantumTrophy } from './QuantumTrophy';

interface ResearcherShowcaseProps {
  language: Language;
  profile: ResearcherProfile;
  onOpenPicker?: (slotIndex?: number) => void;
  readOnly?: boolean;
}

export const ResearcherShowcase: React.FC<ResearcherShowcaseProps> = ({
  language,
  profile,
  onOpenPicker,
  readOnly = false,
}) => {
  const th = language === 'th';
  const zh = language === 'zh';

  const pinned = (profile.pinnedShowcase ?? []).slice(0, 3);
  const [hoveredSlot, setHoveredSlot] = useState<{
    index: number;
    meta: ShowcaseItemMeta;
  } | null>(null);
  const [clickedSlotIndex, setClickedSlotIndex] = useState<number | null>(null);

  const validPinnedCount = pinned.filter((id) => Boolean(getShowcaseItemMeta(id))).length;

  return (
    <div className="relative w-full max-w-full min-w-0 bg-[#060D1A]/95 border border-slate-700/80 p-2 md:p-3 shrink-0">
      {/* Header Bar */}
      <div className="flex items-center justify-between gap-2 pb-2 mb-2 border-b border-slate-800">
        <div className="flex items-center gap-1.5 min-w-0">
          <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          <span className="font-pixel text-[11px] font-bold text-amber-300 tracking-wider uppercase truncate">
            {th
              ? 'ตู้โชว์เกียรติยศ (SHOWCASE)'
              : zh
              ? '荣誉展柜 (SHOWCASE)'
              : 'HONOR SHOWCASE'}
          </span>
          <span className="text-[10px] text-slate-400 font-mono-num">
            ({validPinnedCount}/3)
          </span>
        </div>

        {!readOnly && onOpenPicker ? (
          <button
            type="button"
            onClick={() => onOpenPicker(0)}
            className="text-[10px] font-semibold text-cyan-300 hover:text-white transition-colors cursor-pointer underline underline-offset-2 shrink-0"
          >
            {th ? 'จัดการตู้โชว์' : zh ? '管理展柜' : 'Manage'}
          </button>
        ) : validPinnedCount > 0 ? (
          <span className="text-[10px] text-slate-400 shrink-0">
            {th ? 'คลิก/ชี้เพื่อดูรายละเอียด' : zh ? '点击或悬停查看详情' : 'Hover / click to inspect'}
          </span>
        ) : null}
      </div>

      {/* 3 Horizontal Slots */}
      <div className="grid grid-cols-3 gap-1.5 md:gap-2 w-full max-w-full min-w-0">
        {[0, 1, 2].map((slotIdx) => {
          const itemId = pinned[slotIdx];
          const meta = itemId ? getShowcaseItemMeta(itemId) : null;
          const labels = meta ? getLocalizedShowcaseLabels(meta, language) : null;

          if (meta && labels) {
            const isTooltipVisible =
              hoveredSlot?.index === slotIdx || (readOnly && clickedSlotIndex === slotIdx);
            const tooltipPositionClass =
              slotIdx === 0
                ? 'left-0'
                : slotIdx === 2
                ? 'right-0'
                : 'left-1/2 -translate-x-1/2';

            return (
              <div
                key={slotIdx}
                role="button"
                tabIndex={0}
                onClick={() => {
                  if (readOnly) {
                    setClickedSlotIndex((prev) => (prev === slotIdx ? null : slotIdx));
                  } else {
                    onOpenPicker?.(slotIdx);
                  }
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    if (readOnly) {
                      setClickedSlotIndex((prev) => (prev === slotIdx ? null : slotIdx));
                    } else {
                      onOpenPicker?.(slotIdx);
                    }
                  }
                }}
                onMouseEnter={() => setHoveredSlot({ index: slotIdx, meta })}
                onMouseLeave={() => setHoveredSlot(null)}
                className="group relative min-w-0 max-w-full flex flex-col md:flex-row items-center text-center md:text-left gap-1 md:gap-2 p-1.5 md:p-2 bg-[#050B17] border-2 transition-all cursor-pointer hover:bg-[#081226]"
                style={{
                  borderColor: meta.accentColor,
                  boxShadow: `0 0 10px ${meta.accentColor}33`,
                }}
              >
                <div className="w-7 h-7 md:w-8 md:h-8 shrink-0 flex items-center justify-center">
                  {meta.kind === 'trophy' && meta.trophyId ? (
                    <QuantumTrophy rankId={meta.trophyId} className="w-7 h-7 md:w-8 md:h-8" />
                  ) : (
                    <AchievementBadge
                      branch={meta.branch ?? 'speed'}
                      unlocked={true}
                      accentColor={meta.accentColor}
                      className="w-7 h-7 md:w-8 md:h-8"
                    />
                  )}
                </div>

                <div className="min-w-0 w-full flex-1 overflow-hidden">
                  <div
                    className="text-[8px] md:text-[9px] font-pixel truncate tracking-wider uppercase"
                    style={{ color: meta.accentColor }}
                  >
                    {labels.rarity}
                  </div>
                  <div className="text-[10px] md:text-[11px] font-bold text-white truncate leading-tight mt-0.5">
                    {labels.shortTitle}
                  </div>
                </div>

                {/* Micro tooltip on hover or click */}
                {isTooltipVisible && (
                  <div
                    role="tooltip"
                    className={`absolute bottom-full mb-1.5 ${tooltipPositionClass} w-52 md:w-60 max-w-[calc(100vw-3rem)] p-2.5 bg-[#040814] border-2 z-50 pointer-events-none shadow-[0_4px_18px_rgba(0,0,0,0.92)] font-sans text-left`}
                    style={{ borderColor: meta.accentColor }}
                  >
                    <div
                      className="text-[9px] font-pixel uppercase tracking-wider"
                      style={{ color: meta.accentColor }}
                    >
                      [{labels.rarity}]
                    </div>
                    <div className="text-xs font-bold text-white leading-tight mt-0.5">
                      {labels.title}
                    </div>
                    <div className="text-[10px] text-slate-300 leading-snug mt-1">
                      {labels.desc}
                    </div>
                    {!readOnly && (
                      <div className="text-[9px] text-[#38BDF8] mt-1 pt-1 border-t border-slate-800">
                        {th ? 'คลิกเพื่อสลับเปลี่ยน' : zh ? '点击以更换' : 'Click to swap'}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          }

          // Empty Slot
          if (readOnly) {
            return (
              <div
                key={slotIdx}
                className="min-w-0 max-w-full flex items-center justify-center p-1.5 md:p-2 bg-[#050814]/55 border border-dashed border-slate-800 text-slate-600 min-h-[46px] overflow-hidden"
              >
                <span className="font-pixel text-[9px] md:text-[10px] tracking-wider uppercase truncate">
                  {th ? 'ว่าง' : zh ? '空置' : 'EMPTY'}
                </span>
              </div>
            );
          }

          return (
            <button
              key={slotIdx}
              type="button"
              onClick={() => onOpenPicker?.(slotIdx)}
              className="min-w-0 max-w-full flex items-center justify-center gap-1 md:gap-1.5 px-1.5 py-2 md:p-2 bg-[#050814]/60 hover:bg-[#0A182E] border-2 border-dashed border-slate-700 hover:border-[#38BDF8] text-slate-400 hover:text-cyan-300 transition-all cursor-pointer min-h-[46px] overflow-hidden"
            >
              <Plus className="w-3 h-3 md:w-3.5 md:h-3.5 shrink-0" />
              <span className="text-[10px] md:text-[11px] font-semibold tracking-wide truncate">
                {th ? 'เลือกโชว์' : zh ? '选择展示' : 'Select'}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
