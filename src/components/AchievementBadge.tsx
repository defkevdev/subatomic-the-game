import React from 'react';
import { AchievementBranch, ApexTrophyId, Language, MilestoneTrophyId } from '../types/game';
import { AchievementMeta, APEX_TROPHIES, isApexTrophyId, MILESTONE_TROPHIES } from '../utils/progression';
import { QuantumTrophy } from './QuantumTrophy';

interface PixelRect {
  x: number;
  y: number;
  w: number;
  h: number;
  fill: string;
}

const BRANCH_BADGE_RECTS: Record<AchievementBranch, PixelRect[]> = {
  speed: [
    { x: 5, y: 2, w: 10, h: 2, fill: '#38BDF8' },
    { x: 3, y: 4, w: 14, h: 12, fill: '#082F49' },
    { x: 4, y: 5, w: 12, h: 10, fill: '#0284C7' },
    { x: 10, y: 4, w: 3, h: 4, fill: '#FFFFFF' },
    { x: 8, y: 8, w: 5, h: 2, fill: '#BAE6FD' },
    { x: 10, y: 10, w: 3, h: 4, fill: '#22D3EE' },
    { x: 8, y: 14, w: 3, h: 2, fill: '#FFFFFF' },
    { x: 5, y: 16, w: 10, h: 2, fill: '#38BDF8' },
  ],
  depth: [
    { x: 9, y: 2, w: 2, h: 2, fill: '#EDE9FE' },
    { x: 7, y: 4, w: 6, h: 3, fill: '#A855F7' },
    { x: 4, y: 7, w: 12, h: 6, fill: '#6D28D9' },
    { x: 7, y: 8, w: 6, h: 4, fill: '#34D399' },
    { x: 9, y: 9, w: 2, h: 2, fill: '#FFFFFF' },
    { x: 7, y: 13, w: 6, h: 3, fill: '#A855F7' },
    { x: 9, y: 16, w: 2, h: 2, fill: '#FACC15' },
  ],
  collector: [
    { x: 4, y: 4, w: 12, h: 12, fill: '#831843' },
    { x: 5, y: 5, w: 4, h: 10, fill: '#FCE7F3' },
    { x: 11, y: 5, w: 4, h: 10, fill: '#FBCFE8' },
    { x: 9, y: 4, w: 2, h: 12, fill: '#FACC15' },
    { x: 6, y: 7, w: 2, h: 2, fill: '#EC4899' },
    { x: 12, y: 7, w: 2, h: 2, fill: '#EC4899' },
    { x: 6, y: 11, w: 2, h: 2, fill: '#A855F7' },
    { x: 12, y: 11, w: 2, h: 2, fill: '#A855F7' },
  ],
  secret: [
    { x: 5, y: 2, w: 10, h: 2, fill: '#FACC15' },
    { x: 3, y: 4, w: 14, h: 12, fill: '#4C1D95' },
    { x: 5, y: 6, w: 10, h: 8, fill: '#0F172A' },
    { x: 9, y: 7, w: 2, h: 2, fill: '#FACC15' },
    { x: 7, y: 9, w: 6, h: 2, fill: '#FFFFFF' },
    { x: 9, y: 11, w: 2, h: 2, fill: '#F472B6' },
    { x: 5, y: 16, w: 10, h: 2, fill: '#FACC15' },
  ],
};

const SECRET_LOCKED_RECTS: PixelRect[] = [
  { x: 4, y: 2, w: 12, h: 2, fill: '#334155' },
  { x: 3, y: 4, w: 14, h: 12, fill: '#0F172A' },
  { x: 4, y: 5, w: 12, h: 10, fill: '#1E293B' },
  // Pixel "?" question mark
  { x: 7, y: 6, w: 6, h: 2, fill: '#94A3B8' },
  { x: 11, y: 8, w: 2, h: 2, fill: '#94A3B8' },
  { x: 9, y: 10, w: 3, h: 2, fill: '#94A3B8' },
  { x: 9, y: 13, w: 2, h: 2, fill: '#CBD5E1' },
  { x: 4, y: 16, w: 12, h: 2, fill: '#334155' },
];

/**
 * Generates standalone crisp-pixel SVG markup for Achievement badges on Canvas PNG.
 */
export function getAchievementBadgeSvgMarkup(
  branch: AchievementBranch,
  pixelSize = 68,
  isSecret = false,
  unlocked = true
): string {
  const rects = isSecret && !unlocked ? SECRET_LOCKED_RECTS : BRANCH_BADGE_RECTS[branch];
  const rectSvg = rects
    .map((r) => `<rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" fill="${r.fill}"/>`)
    .join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${pixelSize}" height="${pixelSize}" viewBox="0 0 20 20" shape-rendering="crispEdges">${rectSvg}</svg>`;
}

interface AchievementBadgeProps {
  branch: AchievementBranch;
  unlocked: boolean;
  isSecret?: boolean;
  accentColor?: string;
  className?: string;
}

export const AchievementBadge: React.FC<AchievementBadgeProps> = ({
  branch,
  unlocked,
  isSecret = false,
  accentColor,
  className = 'w-10 h-10',
}) => {
  const rects = isSecret && !unlocked ? SECRET_LOCKED_RECTS : BRANCH_BADGE_RECTS[branch];
  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 ${className} ${
        unlocked ? '' : 'opacity-45 grayscale'
      }`}
      style={
        unlocked && accentColor
          ? { filter: `drop-shadow(0 0 6px ${accentColor}66)` }
          : undefined
      }
    >
      <svg
        viewBox="0 0 20 20"
        shapeRendering="crispEdges"
        className="w-full h-full"
        aria-hidden="true"
      >
        {rects.map((r, idx) => (
          <rect key={idx} x={r.x} y={r.y} width={r.w} height={r.h} fill={r.fill} />
        ))}
      </svg>
    </div>
  );
};

export interface ProgressionToastItem {
  key: string;
  kind: 'achievement' | 'trophy';
  titleTh: string;
  titleEn: string;
  titleZh: string;
  subtitleTh: string;
  subtitleEn: string;
  subtitleZh: string;
  accentColor: string;
  expReward?: number;
  branch?: AchievementBranch;
  trophyId?: ApexTrophyId | MilestoneTrophyId;
}

export function buildAchievementToast(ach: AchievementMeta): ProgressionToastItem {
  return {
    key: `ach-${ach.id}-${Date.now()}`,
    kind: 'achievement',
    titleTh: ach.titleTh,
    titleEn: ach.titleEn,
    titleZh: ach.titleZh,
    subtitleTh: ach.descTh,
    subtitleEn: ach.descEn,
    subtitleZh: ach.descZh,
    accentColor: ach.accentColor,
    expReward: ach.expReward,
    branch: ach.branch,
  };
}

export function buildTrophyToast(
  trophyId: ApexTrophyId | MilestoneTrophyId
): ProgressionToastItem {
  const meta = isApexTrophyId(trophyId)
    ? APEX_TROPHIES[trophyId]
    : MILESTONE_TROPHIES[trophyId];
  return {
    key: `trophy-${trophyId}-${Date.now()}`,
    kind: 'trophy',
    titleTh: meta.titleTh,
    titleEn: meta.titleEn,
    titleZh: meta.titleZh,
    subtitleTh: meta.descTh,
    subtitleEn: meta.descEn,
    subtitleZh: meta.descZh,
    accentColor: meta.color,
    trophyId,
  };
}

interface AchievementToastStackProps {
  language: Language;
  toasts: ProgressionToastItem[];
}

export const AchievementToastStack: React.FC<AchievementToastStackProps> = ({
  language,
  toasts,
}) => {
  if (toasts.length === 0) return null;
  const th = language === 'th';
  const zh = language === 'zh';

  return (
    <div
      aria-live="polite"
      className="fixed bottom-4 right-4 z-50 flex flex-col gap-2.5 max-w-xs sm:max-w-sm w-full pointer-events-none px-2 sm:px-0"
    >
      {toasts.map((item) => (
        <div
          key={item.key}
          className="bg-[#060E1F]/95 border-2 px-3.5 py-2.5 flex items-center gap-3 shadow-[0_0_24px_rgba(2,6,23,0.95)] font-sans animate-bounce-subtle"
          style={{
            borderColor: item.accentColor,
            boxShadow: `0 0 18px ${item.accentColor}40, 4px 4px 0 rgba(2, 6, 23, 0.92)`,
          }}
        >
          <div className="shrink-0 bg-[#040814] border border-slate-700 p-1">
            {item.kind === 'trophy' && item.trophyId ? (
              <QuantumTrophy rankId={item.trophyId} className="w-9 h-9" />
            ) : (
              <AchievementBadge
                branch={item.branch ?? 'speed'}
                unlocked={true}
                accentColor={item.accentColor}
                className="w-9 h-9"
              />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <span
                className="font-pixel text-[10px] font-bold tracking-wider uppercase truncate"
                style={{ color: item.accentColor }}
              >
                {item.kind === 'trophy'
                  ? th
                    ? 'ปลดล็อกถ้วยรางวัลใหม่'
                    : zh
                    ? '解锁全新荣誉奖杯'
                    : 'TROPHY UNLOCKED'
                  : th
                  ? 'ปลดล็อกเหรียญตรา'
                  : zh
                  ? '解锁成就徽章'
                  : 'ACHIEVEMENT UNLOCKED'}
              </span>
              {typeof item.expReward === 'number' && item.expReward > 0 && (
                <span className="font-mono-num text-[11px] font-bold px-1.5 py-0.5 bg-[#0A182E] border border-[#FACC15]/70 text-[#FACC15] shrink-0">
                  +{item.expReward} EXP
                </span>
              )}
            </div>
            <div className="text-xs sm:text-sm font-bold text-white truncate mt-0.5">
              {th ? item.titleTh : zh ? item.titleZh : item.titleEn}
            </div>
            <div className="text-[11px] text-slate-300 line-clamp-1">
              {th ? item.subtitleTh : zh ? item.subtitleZh : item.subtitleEn}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};
