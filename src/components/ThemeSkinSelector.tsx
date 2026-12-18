import React from 'react';
import { Check, Palette } from 'lucide-react';
import { Language, ThemeSkinId } from '../types/game';
import { THEME_SKINS } from '../utils/themeSkins';

interface ThemeSkinSelectorProps {
  language: Language;
  value: ThemeSkinId;
  onChange: (skin: ThemeSkinId) => void;
  compact?: boolean;
  syncNoteLoggedIn?: boolean;
}

export const ThemeSkinSelector: React.FC<ThemeSkinSelectorProps> = ({
  language,
  value,
  onChange,
  compact = false,
  syncNoteLoggedIn = false,
}) => {
  const th = language === 'th';
  const zh = language === 'zh';

  const titleLabel = th
    ? 'สกินธีมห้องแล็บ'
    : zh
    ? '界面主题皮肤'
    : 'THEME SKIN';

  const subNote = syncNoteLoggedIn
    ? th
      ? 'บันทึกลงเครื่องและซิงก์บัญชี'
      : zh
      ? '本地保存并同步账号'
      : 'SAVED LOCALLY & CLOUD SYNCED'
    : th
    ? 'บันทึกลงเครื่องอัตโนมัติ'
    : zh
    ? '自动保存至本地'
    : 'SAVED IN BROWSER';

  if (compact) {
    return (
      <div className="space-y-2 pt-2 border-t border-slate-800/90">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs text-slate-300 font-pixel">
            <Palette className="w-4 h-4 text-[var(--theme-accent)] shrink-0" />
            <span>{titleLabel}</span>
          </div>
          <span className="font-mono-num text-[10px] text-slate-400">
            {subNote}
          </span>
        </div>

        <div
          role="radiogroup"
          aria-label={titleLabel}
          className="grid grid-cols-1 sm:grid-cols-3 gap-1.5"
        >
          {THEME_SKINS.map((skin) => {
            const active = value === skin.id;
            const label = th ? skin.labelTh : zh ? skin.labelZh : skin.labelEn;
            const desc = th ? skin.descTh : zh ? skin.descZh : skin.descEn;
            return (
              <button
                key={skin.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => onChange(skin.id)}
                className={`min-h-[44px] flex items-center justify-between gap-2 px-2.5 py-2 border-2 text-left transition-colors cursor-pointer ${
                  active
                    ? 'bg-[var(--theme-bg-surface)] border-[var(--theme-accent)] text-white shadow-[0_0_12px_rgba(var(--theme-glow-rgb),0.28)]'
                    : 'bg-[var(--theme-bg-elevated)]/90 border-slate-700 text-slate-300 hover:border-slate-500 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    aria-hidden="true"
                    className="inline-flex items-center gap-0.5 p-0.5 bg-slate-950 border border-slate-600 shrink-0"
                  >
                    {skin.swatches.map((hex, i) => (
                      <span
                        key={i}
                        className="w-2.5 h-3.5 block"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </span>
                  <div className="min-w-0">
                    <div className="font-pixel text-[10px] sm:text-[11px] font-bold leading-tight truncate">
                      {label}
                    </div>
                    <div className="font-mono-num text-[10px] text-slate-400 leading-tight truncate">
                      {desc}
                    </div>
                  </div>
                </div>
                {active && (
                  <Check
                    aria-hidden="true"
                    className="w-3.5 h-3.5 text-[var(--theme-accent)] shrink-0"
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-2.5 min-w-0 max-w-full bg-[var(--theme-bg-surface)]/90 border border-slate-700/80 p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-pixel text-[var(--theme-accent-text)]">
          <Palette className="w-3.5 h-3.5 text-[var(--theme-accent)] shrink-0" />
          <span>{titleLabel}</span>
        </div>
        <span className="font-mono-num text-[10px] text-slate-400">
          {subNote}
        </span>
      </div>

      <div
        role="radiogroup"
        aria-label={titleLabel}
        className="grid grid-cols-1 sm:grid-cols-3 gap-2"
      >
        {THEME_SKINS.map((skin) => {
          const active = value === skin.id;
          const label = th ? skin.labelTh : zh ? skin.labelZh : skin.labelEn;
          const desc = th ? skin.descTh : zh ? skin.descZh : skin.descEn;
          return (
            <button
              key={skin.id}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onChange(skin.id)}
              className={`min-h-[52px] flex items-center justify-between gap-2.5 px-3 py-2 border-2 text-left transition-colors cursor-pointer ${
                active
                  ? 'bg-[var(--theme-bg-panel)] border-[var(--theme-accent)] text-white shadow-[0_0_14px_rgba(var(--theme-glow-rgb),0.3)]'
                  : 'bg-[var(--theme-bg-card)] border-slate-700 text-slate-300 hover:border-slate-500 hover:text-white'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  aria-hidden="true"
                  className="inline-flex items-center gap-0.5 p-0.5 bg-slate-950 border border-slate-600 shrink-0"
                >
                  {skin.swatches.map((hex, i) => (
                    <span
                      key={i}
                      className="w-2.5 h-4 block"
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </span>
                <div className="min-w-0">
                  <div className="font-pixel text-[11px] font-bold leading-tight truncate">
                    {label}
                  </div>
                  <div className="font-mono-num text-[10px] text-slate-400 leading-tight mt-0.5 truncate">
                    {desc}
                  </div>
                </div>
              </div>
              {active && (
                <span className="w-4 h-4 flex items-center justify-center bg-[var(--theme-accent)] text-slate-950 shrink-0">
                  <Check aria-hidden="true" className="w-3 h-3 stroke-[3]" />
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
