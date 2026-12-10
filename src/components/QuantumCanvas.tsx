import React, { useEffect, useRef } from 'react';
import { DiveDirection } from '../types/game';
import { AnswerColorKey, getAnswerThemeByKey } from '../utils/answerTheme';
import { formatMetricTick } from '../utils/quantumScale';

interface QuantumCanvasProps {
  targetExponent: number;
  isShrinking?: boolean;
  isTitleMenu?: boolean;
  accentColor?: string;
  ambienceTheme?: AnswerColorKey;
  diveDirection?: DiveDirection;
  hideRuler?: boolean;
}

interface QuantumParticle {
  angle: number;
  distNorm: number;
  speed: number;
  blockSize: number;
  alpha: number;
  wavePhase: number;
  isWave: boolean;
  hue: number;
  xNorm: number;
  yNorm: number;
  vy: number;
}

const PIXEL = 4;

function snap(val: number, grid = PIXEL): number {
  return Math.round(val / grid) * grid;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpColor(
  c1: [number, number, number],
  c2: [number, number, number],
  t: number
): string {
  const r = Math.round(lerp(c1[0], c2[0], t));
  const g = Math.round(lerp(c1[1], c2[1], t));
  const b = Math.round(lerp(c1[2], c2[2], t));
  return `rgb(${r}, ${g}, ${b})`;
}

// Dark Quantum Void (#050814 -> #0B1124) evolving across 0..14+ shrink orders (1 km -> pm/sub-nm)
const SCALE_PALETTES: Array<{
  exp: number;
  inner: [number, number, number];
  outer: [number, number, number];
}> = [
  { exp: 0, inner: [11, 17, 36], outer: [5, 8, 20] },
  { exp: 3, inner: [14, 24, 52], outer: [5, 8, 22] },
  { exp: 6, inner: [24, 18, 60], outer: [7, 6, 22] },
  { exp: 9, inner: [40, 12, 48], outer: [9, 4, 18] },
  { exp: 12, inner: [20, 8, 34], outer: [4, 2, 12] },
  { exp: 14, inner: [6, 4, 16], outer: [1, 1, 6] },
];

function getQuantumColors(exp: number): {
  innerRgb: [number, number, number];
  outerRgb: [number, number, number];
} {
  for (let i = 0; i < SCALE_PALETTES.length - 1; i++) {
    const curr = SCALE_PALETTES[i];
    const next = SCALE_PALETTES[i + 1];
    if (exp >= curr.exp && exp <= next.exp) {
      const t = (exp - curr.exp) / (next.exp - curr.exp);
      return {
        innerRgb: [
          Math.round(lerp(curr.inner[0], next.inner[0], t)),
          Math.round(lerp(curr.inner[1], next.inner[1], t)),
          Math.round(lerp(curr.inner[2], next.inner[2], t)),
        ],
        outerRgb: [
          Math.round(lerp(curr.outer[0], next.outer[0], t)),
          Math.round(lerp(curr.outer[1], next.outer[1], t)),
          Math.round(lerp(curr.outer[2], next.outer[2], t)),
        ],
      };
    }
  }
  const last = SCALE_PALETTES[SCALE_PALETTES.length - 1];
  return {
    innerRgb: last.inner,
    outerRgb: last.outer,
  };
}

function drawPixelRing(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  pxSize: number,
  color: string
) {
  const steps = Math.max(20, Math.min(96, Math.round((radius * 2 * Math.PI) / (pxSize * 2.4))));
  ctx.fillStyle = color;
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const x = snap(cx + Math.cos(a) * radius, pxSize);
    const y = snap(cy + Math.sin(a) * radius, pxSize);
    ctx.fillRect(x, y, pxSize, pxSize);
  }
}

const RULER_MILESTONES: Array<{ orders: number; label: string }> = [
  { orders: 0, label: '1 km' },
  { orders: 3, label: '1 m' },
  { orders: 5, label: '1 cm' },
  { orders: 6, label: '1 mm' },
  { orders: 9, label: '1 µm' },
  { orders: 12, label: '1 nm' },
];

export const QuantumCanvas: React.FC<QuantumCanvasProps> = React.memo(
  ({
    targetExponent,
    isShrinking = false,
    isTitleMenu = false,
    accentColor = '#38BDF8',
    ambienceTheme = 'default',
    diveDirection = 'idle',
    hideRuler = false,
  }) => {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const targetExpRef = useRef<number>(targetExponent);
    const isShrinkingRef = useRef<boolean>(isShrinking);
    const isTitleRef = useRef<boolean>(isTitleMenu);
    const accentColorRef = useRef<string>(accentColor);
    const ambienceThemeRef = useRef<AnswerColorKey>(ambienceTheme);
    const diveDirectionRef = useRef<DiveDirection>(diveDirection);
    const hideRulerRef = useRef<boolean>(hideRuler);

    useEffect(() => {
      targetExpRef.current = targetExponent;
    }, [targetExponent]);

    useEffect(() => {
      isShrinkingRef.current = isShrinking;
    }, [isShrinking]);

    useEffect(() => {
      isTitleRef.current = isTitleMenu;
    }, [isTitleMenu]);

    useEffect(() => {
      accentColorRef.current = accentColor;
    }, [accentColor]);

    useEffect(() => {
      ambienceThemeRef.current = ambienceTheme;
    }, [ambienceTheme]);

    useEffect(() => {
      diveDirectionRef.current = diveDirection;
    }, [diveDirection]);

    useEffect(() => {
      hideRulerRef.current = hideRuler;
    }, [hideRuler]);

    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      let width = window.innerWidth;
      let height = window.innerHeight;
      let dpr = Math.min(window.devicePixelRatio || 1, 2);

      const resize = () => {
        width = window.innerWidth;
        height = window.innerHeight;
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.imageSmoothingEnabled = false;
      };
      resize();
      window.addEventListener('resize', resize);

      const particles: QuantumParticle[] = Array.from({ length: 85 }, (_, idx) => {
        const isWave = Math.random() < 0.45;
        return {
          angle: Math.random() * Math.PI * 2,
          distNorm: 0.04 + Math.random() * 1.15,
          speed: 0.05 + Math.random() * 0.14,
          blockSize: Math.random() < 0.35 ? 4 : 3,
          alpha: 0.26 + Math.random() * 0.54,
          wavePhase: Math.random() * Math.PI * 2,
          isWave,
          hue: (idx * 37) % 360,
          xNorm: Math.random(),
          yNorm: Math.random(),
          vy: 0.015 + Math.random() * 0.035,
        };
      });

      let currentExp = targetExpRef.current;
      let lastTime = performance.now();
      let rafId = 0;

      const render = (now: number) => {
        const rawDt = (now - lastTime) / 1000;
        lastTime = now;
        const dt = Math.min(rawDt, 0.05);

        const expDiff = targetExpRef.current - currentExp;
        const shrinkVelocity = Math.abs(expDiff) > 0.005 ? expDiff * 3.8 : 0;
        if (prefersReducedMotion) {
          currentExp = targetExpRef.current;
        } else {
          currentExp += expDiff * Math.min(1, dt * 3.0);
        }

        const inTitle = isTitleRef.current;
        const theme = getAnswerThemeByKey(inTitle ? 'default' : ambienceThemeRef.current);
        const isRainbow = !inTitle && theme.isRainbow;
        const isCustomAmbience = !inTitle && theme.key !== 'default';
        const rainbowHue = prefersReducedMotion ? 310 : (now * 0.09) % 360;
        const [tr, tg, tb] = theme.rgb;

        const cx = snap(width * 0.5, PIXEL);
        const cy = snap(isShrinkingRef.current ? height * 0.26 : height * 0.5, PIXEL);
        const maxRadius = Math.hypot(width, height) * 0.72;

        // 1. Dark Quantum Void Full-Screen Background with Answer-Score Ambience
        if (inTitle) {
          const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
          bgGrad.addColorStop(0, '#050814');
          bgGrad.addColorStop(0.46, '#0B1124');
          bgGrad.addColorStop(1, '#040711');
          ctx.fillStyle = bgGrad;
          ctx.fillRect(0, 0, width, height);
        } else {
          const bgGrad = ctx.createRadialGradient(cx, cy, 12, cx, cy, maxRadius * 1.1);
          if (isRainbow) {
            bgGrad.addColorStop(0, `hsl(${rainbowHue}, 62%, 15%)`);
            bgGrad.addColorStop(0.5, `hsl(${(rainbowHue + 90) % 360}, 55%, 9%)`);
            bgGrad.addColorStop(1, `hsl(${(rainbowHue + 180) % 360}, 55%, 4%)`);
          } else if (isCustomAmbience) {
            const { innerRgb, outerRgb } = getQuantumColors(currentExp);
            bgGrad.addColorStop(0, lerpColor(innerRgb, theme.voidInner, 0.85));
            bgGrad.addColorStop(1, lerpColor(outerRgb, theme.voidOuter, 0.85));
          } else {
            const { innerRgb, outerRgb } = getQuantumColors(currentExp);
            bgGrad.addColorStop(0, `rgb(${innerRgb[0]}, ${innerRgb[1]}, ${innerRgb[2]})`);
            bgGrad.addColorStop(1, `rgb(${outerRgb[0]}, ${outerRgb[1]}, ${outerRgb[2]})`);
          }
          ctx.fillStyle = bgGrad;
          ctx.fillRect(0, 0, width, height);
        }

        // 2. Subtle Quantum Blueprint / Coordinate Grid tinted by Ambience
        ctx.save();
        const gridStep = 48;
        ctx.fillStyle = isRainbow
          ? `hsla(${rainbowHue}, 85%, 65%, 0.06)`
          : isCustomAmbience
          ? `rgba(${tr}, ${tg}, ${tb}, 0.065)`
          : 'rgba(56, 189, 248, 0.045)';
        for (let x = 0; x < width; x += gridStep) {
          ctx.fillRect(x, 0, 1, height);
        }
        for (let y = 0; y < height; y += gridStep) {
          ctx.fillRect(0, y, width, 1);
        }
        ctx.fillStyle = isRainbow
          ? `hsla(${(rainbowHue + 45) % 360}, 90%, 68%, 0.18)`
          : isCustomAmbience
          ? `rgba(${tr}, ${tg}, ${tb}, 0.18)`
          : 'rgba(56, 189, 248, 0.14)';
        for (let x = 0; x < width; x += gridStep * 4) {
          for (let y = 0; y < height; y += gridStep * 4) {
            ctx.fillRect(x - 3, y, 7, 1);
            ctx.fillRect(x, y - 3, 1, 7);
          }
        }
        ctx.restore();

        if (inTitle) {
          // === TITLE SCENE: QUANTUM COLLIDER & SUBATOMIC HORIZON ===
          const horizonY = snap(Math.max(256, Math.min(height * 0.44, 410)), PIXEL);
          const emitterY = snap(Math.max(28, horizonY * 0.14), PIXEL);
          const t = prefersReducedMotion ? 0 : now * 0.0025;

          // A. Top-Center Pixel Particle Accelerator Ring & Beam Emitter
          ctx.save();
          ctx.fillStyle = '#1E293B';
          ctx.fillRect(cx - 56, emitterY - 8, 112, 8);
          ctx.fillRect(cx - 44, emitterY, 88, 6);
          ctx.fillStyle = '#38BDF8';
          ctx.fillRect(cx - 56, emitterY - 8, 112, 2);
          ctx.fillRect(cx - 36, emitterY + 6, 72, 2);

          drawPixelRing(ctx, cx, emitterY + 12, 28, 3, 'rgba(56, 189, 248, 0.45)');
          drawPixelRing(ctx, cx, emitterY + 12, 18, 3, 'rgba(244, 114, 182, 0.55)');

          const beamTop = emitterY + 12;
          const beamLen = Math.max(40, horizonY - beamTop);
          ctx.fillStyle = 'rgba(56, 189, 248, 0.08)';
          ctx.fillRect(cx - 12, beamTop, 24, beamLen);
          ctx.fillStyle = 'rgba(56, 189, 248, 0.35)';
          ctx.fillRect(cx - 4, beamTop, 8, beamLen);
          ctx.fillStyle = 'rgba(244, 114, 182, 0.72)';
          ctx.fillRect(cx - 2, beamTop, 4, beamLen);

          if (!prefersReducedMotion) {
            for (let p = 0; p < 5; p++) {
              const frac = (t * 0.45 + p * 0.2) % 1;
              const py = snap(beamTop + frac * beamLen, PIXEL);
              ctx.fillStyle = p % 2 === 0 ? '#FFFFFF' : '#F472B6';
              ctx.fillRect(cx - 4, py, 8, 4);
            }
          }
          ctx.fillStyle = 'rgba(56, 189, 248, 0.45)';
          ctx.fillRect(cx - 16, horizonY - 4, 32, 8);
          ctx.fillStyle = '#F472B6';
          ctx.fillRect(cx - 6, horizonY - 2, 12, 4);
          ctx.restore();

          // B. Quantum Horizon / Event Barrier with Animated Waveform Oscillation
          ctx.save();
          ctx.fillStyle = 'rgba(56, 189, 248, 0.08)';
          ctx.fillRect(0, horizonY - 6, width, 12);

          for (let x = 0; x < width; x += PIXEL) {
            const normX = x / Math.max(1, width);
            const wave1 = Math.sin(normX * 18 - t * 2.2) * 5;
            const wave2 = Math.cos(normX * 34 + t * 1.4) * 3;
            const wy = snap(horizonY + wave1 + wave2, PIXEL);

            ctx.fillStyle = 'rgba(56, 189, 248, 0.85)';
            ctx.fillRect(x, wy, PIXEL, 2);

            if ((x / PIXEL + Math.floor(t * 6)) % 14 === 0) {
              ctx.fillStyle = 'rgba(244, 114, 182, 0.85)';
              ctx.fillRect(x, wy - 2, PIXEL, 2);
            }
          }
          ctx.restore();

          // C. Glowing Pixel Electron Core hovering at 1 km start point
          const coreX = snap(width < 640 ? width * 0.16 : width * 0.23, PIXEL);
          const coreBob = prefersReducedMotion ? 0 : snap(Math.sin(t * 1.6) * 4, PIXEL);
          const coreY = snap(horizonY - 24 + coreBob, PIXEL);

          ctx.save();
          ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
          ctx.fillRect(coreX - 24, coreY - 24, 48, 48);

          for (let ring = 0; ring < 2; ring++) {
            const rx = 28;
            const ry = 10;
            const rot = (ring === 0 ? 0.55 : -0.55) + t * (ring === 0 ? 0.45 : -0.5);
            for (let dot = 0; dot < 14; dot++) {
              const a = (dot / 14) * Math.PI * 2;
              const lx = Math.cos(a) * rx;
              const ly = Math.sin(a) * ry;
              const wx = coreX + lx * Math.cos(rot) - ly * Math.sin(rot);
              const wy = coreY + lx * Math.sin(rot) + ly * Math.cos(rot);
              ctx.fillStyle =
                dot % 2 === 0 ? 'rgba(56, 189, 248, 0.7)' : 'rgba(244, 114, 182, 0.55)';
              ctx.fillRect(snap(wx, 3), snap(wy, 3), 3, 3);
            }

            const ea = t * (ring === 0 ? 2.8 : -2.3);
            const ex =
              coreX + (Math.cos(ea) * rx * Math.cos(rot) - Math.sin(ea) * ry * Math.sin(rot));
            const ey =
              coreY + (Math.cos(ea) * rx * Math.sin(rot) + Math.sin(ea) * ry * Math.cos(rot));
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(snap(ex, 3) - 2, snap(ey, 3) - 2, 5, 5);
          }

          ctx.fillStyle = '#38BDF8';
          ctx.fillRect(coreX - 8, coreY - 8, 16, 16);
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(coreX - 4, coreY - 4, 8, 8);
          ctx.fillStyle = '#F472B6';
          ctx.fillRect(coreX - 2, coreY - 2, 4, 4);
          ctx.restore();

          // D. Floating Pixel Photons / Quarks
          for (const p of particles) {
            if (!prefersReducedMotion) {
              p.yNorm -= p.vy * dt;
              p.wavePhase += dt * 1.8;
              if (p.yNorm < 0.02) {
                p.yNorm = 0.98;
                p.xNorm = Math.random();
              }
            }
            const px = snap(p.xNorm * width + Math.sin(p.wavePhase) * 6, p.blockSize);
            const py = snap(p.yNorm * height, p.blockSize);
            const titleHue = p.hue % 3 === 0 ? 194 : p.hue % 3 === 1 ? 332 : 46;
            ctx.fillStyle = p.isWave
              ? `hsla(${titleHue}, 95%, 72%, ${p.alpha * 0.75})`
              : `rgba(186, 230, 253, ${p.alpha * 0.55})`;
            ctx.fillRect(px, py, p.blockSize, p.blockSize);
          }
        } else {
          // === ACTIVE PLAY & SHRINKING: CONCENTRIC QUANTUM PORTAL TUNNEL ===
          const minRing = Math.max(0, Math.floor(currentExp) - 2);
          const maxRing = Math.ceil(currentExp) + 6;
          ctx.save();
          ctx.font = '700 10px "Silkscreen", "JetBrains Mono", monospace';
          ctx.textAlign = 'left';

          for (let e = minRing; e <= maxRing; e++) {
            const rel = e - currentExp;
            const ringRadius = 170 * Math.pow(1.56, -rel);
            if (ringRadius < 20 || ringRadius > maxRadius * 1.12) continue;

            const isMajor = e % 3 === 0 || e === 13 || e === 14;
            const fadeIn = Math.min(1, (ringRadius - 20) / 55);
            const fadeOut = Math.max(0, 1 - ringRadius / (maxRadius * 1.08));
            const alpha = fadeIn * fadeOut * (isMajor ? 0.58 : 0.28);

            const ringColor = isRainbow
              ? `hsla(${(rainbowHue + e * 44) % 360}, 92%, 65%, ${Math.min(0.85, alpha * 1.35)})`
              : isCustomAmbience
              ? `rgba(${tr}, ${tg}, ${tb}, ${isMajor ? Math.min(0.82, alpha * 1.25) : alpha * 0.8})`
              : e >= 13
              ? `rgba(250, 204, 21, ${Math.min(0.85, alpha * 1.6)})`
              : isMajor
              ? `rgba(56, 189, 248, ${alpha})`
              : `rgba(244, 114, 182, ${alpha * 0.85})`;

            drawPixelRing(ctx, cx, cy, ringRadius, isMajor ? 3 : 2, ringColor);

            if (isMajor && ringRadius > 65 && ringRadius < maxRadius * 0.85 && width > 540) {
              const labelAngle = -0.32;
              const lx = snap(cx + Math.cos(labelAngle) * (ringRadius + 8), 2);
              const ly = snap(cy + Math.sin(labelAngle) * (ringRadius + 8), 2);
              const labelText = formatMetricTick(e);
              ctx.fillStyle = isRainbow
                ? `hsla(${(rainbowHue + e * 44) % 360}, 95%, 74%, ${Math.min(0.95, alpha * 1.8)})`
                : isCustomAmbience
                ? `rgba(${tr}, ${tg}, ${tb}, ${Math.min(0.9, alpha * 1.8)})`
                : e >= 13
                ? `rgba(253, 224, 71, ${Math.min(0.95, alpha * 2)})`
                : `rgba(125, 211, 252, ${Math.min(0.85, alpha * 1.9)})`;
              ctx.fillText(labelText, lx, ly);
            }
          }
          ctx.restore();

          // Square Pixel Quantum Particles & High-Speed Warp Streaks
          const warpBoost = Math.min(1.9, Math.max(0, shrinkVelocity * 0.45));
          const streakSteps = prefersReducedMotion ? 0 : Math.min(11, Math.floor(warpBoost * 6));

          for (const p of particles) {
            if (!prefersReducedMotion) {
              p.distNorm += (p.speed + warpBoost) * dt;
              p.wavePhase += dt * 2.5;
              if (p.distNorm > 1.25) {
                p.distNorm = 0.03 + Math.random() * 0.06;
                p.angle = Math.random() * Math.PI * 2;
              }
            }

            const distPx = p.distNorm * maxRadius;
            const waveOffset = prefersReducedMotion ? 0 : Math.sin(p.wavePhase) * 6 * p.distNorm;
            const perpAngle = p.angle + Math.PI / 2;
            const rawX = cx + Math.cos(p.angle) * distPx + Math.cos(perpAngle) * waveOffset;
            const rawY = cy + Math.sin(p.angle) * distPx + Math.sin(perpAngle) * waveOffset;
            const px = snap(rawX, p.blockSize);
            const py = snap(rawY, p.blockSize);
            const proximityAlpha = Math.min(1, p.distNorm * 3.5) * p.alpha;

            let baseColor: string;
            if (isRainbow) {
              baseColor = `hsla(${(p.hue + rainbowHue) % 360}, 95%, 68%, ${proximityAlpha})`;
            } else if (isCustomAmbience) {
              baseColor = p.isWave
                ? `rgba(${tr}, ${tg}, ${tb}, ${proximityAlpha})`
                : `rgba(${Math.min(255, tr + 55)}, ${Math.min(255, tg + 55)}, ${Math.min(255, tb + 55)}, ${proximityAlpha * 0.8})`;
            } else {
              const defHue = p.hue % 3 === 0 ? 194 : p.hue % 3 === 1 ? 332 : 46;
              baseColor = p.isWave
                ? `hsla(${defHue}, 95%, 72%, ${proximityAlpha})`
                : `rgba(186, 230, 253, ${proximityAlpha * 0.8})`;
            }

            if (streakSteps > 1) {
              ctx.fillStyle = baseColor;
              for (let s = 0; s < streakSteps; s++) {
                const sx = snap(rawX - Math.cos(p.angle) * s * 6 * p.distNorm, p.blockSize);
                const sy = snap(rawY - Math.sin(p.angle) * s * 6 * p.distNorm, p.blockSize);
                ctx.fillRect(sx, sy, p.blockSize, p.blockSize);
              }
            } else {
              ctx.fillStyle = baseColor;
              ctx.fillRect(px, py, p.blockSize, p.blockSize);
            }
          }

          // Pixel-Art Quantum Nano-Probe plunging through Portal Rings during SHRINKING (hidden during full-screen DIVING)
          if (isShrinkingRef.current && diveDirectionRef.current === 'idle') {
            const coreColor = isRainbow
              ? `hsl(${rainbowHue}, 95%, 64%)`
              : isCustomAmbience
              ? theme.primary
              : accentColorRef.current;
            const trailRgba = isRainbow
              ? `hsla(${(rainbowHue + 60) % 360}, 95%, 64%, 0.55)`
              : `rgba(${tr}, ${tg}, ${tb}, 0.55)`;
            const t = prefersReducedMotion ? 0 : now * 0.003;
            const pUnit = 4;

            ctx.save();
            ctx.fillStyle = trailRgba;
            for (let trIdx = 1; trIdx <= 5; trIdx++) {
              const w = Math.max(4, 16 - trIdx * 2);
              const jitter = prefersReducedMotion ? 0 : snap(Math.sin(t * 8 + trIdx) * 4, pUnit);
              if (isRainbow) {
                ctx.fillStyle = `hsla(${(rainbowHue + trIdx * 45) % 360}, 95%, 64%, 0.65)`;
              }
              ctx.fillRect(cx - w / 2 + jitter, cy - 14 - trIdx * 8, w, 4);
            }

            for (let ring = 0; ring < 2; ring++) {
              const rx = ring === 0 ? 54 : 38;
              const ry = ring === 0 ? 20 : 54;
              const rot = (ring === 0 ? 0.55 : -0.55) + t * (ring === 0 ? 0.7 : -0.8);

              for (let dot = 0; dot < 18; dot++) {
                const a = (dot / 18) * Math.PI * 2;
                const lx = Math.cos(a) * rx;
                const ly = Math.sin(a) * ry;
                const wx = cx + lx * Math.cos(rot) - ly * Math.sin(rot);
                const wy = cy + lx * Math.sin(rot) + ly * Math.cos(rot);
                ctx.fillStyle = isRainbow
                  ? `hsl(${(rainbowHue + dot * 20) % 360}, 95%, 68%)`
                  : dot % 3 === 0
                  ? coreColor
                  : `rgba(${tr}, ${tg}, ${tb}, 0.45)`;
                ctx.fillRect(snap(wx, pUnit), snap(wy, pUnit), pUnit, pUnit);
              }

              const ea = t * (ring === 0 ? 3.4 : -2.8);
              const elx = Math.cos(ea) * rx;
              const ely = Math.sin(ea) * ry;
              const ewx = cx + elx * Math.cos(rot) - ely * Math.sin(rot);
              const ewy = cy + elx * Math.sin(rot) + ely * Math.cos(rot);
              ctx.fillStyle = '#FFFFFF';
              ctx.fillRect(snap(ewx, pUnit) - 2, snap(ewy, pUnit) - 2, 8, 8);
            }

            ctx.fillStyle = coreColor;
            ctx.fillRect(cx - 12, cy - 12, 24, 24);
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(cx - 6, cy - 6, 12, 12);
            ctx.fillStyle = isRainbow
              ? `hsl(${(rainbowHue + 180) % 360}, 95%, 65%)`
              : theme.light;
            ctx.fillRect(cx - 2, cy - 2, 4, 4);
            ctx.restore();
          }
        }

        // 6. Right-Edge Friendly Metric Scale Ruler: 1 km -> 1 m -> 1 cm -> 1 mm -> 1 µm -> 1 nm (Enhanced & Prominent)
        if (width > 560 && !hideRulerRef.current) {
          const rulerX = width - 72;
          const rulerTop = inTitle ? Math.round(height * 0.44) : Math.round(height * 0.14);
          const rulerBottom = Math.round(height * 0.90);
          const rulerH = rulerBottom - rulerTop;

          ctx.save();
          // Thicker vertical axis line with glow
          ctx.shadowColor = 'rgba(56, 189, 248, 0.55)';
          ctx.shadowBlur = 10;
          ctx.fillStyle = 'rgba(56, 189, 248, 0.38)';
          ctx.fillRect(rulerX, rulerTop, 4, rulerH);

          ctx.font = '700 13px "Silkscreen", "JetBrains Mono", monospace';
          ctx.textAlign = 'right';

          const maxRulerExp = inTitle ? 14 : Math.max(14, Math.ceil((currentExp + 1) / 2) * 2);

          // Minor tick marks along ruler (larger & clearer)
          ctx.shadowBlur = 0;
          for (let ord = 0; ord <= maxRulerExp; ord++) {
            const ty = snap(rulerTop + (rulerH * ord) / maxRulerExp, 2);
            ctx.fillStyle = 'rgba(148, 163, 184, 0.45)';
            ctx.fillRect(rulerX - 10, ty, 10, 2);
          }

          // Major named metric milestones (1 km -> 1 m -> 1 cm -> 1 mm -> 1 µm -> 1 nm)
          let lastLabelY = -999;
          const milestones =
            maxRulerExp > 14
              ? [...RULER_MILESTONES, { orders: maxRulerExp, label: formatMetricTick(maxRulerExp) }]
              : RULER_MILESTONES;

          for (const m of milestones) {
            if (m.orders > maxRulerExp) continue;
            const ty = snap(rulerTop + (rulerH * m.orders) / maxRulerExp, 2);
            
            // Major tick mark
            ctx.fillStyle = isRainbow
              ? `hsla(${(rainbowHue + m.orders * 25) % 360}, 95%, 70%, 0.85)`
              : isCustomAmbience
              ? `rgba(${tr}, ${tg}, ${tb}, 0.8)`
              : 'rgba(56, 189, 248, 0.85)';
            ctx.fillRect(rulerX - 20, ty - 1, 20, 3);

            if (ty - lastLabelY >= 22) {
              // High contrast text with strong shadow / glow for dark background visibility
              ctx.shadowColor = 'rgba(0, 0, 0, 0.95)';
              ctx.shadowBlur = 8;
              ctx.shadowOffsetX = 2;
              ctx.shadowOffsetY = 2;

              ctx.fillStyle =
                m.orders >= 12 ? '#FDE047' : m.orders >= 9 ? '#C084FC' : '#E0F2FE';
              ctx.fillText(m.label, rulerX - 26, ty + 5);
              lastLabelY = ty;
            }
          }

          // Highly prominent active scale marker on ruler (glowing highlight badge/pill with arrow)
          const activePct = inTitle ? 0 : Math.min(1, Math.max(0, currentExp / maxRulerExp));
          const activeY = snap(rulerTop + rulerH * activePct, 2);
          
          const activeColor = inTitle
            ? '#38BDF8'
            : isRainbow
            ? `hsl(${rainbowHue}, 95%, 68%)`
            : isCustomAmbience
            ? theme.primary
            : accentColorRef.current;

          // Outer glowing backdrop box for active marker
          ctx.shadowColor = activeColor;
          ctx.shadowBlur = 16;
          ctx.fillStyle = activeColor;
          ctx.fillRect(rulerX - 24, activeY - 6, 32, 12);

          // Inner bright core pill
          ctx.shadowBlur = 4;
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(rulerX - 20, activeY - 3, 24, 6);

          // Pointer arrow tip pointing to exact ruler level
          ctx.fillStyle = '#0F172A';
          ctx.fillRect(rulerX - 16, activeY - 1, 16, 2);

          ctx.restore();
        }

        rafId = requestAnimationFrame(render);
      };

      rafId = requestAnimationFrame(render);
      return () => {
        cancelAnimationFrame(rafId);
        window.removeEventListener('resize', resize);
      };
    }, []);

    return (
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none z-0"
      />
    );
  }
);
