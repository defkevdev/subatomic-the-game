import React from 'react';
import { LogIn, X } from 'lucide-react';
import { Language } from '../types/game';
import { QuantaCoinIcon } from './QuantaCoinBadge';

interface QuantaLoginModalProps {
  language: Language;
  authBusy: boolean;
  errorMessage: string | null;
  onConfirmLogin: () => void;
  onClose: () => void;
}

export const QuantaLoginModal: React.FC<QuantaLoginModalProps> = ({
  language,
  authBusy,
  errorMessage,
  onConfirmLogin,
  onClose,
}) => {
  const th = language === 'th';
  const zh = language === 'zh';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="quanta-login-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#020617]/85 backdrop-blur-xs px-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-[#060D1C] border-2 border-[#FACC15] p-5 sm:p-6 shadow-[0_0_28px_rgba(250,204,21,0.2),6px_6px_0_rgba(2,6,23,0.95)] space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 bg-[#0B1428] border-2 border-[#D97706] flex items-center justify-center shrink-0">
              <QuantaCoinIcon size={28} />
            </div>
            <div className="min-w-0">
              <div className="font-pixel text-[10px] tracking-widest text-[#FACC15]">
                {th ? 'สิทธิพิเศษนักวิจัยใหม่' : zh ? '研究员专属福利' : 'RESEARCHER WELCOME GRANT'}
              </div>
              <h2
                id="quanta-login-modal-title"
                className="font-pixel text-sm sm:text-base font-bold text-white leading-snug mt-0.5"
              >
                {th
                  ? 'เข้าสู่ระบบเพื่อรับฟรี 50 Quanta Coin'
                  : zh
                  ? '登录免费领取 50 量子币'
                  : 'SIGN IN FOR 50 QUANTA COIN'}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={th ? 'ปิดหน้าต่าง' : zh ? '关闭' : 'Close'}
            className="w-8 h-8 flex items-center justify-center bg-[#0B1428] hover:bg-[#132242] border-2 border-slate-700 hover:border-[#FACC15] text-slate-300 hover:text-white transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="font-sans text-xs sm:text-sm text-slate-300 leading-relaxed bg-[#0B1428]/90 border border-slate-700/80 p-3.5">
          {th
            ? 'เข้าสู่ระบบนักวิจัยด้วยบัญชี Google ก่อน เพื่อรับสิทธิ์กดรับฟรี 50 Quanta Coin (จำกัด 1 ครั้งต่อ 1 บัญชีตลอดไป)'
            : zh
            ? '请先使用 Google 账号登录研究员身份，即可一次性免费领取 50 量子币（每个账号永久限领 1 次）。'
            : 'Sign in with your Google Researcher account first to unlock your one-time 50 Quanta Coin claim (strictly once per account).'}
        </p>

        {errorMessage && (
          <div className="bg-rose-950/75 border border-rose-500/70 px-3 py-2 font-sans text-xs text-rose-200 break-words">
            {errorMessage}
          </div>
        )}

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-2.5 pt-1">
          <button
            type="button"
            onClick={onClose}
            disabled={authBusy}
            className="px-4 py-2.5 bg-[#0B1428] hover:bg-[#132242] border-2 border-slate-700 text-slate-300 font-pixel text-xs transition-colors cursor-pointer disabled:opacity-60"
          >
            {th ? 'ยกเลิก' : zh ? '取消' : 'CANCEL'}
          </button>
          <button
            type="button"
            disabled={authBusy}
            onClick={onConfirmLogin}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-b from-[#FACC15] to-[#CA8A04] hover:from-[#FEF08A] hover:to-[#EAB308] disabled:opacity-60 border-2 border-[#FEF08A] text-slate-950 font-pixel text-xs font-bold transition-colors cursor-pointer shadow-[2px_2px_0_rgba(2,6,23,0.9)]"
          >
            <LogIn className="w-4 h-4 shrink-0" />
            <span>
              {authBusy
                ? th
                  ? 'กำลังเข้าสู่ระบบ...'
                  : zh
                  ? '正在登录...'
                  : 'SIGNING IN...'
                : th
                ? 'เข้าสู่ระบบด้วย Google'
                : zh
                ? '使用 Google 登录'
                : 'SIGN IN WITH GOOGLE'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
