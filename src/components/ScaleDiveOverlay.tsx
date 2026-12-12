import React, { useEffect, useRef, useState } from 'react';
import { TIER_META } from '../data/prompts';
import { Language, PixelAvatarId, RoundResult } from '../types/game';
import {
  AnswerVisualTheme,
  getAnswerVisualTheme,
  RAINBOW_PALETTE,
} from '../utils/answerTheme';
import { formatOrdersDelta, formatQuantumScale } from '../utils/quantumScale';
import { getScaleLandmarkBand } from './ScaleLandmarks';

interface ScaleDiveOverlayProps {
  language: Language;
  direction: 'down' | 'recoil_up';
  result: RoundResult;
  startExponent: number;
  endExponent: number;
  avatarId?: PixelAvatarId;
  onComplete: () => void;
}

const SPEED_LINES = [
  { left: '5%', width: 4, height: 68, delay: '0ms', fast: true },
  { left: '11%', width: 2, height: 96, delay: '120ms', fast: false },
  { left: '17%', width: 4, height: 52, delay: '60ms', fast: true },
  { left: '23%', width: 2, height: 84, delay: '210ms', fast: false },
  { left: '31%', width: 3, height: 60, delay: '90ms', fast: true },
  { left: '68%', width: 3, height: 64, delay: '40ms', fast: true },
  { left: '75%', width: 2, height: 88, delay: '170ms', fast: false },
  { left: '81%', width: 4, height: 56, delay: '80ms', fast: true },
  { left: '87%', width: 2, height: 92, delay: '150ms', fast: false },
  { left: '93%', width: 4, height: 66, delay: '30ms', fast: true },
];

const GLITCH_BARS = [
  { top: '14%', left: '0%', width: '44%', height: 6, color: '#EF4444' },
  { top: '26%', left: '52%', width: '48%', height: 4, color: '#FF3B7F' },
  { top: '39%', left: '8%', width: '36%', height: 8, color: '#DC2626' },
  { top: '53%', left: '40%', width: '60%', height: 4, color: '#EF4444' },
  { top: '67%', left: '0%', width: '54%', height: 6, color: '#FF3B7F' },
  { top: '81%', left: '30%', width: '52%', height: 8, color: '#DC2626' },
];

const DIVE_RULER_TICKS: Array<{ exp: number; label: string }> = [
  { exp: 0, label: '1 km' },
  { exp: 2, label: '10 m' },
  { exp: 4, label: '10 cm' },
  { exp: 6, label: '1 mm' },
  { exp: 8, label: '10 µm' },
  { exp: 9, label: '1 µm' },
  { exp: 11, label: '10 nm' },
  { exp: 13, label: '0.1 nm' },
];

function getVisorAccent(avatarId?: PixelAvatarId): string {
  switch (avatarId) {
    case 'scientist_04':
      return '#F59E0B';
    case 'scientist_05':
      return '#E879F9';
    case 'scientist_07':
      return '#34D399';
    case 'scientist_08':
      return '#F472B6';
    case 'quantum_entity_10':
      return '#FACC15';
    case 'chrono_walker_11':
      return '#22D3EE';
    case 'void_watcher_12':
      return '#C084FC';
    case 'quantum_cyborg_13':
      return '#EF4444';
    case 'dark_alchemist_14':
      return '#F472B6';
    case 'probability_king_15':
      return '#FACC15';
    case 'horizon_warden_16':
      return '#FDE047';
    case 'pure_singularity_17':
      return '#FFFFFF';
    case 'cosmic_architect_18':
      return '#38BDF8';
    default:
      return '#22D3EE';
  }
}

/**
 * 16-bit Pixel Art Quantum Rocket Diver Sprite (100% crispEdges <rect> block grid, zero curves).
 * Thruster flame, suit, nozzles, and shockwave adapt to the answer's score tier color
 * (Gray -> Green -> Blue -> Purple -> Gold -> Rainbow).
 */
const PixelDiverSprite: React.FC<{
  direction: 'down' | 'recoil_up';
  visorColor: string;
  theme: AnswerVisualTheme;
  rainbowTick: number;
}> = ({ direction, visorColor, theme, rainbowTick }) => {
  const isRecoil = direction === 'recoil_up';
  const isRainbow = !isRecoil && theme.isRainbow;

  const rb = (offset: number) =>
    RAINBOW_PALETTE[(rainbowTick + offset) % RAINBOW_PALETTE.length];

  const suitPrimary = isRecoil ? '#991B1B' : isRainbow ? rb(0) : theme.suitPrimary;
  const suitDark = isRecoil ? '#450A0A' : theme.suitDark;
  const suitHighlight = isRecoil ? '#FCA5A5' : isRainbow ? rb(2) : theme.suitHighlight;
  const visor = isRecoil ? '#FF3B7F' : isRainbow ? rb(4) : visorColor;
  const nozzle = isRecoil ? '#EF4444' : isRainbow ? rb(3) : theme.nozzleColor;

  const trailOuter = isRecoil ? '#EF4444' : isRainbow ? rb(0) : theme.trailOuter;
  const trailMid = isRecoil ? '#F87171' : isRainbow ? rb(2) : theme.trailMid;
  const trailCore = isRecoil ? '#FEE2E2' : isRainbow ? rb(4) : theme.trailCore;
  const sparkA = isRainbow ? rb(1) : theme.light;
  const sparkB = isRainbow ? rb(5) : theme.primary;
  const noseGlow = isRainbow ? rb(3) : theme.primary;

  return (
    <div className="relative flex flex-col items-center">
      {/* Ambient aura behind the rocket diver */}
      {!isRecoil && (
        <div
          aria-hidden="true"
          className="absolute inset-x-[-28px] inset-y-[-16px] -z-10 blur-2xl opacity-75"
          style={{
            background: isRainbow
              ? `radial-gradient(circle, ${rb(2)}66 0%, ${rb(4)}44 45%, transparent 75%)`
              : `radial-gradient(circle, ${theme.glowRgba} 0%, transparent 72%)`,
          }}
        />
      )}

      {/* Pixelated Rocket Thruster Flame rising behind diver during downward plunge */}
      {!isRecoil && (
        <svg
          viewBox="0 0 24 28"
          shapeRendering="crispEdges"
          style={{ imageRendering: 'pixelated' }}
          className="w-24 h-28 sm:w-28 sm:h-32 -mb-3 animate-pixel-thruster"
          aria-hidden="true"
        >
          {/* Scattered detached thruster pixel blocks at top */}
          <rect x="8" y="0" width="2" height="2" fill={sparkA} fillOpacity="0.7" />
          <rect x="14" y="1" width="2" height="2" fill={sparkB} fillOpacity="0.8" />
          <rect x="11" y="3" width="2" height="3" fill={trailOuter} fillOpacity="0.85" />
          <rect x="6" y="5" width="2" height="2" fill={trailMid} fillOpacity="0.65" />
          <rect x="16" y="6" width="2" height="2" fill={sparkA} fillOpacity="0.7" />
          {/* Upper twin pixel jet plumes */}
          <rect x="8" y="7" width="3" height="5" fill={trailOuter} />
          <rect x="13" y="7" width="3" height="5" fill={isRainbow ? rb(1) : trailOuter} />
          <rect x="10" y="9" width="4" height="4" fill={trailMid} />
          {/* Mid plasma thruster blocks */}
          <rect x="7" y="12" width="10" height="6" fill={trailOuter} />
          <rect x="8" y="13" width="8" height="6" fill={isRainbow ? rb(3) : trailMid} />
          <rect x="9" y="16" width="6" height="6" fill={trailCore} />
          {/* Hot core jet right above boots/pack */}
          <rect x="7" y="18" width="10" height="7" fill={trailMid} />
          <rect x="9" y="19" width="6" height="8" fill={isRainbow ? rb(5) : trailCore} />
          <rect x="10" y="21" width="4" height="7" fill="#FFFFFF" />
          {/* Side thruster sparks */}
          <rect x="4" y="15" width="2" height="2" fill={trailCore} />
          <rect x="18" y="14" width="2" height="2" fill={sparkB} />
          <rect x="5" y="21" width="2" height="2" fill="#FFFFFF" />
          <rect x="17" y="22" width="2" height="2" fill="#FFFFFF" />
        </svg>
      )}

      {/* Main 16-bit Pixel Art Researcher Rocket Diver (24x28 crisp block grid) */}
      <svg
        viewBox="0 0 24 28"
        shapeRendering="crispEdges"
        style={{ imageRendering: 'pixelated' }}
        className={`w-24 h-28 sm:w-28 sm:h-32 ${
          isRecoil ? 'animate-pixel-glitch-shake' : 'animate-pixel-diver-plunge'
        }`}
        aria-hidden="true"
      >
        {isRecoil ? (
          <>
            {/* Recoiling upright jolted pose with red glitch sparks */}
            <rect x="2" y="4" width="3" height="2" fill="#EF4444" />
            <rect x="19" y="3" width="3" height="2" fill="#FF3B7F" />
            <rect x="1" y="14" width="2" height="2" fill="#FCA5A5" />
            <rect x="21" y="16" width="2" height="2" fill="#EF4444" />
            {/* Helmet */}
            <rect x="8" y="3" width="8" height="7" fill="#E2E8F0" />
            <rect x="9" y="2" width="6" height="1" fill="#FFFFFF" />
            <rect x="9" y="5" width="6" height="3" fill="#0F172A" />
            <rect x="10" y="6" width="4" height="2" fill={visor} />
            {/* Raised arms (shock recoil) */}
            <rect x="4" y="6" width="3" height="6" fill={suitPrimary} />
            <rect x="17" y="6" width="3" height="6" fill={suitPrimary} />
            <rect x="4" y="5" width="3" height="2" fill={suitHighlight} />
            <rect x="17" y="5" width="3" height="2" fill={suitHighlight} />
            {/* Torso */}
            <rect x="7" y="10" width="10" height="9" fill={suitDark} />
            <rect x="8" y="11" width="8" height="7" fill={suitPrimary} />
            <rect x="10" y="12" width="4" height="3" fill="#FFFFFF" />
            <rect x="11" y="13" width="2" height="1" fill="#EF4444" />
            {/* Legs kicked outward */}
            <rect x="7" y="19" width="3" height="6" fill={suitDark} />
            <rect x="14" y="19" width="3" height="6" fill={suitDark} />
            <rect x="6" y="24" width="4" height="3" fill={suitPrimary} />
            <rect x="14" y="24" width="4" height="3" fill={suitPrimary} />
          </>
        ) : (
          <>
            {/* Aerodynamic Head-Down Rocket Scale-Dive Pose! */}
            {/* Thruster Boots at top */}
            <rect x="7" y="1" width="4" height="3" fill="#E2E8F0" />
            <rect x="13" y="1" width="4" height="3" fill="#E2E8F0" />
            <rect x="8" y="0" width="2" height="1" fill={trailCore} />
            <rect x="14" y="0" width="2" height="1" fill={trailCore} />
            {/* Legs streamlined */}
            <rect x="8" y="4" width="3" height="6" fill={suitDark} />
            <rect x="13" y="4" width="3" height="6" fill={suitDark} />
            <rect x="9" y="5" width="1" height="4" fill={suitPrimary} />
            <rect x="14" y="5" width="1" height="4" fill={suitPrimary} />
            {/* Quantum Rocket Jetpack + Torso */}
            <rect x="6" y="9" width="12" height="9" fill={suitDark} />
            <rect x="8" y="10" width="8" height="8" fill={suitPrimary} />
            <rect x="10" y="11" width="4" height="4" fill={suitHighlight} />
            <rect x="11" y="12" width="2" height="2" fill={isRainbow ? rb(6) : theme.light} />
            {/* Jetpack nozzle shoulders */}
            <rect x="5" y="10" width="2" height="5" fill={nozzle} />
            <rect x="17" y="10" width="2" height="5" fill={isRainbow ? rb(4) : nozzle} />
            {/* Streamlined diving arms swept alongside torso */}
            <rect x="4" y="12" width="2" height="7" fill="#E2E8F0" />
            <rect x="18" y="12" width="2" height="7" fill="#E2E8F0" />
            <rect x="5" y="18" width="2" height="3" fill={suitPrimary} />
            <rect x="17" y="18" width="2" height="3" fill={isRainbow ? rb(1) : suitPrimary} />
            {/* Helmet pointing downward into the quantum abyss */}
            <rect x="8" y="18" width="8" height="7" fill="#E2E8F0" />
            <rect x="9" y="25" width="6" height="2" fill="#FFFFFF" />
            {/* Glowing AR dive visor */}
            <rect x="9" y="21" width="6" height="3" fill="#0F172A" />
            <rect x="10" y="22" width="4" height="2" fill={visor} />
            <rect x="10" y="22" width="1" height="1" fill="#FFFFFF" />
            {/* Leading shockwave nose pixels below helmet */}
            <rect x="10" y="27" width="4" height="1" fill={noseGlow} />
          </>
        )}
      </svg>
    </div>
  );
};

export const ScaleDiveOverlay: React.FC<ScaleDiveOverlayProps> = ({
  language,
  direction,
  result,
  startExponent,
  endExponent,
  avatarId,
  onComplete,
}) => {
  const [displayExp, setDisplayExp] = useState(startExponent);
  const [rainbowTick, setRainbowTick] = useState(0);
  const didCompleteRef = useRef(false);
  const th = language === 'th';
  const zh = language === 'zh';
  const isRecoil = direction === 'recoil_up';
  const theme = getAnswerVisualTheme(result.tier, isRecoil);
  const meta = TIER_META[result.tier];
  const durationMs = isRecoil ? 820 : 1120;

  useEffect(() => {
    if (!theme.isRainbow || isRecoil) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;
    const id = window.setInterval(() => {
      setRainbowTick((prev) => (prev + 1) % RAINBOW_PALETTE.length);
    }, 75);
    return () => window.clearInterval(id);
  }, [theme.isRainbow, isRecoil]);

  useEffect(() => {
    didCompleteRef.current = false;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setDisplayExp(endExponent);
      const timer = window.setTimeout(() => {
        if (!didCompleteRef.current) {
          didCompleteRef.current = true;
          onComplete();
        }
      }, 240);
      return () => window.clearTimeout(timer);
    }

    let rafId = 0;
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / durationMs);
      // Fast punchy ease-out cubic for vertical plunge / crisp step-out for recoil
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplayExp(startExponent + (endExponent - startExponent) * eased);

      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else if (!didCompleteRef.current) {
        didCompleteRef.current = true;
        onComplete();
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [startExponent, endExponent, durationMs, onComplete]);

  const gaugeMax = Math.max(14, Math.ceil((Math.max(startExponent, endExponent) + 1) / 2) * 2);
  const currentPct = Math.min(100, Math.max(0, (displayExp / gaugeMax) * 100));
  const startPct = Math.min(100, Math.max(0, (startExponent / gaugeMax) * 100));

  const liveFormatted = formatQuantumScale(displayExp);
  const startBand = getScaleLandmarkBand(startExponent);
  const endBand = getScaleLandmarkBand(endExponent);
  const enteredNewLandmark = !isRecoil && endBand.id !== startBand.id;

  const activeRainbowColor = RAINBOW_PALETTE[rainbowTick % RAINBOW_PALETTE.length];
  const accentHex = isRecoil
    ? '#EF4444'
    : theme.isRainbow
    ? activeRainbowColor
    : theme.primary;

  return (
    <div
      className="fixed inset-0 z-20 pointer-events-none select-none overflow-hidden flex items-center justify-center"
      aria-live="polite"
    >
      {/* Ambient Velocity Scrim / Score-Tier Ambience Glow / Red Glitch Tint */}
      <div
        className={`absolute inset-0 ${
          isRecoil ? 'bg-red-950/35 animate-pixel-glitch-flash' : ''
        }`}
        style={
          isRecoil
            ? undefined
            : theme.isRainbow
            ? {
                background: `radial-gradient(circle at 50% 45%, ${
                  RAINBOW_PALETTE[rainbowTick % RAINBOW_PALETTE.length]
                }30 0%, ${
                  RAINBOW_PALETTE[(rainbowTick + 2) % RAINBOW_PALETTE.length]
                }22 35%, ${
                  RAINBOW_PALETTE[(rainbowTick + 5) % RAINBOW_PALETTE.length]
                }1A 65%, rgba(5, 8, 20, 0.55) 100%)`,
              }
            : {
                background: `radial-gradient(circle at 50% 45%, ${theme.scrimBg} 0%, rgba(5, 8, 20, 0.45) 70%, rgba(5, 8, 20, 0.6) 100%)`,
              }
        }
      />

      {/* Red Horizontal Pixel Glitch Bars (Quantum Foam Recoil Only) */}
      {isRecoil &&
        GLITCH_BARS.map((bar, idx) => (
          <div
            key={idx}
            className="absolute animate-pixel-glitch-shake opacity-45"
            style={{
              top: bar.top,
              left: bar.left,
              width: bar.width,
              height: `${bar.height}px`,
              backgroundColor: bar.color,
            }}
          />
        ))}

      {/* Vertical Pixel Speed Lines (rushing UP on downward dive, DOWN on upward recoil) */}
      {SPEED_LINES.map((line, idx) => {
        const lineColor = theme.isRainbow
          ? RAINBOW_PALETTE[(idx + rainbowTick) % RAINBOW_PALETTE.length]
          : theme.speedLineColors[idx % theme.speedLineColors.length];
        return (
          <div
            key={idx}
            className={`absolute top-0 ${
              isRecoil
                ? 'animate-speedline-down'
                : line.fast
                ? 'animate-speedline-up-fast'
                : 'animate-speedline-up'
            }`}
            style={{
              left: line.left,
              width: `${line.width}px`,
              height: `${line.height}px`,
              backgroundColor: lineColor,
              opacity: isRecoil ? 0.65 : 0.78,
              animationDelay: line.delay,
            }}
          />
        );
      })}

      {/* Center Stage: Pixel Art Rocket Diver + Live Depth Telemetry */}
      <div className="relative z-10 flex flex-col items-center gap-4 px-4 text-center">
        {/* Top Dive / Recoil Pixel Banner */}
        <div
          className={`px-4 py-1.5 border-2 bg-[#050B18]/92 font-pixel text-xs sm:text-sm tracking-widest ${
            isRecoil
              ? 'border-[#EF4444] text-rose-300'
              : theme.isRainbow
              ? 'pixel-rainbow-glow text-white'
              : ''
          }`}
          style={
            isRecoil || theme.isRainbow
              ? undefined
              : {
                  borderColor: theme.primary,
                  color: theme.light,
                  boxShadow: `0 0 20px ${theme.glowRgba}, 4px 4px 0 rgba(2, 6, 23, 0.9)`,
                }
          }
        >
          {isRecoil
            ? th
              ? '▲ สัญญาณขัดข้อง · ดีดกลับขึ้น 1 ขั้น ▲'
              : zh
              ? '▲ 量子信号紊乱 · 回弹退回 1 阶 ▲'
              : '▲ QUANTUM RECOIL · -1 STEP UP ▲'
            : th
            ? `▼ พุ่งดิ่งย่อส่วน · ${meta.labelTh} ▼`
            : zh
            ? `▼ 尺度潜跃 · ${meta.labelZh} ▼`
            : `▼ SCALE DIVE · ${meta.labelEn.toUpperCase()} ▼`}
        </div>

        {/* Center Pixel Rocket Diver with Score-Colored Thruster Trail (or Glitch Recoil) */}
        <PixelDiverSprite
          direction={direction}
          visorColor={getVisorAccent(avatarId)}
          theme={theme}
          rainbowTick={rainbowTick}
        />

        {/* Rapidly Updating Metric Depth Counter */}
        <div
          className={`bg-[#050B18]/90 border-2 px-5 py-3 space-y-1 min-w-[240px] sm:min-w-[300px] ${
            theme.isRainbow && !isRecoil ? 'pixel-rainbow-glow' : ''
          }`}
          style={
            theme.isRainbow && !isRecoil
              ? undefined
              : {
                  borderColor: isRecoil ? '#EF4444' : `${theme.primary}99`,
                  boxShadow: `0 0 18px ${theme.glowRgba}`,
                }
          }
        >
          <div className="font-mono-num text-2xl sm:text-3xl font-bold text-white tracking-tight">
            {liveFormatted.shortText}
          </div>
          <div
            className={`font-pixel text-[11px] font-bold tracking-wide ${
              theme.isRainbow && !isRecoil ? 'animate-rainbow-text' : ''
            }`}
            style={theme.isRainbow && !isRecoil ? undefined : { color: accentHex }}
          >
            {isRecoil
              ? th
                ? 'ความลึกถอยกลับ 1 ขั้น (Quantum Foam)'
                : zh
                ? '观测深度回退 1 阶 (量子泡沫)'
                : 'DEPTH KNOCKED BACK 1 STEP'
              : formatOrdersDelta(result.ordersShrunk, language)}
          </div>
          {enteredNewLandmark && (
            <div
              className="font-pixel text-[10px] pt-1 border-t border-slate-800"
              style={{ color: theme.light }}
            >
              {th ? endBand.labelTh : zh ? endBand.labelZh : endBand.labelEn}
            </div>
          )}
        </div>
      </div>

      {/* Right-Edge Animated Vertical Pixel Scale Gauge */}
      <div className="fixed right-3 sm:right-6 top-1/2 -translate-y-1/2 z-20 flex items-center gap-2 sm:gap-3">
        <div className="hidden sm:flex flex-col justify-between h-64 sm:h-72 text-[9px] font-pixel text-right">
          {DIVE_RULER_TICKS.map((tick) => {
            const passed = displayExp >= tick.exp;
            return (
              <span
                key={tick.exp}
                style={
                  passed
                    ? { color: isRecoil ? '#FDA4AF' : theme.light }
                    : undefined
                }
                className={passed ? '' : 'text-slate-500'}
              >
                {tick.label}
              </span>
            );
          })}
        </div>

        <div
          className={`relative w-5 sm:w-6 h-64 sm:h-72 bg-[#050B18]/95 border-2 overflow-hidden ${
            theme.isRainbow && !isRecoil ? 'pixel-rainbow-glow' : ''
          }`}
          style={
            theme.isRainbow && !isRecoil
              ? undefined
              : { borderColor: isRecoil ? '#EF4444' : theme.primary }
          }
        >
          {/* Stepped pixel tick notches */}
          {DIVE_RULER_TICKS.filter((t) => t.exp <= gaugeMax).map((tick) => (
            <div
              key={tick.exp}
              className="absolute left-0 right-0 h-0.5 bg-slate-700/80"
              style={{ top: `${(tick.exp / gaugeMax) * 100}%` }}
            />
          ))}

          {/* Base Depth Fill */}
          <div
            className="absolute top-0 left-0 right-0"
            style={{
              height: `${Math.min(startPct, currentPct)}%`,
              backgroundColor: isRecoil
                ? 'rgba(244, 63, 94, 0.35)'
                : `rgba(${theme.rgb[0]}, ${theme.rgb[1]}, ${theme.rgb[2]}, 0.32)`,
            }}
          />

          {/* Active Delta Segment (Score-colored plunge OR crimson recoil) */}
          <div
            className="absolute left-0 right-0"
            style={{
              top: `${Math.min(startPct, currentPct)}%`,
              height: `${Math.abs(currentPct - startPct)}%`,
              background:
                theme.isRainbow && !isRecoil
                  ? 'linear-gradient(to bottom, #EF4444, #F97316, #FACC15, #22C55E, #38BDF8, #A855F7, #EC4899)'
                  : accentHex,
            }}
          />

          {/* Active Crisp Pixel Needle Cursor */}
          <div
            className="absolute left-0 right-0 -translate-y-1/2 h-2.5 bg-white border-y-2 border-[#050814]"
            style={{ top: `${Math.max(2, Math.min(98, currentPct))}%` }}
          />
        </div>
      </div>
    </div>
  );
};

/**
 * Brief red Pixel Glitch Shake flash overlay for unrecognized guesses in Quantum Foam mode.
 */
export const FoamGlitchPulseOverlay: React.FC<{ pulseKey: number }> = ({ pulseKey }) => {
  if (pulseKey <= 0) return null;
  return (
    <div
      key={pulseKey}
      aria-hidden="true"
      className="fixed inset-0 z-20 pointer-events-none select-none overflow-hidden animate-pixel-glitch-flash"
    >
      <div className="absolute inset-0 bg-red-600/20" />
      <div className="absolute top-[22%] left-0 w-1/2 h-1.5 bg-rose-500/70" />
      <div className="absolute top-[58%] right-0 w-3/5 h-1 bg-red-500/75" />
      <div className="absolute top-[78%] left-[15%] w-2/5 h-2 bg-pink-500/60" />
    </div>
  );
};
