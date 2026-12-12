import { CATEGORIES, TIER_META } from '../data/prompts';
import { getQuantumTrophySvgMarkup } from '../components/QuantumTrophy';
import { GameMode, Language, PromptCategory, RoundResult } from '../types/game';
import { getQuantumRank, QuantumRankId } from './quantumRank';
import { formatQuantumScale } from './quantumScale';

export const SHARE_CARD_WIDTH = 1080;
export const SHARE_CARD_HEIGHT = 1350;

export interface ShareCardParams {
  language: Language;
  mode: GameMode;
  category: PromptCategory;
  results: RoundResult[];
  scaleExponent: number;
  totalPoints: number;
  shareUrl?: string;
}

export interface RenderedShareCard {
  blob: Blob;
  objectUrl: string;
  filename: string;
  rankId: QuantumRankId;
}

type Canvas2DContext = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;

async function ensureFontsLoaded(): Promise<void> {
  if (typeof document === 'undefined' || !('fonts' in document)) return;
  await Promise.allSettled([
    document.fonts.load('700 46px "Silkscreen"'),
    document.fonts.load('400 20px "Silkscreen"'),
    document.fonts.load('700 28px "Noto Sans Thai"'),
    document.fonts.load('700 28px "Noto Sans SC"'),
    document.fonts.load('600 22px "Plus Jakarta Sans"'),
    document.fonts.load('700 42px "JetBrains Mono"'),
  ]);
  await document.fonts.ready;
}

function loadTrophyImage(rankId: QuantumRankId, size = 216): Promise<HTMLImageElement> {
  const svgMarkup = getQuantumTrophySvgMarkup(rankId, size);
  const svgBlob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
  const blobUrl = URL.createObjectURL(svgBlob);

  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(blobUrl);
      resolve(img);
    };
    img.onerror = (err) => {
      URL.revokeObjectURL(blobUrl);
      reject(err);
    };
    img.src = blobUrl;
  });
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16) || 0;
  const g = parseInt(clean.slice(2, 4), 16) || 0;
  const b = parseInt(clean.slice(4, 6), 16) || 0;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function drawTruncatedCenteredText(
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

function drawTrophyStars(
  ctx: Canvas2DContext,
  cx: number,
  cy: number,
  rankId: QuantumRankId,
  primary: string,
  secondary: string
): void {
  if (
    rankId !== 'singularity' &&
    rankId !== 'quark_architect' &&
    rankId !== 'subatomic_explorer'
  ) {
    return;
  }

  const stars: Array<{ dx: number; dy: number; size: number; color: string; cross?: boolean }> = [
    { dx: -168, dy: -82, size: 6, color: primary, cross: true },
    { dx: 174, dy: -74, size: 6, color: '#FEF08A', cross: true },
    { dx: -195, dy: 28, size: 5, color: secondary },
    { dx: 192, dy: 42, size: 5, color: primary },
    { dx: -134, dy: 112, size: 4, color: '#38BDF8' },
    { dx: 142, dy: 108, size: 4, color: secondary },
    { dx: -95, dy: -136, size: 4, color: '#FEF08A' },
    { dx: 104, dy: -132, size: 4, color: primary },
    { dx: -214, dy: -26, size: 4, color: primary },
    { dx: 218, dy: -18, size: 4, color: '#38BDF8' },
  ];

  if (rankId === 'singularity') {
    stars.push(
      { dx: 0, dy: -164, size: 6, color: '#FEF08A', cross: true },
      { dx: -158, dy: 72, size: 5, color: '#FACC15' },
      { dx: 160, dy: -112, size: 5, color: '#C084FC' },
      { dx: -226, dy: 64, size: 4, color: '#FACC15' },
      { dx: 226, dy: 74, size: 4, color: '#F472B6' }
    );
  }

  for (const s of stars) {
    const sx = Math.round(cx + s.dx);
    const sy = Math.round(cy + s.dy);
    ctx.fillStyle = s.color;
    ctx.fillRect(sx - s.size / 2, sy - s.size / 2, s.size, s.size);
    if (s.cross) {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(sx - 1, sy - s.size - 2, 2, s.size * 2 + 4);
      ctx.fillRect(sx - s.size - 2, sy - 1, s.size * 2 + 4, 2);
    }
  }
}

function mapExponentToRulerRatio(scaleExponent: number): number {
  const safe = Math.max(0, scaleExponent);
  // 6 evenly spaced landmarks: 0 (1 km), 3 (1 m), 6 (1 mm), 9 (µm), 12 (1 nm), 14 (< 0.1 nm)
  const stops = [0, 3, 6, 9, 12, 14];
  if (safe >= stops[stops.length - 1]) return 1;
  for (let i = 0; i < stops.length - 1; i++) {
    const a = stops[i];
    const b = stops[i + 1];
    if (safe >= a && safe <= b) {
      const localT = (safe - a) / (b - a);
      return (i + localT) / (stops.length - 1);
    }
  }
  return 0;
}

export async function renderQuantumShareCard(
  params: ShareCardParams
): Promise<RenderedShareCard> {
  const { language, mode, category, results, scaleExponent, totalPoints, shareUrl } = params;
  const th = language === 'th';
  const zh = language === 'zh';
  const rank = getQuantumRank(totalPoints, results.length);
  const formatted = formatQuantumScale(scaleExponent);
  const catMeta = CATEGORIES.find((c) => c.id === category);
  const modeLabel =
    mode === 'event_horizon'
      ? zh
        ? '事件视界排位'
        : 'EVENT HORIZON RANKED'
      : mode === 'classic'
      ? zh
        ? '经典模式'
        : 'CLASSIC'
      : zh
      ? '量子泡沫'
      : 'QUANTUM FOAM';
  const catLabel = catMeta
    ? th
      ? catMeta.labelTh
      : zh
      ? catMeta.labelZh
      : catMeta.labelEn
    : zh
    ? '全尺度领域'
    : 'All Scales';

  const [trophyImg] = await Promise.all([loadTrophyImage(rank.id, 216), ensureFontsLoaded()]);

  const useOffscreen =
    typeof OffscreenCanvas !== 'undefined' &&
    typeof OffscreenCanvas.prototype.convertToBlob === 'function';

  const offscreen = useOffscreen
    ? new OffscreenCanvas(SHARE_CARD_WIDTH, SHARE_CARD_HEIGHT)
    : null;
  const htmlCanvas = offscreen ? null : document.createElement('canvas');
  if (htmlCanvas) {
    htmlCanvas.width = SHARE_CARD_WIDTH;
    htmlCanvas.height = SHARE_CARD_HEIGHT;
  }

  const ctx: Canvas2DContext | null = offscreen
    ? offscreen.getContext('2d')
    : htmlCanvas!.getContext('2d');

  if (!ctx) {
    throw new Error('Canvas 2D context is unavailable');
  }

  // 1. Deep Void Background
  ctx.fillStyle = '#050814';
  ctx.fillRect(0, 0, SHARE_CARD_WIDTH, SHARE_CARD_HEIGHT);

  const bgGlow = ctx.createRadialGradient(540, 340, 20, 540, 360, 740);
  bgGlow.addColorStop(0, hexToRgba(rank.color, 0.16));
  bgGlow.addColorStop(0.42, hexToRgba(rank.secondaryColor, 0.09));
  bgGlow.addColorStop(1, 'rgba(5, 8, 20, 0)');
  ctx.fillStyle = bgGlow;
  ctx.fillRect(0, 0, SHARE_CARD_WIDTH, SHARE_CARD_HEIGHT);

  // Subtle Quantum Grid
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.055)';
  ctx.lineWidth = 1;
  const gridStep = 45;
  for (let gx = 45; gx < SHARE_CARD_WIDTH; gx += gridStep) {
    ctx.beginPath();
    ctx.moveTo(gx, 36);
    ctx.lineTo(gx, SHARE_CARD_HEIGHT - 36);
    ctx.stroke();
  }
  for (let gy = 45; gy < SHARE_CARD_HEIGHT; gy += gridStep) {
    ctx.beginPath();
    ctx.moveTo(36, gy);
    ctx.lineTo(SHARE_CARD_WIDTH - 36, gy);
    ctx.stroke();
  }

  // Subtle ambient background star dust (deterministic)
  for (let i = 0; i < 48; i++) {
    const px = 64 + ((i * 197) % 952);
    const py = 64 + ((i * 313) % 1222);
    const size = i % 5 === 0 ? 3 : 2;
    ctx.fillStyle =
      i % 4 === 0
        ? hexToRgba(rank.color, 0.35)
        : i % 3 === 0
        ? 'rgba(56, 189, 248, 0.28)'
        : 'rgba(226, 232, 240, 0.18)';
    ctx.fillRect(px, py, size, size);
  }

  // Double Neon Frame + Pixel Corner Brackets
  const frameGrad = ctx.createLinearGradient(36, 36, SHARE_CARD_WIDTH - 36, SHARE_CARD_HEIGHT - 36);
  frameGrad.addColorStop(0, rank.color);
  frameGrad.addColorStop(0.5, rank.secondaryColor);
  frameGrad.addColorStop(1, rank.color);

  ctx.strokeStyle = frameGrad;
  ctx.lineWidth = 3;
  ctx.strokeRect(36, 36, SHARE_CARD_WIDTH - 72, SHARE_CARD_HEIGHT - 72);

  ctx.strokeStyle = hexToRgba(rank.secondaryColor, 0.42);
  ctx.lineWidth = 1.5;
  ctx.strokeRect(48, 48, SHARE_CARD_WIDTH - 96, SHARE_CARD_HEIGHT - 96);

  // Corner Pixel Accents
  ctx.fillStyle = rank.color;
  const corners = [
    [34, 34],
    [SHARE_CARD_WIDTH - 46, 34],
    [34, SHARE_CARD_HEIGHT - 46],
    [SHARE_CARD_WIDTH - 46, SHARE_CARD_HEIGHT - 46],
  ];
  for (const [cx0, cy0] of corners) {
    ctx.fillRect(cx0, cy0, 12, 12);
  }

  // 2. Header
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Chromatic pixel title shadow
  ctx.font = '700 46px "Silkscreen", monospace';
  ctx.fillStyle = '#FF3B7F';
  ctx.fillText('SUBATOMIC', 543, 108);
  ctx.fillStyle = '#38BDF8';
  ctx.fillText('SUBATOMIC', 538, 103);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText('SUBATOMIC', 540, 105);

  ctx.font = '700 17px "Silkscreen", monospace';
  ctx.fillStyle = '#38BDF8';
  ctx.fillText('QUANTUM SCALE TRIVIA', 540, 145);

  ctx.font = '600 20px "Plus Jakarta Sans", "Noto Sans Thai", "Noto Sans SC", sans-serif';
  ctx.fillStyle = '#94A3B8';
  drawTruncatedCenteredText(ctx, `${modeLabel}  •  ${catLabel}`, 540, 181, 860);

  // Subtle top divider
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(110, 208);
  ctx.lineTo(970, 208);
  ctx.stroke();

  // 3. Hero Trophy & Aura & Energy Rings
  const trophyCx = 540;
  const trophyCy = 342;

  const auraGrad = ctx.createRadialGradient(trophyCx, trophyCy, 12, trophyCx, trophyCy, 195);
  auraGrad.addColorStop(0, hexToRgba(rank.color, 0.42));
  auraGrad.addColorStop(0.45, hexToRgba(rank.secondaryColor, 0.22));
  auraGrad.addColorStop(1, 'rgba(5, 8, 20, 0)');
  ctx.fillStyle = auraGrad;
  ctx.beginPath();
  ctx.arc(trophyCx, trophyCy, 195, 0, Math.PI * 2);
  ctx.fill();

  if (rank.id !== 'decoherence') {
    // Outer quantum orbital ring
    ctx.save();
    ctx.strokeStyle = hexToRgba(rank.color, 0.55);
    ctx.lineWidth = 2.5;
    ctx.setLineDash([14, 10]);
    ctx.beginPath();
    ctx.arc(trophyCx, trophyCy, 146, 0, Math.PI * 2);
    ctx.stroke();

    // Inner secondary energy ring
    ctx.strokeStyle = hexToRgba(rank.secondaryColor, 0.65);
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 7]);
    ctx.beginPath();
    ctx.arc(trophyCx, trophyCy, 120, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // 4 orbital pixel nodes
    ctx.fillStyle = rank.color;
    const nodeAngles = [0.25, Math.PI / 2 + 0.25, Math.PI + 0.25, (3 * Math.PI) / 2 + 0.25];
    for (const ang of nodeAngles) {
      const nx = Math.round(trophyCx + Math.cos(ang) * 146);
      const ny = Math.round(trophyCy + Math.sin(ang) * 146);
      ctx.fillRect(nx - 4, ny - 4, 8, 8);
    }
  }

  // Extra pixel star burst for Subatomic Explorer and above
  drawTrophyStars(ctx, trophyCx, trophyCy, rank.id, rank.color, rank.secondaryColor);

  // Crisp pixel-art SVG Trophy rasterization (216x216 = 9x integer scale of 24x24)
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(trophyImg, trophyCx - 108, trophyCy - 108, 216, 216);
  ctx.restore();

  // Rank Title (EN + TH)
  ctx.font = '700 42px "Silkscreen", monospace';
  if (rank.id === 'singularity') {
    const titleGrad = ctx.createLinearGradient(250, 480, 830, 520);
    titleGrad.addColorStop(0, '#FACC15');
    titleGrad.addColorStop(0.5, '#FEF08A');
    titleGrad.addColorStop(1, '#C084FC');
    ctx.fillStyle = titleGrad;
  } else {
    ctx.fillStyle = rank.color;
  }
  ctx.save();
  ctx.shadowColor = hexToRgba(rank.color, 0.5);
  ctx.shadowBlur = 18;
  drawTruncatedCenteredText(ctx, rank.titleEn, 540, 502, 920);
  ctx.restore();

  ctx.font = '700 26px "Noto Sans Thai", "Noto Sans SC", "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = '#E2E8F0';
  drawTruncatedCenteredText(ctx, zh ? rank.titleZh : rank.titleTh, 540, 548, 880);

  // Final Scale Size + Comparison
  ctx.font = '700 44px "JetBrains Mono", "Noto Sans SC", monospace';
  ctx.fillStyle = '#FFFFFF';
  ctx.save();
  ctx.shadowColor = 'rgba(56, 189, 248, 0.45)';
  ctx.shadowBlur = 14;
  drawTruncatedCenteredText(ctx, zh ? formatted.fullTextZh : formatted.fullText, 540, 610, 900);
  ctx.restore();

  ctx.font = '600 22px "Noto Sans Thai", "Noto Sans SC", "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = '#38BDF8';
  drawTruncatedCenteredText(
    ctx,
    th ? formatted.comparisonTh : zh ? formatted.comparisonZh : formatted.comparisonEn,
    540,
    648,
    880
  );

  // 4. Rarest Discovery Spotlight Card
  const validRounds = results.filter((r) => r.matchedAnswer !== null);
  const bestRound = validRounds.reduce<RoundResult | null>((best, curr) => {
    if (!best) return curr;
    if (curr.points !== best.points) return curr.points > best.points ? curr : best;
    const currPct = curr.matchedAnswer?.sharePct ?? 100;
    const bestPct = best.matchedAnswer?.sharePct ?? 100;
    return currPct < bestPct ? curr : best;
  }, null);

  const boxX = 88;
  const boxY = 686;
  const boxW = 904;
  const boxH = 210;
  const bestTierMeta = bestRound ? TIER_META[bestRound.tier] : TIER_META.miss;

  ctx.save();
  ctx.fillStyle = '#0A152B';
  ctx.shadowColor = hexToRgba(bestTierMeta.color, 0.35);
  ctx.shadowBlur = 22;
  ctx.fillRect(boxX, boxY, boxW, boxH);
  ctx.restore();

  ctx.strokeStyle = hexToRgba(bestTierMeta.color, 0.85);
  ctx.lineWidth = 2;
  ctx.strokeRect(boxX, boxY, boxW, boxH);

  // Spotlight inner top highlight bar
  ctx.fillStyle = hexToRgba(bestTierMeta.color, 0.14);
  ctx.fillRect(boxX + 2, boxY + 2, boxW - 4, 46);

  ctx.font = '700 20px "Noto Sans Thai", "Noto Sans SC", "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = '#FACC15';
  drawTruncatedCenteredText(
    ctx,
    th
      ? '⚡ การค้นพบที่ลึกที่สุดของคุณ (RAREST ANSWER)'
      : zh
      ? '⚡ 你最稀有的发现 (RAREST ANSWER)'
      : '⚡ YOUR RAREST DISCOVERY (RAREST ANSWER)',
    540,
    boxY + 26,
    boxW - 48
  );

  if (bestRound && bestRound.matchedAnswer) {
    ctx.font = '700 34px "Plus Jakarta Sans", "Noto Sans Thai", "Noto Sans SC", sans-serif';
    ctx.fillStyle = '#FFFFFF';
    drawTruncatedCenteredText(ctx, bestRound.matchedAnswer.label, 540, boxY + 86, boxW - 64);

    ctx.font = '700 20px "Silkscreen", "JetBrains Mono", "Noto Sans SC", monospace';
    ctx.fillStyle = bestTierMeta.color;
    drawTruncatedCenteredText(
      ctx,
      `${(zh ? bestTierMeta.labelZh : bestTierMeta.labelEn.toUpperCase())}  •  +${bestRound.points} pts`,
      540,
      boxY + 132,
      boxW - 64
    );

    const sharePct = bestRound.matchedAnswer.sharePct;
    ctx.font = '500 21px "Noto Sans Thai", "Noto Sans SC", "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#CBD5E1';
    drawTruncatedCenteredText(
      ctx,
      th
        ? `"มีผู้สังเกตเพียง ${sharePct}% เท่านั้นที่นึกคำตอบนี้ออก!"`
        : zh
        ? `"仅 ${sharePct}% 的观测者想到了这个答案！"`
        : `"Only ${sharePct}% of observers thought of this answer!"`,
      540,
      boxY + 174,
      boxW - 56
    );
  } else {
    ctx.font = '700 28px "Noto Sans Thai", "Noto Sans SC", "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#94A3B8';
    drawTruncatedCenteredText(
      ctx,
      th
        ? 'ยังไม่พบการค้นพบที่ล็อกสเกลได้ในรอบนี้'
        : zh
        ? '本轮尚未锁定任何有效量子发现'
        : 'No locked quantum discoveries this round',
      540,
      boxY + 110,
      boxW - 64
    );
    ctx.font = '500 20px "Noto Sans Thai", "Noto Sans SC", "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#64748B';
    drawTruncatedCenteredText(
      ctx,
      th
        ? 'รีเซ็ตเครื่องเร่งอนุภาคแล้วลองตอบคำตอบที่คาดไม่ถึงในรอบถัดไป!'
        : zh
        ? '重置粒子对撞机，在下一局尝试出其不意的答案吧！'
        : 'Reset the collider and surface an unexpected pick next run!',
      540,
      boxY + 158,
      boxW - 64
    );
  }

  // 5. Visual Scale Bar & Quantum Orbs
  ctx.font = '700 16px "Silkscreen", monospace';
  ctx.fillStyle = '#94A3B8';
  ctx.fillText('QUANTUM SHRINKAGE SCALE', 540, 932);

  const barX = 128;
  const barW = 824;
  const barY = 972;
  const ratio = mapExponentToRulerRatio(scaleExponent);
  const progressW = Math.max(0, Math.round(barW * ratio));

  // Track background
  ctx.fillStyle = '#1E293B';
  ctx.fillRect(barX, barY, barW, 8);

  // Filled gradient track
  if (progressW > 0) {
    const barGrad = ctx.createLinearGradient(barX, barY, barX + barW, barY);
    barGrad.addColorStop(0, '#38BDF8');
    barGrad.addColorStop(0.45, '#A78BFA');
    barGrad.addColorStop(0.75, '#F472B6');
    barGrad.addColorStop(1, '#FACC15');
    ctx.fillStyle = barGrad;
    ctx.fillRect(barX, barY, progressW, 8);
  }

  // 6 landmark ticks
  const landmarks = ['1 km', '1 m', '1 mm', '1 µm', '1 nm', '< 0.1 nm'];
  ctx.font = '700 16px "JetBrains Mono", monospace';
  landmarks.forEach((label, idx) => {
    const lx = barX + (barW * idx) / (landmarks.length - 1);
    const reached = idx / (landmarks.length - 1) <= ratio + 0.005;
    ctx.fillStyle = reached ? '#FFFFFF' : '#475569';
    ctx.fillRect(Math.round(lx) - 2, barY - 5, 4, 18);
    ctx.fillStyle = reached ? '#E2E8F0' : '#64748B';
    ctx.fillText(label, lx, barY + 30);
  });

  // Glowing marker at player's reached scale
  const markerX = barX + progressW;
  ctx.save();
  ctx.fillStyle = rank.color;
  ctx.shadowColor = rank.color;
  ctx.shadowBlur = 16;
  ctx.beginPath();
  ctx.arc(markerX, barY + 4, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(markerX, barY + 4, 4.5, 0, Math.PI * 2);
  ctx.fill();

  // Quantum Orbs (Prompt-by-Prompt Results)
  const orbs = results.slice(0, 28);
  const perRow = orbs.length > 14 ? Math.ceil(orbs.length / 2) : Math.max(1, orbs.length);
  const rows: RoundResult[][] =
    orbs.length > 14 ? [orbs.slice(0, perRow), orbs.slice(perRow)] : [orbs];
  const orbRadius = orbs.length > 12 ? 12 : 16;
  const orbGap = orbs.length > 12 ? 38 : 52;
  const baseOrbY = rows.length === 2 ? 1068 : 1084;

  rows.forEach((rowItems, rowIdx) => {
    const rowWidth = (rowItems.length - 1) * orbGap;
    const startX = 540 - rowWidth / 2;
    const oy = baseOrbY + rowIdx * 36;

    rowItems.forEach((item, idx) => {
      const ox = startX + idx * orbGap;
      const orbColor = TIER_META[item.tier].color;

      ctx.save();
      ctx.fillStyle = orbColor;
      ctx.shadowColor = hexToRgba(orbColor, 0.7);
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.arc(ox, oy, orbRadius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Inner ring & crisp pixel highlight
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(ox, oy, orbRadius - 1, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
      ctx.fillRect(
        Math.round(ox - orbRadius * 0.42),
        Math.round(oy - orbRadius * 0.42),
        Math.max(3, Math.round(orbRadius * 0.35)),
        Math.max(3, Math.round(orbRadius * 0.35))
      );
    });
  });

  if (results.length > 28) {
    ctx.font = '700 14px "JetBrains Mono", monospace';
    ctx.fillStyle = '#94A3B8';
    ctx.fillText(`+${results.length - 28} more rounds`, 540, 1136);
  }

  // 6. Footer
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(110, 1166);
  ctx.lineTo(970, 1166);
  ctx.stroke();

  const topLabel = th ? rank.topPercentTh : zh ? rank.topPercentZh : rank.topPercentEn;
  const depthPrefix = th ? 'ระดับความลึก: ' : zh ? '深度评级: ' : 'Depth Rank: ';

  ctx.font = '700 24px "JetBrains Mono", monospace';
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(`TOTAL SCORE: ${totalPoints} pts`, 540, 1206);

  ctx.font = '700 22px "Noto Sans Thai", "Noto Sans SC", "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = rank.color;
  drawTruncatedCenteredText(ctx, `${depthPrefix}${topLabel}`, 540, 1244, 860);

  const rawUrl =
    shareUrl ||
    (typeof window !== 'undefined' ? window.location.origin : 'https://subatomic.app');
  const displayUrl = rawUrl.replace(/^https?:\/\//, '');

  ctx.font = '500 16px "JetBrains Mono", monospace';
  ctx.fillStyle = '#64748B';
  drawTruncatedCenteredText(ctx, `SUBATOMIC  •  Play at ${displayUrl}`, 540, 1284, 900);

  // Export PNG Blob
  const blob = offscreen
    ? await offscreen.convertToBlob({ type: 'image/png' })
    : await new Promise<Blob>((resolve, reject) => {
        htmlCanvas!.toBlob((b) => {
          if (b) resolve(b);
          else reject(new Error('Failed to encode share card PNG'));
        }, 'image/png');
      });

  const slug = rank.titleEn.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  return {
    blob,
    objectUrl: URL.createObjectURL(blob),
    filename: `subatomic-rank-${slug}.png`,
    rankId: rank.id,
  };
}
