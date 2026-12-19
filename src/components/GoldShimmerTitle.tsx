import React from 'react';
import { Language } from '../types/game';

export type GoldShimmerTitleVariant = 'showcase' | 'card' | 'selector' | 'inline';

interface GoldShimmerTitleProps {
  language: Language;
  variant?: GoldShimmerTitleVariant;
  className?: string;
  showSpecialTag?: boolean;
  muted?: boolean;
}

const SPARKLES: Array<{
  top: string;
  left: string;
  size: number;
  delay: string;
  duration: string;
}> = [
  { top: '16%', left: '8%', size: 6, delay: '-0.2s', duration: '2.1s' },
  { top: '72%', left: '14%', size: 4, delay: '-1.1s', duration: '2.7s' },
  { top: '24%', left: '28%', size: 4, delay: '-0.7s', duration: '2.4s' },
  { top: '78%', left: '42%', size: 5, delay: '-1.6s', duration: '2.2s' },
  { top: '14%', left: '62%', size: 5, delay: '-0.5s', duration: '2.6s' },
  { top: '70%', left: '76%', size: 6, delay: '-1.9s', duration: '2.0s' },
  { top: '26%', left: '89%', size: 5, delay: '-0.9s', duration: '2.5s' },
  { top: '62%', left: '93%', size: 4, delay: '-1.4s', duration: '2.8s' },
];

export function getGoldShimmerTitleLabel(language: Language): string {
  if (language === 'th') return 'ผู้บุกเบิกแห่ง SUBATOMIC';
  if (language === 'zh') return 'SUBATOMIC 先驱者';
  return 'SUBATOMIC PIONEER';
}

export const GoldShimmerTitle: React.FC<GoldShimmerTitleProps> = ({
  language,
  variant = 'card',
  className = '',
  showSpecialTag = false,
  muted = false,
}) => {
  const th = language === 'th';
  const zh = language === 'zh';
  const primaryText = getGoldShimmerTitleLabel(language);
  const secondaryText = th || zh ? 'SUBATOMIC PIONEER' : null;
  const isLatin = !th && !zh;

  if (variant === 'inline') {
    return (
      <span
        className={`relative inline-flex items-center gap-1 max-w-full overflow-hidden px-1.5 py-[1px] bg-[#161003]/95 border border-[#FACC15]/75 luxury-gold-inline-shell align-middle ${
          muted ? 'opacity-50 grayscale' : ''
        } ${className}`}
      >
        <span aria-hidden="true" className="pointer-events-none luxury-gold-sweep-bar" />
        <span
          aria-hidden="true"
          className="relative z-10 w-1.5 h-1.5 bg-[#FEF08A] rotate-45 shrink-0 luxury-gold-sparkle"
        />
        <span
          className={`relative z-10 truncate font-bold luxury-gold-text ${
            isLatin
              ? 'font-pixel text-[9px] tracking-[0.1em]'
              : 'text-[10px] tracking-[0.04em]'
          }`}
        >
          {primaryText}
        </span>
      </span>
    );
  }

  if (variant === 'selector') {
    return (
      <div
        className={`relative overflow-hidden bg-gradient-to-br from-[#1C1404] via-[#120C02] to-[#1D1504] border border-[#FACC15]/80 px-2.5 py-2 flex flex-col items-center justify-center text-center min-h-[54px] luxury-gold-stage ${
          muted ? 'opacity-55 grayscale' : ''
        } ${className}`}
      >
        <div aria-hidden="true" className="pointer-events-none luxury-gold-radial-glow opacity-75" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          {SPARKLES.filter((_, idx) => idx % 2 === 0).map((sp, idx) => (
            <span
              key={idx}
              className="luxury-gold-sparkle-dot"
              style={{
                top: sp.top,
                left: sp.left,
                width: `${sp.size}px`,
                height: `${sp.size}px`,
                animationDelay: sp.delay,
                animationDuration: sp.duration,
              }}
            />
          ))}
        </div>
        <div aria-hidden="true" className="pointer-events-none luxury-gold-sweep-bar" />
        <div
          className={`relative z-10 font-bold luxury-gold-text leading-tight ${
            isLatin
              ? 'font-pixel text-[11px] sm:text-xs tracking-[0.12em]'
              : 'text-xs tracking-[0.04em]'
          }`}
        >
          {primaryText}
        </div>
        {secondaryText && (
          <div className="relative z-10 font-mono-num text-[8px] tracking-[0.22em] text-[#FEF08A]/90 mt-0.5 leading-none uppercase">
            {secondaryText}
          </div>
        )}
      </div>
    );
  }

  if (variant === 'showcase') {
    return (
      <div
        className={`relative w-full overflow-hidden bg-gradient-to-br from-[#1F1604] via-[#0F0A02] to-[#211805] border-2 border-[#FDE047] flex flex-col items-center justify-center px-4 py-5 text-center luxury-gold-stage luxury-gold-border-pulse ${
          muted ? 'opacity-55 grayscale' : ''
        } ${className}`}
      >
        <div aria-hidden="true" className="pointer-events-none luxury-gold-radial-glow" />
        <div aria-hidden="true" className="pointer-events-none luxury-gold-conic-aura" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          {SPARKLES.map((sp, idx) => (
            <span
              key={idx}
              className="luxury-gold-sparkle-dot"
              style={{
                top: sp.top,
                left: sp.left,
                width: `${sp.size}px`,
                height: `${sp.size}px`,
                animationDelay: sp.delay,
                animationDuration: sp.duration,
              }}
            />
          ))}
        </div>
        <div aria-hidden="true" className="pointer-events-none luxury-gold-sweep-bar" />

        <div aria-hidden="true" className="pointer-events-none absolute top-1.5 left-1.5 w-3 h-3 border-t-2 border-l-2 border-[#FEF08A]" />
        <div aria-hidden="true" className="pointer-events-none absolute top-1.5 right-1.5 w-3 h-3 border-t-2 border-r-2 border-[#FEF08A]" />
        <div aria-hidden="true" className="pointer-events-none absolute bottom-1.5 left-1.5 w-3 h-3 border-b-2 border-l-2 border-[#FEF08A]" />
        <div aria-hidden="true" className="pointer-events-none absolute bottom-1.5 right-1.5 w-3 h-3 border-b-2 border-r-2 border-[#FEF08A]" />

        <div className="relative z-10 flex flex-col items-center justify-center gap-1.5 max-w-full">
          {showSpecialTag && (
            <span className="inline-flex items-center px-2 py-0.5 bg-[#FACC15]/15 border border-[#FEF08A]/85 font-mono-num text-[9px] font-bold tracking-[0.24em] text-[#FEF08A] uppercase">
              [ SPECIAL // LUXURY GOLD ]
            </span>
          )}
          <div
            className={`font-black luxury-gold-text px-2 py-0.5 max-w-full break-words leading-tight ${
              isLatin
                ? 'font-pixel text-lg sm:text-2xl tracking-[0.14em]'
                : zh
                ? 'text-xl sm:text-2xl tracking-[0.2em]'
                : 'text-lg sm:text-2xl tracking-[0.04em]'
            }`}
          >
            {primaryText}
          </div>
          {secondaryText && (
            <div className="font-pixel text-[10px] sm:text-xs font-bold tracking-[0.24em] text-[#FDE047] luxury-gold-subglow">
              {secondaryText}
            </div>
          )}
        </div>
      </div>
    );
  }

  // variant === 'card' (Researcher ID Card & Public Researcher Modal hero title)
  return (
    <div
      className={`relative inline-flex flex-col items-center md:items-start justify-center max-w-full overflow-hidden bg-gradient-to-r from-[#1D1504] via-[#120C02] to-[#1D1504] border border-[#FDE047]/90 px-3 py-1.5 luxury-gold-stage luxury-gold-border-pulse ${
        muted ? 'opacity-55 grayscale' : ''
      } ${className}`}
    >
      <div aria-hidden="true" className="pointer-events-none luxury-gold-radial-glow opacity-75" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {SPARKLES.filter((_, idx) => idx % 2 === 1).map((sp, idx) => (
          <span
            key={idx}
            className="luxury-gold-sparkle-dot"
            style={{
              top: sp.top,
              left: sp.left,
              width: `${sp.size - 1}px`,
              height: `${sp.size - 1}px`,
              animationDelay: sp.delay,
              animationDuration: sp.duration,
            }}
          />
        ))}
      </div>
      <div aria-hidden="true" className="pointer-events-none luxury-gold-sweep-bar" />

      <div className="relative z-10 flex flex-wrap items-center justify-center md:justify-start gap-x-2 gap-y-0.5 max-w-full">
        {showSpecialTag && (
          <span className="inline-flex items-center px-1.5 py-[1px] bg-[#FACC15] text-[#140D02] font-mono-num text-[8px] font-black tracking-[0.16em] uppercase shrink-0">
            GOLD
          </span>
        )}
        <span
          className={`font-black luxury-gold-text leading-tight break-words ${
            isLatin
              ? 'font-pixel text-xs sm:text-sm tracking-[0.12em]'
              : 'text-sm sm:text-base tracking-[0.04em]'
          }`}
        >
          {primaryText}
        </span>
        {secondaryText && (
          <span className="font-mono-num text-[10px] tracking-[0.14em] text-[#FEF08A]/90 shrink-0">
            · {secondaryText}
          </span>
        )}
      </div>
    </div>
  );
};
