import React from 'react';

export type FrostCapVariant = 'banner' | 'cta' | 'panel' | 'eh';

interface IcicleDrop {
  x: number;
  w: number;
  h: number;
  opacity: number;
}

interface SnowSegment {
  x: number;
  w: number;
  h: number;
  yOffset: number;
}

interface FrostConfig {
  viewWidth: number;
  viewHeight: number;
  capClass: string;
  snow: SnowSegment[];
  icicles: IcicleDrop[];
  shimmerDelaySec: number;
  shimmerDurationSec: number;
}

const FROST_CONFIGS: Record<FrostCapVariant, FrostConfig> = {
  banner: {
    viewWidth: 240,
    viewHeight: 16,
    capClass: '-top-[4px] left-0 right-0 h-[16px]',
    shimmerDelaySec: -1.4,
    shimmerDurationSec: 7.5,
    snow: [
      { x: 0, w: 18, h: 4, yOffset: 1 },
      { x: 16, w: 14, h: 3, yOffset: 2 },
      { x: 28, w: 22, h: 4, yOffset: 1 },
      { x: 54, w: 14, h: 3, yOffset: 2 },
      { x: 74, w: 18, h: 3, yOffset: 2 },
      { x: 108, w: 16, h: 3, yOffset: 2 },
      { x: 138, w: 20, h: 3, yOffset: 2 },
      { x: 168, w: 16, h: 3, yOffset: 2 },
      { x: 192, w: 24, h: 4, yOffset: 1 },
      { x: 214, w: 26, h: 4, yOffset: 1 },
    ],
    icicles: [
      { x: 3, w: 2, h: 7, opacity: 0.72 },
      { x: 8, w: 3, h: 10, opacity: 0.8 },
      { x: 15, w: 2, h: 6, opacity: 0.65 },
      { x: 31, w: 2, h: 5, opacity: 0.6 },
      { x: 42, w: 2, h: 7, opacity: 0.68 },
      { x: 61, w: 2, h: 4, opacity: 0.52 },
      { x: 84, w: 2, h: 4, opacity: 0.5 },
      { x: 114, w: 2, h: 4, opacity: 0.48 },
      { x: 146, w: 2, h: 4, opacity: 0.48 },
      { x: 175, w: 2, h: 5, opacity: 0.54 },
      { x: 199, w: 2, h: 6, opacity: 0.65 },
      { x: 218, w: 2, h: 8, opacity: 0.74 },
      { x: 226, w: 3, h: 10, opacity: 0.82 },
      { x: 234, w: 2, h: 7, opacity: 0.7 },
    ],
  },
  cta: {
    viewWidth: 240,
    viewHeight: 18,
    capClass: '-top-[5px] left-0 right-0 h-[18px]',
    shimmerDelaySec: -3.1,
    shimmerDurationSec: 6.4,
    snow: [
      { x: 0, w: 22, h: 5, yOffset: 0 },
      { x: 20, w: 18, h: 4, yOffset: 1 },
      { x: 36, w: 24, h: 4, yOffset: 1 },
      { x: 62, w: 18, h: 3, yOffset: 2 },
      { x: 86, w: 16, h: 3, yOffset: 2 },
      { x: 114, w: 18, h: 3, yOffset: 2 },
      { x: 140, w: 16, h: 3, yOffset: 2 },
      { x: 164, w: 20, h: 3, yOffset: 2 },
      { x: 186, w: 22, h: 4, yOffset: 1 },
      { x: 206, w: 18, h: 4, yOffset: 1 },
      { x: 222, w: 18, h: 5, yOffset: 0 },
    ],
    icicles: [
      { x: 2, w: 3, h: 12, opacity: 0.86 },
      { x: 8, w: 2, h: 8, opacity: 0.74 },
      { x: 14, w: 3, h: 11, opacity: 0.84 },
      { x: 23, w: 2, h: 7, opacity: 0.68 },
      { x: 38, w: 2, h: 6, opacity: 0.64 },
      { x: 52, w: 2, h: 8, opacity: 0.7 },
      { x: 70, w: 2, h: 5, opacity: 0.56 },
      { x: 94, w: 2, h: 4, opacity: 0.52 },
      { x: 122, w: 2, h: 4, opacity: 0.5 },
      { x: 148, w: 2, h: 4, opacity: 0.52 },
      { x: 172, w: 2, h: 5, opacity: 0.58 },
      { x: 192, w: 2, h: 7, opacity: 0.68 },
      { x: 208, w: 2, h: 6, opacity: 0.64 },
      { x: 218, w: 3, h: 10, opacity: 0.82 },
      { x: 226, w: 2, h: 8, opacity: 0.74 },
      { x: 233, w: 3, h: 12, opacity: 0.88 },
    ],
  },
  panel: {
    viewWidth: 240,
    viewHeight: 16,
    capClass: '-top-[4px] left-0 right-0 h-[16px]',
    shimmerDelaySec: -0.6,
    shimmerDurationSec: 8.2,
    snow: [
      { x: 0, w: 20, h: 4, yOffset: 1 },
      { x: 18, w: 16, h: 3, yOffset: 2 },
      { x: 36, w: 18, h: 3, yOffset: 2 },
      { x: 64, w: 22, h: 3, yOffset: 2 },
      { x: 98, w: 18, h: 3, yOffset: 2 },
      { x: 132, w: 22, h: 3, yOffset: 2 },
      { x: 166, w: 18, h: 3, yOffset: 2 },
      { x: 194, w: 22, h: 4, yOffset: 1 },
      { x: 214, w: 26, h: 4, yOffset: 1 },
    ],
    icicles: [
      { x: 3, w: 2, h: 9, opacity: 0.8 },
      { x: 9, w: 3, h: 11, opacity: 0.85 },
      { x: 17, w: 2, h: 6, opacity: 0.66 },
      { x: 29, w: 2, h: 5, opacity: 0.6 },
      { x: 44, w: 2, h: 7, opacity: 0.68 },
      { x: 74, w: 2, h: 4, opacity: 0.5 },
      { x: 106, w: 2, h: 5, opacity: 0.52 },
      { x: 142, w: 2, h: 4, opacity: 0.5 },
      { x: 174, w: 2, h: 5, opacity: 0.56 },
      { x: 198, w: 2, h: 7, opacity: 0.66 },
      { x: 215, w: 2, h: 6, opacity: 0.64 },
      { x: 225, w: 3, h: 11, opacity: 0.86 },
      { x: 233, w: 2, h: 8, opacity: 0.76 },
    ],
  },
  eh: {
    viewWidth: 240,
    viewHeight: 16,
    capClass: '-top-[4px] left-0 right-0 h-[16px]',
    shimmerDelaySec: -4.2,
    shimmerDurationSec: 7.0,
    snow: [
      { x: 0, w: 18, h: 4, yOffset: 1 },
      { x: 16, w: 20, h: 3, yOffset: 2 },
      { x: 42, w: 16, h: 3, yOffset: 2 },
      { x: 72, w: 18, h: 3, yOffset: 2 },
      { x: 104, w: 20, h: 3, yOffset: 2 },
      { x: 140, w: 16, h: 3, yOffset: 2 },
      { x: 172, w: 20, h: 3, yOffset: 2 },
      { x: 198, w: 22, h: 4, yOffset: 1 },
      { x: 218, w: 22, h: 4, yOffset: 1 },
    ],
    icicles: [
      { x: 2, w: 2, h: 8, opacity: 0.78 },
      { x: 7, w: 3, h: 12, opacity: 0.88 },
      { x: 15, w: 2, h: 7, opacity: 0.68 },
      { x: 27, w: 2, h: 5, opacity: 0.58 },
      { x: 49, w: 2, h: 6, opacity: 0.64 },
      { x: 81, w: 2, h: 4, opacity: 0.5 },
      { x: 112, w: 2, h: 4, opacity: 0.48 },
      { x: 146, w: 2, h: 4, opacity: 0.5 },
      { x: 180, w: 2, h: 6, opacity: 0.62 },
      { x: 204, w: 2, h: 7, opacity: 0.68 },
      { x: 222, w: 3, h: 11, opacity: 0.86 },
      { x: 232, w: 2, h: 8, opacity: 0.78 },
    ],
  },
};

interface ChristmasFrostCapProps {
  variant: FrostCapVariant;
  className?: string;
}

export const ChristmasFrostCap: React.FC<ChristmasFrostCapProps> = React.memo(
  ({ variant, className = '' }) => {
    const cfg = FROST_CONFIGS[variant];
    const gradId = `xmas-ice-${variant}`;

    return (
      <div
        aria-hidden="true"
        className={`absolute pointer-events-none select-none z-20 overflow-hidden ${cfg.capClass} ${className}`}
      >
        <svg
          viewBox={`0 0 ${cfg.viewWidth} ${cfg.viewHeight}`}
          preserveAspectRatio="none"
          shapeRendering="crispEdges"
          className="w-full h-full block"
        >
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#F0F9FF" stopOpacity="0.92" />
              <stop offset="45%" stopColor="#BAE6FD" stopOpacity="0.72" />
              <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.18" />
            </linearGradient>
          </defs>

          {/* Thin base frost line along the top edge */}
          <rect
            x="0"
            y="4"
            width={cfg.viewWidth}
            height="1.2"
            fill="#E0F2FE"
            opacity="0.78"
          />

          {/* Fluffy pixel-stepped snow drifts */}
          {cfg.snow.map((s, idx) => (
            <g key={idx}>
              <rect
                x={s.x}
                y={s.yOffset}
                width={s.w}
                height={s.h}
                fill="#E0F2FE"
                opacity="0.88"
              />
              <rect
                x={s.x + 1}
                y={s.yOffset}
                width={Math.max(2, s.w - 2)}
                height="1"
                fill="#FFFFFF"
                opacity="0.94"
              />
              <rect
                x={s.x + 1}
                y={s.yOffset + s.h - 1}
                width={Math.max(2, s.w - 2)}
                height="1"
                fill="#7DD3FC"
                opacity="0.45"
              />
            </g>
          ))}

          {/* Pixel-style translucent icicles hanging below the top edge */}
          {cfg.icicles.map((ic, idx) => {
            const topY = 5;
            const upperH = Math.max(2, Math.floor(ic.h * 0.45));
            const midH = Math.max(1, Math.floor(ic.h * 0.32));
            const tipH = Math.max(1, ic.h - upperH - midH);
            const tipW = ic.w > 2 ? 1 : 0.9;
            const midW = ic.w > 2 ? 2 : 1.3;
            const midX = ic.x + (ic.w - midW) / 2;
            const tipX = ic.x + (ic.w - tipW) / 2;

            return (
              <g key={idx} opacity={ic.opacity}>
                <rect x={ic.x} y={topY} width={ic.w} height={upperH} fill={`url(#${gradId})`} />
                <rect x={midX} y={topY + upperH} width={midW} height={midH} fill="#BAE6FD" opacity="0.72" />
                <rect x={tipX} y={topY + upperH + midH} width={tipW} height={tipH} fill="#E0F2FE" opacity="0.62" />
                {/* Specular edge highlight pixel */}
                <rect x={ic.x} y={topY} width="0.7" height={upperH} fill="#FFFFFF" opacity="0.75" />
              </g>
            );
          })}
        </svg>

        {/* Subtle slow icy glint sweeping across snow cap & icicles */}
        <div
          className="xmas-ice-glint"
          style={{
            animationDuration: `${cfg.shimmerDurationSec}s`,
            animationDelay: `${cfg.shimmerDelaySec}s`,
          }}
        />
      </div>
    );
  }
);
