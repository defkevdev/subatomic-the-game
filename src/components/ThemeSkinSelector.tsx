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
      <div className="space-y-1.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-[11px] sm:text-xs text-slate-200 font-pixel font-semibold tracking-[0.04em]">
            <Palette className="w-3.5 h-3.5 text-[var(--theme-accent)] shrink-0" />
            <span>{titleLabel}</span>
          </div>
          <span className="font-sans text-[10.5px] sm:text-[11px] text-slate-400/95 leading-snug">
            {subNote}
          </span>
        </div>

        <div
          role="radiogroup"
          aria-label={titleLabel}
          className="grid grid-cols-2 sm:grid-cols-3 gap-1.5"
        >
          {THEME_SKINS.map((skin) => {
            const active = value === skin.id;
            const isChristmas = skin.id === 'christmas-lab';
            const label = th ? skin.labelTh : zh ? skin.labelZh : skin.labelEn;
            const desc = th ? skin.descTh : zh ? skin.descZh : skin.descEn;
            return (
              <button
                key={skin.id}
                type="button"
                role="radio"
                aria-checked={active}
                title={desc}
                onClick={() => onChange(skin.id)}
                className={`min-w-0 min-h-[40px] flex items-center justify-between gap-1.5 px-2 py-1.5 border text-left transition-colors cursor-pointer ${
                  isChristmas ? 'col-span-2 sm:col-span-3' : ''
                } ${
                  active
                    ? 'bg-[rgba(var(--theme-glow-rgb),0.16)] border-[var(--theme-accent)] text-white shadow-[0_0_12px_rgba(var(--theme-glow-rgb),0.28)]'
                    : 'bg-[var(--theme-bg-deep)]/60 border-slate-700/80 text-slate-300 hover:border-[var(--theme-accent)]/55 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-1.5 min-w-0">
                  <span
                    aria-hidden="true"
                    className="inline-flex items-center gap-0.5 p-0.5 bg-slate-950/90 border border-slate-600/90 shrink-0"
                  >
                    {skin.swatches.map((hex, i) => (
                      <span
                        key={i}
                        className="w-1.5 h-3 block"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </span>
                  <span className="font-pixel text-[10.5px] sm:text-[11px] font-semibold leading-snug tracking-[0.02em] truncate">
                    {label}
                  </span>
                </div>
                {active && (
                  <Check
                    aria-hidden="true"
                    className="w-3 h-3 text-[var(--theme-accent-light)] shrink-0 hidden sm:block"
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
        className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2"
      >
        {THEME_SKINS.map((skin) => {
          const active = value === skin.id;
          const isChristmas = skin.id === 'christmas-lab';
          const label = th ? skin.labelTh : zh ? skin.labelZh : skin.labelEn;
          const desc = th ? skin.descTh : zh ? skin.descZh : skin.descEn;
          return (
            <button
              key={skin.id}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onChange(skin.id)}
              className={`min-w-0 min-h-[52px] flex items-center justify-between gap-2.5 px-3 py-2 border-2 text-left transition-colors cursor-pointer ${
                isChristmas ? 'col-span-1 sm:col-span-2 md:col-span-3' : ''
              } ${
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
                  <div className="font-pixel text-xs font-bold leading-snug tracking-[0.02em] truncate">
                    {label}
                  </div>
                  <div className="font-sans text-[11px] text-slate-400 leading-snug mt-0.5 truncate">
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
