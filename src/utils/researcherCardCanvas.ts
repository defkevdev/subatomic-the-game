import { getAchievementBadgeSvgMarkup } from '../components/AchievementBadge';
import { getPixelAvatarSvgMarkup } from '../components/PixelAvatar';
import { getPixelFrameSvgMarkup } from '../components/PixelFrame';
import { getQuantumTrophySvgMarkup } from '../components/QuantumTrophy';
import { ALL_PROMPTS } from '../data/prompts';
import { Language, ResearcherProfile } from '../types/game';
import {
  ACHIEVEMENTS,
  ALL_TROPHY_ORDER,
  APEX_TROPHIES,
  isApexTrophyId,
  isApexTrophyUnlocked,
  isMilestoneTrophyId,
  isMilestoneTrophyUnlocked,
  MAX_TROPHY_COUNT,
  MILESTONE_TROPHIES,
} from './progression';
import { getQuantumRank, QUANTUM_RANKS, QuantumRankId } from './quantumRank';
import { formatQuantumScale } from './quantumScale';
import {
  formatResearcherIdCode,
  getLevelStateFromTotalXp,
  getTitleMeta,
  MAX_RESEARCHER_LEVEL,
} from './researcherProfile';
import { getLocalizedShowcaseLabels, getShowcaseItemMeta } from './showcase';

const CARD_W = 1080;
const CARD_H = 1480;

type Canvas2DContext = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;

async function ensureFontsLoaded(): Promise<void> {
  if (typeof document === 'undefined' || !('fonts' in document)) return;
  await Promise.allSettled([
    document.fonts.load('700 40px "Silkscreen"'),
    document.fonts.load('700 24px "Noto Sans Thai"'),
    document.fonts.load('700 24px "Noto Sans SC"'),
    document.fonts.load('600 20px "Plus Jakarta Sans"'),
    document.fonts.load('700 30px "JetBrains Mono"'),
  ]);
  await document.fonts.ready;
}

function loadSvgImage(svgMarkup: string): Promise<HTMLImageElement> {
  const blob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = (err) => {
      URL.revokeObjectURL(url);
      reject(err);
    };
    img.src = url;
  });
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16) || 56;
  const g = parseInt(clean.slice(2, 4), 16) || 189;
  const b = parseInt(clean.slice(4, 6), 16) || 248;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function drawTruncatedText(
  ctx: Canvas2DContext,
  text: string,
  x: number,
  y: number,
  maxWidth: number
): void {
  if (ctx.measureText(text).width <= maxWidth) {
    ctx.fillText(text, x, y);
    return;
  }
  let clipped = text;
  while (clipped.length > 1 && ctx.measureText(`${clipped}…`).width > maxWidth) {
    clipped = clipped.slice(0, -1);
  }
  ctx.fillText(`${clipped}…`, x, y);
}

export async function renderResearcherIdCardPng(
  profile: ResearcherProfile,
  language: Language
): Promise<{ blob: Blob; filename: string }> {
  const th = language === 'th';
  const zh = language === 'zh';
  const levelState = getLevelStateFromTotalXp(profile.xp);
  const titleMeta = getTitleMeta(profile.equippedTitle);
  const researcherCode = formatResearcherIdCode(profile.uid);
  const bestExponent = Math.max(
    profile.stats.bestClassicExponent,
    profile.stats.bestEndlessExponent
  );
  const bestFmt = formatQuantumScale(bestExponent);

  const showcaseIds = (profile.pinnedShowcase ?? []).slice(0, 3);
  const showcaseMetas = showcaseIds.map(getShowcaseItemMeta);

  const [avatarImg, frameImg, trophyImgs, showcaseImgs] = await Promise.all([
    loadSvgImage(getPixelAvatarSvgMarkup(profile.selectedAvatar, 192)),
    loadSvgImage(getPixelFrameSvgMarkup(profile.selectedFrame, 256)),
    Promise.all(
      ALL_TROPHY_ORDER.map((rId) =>
        loadSvgImage(getQuantumTrophySvgMarkup(rId, 68))
      )
    ),
    Promise.all(
      showcaseMetas.map(async (meta) => {
        if (!meta) return null;
        if (meta.kind === 'trophy' && meta.trophyId) {
          return loadSvgImage(getQuantumTrophySvgMarkup(meta.trophyId, 68));
        }
        if (meta.kind === 'achievement' && meta.branch) {
          return loadSvgImage(
            getAchievementBadgeSvgMarkup(meta.branch, 68, meta.branch === 'secret')
          );
        }
        return null;
      })
    ),
    ensureFontsLoaded(),
  ]);

  const useOffscreen =
    typeof OffscreenCanvas !== 'undefined' &&
    typeof OffscreenCanvas.prototype.convertToBlob === 'function';
  const offscreen = useOffscreen ? new OffscreenCanvas(CARD_W, CARD_H) : null;
  const htmlCanvas = offscreen ? null : document.createElement('canvas');
  if (htmlCanvas) {
    htmlCanvas.width = CARD_W;
    htmlCanvas.height = CARD_H;
  }

  const ctx = offscreen ? offscreen.getContext('2d') : htmlCanvas!.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context unavailable');
  }

  // 1. Dark Void Background & Quantum Grid
  ctx.fillStyle = '#050814';
  ctx.fillRect(0, 0, CARD_W, CARD_H);

  const glow = ctx.createRadialGradient(540, 260, 20, 540, 320, 720);
  glow.addColorStop(0, hexToRgba(titleMeta.accentColor, 0.16));
  glow.addColorStop(0.5, 'rgba(56, 189, 248, 0.08)');
  glow.addColorStop(1, 'rgba(5, 8, 20, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, CARD_W, CARD_H);

  ctx.strokeStyle = 'rgba(56, 189, 248, 0.05)';
  ctx.lineWidth = 1;
  for (let gx = 45; gx < CARD_W; gx += 45) {
    ctx.beginPath();
    ctx.moveTo(gx, 36);
    ctx.lineTo(gx, CARD_H - 36);
    ctx.stroke();
  }
  for (let gy = 45; gy < CARD_H; gy += 45) {
    ctx.beginPath();
    ctx.moveTo(36, gy);
    ctx.lineTo(CARD_W - 36, gy);
    ctx.stroke();
  }

  // Neon Double Frame
  ctx.strokeStyle = titleMeta.accentColor;
  ctx.lineWidth = 3;
  ctx.strokeRect(36, 36, CARD_W - 72, CARD_H - 72);
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(48, 48, CARD_W - 96, CARD_H - 96);

  // Corner Squares
  ctx.fillStyle = titleMeta.accentColor;
  for (const [cx, cy] of [
    [34, 34],
    [CARD_W - 46, 34],
    [34, CARD_H - 46],
    [CARD_W - 46, CARD_H - 46],
  ]) {
    ctx.fillRect(cx, cy, 12, 12);
  }

  // 2. ID Card Header Banner
  ctx.fillStyle = '#0B172B';
  ctx.fillRect(68, 72, CARD_W - 136, 92);
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
  ctx.lineWidth = 2;
  ctx.strokeRect(68, 72, CARD_W - 136, 92);

  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = '700 28px "Silkscreen", monospace';
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText('SUBATOMIC LABS', 98, 106);

  ctx.font = '700 15px "Silkscreen", monospace';
  ctx.fillStyle = '#38BDF8';
  ctx.fillText('QUANTUM RESEARCHER CLEARANCE PASS', 98, 138);

  ctx.textAlign = 'right';
  ctx.font = '700 24px "JetBrains Mono", monospace';
  ctx.fillStyle = titleMeta.accentColor;
  ctx.fillText(`ID: ${researcherCode}`, CARD_W - 98, 108);
  ctx.font = '700 16px "JetBrains Mono", monospace';
  ctx.fillStyle = '#94A3B8';
  ctx.fillText(`LV. ${levelState.level} / ${MAX_RESEARCHER_LEVEL}`, CARD_W - 98, 138);

  // 3. Avatar + Frame + Profile Identity Section
  const frameX = 86;
  const frameY = 204;
  const frameSize = 256;
  const avatarInset = 32; // 4/32 * 256 = 32px

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(
    avatarImg,
    frameX + avatarInset,
    frameY + avatarInset,
    frameSize - avatarInset * 2,
    frameSize - avatarInset * 2
  );
  ctx.drawImage(frameImg, frameX, frameY, frameSize, frameSize);
  ctx.restore();

  const infoX = 374;
  const infoMaxW = 616;
  ctx.textAlign = 'left';

  ctx.font = '700 36px "Plus Jakarta Sans", "Noto Sans Thai", "Noto Sans SC", sans-serif';
  ctx.fillStyle = '#FFFFFF';
  drawTruncatedText(ctx, profile.displayName, infoX, 242, infoMaxW);

  if (titleMeta.id === 'chaos_void') {
    const titleText = th
      ? `${titleMeta.titleTh} · ${titleMeta.titleEn}`
      : zh
      ? `${titleMeta.titleZh} · ${titleMeta.titleEn}`
      : titleMeta.titleEn;
    ctx.save();
    ctx.fillStyle = '#010A04';
    ctx.fillRect(infoX, 268, Math.min(infoMaxW, 560), 44);
    const matrixGlow = ctx.createRadialGradient(
      infoX + 180,
      290,
      10,
      infoX + 180,
      290,
      280
    );
    matrixGlow.addColorStop(0, 'rgba(0, 255, 102, 0.28)');
    matrixGlow.addColorStop(1, 'rgba(1, 10, 4, 0)');
    ctx.fillStyle = matrixGlow;
    ctx.fillRect(infoX, 268, Math.min(infoMaxW, 560), 44);
    ctx.strokeStyle = '#00FF66';
    ctx.lineWidth = 2;
    ctx.strokeRect(infoX, 268, Math.min(infoMaxW, 560), 44);
    ctx.font = '700 20px "Orbitron", "Noto Sans Thai", "Noto Sans SC", "JetBrains Mono", monospace';
    ctx.fillStyle = '#ECFDF5';
    ctx.shadowColor = 'rgba(0, 255, 102, 0.85)';
    ctx.shadowBlur = 12;
    drawTruncatedText(ctx, titleText, infoX + 14, 290, Math.min(infoMaxW, 560) - 28);
    ctx.restore();
  } else if (titleMeta.id === 'gratitude_gold') {
    const titleText = th
      ? `${titleMeta.titleTh} · ${titleMeta.titleEn}`
      : zh
      ? `${titleMeta.titleZh} · ${titleMeta.titleEn}`
      : titleMeta.titleEn;
    const boxW = Math.min(infoMaxW, 560);
    ctx.save();
    ctx.fillStyle = '#181103';
    ctx.fillRect(infoX, 268, boxW, 44);
    const goldBg = ctx.createLinearGradient(infoX, 268, infoX + boxW, 312);
    goldBg.addColorStop(0, 'rgba(202, 138, 4, 0.28)');
    goldBg.addColorStop(0.5, 'rgba(254, 240, 138, 0.2)');
    goldBg.addColorStop(1, 'rgba(180, 83, 9, 0.28)');
    ctx.fillStyle = goldBg;
    ctx.fillRect(infoX, 268, boxW, 44);
    ctx.strokeStyle = '#FDE047';
    ctx.lineWidth = 2;
    ctx.strokeRect(infoX, 268, boxW, 44);
    const goldText = ctx.createLinearGradient(infoX + 14, 268, infoX + boxW - 14, 312);
    goldText.addColorStop(0, '#FACC15');
    goldText.addColorStop(0.5, '#FEF9C3');
    goldText.addColorStop(1, '#FDE047');
    ctx.font = '700 20px "Noto Sans Thai", "Noto Sans SC", "JetBrains Mono", monospace';
    ctx.fillStyle = goldText;
    ctx.shadowColor = 'rgba(250, 204, 21, 0.85)';
    ctx.shadowBlur = 12;
    drawTruncatedText(ctx, titleText, infoX + 14, 290, boxW - 28);
    ctx.restore();
  } else if (titleMeta.id === 'christmas_2027_title') {
    const titleText = th
      ? `${titleMeta.titleTh} · ${titleMeta.titleEn}`
      : zh
      ? `${titleMeta.titleZh} · ${titleMeta.titleEn}`
      : titleMeta.titleEn;
    const boxW = Math.min(infoMaxW, 540);
    ctx.save();
    ctx.fillStyle = '#071A14';
    ctx.fillRect(infoX, 268, boxW, 42);
    ctx.strokeStyle = 'rgba(52, 211, 153, 0.55)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(infoX, 268, boxW, 42);
    ctx.fillStyle = '#EF4444';
    ctx.fillRect(infoX, 268, 4, 42);
    ctx.font = '600 18px "Noto Sans Thai", "Noto Sans SC", "JetBrains Mono", monospace';
    ctx.fillStyle = '#D1FAE5';
    drawTruncatedText(ctx, titleText, infoX + 14, 289, boxW - 28);
    ctx.restore();
  } else if (titleMeta.isMilestone) {
    const titleText = th
      ? `${titleMeta.titleTh} · ${titleMeta.titleEn}`
      : zh
      ? `${titleMeta.titleZh} · ${titleMeta.titleEn}`
      : titleMeta.titleEn;
    const styleMap: Record<string, { bg: string; border: string; c1: string; c2: string }> = {
      quantum_collector: { bg: '#0B1220', border: 'rgba(148,163,184,0.45)', c1: '#E2E8F0', c2: '#CBD5E1' },
      tachyon_sprinter: { bg: '#061322', border: 'rgba(56,189,248,0.4)', c1: '#7DD3FC', c2: '#BAE6FD' },
      polyglot_explorer: { bg: '#06171A', border: 'rgba(45,212,191,0.4)', c1: '#6EE7B7', c2: '#67E8F9' },
      foam_survivor: { bg: '#160A20', border: 'rgba(232,121,249,0.4)', c1: '#E879F9', c2: '#F0ABFC' },
      horizon_tactician: { bg: '#191308', border: 'rgba(251,191,36,0.35)', c1: '#FDE68A', c2: '#F5DEB3' },
      abyssal_seeker: { bg: '#090B24', border: 'rgba(129,140,248,0.45)', c1: '#A5B4FC', c2: '#C4B5FD' },
      relativistic_master: { bg: '#090F22', border: 'rgba(56,189,248,0.45)', c1: '#7DD3FC', c2: '#A78BFA' },
      event_horizon_breaker: { bg: '#1A0D0A', border: 'rgba(251,146,60,0.45)', c1: '#FDBA74', c2: '#FCA5A5' },
      atomic_encyclopedia: { bg: '#07131A', border: 'rgba(110,231,183,0.45)', c1: '#A5B4FC', c2: '#6EE7B7' },
      unbroken_singularity: { bg: '#100920', border: 'rgba(196,181,253,0.5)', c1: '#C4B5FD', c2: '#5EEAD4' },
    };
    const st = styleMap[titleMeta.id] ?? styleMap.quantum_collector;
    const boxW = Math.min(infoMaxW, 540);
    ctx.save();
    ctx.fillStyle = st.bg;
    ctx.fillRect(infoX, 270, boxW, 38);
    ctx.strokeStyle = st.border;
    ctx.lineWidth = 1;
    ctx.strokeRect(infoX, 270, boxW, 38);
    const tGrad = ctx.createLinearGradient(infoX + 12, 270, infoX + boxW - 12, 308);
    tGrad.addColorStop(0, st.c1);
    tGrad.addColorStop(1, st.c2);
    ctx.font = '700 19px "Noto Sans Thai", "Noto Sans SC", "JetBrains Mono", monospace';
    ctx.fillStyle = tGrad;
    drawTruncatedText(ctx, titleText, infoX + 12, 290, boxW - 24);
    ctx.restore();
  } else {
    ctx.font = '700 22px "Noto Sans Thai", "Noto Sans SC", "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = titleMeta.accentColor;
    drawTruncatedText(
      ctx,
      th
        ? `${titleMeta.titleTh} (${titleMeta.titleEn})`
        : zh
        ? `${titleMeta.titleZh} (${titleMeta.titleEn})`
        : titleMeta.titleEn,
      infoX,
      290,
      infoMaxW
    );
  }

  // Level & XP Progress Bar
  ctx.font = '700 20px "Silkscreen", monospace';
  ctx.fillStyle = '#FACC15';
  ctx.fillText(`LV. ${levelState.level} / ${MAX_RESEARCHER_LEVEL}`, infoX, 342);

  ctx.textAlign = 'right';
  ctx.font = '700 17px "JetBrains Mono", monospace';
  ctx.fillStyle = '#CBD5E1';
  ctx.fillText(
    levelState.isMaxLevel
      ? 'MAX LEVEL ACHIEVED'
      : `${levelState.currentLevelXp.toLocaleString()} / ${levelState.requiredForNext.toLocaleString()} XP`,
    CARD_W - 86,
    342
  );

  const xpBarW = CARD_W - 86 - infoX;
  const xpBarY = 368;
  ctx.fillStyle = '#0F172A';
  ctx.fillRect(infoX, xpBarY, xpBarW, 22);
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 2;
  ctx.strokeRect(infoX, xpBarY, xpBarW, 22);

  const fillW = Math.max(8, Math.round((xpBarW - 4) * (levelState.progressPct / 100)));
  const xpGrad = ctx.createLinearGradient(infoX, xpBarY, infoX + xpBarW, xpBarY);
  xpGrad.addColorStop(0, '#38BDF8');
  xpGrad.addColorStop(0.5, '#A855F7');
  xpGrad.addColorStop(1, '#FACC15');
  ctx.fillStyle = xpGrad;
  ctx.fillRect(infoX + 2, xpBarY + 2, fillW, 18);

  ctx.textAlign = 'left';
  ctx.font = '600 17px "JetBrains Mono", monospace';
  ctx.fillStyle = '#94A3B8';
  ctx.fillText(`TOTAL XP: ${profile.xp.toLocaleString()}`, infoX, 418);

  // 4. Pinned Showcase (3 slots)
  const showcaseY = 464;
  ctx.textAlign = 'left';
  ctx.font = '700 20px "Silkscreen", "Noto Sans SC", monospace';
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(
    th
      ? `HONOR SHOWCASE · ตู้โชว์เกียรติยศ (${showcaseIds.length}/3)`
      : zh
      ? `HONOR SHOWCASE · 专属荣誉展柜 (${showcaseIds.length}/3)`
      : `HONOR SHOWCASE (${showcaseIds.length}/3)`,
    86,
    showcaseY
  );

  ctx.textAlign = 'right';
  ctx.font = '700 15px "JetBrains Mono", monospace';
  ctx.fillStyle = '#FACC15';
  ctx.fillText(
    th ? 'PINNED TROPHIES & MEDALS' : zh ? '置顶荣誉奖杯与成就' : 'PINNED TROPHIES & MEDALS',
    CARD_W - 86,
    showcaseY
  );

  const showcaseBoxY = showcaseY + 22;
  const showcaseBoxW = CARD_W - 172; // 908
  const showcaseSlotGap = 16;
  const showcaseSlotW = Math.floor((showcaseBoxW - 2 * showcaseSlotGap) / 3); // 292
  const showcaseSlotH = 106;

  for (let sIdx = 0; sIdx < 3; sIdx++) {
    const sX = 86 + sIdx * (showcaseSlotW + showcaseSlotGap);
    const sY = showcaseBoxY;
    const meta = showcaseMetas[sIdx];
    const sImg = showcaseImgs[sIdx];
    const sLabels = meta ? getLocalizedShowcaseLabels(meta, language) : null;

    if (meta && sImg && sLabels) {
      ctx.fillStyle = '#071226';
      ctx.fillRect(sX, sY, showcaseSlotW, showcaseSlotH);
      ctx.strokeStyle = meta.accentColor;
      ctx.lineWidth = 2.5;
      ctx.strokeRect(sX, sY, showcaseSlotW, showcaseSlotH);

      // Subtle glow behind icon
      const rGlow = ctx.createRadialGradient(sX + 44, sY + 53, 4, sX + 44, sY + 53, 42);
      rGlow.addColorStop(0, hexToRgba(meta.accentColor, 0.35));
      rGlow.addColorStop(1, 'rgba(7, 18, 38, 0)');
      ctx.fillStyle = rGlow;
      ctx.beginPath();
      ctx.arc(sX + 44, sY + 53, 42, 0, Math.PI * 2);
      ctx.fill();

      // Draw SVG Icon
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(sImg, sX + 12, sY + 21, 64, 64);
      ctx.restore();

      // Texts
      ctx.textAlign = 'left';
      ctx.font = '700 11px "Silkscreen", monospace';
      ctx.fillStyle = meta.accentColor;
      drawTruncatedText(ctx, sLabels.rarity, sX + 88, sY + 34, showcaseSlotW - 98);

      ctx.font = '700 18px "Plus Jakarta Sans", "Noto Sans Thai", "Noto Sans SC", sans-serif';
      ctx.fillStyle = '#FFFFFF';
      drawTruncatedText(ctx, sLabels.shortTitle, sX + 88, sY + 62, showcaseSlotW - 98);

      ctx.font = '500 13px "Noto Sans Thai", "Noto Sans SC", "Plus Jakarta Sans", sans-serif';
      ctx.fillStyle = '#94A3B8';
      drawTruncatedText(ctx, sLabels.desc, sX + 88, sY + 86, showcaseSlotW - 98);
    } else {
      ctx.fillStyle = '#060D1A';
      ctx.fillRect(sX, sY, showcaseSlotW, showcaseSlotH);
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([6, 6]);
      ctx.strokeRect(sX, sY, showcaseSlotW, showcaseSlotH);
      ctx.setLineDash([]);

      ctx.textAlign = 'center';
      ctx.font = '700 11px "Silkscreen", monospace';
      ctx.fillStyle = '#64748B';
      ctx.fillText(`SLOT ${sIdx + 1}`, sX + showcaseSlotW / 2, sY + 44);

      ctx.font = '700 15px "Plus Jakarta Sans", "Noto Sans Thai", "Noto Sans SC", sans-serif';
      ctx.fillStyle = '#94A3B8';
      ctx.fillText(
        th ? '+ เลือกโชว์' : zh ? '+ 选择展示' : '+ EMPTY SLOT',
        sX + showcaseSlotW / 2,
        sY + 74
      );
    }
  }

  // 5. Core Stats Strip (4 columns row)
  const statsY = 616;
  const statBoxW = CARD_W - 172; // 908
  const statColGap = 16;
  const statColW = Math.floor((statBoxW - 3 * statColGap) / 4); // 215
  const statColH = 112;

  const statTiles = [
    {
      label: th
        ? 'สเกลเล็กที่สุดที่ทำได้'
        : zh
        ? '历史最小到达尺度'
        : 'SMALLEST SCALE REACHED',
      value: bestExponent > 0 ? bestFmt.shortText : '1 km',
      color: '#38BDF8',
    },
    {
      label: th
        ? 'คำตอบ Planck สะสม'
        : zh
        ? '累计普朗克命中数'
        : 'TOTAL PLANCK HITS',
      value: `${profile.stats.totalPlanckHits}`,
      color: '#FACC15',
    },
    {
      label: th ? 'จำนวนรอบที่ทดลอง' : zh ? '累计实验局数' : 'TOTAL EXPERIMENTS',
      value: `${profile.stats.totalRuns}`,
      color: '#F472B6',
    },
    {
      label: th ? 'โจทย์ที่ค้นพบในคลัง' : zh ? '题库探索进度' : 'PROMPTS EXPLORED',
      value: `${profile.seenPromptIds.length} / ${ALL_PROMPTS.length}`,
      color: '#10B981',
    },
  ];

  statTiles.forEach((tile, idx) => {
    const tx = 86 + idx * (statColW + statColGap);
    const ty = statsY;

    ctx.fillStyle = '#0A152B';
    ctx.fillRect(tx, ty, statColW, statColH);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
    ctx.lineWidth = 2;
    ctx.strokeRect(tx, ty, statColW, statColH);

    ctx.textAlign = 'left';
    ctx.font = '600 15px "Noto Sans Thai", "Noto Sans SC", "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#94A3B8';
    drawTruncatedText(ctx, tile.label, tx + 16, ty + 32, statColW - 32);

    ctx.font = '700 30px "JetBrains Mono", monospace';
    ctx.fillStyle = tile.color;
    drawTruncatedText(ctx, tile.value, tx + 16, ty + 76, statColW - 32);
  });

  // 6. Trophy Vault (All 24 Trophies: 7 Quantum Ranks + 10 Milestone Trophies + 7 Apex Trophies)
  const unlockedTrophyCount = ALL_TROPHY_ORDER.filter((tId) =>
    isApexTrophyId(tId)
      ? isApexTrophyUnlocked(tId, profile)
      : isMilestoneTrophyId(tId)
      ? isMilestoneTrophyUnlocked(tId, profile)
      : profile.unlockedRanks.includes(tId)
  ).length;
  const achUnlockedSet = new Set<string>(profile.unlockedAchievements ?? []);
  for (const ach of ACHIEVEMENTS) {
    if (ach.isConditionMet(profile)) achUnlockedSet.add(ach.id);
  }

  const vaultY = 756;
  ctx.textAlign = 'left';
  ctx.font = '700 20px "Silkscreen", "Noto Sans SC", monospace';
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(
    th
      ? `TROPHY VAULT · ถ้วยรางวัล (${unlockedTrophyCount}/${MAX_TROPHY_COUNT})`
      : zh
      ? `TROPHY VAULT · 荣誉陈列柜 (${unlockedTrophyCount}/${MAX_TROPHY_COUNT})`
      : `TROPHY VAULT (${unlockedTrophyCount}/${MAX_TROPHY_COUNT})`,
    86,
    vaultY
  );

  ctx.textAlign = 'right';
  ctx.font = '700 16px "JetBrains Mono", monospace';
  ctx.fillStyle = '#38BDF8';
  ctx.fillText(
    th
      ? `ACHIEVEMENTS: ${achUnlockedSet.size}/20`
      : zh
      ? `成就徽章: ${achUnlockedSet.size}/20`
      : `MEDALS: ${achUnlockedSet.size}/20`,
    CARD_W - 86,
    vaultY
  );

  const vaultBoxY = vaultY + 24;
  const vaultBoxW = CARD_W - 172;
  const vaultBoxH = 360;
  ctx.fillStyle = '#0A152B';
  ctx.fillRect(86, vaultBoxY, vaultBoxW, vaultBoxH);
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
  ctx.lineWidth = 2;
  ctx.strokeRect(86, vaultBoxY, vaultBoxW, vaultBoxH);

  // Subtle horizontal dividers for 3 rows x 8 cols (24 trophies)
  const rows = 3;
  const cols = 8;
  const rowH = vaultBoxH / rows;
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
  ctx.lineWidth = 1;
  for (let r = 1; r < rows; r++) {
    ctx.beginPath();
    ctx.moveTo(106, vaultBoxY + rowH * r);
    ctx.lineTo(86 + vaultBoxW - 20, vaultBoxY + rowH * r);
    ctx.stroke();
  }

  const slotW = vaultBoxW / cols;
  ALL_TROPHY_ORDER.forEach((rId, idx) => {
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    const apex = isApexTrophyId(rId);
    const milestone = isMilestoneTrophyId(rId);
    const apexMeta = apex ? APEX_TROPHIES[rId] : null;
    const milestoneMeta = milestone ? MILESTONE_TROPHIES[rId] : null;
    const rankInfo = !apex && !milestone ? QUANTUM_RANKS[rId as QuantumRankId] : null;
    const unlocked = apex
      ? isApexTrophyUnlocked(rId, profile)
      : milestone
      ? isMilestoneTrophyUnlocked(rId, profile)
      : profile.unlockedRanks.includes(rId);
    const trophyColor = apexMeta
      ? apexMeta.color
      : milestoneMeta
      ? milestoneMeta.color
      : rankInfo!.color;
    const rawLabel = apexMeta
      ? apexMeta.titleEn
      : milestoneMeta
      ? milestoneMeta.titleEn
      : rankInfo!.titleEn.replace('THE ', '');

    const cx = 86 + slotW * col + slotW / 2;
    const cy = vaultBoxY + rowH * row + 48;

    if (unlocked && rId !== 'trophy_data_scribe' && rId !== 'decoherence') {
      const rGlow = ctx.createRadialGradient(cx, cy, 4, cx, cy, 34);
      rGlow.addColorStop(0, hexToRgba(trophyColor, milestone ? 0.18 : 0.3));
      rGlow.addColorStop(1, 'rgba(10, 21, 43, 0)');
      ctx.fillStyle = rGlow;
      ctx.beginPath();
      ctx.arc(cx, cy, 34, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.globalAlpha = unlocked ? 1 : 0.18;
    ctx.drawImage(trophyImgs[idx], Math.round(cx - 26), Math.round(cy - 26), 52, 52);
    ctx.restore();

    ctx.textAlign = 'center';
    ctx.font = '700 9px "Silkscreen", monospace';
    ctx.fillStyle = unlocked ? trophyColor : '#475569';
    drawTruncatedText(
      ctx,
      unlocked ? rawLabel : 'LOCKED',
      cx,
      vaultBoxY + rowH * row + 98,
      slotW - 8
    );
  });

  // 6. Rarest Discovery Highlight + Footer
  const rareY = 1188;
  ctx.fillStyle = '#0A152B';
  ctx.fillRect(86, rareY, vaultBoxW, 134);
  ctx.strokeStyle = 'rgba(250, 204, 21, 0.45)';
  ctx.lineWidth = 2;
  ctx.strokeRect(86, rareY, vaultBoxW, 134);

  ctx.textAlign = 'left';
  ctx.font = '700 18px "Noto Sans Thai", "Noto Sans SC", "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = '#FACC15';
  ctx.fillText(
    th
      ? `คลังคำตอบระดับตำนานที่ค้นพบ (${profile.rarestAnswers.length} รายการ)`
      : zh
      ? `稀有发现档案库 (${profile.rarestAnswers.length})`
      : `RAREST DISCOVERIES ARCHIVE (${profile.rarestAnswers.length})`,
    112,
    rareY + 34
  );

  const topRarest = profile.rarestAnswers.slice(0, 2);
  if (topRarest.length > 0) {
    const summaryText = topRarest
      .map((r) => `${r.answerLabel} (${r.sharePct}%)`)
      .join('   •   ');
    ctx.font = '700 24px "Plus Jakarta Sans", "Noto Sans Thai", "Noto Sans SC", sans-serif';
    ctx.fillStyle = '#FFFFFF';
    drawTruncatedText(ctx, summaryText, 112, rareY + 84, vaultBoxW - 48);
  } else {
    ctx.font = '500 20px "Noto Sans Thai", "Noto Sans SC", "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#64748B';
    ctx.fillText(
      th
        ? 'ตอบระดับ Quark-Gluon หรือ Planck Singularity เพื่อบันทึกลงคลัง!'
        : zh
        ? '答出“夸克胶子级”或“普朗克奇点”级答案即可收录至此档案！'
        : 'Score Quark-Gluon or Planck Singularity answers to log discoveries!',
      112,
      rareY + 84
    );
  }

  // Footer
  const origin =
    typeof window !== 'undefined'
      ? window.location.origin.replace(/^https?:\/\//, '')
      : 'subatomic.app';
  const highestRank = getQuantumRank(
    profile.highestTier === 'krillion' ? 100 : profile.highestTier === 'deep_cut' ? 85 : 30,
    1
  );
  ctx.textAlign = 'center';
  ctx.font = '500 16px "JetBrains Mono", monospace';
  ctx.fillStyle = '#64748B';
  drawTruncatedText(
    ctx,
    `SUBATOMIC LABS • ${researcherCode} • Peak: ${highestRank.titleEn} • ${origin}`,
    540,
    1388,
    920
  );

  const blob = offscreen
    ? await offscreen.convertToBlob({ type: 'image/png' })
    : await new Promise<Blob>((resolve, reject) => {
        htmlCanvas!.toBlob((b) => {
          if (b) resolve(b);
          else reject(new Error('Failed to export Researcher ID PNG'));
        }, 'image/png');
      });

  return {
    blob,
    filename: `subatomic-researcher-${researcherCode.replace('#', '').toLowerCase()}.png`,
  };
}
