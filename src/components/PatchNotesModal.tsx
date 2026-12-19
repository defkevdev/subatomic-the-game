import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Terminal, X } from 'lucide-react';
import {
  LATEST_PATCH_VERSION,
  PatchChangeType,
  patchNotes,
} from '../data/patchNotes';
import { Language } from '../types/game';

interface PatchNotesModalProps {
  language: Language;
  onClose: () => void;
}

type ChangeFilter = 'ALL' | PatchChangeType;

const SPACE_GRID_STYLE: React.CSSProperties = {
  backgroundImage:
    'linear-gradient(to right, rgba(56, 189, 248, 0.055) 1px, transparent 1px), linear-gradient(to bottom, rgba(56, 189, 248, 0.055) 1px, transparent 1px)',
  backgroundSize: '24px 24px',
};

const TYPE_STYLE: Record<PatchChangeType, string> = {
  NEW: 'border-[#FACC15]/75 bg-[#FACC15]/12 text-[#FACC15]',
  IMPROVED: 'border-[#38BDF8]/75 bg-[#38BDF8]/12 text-[#38BDF8]',
  FIX: 'border-[#A855F7]/80 bg-[#A855F7]/15 text-[#C084FC]',
};

const CARD_STYLE: Record<PatchChangeType, string> = {
  NEW: 'bg-[#081224]/85 border-slate-800/90',
  IMPROVED: 'bg-[#081224]/85 border-slate-800/90',
  FIX: 'bg-[#120A24]/90 border-[#A855F7]/45',
};

export const PatchNotesModal: React.FC<PatchNotesModalProps> = ({
  language,
  onClose,
}) => {
  const [filter, setFilter] = useState<ChangeFilter>('ALL');
  const modalRef = useRef<HTMLDivElement | null>(null);
  const th = language === 'th';
  const zh = language === 'zh';

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (modalRef.current && !modalRef.current.contains(e.target as Node)) {
      onClose();
    }
  };

  const filteredEntries = useMemo(() => {
    return patchNotes
      .map((entry) => ({
        ...entry,
        changes:
          filter === 'ALL'
            ? entry.changes
            : entry.changes.filter((c) => c.type === filter),
      }))
      .filter((entry) => entry.changes.length > 0);
  }, [filter]);

  const filterOptions: { id: ChangeFilter; label: string }[] = [
    { id: 'ALL', label: th ? 'ทั้งหมด' : zh ? '全部' : 'ALL' },
    { id: 'NEW', label: 'NEW' },
    { id: 'IMPROVED', label: 'IMPROVED' },
    { id: 'FIX', label: 'FIX' },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="patch-notes-modal-title"
      onClick={handleBackdropClick}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/88 backdrop-blur-xs px-4 py-4 sm:py-6"
    >
      <div
        ref={modalRef}
        style={SPACE_GRID_STYLE}
        className="w-full max-w-2xl bg-[#060B18]/98 border-2 border-[#38BDF8]/75 rounded-none shadow-[0_0_40px_rgba(2,6,23,0.95),0_0_24px_rgba(56,189,248,0.16)] p-5 sm:p-7 space-y-4 font-sans max-h-[90dvh] flex flex-col text-slate-200"
      >
        {/* Header */}
        <div className="flex items-start justify-between pb-3.5 border-b border-slate-800 shrink-0 gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <div className="p-2 bg-[#0A1529] border border-[#FACC15]/55 text-[#FACC15] shrink-0 mt-0.5 rounded-none">
              <Terminal className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="font-pixel text-[10px] tracking-[0.22em] text-[#FACC15]">
                SUBATOMIC · RELEASE ARCHIVE
              </div>
              <h3
                id="patch-notes-modal-title"
                className={`${
                  th || zh ? 'font-sans tracking-normal' : 'font-pixel tracking-wide'
                } text-base sm:text-lg font-bold text-white mt-0.5`}
              >
                {th
                  ? `บันทึกอัปเดต ${LATEST_PATCH_VERSION}`
                  : zh
                  ? `更新日志 ${LATEST_PATCH_VERSION}`
                  : `PATCH NOTES ${LATEST_PATCH_VERSION}`}
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={th ? 'ปิดหน้าต่าง' : zh ? '关闭窗口' : 'Close modal'}
            className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800/70 border border-transparent hover:border-slate-700 rounded-none transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Category Filter Tabs */}
        <div className="grid grid-cols-4 gap-1.5 p-1 bg-[#040812] border border-slate-800 shrink-0 rounded-none">
          {filterOptions.map((opt) => {
            const active = filter === opt.id;
            const useSans = opt.id === 'ALL' && (th || zh);
            const activeStyle =
              opt.id === 'FIX'
                ? 'bg-[#1A0D2E] border border-[#A855F7] text-[#C084FC] font-bold shadow-[0_0_12px_rgba(168,85,247,0.28)]'
                : 'bg-[#0D1D36] border border-[#38BDF8] text-[#38BDF8] font-bold shadow-[0_0_12px_rgba(56,189,248,0.18)]';
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setFilter(opt.id)}
                className={`py-1.5 px-2 ${
                  useSans ? 'font-sans tracking-normal' : 'font-pixel tracking-wider'
                } text-[10px] sm:text-xs transition-colors cursor-pointer rounded-none whitespace-nowrap ${
                  active
                    ? activeStyle
                    : 'bg-transparent border border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        {/* Scrollable Version Entries */}
        <div className="flex-1 overflow-y-auto pr-1 space-y-6">
          {filteredEntries.length === 0 ? (
            <div className="border border-slate-800 bg-[#040812]/80 p-6 text-center font-mono-num text-xs text-slate-400">
              {th
                ? 'ไม่มีรายการในหมวดหมู่นี้'
                : zh
                ? '该分类下暂无更新记录'
                : 'No entries in this filter category.'}
            </div>
          ) : (
            filteredEntries.map((entry, idx) => {
              const isLatest = entry.version === LATEST_PATCH_VERSION && idx === 0;
              return (
                <section
                  key={entry.version}
                  className={idx > 0 ? 'pt-5 border-t border-slate-800/90 space-y-3.5' : 'space-y-3.5'}
                >
                  {/* Version Heading Row */}
                  <div className="flex flex-wrap items-baseline justify-between gap-2 pb-2 border-b border-slate-800/70">
                    <div className="flex flex-wrap items-center gap-2.5 min-w-0">
                      <span className="font-mono-num text-xs sm:text-sm font-bold px-2 py-0.5 border border-[#FACC15]/70 bg-[#FACC15]/10 text-[#FACC15] rounded-none">
                        {entry.version}
                      </span>
                      <h4
                        className={`${
                          th || zh ? 'font-sans tracking-normal' : 'font-pixel tracking-wide'
                        } text-xs sm:text-sm font-bold text-white leading-snug`}
                      >
                        {th ? entry.title.th : zh ? entry.title.zh : entry.title.en}
                      </h4>
                      {isLatest && (
                        <span className="font-pixel text-[9px] px-1.5 py-0.5 bg-[#38BDF8]/15 border border-[#38BDF8]/65 text-[#38BDF8] tracking-wider rounded-none">
                          LATEST
                        </span>
                      )}
                    </div>
                    <span className="font-mono-num text-[11px] text-slate-400 tabular-nums shrink-0">
                      {th ? entry.date.th : zh ? entry.date.zh : entry.date.en}
                    </span>
                  </div>

                  {/* Change Rows */}
                  <ul className="space-y-2.5">
                    {entry.changes.map((item, itemIdx) => (
                      <li
                        key={`${entry.version}-${item.type}-${itemIdx}`}
                        className={`flex items-start gap-3 border px-3.5 py-2.5 rounded-none ${CARD_STYLE[item.type]}`}
                      >
                        <span
                          className={`font-pixel text-[9px] sm:text-[10px] tracking-wider px-1.5 py-0.5 border shrink-0 mt-0.5 w-[74px] text-center rounded-none ${TYPE_STYLE[item.type]}`}
                        >
                          {item.type}
                        </span>
                        <p className="text-xs sm:text-[13px] leading-relaxed text-slate-200 font-sans">
                          {th ? item.th : zh ? item.zh : item.en}
                        </p>
                      </li>
                    ))}
                  </ul>
                </section>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="pt-3 border-t border-slate-800 flex items-center justify-between gap-3 shrink-0">
          <span className="font-mono-num text-[11px] text-slate-400">
            {th
              ? `เวอร์ชันปัจจุบัน: ${LATEST_PATCH_VERSION}`
              : zh
              ? `当前版本: ${LATEST_PATCH_VERSION}`
              : `CURRENT BUILD: ${LATEST_PATCH_VERSION}`}
          </span>
          <button
            type="button"
            onClick={onClose}
            className={`px-4 py-2 bg-[#38BDF8] hover:bg-cyan-300 border-2 border-[#38BDF8] text-slate-950 ${
              th || zh ? 'font-sans tracking-normal' : 'font-pixel tracking-wider'
            } text-xs font-bold transition-colors cursor-pointer rounded-none`}
          >
            {th ? 'รับทราบ' : zh ? '关闭' : 'CLOSE'}
          </button>
        </div>
      </div>
    </div>
  );
};
