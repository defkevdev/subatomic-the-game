import { formatCooldownHMS } from './eventHorizonRank';
import { Language } from '../types/game';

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

export interface ShopApiErrorInfo {
  code: string;
  status?: number;
  message: string;
}

export class DailyClaimError extends Error {
  readonly code: string;
  readonly status?: number;
  readonly remainingMs?: number;
  readonly lastClaimAtMs?: number;

  constructor(
    code: string,
    message: string,
    extra?: { status?: number; remainingMs?: number; lastClaimAtMs?: number }
  ) {
    super(message);
    this.name = 'DailyClaimError';
    this.code = code;
    this.status = extra?.status;
    this.remainingMs = extra?.remainingMs;
    this.lastClaimAtMs = extra?.lastClaimAtMs;
  }
}

export function extractShopApiError(err: unknown): ShopApiErrorInfo {
  const code = parseDailyClaimErrorCode(err);
  const status =
    err instanceof DailyClaimError && typeof err.status === 'number'
      ? err.status
      : err && typeof err === 'object' && 'status' in err && typeof (err as { status?: unknown }).status === 'number'
      ? (err as { status: number }).status
      : undefined;
  const rawMessage = err instanceof Error ? err.message : String(err);
  return {
    code,
    ...(status !== undefined ? { status } : {}),
    message: rawMessage.replace(/\s+/g, ' ').trim() || code,
  };
}

export function formatShopErrorTag(err: Pick<ShopApiErrorInfo, 'code' | 'status'>): string {
  return err.status !== undefined ? `HTTP ${err.status} · ${err.code}` : err.code;
}

export function parseDailyClaimErrorCode(err: unknown): string {
  if (err instanceof DailyClaimError) {
    return err.code;
  }
  if (err && typeof err === 'object') {
    const obj = err as Record<string, unknown>;
    if (typeof obj.code === 'string' && obj.code.trim()) {
      return obj.code.replace(/^firestore\//, '').trim();
    }
    if (typeof obj.error === 'string' && obj.error.trim()) {
      const errStr = obj.error.toLowerCase();
      if (errStr.includes('permission-denied') || errStr.includes('permission_denied')) return 'permission-denied';
      if (errStr.includes('unauthenticated')) return 'unauthenticated';
      if (errStr.includes('cooldown')) return 'cooldown';
      if (errStr.includes('profile-not-found') || errStr.includes('not found')) return 'profile-not-found';
      if (errStr.includes('unavailable') || errStr.includes('offline')) return 'unavailable';
      if (errStr.includes('resource-exhausted') || errStr.includes('quota exceeded')) return 'resource-exhausted';
    }
  }
  if (err instanceof Error && err.message) {
    try {
      const parsed = JSON.parse(err.message) as Record<string, unknown>;
      if (typeof parsed.error === 'string') {
        const parsedStr = parsed.error.toLowerCase();
        if (parsedStr.includes('permission-denied') || parsedStr.includes('permission_denied')) return 'permission-denied';
        if (parsedStr.includes('unauthenticated')) return 'unauthenticated';
        if (parsedStr.includes('unavailable') || parsedStr.includes('offline')) return 'unavailable';
        if (parsedStr.includes('resource-exhausted') || parsedStr.includes('quota')) return 'resource-exhausted';
      }
    } catch {
      // Message was not serialized JSON
    }
    const msg = err.message.toLowerCase();
    if (msg.includes('permission-denied') || msg.includes('permission_denied')) return 'permission-denied';
    if (msg.includes('unauthenticated') || msg.includes('not logged in')) return 'unauthenticated';
    if (msg.includes('cooldown')) return 'cooldown';
    if (msg.includes('profile-not-found') || msg.includes('does not exist')) return 'profile-not-found';
    if (msg.includes('unavailable') || msg.includes('offline')) return 'unavailable';
    if (msg.includes('resource-exhausted') || msg.includes('quota')) return 'resource-exhausted';
  }
  return 'unknown-error';
}

export function getDailyClaimErrorMessage(
  code: string,
  language: Language,
  remainingMs?: number
): string {
  if (code === 'cooldown') {
    const timeStr = remainingMs && remainingMs > 0 ? formatDailyCoinHMS(remainingMs) : '24:00:00';
    if (language === 'th') return `ยังอยู่ในช่วงคูลดาวน์ 24 ชม. (cooldown) — เหลือเวลาอีก ${timeStr}`;
    if (language === 'zh') return `处于 24 小时冷却中 (cooldown) — 剩余时间 ${timeStr}`;
    return `On 24h cooldown (cooldown) — ${timeStr} remaining`;
  }
  if (code === 'unauthenticated') {
    if (language === 'th') return 'ไม่สามารถรับเหรียญได้: ยังไม่ได้เข้าสู่ระบบ (unauthenticated)';
    if (language === 'zh') return '无法领取：未登录账号 (unauthenticated)';
    return 'Unable to claim: Not signed in (unauthenticated)';
  }
  if (code === 'permission-denied') {
    if (language === 'th') return 'ไม่สามารถรับเหรียญได้: สิทธิ์ถูกปฏิเสธ (permission-denied) - กรุณาตรวจสอบสถานะบัญชี';
    if (language === 'zh') return '无法领取：权限被拒绝 (permission-denied) - 请检查账号状态';
    return 'Unable to claim: Permission denied (permission-denied)';
  }
  if (code === 'profile-not-found') {
    if (language === 'th') return 'ไม่สามารถรับเหรียญได้: ไม่พบโปรไฟล์ผู้เล่น (profile-not-found)';
    if (language === 'zh') return '无法领取：未找到玩家档案 (profile-not-found)';
    return 'Unable to claim: Profile not found (profile-not-found)';
  }
  if (code === 'unavailable') {
    if (language === 'th') return 'ไม่สามารถรับเหรียญได้: บริการขัดข้องหรือออฟไลน์ (unavailable)';
    if (language === 'zh') return '无法领取：网络离线或服务暂不可用 (unavailable)';
    return 'Unable to claim: Service unavailable or offline (unavailable)';
  }
  if (code === 'resource-exhausted') {
    if (language === 'th') return 'ไม่สามารถรับเหรียญได้: โควตาคลาวด์เต็มชั่วคราว (resource-exhausted)';
    if (language === 'zh') return '无法领取：云端配额暂时耗尽 (resource-exhausted)';
    return 'Unable to claim: Quota limit reached (resource-exhausted)';
  }

  if (language === 'th') return `ไม่สามารถรับเหรียญรายวันได้ (${code})`;
  if (language === 'zh') return `领取每日量子币失败 (${code})`;
  return `Unable to claim daily coins (${code})`;
}

export function getMysteryClaimErrorMessage(
  code: string,
  language: Language
): string {
  if (code === 'unauthenticated') {
    if (language === 'th') return 'ไม่สามารถรับรางวัลได้: ยังไม่ได้เข้าสู่ระบบ (unauthenticated)';
    if (language === 'zh') return '无法领取神秘奖励：未登录账号 (unauthenticated)';
    return 'Unable to claim mystery reward: Not signed in (unauthenticated)';
  }
  if (code === 'permission-denied') {
    if (language === 'th') return 'ไม่สามารถรับรางวัลได้: สิทธิ์ถูกปฏิเสธ (permission-denied) — กรุณาตรวจสอบสิทธิ์บัญชีหรือลองใหม่อีกครั้ง';
    if (language === 'zh') return '无法领取神秘奖励：权限被拒绝 (permission-denied) — 请检查账号状态或重试';
    return 'Unable to claim mystery reward: Permission denied (permission-denied)';
  }
  if (code === 'profile-not-found') {
    if (language === 'th') return 'ไม่สามารถรับรางวัลได้: ไม่พบโปรไฟล์ผู้เล่น (profile-not-found)';
    if (language === 'zh') return '无法领取神秘奖励：未找到玩家档案 (profile-not-found)';
    return 'Unable to claim mystery reward: Profile not found (profile-not-found)';
  }
  if (code === 'unavailable') {
    if (language === 'th') return 'ไม่สามารถรับรางวัลได้: บริการขัดข้องหรือออฟไลน์ (unavailable)';
    if (language === 'zh') return '无法领取神秘奖励：网络离线或服务暂不可用 (unavailable)';
    return 'Unable to claim mystery reward: Service unavailable or offline (unavailable)';
  }
  if (code === 'resource-exhausted') {
    if (language === 'th') return 'ไม่สามารถรับรางวัลได้: โควตาคลาวด์เต็มชั่วคราว (resource-exhausted)';
    if (language === 'zh') return '无法领取神秘奖励：云端配额暂时耗尽 (resource-exhausted)';
    return 'Unable to claim mystery reward: Quota limit reached (resource-exhausted)';
  }

  if (language === 'th') return `ไม่สามารถรับรางวัลลึกลับได้ (${code})`;
  if (language === 'zh') return `领取神秘奖励失败 (${code})`;
  return `Unable to claim mystery reward (${code})`;
}

export function getChristmasClaimErrorMessage(
  code: string,
  language: Language
): string {
  if (code === 'unauthenticated') {
    if (language === 'th') return 'กรุณาเข้าสู่ระบบก่อนรับชุดคริสต์มาสฟรี (unauthenticated)';
    if (language === 'zh') return '请先登录账号后再领取圣诞套装 (unauthenticated)';
    return 'Please sign in first to claim the Christmas pack (unauthenticated)';
  }
  if (code === 'permission-denied') {
    if (language === 'th') return 'ไม่สามารถรับชุดคริสต์มาสได้: สิทธิ์ถูกปฏิเสธ (permission-denied)';
    if (language === 'zh') return '领取圣诞套装失败：权限被拒绝 (permission-denied)';
    return 'Unable to claim Christmas pack: Permission denied (permission-denied)';
  }
  if (code === 'profile-not-found') {
    if (language === 'th') return 'ไม่สามารถรับชุดคริสต์มาสได้: ไม่พบโปรไฟล์ผู้เล่น (profile-not-found)';
    if (language === 'zh') return '领取圣诞套装失败：未找到玩家档案 (profile-not-found)';
    return 'Unable to claim Christmas pack: Profile not found (profile-not-found)';
  }
  if (code === 'unavailable') {
    if (language === 'th') return 'ไม่สามารถรับชุดคริสต์มาสได้: บริการขัดข้องหรือออฟไลน์ (unavailable)';
    if (language === 'zh') return '领取圣诞套装失败：服务暂不可用 (unavailable)';
    return 'Unable to claim Christmas pack: Service unavailable (unavailable)';
  }
  if (code === 'resource-exhausted') {
    if (language === 'th') return 'ไม่สามารถรับชุดคริสต์มาสได้: โควตาคลาวด์เต็มชั่วคราว (resource-exhausted)';
    if (language === 'zh') return '领取圣诞套装失败：云端配额暂时耗尽 (resource-exhausted)';
    return 'Unable to claim Christmas pack: Quota limit reached (resource-exhausted)';
  }

  if (language === 'th') return `ไม่สามารถรับชุดคริสต์มาสฟรีได้ (${code})`;
  if (language === 'zh') return `领取免费圣诞套装失败 (${code})`;
  return `Unable to claim free Christmas pack (${code})`;
}

