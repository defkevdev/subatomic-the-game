import React, { useState } from 'react';
import { Award, Plus, Sparkles, Trophy } from 'lucide-react';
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
  onOpenPicker: (slotIndex?: number) => void;
}

export const ResearcherShowcase: React.FC<ResearcherShowcaseProps> = ({
  language,
  profile,
  onOpenPicker,
}) => {
  const th = language === 'th';
  const zh = language === 'zh';

  const pinned = (profile.pinnedShowcase ?? []).slice(0, 3);
  const [hoveredSlot, setHoveredSlot] = useState<{
    index: number;
    meta: ShowcaseItemMeta;
  } | null>(null);

  return (
    <div className="relative bg-[#060D1A]/95 border border-slate-700/80 p-2.5 sm:p-3 shrink-0">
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
            ({pinned.length}/3)
          </span>
        </div>

        <button
          type="button"
          onClick={() => onOpenPicker(0)}
          className="text-[10px] font-semibold text-cyan-300 hover:text-white transition-colors cursor-pointer underline underline-offset-2 shrink-0"
        >
          {th ? 'จัดการตู้โชว์' : zh ? '管理展柜' : 'Manage'}
        </button>
      </div>

      {/* 3 Horizontal Slots */}
      <div className="grid grid-cols-3 gap-2">
        {[0, 1, 2].map((slotIdx) => {
          const itemId = pinned[slotIdx];
          const meta = itemId ? getShowcaseItemMeta(itemId) : null;
          const labels = meta ? getLocalizedShowcaseLabels(meta, language) : null;

          if (meta && labels) {
            return (
              <div
                key={slotIdx}
                onClick={() => onOpenPicker(slotIdx)}
                onMouseEnter={() => setHoveredSlot({ index: slotIdx, meta })}
                onMouseLeave={() => setHoveredSlot(null)}
                className="group relative flex items-center gap-2 p-1.5 sm:p-2 bg-[#050B17] border-2 transition-all cursor-pointer hover:bg-[#081226]"
                style={{
                  borderColor: meta.accentColor,
                  boxShadow: `0 0 10px ${meta.accentColor}33`,
                }}
              >
                <div className="w-7 h-7 sm:w-8 sm:h-8 shrink-0 flex items-center justify-center">
                  {meta.kind === 'trophy' && meta.trophyId ? (
                    <QuantumTrophy rankId={meta.trophyId} className="w-7 h-7 sm:w-8 sm:h-8" />
                  ) : (
                    <AchievementBadge
                      branch={meta.branch ?? 'speed'}
                      unlocked={true}
                      accentColor={meta.accentColor}
                      className="w-7 h-7 sm:w-8 sm:h-8"
                    />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div
                    className="text-[9px] font-pixel truncate tracking-wider uppercase"
                    style={{ color: meta.accentColor }}
                  >
                    {labels.rarity}
                  </div>
                  <div className="text-[11px] font-bold text-white truncate leading-tight mt-0.5">
                    {labels.shortTitle}
                  </div>
                </div>

                {/* Micro tooltip on hover */}
                {hoveredSlot?.index === slotIdx && (
                  <div
                    role="tooltip"
                    className="absolute bottom-full mb-1.5 left-1/2 -translate-x-1/2 w-48 sm:w-56 p-2 bg-[#040814] border-2 z-50 pointer-events-none shadow-[0_4px_16px_rgba(0,0,0,0.85)] font-sans"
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
                    <div className="text-[9px] text-[#38BDF8] mt-1 pt-1 border-t border-slate-800">
                      {th ? 'คลิกเพื่อสลับเปลี่ยน' : zh ? '点击以更换' : 'Click to swap'}
                    </div>
                  </div>
                )}
              </div>
            );
          }

          // Empty Slot
          return (
            <button
              key={slotIdx}
              type="button"
              onClick={() => onOpenPicker(slotIdx)}
              className="flex items-center justify-center gap-1.5 p-2 bg-[#050814]/60 hover:bg-[#0A182E] border-2 border-dashed border-slate-700 hover:border-[#38BDF8] text-slate-400 hover:text-cyan-300 transition-all cursor-pointer min-h-[46px]"
            >
              <Plus className="w-3.5 h-3.5 shrink-0" />
              <span className="text-[11px] font-semibold tracking-wide">
                {th ? 'เลือกโชว์' : zh ? '选择展示' : 'Select'}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
