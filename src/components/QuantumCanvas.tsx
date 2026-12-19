import React, { useEffect, useRef } from 'react';
import { DiveDirection, ThemeSkinId } from '../types/game';
import { AnswerColorKey, getAnswerThemeByKey } from '../utils/answerTheme';
import { formatMetricTick } from '../utils/quantumScale';
import { DEFAULT_THEME_SKIN, getThemeSkinMeta, ThemeSkinMeta } from '../utils/themeSkins';

interface QuantumCanvasProps {
  targetExponent: number;
  isShrinking?: boolean;
  isTitleMenu?: boolean;
  accentColor?: string;
  ambienceTheme?: AnswerColorKey;
  diveDirection?: DiveDirection;
  themeSkin?: ThemeSkinId;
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

function getQuantumColors(
  exp: number,
  scalePalettes: ThemeSkinMeta['canvas']['scalePalettes']
): {
  innerRgb: [number, number, number];
  outerRgb: [number, number, number];
} {
  for (let i = 0; i < scalePalettes.length - 1; i++) {
    const curr = scalePalettes[i];
    const next = scalePalettes[i + 1];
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
  const last = scalePalettes[scalePalettes.length - 1];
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

export const QuantumCanvas: React.FC<QuantumCanvasProps> = React.memo(
  ({
    targetExponent,
    isShrinking = false,
    isTitleMenu = false,
    accentColor = '#38BDF8',
    ambienceTheme = 'default',
    diveDirection = 'idle',
    themeSkin = DEFAULT_THEME_SKIN,
  }) => {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const targetExpRef = useRef<number>(targetExponent);
    const isShrinkingRef = useRef<boolean>(isShrinking);
    const isTitleRef = useRef<boolean>(isTitleMenu);
    const enterTransitionStartRef = useRef<number | null>(null);
    const accentColorRef = useRef<string>(accentColor);
    const ambienceThemeRef = useRef<AnswerColorKey>(ambienceTheme);
    const diveDirectionRef = useRef<DiveDirection>(diveDirection);
    const themeSkinRef = useRef<ThemeSkinId>(themeSkin);

    useEffect(() => {
      targetExpRef.current = targetExponent;
    }, [targetExponent]);

    useEffect(() => {
      isShrinkingRef.current = isShrinking;
    }, [isShrinking]);

    useEffect(() => {
      if (isTitleRef.current && !isTitleMenu) {
        enterTransitionStartRef.current = performance.now();
      } else if (isTitleMenu) {
        enterTransitionStartRef.current = null;
      }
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
      themeSkinRef.current = themeSkin;
    }, [themeSkin]);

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
        let enterEase = 1;
        let isCrossTransition = false;
        if (!inTitle && enterTransitionStartRef.current !== null && !prefersReducedMotion) {
          const rawT = Math.min(1, (now - enterTransitionStartRef.current) / 460);
          if (rawT < 1) {
            isCrossTransition = true;
            enterEase = 1 - Math.pow(1 - rawT, 3);
          } else {
            enterTransitionStartRef.current = null;
          }
        }

        const skin = getThemeSkinMeta(themeSkinRef.current).canvas;
        const [gr, gg, gb] = skin.gridRgb;
        const [pr, pg, pb] = skin.primaryRgb;
        const [sr, sg, sb] = skin.secondaryRgb;

        const theme = getAnswerThemeByKey(inTitle ? 'default' : ambienceThemeRef.current);
        const isRainbow = !inTitle && theme.isRainbow;
        const isCustomAmbience = !inTitle && theme.key !== 'default';
        const rainbowHue = prefersReducedMotion ? 310 : (now * 0.09) % 360;
        const [tr, tg, tb] = theme.rgb;

        const cx = snap(width * 0.5, PIXEL);
        const cy = snap(isShrinkingRef.current ? height * 0.26 : height * 0.5, PIXEL);
        const maxRadius = Math.hypot(width, height) * 0.72;

        const previewDepth = inTitle ? Math.min(1, Math.max(0, currentExp / 14)) : 0;
        const previewRingsAlpha = inTitle ? Math.min(1, Math.max(0, (currentExp - 0.15) / 1.8)) : 0;

        // 1. Dark Quantum Void Full-Screen Background with Answer-Score Ambience / Lobby Preview Palette
        if (inTitle) {
          if (currentExp > 0.02) {
            const { innerRgb, outerRgb } = getQuantumColors(currentExp, skin.scalePalettes);
            const blend = Math.min(1, currentExp / 0.85);
            const bgGrad = ctx.createRadialGradient(cx, cy, 12, cx, cy, maxRadius * 1.12);
            const topFallback: [number, number, number] = [
              parseInt(skin.titleGradient[1].slice(1, 3), 16),
              parseInt(skin.titleGradient[1].slice(3, 5), 16),
              parseInt(skin.titleGradient[1].slice(5, 7), 16),
            ];
            const botFallback: [number, number, number] = [
              parseInt(skin.titleGradient[0].slice(1, 3), 16),
              parseInt(skin.titleGradient[0].slice(3, 5), 16),
              parseInt(skin.titleGradient[0].slice(5, 7), 16),
            ];
            bgGrad.addColorStop(0, lerpColor(topFallback, innerRgb, blend));
            bgGrad.addColorStop(1, lerpColor(botFallback, outerRgb, blend));
            ctx.fillStyle = bgGrad;
            ctx.fillRect(0, 0, width, height);
          } else {
            const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
            bgGrad.addColorStop(0, skin.titleGradient[0]);
            bgGrad.addColorStop(0.46, skin.titleGradient[1]);
            bgGrad.addColorStop(1, skin.titleGradient[2]);
            ctx.fillStyle = bgGrad;
            ctx.fillRect(0, 0, width, height);
          }
        } else {
          const bgGrad = ctx.createRadialGradient(cx, cy, 12, cx, cy, maxRadius * 1.1);
          if (isRainbow) {
            bgGrad.addColorStop(0, `hsl(${rainbowHue}, 62%, 15%)`);
            bgGrad.addColorStop(0.5, `hsl(${(rainbowHue + 90) % 360}, 55%, 9%)`);
            bgGrad.addColorStop(1, `hsl(${(rainbowHue + 180) % 360}, 55%, 4%)`);
          } else if (isCustomAmbience) {
            const { innerRgb, outerRgb } = getQuantumColors(currentExp, skin.scalePalettes);
            bgGrad.addColorStop(0, lerpColor(innerRgb, theme.voidInner, 0.85));
            bgGrad.addColorStop(1, lerpColor(outerRgb, theme.voidOuter, 0.85));
          } else {
            const { innerRgb, outerRgb } = getQuantumColors(currentExp, skin.scalePalettes);
            bgGrad.addColorStop(0, `rgb(${innerRgb[0]}, ${innerRgb[1]}, ${innerRgb[2]})`);
            bgGrad.addColorStop(1, `rgb(${outerRgb[0]}, ${outerRgb[1]}, ${outerRgb[2]})`);
          }
          ctx.fillStyle = bgGrad;
          ctx.fillRect(0, 0, width, height);
        }

        // 2. Subtle Quantum Blueprint / Coordinate Grid tinted by Ambience (with zoom-in & Lobby density shift)
        ctx.save();
        if (isCrossTransition) {
          const gridZoom = 0.91 + 0.09 * enterEase;
          const gridShiftY = (1 - enterEase) * 18;
          ctx.translate(cx, cy + gridShiftY);
          ctx.scale(gridZoom, gridZoom);
          ctx.translate(-cx, -cy);
        } else if (inTitle && currentExp > 0.02) {
          const frac = ((currentExp % 1) + 1) % 1;
          const previewGridZoom = 1 + frac * 0.42;
          ctx.translate(cx, cy);
          ctx.scale(previewGridZoom, previewGridZoom);
          ctx.translate(-cx, -cy);
        }
        const gridStep = 48;
        const gridBaseAlpha = isRainbow
          ? 0.06
          : isCustomAmbience
          ? 0.065
          : 0.048 + previewDepth * 0.048;
        ctx.fillStyle = isRainbow
          ? `hsla(${rainbowHue}, 85%, 65%, ${gridBaseAlpha})`
          : isCustomAmbience
          ? `rgba(${tr}, ${tg}, ${tb}, ${gridBaseAlpha})`
          : `rgba(${gr}, ${gg}, ${gb}, ${gridBaseAlpha})`;
        for (let x = -gridStep; x < width + gridStep; x += gridStep) {
          ctx.fillRect(x, -gridStep, 1, height + gridStep * 2);
        }
        for (let y = -gridStep; y < height + gridStep; y += gridStep) {
          ctx.fillRect(-gridStep, y, width + gridStep * 2, 1);
        }
        // Emerging fine sub-grid during Lobby preview for zooming-deeper sensation
        if (inTitle && currentExp > 0.05) {
          const frac = ((currentExp % 1) + 1) % 1;
          const subAlpha = Math.min(0.068, (0.016 + frac * 0.048) * Math.min(1, currentExp / 1.2));
          ctx.fillStyle = `rgba(${sr}, ${sg}, ${sb}, ${subAlpha})`;
          const subStep = gridStep / 2;
          for (let x = subStep; x < width + gridStep; x += gridStep) {
            ctx.fillRect(x, -gridStep, 1, height + gridStep * 2);
          }
          for (let y = subStep; y < height + gridStep; y += gridStep) {
            ctx.fillRect(-gridStep, y, width + gridStep * 2, 1);
          }
        }
        ctx.fillStyle = isRainbow
          ? `hsla(${(rainbowHue + 45) % 360}, 90%, 68%, 0.18)`
          : isCustomAmbience
          ? `rgba(${tr}, ${tg}, ${tb}, 0.18)`
          : `rgba(${gr}, ${gg}, ${gb}, ${0.15 + previewDepth * 0.16})`;
        for (let x = 0; x < width; x += gridStep * 4) {
          for (let y = 0; y < height; y += gridStep * 4) {
            ctx.fillRect(x - 3, y, 7, 1);
            ctx.fillRect(x, y - 3, 1, 7);
          }
        }
        ctx.restore();

        // 2b. Concentric Depth Preview Rings behind Lobby Scene while exploring deeper
        if (inTitle && previewRingsAlpha > 0.01) {
          const minRing = Math.max(0, Math.floor(currentExp) - 2);
          const maxRing = Math.ceil(currentExp) + 6;
          ctx.save();
          ctx.globalAlpha = previewRingsAlpha * 0.62;
          ctx.font = '700 10px "Silkscreen", "JetBrains Mono", monospace';
          ctx.textAlign = 'left';
          for (let e = minRing; e <= maxRing; e++) {
            const rel = e - currentExp;
            const ringRadius = 170 * Math.pow(1.56, -rel);
            if (ringRadius < 20 || ringRadius > maxRadius * 1.12) continue;
            const isMajor = e % 3 === 0 || e === 13 || e === 14;
            const fadeIn = Math.min(1, (ringRadius - 20) / 55);
            const fadeOut = Math.max(0, 1 - ringRadius / (maxRadius * 1.08));
            const alpha = fadeIn * fadeOut * (isMajor ? 0.56 : 0.28);
            const ringColor =
              e >= 13
                ? `rgba(250, 204, 21, ${Math.min(0.85, alpha * 1.55)})`
                : isMajor
                ? `rgba(${pr}, ${pg}, ${pb}, ${alpha})`
                : `rgba(${sr}, ${sg}, ${sb}, ${alpha * 0.85})`;
            drawPixelRing(ctx, cx, cy, ringRadius, isMajor ? 3 : 2, ringColor);

            if (isMajor && ringRadius > 75 && ringRadius < maxRadius * 0.85 && width > 640) {
              const labelAngle = -0.32;
              const lx = snap(cx + Math.cos(labelAngle) * (ringRadius + 8), 2);
              const ly = snap(cy + Math.sin(labelAngle) * (ringRadius + 8), 2);
              ctx.fillStyle =
                e >= 13
                  ? `rgba(253, 224, 71, ${Math.min(0.9, alpha * 2)})`
                  : `rgba(${pr}, ${pg}, ${pb}, ${Math.min(0.85, alpha * 1.9)})`;
              ctx.fillText(formatMetricTick(e), lx, ly);
            }
          }
          ctx.restore();
        }

        if (inTitle || isCrossTransition) {
          // === TITLE SCENE: QUANTUM COLLIDER & SUBATOMIC HORIZON ===
          const horizonY = snap(Math.max(256, Math.min(height * 0.44, 410)), PIXEL);
          const emitterY = snap(Math.max(28, horizonY * 0.14), PIXEL);
          const t = prefersReducedMotion ? 0 : now * 0.0025;
          if (isCrossTransition) {
            ctx.save();
            ctx.globalAlpha = Math.max(0, 1 - enterEase);
            const titleZoom = 1 + 0.06 * enterEase;
            ctx.translate(cx, horizonY);
            ctx.scale(titleZoom, titleZoom);
            ctx.translate(-cx, -horizonY);
          }

          // A. Top-Center Pixel Particle Accelerator Ring & Beam Emitter
          ctx.save();
          ctx.fillStyle = '#1E293B';
          ctx.fillRect(cx - 56, emitterY - 8, 112, 8);
          ctx.fillRect(cx - 44, emitterY, 88, 6);
          ctx.fillStyle = skin.primaryHex;
          ctx.fillRect(cx - 56, emitterY - 8, 112, 2);
          ctx.fillRect(cx - 36, emitterY + 6, 72, 2);

          drawPixelRing(ctx, cx, emitterY + 12, 28, 3, `rgba(${pr}, ${pg}, ${pb}, 0.45)`);
          drawPixelRing(ctx, cx, emitterY + 12, 18, 3, `rgba(${sr}, ${sg}, ${sb}, 0.55)`);

          const beamTop = emitterY + 12;
          const beamLen = Math.max(40, horizonY - beamTop);
          ctx.fillStyle = `rgba(${pr}, ${pg}, ${pb}, 0.08)`;
          ctx.fillRect(cx - 12, beamTop, 24, beamLen);
          ctx.fillStyle = `rgba(${pr}, ${pg}, ${pb}, 0.35)`;
          ctx.fillRect(cx - 4, beamTop, 8, beamLen);
          ctx.fillStyle = `rgba(${sr}, ${sg}, ${sb}, 0.72)`;
          ctx.fillRect(cx - 2, beamTop, 4, beamLen);

          if (!prefersReducedMotion) {
            for (let p = 0; p < 5; p++) {
              const frac = (t * 0.45 + p * 0.2) % 1;
              const py = snap(beamTop + frac * beamLen, PIXEL);
              ctx.fillStyle = p % 2 === 0 ? '#FFFFFF' : skin.secondaryHex;
              ctx.fillRect(cx - 4, py, 8, 4);
            }
          }
          ctx.fillStyle = `rgba(${pr}, ${pg}, ${pb}, 0.45)`;
          ctx.fillRect(cx - 16, horizonY - 4, 32, 8);
          ctx.fillStyle = skin.secondaryHex;
          ctx.fillRect(cx - 6, horizonY - 2, 12, 4);
          ctx.restore();

          // B. Quantum Horizon / Event Barrier with Animated Waveform Oscillation
          ctx.save();
          ctx.fillStyle = `rgba(${pr}, ${pg}, ${pb}, 0.08)`;
          ctx.fillRect(0, horizonY - 6, width, 12);

          for (let x = 0; x < width; x += PIXEL) {
            const normX = x / Math.max(1, width);
            const wave1 = Math.sin(normX * 18 - t * 2.2) * 5;
            const wave2 = Math.cos(normX * 34 + t * 1.4) * 3;
            const wy = snap(horizonY + wave1 + wave2, PIXEL);

            ctx.fillStyle = `rgba(${pr}, ${pg}, ${pb}, 0.85)`;
            ctx.fillRect(x, wy, PIXEL, 2);

            if ((x / PIXEL + Math.floor(t * 6)) % 14 === 0) {
              ctx.fillStyle = `rgba(${sr}, ${sg}, ${sb}, 0.85)`;
              ctx.fillRect(x, wy - 2, PIXEL, 2);
            }
          }
          ctx.restore();

          // C. Glowing Pixel Electron Core hovering at 1 km start point
          const coreX = snap(width < 640 ? width * 0.16 : width * 0.23, PIXEL);
          const coreBob = prefersReducedMotion ? 0 : snap(Math.sin(t * 1.6) * 4, PIXEL);
          const coreY = snap(horizonY - 24 + coreBob, PIXEL);

          ctx.save();
          ctx.fillStyle = `rgba(${pr}, ${pg}, ${pb}, 0.14)`;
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
                dot % 2 === 0
                  ? `rgba(${pr}, ${pg}, ${pb}, 0.7)`
                  : `rgba(${sr}, ${sg}, ${sb}, 0.55)`;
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

          ctx.fillStyle = skin.primaryHex;
          ctx.fillRect(coreX - 8, coreY - 8, 16, 16);
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(coreX - 4, coreY - 4, 8, 8);
          ctx.fillStyle = skin.secondaryHex;
          ctx.fillRect(coreX - 2, coreY - 2, 4, 4);
          ctx.restore();

          // D. Floating Pixel Photons / Quarks (accelerate subtly as Lobby scale dives deeper)
          const previewBoost = inTitle ? 1 + previewDepth * 1.9 + Math.min(2.4, Math.abs(shrinkVelocity) * 0.45) : 1;
          for (const p of particles) {
            if (!prefersReducedMotion) {
              p.yNorm -= p.vy * previewBoost * dt;
              p.wavePhase += dt * (1.8 + previewDepth * 1.4);
              if (p.yNorm < 0.02) {
                p.yNorm = 0.98;
                p.xNorm = Math.random();
              }
            }
            const px = snap(p.xNorm * width + Math.sin(p.wavePhase) * (6 + previewDepth * 6), p.blockSize);
            const py = snap(p.yNorm * height, p.blockSize);
            const titleHue = skin.hues[p.hue % 3];
            ctx.fillStyle = p.isWave
              ? `hsla(${titleHue}, 95%, 70%, ${Math.min(0.95, p.alpha * (0.75 + previewDepth * 0.25))})`
              : skin.particleTint;
            ctx.fillRect(px, py, p.blockSize, p.blockSize);
          }
          if (isCrossTransition) {
            ctx.restore();
          }
        }

        if (!inTitle) {
          // === ACTIVE PLAY & SHRINKING: CONCENTRIC QUANTUM PORTAL TUNNEL ===
          if (isCrossTransition) {
            ctx.save();
            ctx.globalAlpha = enterEase;
            const tunnelScale = 0.86 + 0.14 * enterEase;
            ctx.translate(cx, cy);
            ctx.scale(tunnelScale, tunnelScale);
            ctx.translate(-cx, -cy);
          }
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
              ? `rgba(${pr}, ${pg}, ${pb}, ${alpha})`
              : `rgba(${sr}, ${sg}, ${sb}, ${alpha * 0.85})`;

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
                : `rgba(${pr}, ${pg}, ${pb}, ${Math.min(0.88, alpha * 1.95)})`;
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
              const defHue = skin.hues[p.hue % 3];
              baseColor = p.isWave
                ? `hsla(${defHue}, 95%, 70%, ${proximityAlpha})`
                : skin.particleTint;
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
          if (isCrossTransition) {
            ctx.restore();
          }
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
