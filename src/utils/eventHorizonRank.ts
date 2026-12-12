import { EventHorizonRankTier, RarityTier } from '../types/game';

export const EVENT_HORIZON_TIME_LIMIT_SEC = 15;
export const EVENT_HORIZON_QUESTION_COUNT = 20;
export const EVENT_HORIZON_COOLDOWN_MS = 12 * 60 * 60 * 1000; // 12 hours
export const EVENT_HORIZON_EXP_MULTIPLIER = 2.5;

export interface EventHorizonTierMeta {
  id: EventHorizonRankTier;
  tierIndex: number;
  nameEn: string;
  nameTh: string;
  nameZh: string;
  rpPerPhase: number;
  color: string;
  secondaryColor: string;
  borderClass: string;
  bgClass: string;
}

export const EVENT_HORIZON_TIERS: EventHorizonTierMeta[] = [
  {
    id: 'quark',
    tierIndex: 0,
    nameEn: 'QUARK',
    nameTh: 'ควาร์ก (QUARK)',
    nameZh: '夸克 (QUARK)',
    rpPerPhase: 100,
    color: '#38BDF8',
    secondaryColor: '#0284C7',
    borderClass: 'border-sky-400/70',
    bgClass: 'bg-sky-950/60',
  },
  {
    id: 'lepton',
    tierIndex: 1,
    nameEn: 'LEPTON',
    nameTh: 'เลปตอน (LEPTON)',
    nameZh: '轻子 (LEPTON)',
    rpPerPhase: 150,
    color: '#34D399',
    secondaryColor: '#059669',
    borderClass: 'border-emerald-400/70',
    bgClass: 'bg-emerald-950/60',
  },
  {
    id: 'hadron',
    tierIndex: 2,
    nameEn: 'HADRON',
    nameTh: 'แฮดรอน (HADRON)',
    nameZh: '强子 (HADRON)',
    rpPerPhase: 200,
    color: '#A78BFA',
    secondaryColor: '#7C3AED',
    borderClass: 'border-violet-400/75',
    bgClass: 'bg-violet-950/60',
  },
  {
    id: 'boson',
    tierIndex: 3,
    nameEn: 'BOSON',
    nameTh: 'โบซอน (BOSON)',
    nameZh: '玻色子 (BOSON)',
    rpPerPhase: 250,
    color: '#F472B6',
    secondaryColor: '#DB2777',
    borderClass: 'border-pink-400/75',
    bgClass: 'bg-pink-950/60',
  },
  {
    id: 'neutron_star',
    tierIndex: 4,
    nameEn: 'NEUTRON STAR',
    nameTh: 'ดาวนิวตรอน (NEUTRON STAR)',
    nameZh: '中子星 (NEUTRON STAR)',
    rpPerPhase: 300,
    color: '#FB923C',
    secondaryColor: '#EA580C',
    borderClass: 'border-orange-400/80',
    bgClass: 'bg-orange-950/60',
  },
  {
    id: 'singularity',
    tierIndex: 5,
    nameEn: 'SINGULARITY',
    nameTh: 'ซิงกูลาริตี (SINGULARITY)',
    nameZh: '奇点 (SINGULARITY)',
    rpPerPhase: 400,
    color: '#FACC15',
    secondaryColor: '#C084FC',
    borderClass: 'border-amber-400/90',
    bgClass: 'bg-amber-950/60',
  },
];

const ROMAN_PHASES = ['I', 'II', 'III'] as const;

export interface EventHorizonRankSnapshot {
  rankStep: number;
  tierMeta: EventHorizonTierMeta;
  tierId: EventHorizonRankTier;
  phase: 1 | 2 | 3; // 3 when in prestige star mode
  stars: number; // 0 for standard tiers, >= 1 for Singularity Stars
  isPrestige: boolean;
  rp: number;
  maxRp: number;
  progressPct: number;
  displayLabel: string; // e.g. "QUARK I" or "SINGULARITY ★ 2"
  shortBadgeLabel: string; // e.g. "QUARK I" or "★ 2"
  rankedSortScore: number;
}

export function getCapForRankStep(rankStep: number): number {
  const safeStep = Math.max(0, Math.floor(rankStep));
  if (safeStep < 18) {
    const tierIndex = Math.floor(safeStep / 3);
    return EVENT_HORIZON_TIERS[tierIndex].rpPerPhase;
  }
  const stars = safeStep - 17; // 18 -> Star 1 (500), 19 -> Star 2 (650), 20 -> Star 3 (800)
  return 500 + (stars - 1) * 150;
}

export function getEventHorizonRankSnapshot(
  rankStepInput: number,
  rpInput: number
): EventHorizonRankSnapshot {
  const rankStep = Math.max(0, Math.min(10000, Math.floor(Number(rankStepInput) || 0)));
  const maxRp = getCapForRankStep(rankStep);
  const rp = Math.max(0, Math.min(maxRp - 1, Math.floor(Number(rpInput) || 0)));

  if (rankStep < 18) {
    const tierIndex = Math.floor(rankStep / 3);
    const phase = ((rankStep % 3) + 1) as 1 | 2 | 3;
    const tierMeta = EVENT_HORIZON_TIERS[tierIndex];
    const roman = ROMAN_PHASES[phase - 1];
    return {
      rankStep,
      tierMeta,
      tierId: tierMeta.id,
      phase,
      stars: 0,
      isPrestige: false,
      rp,
      maxRp,
      progressPct: Math.min(100, Math.max(0, (rp / maxRp) * 100)),
      displayLabel: `${tierMeta.nameEn} ${roman}`,
      shortBadgeLabel: `${tierMeta.nameEn} ${roman}`,
      rankedSortScore: rankStep * 1_000_000 + rp,
    };
  }

  const stars = rankStep - 17;
  const tierMeta = EVENT_HORIZON_TIERS[5];
  return {
    rankStep,
    tierMeta,
    tierId: 'singularity',
    phase: 3,
    stars,
    isPrestige: true,
    rp,
    maxRp,
    progressPct: Math.min(100, Math.max(0, (rp / maxRp) * 100)),
    displayLabel: `SINGULARITY ★ ${stars}`,
    shortBadgeLabel: `SINGULARITY ★ ${stars}`,
    rankedSortScore: rankStep * 1_000_000 + rp,
  };
}

export type PromotionKind =
  | 'none'
  | 'phase_up'
  | 'rank_up'
  | 'star_up'
  | 'demote';

export interface RpTransitionResult {
  prevStep: number;
  prevRp: number;
  nextStep: number;
  nextRp: number;
  appliedDelta: number;
  promotionKind: PromotionKind;
}

export function applyEventHorizonRpDelta(
  currentStepInput: number,
  currentRpInput: number,
  rawDelta: number
): RpTransitionResult {
  const prevStep = Math.max(0, Math.min(10000, Math.floor(Number(currentStepInput) || 0)));
  const prevCap = getCapForRankStep(prevStep);
  const prevRp = Math.max(0, Math.min(prevCap - 1, Math.floor(Number(currentRpInput) || 0)));

  let step = prevStep;
  let rp = prevRp + Math.round(rawDelta);

  while (rp >= getCapForRankStep(step) && step < 10000) {
    rp -= getCapForRankStep(step);
    step += 1;
  }

  while (rp < 0) {
    if (step <= 0) {
      rp = 0;
      break;
    }
    step -= 1;
    rp += getCapForRankStep(step);
  }

  let promotionKind: PromotionKind = 'none';
  if (step > prevStep) {
    if (step >= 18) {
      promotionKind = 'star_up';
    } else if (Math.floor(step / 3) > Math.floor(prevStep / 3)) {
      promotionKind = 'rank_up';
    } else {
      promotionKind = 'phase_up';
    }
  } else if (step < prevStep) {
    promotionKind = 'demote';
  }

  const prevScore = prevStep * 1_000_000 + prevRp;
  const nextScore = step * 1_000_000 + rp;
  const appliedDelta = nextScore === prevScore && rawDelta < 0 && prevStep === 0 && prevRp === 0
    ? 0
    : Math.round(rawDelta);

  return {
    prevStep,
    prevRp,
    nextStep: step,
    nextRp: rp,
    appliedDelta,
    promotionKind,
  };
}

const EH_BASE_RP_BY_TIER: Record<Exclude<RarityTier, 'miss'>, number> = {
  plankton: 15,
  too_clever: 18,
  schooler: 24,
  rare: 32,
  deep_cut: 40,
  krillion: 50,
};

export interface EventHorizonRoundRpOutcome {
  rpDelta: number;
  speedMultiplier: number;
  speedLabel: string;
}

export function calculateEventHorizonRoundRp(params: {
  tier: RarityTier;
  elapsedSec: number;
  isPrestigeStar: boolean;
}): EventHorizonRoundRpOutcome {
  const { tier, elapsedSec, isPrestigeStar } = params;

  if (tier === 'miss') {
    return {
      rpDelta: isPrestigeStar ? -55 : -40,
      speedMultiplier: 1,
      speedLabel: isPrestigeStar ? 'SINGULARITY ★ PENALTY' : 'DECOHERENCE',
    };
  }

  let speedMultiplier = 1.0;
  let speedLabel = 'STANDARD x1.0';
  if (elapsedSec <= 3.0) {
    speedMultiplier = 2.0;
    speedLabel = 'LIGHTSPEED x2.0!';
  } else if (elapsedSec <= 7.0) {
    speedMultiplier = 1.5;
    speedLabel = 'HYPERDRIVE x1.5!';
  }

  const baseRp = EH_BASE_RP_BY_TIER[tier];
  // In SINGULARITY ★, RP gain per question is reduced slightly (~0.78x)
  const prestigeScale = isPrestigeStar ? 0.78 : 1.0;
  const rpDelta = Math.max(8, Math.round(baseRp * speedMultiplier * prestigeScale));

  return {
    rpDelta,
    speedMultiplier,
    speedLabel,
  };
}

export function getEventHorizonCooldownRemainingMs(
  lastPlayedAtMs: number | undefined | null,
  nowMs: number = Date.now()
): number {
  const safeLast = Number(lastPlayedAtMs || 0);
  if (!Number.isFinite(safeLast) || safeLast <= 0) return 0;
  const elapsed = nowMs - safeLast;
  if (elapsed < 0) return 0;
  return Math.max(0, EVENT_HORIZON_COOLDOWN_MS - elapsed);
}

export function formatCooldownHMS(remainingMs: number): string {
  const totalSec = Math.max(0, Math.ceil(remainingMs / 1000));
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
