import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { DiveDirection, Language, ThemeSkinId } from '../types/game';
import { AnswerColorKey, getAnswerThemeByKey } from '../utils/answerTheme';
import { formatMetricTick, formatQuantumScale } from '../utils/quantumScale';
import { DEFAULT_THEME_SKIN, getThemeSkinMeta } from '../utils/themeSkins';
import { getScaleLandmarkBand } from './ScaleLandmarks';
import { ScaleReferenceIcon } from './ScaleReferenceIcon';

interface VerticalScaleBarProps {
  scaleExponent: number;
  language: Language;
  ambienceTheme?: AnswerColorKey;
  diveDirection?: DiveDirection;
  isTitleMenu?: boolean;
  isEntering?: boolean;
  isQuantumFoam?: boolean;
  visible?: boolean;
  themeSkin?: ThemeSkinId;
  interactive?: boolean;
  onPreviewExponentChange?: (exp: number) => void;
  onPreviewActiveChange?: (active: boolean) => void;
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

const LOBBY_MAX_EXP = 14;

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
    themeSkin = DEFAULT_THEME_SKIN,
    interactive = false,
    onPreviewExponentChange,
    onPreviewActiveChange,
  }) => {
    const prevExpRef = useRef<number>(scaleExponent);
    const prevVisibleRef = useRef<boolean>(visible);
    const railRef = useRef<HTMLDivElement | null>(null);
    const isDraggingRef = useRef<boolean>(false);
    const peekTimerRef = useRef<number | null>(null);

    const [shrinkBurstKey, setShrinkBurstKey] = useState<number>(0);
    const [enterFromHidden, setEnterFromHidden] = useState<boolean>(false);
    const [isDragging, setIsDragging] = useState<boolean>(false);
    const [isHovered, setIsHovered] = useState<boolean>(false);
    const [hasInteracted, setHasInteracted] = useState<boolean>(false);
    const [showMobileTooltip, setShowMobileTooltip] = useState<boolean>(false);

    const canInteract = Boolean(interactive && isTitleMenu && onPreviewExponentChange);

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

    useEffect(() => {
      return () => {
        if (peekTimerRef.current !== null) {
          window.clearTimeout(peekTimerRef.current);
        }
      };
    }, []);

    // Reset dragging state if leaving Lobby / interactive mode
    useEffect(() => {
      if (!canInteract && isDraggingRef.current) {
        isDraggingRef.current = false;
        setIsDragging(false);
        setIsHovered(false);
        setShowMobileTooltip(false);
        onPreviewActiveChange?.(false);
      }
    }, [canInteract, onPreviewActiveChange]);

    const maxRulerExp = isTitleMenu
      ? LOBBY_MAX_EXP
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

    const milestoneOrderSet = useMemo(
      () => new Set(milestones.map((m) => m.orders)),
      [milestones]
    );

    const tickMarks = useMemo(() => {
      const list: Array<{ pos: number; tier: 'major' | 'mid' | 'fine' }> = [];
      for (let i = 0; i <= maxRulerExp; i += 1) {
        list.push({ pos: i, tier: milestoneOrderSet.has(i) ? 'major' : 'mid' });
        if (maxRulerExp <= 14 && i < maxRulerExp) {
          list.push({ pos: i + 0.5, tier: 'fine' });
        }
      }
      return list;
    }, [maxRulerExp, milestoneOrderSet]);

    const triggerMobileTooltipPeek = useCallback(() => {
      setShowMobileTooltip(true);
      if (peekTimerRef.current !== null) {
        window.clearTimeout(peekTimerRef.current);
      }
      peekTimerRef.current = window.setTimeout(() => {
        if (!isDraggingRef.current) {
          setShowMobileTooltip(false);
        }
      }, 2200);
    }, []);

    const updateExponentFromClientY = useCallback(
      (clientY: number) => {
        if (!railRef.current || !onPreviewExponentChange) return;
        const rect = railRef.current.getBoundingClientRect();
        if (rect.height <= 0) return;
        const ratio = Math.min(1, Math.max(0, (clientY - rect.top) / rect.height));
        const nextExp = Math.round(ratio * maxRulerExp * 100) / 100;
        onPreviewExponentChange(nextExp);
      },
      [maxRulerExp, onPreviewExponentChange]
    );

    const handlePointerDown = useCallback(
      (e: React.PointerEvent<HTMLDivElement>) => {
        if (!canInteract) return;
        e.preventDefault();
        e.stopPropagation();
        setHasInteracted(true);
        isDraggingRef.current = true;
        setIsDragging(true);
        onPreviewActiveChange?.(true);
        if (peekTimerRef.current !== null) {
          window.clearTimeout(peekTimerRef.current);
          peekTimerRef.current = null;
        }
        setShowMobileTooltip(true);
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // Ignore if pointer capture unsupported
        }
        updateExponentFromClientY(e.clientY);
      },
      [canInteract, onPreviewActiveChange, updateExponentFromClientY]
    );

    const handlePointerMove = useCallback(
      (e: React.PointerEvent<HTMLDivElement>) => {
        if (!canInteract || !isDraggingRef.current) return;
        e.preventDefault();
        updateExponentFromClientY(e.clientY);
      },
      [canInteract, updateExponentFromClientY]
    );

    const endDrag = useCallback(
      (e: React.PointerEvent<HTMLDivElement>) => {
        if (!isDraggingRef.current) return;
        isDraggingRef.current = false;
        setIsDragging(false);
        onPreviewActiveChange?.(false);
        try {
          if (e.currentTarget.hasPointerCapture(e.pointerId)) {
            e.currentTarget.releasePointerCapture(e.pointerId);
          }
        } catch {
          // Ignore release failure
        }
        triggerMobileTooltipPeek();
      },
      [onPreviewActiveChange, triggerMobileTooltipPeek]
    );

    const handleMilestoneClick = useCallback(
      (orders: number) => {
        if (!canInteract || !onPreviewExponentChange) return;
        setHasInteracted(true);
        onPreviewExponentChange(Math.min(maxRulerExp, Math.max(0, orders)));
        triggerMobileTooltipPeek();
      },
      [canInteract, maxRulerExp, onPreviewExponentChange, triggerMobileTooltipPeek]
    );

    const handleKeyDown = useCallback(
      (e: React.KeyboardEvent<HTMLDivElement>) => {
        if (!canInteract || !onPreviewExponentChange) return;
        let next: number | null = null;
        if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
          next = Math.min(maxRulerExp, scaleExponent + 0.5);
        } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
          next = Math.max(0, scaleExponent - 0.5);
        } else if (e.key === 'PageDown') {
          next = Math.min(maxRulerExp, scaleExponent + 2);
        } else if (e.key === 'PageUp') {
          next = Math.max(0, scaleExponent - 2);
        } else if (e.key === 'Home') {
          next = 0;
        } else if (e.key === 'End') {
          next = maxRulerExp;
        }
        if (next !== null) {
          e.preventDefault();
          setHasInteracted(true);
          onPreviewExponentChange(Math.round(next * 100) / 100);
          triggerMobileTooltipPeek();
        }
      },
      [canInteract, maxRulerExp, scaleExponent, onPreviewExponentChange, triggerMobileTooltipPeek]
    );

    if (!visible) return null;

    const th = language === 'th';
    const zh = language === 'zh';
    const isRecoil = diveDirection === 'recoil_up';
    const isFoamActive = !isTitleMenu && isQuantumFoam && !isRecoil;
    const skinMeta = getThemeSkinMeta(themeSkin);
    const theme = getAnswerThemeByKey(
      isTitleMenu ? 'default' : isRecoil ? 'recoil' : ambienceTheme
    );
    const isRainbow = !isTitleMenu && !isRecoil && !isFoamActive && theme.isRainbow;

    const [spr, spg, spb] = skinMeta.canvas.primaryRgb;
    const [ssr, ssg, ssb] = skinMeta.canvas.secondaryRgb;

    const activeAccent = isTitleMenu
      ? skinMeta.canvas.primaryHex
      : isRecoil
      ? '#EF4444'
      : isFoamActive
      ? '#F472B6'
      : isRainbow
      ? '#FACC15'
      : theme.primary;
    const activeSecondary = isTitleMenu ? skinMeta.canvas.secondaryHex : activeAccent;
    const activeLight = isTitleMenu
      ? 'var(--theme-accent-light)'
      : isRecoil
      ? '#FCA5A5'
      : isFoamActive
      ? '#FBCFE8'
      : isRainbow
      ? '#FEF08A'
      : theme.light;
    const activeGlow = isTitleMenu
      ? `rgba(${spr}, ${spg}, ${spb}, 0.62)`
      : isRecoil
      ? 'rgba(239, 68, 68, 0.55)'
      : isFoamActive
      ? 'rgba(244, 114, 182, 0.52)'
      : isRainbow
      ? 'rgba(250, 204, 21, 0.55)'
      : theme.glowRgba;

    const activeAccentRgb = isTitleMenu
      ? [spr, spg, spb]
      : isRecoil
      ? [239, 68, 68]
      : isFoamActive
      ? [244, 114, 182]
      : isRainbow
      ? [250, 204, 21]
      : theme.rgb;
    const [aar, aag, aab] = activeAccentRgb;

    const glassBorderColor = isDragging
      ? `rgba(${aar}, ${aag}, ${aab}, 0.62)`
      : `rgba(${aar}, ${aag}, ${aab}, ${isFoamActive ? 0.34 : isRecoil ? 0.38 : 0.28})`;
    const glassBgColor = isFoamActive
      ? 'rgba(18, 6, 28, 0.66)'
      : isRecoil
      ? 'rgba(24, 7, 12, 0.68)'
      : 'rgba(6, 12, 24, 0.64)';
    const trailGradient = isFoamActive
      ? 'linear-gradient(to bottom, rgba(244, 114, 182, 0.06) 0%, rgba(236, 72, 153, 0.58) 58%, #F472B6 88%, #FCE7F3 100%)'
      : isRainbow
      ? 'linear-gradient(to bottom, rgba(56, 189, 248, 0.22) 0%, #A855F7 48%, #EC4899 78%, #FACC15 100%)'
      : isRecoil
      ? 'linear-gradient(to bottom, rgba(239, 68, 68, 0.08) 0%, rgba(239, 68, 68, 0.68) 84%, #FECACA 100%)'
      : isTitleMenu
      ? `linear-gradient(to bottom, rgba(${spr}, ${spg}, ${spb}, 0.08) 0%, rgba(${ssr}, ${ssg}, ${ssb}, 0.42) 48%, ${activeAccent} 88%, #E0F2FE 100%)`
      : `linear-gradient(to bottom, rgba(${aar}, ${aag}, ${aab}, 0.08) 0%, rgba(${aar}, ${aag}, ${aab}, 0.55) 60%, ${activeAccent} 90%, #E0F2FE 100%)`;

    const effectiveExp = Math.min(maxRulerExp, Math.max(0, isTitleMenu && !canInteract ? 0 : scaleExponent));
    const activeRatio = Math.min(1, Math.max(0, effectiveExp / maxRulerExp));
    const activePct = activeRatio * 100;

    const formattedScale = formatQuantumScale(effectiveExp);
    const expNumeric = 3 - effectiveExp;
    const expFormatted =
      Math.abs(expNumeric - Math.round(expNumeric)) < 0.05
        ? Math.round(expNumeric).toString()
        : expNumeric.toFixed(1);

    const landmarkBand = getScaleLandmarkBand(effectiveExp);
    const landmarkShortName = th
      ? landmarkBand.shortTh
      : zh
      ? landmarkBand.shortZh
      : landmarkBand.shortEn;

    const hereHeading = isTitleMenu
      ? th
        ? 'สำรวจสเกล'
        : zh
        ? '尺度预览'
        : 'PREVIEW'
      : th
      ? 'ตำแหน่งปัจจุบัน'
      : zh
      ? '当前位置'
      : '';

    const dragHintLabel = th ? 'ลาก' : zh ? '拖动' : 'DRAG';

    const motionClass = isDragging
      ? 'transition-none'
      : canInteract
      ? 'transition-transform duration-200 ease-out motion-reduce:transition-none'
      : 'transition-transform duration-[760ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none';

    const showPopupTooltip = isDragging || isHovered || showMobileTooltip;
    const nodeScaleClass = isDragging
      ? 'scale-[1.28]'
      : isHovered
      ? 'scale-[1.16]'
      : 'scale-100';

    return (
      <aside
        aria-label={
          th
            ? 'แถบสเกลวัดขนาดควอนตัม'
            : zh
            ? '量子尺度标尺'
            : 'Quantum Scale Ruler'
        }
        className={`fixed z-[25] items-stretch pointer-events-none select-none transition-transform duration-[520ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none will-change-transform ${
          canInteract
            ? 'flex right-2 sm:right-4 xl:right-7 top-[16%] bottom-[13%] md:top-[14%] md:bottom-[9%]'
            : 'hidden md:flex right-4 xl:right-7 top-[14%] bottom-[9%]'
        } ${enterFromHidden ? 'animate-longtake-scalebar-enter' : ''}`}
        style={{
          transformOrigin: 'bottom right',
          transform: isTitleMenu
            ? 'translate3d(0, 1.4%, 0) scale(0.92)'
            : 'translate3d(0, 0, 0) scale(1)',
        }}
      >
        <div className="relative flex items-stretch h-full">
          {/* Subtle First-Load Drag Hint above Track (Lobby Only, dismisses on first interaction) */}
          {canInteract && !hasInteracted && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-9 right-0 sm:right-auto sm:left-1/2 sm:-translate-x-1/2 whitespace-nowrap px-2.5 py-1 rounded-md backdrop-blur-md border animate-scale-hint-pulse font-mono-num text-[10px] font-semibold tracking-[0.1em]"
              style={{
                backgroundColor: glassBgColor,
                borderColor: `rgba(${aar}, ${aag}, ${aab}, 0.28)`,
                color: activeLight,
                boxShadow: `0 6px 18px -6px rgba(2, 6, 23, 0.8), 0 0 12px -4px ${activeGlow}`,
              }}
            >
              <span className="inline-flex items-center gap-1.5">
                <svg
                  viewBox="0 0 8 12"
                  className="w-2 h-2.5 opacity-80"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.25"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M1.5 4L4 1.5L6.5 4" />
                  <path d="M1.5 8L4 10.5L6.5 8" />
                </svg>
                <span>{dragHintLabel}</span>
              </span>
            </div>
          )}

          {/* Hairline Scale Track + Moving Quantum Node Carrier */}
          <div
            ref={railRef}
            role={canInteract ? 'slider' : undefined}
            tabIndex={canInteract ? 0 : undefined}
            aria-orientation={canInteract ? 'vertical' : undefined}
            aria-label={
              canInteract
                ? th
                  ? 'ลากเพื่อสำรวจระดับสเกล'
                  : zh
                  ? '拖动预览量子尺度'
                  : 'Drag to preview quantum scale'
                : undefined
            }
            aria-valuemin={canInteract ? 0 : undefined}
            aria-valuemax={canInteract ? maxRulerExp : undefined}
            aria-valuenow={canInteract ? Number(effectiveExp.toFixed(1)) : undefined}
            aria-valuetext={
              canInteract
                ? `${formattedScale.shortText.toUpperCase()} — ${landmarkShortName}`
                : undefined
            }
            onPointerDown={canInteract ? handlePointerDown : undefined}
            onPointerMove={canInteract ? handlePointerMove : undefined}
            onPointerUp={canInteract ? endDrag : undefined}
            onPointerCancel={canInteract ? endDrag : undefined}
            onPointerEnter={canInteract ? () => setIsHovered(true) : undefined}
            onPointerLeave={canInteract ? () => setIsHovered(false) : undefined}
            onKeyDown={canInteract ? handleKeyDown : undefined}
            className={`relative h-full flex items-center justify-center rounded-full focus-visible:outline-1 focus-visible:outline-offset-4 ${
              canInteract
                ? `w-10 sm:w-11 -mx-3 pointer-events-auto touch-none ${
                    isDragging ? 'cursor-grabbing' : 'cursor-grab'
                  }`
                : 'w-5'
            }`}
            style={
              canInteract
                ? {
                    touchAction: 'none',
                    outlineColor: `rgba(${aar}, ${aag}, ${aab}, 0.7)`,
                  }
                : undefined
            }
          >
            {/* Delicate Hairline Axis Track (2px–3px translucent slate-cyan) */}
            <div className="relative h-full w-[2.5px] rounded-full overflow-visible">
              {/* Inactive Base Hairline */}
              <div
                aria-hidden="true"
                className="absolute inset-0 rounded-full"
                style={{
                  background: isFoamActive
                    ? 'linear-gradient(to bottom, rgba(244, 114, 182, 0.14), rgba(148, 163, 184, 0.22) 25%, rgba(148, 163, 184, 0.16) 100%)'
                    : 'linear-gradient(to bottom, rgba(148, 197, 232, 0.24), rgba(148, 163, 184, 0.22) 30%, rgba(148, 163, 184, 0.14) 100%)',
                }}
              />

              {/* Subtle Soft Ambient Gradient Trail */}
              <div
                aria-hidden="true"
                className={`absolute top-0 left-1/2 -translate-x-1/2 w-[7px] h-full rounded-full origin-top blur-[3.5px] opacity-60 will-change-transform ${motionClass}`}
                style={{
                  transform: `scaleY(${Math.max(0.008, activeRatio)})`,
                  background: trailGradient,
                }}
              />

              {/* Crisp Active Hairline Gradient Trail */}
              <div
                aria-hidden="true"
                className={`absolute inset-0 rounded-full origin-top will-change-transform ${motionClass}`}
                style={{
                  transform: `scaleY(${Math.max(0.008, activeRatio)})`,
                  background: trailGradient,
                }}
              />

              {/* Tiny End-Caps for Precision Axis Finish */}
              <span
                aria-hidden="true"
                className="absolute -top-[2px] left-1/2 -translate-x-1/2 w-[4px] h-[1px] rounded-full opacity-50"
                style={{ backgroundColor: activeLight }}
              />
              <span
                aria-hidden="true"
                className="absolute -bottom-[2px] left-1/2 -translate-x-1/2 w-[4px] h-[1px] rounded-full bg-slate-400/35"
              />
            </div>

            {/* Graduated Precision Tick Marks along Right Side of Track */}
            <div aria-hidden="true" className="hidden sm:block absolute inset-y-0 left-[calc(50%+3px)] pointer-events-none">
              {tickMarks.map((tick) => {
                const topPct = (tick.pos / maxRulerExp) * 100;
                const passed = effectiveExp >= tick.pos - 0.04;
                const isNear = Math.abs(effectiveExp - tick.pos) < 0.35;
                const widthPx = tick.tier === 'major' ? 14 : tick.tier === 'mid' ? 7 : 4;
                const bg =
                  tick.tier === 'major'
                    ? isNear
                      ? activeLight
                      : passed
                      ? `rgba(${aar}, ${aag}, ${aab}, 0.85)`
                      : 'rgba(148, 163, 184, 0.42)'
                    : tick.tier === 'mid'
                    ? passed
                      ? `rgba(${aar}, ${aag}, ${aab}, 0.5)`
                      : 'rgba(148, 163, 184, 0.24)'
                    : passed
                    ? `rgba(${aar}, ${aag}, ${aab}, 0.28)`
                    : 'rgba(148, 163, 184, 0.14)';

                return (
                  <span
                    key={`tick-${tick.pos}`}
                    className="absolute left-0 h-px -translate-y-1/2 rounded-full transition-colors duration-200"
                    style={{
                      top: `${topPct}%`,
                      width: `${widthPx}px`,
                      backgroundColor: bg,
                      boxShadow:
                        tick.tier === 'major' && isNear ? `0 0 6px ${activeGlow}` : undefined,
                    }}
                  />
                );
              })}
            </div>

            {/* Full-Height Carrier Moving Quantum Node + Left Glass Callout via GPU Transform Only */}
            <div
              className={`absolute inset-0 pointer-events-none will-change-transform ${motionClass}`}
              style={{
                transform: `translate3d(0, ${activePct}%, 0)`,
              }}
            >
              {/* Anchor at top: 0 inside carrier (translates 0%..100% of rail height) */}
              <div className="relative w-full h-0">
                {/* One-Shot Circular Quantum Ripple Burst on Deeper Correct Shrink */}
                {shrinkBurstKey > 0 && (
                  <div className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2 pointer-events-none">
                    <div
                      key={`node-ripple-${shrinkBurstKey}`}
                      className="w-7 h-7 rounded-full border animate-scale-shrink-ripple"
                      style={{
                        borderColor: activeLight,
                        boxShadow: `0 0 14px ${activeGlow}`,
                      }}
                    />
                  </div>
                )}

                {/* Lobby First-Load Soft Circular Pulse Halo */}
                {canInteract && !hasInteracted && (
                  <div
                    aria-hidden="true"
                    className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2 w-6 h-6 rounded-full border pointer-events-none animate-scale-thumb-pulse"
                    style={{
                      borderColor: `rgba(${aar}, ${aag}, ${aab}, 0.65)`,
                      boxShadow: `0 0 14px ${activeGlow}`,
                    }}
                  />
                )}

                {/* Subtle Horizontal Calibration Hairline Flanking the Quantum Node */}
                <div
                  aria-hidden="true"
                  className={`absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2 h-px transition-[opacity,transform] duration-200 ease-out ${
                    isDragging ? 'w-7 opacity-90' : isHovered ? 'w-6 opacity-75' : 'w-5 opacity-55'
                  }`}
                  style={{
                    background: `linear-gradient(to right, rgba(${aar}, ${aag}, ${aab}, 0.15), ${activeLight}, rgba(${aar}, ${aag}, ${aab}, 0.15))`,
                  }}
                />

                {/* Minimal Glowing Quantum Node Thumb (Replaces Heavy Box & Thick Arrows) */}
                <div
                  className={`absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center justify-center transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform ${
                    canInteract ? nodeScaleClass : 'scale-100'
                  }`}
                >
                  {/* Delicate Upper Micro-Chevron (Interactive Lobby Only) */}
                  {canInteract && (
                    <svg
                      viewBox="0 0 10 5"
                      className={`w-2.5 h-1.5 mb-[3px] transition-[opacity,transform] duration-200 ease-out ${
                        isDragging
                          ? 'opacity-95 -translate-y-[1.5px]'
                          : isHovered
                          ? 'opacity-80 -translate-y-[1px]'
                          : 'opacity-40 translate-y-0'
                      }`}
                      fill="none"
                      stroke={activeLight}
                      strokeWidth="1.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M1.5 4L5 1L8.5 4" />
                    </svg>
                  )}

                  {/* Outer Glowing Ring + Luminous Inner Core */}
                  <div
                    className={`relative flex items-center justify-center rounded-full border-[1.5px] transition-[background-color,border-color,box-shadow] duration-200 ease-out ${
                      canInteract ? 'w-3.5 h-3.5' : 'w-3 h-3'
                    }`}
                    style={{
                      borderColor: isDragging ? '#FFFFFF' : activeLight,
                      backgroundColor: isDragging
                        ? `rgba(${aar}, ${aag}, ${aab}, 0.36)`
                        : `rgba(${aar}, ${aag}, ${aab}, 0.18)`,
                      boxShadow: isDragging
                        ? `0 0 0 4px rgba(${aar}, ${aag}, ${aab}, 0.18), 0 0 20px ${activeGlow}, 0 0 8px rgba(255,255,255,0.75)`
                        : isHovered
                        ? `0 0 0 3px rgba(${aar}, ${aag}, ${aab}, 0.14), 0 0 16px ${activeGlow}, 0 0 5px rgba(255,255,255,0.5)`
                        : `0 0 10px ${activeGlow}, 0 0 3px rgba(255,255,255,0.35)`,
                    }}
                  >
                    <span
                      className={`rounded-full bg-white ${
                        canInteract ? 'w-[5px] h-[5px]' : 'w-[4px] h-[4px] animate-scale-node-pulse'
                      }`}
                      style={{
                        boxShadow: `0 0 6px #FFFFFF, 0 0 10px ${activeGlow}`,
                      }}
                    />

                    {/* Brief One-Shot Flash Fill inside Active Node */}
                    {shrinkBurstKey > 0 && (
                      <div
                        key={`node-flash-${shrinkBurstKey}`}
                        className="absolute inset-0 rounded-full bg-white animate-scale-shrink-flash"
                      />
                    )}
                  </div>

                  {/* Delicate Lower Micro-Chevron (Interactive Lobby Only) */}
                  {canInteract && (
                    <svg
                      viewBox="0 0 10 5"
                      className={`w-2.5 h-1.5 mt-[3px] transition-[opacity,transform] duration-200 ease-out ${
                        isDragging
                          ? 'opacity-95 translate-y-[1.5px]'
                          : isHovered
                          ? 'opacity-80 translate-y-[1px]'
                          : 'opacity-40 translate-y-0'
                      }`}
                      fill="none"
                      stroke={activeLight}
                      strokeWidth="1.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M1.5 1L5 4L8.5 1" />
                    </svg>
                  )}
                </div>

                {/* Left-Side Dark Glassmorphism Callout Card + Hairline Dot Connector */}
                <div
                  className={`absolute right-full top-0 -translate-y-1/2 items-center pointer-events-none transition-opacity duration-200 ${
                    canInteract
                      ? showPopupTooltip
                        ? 'flex -mr-2 opacity-100'
                        : 'hidden xl:flex -mr-2 opacity-95'
                      : isTitleMenu
                      ? 'hidden xl:flex -mr-0.5'
                      : 'hidden lg:flex -mr-0.5'
                  }`}
                >
                  {/* Glassmorphism Callout Surface */}
                  <div
                    className={`relative overflow-hidden rounded-[10px] border backdrop-blur-xl transition-[border-color,box-shadow] duration-200 ${
                      canInteract
                        ? 'w-[186px] sm:w-[208px] xl:w-[214px] 2xl:w-[232px] px-3.5 py-2.5'
                        : 'w-[156px] xl:w-[204px] px-3 py-2.5'
                    }`}
                    style={{
                      backgroundColor: glassBgColor,
                      borderColor: glassBorderColor,
                      boxShadow: isDragging
                        ? `0 14px 36px -10px rgba(2, 6, 23, 0.85), 0 0 26px -8px ${activeGlow}, inset 0 1px 0 rgba(255, 255, 255, 0.12)`
                        : `0 10px 28px -10px rgba(2, 6, 23, 0.76), 0 0 18px -10px ${activeGlow}, inset 0 1px 0 rgba(255, 255, 255, 0.08)`,
                    }}
                  >
                    {/* Subtle Top Glass Specular Rim */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-3 top-0 h-px"
                      style={{
                        background: `linear-gradient(to right, transparent, rgba(${aar}, ${aag}, ${aab}, 0.45), transparent)`,
                      }}
                    />

                    {/* Subtle Scanline Sweep */}
                    <div
                      aria-hidden="true"
                      className="absolute inset-x-0 top-0 h-5 pointer-events-none animate-scale-scanline opacity-25"
                      style={{
                        background: `linear-gradient(to bottom, transparent, ${activeGlow}, transparent)`,
                      }}
                    />

                    {/* One-Shot Flash Overlay on Correct Deeper Shrink */}
                    {shrinkBurstKey > 0 && (
                      <div
                        key={`box-flash-${shrinkBurstKey}`}
                        aria-hidden="true"
                        className="absolute inset-0 pointer-events-none animate-scale-shrink-flash opacity-30"
                        style={{ backgroundColor: activeLight }}
                      />
                    )}

                    {canInteract ? (
                      <div className="relative space-y-2">
                        {/* Clean Unboxed Header Meta Row */}
                        <div className="flex items-baseline justify-between gap-2">
                          <span
                            className="font-mono-num text-[10px] font-semibold tracking-[0.08em] truncate"
                            style={{ color: activeLight }}
                          >
                            {hereHeading}
                          </span>
                          <span className="font-mono-num text-[10.5px] font-medium text-slate-300/85 tracking-wide tabular-nums whitespace-nowrap shrink-0">
                            10^{expFormatted} M
                          </span>
                        </div>

                        {/* Primary Scale Metric + Floating Unboxed Reference Icon */}
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="relative w-7 h-7 shrink-0 flex items-center justify-center">
                            <span
                              aria-hidden="true"
                              className="absolute inset-0 rounded-full blur-md opacity-25"
                              style={{ backgroundColor: activeAccent }}
                            />
                            <ScaleReferenceIcon
                              unit={formattedScale.unit}
                              className="relative w-6 h-6 drop-shadow-[0_2px_6px_rgba(2,6,23,0.65)]"
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="font-mono-num text-[17px] xl:text-[19px] font-bold text-white tracking-tight tabular-nums leading-none whitespace-nowrap">
                              {formattedScale.shortText.toUpperCase()}
                            </div>
                            <div
                              className="mt-1.5 font-sans text-[11px] font-normal text-slate-200/90 truncate leading-snug"
                            >
                              <span style={{ color: activeLight }}>{landmarkShortName}</span>
                              <span aria-hidden="true" className="mx-1.5 text-slate-500">
                                ·
                              </span>
                              <span className="font-mono-num text-[10px] text-slate-300/85 tabular-nums">
                                {landmarkBand.rangeLabel}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="relative space-y-1">
                        {hereHeading && (
                          <div className="flex items-baseline justify-between gap-2">
                            <span
                              className="font-mono-num text-[10px] font-semibold tracking-[0.08em] truncate"
                              style={{ color: activeLight }}
                            >
                              {hereHeading}
                            </span>
                            <span className="font-mono-num text-[10px] text-slate-300/85 tabular-nums whitespace-nowrap shrink-0">
                              10^{expFormatted} M
                            </span>
                          </div>
                        )}
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="font-mono-num text-[16px] xl:text-[17px] font-bold text-white tracking-tight tabular-nums leading-none whitespace-nowrap">
                            {formattedScale.shortText.toUpperCase()}
                          </span>
                          {!hereHeading && (
                            <span className="font-mono-num text-[10.5px] text-slate-300/85 tabular-nums whitespace-nowrap shrink-0">
                              10^{expFormatted} M
                            </span>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Minimal Hairline Connector Line + Terminal Micro-Dots */}
                  <div className="flex items-center shrink-0" aria-hidden="true">
                    <span
                      className="w-[4.5px] h-[4.5px] rounded-full shrink-0 -ml-[2px]"
                      style={{
                        backgroundColor: activeLight,
                        boxShadow: `0 0 6px ${activeGlow}`,
                      }}
                    />
                    <div
                      className="w-4 xl:w-6 h-px"
                      style={{
                        background: `linear-gradient(to right, rgba(${aar}, ${aag}, ${aab}, 0.52), rgba(${aar}, ${aag}, ${aab}, 0.28), rgba(${aar}, ${aag}, ${aab}, 0.68))`,
                      }}
                    />
                    <span
                      className="w-[4px] h-[4px] rounded-full shrink-0"
                      style={{
                        backgroundColor: isDragging ? '#FFFFFF' : activeLight,
                        boxShadow: `0 0 6px ${activeGlow}`,
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right-Side Clean Monospace Scale Labels (Clickable in Lobby to jump directly to a scale) */}
          <div className="hidden sm:block relative h-full w-12 ml-4">
            {milestones.map((m) => {
              const topPct = (m.orders / maxRulerExp) * 100;
              const passed = effectiveExp >= m.orders - 0.05;
              const isNear = Math.abs(effectiveExp - m.orders) < 0.45;
              const labelColor = isNear
                ? '#FFFFFF'
                : m.orders >= 12
                ? passed
                  ? '#FDE047'
                  : 'rgba(203, 213, 225, 0.7)'
                : m.orders >= 9
                ? passed
                  ? isFoamActive
                    ? '#FBCFE8'
                    : '#DDD6FE'
                  : 'rgba(203, 213, 225, 0.68)'
                : passed
                ? 'rgba(241, 245, 249, 0.92)'
                : 'rgba(148, 163, 184, 0.62)';

              if (canInteract) {
                return (
                  <button
                    key={`label-${m.orders}`}
                    type="button"
                    onClick={() => handleMilestoneClick(m.orders)}
                    className={`pointer-events-auto absolute left-0 -translate-y-1/2 font-mono-num text-[10.5px] tracking-[0.06em] leading-none whitespace-nowrap transition-[color,transform,opacity] duration-200 hover:text-white hover:translate-x-0.5 cursor-pointer py-1 px-0.5 text-left tabular-nums ${
                      isNear ? 'font-bold scale-[1.04]' : passed ? 'font-semibold' : 'font-medium'
                    }`}
                    style={{
                      top: `${topPct}%`,
                      color: labelColor,
                      textShadow:
                        isNear || passed
                          ? `0 0 10px ${activeGlow}`
                          : '0 1px 2px rgba(2, 6, 23, 0.85)',
                    }}
                  >
                    {m.label}
                  </button>
                );
              }

              return (
                <div
                  key={`label-${m.orders}`}
                  className={`absolute left-0 -translate-y-1/2 font-mono-num text-[10.5px] tracking-[0.06em] leading-none whitespace-nowrap transition-[color,transform] duration-300 tabular-nums ${
                    isNear ? 'font-bold scale-[1.04]' : passed ? 'font-semibold' : 'font-medium'
                  }`}
                  style={{
                    top: `${topPct}%`,
                    color: labelColor,
                    textShadow:
                      isNear || passed
                        ? `0 0 10px ${activeGlow}`
                        : '0 1px 2px rgba(2, 6, 23, 0.85)',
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
