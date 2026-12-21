import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Clock,
  Gift,
  HelpCircle,
  Lock,
  LogIn,
  ShoppingBag,
  Sparkles,
  Terminal,
  X,
} from 'lucide-react';
import {
  CHRISTMAS_AVATAR_ID,
  CHRISTMAS_FRAME_ID,
  CHRISTMAS_PACK_ITEM_IDS,
  CHRISTMAS_TITLE_ID,
  ChristmasPackItemId,
  SHOP_ITEMS,
  ShopItemId,
} from '../data/shopItems';
import { ClaimChristmasPackResult } from '../services/researcherService';
import { Language, ResearcherProfile } from '../types/game';
import {
  DAILY_QUANTA_COIN_AMOUNT,
  extractShopApiError,
  formatDailyCoinHMS,
  formatShopErrorTag,
  getChristmasClaimErrorMessage,
  getDailyClaimErrorMessage,
  getDailyCoinRemainingMs,
  getMysteryClaimErrorMessage,
  ShopApiErrorInfo,
} from '../utils/dailyCoin';
import { MYSTERY_GOLD_TITLE_ID } from '../utils/researcherProfile';
import { ChaosVoidTitle } from './ChaosVoidTitle';
import { GoldShimmerTitle } from './GoldShimmerTitle';
import { PixelAvatar } from './PixelAvatar';
import { PixelFrame } from './PixelFrame';
import { QuantaCoinIcon } from './QuantaCoinBadge';
import { ResearcherTitleBadge } from './ResearcherTitleBadge';

interface ShopModalProps {
  language: Language;
  profile: ResearcherProfile | null;
  authBusy: boolean;
  dailyCoinLastClaimAtMs: number;
  dailyCoinClaimBusy: boolean;
  dailyCoinError?: ShopApiErrorInfo | null;
  onClaimDailyCoin: () => Promise<{
    claimed: boolean;
    reason: 'claimed' | 'cooldown';
    quantaCoins: number;
    remainingMs?: number;
  } | null>;
  onRequestSignIn: () => void;
  onPurchaseItem: (itemId: ShopItemId) => Promise<{
    purchased: boolean;
    reason: 'purchased' | 'already_owned' | 'insufficient_coins';
    quantaCoins: number;
  }>;
  onEquipItem: (itemId: ShopItemId) => Promise<void>;
  mysteryRewardClaimed: boolean;
  mysteryRewardClaimBusy: boolean;
  mysteryRewardError?: ShopApiErrorInfo | null;
  onClaimMysteryReward: () => Promise<{
    claimed: boolean;
    alreadyClaimed: boolean;
    mysteryRewardClaimed: boolean;
  } | null>;
  onToggleGoldTitle: () => Promise<void>;
  christmasPackClaimBusy: boolean;
  christmasPackError?: ShopApiErrorInfo | null;
  onClaimChristmasPack: () => Promise<ClaimChristmasPackResult | null>;
  onEquipChristmasItem: (itemId: ChristmasPackItemId) => Promise<void>;
  onClose: () => void;
}

export const ShopModal: React.FC<ShopModalProps> = ({
  language,
  profile,
  authBusy,
  dailyCoinLastClaimAtMs,
  dailyCoinClaimBusy,
  dailyCoinError = null,
  onClaimDailyCoin,
  onRequestSignIn,
  onPurchaseItem,
  onEquipItem,
  mysteryRewardClaimed,
  mysteryRewardClaimBusy,
  mysteryRewardError = null,
  onClaimMysteryReward,
  onToggleGoldTitle,
  christmasPackClaimBusy,
  christmasPackError = null,
  onClaimChristmasPack,
  onEquipChristmasItem,
  onClose,
}) => {
  const th = language === 'th';
  const zh = language === 'zh';

  const [nowMs, setNowMs] = useState(() => Date.now());
  const [busyItemId, setBusyItemId] = useState<ShopItemId | null>(null);
  const [equippingId, setEquippingId] = useState<ShopItemId | null>(null);
  const [goldEquipping, setGoldEquipping] = useState(false);
  const [christmasEquippingId, setChristmasEquippingId] = useState<ChristmasPackItemId | null>(null);
  const [surpriseOpen, setSurpriseOpen] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'warning' | 'error';
    message: string;
  } | null>(null);
  const [localDailyError, setLocalDailyError] = useState<ShopApiErrorInfo | null>(null);
  const [localMysteryError, setLocalMysteryError] = useState<ShopApiErrorInfo | null>(null);
  const [localChristmasError, setLocalChristmasError] = useState<ShopApiErrorInfo | null>(null);

  const isLoggedIn = Boolean(profile);
  const balance = profile ? Math.max(0, Math.floor(profile.quantaCoins ?? 0)) : 0;
  const ownedSet = new Set(profile?.ownedShopItems ?? []);
  const isGoldOwned = isLoggedIn && (mysteryRewardClaimed || Boolean(profile?.mysteryRewardClaimed));
  const isGoldEquipped = isLoggedIn && profile?.equippedTitle === MYSTERY_GOLD_TITLE_ID;
  const isChristmasClaimed =
    isLoggedIn && CHRISTMAS_PACK_ITEM_IDS.every((id) => ownedSet.has(id));
  const isChristmasAvatarEquipped =
    isLoggedIn && profile?.selectedAvatar === CHRISTMAS_AVATAR_ID;
  const isChristmasFrameEquipped =
    isLoggedIn && profile?.selectedFrame === CHRISTMAS_FRAME_ID;
  const isChristmasTitleEquipped =
    isLoggedIn && profile?.equippedTitle === CHRISTMAS_TITLE_ID;

  const limitedItem =
    SHOP_ITEMS.find((it) => it.id === 'chaos_void' || it.tier === 'limited') ?? SHOP_ITEMS[0];
  const regularItems = SHOP_ITEMS.filter((it) => it.id !== limitedItem.id);

  useEffect(() => {
    setNowMs(Date.now());
    if (!isLoggedIn) return;
    const rem = getDailyCoinRemainingMs(dailyCoinLastClaimAtMs, Date.now());
    if (rem <= 0) return;
    const id = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(id);
  }, [isLoggedIn, dailyCoinLastClaimAtMs]);

  const dailyRemainingMs = isLoggedIn
    ? getDailyCoinRemainingMs(dailyCoinLastClaimAtMs, nowMs)
    : 0;
  const dailyReady = isLoggedIn && dailyRemainingMs <= 0;
  const effectiveDailyError = dailyCoinError ?? localDailyError;
  const effectiveMysteryError = mysteryRewardError ?? localMysteryError;
  const effectiveChristmasError = christmasPackError ?? localChristmasError;
  const showDailyReady = dailyReady && !effectiveDailyError;

  const handleDailyClaim = async () => {
    if (!isLoggedIn) {
      setFeedback({
        type: 'warning',
        message: getDailyClaimErrorMessage('unauthenticated', language),
      });
      return;
    }
    if (!dailyReady || dailyCoinClaimBusy) return;
    setFeedback(null);
    setLocalDailyError(null);
    try {
      const res = await onClaimDailyCoin();
      if (!res) return;
      setLocalDailyError(null);
      if (res.claimed) {
        setFeedback({
          type: 'success',
          message: th
            ? `รับฟรี +${DAILY_QUANTA_COIN_AMOUNT} Quanta Coin สำเร็จแล้ว! กลับมาใหม่ในอีก 24 ชั่วโมง`
            : zh
            ? `成功领取 +${DAILY_QUANTA_COIN_AMOUNT} 量子币！24 小时后可再次领取。`
            : `Claimed +${DAILY_QUANTA_COIN_AMOUNT} free Quanta Coin! Come back in 24 hours.`,
        });
      } else {
        const remaining = res.remainingMs ?? getDailyCoinRemainingMs(dailyCoinLastClaimAtMs, Date.now());
        setFeedback({
          type: 'warning',
          message: getDailyClaimErrorMessage('cooldown', language, remaining),
        });
      }
    } catch (err) {
      const apiErr = extractShopApiError(err);
      const errTag = formatShopErrorTag(apiErr);
      console.error('[ShopModal DailyReward Error]', {
        uid: profile?.uid ?? null,
        endpoint: '/api/shop/claim-daily',
        status: apiErr.status ?? null,
        errorCode: apiErr.code,
        errorMessage: apiErr.message,
      });
      setLocalDailyError(apiErr);
      setFeedback({
        type: 'error',
        message: `${getDailyClaimErrorMessage(apiErr.code, language)} [${errTag}]: ${apiErr.message}`,
      });
    }
  };

  const handleBuy = async (itemId: ShopItemId, price: number) => {
    if (!profile) {
      setFeedback({
        type: 'warning',
        message: th
          ? 'กรุณาเข้าสู่ระบบด้วย Google ก่อนซื้อไอเทมพิเศษ (ไม่มีการหักเหรียญ)'
          : zh
          ? '请先登录 Google 账号后再购买典藏物品（未扣除量子币）'
          : 'Please sign in with Google before purchasing exclusive items (no coins deducted).',
      });
      return;
    }

    if (ownedSet.has(itemId) || busyItemId !== null || authBusy) return;

    if (balance < price) {
      const shortage = price - balance;
      setFeedback({
        type: 'warning',
        message: th
          ? `Quanta Coin ไม่เพียงพอ (ต้องการอีก ${shortage} เหรียญ — ไม่มีการหักยอด)`
          : zh
          ? `量子币余额不足（还差 ${shortage} 枚 — 未扣除任何余额）`
          : `Insufficient Quanta Coin (need ${shortage} more — no coins deducted).`,
      });
      return;
    }

    setBusyItemId(itemId);
    setFeedback(null);
    try {
      const result = await onPurchaseItem(itemId);
      if (result.purchased) {
        setFeedback({
          type: 'success',
          message: th
            ? 'ซื้อสำเร็จแล้ว! กด "สวมใส่เลย" เพื่อใช้งานบนตัวตนของคุณได้ทันที'
            : zh
            ? '购买成功！点击“立即装备”即可立刻应用到您的个人档案。'
            : 'Purchase complete! Click "Equip Now" to apply it immediately.',
        });
      } else if (result.reason === 'insufficient_coins') {
        const shortage = Math.max(1, price - result.quantaCoins);
        setFeedback({
          type: 'warning',
          message: th
            ? `Quanta Coin ไม่เพียงพอ (ต้องการอีก ${shortage} เหรียญ — ไม่มีการหักยอด)`
            : zh
            ? `量子币余额不足（还差 ${shortage} 枚 — 未扣除任何余额）`
            : `Insufficient Quanta Coin (need ${shortage} more — no coins deducted).`,
        });
      }
    } catch (err) {
      const apiErr = extractShopApiError(err);
      const errTag = formatShopErrorTag(apiErr);
      console.error('[ShopModal ShopPurchase Error]', {
        uid: profile?.uid ?? null,
        endpoint: '/api/shop/purchase',
        itemId,
        status: apiErr.status ?? null,
        errorCode: apiErr.code,
        errorMessage: apiErr.message,
      });
      setFeedback({
        type: 'error',
        message: th
          ? `ไม่สามารถทำรายการได้ [${errTag}] — ${apiErr.message} (ไม่มีการหักเหรียญ)`
          : zh
          ? `购买失败 [${errTag}] — ${apiErr.message}（未扣除量子币）`
          : `Purchase failed [${errTag}] — ${apiErr.message} (no coins deducted)`,
      });
    } finally {
      setBusyItemId(null);
    }
  };

  const handleEquip = async (itemId: ShopItemId, wasEquipped: boolean) => {
    if (!profile || !ownedSet.has(itemId)) return;
    setEquippingId(itemId);
    setFeedback(null);
    try {
      await onEquipItem(itemId);
      setFeedback({
        type: 'success',
        message: wasEquipped
          ? th
            ? 'ถอดไอเทมพิเศษกลับเป็นค่าเริ่มต้นเรียบร้อยแล้ว'
            : zh
            ? '已卸下典藏物品并恢复默认外观。'
            : 'Exclusive item unequipped and reverted to default.'
          : th
          ? 'สวมใส่ไอเทมพิเศษบนโปรไฟล์เรียบร้อยแล้ว'
          : zh
          ? '已成功装备至您的个人档案！'
          : 'Exclusive item equipped on your Researcher profile!',
      });
    } catch {
      setFeedback({
        type: 'error',
        message: th
          ? 'ไม่สามารถเปลี่ยนการสวมใส่ได้ กรุณาลองใหม่'
          : zh
          ? '操作失败，请重试。'
          : 'Failed to update equipment. Please retry.',
      });
    } finally {
      setEquippingId(null);
    }
  };

  const handleClaimMystery = async () => {
    if (!isLoggedIn || isGoldOwned || mysteryRewardClaimBusy) return;
    setFeedback(null);
    setLocalMysteryError(null);
    try {
      const res = await onClaimMysteryReward();
      if (!res) return;
      setLocalMysteryError(null);
      if (res.claimed) {
        setSurpriseOpen(true);
      } else if (res.alreadyClaimed) {
        setFeedback({
          type: 'warning',
          message: th
            ? 'คุณได้กดรับรางวัลลึกลับนี้ไปแล้ว'
            : zh
            ? '您已经领取过该神秘奖励。'
            : 'You have already claimed this mystery reward.',
        });
      }
    } catch (err) {
      const apiErr = extractShopApiError(err);
      const errTag = formatShopErrorTag(apiErr);
      console.error('[ShopModal MysteryReward Error]', {
        uid: profile?.uid ?? null,
        endpoint: '/api/shop/claim-mystery',
        status: apiErr.status ?? null,
        errorCode: apiErr.code,
        errorMessage: apiErr.message,
      });
      setLocalMysteryError(apiErr);
      setFeedback({
        type: 'error',
        message: `${getMysteryClaimErrorMessage(apiErr.code, language)} [${errTag}]: ${apiErr.message}`,
      });
    }
  };

  const handleToggleGold = async () => {
    if (!isLoggedIn || !isGoldOwned || goldEquipping) return;
    setGoldEquipping(true);
    setFeedback(null);
    try {
      const wasEquipped = isGoldEquipped;
      await onToggleGoldTitle();
      setFeedback({
        type: 'success',
        message: wasEquipped
          ? th
            ? 'ถอดป้ายชื่อพิเศษสีทองกลับเป็นค่าเริ่มต้นเรียบร้อยแล้ว'
            : zh
            ? '已卸下尊贵金色称号并恢复默认称号。'
            : 'Luxury Gold title unequipped and reverted to default.'
          : th
          ? 'สวมใส่ป้ายชื่อพิเศษสีทองบนโปรไฟล์เรียบร้อยแล้ว'
          : zh
          ? '已成功装备尊贵金色称号至个人档案！'
          : 'Luxury Gold title equipped on your Researcher profile!',
      });
      setSurpriseOpen(false);
    } catch {
      setFeedback({
        type: 'error',
        message: th
          ? 'ไม่สามารถเปลี่ยนการสวมใส่ได้ กรุณาลองใหม่'
          : zh
          ? '操作失败，请重试。'
          : 'Failed to update equipment. Please retry.',
      });
    } finally {
      setGoldEquipping(false);
    }
  };

  const handleClaimChristmas = async () => {
    if (!isLoggedIn || isChristmasClaimed || christmasPackClaimBusy) return;
    setFeedback(null);
    setLocalChristmasError(null);
    try {
      const res = await onClaimChristmasPack();
      if (!res) return;
      setLocalChristmasError(null);
      if (res.claimed) {
        setFeedback({
          type: 'success',
          message: th
            ? 'รับชุดคริสต์มาส 2027 ฟรีสำเร็จแล้ว (3 ชิ้น) กดสวมใส่ได้ทันทีด้านล่าง'
            : zh
            ? '已成功免费领取圣诞 2027 套装（共 3 件），可在下方立即装备。'
            : 'Christmas 2027 Pack claimed (3 items). Equip them below anytime.',
        });
      } else if (res.alreadyClaimed) {
        setFeedback({
          type: 'warning',
          message: th
            ? 'คุณได้รับชุดคริสต์มาส 2027 ไปแล้ว'
            : zh
            ? '您已经领取过圣诞 2027 套装。'
            : 'You have already claimed the Christmas 2027 Pack.',
        });
      }
    } catch (err) {
      const apiErr = extractShopApiError(err);
      const errTag = formatShopErrorTag(apiErr);
      console.error('[ShopModal ChristmasPack Error]', {
        uid: profile?.uid ?? null,
        endpoint: '/api/shop/claim-christmas',
        status: apiErr.status ?? null,
        errorCode: apiErr.code,
        errorMessage: apiErr.message,
      });
      setLocalChristmasError(apiErr);
      setFeedback({
        type: 'error',
        message: `${getChristmasClaimErrorMessage(apiErr.code, language)} [${errTag}]: ${apiErr.message}`,
      });
    }
  };

  const handleEquipChristmas = async (itemId: ChristmasPackItemId, wasEquipped: boolean) => {
    if (!profile || !ownedSet.has(itemId) || christmasEquippingId !== null) return;
    setChristmasEquippingId(itemId);
    setFeedback(null);
    try {
      await onEquipChristmasItem(itemId);
      setFeedback({
        type: 'success',
        message: wasEquipped
          ? th
            ? 'ถอดไอเทมคริสต์มาสกลับเป็นค่าเริ่มต้นเรียบร้อยแล้ว'
            : zh
            ? '已卸下圣诞物品并恢复默认外观。'
            : 'Christmas item unequipped and reverted to default.'
          : th
          ? 'สวมใส่ไอเทมคริสต์มาสบนโปรไฟล์เรียบร้อยแล้ว'
          : zh
          ? '已成功装备圣诞物品至个人档案。'
          : 'Christmas item equipped on your Researcher profile.',
      });
    } catch {
      setFeedback({
        type: 'error',
        message: th
          ? 'ไม่สามารถเปลี่ยนการสวมใส่ได้ กรุณาลองใหม่'
          : zh
          ? '操作失败，请重试。'
          : 'Failed to update equipment. Please retry.',
      });
    } finally {
      setChristmasEquippingId(null);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 backdrop-blur-xs px-3 sm:px-4 py-3 sm:py-4"
    >
      <div className="w-full max-w-2xl sm:max-w-3xl bg-[var(--theme-bg-panel)] border-2 border-[#FACC15]/85 shadow-[0_0_32px_rgba(250,204,21,0.2),4px_4px_0_rgba(2,6,23,0.95)] flex flex-col max-h-[90dvh] font-sans">
        {/* Pinned Header */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 sm:gap-3 px-4 pt-3.5 pb-3 sm:px-6 sm:pt-5 sm:pb-3.5 border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 flex items-center justify-center bg-amber-500/15 border border-[#FACC15]/70 shrink-0">
              <ShoppingBag className="w-5 h-5 text-[#FACC15]" />
            </div>
            <div className="min-w-0">
              <h2 className="font-pixel text-sm sm:text-base font-bold text-[#FEF08A] tracking-wider truncate">
                {th ? 'ร้านค้าควอนตัม' : zh ? '量子典藏商店' : 'QUANTUM SHOP'}
              </h2>
              <p className="font-mono-num text-[11px] text-slate-400 truncate">
                {th
                  ? `ไอเทมพิเศษและ Limited Edition สำหรับแลกด้วย Quanta Coin (${SHOP_ITEMS.length} รายการ)`
                  : zh
                  ? `仅限使用量子币兑换的典藏与限量外观（共 ${SHOP_ITEMS.length} 件）`
                  : `Exclusive & Limited Edition Quanta Coin Collection (${SHOP_ITEMS.length} Items)`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 ml-auto shrink-0">
            <div
              className="inline-flex items-center gap-2 px-2.5 sm:px-3 py-1.5 bg-[var(--theme-bg-deep)] border border-[#FACC15]/60 shadow-[0_0_12px_rgba(250,204,21,0.18)]"
              title={
                th
                  ? `Quanta Coin คงเหลือ: ${balance}`
                  : zh
                  ? `当前量子币余额：${balance}`
                  : `Current Quanta Coin balance: ${balance}`
              }
            >
              <span className="font-pixel text-[10px] text-slate-400 uppercase">
                {th ? 'ยอดคงเหลือ' : zh ? '余额' : 'BALANCE'}
              </span>
              <span className="font-mono-num tabular-nums text-sm sm:text-base font-bold text-[#FEF08A] leading-none">
                {balance}
              </span>
              <QuantaCoinIcon size={18} />
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label={th ? 'ปิดร้านค้า' : zh ? '关闭商店' : 'Close shop'}
              className="min-w-[40px] min-h-[40px] flex items-center justify-center text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Middle Body */}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-3.5 sm:px-6 py-3.5 sm:py-4 space-y-3.5 sm:space-y-4">
          {/* Status / Warning / Auth Banner */}
          {!isLoggedIn && (
            <div className="flex flex-wrap items-center justify-between gap-2.5 bg-[var(--theme-bg-surface)] border border-[var(--theme-accent)]/55 px-3.5 py-2.5 text-xs">
              <span className="text-[var(--theme-accent-text)] leading-snug">
                {th
                  ? 'เข้าสู่ระบบด้วย Google เพื่อปลดล็อกการซื้อและบันทึกไอเทมลงโปรไฟล์คลาวด์'
                  : zh
                  ? '登录 Google 账号后即可购买并将典藏物品永久保存至云端档案'
                  : 'Sign in with Google to purchase and save exclusive items to your cloud profile.'}
              </span>
              <button
                type="button"
                disabled={authBusy}
                onClick={onRequestSignIn}
                className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 py-2 bg-gradient-to-b from-[#FACC15] to-[#CA8A04] hover:from-[#FEF08A] hover:to-[#EAB308] disabled:opacity-60 border border-[#FEF08A] font-pixel text-[10px] font-bold text-slate-950 cursor-pointer shrink-0"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>{th ? 'เข้าสู่ระบบ' : zh ? '立即登录' : 'SIGN IN'}</span>
              </button>
            </div>
          )}

          {feedback && (
            <div
              role="status"
              className={`flex items-center gap-2 px-3.5 py-2.5 border text-xs font-medium ${
                feedback.type === 'success'
                  ? 'bg-emerald-950/60 border-emerald-400/70 text-emerald-200'
                  : feedback.type === 'warning'
                  ? 'bg-amber-950/70 border-[#FACC15]/80 text-amber-200'
                  : 'bg-rose-950/70 border-rose-400/70 text-rose-200'
              }`}
            >
              {feedback.type === 'success' ? (
                <Check className="w-4 h-4 text-emerald-300 shrink-0" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-[#FACC15] shrink-0" />
              )}
              <span className="min-w-0 break-words">{feedback.message}</span>
            </div>
          )}

          {/* Daily Free +5 Quanta Coin Panel */}
          <div
            className={`w-full flex items-center justify-between gap-3 px-3.5 py-3 border-2 ${
              !isLoggedIn
                ? 'bg-[var(--theme-bg-deep)]/90 border-slate-700/90'
                : effectiveDailyError && dailyReady
                ? 'bg-rose-950/35 border-rose-400/80'
                : showDailyReady
                ? 'bg-amber-950/35 border-[#FACC15] shadow-[0_0_18px_rgba(250,204,21,0.2)]'
                : 'bg-[var(--theme-bg-deep)]/90 border-slate-700/80'
            }`}
          >
            <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
              <div
                className={`relative w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center border shrink-0 ${
                  effectiveDailyError && dailyReady
                    ? 'bg-rose-500/15 border-rose-400/80 text-rose-300'
                    : showDailyReady
                    ? 'bg-amber-500/20 border-[#FACC15] text-[#FEF08A]'
                    : 'bg-slate-900/90 border-slate-700 text-slate-400'
                }`}
              >
                {!isLoggedIn ? (
                  <Lock className="w-4 h-4 text-slate-400" />
                ) : effectiveDailyError && dailyReady ? (
                  <AlertTriangle className="w-4 h-4 text-rose-300" />
                ) : showDailyReady ? (
                  <Gift className="w-4 h-4 text-[#FACC15]" />
                ) : (
                  <Clock className="w-4 h-4 text-slate-400" />
                )}
                {showDailyReady && (
                  <span
                    aria-hidden="true"
                    className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-rose-500 border border-slate-950 animate-daily-noti-dot"
                  />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="font-pixel text-[11px] sm:text-xs font-bold text-[#FEF08A] tracking-wide">
                    {th
                      ? 'รับเหรียญฟรีประจำวัน'
                      : zh
                      ? '每日免费量子币'
                      : 'DAILY FREE QUANTA'}
                  </span>
                  <span className="inline-flex items-center px-1.5 py-0.5 bg-amber-500/20 border border-[#FACC15]/75 font-mono-num text-[10px] font-bold text-[#FEF08A]">
                    +{DAILY_QUANTA_COIN_AMOUNT} QC
                  </span>
                </div>
                <p
                  className={`font-mono-num text-[11px] leading-snug mt-0.5 ${
                    effectiveDailyError && dailyReady ? 'text-rose-200 break-words' : 'text-slate-300/85 truncate'
                  }`}
                >
                  {!isLoggedIn
                    ? th
                      ? 'เข้าสู่ระบบก่อนเพื่อรับฟรี +5 Quanta Coin ทุก 24 ชั่วโมง'
                      : zh
                      ? '请先登录后每 24 小时免费领取 +5 量子币'
                      : 'Sign in first to claim +5 free Quanta Coin every 24 hours'
                    : effectiveDailyError && dailyReady
                    ? th
                      ? `คำขอถูกปฏิเสธ [${formatShopErrorTag(effectiveDailyError)}] — ${effectiveDailyError.message}`
                      : zh
                      ? `请求未通过 [${formatShopErrorTag(effectiveDailyError)}] — ${effectiveDailyError.message}`
                      : `Request rejected [${formatShopErrorTag(effectiveDailyError)}] — ${effectiveDailyError.message}`
                    : showDailyReady
                    ? th
                      ? 'พร้อมรับแล้ว! รีเซ็ตทุก 24 ชั่วโมง'
                      : zh
                      ? '当前可领取！每 24 小时重置一次'
                      : 'Ready to claim! Resets every 24 hours'
                    : th
                    ? 'รับไปแล้ว รอครบ 24 ชั่วโมงเพื่อรับรอบถัดไป'
                    : zh
                    ? '已领取，请等待 24 小时后再次领取'
                    : 'Claimed today. Next reward unlocks in 24h'}
                </p>
              </div>
            </div>

            <div className="shrink-0 flex items-center ml-2">
              {!isLoggedIn ? (
                <button
                  type="button"
                  disabled={authBusy}
                  onClick={onRequestSignIn}
                  className="inline-flex items-center justify-center gap-1.5 min-h-[38px] px-3 py-1.5 bg-[var(--theme-bg-surface)] hover:bg-[var(--theme-bg-hover)] disabled:opacity-60 border border-[var(--theme-accent)]/70 font-pixel text-[10px] text-[var(--theme-accent-text)] cursor-pointer whitespace-nowrap"
                >
                  <LogIn className="w-3.5 h-3.5 shrink-0" />
                  <span>{th ? 'เข้าสู่ระบบ' : zh ? '请先登录' : 'SIGN IN'}</span>
                </button>
              ) : effectiveDailyError && dailyReady ? (
                <button
                  type="button"
                  disabled={dailyCoinClaimBusy}
                  onClick={() => void handleDailyClaim()}
                  className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 py-2 bg-rose-950/90 hover:bg-rose-900/90 disabled:opacity-60 border-2 border-rose-400/90 font-pixel text-[11px] font-bold text-rose-100 cursor-pointer whitespace-nowrap"
                >
                  <AlertTriangle className="w-3.5 h-3.5 text-rose-300 shrink-0" />
                  <span>
                    {dailyCoinClaimBusy
                      ? th
                        ? 'กำลังลอง...'
                        : zh
                        ? '重试中...'
                        : 'RETRYING...'
                      : th
                      ? 'ลองใหม่'
                      : zh
                      ? '重试'
                      : 'RETRY'}
                  </span>
                </button>
              ) : showDailyReady ? (
                <button
                  type="button"
                  disabled={dailyCoinClaimBusy}
                  onClick={() => void handleDailyClaim()}
                  className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 py-2 bg-gradient-to-b from-[#FACC15] to-[#CA8A04] hover:from-[#FEF08A] hover:to-[#EAB308] disabled:opacity-60 border-2 border-[#FEF08A] font-pixel text-[11px] font-bold text-slate-950 cursor-pointer shadow-[0_0_14px_rgba(250,204,21,0.32),2px_2px_0_rgba(2,6,23,0.9)] whitespace-nowrap"
                >
                  <QuantaCoinIcon size={14} />
                  <span>
                    {dailyCoinClaimBusy
                      ? th
                        ? 'กำลังรับ...'
                        : zh
                        ? '领取中...'
                        : 'CLAIMING...'
                      : th
                      ? `กดรับฟรี +${DAILY_QUANTA_COIN_AMOUNT} QC`
                      : zh
                      ? `领取 +${DAILY_QUANTA_COIN_AMOUNT} QC`
                      : `CLAIM +${DAILY_QUANTA_COIN_AMOUNT} QC`}
                  </span>
                </button>
              ) : (
                <div
                  role="status"
                  aria-label={th ? `รอรับเหรียญฟรีในอีก ${formatDailyCoinHMS(dailyRemainingMs)}` : `Cooldown ${formatDailyCoinHMS(dailyRemainingMs)}`}
                  className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 bg-slate-950/90 border border-slate-700 font-mono-num text-xs font-bold text-slate-300 tabular-nums select-none whitespace-nowrap"
                >
                  <Clock className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                  <span>{formatDailyCoinHMS(dailyRemainingMs)}</span>
                </div>
              )}
            </div>
          </div>

          {/* Mystery Free Reward Panel (Logged-in Only, One-time Surprise) */}
          <div
            className={`px-3.5 py-3 border-2 ${
              !isLoggedIn
                ? 'bg-[var(--theme-bg-deep)]/90 border-slate-700/90'
                : isGoldOwned
                ? 'bg-gradient-to-r from-[#1A1303]/95 via-[#0F0B02]/95 to-[#1A1303]/95 border-[#FACC15]/80 shadow-[0_0_20px_rgba(250,204,21,0.18)]'
                : effectiveMysteryError
                ? 'bg-rose-950/35 border-rose-400/80'
                : 'mystery-reward-card bg-gradient-to-r from-[#170B2A]/95 via-[#0B0816]/95 to-[#1C1404]/95 border-[#C084FC]/85'
            }`}
          >
            {isLoggedIn && !isGoldOwned && !effectiveMysteryError && (
              <div aria-hidden="true" className="mystery-reward-sweep" />
            )}

            <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                <div
                  className={`relative w-10 h-10 flex items-center justify-center border-2 shrink-0 ${
                    !isLoggedIn
                      ? 'bg-slate-900/90 border-slate-700 text-slate-400'
                      : isGoldOwned
                      ? 'bg-[#2A1E05] border-[#FDE047] text-[#FEF08A] shadow-[0_0_12px_rgba(250,204,21,0.3)]'
                      : effectiveMysteryError
                      ? 'bg-rose-500/15 border-rose-400/80 text-rose-300'
                      : 'mystery-reward-icon bg-gradient-to-br from-[#3B0764] via-[#1E1033] to-[#422006] border-[#FDE047] text-[#FEF08A]'
                  }`}
                >
                  {!isLoggedIn ? (
                    <Lock className="w-4 h-4 text-slate-400" />
                  ) : isGoldOwned ? (
                    <Check className="w-5 h-5 text-[#FDE047] stroke-[2.5]" />
                  ) : effectiveMysteryError ? (
                    <AlertTriangle className="w-5 h-5 text-rose-300" />
                  ) : (
                    <HelpCircle className="w-5 h-5 text-[#FEF08A]" />
                  )}
                </div>

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-pixel text-[11px] font-bold tracking-wide text-[#FEF08A]">
                      {th
                        ? isGoldOwned
                          ? 'รับรางวัลลึกลับแล้ว'
                          : effectiveMysteryError
                          ? 'รับรางวัลลึกลับไม่สำเร็จ'
                          : 'กดรับรางวัลฟรี'
                        : zh
                        ? isGoldOwned
                          ? '神秘奖励已领取'
                          : effectiveMysteryError
                          ? '神秘奖励领取失败'
                          : '神秘免费奖励'
                        : isGoldOwned
                        ? 'MYSTERY REWARD CLAIMED'
                        : effectiveMysteryError
                        ? 'MYSTERY CLAIM FAILED'
                        : 'MYSTERY FREE REWARD'}
                    </span>
                    <span
                      className={`inline-flex items-center px-1.5 py-0.5 border font-mono-num text-[9px] font-bold tracking-wider uppercase ${
                        isGoldOwned
                          ? 'bg-amber-500/20 border-[#FACC15]/80 text-[#FEF08A]'
                          : !isLoggedIn
                          ? 'bg-slate-900 border-slate-700 text-slate-400'
                          : effectiveMysteryError
                          ? 'bg-rose-500/20 border-rose-400/80 text-rose-200'
                          : 'bg-purple-500/25 border-[#E879F9]/80 text-[#F5D0FE]'
                      }`}
                    >
                      {isGoldOwned
                        ? th
                          ? 'รับแล้ว'
                          : zh
                          ? '已领取'
                          : 'CLAIMED'
                        : effectiveMysteryError
                        ? formatShopErrorTag(effectiveMysteryError)
                        : '???'}
                    </span>
                  </div>
                  <p
                    className={`font-mono-num text-[11px] leading-snug mt-0.5 ${
                      !isGoldOwned && effectiveMysteryError ? 'text-rose-200' : 'text-slate-300/90'
                    }`}
                  >
                    {!isLoggedIn
                      ? th
                        ? 'สำหรับสมาชิกเท่านั้น กรุณาเข้าสู่ระบบก่อนเพื่อเปิดรับรางวัลลึกลับ'
                        : zh
                        ? '仅限已登录玩家，请先登录后再开启神秘免费奖励'
                        : 'Members only. Sign in first to unlock this mystery reward.'
                      : isGoldOwned
                      ? th
                        ? 'แทนคำขอบคุณที่เล่นเกมsubatomic หวังว่าจะเจอคุณอีก'
                        : zh
                        ? '感谢游玩 SUBATOMIC，期待与你再次相遇。'
                        : 'In gratitude for playing SUBATOMIC. Hope to see you again.'
                      : effectiveMysteryError
                      ? th
                        ? `คำขอถูกปฏิเสธ [${formatShopErrorTag(effectiveMysteryError)}] — ${effectiveMysteryError.message}`
                        : zh
                        ? `请求未通过 [${formatShopErrorTag(effectiveMysteryError)}] — ${effectiveMysteryError.message}`
                        : `Request rejected [${formatShopErrorTag(effectiveMysteryError)}] — ${effectiveMysteryError.message}`
                      : th
                      ? 'กล่องปริศนาสุดพิเศษสำหรับผู้เล่นที่ล็อกอินแล้ว กดเปิดเพื่อรับเซอร์ไพรส์'
                      : zh
                      ? '专为已登录玩家准备的神秘礼盒，点击揭晓特别惊喜'
                      : 'A sealed mystery gift for signed-in players. Tap to reveal what waits inside.'}
                  </p>
                </div>
              </div>

              {!isLoggedIn ? (
                <button
                  type="button"
                  disabled={authBusy}
                  onClick={onRequestSignIn}
                  className="inline-flex items-center justify-center gap-1.5 min-h-[38px] px-3 py-1.5 bg-[var(--theme-bg-surface)] hover:bg-[var(--theme-bg-hover)] disabled:opacity-60 border border-[var(--theme-accent)]/70 font-pixel text-[10px] text-[var(--theme-accent-text)] cursor-pointer shrink-0 ml-auto"
                >
                  <LogIn className="w-3.5 h-3.5 shrink-0" />
                  <span>{th ? 'เข้าสู่ระบบก่อน' : zh ? '请先登录' : 'SIGN IN FIRST'}</span>
                </button>
              ) : isGoldOwned ? (
                <button
                  type="button"
                  disabled
                  aria-disabled="true"
                  className="inline-flex items-center justify-center gap-1.5 min-h-[38px] px-3.5 py-1.5 bg-slate-950/90 border border-[#FACC15]/50 font-pixel text-[10px] font-bold text-[#FEF08A]/80 shrink-0 ml-auto cursor-not-allowed select-none"
                >
                  <Check className="w-3.5 h-3.5 text-[#FDE047] shrink-0" />
                  <span>{th ? 'รับแล้ว' : zh ? '已领取' : 'CLAIMED'}</span>
                </button>
              ) : effectiveMysteryError ? (
                <button
                  type="button"
                  disabled={mysteryRewardClaimBusy}
                  onClick={() => void handleClaimMystery()}
                  className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-4 py-2 bg-rose-950/90 hover:bg-rose-900/90 disabled:opacity-60 border-2 border-rose-400/90 font-pixel text-[11px] font-bold text-rose-100 cursor-pointer shrink-0 ml-auto transition-all"
                >
                  <AlertTriangle className="w-3.5 h-3.5 text-rose-300 shrink-0" />
                  <span>
                    {mysteryRewardClaimBusy
                      ? th
                        ? 'กำลังลอง...'
                        : zh
                        ? '重试中...'
                        : 'RETRYING...'
                      : th
                      ? 'ลองใหม่'
                      : zh
                      ? '重试'
                      : 'RETRY'}
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  disabled={mysteryRewardClaimBusy}
                  onClick={() => void handleClaimMystery()}
                  className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-4 py-2 bg-gradient-to-r from-[#7E22CE] via-[#CA8A04] to-[#EAB308] hover:from-[#9333EA] hover:via-[#EAB308] hover:to-[#FEF08A] disabled:opacity-60 border-2 border-[#FEF08A] font-pixel text-[11px] font-bold text-white shadow-[0_0_20px_rgba(250,204,21,0.38),2px_2px_0_rgba(2,6,23,0.92)] cursor-pointer shrink-0 ml-auto transition-all"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#FEF9C3] shrink-0" />
                  <span>
                    {mysteryRewardClaimBusy
                      ? th
                        ? 'กำลังเปิด...'
                        : zh
                        ? '开启中...'
                        : 'OPENING...'
                      : th
                      ? 'กดรับรางวัลฟรี'
                      : zh
                      ? '领取神秘奖励'
                      : 'CLAIM MYSTERY'}
                  </span>
                </button>
              )}
            </div>

            {isLoggedIn && isGoldOwned && (
              <div className="relative z-10 mt-3 pt-2.5 border-t border-[#FACC15]/25 flex flex-wrap items-center justify-between gap-2.5">
                <div className="min-w-0 flex-1">
                  <GoldShimmerTitle language={language} variant="selector" className="w-full" />
                </div>
                <button
                  type="button"
                  disabled={goldEquipping}
                  onClick={() => void handleToggleGold()}
                  className={`min-h-[40px] px-3.5 py-2 border-2 font-pixel text-[10px] font-bold tracking-wider whitespace-nowrap cursor-pointer transition-colors disabled:opacity-60 shrink-0 ${
                    isGoldEquipped
                      ? 'bg-slate-900 hover:bg-rose-950/60 border-[#FACC15]/80 hover:border-rose-400/80 text-[#FEF08A] hover:text-rose-200'
                      : 'bg-gradient-to-b from-[#FDE047] to-[#CA8A04] hover:from-[#FEF08A] hover:to-[#EAB308] border-[#FEF9C3] text-slate-950 shadow-[0_0_16px_rgba(250,204,21,0.32)]'
                  }`}
                >
                  {goldEquipping
                    ? th
                      ? 'กำลังอัปเดต...'
                      : zh
                      ? '处理中...'
                      : 'UPDATING...'
                    : isGoldEquipped
                    ? th
                      ? 'ถอดออก (ค่าเริ่มต้น)'
                      : zh
                      ? '卸下 (恢复默认)'
                      : 'UNEQUIP'
                    : th
                    ? 'สวมใส่เลย'
                    : zh
                    ? '立即装备'
                    : 'EQUIP NOW'}
                </button>
              </div>
            )}
          </div>

          {/* Christmas 2027 Free Seasonal Pack (Signed-in Only, 0 QC, One-time) */}
          <div
            className={`px-3.5 py-3 border-2 ${
              !isLoggedIn
                ? 'bg-[var(--theme-bg-deep)]/90 border-slate-700/90'
                : isChristmasClaimed
                ? 'bg-[#071A14]/90 border-emerald-500/60'
                : effectiveChristmasError
                ? 'bg-rose-950/35 border-rose-400/80'
                : 'bg-gradient-to-r from-[#071A14]/95 via-[#0B1218]/95 to-[#1F0B10]/95 border-emerald-400/65'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                <div
                  className={`w-10 h-10 flex items-center justify-center border shrink-0 ${
                    !isLoggedIn
                      ? 'bg-slate-900/90 border-slate-700 text-slate-400'
                      : isChristmasClaimed
                      ? 'bg-emerald-950/90 border-emerald-400/60 text-emerald-300'
                      : effectiveChristmasError
                      ? 'bg-rose-500/15 border-rose-400/80 text-rose-300'
                      : 'bg-emerald-950/80 border-red-400/60 text-emerald-200'
                  }`}
                >
                  {!isLoggedIn ? (
                    <Lock className="w-4 h-4 text-slate-400" />
                  ) : isChristmasClaimed ? (
                    <Check className="w-5 h-5 text-emerald-300" />
                  ) : effectiveChristmasError ? (
                    <AlertTriangle className="w-5 h-5 text-rose-300" />
                  ) : (
                    <Gift className="w-5 h-5 text-red-300" />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-pixel text-[11px] font-bold tracking-wide text-emerald-100">
                      {th
                        ? 'รับชุดคริสต์มาสฟรี (สำหรับผู้ล็อกอิน)'
                        : zh
                        ? '免费圣诞套装（登录专享）'
                        : 'FREE CHRISTMAS PACK (SIGNED-IN)'}
                    </span>
                    <span className="inline-flex items-center px-1.5 py-0.5 bg-emerald-950 border border-emerald-400/50 font-mono-num text-[9px] font-bold text-emerald-200">
                      0 QC
                    </span>
                    <span className="inline-flex items-center px-1.5 py-0.5 bg-red-950/80 border border-red-400/45 font-mono-num text-[9px] font-bold text-red-200">
                      2027
                    </span>
                  </div>
                  <p
                    className={`font-mono-num text-[11px] leading-snug mt-0.5 ${
                      !isChristmasClaimed && effectiveChristmasError
                        ? 'text-rose-200 break-words'
                        : 'text-slate-300/85'
                    }`}
                  >
                    {!isLoggedIn
                      ? th
                        ? 'รับฟรี 1 ครั้งต่อบัญชี: อวตาร์ซานต้า + กรอบแคนดี้ + ฉายา 2027 (เฉพาะผู้ที่เข้าสู่ระบบ)'
                        : zh
                        ? '每账号限领一次：圣诞老人头像 + 糖果边框 + 2027 称号（仅限登录用户）'
                        : 'One-time free pack: Santa Avatar + Candy Frame + 2027 Title (signed-in only).'
                      : isChristmasClaimed
                      ? th
                        ? 'รับครบทั้ง 3 ชิ้นแล้ว กดสวมใส่หรือถอดได้ทันทีด้านล่าง'
                        : zh
                        ? '已领取全部 3 件圣诞物品，可在下方快速装备或卸下。'
                        : 'All 3 items claimed. Use the shortcuts below to equip anytime.'
                      : effectiveChristmasError
                      ? th
                        ? `คำขอถูกปฏิเสธ [${formatShopErrorTag(effectiveChristmasError)}] — ${effectiveChristmasError.message}`
                        : zh
                        ? `请求未通过 [${formatShopErrorTag(effectiveChristmasError)}] — ${effectiveChristmasError.message}`
                        : `Request rejected [${formatShopErrorTag(effectiveChristmasError)}] — ${effectiveChristmasError.message}`
                      : th
                      ? 'ชุดธีมคริสต์มาส 2027 ฟรี 3 ชิ้น (รับได้ 1 ครั้งต่อบัญชี ไม่มีหักเหรียญ)'
                      : zh
                      ? '圣诞 2027 限定免费 3 件套（每账号限领一次，不扣除量子币）'
                      : 'Seasonal 2027 bundle: 3 items free, once per account (0 QC deducted).'}
                  </p>
                </div>
              </div>

              {!isLoggedIn ? (
                <button
                  type="button"
                  disabled={authBusy}
                  onClick={onRequestSignIn}
                  className="inline-flex items-center justify-center gap-1.5 min-h-[38px] px-3 py-1.5 bg-[var(--theme-bg-surface)] hover:bg-[var(--theme-bg-hover)] disabled:opacity-60 border border-[var(--theme-accent)]/70 font-pixel text-[10px] text-[var(--theme-accent-text)] cursor-pointer shrink-0 ml-auto whitespace-nowrap"
                >
                  <LogIn className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {th
                      ? 'เข้าสู่ระบบเพื่อรับฟรี'
                      : zh
                      ? '登录免费领取'
                      : 'SIGN IN TO CLAIM'}
                  </span>
                </button>
              ) : isChristmasClaimed ? (
                <button
                  type="button"
                  disabled
                  aria-disabled="true"
                  className="inline-flex items-center justify-center gap-1.5 min-h-[38px] px-3.5 py-1.5 bg-slate-950/90 border border-emerald-500/45 font-pixel text-[10px] font-bold text-emerald-200/85 shrink-0 ml-auto cursor-not-allowed select-none whitespace-nowrap"
                >
                  <Check className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                  <span>{th ? 'รับแล้ว' : zh ? '已领取' : 'CLAIMED'}</span>
                </button>
              ) : effectiveChristmasError ? (
                <button
                  type="button"
                  disabled={christmasPackClaimBusy}
                  onClick={() => void handleClaimChristmas()}
                  className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 py-2 bg-rose-950/90 hover:bg-rose-900/90 disabled:opacity-60 border-2 border-rose-400/90 font-pixel text-[10px] font-bold text-rose-100 cursor-pointer shrink-0 ml-auto whitespace-nowrap"
                >
                  <AlertTriangle className="w-3.5 h-3.5 text-rose-300 shrink-0" />
                  <span>
                    {christmasPackClaimBusy
                      ? th
                        ? 'กำลังลอง...'
                        : zh
                        ? '重试中...'
                        : 'RETRYING...'
                      : th
                      ? 'ลองใหม่'
                      : zh
                      ? '重试'
                      : 'RETRY'}
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  disabled={christmasPackClaimBusy}
                  onClick={() => void handleClaimChristmas()}
                  className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 py-2 bg-emerald-900 hover:bg-emerald-800 disabled:opacity-60 border border-emerald-300/80 font-pixel text-[10px] font-bold text-emerald-50 cursor-pointer shrink-0 ml-auto whitespace-nowrap transition-colors"
                >
                  <Gift className="w-3.5 h-3.5 text-red-200 shrink-0" />
                  <span>
                    {christmasPackClaimBusy
                      ? th
                        ? 'กำลังรับ...'
                        : zh
                        ? '领取中...'
                        : 'CLAIMING...'
                      : th
                      ? 'รับชุดคริสต์มาสฟรี'
                      : zh
                      ? '免费领取套装'
                      : 'CLAIM FREE PACK'}
                  </span>
                </button>
              )}
            </div>

            {/* Compact 3-item preview strip */}
            <div className="mt-3 pt-2.5 border-t border-emerald-500/20 grid grid-cols-1 sm:grid-cols-3 gap-2">
              <div className="flex items-center justify-between gap-2 px-2.5 py-2 bg-slate-950/75 border border-slate-800">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-9 h-9 flex items-center justify-center bg-slate-900 border border-slate-700 shrink-0">
                    <PixelAvatar avatarId={CHRISTMAS_AVATAR_ID} className="w-8 h-8" />
                  </div>
                  <div className="min-w-0">
                    <div className="font-mono-num text-[9px] text-slate-400 uppercase">
                      {th ? 'อวตาร์' : zh ? '头像' : 'AVATAR'}
                    </div>
                    <div className="text-[11px] font-medium text-slate-100 truncate">
                      {th ? 'ซานต้า' : zh ? '圣诞老人' : 'Santa'}
                    </div>
                  </div>
                </div>
                {isChristmasClaimed && (
                  <button
                    type="button"
                    disabled={christmasEquippingId !== null}
                    onClick={() =>
                      void handleEquipChristmas(CHRISTMAS_AVATAR_ID, isChristmasAvatarEquipped)
                    }
                    className={`min-h-[30px] px-2 py-1 border font-pixel text-[9px] cursor-pointer shrink-0 disabled:opacity-60 transition-colors ${
                      isChristmasAvatarEquipped
                        ? 'bg-emerald-950 border-emerald-400/70 text-emerald-200 hover:bg-rose-950/60 hover:border-rose-400/70 hover:text-rose-200'
                        : 'bg-slate-900 border-emerald-400/50 text-emerald-100 hover:bg-emerald-900/70'
                    }`}
                  >
                    {christmasEquippingId === CHRISTMAS_AVATAR_ID
                      ? '...'
                      : isChristmasAvatarEquipped
                      ? th
                        ? 'ถอด'
                        : zh
                        ? '卸下'
                        : 'UNEQUIP'
                      : th
                      ? 'สวมใส่'
                      : zh
                      ? '装备'
                      : 'EQUIP'}
                  </button>
                )}
              </div>

              <div className="flex items-center justify-between gap-2 px-2.5 py-2 bg-slate-950/75 border border-slate-800">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-9 h-9 flex items-center justify-center shrink-0">
                    <PixelFrame frameId={CHRISTMAS_FRAME_ID} sizeClass="w-9 h-9" />
                  </div>
                  <div className="min-w-0">
                    <div className="font-mono-num text-[9px] text-slate-400 uppercase">
                      {th ? 'กรอบรูป' : zh ? '边框' : 'FRAME'}
                    </div>
                    <div className="text-[11px] font-medium text-slate-100 truncate">
                      {th ? 'แคนดี้' : zh ? '糖果条纹' : 'Candy'}
                    </div>
                  </div>
                </div>
                {isChristmasClaimed && (
                  <button
                    type="button"
                    disabled={christmasEquippingId !== null}
                    onClick={() =>
                      void handleEquipChristmas(CHRISTMAS_FRAME_ID, isChristmasFrameEquipped)
                    }
                    className={`min-h-[30px] px-2 py-1 border font-pixel text-[9px] cursor-pointer shrink-0 disabled:opacity-60 transition-colors ${
                      isChristmasFrameEquipped
                        ? 'bg-emerald-950 border-emerald-400/70 text-emerald-200 hover:bg-rose-950/60 hover:border-rose-400/70 hover:text-rose-200'
                        : 'bg-slate-900 border-emerald-400/50 text-emerald-100 hover:bg-emerald-900/70'
                    }`}
                  >
                    {christmasEquippingId === CHRISTMAS_FRAME_ID
                      ? '...'
                      : isChristmasFrameEquipped
                      ? th
                        ? 'ถอด'
                        : zh
                        ? '卸下'
                        : 'UNEQUIP'
                      : th
                      ? 'สวมใส่'
                      : zh
                      ? '装备'
                      : 'EQUIP'}
                  </button>
                )}
              </div>

              <div className="flex items-center justify-between gap-2 px-2.5 py-2 bg-slate-950/75 border border-slate-800">
                <div className="flex flex-col gap-0.5 min-w-0">
                  <div className="font-mono-num text-[9px] text-slate-400 uppercase">
                    {th ? 'ฉายา' : zh ? '称号' : 'TITLE'}
                  </div>
                  <ResearcherTitleBadge
                    titleId={CHRISTMAS_TITLE_ID}
                    language={language}
                    variant="inline"
                    className="max-w-full"
                  />
                </div>
                {isChristmasClaimed && (
                  <button
                    type="button"
                    disabled={christmasEquippingId !== null}
                    onClick={() =>
                      void handleEquipChristmas(CHRISTMAS_TITLE_ID, isChristmasTitleEquipped)
                    }
                    className={`min-h-[30px] px-2 py-1 border font-pixel text-[9px] cursor-pointer shrink-0 disabled:opacity-60 transition-colors ${
                      isChristmasTitleEquipped
                        ? 'bg-emerald-950 border-emerald-400/70 text-emerald-200 hover:bg-rose-950/60 hover:border-rose-400/70 hover:text-rose-200'
                        : 'bg-slate-900 border-emerald-400/50 text-emerald-100 hover:bg-emerald-900/70'
                    }`}
                  >
                    {christmasEquippingId === CHRISTMAS_TITLE_ID
                      ? '...'
                      : isChristmasTitleEquipped
                      ? th
                        ? 'ถอด'
                        : zh
                        ? '卸下'
                        : 'UNEQUIP'
                      : th
                      ? 'สวมใส่'
                      : zh
                      ? '装备'
                      : 'EQUIP'}
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Limited Edition Featured Card (Full-width, 3 distinct vertical flexbox layers) */}
          {(() => {
            const owned = ownedSet.has(limitedItem.id);
            const isEquipped = profile?.equippedTitle === limitedItem.titleId;
            const insufficient = isLoggedIn && !owned && balance < limitedItem.price;
            const isBuying = busyItemId === limitedItem.id;
            const isEquipping = equippingId === limitedItem.id;

            const title = th ? limitedItem.nameTh : zh ? limitedItem.nameZh : limitedItem.nameEn;
            const subtitle = th ? limitedItem.subtitleTh : zh ? limitedItem.subtitleZh : limitedItem.subtitleEn;
            const desc = th ? limitedItem.descTh : zh ? limitedItem.descZh : limitedItem.descEn;

            return (
              <div
                key={limitedItem.id}
                className={`w-full relative chaos-void-card-shell bg-gradient-to-br from-[#02170A] via-[#010B05] to-[#000502] border-2 p-3.5 sm:p-5 transition-colors overflow-hidden ${
                  isEquipped
                    ? 'border-[#00FF66] shadow-[0_0_32px_rgba(0,255,102,0.4)]'
                    : 'border-[#00FF66]/90 shadow-[0_0_28px_rgba(0,255,102,0.28)]'
                }`}
              >
                <div aria-hidden="true" className="pointer-events-none chaos-void-scanlines opacity-35" />
                <div aria-hidden="true" className="pointer-events-none chaos-void-sweep-bar opacity-60" />

                {/* 3 Distinct Vertical Non-overlapping Layers */}
                <div className="relative z-10 flex flex-col gap-3.5 w-full">
                  {/* Layer 1 (Top): Badges (Left) + Price (Right) */}
                  <div className="flex items-center justify-between gap-2.5 w-full">
                    <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                      <span className="chaos-void-limited-badge inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#00FF66] border border-[#DCFCE7] font-chaos-display text-[10px] font-black tracking-[0.16em] text-[#010A04] uppercase">
                        <Terminal className="w-3 h-3 shrink-0" />
                        <span>LIMITED EDITION</span>
                      </span>
                      <span className="inline-flex items-center px-2 py-0.5 bg-[#021A0B] border border-[#00FF66]/60 font-chaos-mono text-[9px] tracking-[0.14em] text-[#86EFAC] uppercase">
                        {th ? 'สกินฉายา' : zh ? '称号皮肤' : 'TITLE SKIN'}
                      </span>
                    </div>

                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#010A04]/90 border border-[#00FF66]/75 font-mono-num tabular-nums text-sm font-bold text-[#86EFAC] shadow-[0_0_12px_rgba(0,255,102,0.22)] shrink-0">
                      <span>{limitedItem.price}</span>
                      <QuantaCoinIcon size={16} />
                    </div>
                  </div>

                  {/* Layer 2 (Middle): Matrix Rain Preview Frame (Fixed height h-44, locked overflow: hidden) */}
                  <div className="w-full h-44 overflow-hidden relative border border-[#00FF66]/65 bg-[#010803] flex items-center justify-center shadow-[inset_0_0_24px_rgba(0,255,102,0.14)]">
                    <ChaosVoidTitle
                      language={language}
                      variant="showcase"
                      showLimitedTag
                      className="!w-full !h-full !min-h-0 !border-0 !bg-transparent"
                    />
                  </div>

                  {/* Layer 3 (Bottom): Title Name + Short Description above Buy/Equip Actions with clear gap-3 */}
                  <div className="flex flex-col gap-3 w-full">
                    {/* Title Name & Description */}
                    <div className="space-y-1">
                      <div className="font-chaos-mono text-[10px] tracking-wider text-[#00FF66] uppercase">
                        {subtitle}
                      </div>
                      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                        <h3 className="text-sm sm:text-base font-bold leading-snug text-[#ECFDF5] tracking-wide">
                          {title}
                        </h3>
                        {(th || zh) && (
                          <span className="font-chaos-mono text-[11px] tracking-[0.14em] text-[#86EFAC]/80">
                            / {limitedItem.nameEn}
                          </span>
                        )}
                      </div>
                      <p className="text-xs leading-relaxed text-emerald-100/80">
                        {desc}
                      </p>
                      <div className="flex flex-wrap items-center gap-1.5 pt-0.5 font-chaos-mono text-[10px] text-[#86EFAC]/75">
                        <span className="px-1.5 py-0.5 bg-[#010A04] border border-[#00FF66]/35">
                          EN: {limitedItem.nameEn}
                        </span>
                        <span className="px-1.5 py-0.5 bg-[#010A04] border border-[#00FF66]/35">
                          TH: {limitedItem.nameTh}
                        </span>
                        <span className="px-1.5 py-0.5 bg-[#010A04] border border-[#00FF66]/35">
                          ZH: {limitedItem.nameZh}
                        </span>
                      </div>
                    </div>

                    {/* Action Footer */}
                    <div className="pt-2.5 border-t border-[#00FF66]/30 space-y-2">
                      {owned ? (
                        isEquipped ? (
                          <>
                            <div className="flex items-center justify-center gap-1.5 text-[11px] font-mono-num text-emerald-300">
                              <Check className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                              <span>
                                {th
                                  ? 'สวมใส่อยู่ในโปรไฟล์'
                                  : zh
                                  ? '当前已装备于个人档案'
                                  : 'Equipped on profile'}
                              </span>
                            </div>
                            <button
                              type="button"
                              disabled={isEquipping}
                              onClick={() => void handleEquip(limitedItem.id, true)}
                              className="w-full min-h-[44px] py-2.5 px-3 disabled:opacity-60 border-2 font-pixel text-xs font-bold tracking-wider transition-colors cursor-pointer bg-[#021208] hover:bg-rose-950/60 border-[#00FF66]/80 hover:border-rose-400/80 text-[#86EFAC] hover:text-rose-200"
                            >
                              {isEquipping
                                ? th
                                  ? 'กำลังถอดออก...'
                                  : zh
                                  ? '卸下中...'
                                  : 'UNEQUIPPING...'
                                : th
                                ? 'ถอดออก (ค่าเริ่มต้น)'
                                : zh
                                ? '卸下 (恢复默认)'
                                : 'UNEQUIP (DEFAULT)'}
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            disabled={isEquipping}
                            onClick={() => void handleEquip(limitedItem.id, false)}
                            className="w-full min-h-[44px] py-2.5 px-3 disabled:opacity-60 border-2 font-pixel text-xs font-bold tracking-wider transition-all cursor-pointer bg-[#00FF66] hover:bg-[#4ADE80] border-[#DCFCE7] text-[#010A04] shadow-[0_0_20px_rgba(0,255,102,0.4)]"
                          >
                            {isEquipping
                              ? th
                                ? 'กำลังสวมใส่...'
                                : zh
                                ? '装备中...'
                                : 'EQUIPPING...'
                              : th
                              ? 'สวมใส่เลย'
                              : zh
                              ? '立即装备'
                              : 'EQUIP NOW'}
                          </button>
                        )
                      ) : (
                        <>
                          {insufficient && (
                            <div className="text-[11px] font-mono-num tabular-nums text-amber-300 text-center">
                              {th
                                ? `Quanta Coin ไม่พอ (ขาดอีก ${limitedItem.price - balance} เหรียญ)`
                                : zh
                                ? `量子币不足（还差 ${limitedItem.price - balance} 枚）`
                                : `Insufficient balance (need ${limitedItem.price - balance} more)`}
                            </div>
                          )}
                          <button
                            type="button"
                            disabled={isBuying || authBusy}
                            onClick={() => void handleBuy(limitedItem.id, limitedItem.price)}
                            className={`w-full min-h-[44px] py-2.5 px-3 border-2 font-pixel text-xs font-bold tracking-wider inline-flex items-center justify-center gap-2 transition-all cursor-pointer ${
                              insufficient
                                ? 'bg-slate-900/90 border-amber-500/50 text-amber-200/85 hover:border-amber-400'
                                : 'bg-gradient-to-b from-[#00FF66] to-[#059669] hover:from-[#86EFAC] hover:to-[#10B981] border-[#DCFCE7] text-[#010A04] shadow-[0_0_22px_rgba(0,255,102,0.38)]'
                            }`}
                          >
                            <QuantaCoinIcon size={15} />
                            <span>
                              {isBuying
                                ? th
                                  ? 'กำลังทำรายการ...'
                                  : zh
                                  ? '正在购买...'
                                  : 'PURCHASING...'
                                : th
                                ? `ซื้อด้วย ${limitedItem.price} Quanta Coin`
                                : zh
                                ? `${limitedItem.price} 量子币购买`
                                : `BUY FOR ${limitedItem.price} QUANTA COIN`}
                            </span>
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* Regular Premium Items: Symmetrical 2-Column Grid (items-stretch, mt-auto aligned buttons) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
            {regularItems.map((item) => {
              const owned = ownedSet.has(item.id);
              const isEquipped =
                item.kind === 'avatar'
                  ? profile?.selectedAvatar === item.avatarId
                  : item.kind === 'frame'
                  ? profile?.selectedFrame === item.frameId
                  : profile?.equippedTitle === item.titleId;
              const insufficient = isLoggedIn && !owned && balance < item.price;
              const isBuying = busyItemId === item.id;
              const isEquipping = equippingId === item.id;

              const title = th ? item.nameTh : zh ? item.nameZh : item.nameEn;
              const subtitle = th ? item.subtitleTh : zh ? item.subtitleZh : item.subtitleEn;
              const desc = th ? item.descTh : zh ? item.descZh : item.descEn;

              return (
                <div
                  key={item.id}
                  className={`h-full flex flex-col justify-between p-3.5 sm:p-4 border-2 transition-colors relative shop-premium-card bg-gradient-to-b from-[var(--theme-bg-elevated)] via-[var(--theme-bg-panel)] to-[var(--theme-bg-deep)] ${
                    isEquipped
                      ? 'border-emerald-400 shadow-[0_0_24px_rgba(52,211,153,0.22)]'
                      : 'border-[#FACC15]/85 shadow-[0_0_24px_rgba(250,204,21,0.18)]'
                  }`}
                >
                  <div aria-hidden="true" className="shop-premium-card-sheen pointer-events-none" />

                  {/* Top Details (Badge, Price, Preview, Description) */}
                  <div className="relative z-10 flex flex-col gap-3">
                    {/* Header Badge & Price */}
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-amber-500/15 border border-[#FACC15]/70 font-pixel text-[9px] tracking-wider text-[#FEF08A]">
                        <Sparkles className="w-3 h-3 text-[#FACC15]" />
                        <span>
                          {th ? 'พรีเมียมพิเศษ' : zh ? '典藏限定' : 'EXCLUSIVE'}
                        </span>
                      </span>

                      <div className="inline-flex items-center gap-1.5 font-mono-num tabular-nums font-bold text-xs text-[#FEF08A]">
                        <span>{item.price}</span>
                        <QuantaCoinIcon size={15} />
                      </div>
                    </div>

                    {/* Preview Pedestal (Uniform height for symmetry) */}
                    <div className="relative flex items-center justify-center h-28 sm:h-32 bg-[#040712]/90 border border-[#FACC15]/35 overflow-hidden">
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute w-28 h-28 sm:w-32 sm:h-32 animate-shop-aura-pulse"
                        style={{
                          background:
                            'radial-gradient(circle, rgba(250,204,21,0.22) 0%, rgba(56,189,248,0.14) 45%, transparent 72%)',
                        }}
                      />
                      <div className="relative z-10 p-1.5 sm:p-2 bg-[#060B18]/70 border border-[#FACC15]/40 shadow-[0_0_22px_rgba(250,204,21,0.2)]">
                        {item.kind === 'avatar' && item.avatarId ? (
                          <PixelAvatar
                            avatarId={item.avatarId}
                            className="w-[72px] h-[72px] sm:w-20 sm:h-20"
                          />
                        ) : (
                          <PixelFrame
                            frameId={item.frameId ?? 'quantum_aureole'}
                            sizeClass="w-[72px] h-[72px] sm:w-20 sm:h-20"
                          />
                        )}
                      </div>
                    </div>

                    {/* Metadata */}
                    <div className="space-y-1">
                      <div className="font-pixel text-[10px] text-[var(--theme-accent)] tracking-wider">
                        {subtitle}
                      </div>
                      <h3 className="text-sm sm:text-base font-bold text-white leading-snug">
                        {title}
                      </h3>
                      <p className="text-xs leading-relaxed text-slate-300">
                        {desc}
                      </p>
                    </div>
                  </div>

                  {/* Action Footer pinned to bottom plane with mt-auto */}
                  <div className="relative z-10 mt-auto pt-3 border-t border-slate-800/90 space-y-2">
                    {owned ? (
                      isEquipped ? (
                        <>
                          <div className="flex items-center justify-center gap-1.5 text-[11px] font-mono-num text-emerald-300">
                            <Check className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                            <span>
                              {th
                                ? 'สวมใส่อยู่ในโปรไฟล์'
                                : zh
                                ? '当前已装备于个人档案'
                                : 'Equipped on profile'}
                            </span>
                          </div>
                          <button
                            type="button"
                            disabled={isEquipping}
                            onClick={() => void handleEquip(item.id, true)}
                            className="w-full min-h-[44px] py-2.5 px-3 disabled:opacity-60 border-2 font-pixel text-xs font-bold tracking-wider transition-colors cursor-pointer bg-slate-900/90 hover:bg-rose-950/60 border-emerald-400/80 hover:border-rose-400/80 text-emerald-200 hover:text-rose-200"
                          >
                            {isEquipping
                              ? th
                                ? 'กำลังถอดออก...'
                                : zh
                                ? '卸下中...'
                                : 'UNEQUIPPING...'
                              : th
                              ? 'ถอดออก (ค่าเริ่มต้น)'
                              : zh
                              ? '卸下 (恢复默认)'
                              : 'UNEQUIP (DEFAULT)'}
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          disabled={isEquipping}
                          onClick={() => void handleEquip(item.id, false)}
                          className="w-full min-h-[44px] py-2.5 px-3 disabled:opacity-60 border-2 font-pixel text-xs font-bold tracking-wider transition-all cursor-pointer bg-[var(--theme-accent)] hover:bg-[var(--theme-accent-light)] border-[var(--theme-accent-text)] text-slate-950 shadow-[0_0_16px_rgba(var(--theme-glow-rgb),0.35)]"
                        >
                          {isEquipping
                            ? th
                              ? 'กำลังสวมใส่...'
                              : zh
                              ? '装备中...'
                              : 'EQUIPPING...'
                            : th
                            ? 'สวมใส่เลย'
                            : zh
                            ? '立即装备'
                            : 'EQUIP NOW'}
                        </button>
                      )
                    ) : (
                      <>
                        {insufficient && (
                          <div className="text-[11px] font-mono-num tabular-nums text-amber-300 text-center">
                            {th
                              ? `Quanta Coin ไม่พอ (ขาดอีก ${item.price - balance} เหรียญ)`
                              : zh
                              ? `量子币不足（还差 ${item.price - balance} 枚）`
                              : `Insufficient balance (need ${item.price - balance} more)`}
                          </div>
                        )}
                        <button
                          type="button"
                          disabled={isBuying || authBusy}
                          onClick={() => void handleBuy(item.id, item.price)}
                          className={`w-full min-h-[44px] py-2.5 px-3 border-2 font-pixel text-xs font-bold tracking-wider inline-flex items-center justify-center gap-2 transition-all cursor-pointer ${
                            insufficient
                              ? 'bg-slate-900/90 border-amber-500/50 text-amber-200/85 hover:border-amber-400'
                              : 'bg-gradient-to-b from-[#FACC15] to-[#CA8A04] hover:from-[#FEF08A] hover:to-[#EAB308] border-[#FEF08A] text-slate-950 shadow-[0_0_16px_rgba(250,204,21,0.3)]'
                          }`}
                        >
                          <QuantaCoinIcon size={15} />
                          <span>
                            {isBuying
                              ? th
                                ? 'กำลังทำรายการ...'
                                : zh
                                ? '正在购买...'
                                : 'PURCHASING...'
                              : th
                              ? `ซื้อด้วย ${item.price} Quanta Coin`
                              : zh
                              ? `${item.price} 量子币购买`
                              : `BUY FOR ${item.price} QUANTA COIN`}
                          </span>
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Pinned Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 px-4 py-3 sm:px-6 sm:py-3.5 border-t border-slate-800 text-[11px] text-slate-400 shrink-0">
          <span className="flex-1 min-w-[180px] leading-snug">
            {th
              ? 'สามารถกดสวมใส่หรือถอดออกได้ทันที หรือสลับใช้งานได้ในหน้า "โปรไฟล์ส่วนตัว"'
              : zh
              ? '购买后可在此直接装备或卸下，也可随时在“个人档案”中切换默认外观。'
              : 'Equip or unequip directly here, or manage anytime inside your Researcher Profile.'}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] sm:min-h-[36px] px-4 py-2 sm:py-1.5 bg-[var(--theme-bg-surface)] hover:bg-[var(--theme-bg-hover)] border border-slate-700 text-xs font-pixel text-slate-200 cursor-pointer ml-auto shrink-0"
          >
            {th ? 'ปิด' : zh ? '关闭' : 'CLOSE'}
          </button>
        </div>
      </div>

      {/* Surprise Gratitude Reward Modal */}
      {surpriseOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/92 backdrop-blur-sm px-4 py-6"
        >
          <div className="relative w-full max-w-lg overflow-hidden bg-gradient-to-b from-[#1C1404] via-[#0B0812] to-[#060913] border-2 border-[#FDE047] shadow-[0_0_48px_rgba(250,204,21,0.36),6px_6px_0_rgba(2,6,23,0.96)] p-5 sm:p-7 space-y-5 text-center font-sans">
            <div aria-hidden="true" className="pointer-events-none luxury-gold-sweep-bar opacity-60" />

            <div className="relative z-10 flex flex-col items-center gap-2">
              <div className="w-12 h-12 flex items-center justify-center bg-[#FACC15]/15 border-2 border-[#FEF08A] text-[#FEF08A] shadow-[0_0_24px_rgba(250,204,21,0.45)]">
                <Sparkles className="w-6 h-6 text-[#FEF08A]" />
              </div>
              <div className="font-mono-num text-[10px] font-bold tracking-[0.26em] text-[#FDE047] uppercase">
                {th ? 'ปลดล็อกรางวัลพิเศษแล้ว' : zh ? '特别奖励已解锁' : 'SPECIAL REWARD UNLOCKED'}
              </div>
              <h3 className="text-base sm:text-lg font-bold text-[#FEF9C3] leading-relaxed px-1">
                {th
                  ? 'แทนคำขอบคุณที่เล่นเกมsubatomic หวังว่าจะเจอคุณอีก'
                  : zh
                  ? '感谢游玩 SUBATOMIC，期待与你再次相遇。'
                  : 'In gratitude for playing SUBATOMIC. Hope to see you again.'}
              </h3>
            </div>

            <div className="relative z-10 space-y-2">
              <div className="font-mono-num text-[10px] tracking-[0.18em] text-[#FDE047]/85 uppercase">
                {th
                  ? 'ป้ายชื่อพิเศษ · LUXURY GOLD SHIMMER'
                  : zh
                  ? '专属金色流光称号'
                  : 'EXCLUSIVE LUXURY GOLD TITLE'}
              </div>
              <GoldShimmerTitle language={language} variant="showcase" showSpecialTag />
            </div>

            <div className="relative z-10 flex flex-wrap items-center justify-center gap-2.5 pt-1">
              <button
                type="button"
                disabled={goldEquipping}
                onClick={() => void handleToggleGold()}
                className="flex-1 min-w-[160px] min-h-[44px] px-4 py-2.5 bg-gradient-to-b from-[#FEF08A] via-[#FACC15] to-[#CA8A04] hover:from-[#FEF9C3] hover:to-[#EAB308] disabled:opacity-60 border-2 border-[#FEF9C3] font-pixel text-xs font-bold tracking-wider text-slate-950 shadow-[0_0_24px_rgba(250,204,21,0.45),2px_2px_0_rgba(2,6,23,0.92)] cursor-pointer transition-all"
              >
                {goldEquipping
                  ? th
                    ? 'กำลังสวมใส่...'
                    : zh
                    ? '装备中...'
                    : 'EQUIPPING...'
                  : isGoldEquipped
                  ? th
                    ? 'สวมใส่อยู่แล้ว'
                    : zh
                    ? '已装备'
                    : 'EQUIPPED'
                  : th
                  ? 'สวมใส่เลย'
                  : zh
                  ? '立即装备'
                  : 'EQUIP NOW'}
              </button>
              <button
                type="button"
                onClick={() => setSurpriseOpen(false)}
                className="min-h-[44px] px-5 py-2.5 bg-[var(--theme-bg-surface)] hover:bg-[var(--theme-bg-hover)] border-2 border-slate-600 font-pixel text-xs text-slate-200 cursor-pointer"
              >
                {th ? 'ปิด' : zh ? '关闭' : 'CLOSE'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
