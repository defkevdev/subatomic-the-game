import React from 'react';
import { Language } from '../types/game';

export type ChaosVoidTitleVariant = 'showcase' | 'card' | 'selector' | 'inline';

interface ChaosVoidTitleProps {
  language: Language;
  variant?: ChaosVoidTitleVariant;
  className?: string;
  showLimitedTag?: boolean;
  muted?: boolean;
}

const MATRIX_COLUMNS: Array<{
  left: string;
  delay: string;
  duration: string;
  opacity: number;
  stream: string;
}> = [
  { left: '2%', delay: '-0.8s', duration: '4.8s', opacity: 0.42, stream: '01ｱΨλ01ｦΔ10' },
  { left: '9%', delay: '-2.9s', duration: '5.6s', opacity: 0.34, stream: '10ｳΩ01ｷΣ01ｴ' },
  { left: '16%', delay: '-1.5s', duration: '4.1s', opacity: 0.56, stream: 'ｦｶ01ﾊ01λ10ｻ' },
  { left: '23%', delay: '-3.7s', duration: '6.0s', opacity: 0.3, stream: '01ｾΩ10ｿΨ01ﾀ' },
  { left: '31%', delay: '-0.4s', duration: '4.5s', opacity: 0.5, stream: '11ﾁ01Δ10ﾂ01' },
  { left: '39%', delay: '-2.2s', duration: '5.2s', opacity: 0.38, stream: 'ｱ10ｴ01λ10ｶ0' },
  { left: '47%', delay: '-4.0s', duration: '4.3s', opacity: 0.62, stream: '01Ψ10Ω01Σ10' },
  { left: '55%', delay: '-1.2s', duration: '5.4s', opacity: 0.36, stream: 'ｷ01ｹ10ｺΔ01ｻ' },
  { left: '63%', delay: '-3.1s', duration: '4.6s', opacity: 0.52, stream: '10ｼ01ｽλ10ｾ0' },
  { left: '71%', delay: '-0.7s', duration: '5.9s', opacity: 0.32, stream: 'ｿ10ﾀ01Ψ10ﾁ1' },
  { left: '79%', delay: '-2.5s', duration: '4.2s', opacity: 0.54, stream: '01Ω10ｦ01ｱ10' },
  { left: '87%', delay: '-1.9s', duration: '5.1s', opacity: 0.4, stream: '10Δ01ｴ10Σ01' },
  { left: '94%', delay: '-3.4s', duration: '4.7s', opacity: 0.46, stream: 'λ01ｶ10ｷ01ｹ0' },
];

export function getChaosVoidLabel(language: Language): string {
  if (language === 'th') return 'โกลาหลแห่งความว่างเปล่า';
  if (language === 'zh') return '混沌虚空';
  return 'THE CHAOS VOID';
}

export const ChaosVoidTitle: React.FC<ChaosVoidTitleProps> = ({
  language,
  variant = 'card',
  className = '',
  showLimitedTag = false,
  muted = false,
}) => {
  const th = language === 'th';
  const zh = language === 'zh';
  const primaryText = getChaosVoidLabel(language);
  const secondaryText = th || zh ? 'THE CHAOS VOID' : null;
  const isLatin = !th && !zh;

  if (variant === 'inline') {
    return (
      <span
        className={`relative inline-flex items-center gap-1 max-w-full overflow-hidden px-1.5 py-[1px] bg-[#020E06]/90 border border-[#00FF66]/55 chaos-void-inline-shell align-middle ${
          muted ? 'opacity-50 grayscale' : ''
        } ${className}`}
      >
        <span aria-hidden="true" className="pointer-events-none chaos-void-sweep-bar" />
        <span aria-hidden="true" className="pointer-events-none chaos-void-scanlines opacity-55" />
        <span
          className={`relative z-10 truncate font-bold chaos-void-text ${
            isLatin
              ? 'font-chaos-display text-[10px] tracking-[0.14em]'
              : 'text-[10px] tracking-[0.06em]'
          }`}
          data-text={primaryText}
        >
          {primaryText}
        </span>
      </span>
    );
  }

  if (variant === 'selector') {
    return (
      <div
        className={`relative overflow-hidden bg-[#010904] border border-[#00FF66]/70 px-2.5 py-2 flex flex-col items-center justify-center text-center min-h-[54px] chaos-void-stage ${
          muted ? 'opacity-55 grayscale' : ''
        } ${className}`}
      >
        <div aria-hidden="true" className="pointer-events-none chaos-void-conic-flare opacity-65" />
        <div aria-hidden="true" className="pointer-events-none chaos-void-radial-flare" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          {MATRIX_COLUMNS.filter((_, idx) => idx % 2 === 0).map((col, idx) => (
            <span
              key={idx}
              className="chaos-void-rain-col text-[8px] leading-[10px]"
              style={{
                left: col.left,
                animationDelay: col.delay,
                animationDuration: col.duration,
                opacity: col.opacity * 0.9,
              }}
            >
              {col.stream}
            </span>
          ))}
        </div>
        <div aria-hidden="true" className="pointer-events-none chaos-void-sweep-bar" />
        <div aria-hidden="true" className="pointer-events-none chaos-void-scanlines" />
        <div
          className={`relative z-10 font-bold chaos-void-text chaos-void-glitch leading-tight ${
            isLatin
              ? 'font-chaos-display text-[11px] sm:text-xs tracking-[0.16em]'
              : 'text-xs tracking-[0.06em]'
          }`}
          data-text={primaryText}
        >
          {primaryText}
        </div>
        {secondaryText && (
          <div className="relative z-10 font-chaos-mono text-[8px] tracking-[0.22em] text-[#86EFAC]/85 mt-0.5 leading-none">
            {secondaryText}
          </div>
        )}
      </div>
    );
  }

  if (variant === 'showcase') {
    return (
      <div
        className={`relative w-full h-full min-h-[124px] sm:min-h-[144px] overflow-hidden bg-[#010803] border border-[#00FF66]/65 flex flex-col items-center justify-center px-3 py-2.5 sm:py-3.5 text-center chaos-void-stage ${
          muted ? 'opacity-55 grayscale' : ''
        } ${className}`}
      >
        <div aria-hidden="true" className="pointer-events-none chaos-void-conic-flare" />
        <div aria-hidden="true" className="pointer-events-none chaos-void-radial-flare" />
        <div aria-hidden="true" className="pointer-events-none chaos-void-core-burst" />

        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          {MATRIX_COLUMNS.map((col, idx) => (
            <span
              key={idx}
              className="chaos-void-rain-col text-[10px] leading-[12px]"
              style={{
                left: col.left,
                animationDelay: col.delay,
                animationDuration: col.duration,
                opacity: col.opacity,
              }}
            >
              {col.stream}
            </span>
          ))}
        </div>

        <div aria-hidden="true" className="pointer-events-none chaos-void-vignette" />
        <div aria-hidden="true" className="pointer-events-none chaos-void-sweep-bar" />
        <div aria-hidden="true" className="pointer-events-none chaos-void-scanlines" />

        <div aria-hidden="true" className="pointer-events-none absolute top-1.5 left-1.5 w-3 h-3 border-t-2 border-l-2 border-[#00FF66]" />
        <div aria-hidden="true" className="pointer-events-none absolute top-1.5 right-1.5 w-3 h-3 border-t-2 border-r-2 border-[#00FF66]" />
        <div aria-hidden="true" className="pointer-events-none absolute bottom-1.5 left-1.5 w-3 h-3 border-b-2 border-l-2 border-[#00FF66]" />
        <div aria-hidden="true" className="pointer-events-none absolute bottom-1.5 right-1.5 w-3 h-3 border-b-2 border-r-2 border-[#00FF66]" />

        <div className="relative z-10 flex flex-col items-center justify-center gap-1.5 max-w-full">
          {showLimitedTag && (
            <span className="inline-flex items-center px-2 py-0.5 bg-[#010A04]/85 border border-[#00FF66]/80 font-chaos-mono text-[9px] tracking-[0.26em] text-[#86EFAC] uppercase shadow-[0_0_12px_rgba(0,255,102,0.35)]">
              [ MATRIX // LIMITED EDITION ]
            </span>
          )}
          <div
            className={`font-black chaos-void-text chaos-void-glitch px-2 py-0.5 max-w-full break-words leading-tight ${
              isLatin
                ? 'font-chaos-display text-xl sm:text-3xl tracking-[0.18em]'
                : zh
                ? 'text-2xl sm:text-3xl tracking-[0.28em]'
                : 'text-lg sm:text-2xl tracking-[0.06em]'
            }`}
            data-text={primaryText}
          >
            {primaryText}
          </div>
          {secondaryText && (
            <div className="font-chaos-display text-[10px] sm:text-xs font-bold tracking-[0.28em] text-[#86EFAC] chaos-void-subglow">
              {secondaryText}
            </div>
          )}
          <div className="font-chaos-mono text-[9px] tracking-[0.24em] text-[#10B981]/85 uppercase">
            0x33 // VOID_PROTOCOL_ACTIVE
          </div>
        </div>
      </div>
    );
  }

  // variant === 'card' (Researcher ID Card & Public Researcher Modal hero title)
  return (
    <div
      className={`relative inline-flex flex-col items-center md:items-start justify-center max-w-full overflow-hidden bg-[#010A04] border border-[#00FF66]/75 px-3 py-1.5 chaos-void-stage ${
        muted ? 'opacity-55 grayscale' : ''
      } ${className}`}
    >
      <div aria-hidden="true" className="pointer-events-none chaos-void-conic-flare opacity-70" />
      <div aria-hidden="true" className="pointer-events-none chaos-void-radial-flare" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {MATRIX_COLUMNS.filter((_, idx) => idx % 2 === 0).map((col, idx) => (
          <span
            key={idx}
            className="chaos-void-rain-col text-[9px] leading-[11px]"
            style={{
              left: col.left,
              animationDelay: col.delay,
              animationDuration: col.duration,
              opacity: col.opacity * 0.9,
            }}
          >
            {col.stream}
          </span>
        ))}
      </div>
      <div aria-hidden="true" className="pointer-events-none chaos-void-vignette opacity-70" />
      <div aria-hidden="true" className="pointer-events-none chaos-void-sweep-bar" />
      <div aria-hidden="true" className="pointer-events-none chaos-void-scanlines" />

      <div className="relative z-10 flex flex-wrap items-center justify-center md:justify-start gap-x-2 gap-y-0.5 max-w-full">
        {showLimitedTag && (
          <span className="inline-flex items-center px-1.5 py-[1px] bg-[#00FF66]/15 border border-[#00FF66]/80 font-chaos-mono text-[8px] font-bold tracking-[0.18em] text-[#A7F3D0] uppercase shrink-0">
            LIMITED
          </span>
        )}
        <span
          className={`font-black chaos-void-text chaos-void-glitch leading-tight break-words ${
            isLatin
              ? 'font-chaos-display text-sm sm:text-base tracking-[0.16em]'
              : zh
              ? 'text-sm sm:text-base tracking-[0.22em]'
              : 'text-sm sm:text-base tracking-[0.04em]'
          }`}
          data-text={primaryText}
        >
          {primaryText}
        </span>
        {secondaryText && (
          <span className="font-chaos-mono text-[10px] tracking-[0.16em] text-[#86EFAC]/90 shrink-0">
            · {secondaryText}
          </span>
        )}
      </div>
    </div>
  );
};
