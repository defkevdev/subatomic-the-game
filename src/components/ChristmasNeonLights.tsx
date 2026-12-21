import React from 'react';

interface BulbColor {
  core: string;
  glow: string;
  halo: string;
}

const BULB_PALETTE: BulbColor[] = [
  { core: '#FB7185', glow: '#E11D48', halo: 'rgba(186, 230, 253, 0.34)' }, // Crimson + frost halo
  { core: '#34D399', glow: '#10B981', halo: 'rgba(165, 243, 252, 0.36)' }, // Emerald + cryo halo
  { core: '#FDE047', glow: '#F59E0B', halo: 'rgba(224, 242, 254, 0.32)' }, // Gold + ice halo
  { core: '#7DD3FC', glow: '#06B6D4', halo: 'rgba(103, 232, 249, 0.44)' }, // Ice Blue + deep cyan halo
];

interface BulbSpec {
  leftPct: number;
  topPx: number;
  color: BulbColor;
  durationSec: number;
  delaySec: number;
  swingDelaySec: number;
}

// Compute gentle dual-arc wire sag matching the SVG quadratic curves (viewBox 0 0 1000 32)
function getWireYPx(t: number): number {
  const u = t <= 0.5 ? t * 2 : (t - 0.5) * 2;
  const p0 = 6;
  const p1 = 22;
  const p2 = 6;
  return (1 - u) * (1 - u) * p0 + 2 * (1 - u) * u * p1 + u * u * p2;
}

const BULB_COUNT = 22;

const BULBS: BulbSpec[] = Array.from({ length: BULB_COUNT }, (_, i) => {
  const t = (i + 0.5) / BULB_COUNT;
  return {
    leftPct: Number((t * 100).toFixed(2)),
    topPx: Number(getWireYPx(t).toFixed(1)),
    color: BULB_PALETTE[i % BULB_PALETTE.length],
    durationSec: Number((2.4 + (i % 5) * 0.45).toFixed(2)),
    delaySec: Number((-((i * 0.53) % 3.2)).toFixed(2)),
    swingDelaySec: Number((-((i * 0.37) % 4.5)).toFixed(2)),
  };
});

export const ChristmasNeonLights: React.FC = React.memo(() => {
  return (
    <div
      aria-hidden="true"
      className="relative z-10 w-full h-9 sm:h-10 pointer-events-none select-none overflow-hidden shrink-0"
    >
      {/* Entire cable + bulb strand sways softly together in the cold wind */}
      <div className="xmas-wire-sway relative w-[102%] -left-[1%] h-8 sm:h-9 origin-top">
        <svg
          viewBox="0 0 1000 32"
          preserveAspectRatio="none"
          className="w-full h-full block"
        >
          {/* Main frosted cable */}
          <path
            d="M 0 6 Q 250 22 500 6 Q 750 22 1000 6"
            fill="none"
            stroke="rgba(30, 58, 95, 0.92)"
            strokeWidth="1.6"
          />
          {/* Thin ice-sheen highlight along top of cable */}
          <path
            d="M 0 5.4 Q 250 21.4 500 5.4 Q 750 21.4 1000 5.4"
            fill="none"
            stroke="rgba(186, 230, 253, 0.38)"
            strokeWidth="0.85"
          />
        </svg>

        {BULBS.map((bulb, idx) => (
          <span
            key={idx}
            className="absolute xmas-bulb-hang"
            style={{
              left: `${bulb.leftPct}%`,
              top: `${(((bulb.topPx - 1) / 32) * 100).toFixed(2)}%`,
              animationDelay: `${bulb.swingDelaySec}s`,
            }}
          >
            <span
              className="relative flex flex-col items-center xmas-bulb-glow"
              style={{
                animationDuration: `${bulb.durationSec}s`,
                animationDelay: `${bulb.delaySec}s`,
              }}
            >
              {/* Soft icy halo around each bulb */}
              <span
                className="absolute top-[1px] left-1/2 -translate-x-1/2 w-[18px] h-[18px] sm:w-[22px] sm:h-[22px] pointer-events-none"
                style={{
                  background: `radial-gradient(circle, ${bulb.color.halo} 0%, rgba(103, 232, 249, 0.08) 48%, transparent 74%)`,
                }}
              />
              <span className="w-[3px] h-[3px] bg-slate-900 border border-cyan-200/45 block relative z-10" />
              <span
                className="w-[5px] h-[6px] sm:w-[6px] sm:h-[7px] block relative z-10"
                style={{
                  backgroundColor: bulb.color.core,
                  boxShadow: `0 0 6px ${bulb.color.glow}, 0 0 12px ${bulb.color.glow}AA, 0 0 16px ${bulb.color.halo}`,
                }}
              />
            </span>
          </span>
        ))}
      </div>
    </div>
  );
});
