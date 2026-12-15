import React, { useEffect, useMemo, useRef, useState } from 'react';
import { DiveDirection, Language } from '../types/game';
import { AnswerColorKey, getAnswerThemeByKey } from '../utils/answerTheme';
import { formatMetricTick, formatQuantumScale } from '../utils/quantumScale';

interface VerticalScaleBarProps {
  scaleExponent: number;
  language: Language;
  ambienceTheme?: AnswerColorKey;
  diveDirection?: DiveDirection;
  isTitleMenu?: boolean;
  isEntering?: boolean;
  isQuantumFoam?: boolean;
  visible?: boolean;
}

interface ScaleMilestone {
  orders: number;
  label: string;
}

const BASE_MILESTONES: ScaleMilestone[] = [
  { orders: 0, label: '1 KM' },
  { orders: 3, label: '1 M' },
  { orders: 5, label: '1 CM' },
  { orders: 6, label: '1 MM' },
  { orders: 9, label: '1 µM' },
  { orders: 12, label: '1 NM' },
];

export const VerticalScaleBar: React.FC<VerticalScaleBarProps> = React.memo(
  ({
    scaleExponent,
    language,
    ambienceTheme = 'default',
    diveDirection = 'idle',
    isTitleMenu = false,
    isEntering = false,
    isQuantumFoam = false,
    visible = true,
  }) => {
    const prevExpRef = useRef<number>(scaleExponent);
    const prevVisibleRef = useRef<boolean>(visible);
    const [shrinkBurstKey, setShrinkBurstKey] = useState<number>(0);
    const [enterFromHidden, setEnterFromHidden] = useState<boolean>(false);

    useEffect(() => {
      const wasHidden = !prevVisibleRef.current;
      prevVisibleRef.current = visible;
      if (wasHidden && visible && isEntering) {
        setEnterFromHidden(true);
      } else if (!isEntering) {
        setEnterFromHidden(false);
      }
    }, [visible, isEntering]);

    // Trigger flash/ripple strictly when the player answers correctly and shrinks deeper
    useEffect(() => {
      const prev = prevExpRef.current;
      prevExpRef.current = scaleExponent;
      if (scaleExponent > prev + 0.001 && !isTitleMenu) {
        setShrinkBurstKey((k) => k + 1);
      }
    }, [scaleExponent, isTitleMenu]);

    useEffect(() => {
      if (shrinkBurstKey === 0) return;
      const timer = window.setTimeout(() => {
        setShrinkBurstKey(0);
      }, 680);
      return () => window.clearTimeout(timer);
    }, [shrinkBurstKey]);

    const maxRulerExp = isTitleMenu
      ? 14
      : Math.max(14, Math.ceil((scaleExponent + 1) / 2) * 2);

    const milestones = useMemo<ScaleMilestone[]>(() => {
      const list = [...BASE_MILESTONES];
      if (maxRulerExp >= 15) {
        list.push({ orders: 15, label: '1 PM' });
      }
      if (maxRulerExp >= 18) {
        list.push({ orders: 18, label: '1 FM' });
      }
      if (maxRulerExp > 14 && list[list.length - 1].orders < maxRulerExp - 1) {
        list.push({
          orders: maxRulerExp,
          label: formatMetricTick(maxRulerExp).toUpperCase(),
        });
      }

      // Filter labels that would crowd each other at extreme Endless depths
      const filtered: ScaleMilestone[] = [];
      for (const m of list) {
        if (m.orders > maxRulerExp) continue;
        const last = filtered[filtered.length - 1];
        if (last && (m.orders - last.orders) / maxRulerExp < 0.065 && m.orders === 6) {
          // Keep 1 MM over 1 CM if scale becomes ultra-compressed
          filtered[filtered.length - 1] = m;
        } else if (!last || (m.orders - last.orders) / maxRulerExp >= 0.055) {
          filtered.push(m);
        }
      }
      return filtered;
    }, [maxRulerExp]);

    if (!visible) return null;

    const th = language === 'th';
    const zh = language === 'zh';
    const isRecoil = diveDirection === 'recoil_up';
    const isFoamActive = !isTitleMenu && isQuantumFoam && !isRecoil;
    const theme = getAnswerThemeByKey(
      isTitleMenu ? 'default' : isRecoil ? 'recoil' : ambienceTheme
    );
    const isRainbow = !isTitleMenu && !isRecoil && !isFoamActive && theme.isRainbow;

    const activeAccent = isRecoil
      ? '#EF4444'
      : isFoamActive
      ? '#F472B6'
      : isRainbow
      ? '#FACC15'
      : theme.primary;
    const activeLight = isRecoil
      ? '#FCA5A5'
      : isFoamActive
      ? '#FBCFE8'
      : isRainbow
      ? '#FEF08A'
      : theme.light;
    const activeGlow = isRecoil
      ? 'rgba(239, 68, 68, 0.55)'
      : isFoamActive
      ? 'rgba(244, 114, 182, 0.52)'
      : isRainbow
      ? 'rgba(250, 204, 21, 0.55)'
      : theme.glowRgba;

    const activeRatio = isTitleMenu
      ? 0
      : Math.min(1, Math.max(0, scaleExponent / maxRulerExp));
    const activePct = activeRatio * 100;

    const formattedScale = formatQuantumScale(isTitleMenu ? 0 : scaleExponent);
    const expNumeric = 3 - (isTitleMenu ? 0 : scaleExponent);
    const expFormatted =
      Math.abs(expNumeric - Math.round(expNumeric)) < 0.05
        ? Math.round(expNumeric).toString()
        : expNumeric.toFixed(1);

    const hereHeading = th
      ? 'ตำแหน่งปัจจุบัน'
      : zh
      ? '当前位置'
      : '';

    const minorOrders = Array.from({ length: maxRulerExp + 1 }, (_, i) => i);

    return (
      <aside
        aria-label={
          th
            ? 'แถบสเกลวัดขนาดควอนตัม'
            : zh
            ? '量子尺度标尺'
            : 'Quantum Scale Ruler'
        }
        className={`fixed right-3 xl:right-6 top-[14%] bottom-[9%] z-[25] hidden md:flex items-stretch pointer-events-none select-none transition-transform duration-[520ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none will-change-transform ${
          enterFromHidden ? 'animate-longtake-scalebar-enter' : ''
        }`}
        style={{
          transformOrigin: 'bottom right',
          transform: isTitleMenu
            ? 'translate3d(0, 1.4%, 0) scale(0.85)'
            : 'translate3d(0, 0, 0) scale(1)',
        }}
      >
        <div className="relative flex items-stretch h-full">
          {/* Scale Rail + Moving Tracker Carrier */}
          <div className="relative h-full w-4 flex items-center justify-center">
            {/* Main High-Contrast Scale Rail */}
            <div
              className={`relative w-3.5 h-full bg-[#040916]/95 border overflow-hidden ${
                isFoamActive ? 'border-[#F472B6]/60' : 'border-cyan-400/55'
              }`}
              style={{
                boxShadow: isFoamActive
                  ? '0 0 18px rgba(244, 114, 182, 0.22), inset 0 0 10px rgba(2, 6, 23, 0.9)'
                  : '0 0 18px rgba(56, 189, 248, 0.16), inset 0 0 10px rgba(2, 6, 23, 0.9)',
              }}
            >
              {/* GPU-Composited Energy Progress Conduit */}
              <div
                className="absolute inset-0 origin-top transition-transform duration-[760ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none will-change-transform"
                style={{
                  transform: `scaleY(${Math.max(0.015, activeRatio)})`,
                  background: isFoamActive
                    ? 'linear-gradient(to bottom, rgba(244, 114, 182, 0.25) 0%, #EC4899 55%, #F472B6 86%, #FFFFFF 100%)'
                    : isRainbow
                    ? 'linear-gradient(to bottom, #38BDF8 0%, #A855F7 45%, #EC4899 75%, #FACC15 100%)'
                    : `linear-gradient(to bottom, rgba(${theme.rgb[0]}, ${theme.rgb[1]}, ${theme.rgb[2]}, 0.25) 0%, ${activeAccent} 86%, #FFFFFF 100%)`,
                }}
              />

              {/* Subtle Horizontal Tick Notches inside Rail */}
              {minorOrders.map((ord) => {
                const topPct = (ord / maxRulerExp) * 100;
                const passed = (isTitleMenu ? 0 : scaleExponent) >= ord - 0.01;
                return (
                  <div
                    key={ord}
                    className={`absolute left-0 right-0 h-px ${
                      passed ? 'bg-white/40' : 'bg-slate-600/60'
                    }`}
                    style={{ top: `${topPct}%` }}
                  />
                );
              })}
            </div>

            {/* External Major Milestone Tick Marks on Right Edge of Rail */}
            {milestones.map((m) => {
              const topPct = (m.orders / maxRulerExp) * 100;
              const passed = (isTitleMenu ? 0 : scaleExponent) >= m.orders - 0.05;
              return (
                <div
                  key={`tick-${m.orders}`}
                  className="absolute left-full w-2.5 h-[2px] -translate-y-1/2"
                  style={{
                    top: `${topPct}%`,
                    backgroundColor: passed ? activeLight : 'rgba(148, 163, 184, 0.65)',
                  }}
                />
              );
            })}

            {/* Full-Height Carrier Moving Active Node + Left Callout Box via GPU Transform Only */}
            <div
              className="absolute inset-0 transition-transform duration-[760ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none will-change-transform"
              style={{
                transform: `translate3d(0, ${activePct}%, 0)`,
              }}
            >
              {/* Anchor at top: 0 inside carrier (translates 0%..100% of rail height) */}
              <div className="relative w-full h-0">
                {/* One-Shot Shrink Ripple Burst ONLY on Deeper Correct Shrink */}
                {shrinkBurstKey > 0 && (
                  <div
                    key={`node-ripple-${shrinkBurstKey}`}
                    className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2 w-8 h-5 border-2 animate-scale-shrink-ripple pointer-events-none"
                    style={{
                      borderColor: activeLight,
                      boxShadow: `0 0 18px ${activeGlow}`,
                    }}
                  />
                )}

                {/* Active Glowing Reticle / Highlight Frame on Rail */}
                <div
                  className={`absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2 w-6 h-3.5 border-2 flex items-center justify-center ${
                    isFoamActive ? 'bg-[#10061B]' : 'bg-[#050C1B]'
                  }`}
                  style={{
                    borderColor: activeAccent,
                    boxShadow: `0 0 14px ${activeGlow}, 0 0 4px #FFFFFF`,
                  }}
                >
                  <div
                    className="w-4 h-[3px] animate-scale-node-pulse"
                    style={{ backgroundColor: '#FFFFFF' }}
                  />
                  {/* Brief One-Shot Flash Fill inside Active Node */}
                  {shrinkBurstKey > 0 && (
                    <div
                      key={`node-flash-${shrinkBurstKey}`}
                      className="absolute inset-0 bg-white animate-scale-shrink-flash"
                    />
                  )}
                </div>

                {/* Left-Side "YOU ARE HERE" Callout Box + Connector Arrow */}
                <div
                  className={`absolute right-full top-0 -translate-y-1/2 mr-1.5 items-center ${
                    isTitleMenu ? 'hidden xl:flex' : 'hidden lg:flex'
                  }`}
                >
                  {/* Sharp Square Callout Frame */}
                  <div
                    className={`relative overflow-hidden border-2 px-2.5 py-1.5 xl:px-3 xl:py-2 w-[144px] xl:w-[206px] ${
                      isFoamActive ? 'bg-[#10061B]/95' : 'bg-[#050C1B]/95'
                    }`}
                    style={{
                      borderColor: activeAccent,
                      backgroundImage: isFoamActive
                        ? 'linear-gradient(to right, rgba(244, 114, 182, 0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(244, 114, 182, 0.06) 1px, transparent 1px)'
                        : 'linear-gradient(to right, rgba(56, 189, 248, 0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(56, 189, 248, 0.05) 1px, transparent 1px)',
                      backgroundSize: '12px 12px',
                      boxShadow: `0 0 20px ${activeGlow}, 3px 3px 0 rgba(2, 6, 23, 0.95)`,
                    }}
                  >
                    {/* Subtle Scanline Sweep */}
                    <div
                      aria-hidden="true"
                      className="absolute inset-x-0 top-0 h-3 pointer-events-none animate-scale-scanline"
                      style={{
                        background: `linear-gradient(to bottom, transparent, ${activeGlow}, transparent)`,
                      }}
                    />

                    {/* One-Shot Flash Overlay on Correct Deeper Shrink */}
                    {shrinkBurstKey > 0 && (
                      <div
                        key={`box-flash-${shrinkBurstKey}`}
                        aria-hidden="true"
                        className="absolute inset-0 pointer-events-none animate-scale-shrink-flash"
                        style={{ backgroundColor: activeLight }}
                      />
                    )}

                    {/* Sharp Corner Bracket Pixels */}
                    <span
                      aria-hidden="true"
                      className="absolute top-0 left-0 w-1.5 h-1.5 animate-scale-callout-pulse"
                      style={{ backgroundColor: activeLight }}
                    />
                    <span
                      aria-hidden="true"
                      className="absolute bottom-0 right-0 w-1.5 h-1.5 animate-scale-callout-pulse"
                      style={{ backgroundColor: activeLight }}
                    />

                    {hereHeading && (
                      <>
                        {/* Header Line (TH / ZH) */}
                        <div
                          className="relative font-pixel text-[8px] xl:text-[9px] font-bold tracking-wider leading-tight flex items-center gap-1.5"
                          style={{ color: activeLight }}
                        >
                          <span
                            aria-hidden="true"
                            className="w-1.5 h-1.5 shrink-0 animate-scale-callout-pulse"
                            style={{ backgroundColor: activeAccent }}
                          />
                          <span className="truncate">{hereHeading}</span>
                        </div>

                        <div className="relative h-px w-full bg-slate-700/80 my-1" />
                      </>
                    )}

                    {/* Current Scale Value & Scientific Power */}
                    <div className="relative flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 min-w-0">
                        {!hereHeading && (
                          <span
                            aria-hidden="true"
                            className="w-1.5 h-1.5 shrink-0 animate-scale-callout-pulse"
                            style={{ backgroundColor: activeAccent }}
                          />
                        )}
                        <span className="font-mono-num text-xs xl:text-sm font-bold text-white tracking-tight tabular-nums whitespace-nowrap">
                          {formattedScale.shortText.toUpperCase()}
                        </span>
                      </div>
                      <span className="font-mono-num text-[9px] xl:text-[10px] text-slate-300 tabular-nums whitespace-nowrap">
                        10^{expFormatted} M
                      </span>
                    </div>
                  </div>

                  {/* Connector Line + Sharp Pixel Arrow pointing to Rail Node */}
                  <div className="flex items-center shrink-0">
                    <div
                      className="w-2.5 xl:w-4 h-[2px]"
                      style={{
                        backgroundColor: activeAccent,
                        boxShadow: `0 0 8px ${activeGlow}`,
                      }}
                    />
                    <svg
                      viewBox="0 0 6 8"
                      shapeRendering="crispEdges"
                      className="w-1.5 h-2 shrink-0"
                      aria-hidden="true"
                    >
                      <rect x="0" y="0" width="2" height="8" fill={activeAccent} />
                      <rect x="2" y="1" width="2" height="6" fill={activeLight} />
                      <rect x="4" y="3" width="2" height="2" fill="#FFFFFF" />
                    </svg>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right-Side High-Contrast Unit Labels */}
          <div className="relative h-full w-11 sm:w-12 ml-3">
            {milestones.map((m) => {
              const topPct = (m.orders / maxRulerExp) * 100;
              const currentExp = isTitleMenu ? 0 : scaleExponent;
              const passed = currentExp >= m.orders - 0.05;
              const labelColor =
                m.orders >= 12
                  ? passed
                    ? '#FDE047'
                    : '#CBD5E1'
                  : m.orders >= 9
                  ? passed
                    ? '#D8B4FE'
                    : '#CBD5E1'
                  : passed
                  ? '#F8FAFC'
                  : '#94A3B8';

              return (
                <div
                  key={`label-${m.orders}`}
                  className="absolute left-0 -translate-y-1/2 font-pixel text-[9px] sm:text-[10px] font-bold tracking-wider leading-none whitespace-nowrap transition-colors duration-300"
                  style={{
                    top: `${topPct}%`,
                    color: labelColor,
                    textShadow: passed
                      ? `0 0 10px ${activeGlow}, 0 1px 3px #020617`
                      : '0 1px 3px #020617, 0 0 6px rgba(2, 6, 23, 0.95)',
                  }}
                >
                  {m.label}
                </div>
              );
            })}
          </div>
        </div>
      </aside>
    );
  }
);
