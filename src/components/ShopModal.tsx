import React, { useState } from 'react';
import {
  AlertTriangle,
  Check,
  LogIn,
  ShoppingBag,
  Sparkles,
  X,
} from 'lucide-react';
import { SHOP_ITEMS, ShopItemId } from '../data/shopItems';
import { Language, ResearcherProfile } from '../types/game';
import { PixelAvatar } from './PixelAvatar';
import { PixelFrame } from './PixelFrame';
import { QuantaCoinIcon } from './QuantaCoinBadge';

interface ShopModalProps {
  language: Language;
  profile: ResearcherProfile | null;
  authBusy: boolean;
  onRequestSignIn: () => void;
  onPurchaseItem: (itemId: ShopItemId) => Promise<{
    purchased: boolean;
    reason: 'purchased' | 'already_owned' | 'insufficient_coins';
    quantaCoins: number;
  }>;
  onEquipItem: (itemId: ShopItemId) => Promise<void>;
  onClose: () => void;
}

export const ShopModal: React.FC<ShopModalProps> = ({
  language,
  profile,
  authBusy,
  onRequestSignIn,
  onPurchaseItem,
  onEquipItem,
  onClose,
}) => {
  const th = language === 'th';
  const zh = language === 'zh';

  const [busyItemId, setBusyItemId] = useState<ShopItemId | null>(null);
  const [equippingId, setEquippingId] = useState<ShopItemId | null>(null);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'warning' | 'error';
    message: string;
  } | null>(null);

  const isLoggedIn = Boolean(profile);
  const balance = profile ? Math.max(0, Math.floor(profile.quantaCoins ?? 0)) : 0;
  const ownedSet = new Set(profile?.ownedShopItems ?? []);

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

    if (ownedSet.has(itemId)) return;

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
    } catch {
      setFeedback({
        type: 'error',
        message: th
          ? 'ไม่สามารถทำรายการได้ กรุณาลองใหม่อีกครั้ง'
          : zh
          ? '购买失败，请稍后重试。'
          : 'Unable to complete purchase. Please try again.',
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

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 backdrop-blur-xs px-3 sm:px-4 py-3 sm:py-4"
    >
      <div className="w-full max-w-2xl bg-[var(--theme-bg-panel)] border-2 border-[#FACC15]/85 shadow-[0_0_32px_rgba(250,204,21,0.2),4px_4px_0_rgba(2,6,23,0.95)] flex flex-col max-h-[85dvh] font-sans">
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
                  ? 'ไอเทมระดับพรีเมียมสำหรับแลกด้วย Quanta Coin (2 รายการ)'
                  : zh
                  ? '仅限使用量子币兑换的典藏限定外观（共 2 件）'
                  : 'Exclusive Quanta Coin Collection (2 Limited Items)'}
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
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-4 py-3.5 sm:px-6 sm:py-4 space-y-3.5">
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
              <span>{feedback.message}</span>
            </div>
          )}

          {/* Strictly 2 Exclusive Premium Shop Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
            {SHOP_ITEMS.map((item) => {
              const owned = ownedSet.has(item.id);
              const isEquipped =
                item.kind === 'avatar'
                  ? profile?.selectedAvatar === item.avatarId
                  : profile?.selectedFrame === item.frameId;
              const insufficient = isLoggedIn && !owned && balance < item.price;
              const isBuying = busyItemId === item.id;
              const isEquipping = equippingId === item.id;

              const title = th ? item.nameTh : zh ? item.nameZh : item.nameEn;
              const subtitle = th ? item.subtitleTh : zh ? item.subtitleZh : item.subtitleEn;
              const desc = th ? item.descTh : zh ? item.descZh : item.descEn;

              return (
                <div
                  key={item.id}
                  className={`shop-premium-card h-auto flex flex-col justify-between gap-3 sm:gap-4 p-3.5 sm:p-4 border-2 bg-gradient-to-b from-[var(--theme-bg-elevated)] via-[var(--theme-bg-panel)] to-[var(--theme-bg-deep)] transition-colors ${
                    isEquipped
                      ? 'border-emerald-400 shadow-[0_0_24px_rgba(52,211,153,0.22)]'
                      : 'border-[#FACC15]/85 shadow-[0_0_24px_rgba(250,204,21,0.18)]'
                  }`}
                >
                  <div aria-hidden="true" className="shop-premium-card-sheen" />

                  {/* Top Exclusive Tag + Preview + Metadata */}
                  <div className="relative z-10 space-y-2.5 sm:space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-amber-500/15 border border-[#FACC15]/70 font-pixel text-[9px] tracking-wider text-[#FEF08A]">
                        <Sparkles className="w-3 h-3 text-[#FACC15]" />
                        <span>
                          {th ? 'พรีเมียมพิเศษ' : zh ? '典藏限定' : 'EXCLUSIVE'}
                        </span>
                      </span>
                      <div className="inline-flex items-center gap-1 font-mono-num tabular-nums text-xs font-bold text-[#FEF08A]">
                        <span>{item.price}</span>
                        <QuantaCoinIcon size={15} />
                      </div>
                    </div>

                    {/* Compact Animated Pixel Preview Pedestal */}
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

                    {/* Item Metadata */}
                    <div className="space-y-1">
                      <div className="font-pixel text-[10px] tracking-wider text-[var(--theme-accent)]">
                        {subtitle}
                      </div>
                      <h3 className="text-sm sm:text-base font-bold text-white leading-snug">
                        {title}
                      </h3>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        {desc}
                      </p>
                    </div>
                  </div>

                  {/* Action Footer */}
                  <div className="relative z-10 pt-2.5 border-t border-slate-800/90 space-y-2">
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
                            className="w-full min-h-[44px] py-2.5 px-3 bg-slate-900/90 hover:bg-rose-950/60 disabled:opacity-60 border-2 border-emerald-400/80 hover:border-rose-400/80 text-emerald-200 hover:text-rose-200 font-pixel text-xs font-bold tracking-wider transition-colors cursor-pointer"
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
                          className="w-full min-h-[44px] py-2.5 px-3 bg-[var(--theme-accent)] hover:bg-[var(--theme-accent-light)] disabled:opacity-60 border-2 border-[var(--theme-accent-text)] text-slate-950 font-pixel text-xs font-bold tracking-wider transition-all cursor-pointer shadow-[0_0_16px_rgba(var(--theme-glow-rgb),0.35)]"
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
    </div>
  );
};
