import React, { useEffect, useId, useRef, useState } from 'react';
import { AlertTriangle, Clock, Gift } from 'lucide-react';
import { Language } from '../types/game';
import {
  DAILY_QUANTA_COIN_AMOUNT,
  formatDailyCoinHMS,
} from '../utils/dailyCoin';

interface QuantaCoinIconProps {
  size?: number;
  className?: string;
  sparkling?: boolean;
}

/**
 * Classic minted gold coin SVG with reeded edge, metallic multi-stop gradient,
 * diagonal specular reflection, soft bottom drop shadow, and warm golden glow.
 */
export const QuantaCoinIcon: React.FC<QuantaCoinIconProps> = ({
  size = 20,
  className = '',
  sparkling = false,
}) => {
  const uid = useId().replace(/:/g, '');
  const outerRimGrad = `qc-outer-${uid}`;
  const reededGrad = `qc-reed-${uid}`;
  const faceGrad = `qc-face-${uid}`;
  const bevelGrad = `qc-bevel-${uid}`;
  const emblemGrad = `qc-emblem-${uid}`;
  const sheenGrad = `qc-sheen-${uid}`;
  const clipId = `qc-clip-${uid}`;

  return (
    <span
      className={`relative inline-flex items-center justify-center shrink-0 drop-shadow-[0_0_6px_rgba(250,204,21,0.45)] ${className}`}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0 overflow-visible"
      >
        <defs>
          <linearGradient id={outerRimGrad} x1="5" y1="4" x2="31" y2="32" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFBEB" />
            <stop offset="22%" stopColor="#FEF08A" />
            <stop offset="55%" stopColor="#D97706" />
            <stop offset="85%" stopColor="#92400E" />
            <stop offset="100%" stopColor="#451A03" />
          </linearGradient>
          <linearGradient id={reededGrad} x1="4" y1="6" x2="32" y2="30" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="50%" stopColor="#B45309" />
            <stop offset="100%" stopColor="#78350F" />
          </linearGradient>
          <radialGradient id={faceGrad} cx="36%" cy="30%" r="74%">
            <stop offset="0%" stopColor="#EAB308" />
            <stop offset="48%" stopColor="#A16207" />
            <stop offset="86%" stopColor="#713F12" />
            <stop offset="100%" stopColor="#422006" />
          </radialGradient>
          <linearGradient id={bevelGrad} x1="29" y1="29" x2="7" y2="7" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FEF9C3" />
            <stop offset="45%" stopColor="#CA8A04" />
            <stop offset="100%" stopColor="#451A03" />
          </linearGradient>
          <linearGradient id={emblemGrad} x1="12" y1="9" x2="24" y2="26" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFBEB" />
            <stop offset="45%" stopColor="#FDE047" />
            <stop offset="100%" stopColor="#92400E" />
          </linearGradient>
          <linearGradient id={sheenGrad} x1="8" y1="5" x2="24" y2="27" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.45" />
            <stop offset="45%" stopColor="#FEF08A" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>
          <clipPath id={clipId}>
            <circle cx="18" cy="17.5" r="14.2" />
          </clipPath>
        </defs>

        {/* Soft bottom ambient drop shadow */}
        <ellipse cx="18" cy="33.4" rx="10.5" ry="1.9" fill="#000000" fillOpacity="0.55" />

        {/* Lower metallic thickness edge (3D coin depth) */}
        <circle cx="18" cy="18.7" r="14.6" fill="#451A03" />

        {/* Minted reeded / serrated coin rim */}
        <circle
          cx="18"
          cy="17.5"
          r="14.6"
          fill={`url(#${outerRimGrad})`}
          stroke="#451A03"
          strokeWidth="0.9"
        />
        <circle
          cx="18"
          cy="17.5"
          r="13.5"
          stroke={`url(#${reededGrad})`}
          strokeWidth="1.35"
          strokeDasharray="1.4 1.35"
        />

        {/* Recessed coin field with inner metallic bevel */}
        <circle
          cx="18"
          cy="17.5"
          r="11.6"
          fill={`url(#${faceGrad})`}
          stroke={`url(#${bevelGrad})`}
          strokeWidth="1.15"
        />

        {/* Fine classical mint inner ring */}
        <circle
          cx="18"
          cy="17.5"
          r="9.6"
          stroke="#FEF08A"
          strokeOpacity="0.32"
          strokeWidth="0.65"
        />

        {/* Embossed Quantum-Q Diamond Crest */}
        <path
          d="M18 10.1L24.2 16.3L18 22.5L11.8 16.3L18 10.1Z"
          stroke="#451A03"
          strokeOpacity="0.6"
          strokeWidth="2.4"
          transform="translate(0 0.7)"
        />
        <path
          d="M18 10.1L24.2 16.3L18 22.5L11.8 16.3L18 10.1Z"
          stroke={`url(#${emblemGrad})`}
          strokeWidth="1.65"
          fill="#422006"
          fillOpacity="0.35"
        />
        <path
          d="M18 13.5L20.8 16.3L18 19.1L15.2 16.3L18 13.5Z"
          fill={`url(#${emblemGrad})`}
        />
        <path
          d="M20.2 19.7L24.1 23.6"
          stroke={`url(#${emblemGrad})`}
          strokeWidth="1.95"
          strokeLinecap="square"
        />

        {/* Diagonal metallic specular sheen */}
        <g clipPath={`url(#${clipId})`}>
          <path
            d="M4 13L21 2L28 6L10 25Z"
            fill={`url(#${sheenGrad})`}
          />
          {sparkling && (
            <rect
              x="0"
              y="0"
              width="10"
              height="40"
              fill="#FFFBEB"
              fillOpacity="0.55"
              className="animate-quanta-coin-glint"
            />
          )}
        </g>

        {/* Top-left rim highlight arc */}
        <path
          d="M8.6 9.5A12.4 12.4 0 0 1 22.5 5.4"
          stroke="#FFFBEB"
          strokeOpacity="0.72"
          strokeWidth="1"
          strokeLinecap="round"
        />
      </svg>

      {/* Crisp geometric gold sparkle stars during claim */}
      {sparkling && (
        <>
          <svg
            width="10"
            height="10"
            viewBox="0 0 12 12"
            aria-hidden="true"
            className="pointer-events-none absolute -top-1 -right-1 animate-quanta-sparkle"
          >
            <path d="M6 0L7.3 4.7L12 6L7.3 7.3L6 12L4.7 7.3L0 6L4.7 4.7Z" fill="#FEF08A" />
          </svg>
          <svg
            width="8"
            height="8"
            viewBox="0 0 12 12"
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-0.5 -left-1 animate-quanta-sparkle"
            style={{ animationDelay: '120ms' }}
          >
            <path d="M6 0L7.3 4.7L12 6L7.3 7.3L6 12L4.7 7.3L0 6L4.7 4.7Z" fill="#FACC15" />
          </svg>
        </>
      )}
    </span>
  );
};

interface QuantaCoinHeaderControlProps {
  language: Language;
  balance: number;
  isLoggedIn: boolean;
  hasClaimedWelcome: boolean;
  claimBusy: boolean;
  dailyCoinReady: boolean;
  dailyCoinRemainingMs: number;
  dailyCoinClaimBusy: boolean;
  dailyCoinError?: { code: string; message: string } | null;
  authBusy: boolean;
  onOpenLoginModal: () => void;
  onClaimWelcomeQuanta: () => void;
  onClaimDailyCoin: () => void;
}

export const QuantaCoinHeaderControl: React.FC<QuantaCoinHeaderControlProps> = ({
  language,
  balance,
  isLoggedIn,
  hasClaimedWelcome,
  claimBusy,
  dailyCoinReady,
  dailyCoinRemainingMs,
  dailyCoinClaimBusy,
  dailyCoinError = null,
  authBusy,
  onOpenLoginModal,
  onClaimWelcomeQuanta,
  onClaimDailyCoin,
}) => {
  const th = language === 'th';
  const zh = language === 'zh';
  const targetBalance = isLoggedIn ? Math.max(0, Math.floor(balance)) : 0;
  const showWelcomeButton = !isLoggedIn || !hasClaimedWelcome;

  const [displayedBalance, setDisplayedBalance] = useState(targetBalance);
  const [sparkling, setSparkling] = useState(false);
  const prevBalanceRef = useRef(targetBalance);
  const prevLoggedInRef = useRef(isLoggedIn);

  useEffect(() => {
    const wasLoggedIn = prevLoggedInRef.current;
    const prevBalance = prevBalanceRef.current;
    prevLoggedInRef.current = isLoggedIn;
    prevBalanceRef.current = targetBalance;

    if (isLoggedIn && wasLoggedIn && targetBalance > prevBalance) {
      setSparkling(true);
      const startVal = prevBalance;
      const diff = targetBalance - startVal;
      const durationMs = 620;
      const startTs = performance.now();
      let rafId = 0;

      const step = (now: number) => {
        const t = Math.min(1, (now - startTs) / durationMs);
        const eased = 1 - Math.pow(1 - t, 3);
        setDisplayedBalance(Math.round(startVal + diff * eased));
        if (t < 1) {
          rafId = window.requestAnimationFrame(step);
        } else {
          setDisplayedBalance(targetBalance);
        }
      };

      rafId = window.requestAnimationFrame(step);
      const sparkleTimer = window.setTimeout(() => setSparkling(false), 920);
      return () => {
        window.cancelAnimationFrame(rafId);
        window.clearTimeout(sparkleTimer);
      };
    }

    setDisplayedBalance(targetBalance);
    setSparkling(false);
  }, [targetBalance, isLoggedIn]);

  const welcomeLabel = !isLoggedIn
    ? th
      ? 'เข้าสู่ระบบเพื่อรับฟรี 50 Quanta Coin'
      : zh
      ? '登录免费领取 50 量子币'
      : 'SIGN IN FOR 50 FREE QUANTA COIN'
    : claimBusy
    ? th
      ? 'กำลังรับสิทธิ์...'
      : zh
      ? '领取中...'
      : 'CLAIMING...'
    : th
    ? 'รับฟรี 50 Quanta Coin'
    : zh
    ? '免费领取 50 量子币'
    : 'CLAIM 50 FREE QUANTA COIN';

  const hudTooltip = !isLoggedIn
    ? th
      ? 'เข้าสู่ระบบเพื่อรับฟรี +5 Quanta Coin ทุก 24 ชั่วโมง'
      : zh
      ? '登录后每 24 小时可免费领取 +5 量子币'
      : 'Sign in to claim +5 free Quanta Coin every 24 hours'
    : dailyCoinReady
    ? th
      ? `Quanta Coin คงเหลือ: ${targetBalance} · พร้อมรับฟรี +${DAILY_QUANTA_COIN_AMOUNT} QC วันนี้`
      : zh
      ? `量子币余额：${targetBalance} · 今日 +${DAILY_QUANTA_COIN_AMOUNT} QC 可领取`
      : `Quanta Coin Balance: ${targetBalance} · Daily +${DAILY_QUANTA_COIN_AMOUNT} QC ready`
    : th
    ? `Quanta Coin คงเหลือ: ${targetBalance} · รับได้อีกครั้งใน ${formatDailyCoinHMS(dailyCoinRemainingMs)}`
    : zh
    ? `量子币余额：${targetBalance} · 下次领取倒计时 ${formatDailyCoinHMS(dailyCoinRemainingMs)}`
    : `Quanta Coin Balance: ${targetBalance} · Next claim in ${formatDailyCoinHMS(dailyCoinRemainingMs)}`;

  const dailyCountdownText = formatDailyCoinHMS(dailyCoinRemainingMs);

  return (
    <div className="inline-flex flex-wrap items-center justify-end gap-1.5 sm:gap-2 shrink-0 max-w-full">
      {/* Frameless / Borderless floating balance readout with red notification dot when daily coin is ready */}
      <div
        title={hudTooltip}
        className="relative inline-flex items-center gap-1 px-1 py-0.5 select-none shrink-0 cursor-default"
      >
        <span className="font-mono-num text-sm md:text-base font-bold text-[#FEF08A] tracking-tight tabular-nums leading-none drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]">
          {displayedBalance}
        </span>
        <QuantaCoinIcon size={20} className="md:w-[22px] md:h-[22px]" sparkling={sparkling} />
        {isLoggedIn && dailyCoinReady && !dailyCoinError && (
          <span
            aria-label={
              th
                ? 'มีเหรียญฟรีรายวันพร้อมรับ'
                : zh
                ? '每日免费量子币可领取'
                : 'Daily free coins ready to claim'
            }
            className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-rose-500 border border-slate-950 shadow-[0_0_8px_rgba(244,63,94,0.85)] animate-daily-noti-dot"
          />
        )}
      </div>

      {/* Logged-in Daily Free +5 QC Claim Button / Error Retry / Live 24h Countdown */}
      {isLoggedIn &&
        (dailyCoinReady && dailyCoinError ? (
          <button
            type="button"
            disabled={dailyCoinClaimBusy}
            onClick={onClaimDailyCoin}
            title={
              th
                ? `รับเหรียญไม่สำเร็จ (${dailyCoinError.code}) — กดเพื่อลองใหม่`
                : zh
                ? `领取失败 (${dailyCoinError.code}) — 点击重试`
                : `Claim failed (${dailyCoinError.code}) — click to retry`
            }
            className="inline-flex items-center gap-1 px-2 py-1.5 bg-rose-950/85 hover:bg-rose-900/85 disabled:opacity-60 border border-rose-400/80 text-[11px] font-pixel font-semibold tracking-wide text-rose-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-[2px_2px_0_rgba(2,6,23,0.85)]"
          >
            <AlertTriangle className="w-3 h-3 text-rose-300 shrink-0" />
            <span className="font-mono-num tabular-nums">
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
        ) : dailyCoinReady ? (
          <button
            type="button"
            disabled={dailyCoinClaimBusy}
            onClick={onClaimDailyCoin}
            title={
              th
                ? `รับฟรี +${DAILY_QUANTA_COIN_AMOUNT} Quanta Coin (ทุก 24 ชั่วโมง)`
                : zh
                ? `免费领取 +${DAILY_QUANTA_COIN_AMOUNT} 量子币（每 24 小时）`
                : `Claim +${DAILY_QUANTA_COIN_AMOUNT} free Quanta Coin (every 24h)`
            }
            className="relative inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-gradient-to-b from-[#FACC15] to-[#CA8A04] hover:from-[#FEF08A] hover:to-[#EAB308] disabled:opacity-60 border border-[#FEF08A] text-[11px] font-mono-num font-bold tabular-nums text-slate-950 transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-[0_0_12px_rgba(250,204,21,0.34),2px_2px_0_rgba(2,6,23,0.9)]"
          >
            <Gift className="w-3 h-3 shrink-0" />
            <span className="font-mono-num tabular-nums">
              {dailyCoinClaimBusy
                ? th
                  ? 'กำลังรับ...'
                  : zh
                  ? '领取中...'
                  : 'CLAIMING...'
                : `+${DAILY_QUANTA_COIN_AMOUNT} QC`}
            </span>
            {!dailyCoinClaimBusy && (
              <span
                aria-hidden="true"
                className="w-1.5 h-1.5 bg-rose-600 border border-rose-200 animate-daily-noti-dot shrink-0"
              />
            )}
          </button>
        ) : (
          <div
            role="status"
            title={
              th
                ? `รับ +${DAILY_QUANTA_COIN_AMOUNT} QC ฟรีได้อีกครั้งใน ${dailyCountdownText}`
                : zh
                ? `${dailyCountdownText} 后可再次领取 +${DAILY_QUANTA_COIN_AMOUNT} QC`
                : `Next +${DAILY_QUANTA_COIN_AMOUNT} QC claim available in ${dailyCountdownText}`
            }
            className="inline-flex items-center gap-1 px-2 py-1.5 bg-[var(--theme-bg-header)]/80 border border-slate-700/85 text-[11px] font-mono-num font-bold text-slate-300 tabular-nums whitespace-nowrap shrink-0 select-none shadow-[2px_2px_0_rgba(2,6,23,0.8)]"
          >
            <Clock className="w-3 h-3 text-slate-500 shrink-0" />
            <span>{dailyCountdownText}</span>
          </div>
        ))}

      {/* One-time 50 Quanta Coin Claim / Sign-in Button */}
      {showWelcomeButton && (
        <button
          type="button"
          disabled={claimBusy || authBusy}
          onClick={isLoggedIn ? onClaimWelcomeQuanta : onOpenLoginModal}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 md:px-3 md:py-2 bg-gradient-to-b from-[#FACC15] to-[#CA8A04] hover:from-[#FEF08A] hover:to-[#EAB308] disabled:opacity-60 border-2 border-[#FEF08A]/85 text-[11px] md:text-xs font-pixel font-bold tracking-wide tabular-nums text-slate-950 transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-[0_0_14px_rgba(250,204,21,0.28),2px_2px_0_rgba(2,6,23,0.9)]"
        >
          <span>{welcomeLabel}</span>
        </button>
      )}
    </div>
  );
};
