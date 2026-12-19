import { formatCooldownHMS } from './eventHorizonRank';

export const DAILY_QUANTA_COIN_AMOUNT = 5;
export const DAILY_QUANTA_COIN_COOLDOWN_MS = 24 * 60 * 60 * 1000;

export function getDailyCoinRemainingMs(
  lastClaimAtMs: number | undefined | null,
  nowMs: number = Date.now()
): number {
  const safeLast = Number(lastClaimAtMs || 0);
  if (!Number.isFinite(safeLast) || safeLast <= 0) return 0;
  const elapsed = nowMs - safeLast;
  if (elapsed < 0) return DAILY_QUANTA_COIN_COOLDOWN_MS;
  return Math.max(0, DAILY_QUANTA_COIN_COOLDOWN_MS - elapsed);
}

export function isDailyCoinReady(
  lastClaimAtMs: number | undefined | null,
  nowMs: number = Date.now()
): boolean {
  return getDailyCoinRemainingMs(lastClaimAtMs, nowMs) <= 0;
}

export function formatDailyCoinHMS(remainingMs: number): string {
  return formatCooldownHMS(remainingMs);
}
