import React from 'react';
import { Language, ResearcherTitleId } from '../types/game';
import { getTitleMeta } from '../utils/researcherProfile';

export interface MilestoneTitleStyle {
  shellClass: string;
  textClass: string;
  effect: 'none' | 'shimmer' | 'aurora';
  cardBorderClass: string;
  cardBgClass: string;
  cardGlowClass: string;
  tierLabel: string;
}

export const MILESTONE_TITLE_STYLES: Partial<Record<ResearcherTitleId, MilestoneTitleStyle>> = {
  quantum_collector: {
    shellClass: 'bg-slate-950/70 border border-slate-500/45',
    textClass: 'text-[#E2E8F0]',
    effect: 'none',
    cardBorderClass: 'border-slate-600/55',
    cardBgClass: 'bg-slate-950/75',
    cardGlowClass: '',
    tierLabel: 'T1',
  },
  tachyon_sprinter: {
    shellClass: 'bg-[#061322]/75 border border-sky-400/40',
    textClass: 'text-[#7DD3FC]',
    effect: 'none',
    cardBorderClass: 'border-sky-400/40',
    cardBgClass: 'bg-[#061322]/75',
    cardGlowClass: '',
    tierLabel: 'T2',
  },
  polyglot_explorer: {
    shellClass: 'bg-[#06171A]/75 border border-teal-400/40',
    textClass: 'milestone-text-polyglot',
    effect: 'none',
    cardBorderClass: 'border-teal-400/40',
    cardBgClass: 'bg-[#06171A]/75',
    cardGlowClass: '',
    tierLabel: 'T3',
  },
  foam_survivor: {
    shellClass: 'bg-[#160A20]/75 border border-fuchsia-400/40 shadow-[0_0_6px_rgba(232,121,249,0.14)]',
    textClass: 'text-[#F0ABFC]',
    effect: 'none',
    cardBorderClass: 'border-fuchsia-400/40',
    cardBgClass: 'bg-[#160A20]/75',
    cardGlowClass: 'shadow-[0_0_6px_rgba(232,121,249,0.14)]',
    tierLabel: 'T4',
  },
  horizon_tactician: {
    shellClass: 'bg-[#191308]/75 border border-amber-400/35',
    textClass: 'text-[#FDE68A]',
    effect: 'none',
    cardBorderClass: 'border-amber-400/35',
    cardBgClass: 'bg-[#191308]/75',
    cardGlowClass: '',
    tierLabel: 'T5',
  },
  abyssal_seeker: {
    shellClass: 'bg-[#090B24]/80 border border-indigo-400/45 shadow-[0_0_8px_rgba(99,102,241,0.18)]',
    textClass: 'text-[#A5B4FC]',
    effect: 'none',
    cardBorderClass: 'border-indigo-400/45',
    cardBgClass: 'bg-[#090B24]/80',
    cardGlowClass: 'shadow-[0_0_8px_rgba(99,102,241,0.18)]',
    tierLabel: 'T6',
  },
  relativistic_master: {
    shellClass: 'bg-[#090F22]/80 border border-sky-400/45 milestone-pulse-subtle',
    textClass: 'milestone-text-relativistic',
    effect: 'none',
    cardBorderClass: 'border-sky-400/45',
    cardBgClass: 'bg-[#090F22]/80',
    cardGlowClass: 'milestone-pulse-subtle',
    tierLabel: 'T7',
  },
  event_horizon_breaker: {
    shellClass: 'bg-[#1A0D0A]/80 border border-orange-400/45 shadow-[0_0_8px_rgba(251,146,60,0.14)]',
    textClass: 'milestone-text-horizon-breaker',
    effect: 'shimmer',
    cardBorderClass: 'border-orange-400/45',
    cardBgClass: 'bg-[#1A0D0A]/80',
    cardGlowClass: 'shadow-[0_0_8px_rgba(251,146,60,0.14)]',
    tierLabel: 'T8',
  },
  atomic_encyclopedia: {
    shellClass:
      'bg-[#07131A]/85 border border-emerald-300/45 shadow-[0_0_10px_rgba(110,231,183,0.16),inset_0_0_8px_rgba(99,102,241,0.08)]',
    textClass: 'milestone-text-encyclopedia',
    effect: 'none',
    cardBorderClass: 'border-emerald-300/45',
    cardBgClass: 'bg-[#07131A]/85',
    cardGlowClass:
      'shadow-[0_0_10px_rgba(110,231,183,0.16),inset_0_0_8px_rgba(99,102,241,0.08)]',
    tierLabel: 'T9',
  },
  unbroken_singularity: {
    shellClass:
      'bg-[#100920]/85 border border-violet-300/50 shadow-[0_0_10px_rgba(167,139,250,0.2),inset_0_0_8px_rgba(94,234,212,0.08)]',
    textClass: 'milestone-text-singularity',
    effect: 'aurora',
    cardBorderClass: 'border-violet-300/50',
    cardBgClass: 'bg-[#100920]/85',
    cardGlowClass:
      'shadow-[0_0_10px_rgba(167,139,250,0.2),inset_0_0_8px_rgba(94,234,212,0.08)]',
    tierLabel: 'T10',
  },
  christmas_2027_title: {
    shellClass:
      'bg-[#071A14]/85 border border-emerald-400/50 shadow-[0_0_5px_rgba(239,68,68,0.12)]',
    textClass: 'text-[#D1FAE5]',
    effect: 'none',
    cardBorderClass: 'border-emerald-400/50',
    cardBgClass: 'bg-[#071A14]/85',
    cardGlowClass: 'shadow-[0_0_5px_rgba(239,68,68,0.12)]',
    tierLabel: '2027',
  },
};

export function isMilestoneTitleId(id: ResearcherTitleId): boolean {
  return Boolean(MILESTONE_TITLE_STYLES[id]);
}

interface ResearcherTitleBadgeProps {
  titleId: ResearcherTitleId;
  language: Language;
  variant?: 'inline' | 'card';
  className?: string;
}

export const ResearcherTitleBadge: React.FC<ResearcherTitleBadgeProps> = ({
  titleId,
  language,
  variant = 'card',
  className = '',
}) => {
  const th = language === 'th';
  const zh = language === 'zh';
  const meta = getTitleMeta(titleId);
  const style = MILESTONE_TITLE_STYLES[titleId];
  const primaryLabel = th ? meta.titleTh : zh ? meta.titleZh : meta.titleEn;

  if (!style) {
    return (
      <span
        className={
          variant === 'inline'
            ? `text-[11px] font-medium truncate ${className}`
            : `text-xs sm:text-sm font-semibold ${className}`
        }
        style={{ color: meta.accentColor }}
      >
        {variant === 'card' && (th || zh) ? `${primaryLabel} · ${meta.titleEn}` : primaryLabel}
      </span>
    );
  }

  return (
    <span
      className={`relative inline-flex items-center overflow-hidden max-w-full align-middle ${
        variant === 'inline'
          ? 'px-1.5 py-[1px] text-[10px] font-semibold'
          : 'px-2.5 py-1 text-xs font-semibold font-mono-num tracking-wide'
      } ${style.shellClass} ${className}`}
    >
      {style.effect === 'shimmer' && (
        <span aria-hidden="true" className="milestone-shimmer-line" />
      )}
      {style.effect === 'aurora' && (
        <span aria-hidden="true" className="milestone-aurora-line" />
      )}
      <span className={`relative z-10 truncate ${style.textClass}`}>
        {variant === 'card' && (th || zh) ? `${primaryLabel} · ${meta.titleEn}` : primaryLabel}
      </span>
    </span>
  );
};
