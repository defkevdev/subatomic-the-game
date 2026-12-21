import React from 'react';

interface SnowflakeSpec {
  leftPct: number;
  sizePx: number;
  opacity: number;
  durationSec: number;
  delaySec: number;
}

// Back layer: small, crisp, slow-drifting distant snow
const BACK_FLAKES: SnowflakeSpec[] = Array.from({ length: 34 }, (_, i) => {
  const seedA = (i * 37 + 13) % 100;
  const seedB = (i * 53 + 7) % 100;
  const sizePx = i % 4 === 0 ? 2.5 : 2;
  const opacity = Number((0.16 + ((seedB % 28) / 100)).toFixed(2));
  const durationSec = Number((18 + (seedA % 7) * 1.15).toFixed(2));
  const delaySec = Number((-((seedA * 0.31 + i * 0.47) % durationSec)).toFixed(2));
  const leftPct = Number((2 + ((i * 142) / 33) + ((seedA % 5) - 2) * 0.7).toFixed(2));

  return {
    leftPct,
    sizePx,
    opacity,
    durationSec,
    delaySec,
  };
});

// Foreground layer: medium, subtly blurred, wind-swayed flakes drifting faster
const FRONT_FLAKES: SnowflakeSpec[] = Array.from({ length: 20 }, (_, i) => {
  const seedA = (i * 41 + 29) % 100;
  const seedB = (i * 61 + 11) % 100;
  const sizePx = i % 3 === 0 ? 5.5 : 4.2;
  const opacity = Number((0.14 + ((seedB % 20) / 100)).toFixed(2));
  const durationSec = Number((9.8 + (seedA % 6) * 0.85).toFixed(2));
  const delaySec = Number((-((seedA * 0.23 + i * 0.61) % durationSec)).toFixed(2));
  const leftPct = Number((4 + ((i * 140) / 19) + ((seedA % 5) - 2) * 0.9).toFixed(2));

  return {
    leftPct,
    sizePx,
    opacity,
    durationSec,
    delaySec,
  };
});

export const ChristmasSnowfall: React.FC = React.memo(() => {
  return (
    <>
      {/* Layer 1: Distant slow crisp snowfall (behind UI) */}
      <div
        aria-hidden="true"
        className="fixed inset-0 z-[1] pointer-events-none select-none overflow-hidden"
      >
        {BACK_FLAKES.map((flake, idx) => (
          <span
            key={idx}
            className="xmas-snowflake xmas-snowflake-back"
            style={{
              left: `${flake.leftPct}%`,
              width: `${flake.sizePx}px`,
              height: `${flake.sizePx}px`,
              opacity: flake.opacity,
              animationDuration: `${flake.durationSec}s`,
              animationDelay: `${flake.delaySec}s`,
            }}
          />
        ))}
      </div>

      {/* Layer 2: Closer medium blurred wind-swayed snowfall (above scenery, strictly below interactive UI at z-20) */}
      <div
        aria-hidden="true"
        className="fixed inset-0 z-[15] pointer-events-none select-none overflow-hidden"
      >
        {FRONT_FLAKES.map((flake, idx) => (
          <span
            key={idx}
            className="xmas-snowflake xmas-snowflake-front"
            style={{
              left: `${flake.leftPct}%`,
              width: `${flake.sizePx}px`,
              height: `${flake.sizePx}px`,
              opacity: flake.opacity,
              animationDuration: `${flake.durationSec}s`,
              animationDelay: `${flake.delaySec}s`,
            }}
          />
        ))}
      </div>
    </>
  );
});
