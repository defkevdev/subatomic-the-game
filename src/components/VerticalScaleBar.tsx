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
    const activeSecondaryGlow = isTitleMenu
      ? `rgba(${ssr}, ${ssg}, ${ssb}, 0.42)`
      : activeGlow;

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
    const minorOrders = Array.from({ length: maxRulerExp + 1 }, (_, i) => i);

    const motionClass = isDragging
      ? 'transition-none'
      : canInteract
      ? 'transition-transform duration-200 ease-out motion-reduce:transition-none'
      : 'transition-transform duration-[760ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none';

    const showPopupTooltip = isDragging || isHovered || showMobileTooltip;
    const thumbScaleClass = isDragging
      ? 'scale-[1.22]'
      : isHovered
      ? 'scale-110'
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
            ? 'flex right-1.5 sm:right-3 xl:right-6 top-[16%] bottom-[13%] md:top-[14%] md:bottom-[9%]'
            : 'hidden md:flex right-3 xl:right-6 top-[14%] bottom-[9%]'
        } ${enterFromHidden ? 'animate-longtake-scalebar-enter' : ''}`}
        style={{
          transformOrigin: 'bottom right',
          transform: isTitleMenu
            ? 'translate3d(0, 1.4%, 0) scale(0.9)'
            : 'translate3d(0, 0, 0) scale(1)',
        }}
      >
        <div className="relative flex items-stretch h-full">
          {/* Subtle First-Load Drag Hint above Rail (Lobby Only, dismisses on first interaction) */}
          {canInteract && !hasInteracted && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-8 right-0 sm:right-auto sm:left-1/2 sm:-translate-x-1/2 whitespace-nowrap px-2 py-0.5 bg-[var(--theme-bg-panel)]/92 backdrop-blur-sm border animate-scale-hint-pulse font-pixel text-[9px] tracking-wider"
              style={{
                borderColor: activeAccent,
                color: activeLight,
                boxShadow: `0 0 12px ${activeGlow}, 2px 2px 0 rgba(2, 6, 23, 0.9)`,
              }}
            >
              <span className="inline-flex items-center gap-1">
                <span className="font-mono-num text-[11px] leading-none font-bold" aria-hidden="true">
                  ↕
                </span>
                <span>{dragHintLabel}</span>
              </span>
            </div>
          )}

          {/* Scale Rail + Moving Tracker Carrier */}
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
            className={`relative h-full flex items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-4 ${
              canInteract
                ? `w-10 sm:w-11 -mx-2.5 pointer-events-auto touch-none ${
                    isDragging ? 'cursor-grabbing' : 'cursor-grab'
                  }`
                : 'w-4'
            }`}
            style={
              canInteract
                ? {
                    touchAction: 'none',
                    outlineColor: activeAccent,
                  }
                : undefined
            }
          >
            {/* Main High-Contrast Scale Rail */}
            <div
              className={`relative h-full border overflow-hidden transition-colors duration-300 ${
                canInteract ? 'w-3 sm:w-3.5' : 'w-3.5'
              } ${
                isFoamActive
                  ? 'bg-[#040916]/95 border-[#F472B6]/60'
                  : isTitleMenu
                  ? 'bg-[var(--theme-bg-deep)]/95'
                  : 'bg-[#040916]/95 border-cyan-400/55'
              }`}
              style={{
                borderColor: isTitleMenu ? `rgba(${spr}, ${spg}, ${spb}, 0.65)` : undefined,
                boxShadow: isFoamActive
                  ? '0 0 18px rgba(244, 114, 182, 0.22), inset 0 0 10px rgba(2, 6, 23, 0.9)'
                  : isTitleMenu
                  ? `0 0 18px rgba(${spr}, ${spg}, ${spb}, 0.22), inset 0 0 10px rgba(2, 6, 23, 0.92)`
                  : '0 0 18px rgba(56, 189, 248, 0.16), inset 0 0 10px rgba(2, 6, 23, 0.9)',
              }}
            >
              {/* GPU-Composited Energy Progress Conduit */}
              <div
                className={`absolute inset-0 origin-top will-change-transform ${motionClass}`}
                style={{
                  transform: `scaleY(${Math.max(0.015, activeRatio)})`,
                  background: isFoamActive
                    ? 'linear-gradient(to bottom, rgba(244, 114, 182, 0.25) 0%, #EC4899 55%, #F472B6 86%, #FFFFFF 100%)'
                    : isRainbow
                    ? 'linear-gradient(to bottom, #38BDF8 0%, #A855F7 45%, #EC4899 75%, #FACC15 100%)'
                    : isTitleMenu
                    ? `linear-gradient(to bottom, rgba(${spr}, ${spg}, ${spb}, 0.32) 0%, ${activeSecondary} 56%, ${activeAccent} 88%, #FFFFFF 100%)`
                    : `linear-gradient(to bottom, rgba(${theme.rgb[0]}, ${theme.rgb[1]}, ${theme.rgb[2]}, 0.25) 0%, ${activeAccent} 86%, #FFFFFF 100%)`,
                }}
              />

              {/* Subtle Horizontal Tick Notches inside Rail */}
              {minorOrders.map((ord) => {
                const topPct = (ord / maxRulerExp) * 100;
                const passed = effectiveExp >= ord - 0.01;
                return (
                  <div
                    key={ord}
                    className={`absolute left-0 right-0 h-px ${
                      passed ? 'bg-white/45' : 'bg-slate-600/60'
                    }`}
                    style={{ top: `${topPct}%` }}
                  />
                );
              })}
            </div>

            {/* External Major Milestone Tick Marks on Right Edge of Rail */}
            {milestones.map((m) => {
              const topPct = (m.orders / maxRulerExp) * 100;
              const passed = effectiveExp >= m.orders - 0.05;
              return (
                <div
                  key={`tick-${m.orders}`}
                  className="hidden sm:block absolute left-[calc(50%+6px)] w-2.5 h-[2px] -translate-y-1/2 pointer-events-none"
                  style={{
                    top: `${topPct}%`,
                    backgroundColor: passed ? activeAccent : 'rgba(148, 163, 184, 0.65)',
                  }}
                />
              );
            })}

            {/* Full-Height Carrier Moving Active Node + Left Callout Box via GPU Transform Only */}
            <div
              className={`absolute inset-0 pointer-events-none will-change-transform ${motionClass}`}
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

                {/* Lobby First-Load Subtle Pulse Halo around Draggable Thumb */}
                {canInteract && !hasInteracted && (
                  <div
                    aria-hidden="true"
                    className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2 w-10 h-9 sm:w-11 sm:h-9 border-2 pointer-events-none animate-scale-thumb-pulse"
                    style={{
                      borderColor: activeAccent,
                      boxShadow: `0 0 18px ${activeGlow}`,
                    }}
                  />
                )}

                {/* Active Glowing Reticle / Interactive Draggable Thumb */}
                <div
                  className={`absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2 border-2 flex items-center justify-center transition-transform duration-150 ease-out will-change-transform ${
                    canInteract
                      ? `w-9 h-8 sm:w-10 sm:h-8 bg-[var(--theme-bg-panel)] ${thumbScaleClass}`
                      : `w-6 h-3.5 ${isFoamActive ? 'bg-[#10061B]' : 'bg-[#050C1B]'}`
                  }`}
                  style={{
                    borderColor: isDragging ? '#FFFFFF' : activeAccent,
                    background: canInteract
                      ? isDragging
                        ? `linear-gradient(180deg, rgba(${spr}, ${spg}, ${spb}, 0.42) 0%, var(--theme-bg-panel) 50%, rgba(${ssr}, ${ssg}, ${ssb}, 0.36) 100%)`
                        : `linear-gradient(180deg, rgba(${spr}, ${spg}, ${spb}, 0.24) 0%, var(--theme-bg-panel) 50%, rgba(${spr}, ${spg}, ${spb}, 0.16) 100%)`
                      : undefined,
                    boxShadow: canInteract
                      ? isDragging
                        ? `0 0 26px ${activeGlow}, 0 0 12px ${activeSecondaryGlow}, 0 0 6px #FFFFFF, inset 0 0 8px rgba(${spr}, ${spg}, ${spb}, 0.45)`
                        : `0 0 18px ${activeGlow}, 0 0 8px ${activeSecondaryGlow}, 0 0 3px rgba(255,255,255,0.85), 2px 2px 0 rgba(2, 6, 23, 0.92)`
                      : `0 0 14px ${activeGlow}, 0 0 4px #FFFFFF`,
                  }}
                >
                  {canInteract ? (
                    <div className="flex items-center justify-center gap-0.5 pointer-events-none select-none">
                      <span
                        aria-hidden="true"
                        className="w-[2px] h-3 opacity-60"
                        style={{ backgroundColor: activeLight }}
                      />
                      <span
                        aria-hidden="true"
                        className="font-mono-num text-base font-bold leading-none text-white drop-shadow-[0_0_6px_rgba(255,255,255,0.75)]"
                      >
                        ↕
                      </span>
                      <span
                        aria-hidden="true"
                        className="w-[2px] h-3 opacity-60"
                        style={{ backgroundColor: activeLight }}
                      />
                    </div>
                  ) : (
                    <div
                      className="w-4 h-[3px] animate-scale-node-pulse"
                      style={{ backgroundColor: '#FFFFFF' }}
                    />
                  )}

                  {/* Brief One-Shot Flash Fill inside Active Node */}
                  {shrinkBurstKey > 0 && (
                    <div
                      key={`node-flash-${shrinkBurstKey}`}
                      className="absolute inset-0 bg-white animate-scale-shrink-flash"
                    />
                  )}
                </div>

                {/* Left-Side Callout / Tooltip Box + Connector Arrow */}
                <div
                  className={`absolute right-full top-0 -translate-y-1/2 items-center pointer-events-none transition-opacity duration-150 ${
                    canInteract
                      ? showPopupTooltip
                        ? 'flex mr-0.5 sm:mr-1 opacity-100'
                        : 'hidden xl:flex mr-1 opacity-92'
                      : isTitleMenu
                      ? 'hidden xl:flex mr-1.5'
                      : 'hidden lg:flex mr-1.5'
                  }`}
                >
                  {/* Sharp Square Callout Frame */}
                  <div
                    className={`relative overflow-hidden border-2 px-2.5 py-2 backdrop-blur-md ${
                      canInteract
                        ? 'w-[176px] sm:w-[196px] xl:w-[194px] 2xl:w-[224px] bg-[var(--theme-bg-deep)]/88'
                        : isFoamActive
                        ? 'w-[144px] xl:w-[206px] bg-[#10061B]/95'
                        : 'w-[144px] xl:w-[206px] bg-[#050C1B]/95'
                    }`}
                    style={{
                      borderColor: isDragging ? '#FFFFFF' : activeAccent,
                      backgroundImage: isFoamActive
                        ? 'linear-gradient(to right, rgba(244, 114, 182, 0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(244, 114, 182, 0.06) 1px, transparent 1px)'
                        : `linear-gradient(to right, rgba(${spr}, ${spg}, ${spb}, 0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(${spr}, ${spg}, ${spb}, 0.06) 1px, transparent 1px)`,
                      backgroundSize: '12px 12px',
                      boxShadow: `0 0 22px ${activeGlow}, 3px 3px 0 rgba(2, 6, 23, 0.92)`,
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
                        {/* Header Line (TH / ZH / Lobby Preview) */}
                        <div
                          className="relative font-pixel text-[8px] xl:text-[9px] font-bold tracking-wider leading-tight flex items-center justify-between gap-1.5"
                          style={{ color: activeLight }}
                        >
                          <span className="flex items-center gap-1.5 min-w-0">
                            <span
                              aria-hidden="true"
                              className="w-1.5 h-1.5 shrink-0 animate-scale-callout-pulse"
                              style={{ backgroundColor: activeAccent }}
                            />
                            <span className="truncate">{hereHeading}</span>
                          </span>
                          {canInteract && (
                            <span className="font-mono-num text-[8px] text-slate-400 shrink-0 tabular-nums">
                              10^{expFormatted} M
                            </span>
                          )}
                        </div>

                        <div className="relative h-px w-full bg-slate-700/80 my-1" />
                      </>
                    )}

                    {/* Current Scale Value & Scientific Power / Lobby Reference Object */}
                    {canInteract ? (
                      <div className="relative flex items-center gap-2 min-w-0">
                        <div
                          className="w-8 h-8 shrink-0 flex items-center justify-center bg-slate-950/90 border"
                          style={{ borderColor: `rgba(${spr}, ${spg}, ${spb}, 0.55)` }}
                        >
                          <ScaleReferenceIcon unit={formattedScale.unit} className="w-5 h-5" />
                        </div>
                        <div className="min-w-0 flex-1 leading-tight space-y-0.5">
                          <div className="flex items-baseline justify-between gap-1.5">
                            <span className="font-mono-num text-xs xl:text-sm font-bold text-white tracking-tight tabular-nums whitespace-nowrap">
                              {formattedScale.shortText.toUpperCase()}
                            </span>
                            <span className="font-mono-num text-[8px] text-slate-400 whitespace-nowrap shrink-0">
                              {landmarkBand.rangeLabel}
                            </span>
                          </div>
                          <div
                            className="font-sans text-[10px] font-medium truncate"
                            style={{ color: activeLight }}
                          >
                            {landmarkShortName}
                          </div>
                        </div>
                      </div>
                    ) : (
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
                    )}
                  </div>

                  {/* Connector Line + Sharp Pixel Arrow pointing to Rail Node */}
                  <div className="flex items-center shrink-0">
                    <div
                      className="w-2 xl:w-4 h-[2px]"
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

          {/* Right-Side High-Contrast Unit Labels (Clickable in Lobby to jump directly to a scale) */}
          <div className="hidden sm:block relative h-full w-11 sm:w-12 ml-3">
            {milestones.map((m) => {
              const topPct = (m.orders / maxRulerExp) * 100;
              const passed = effectiveExp >= m.orders - 0.05;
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

              if (canInteract) {
                return (
                  <button
                    key={`label-${m.orders}`}
                    type="button"
                    onClick={() => handleMilestoneClick(m.orders)}
                    className="pointer-events-auto absolute left-0 -translate-y-1/2 font-pixel text-[9px] sm:text-[10px] font-bold tracking-wider leading-none whitespace-nowrap transition-[color,transform] duration-200 hover:scale-110 hover:text-white cursor-pointer py-1 px-0.5 text-left"
                    style={{
                      top: `${topPct}%`,
                      color: labelColor,
                      textShadow: passed
                        ? `0 0 10px ${activeGlow}, 0 1px 3px #020617`
                        : '0 1px 3px #020617, 0 0 6px rgba(2, 6, 23, 0.95)',
                    }}
                  >
                    {m.label}
                  </button>
                );
              }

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
