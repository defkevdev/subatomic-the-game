import { getPixelAvatarSvgMarkup } from '../components/PixelAvatar';
import { getPixelFrameSvgMarkup } from '../components/PixelFrame';
import { getQuantumTrophySvgMarkup } from '../components/QuantumTrophy';
import { ALL_PROMPTS } from '../data/prompts';
import { Language, ResearcherProfile } from '../types/game';
import { getQuantumRank, QUANTUM_RANKS } from './quantumRank';
import { formatQuantumScale } from './quantumScale';
import {
  ALL_QUANTUM_RANK_ORDER,
  formatResearcherIdCode,
  getLevelStateFromTotalXp,
  getTitleMeta,
  MAX_RESEARCHER_LEVEL,
} from './researcherProfile';

const CARD_W = 1080;
const CARD_H = 1350;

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

  const [avatarImg, frameImg, trophyImgs] = await Promise.all([
    loadSvgImage(getPixelAvatarSvgMarkup(profile.selectedAvatar, 192)),
    loadSvgImage(getPixelFrameSvgMarkup(profile.selectedFrame, 256)),
    Promise.all(
      ALL_QUANTUM_RANK_ORDER.map((rId) =>
        loadSvgImage(getQuantumTrophySvgMarkup(rId, 72))
      )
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

  // 4. Core Stats 2x2 Grid
  const statsY = 502;
  const tileW = 442;
  const tileH = 114;
  const gap = 24;
  const startX = 86;

  const statTiles = [
    {
      label: th
        ? 'สเกลเล็กที่สุดที่เคยทำได้'
        : zh
        ? '历史最小到达尺度'
        : 'SMALLEST SCALE REACHED',
      value: bestExponent > 0 ? bestFmt.shortText : '1 km',
      color: '#38BDF8',
    },
    {
      label: th
        ? 'คำตอบระดับ Planck สะสม'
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
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const tx = startX + col * (tileW + gap);
    const ty = statsY + row * (tileH + gap);

    ctx.fillStyle = '#0A152B';
    ctx.fillRect(tx, ty, tileW, tileH);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
    ctx.lineWidth = 2;
    ctx.strokeRect(tx, ty, tileW, tileH);

    ctx.textAlign = 'left';
    ctx.font = '600 17px "Noto Sans Thai", "Noto Sans SC", "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#94A3B8';
    ctx.fillText(tile.label, tx + 22, ty + 34);

    ctx.font = '700 34px "JetBrains Mono", monospace';
    ctx.fillStyle = tile.color;
    drawTruncatedText(ctx, tile.value, tx + 22, ty + 78, tileW - 44);
  });

  // 5. Trophy Vault (All 7 Ranks)
  const vaultY = 790;
  ctx.textAlign = 'left';
  ctx.font = '700 20px "Silkscreen", "Noto Sans SC", monospace';
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(
    th
      ? 'TROPHY VAULT · ตู้ถ้วยรางวัล 7 แรงก์'
      : zh
      ? 'TROPHY VAULT · 7 段位荣誉陈列库'
      : 'TROPHY VAULT (7 QUANTUM RANKS)',
    86,
    vaultY
  );

  const vaultBoxY = vaultY + 24;
  const vaultBoxW = CARD_W - 172;
  const vaultBoxH = 220;
  ctx.fillStyle = '#0A152B';
  ctx.fillRect(86, vaultBoxY, vaultBoxW, vaultBoxH);
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
  ctx.lineWidth = 2;
  ctx.strokeRect(86, vaultBoxY, vaultBoxW, vaultBoxH);

  const slotW = vaultBoxW / 7;
  ALL_QUANTUM_RANK_ORDER.forEach((rId, idx) => {
    const rankInfo = QUANTUM_RANKS[rId];
    const unlocked = profile.unlockedRanks.includes(rId);
    const cx = 86 + slotW * idx + slotW / 2;
    const cy = vaultBoxY + 92;

    if (unlocked) {
      const rGlow = ctx.createRadialGradient(cx, cy, 4, cx, cy, 52);
      rGlow.addColorStop(0, hexToRgba(rankInfo.color, 0.32));
      rGlow.addColorStop(1, 'rgba(10, 21, 43, 0)');
      ctx.fillStyle = rGlow;
      ctx.beginPath();
      ctx.arc(cx, cy, 52, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.globalAlpha = unlocked ? 1 : 0.18;
    ctx.drawImage(trophyImgs[idx], Math.round(cx - 36), Math.round(cy - 36), 72, 72);
    ctx.restore();

    ctx.textAlign = 'center';
    ctx.font = '700 11px "Silkscreen", monospace';
    ctx.fillStyle = unlocked ? rankInfo.color : '#475569';
    drawTruncatedText(
      ctx,
      unlocked ? rankInfo.titleEn.replace('THE ', '') : 'LOCKED',
      cx,
      vaultBoxY + 168,
      slotW - 10
    );
  });

  // 6. Rarest Discovery Highlight + Footer
  const rareY = 1074;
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
      ? `✨ คลังคำตอบระดับตำนานที่ค้นพบ (${profile.rarestAnswers.length} รายการ)`
      : zh
      ? `✨ 稀有发现档案库 (${profile.rarestAnswers.length})`
      : `✨ RAREST DISCOVERIES ARCHIVE (${profile.rarestAnswers.length})`,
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
    1266,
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
