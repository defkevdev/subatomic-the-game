import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  BadgeDollarSign,
  Check,
  Copy,
  ExternalLink,
  Heart,
  Instagram,
  MessageSquareWarning,
  Send,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  FeedbackKind,
  submitDonationRecord,
  submitFeedbackReport,
} from '../services/supportService';
import { Language } from '../types/game';

interface SupportCreatorButtonProps {
  language: Language;
  onOpenAdmin: () => void;
  isLobby?: boolean;
}

const ACCOUNT_NUMBER = '4058454859';
const ACCOUNT_DISPLAY = `SCB : ${ACCOUNT_NUMBER}`;

export const SupportCreatorButton: React.FC<SupportCreatorButtonProps> = ({
  language,
  onOpenAdmin,
  isLobby = false,
}) => {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [view, setView] = useState<'support' | 'donation' | 'feedback'>('support');

  // Feedback form state
  const [kind, setKind] = useState<FeedbackKind>('suggestion');
  const [senderName, setSenderName] = useState('');
  const [message, setMessage] = useState('');

  // Donation claim form state
  const [donorName, setDonorName] = useState('');
  const [amountThb, setAmountThb] = useState('');
  const [transferRef, setTransferRef] = useState('');
  const [note, setNote] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedType, setSubmittedType] = useState<'donation' | 'feedback' | null>(null);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const th = language === 'th';
  const zh = language === 'zh';

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    window.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      window.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [open]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(ACCOUNT_NUMBER);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard permissions error
    }
  };

  const handleSubmitFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = message.trim();
    if (trimmed.length < 2) return;
    setSubmitting(true);
    setSubmitError(null);
    try {
      await submitFeedbackReport({
        kind,
        senderName,
        message: trimmed,
      });
      setSenderName('');
      setMessage('');
      setSubmittedType('feedback');
      window.setTimeout(() => {
        setSubmittedType(null);
        setView('support');
      }, 1800);
    } catch {
      setSubmitError(
        th
          ? 'ส่งข้อความไม่สำเร็จ กรุณาลองใหม่'
          : zh
          ? '提交反馈失败，请重试。'
          : 'Failed to send report.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmitDonation = async (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = Number(amountThb);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setSubmitError(
        th
          ? 'กรุณาระบุจำนวนเงินที่ถูกต้อง'
          : zh
          ? '请输入有效的金额。'
          : 'Enter a valid amount.'
      );
      return;
    }
    setSubmitting(true);
    setSubmitError(null);
    try {
      await submitDonationRecord({
        donorName,
        amountThb: numericAmount,
        transferRef,
        note,
      });
      setDonorName('');
      setAmountThb('');
      setTransferRef('');
      setNote('');
      setSubmittedType('donation');
      window.setTimeout(() => {
        setSubmittedType(null);
        setView('support');
      }, 1800);
    } catch {
      setSubmitError(
        th
          ? 'บันทึกรายการโอนไม่สำเร็จ กรุณาลองใหม่'
          : zh
          ? '提交赞赏记录失败，请重试。'
          : 'Failed to submit donation.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      ref={containerRef}
      className={
        isLobby
          ? 'relative z-30 flex flex-col items-center w-full px-4 pt-1 pb-6 md:block md:w-auto md:p-0 md:fixed md:bottom-4 md:left-6'
          : 'fixed bottom-4 left-4 sm:left-6 z-30'
      }
    >
      {open && (
        <div
          role="dialog"
          aria-label={zh ? '支持开发者' : 'Support Creator'}
          onKeyDown={(e) => e.stopPropagation()}
          className="mb-2.5 w-76 sm:w-84 max-w-[calc(100vw-2rem)] bg-[#071122]/96 border-2 border-[#38BDF8] p-4 pixel-cta-glow space-y-3"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="font-pixel text-[11px] font-bold text-[#38BDF8] tracking-wide">
              {view === 'feedback'
                ? th
                  ? 'ส่งคำแนะนำ / แจ้งบัค'
                  : zh
                  ? '意见反馈 / BUG 反馈'
                  : 'FEEDBACK / BUG REPORT'
                : view === 'donation'
                ? th
                  ? 'แจ้งโอนสนับสนุน'
                  : zh
                  ? '转账支持通知'
                  : 'NOTIFY DONATION'
                : th
                ? 'สนับสนุนผู้พัฒนา'
                : zh
                ? '支持开发者'
                : 'SUPPORT CREATOR'}
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  onOpenAdmin();
                }}
                title={th ? 'ล็อกอินแอดมิน (Gmail)' : zh ? '管理员登录' : 'Admin Login'}
                className="inline-flex items-center gap-1 px-2 py-0.5 border border-slate-700 hover:border-[#38BDF8]/60 text-[10px] font-pixel text-slate-400 hover:text-cyan-200 transition-colors cursor-pointer"
              >
                <ShieldCheck className="w-3 h-3" />
                <span>{th ? 'แอดมิน' : zh ? '管理员' : 'ADMIN'}</span>
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={zh ? '关闭' : 'Close'}
                className="p-1 text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {submittedType ? (
            <div className="bg-emerald-950/50 border border-emerald-400/50 px-3 py-4 text-center space-y-1.5">
              <div className="inline-flex items-center gap-1.5 font-pixel text-xs text-emerald-300">
                <Check className="w-4 h-4" />
                <span>
                  {submittedType === 'donation'
                    ? th
                      ? 'บันทึกข้อมูลโอนเงินแล้ว!'
                      : zh
                      ? '支持记录已登记！'
                      : 'DONATION LOGGED!'
                    : th
                    ? 'ส่งข้อมูลถึงผู้พัฒนาแล้ว!'
                    : zh
                    ? '反馈已成功发送！'
                    : 'REPORT SENT!'}
                </span>
              </div>
              <p className="text-xs text-slate-300">
                {submittedType === 'donation'
                  ? th
                    ? 'ขอบคุณที่สนับสนุนผู้พัฒนาครับ'
                    : zh
                    ? '衷心感谢您对开发者的支持！'
                    : 'Thank you for supporting the creator.'
                  : th
                  ? 'ขอบคุณสำหรับคำแนะนำและการแจ้งบัคครับ'
                  : zh
                  ? '感谢您的宝贵建议与反馈！'
                  : 'Thanks for helping improve the game.'}
              </p>
            </div>
          ) : view === 'support' ? (
            <div className="space-y-2.5">
              <div className="bg-[#0B172B] border border-slate-700/80 px-3 py-2.5 flex items-center justify-between gap-2">
                <span className="font-mono-num text-sm font-bold text-white select-all">
                  {ACCOUNT_DISPLAY}
                </span>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#38BDF8]/15 hover:bg-[#38BDF8]/25 border border-[#38BDF8]/60 text-[11px] font-pixel text-cyan-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="w-3 h-3 text-emerald-400" />
                      <span>{th ? 'คัดลอกแล้ว' : zh ? '已复制' : 'COPIED'}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      <span>{th ? 'คัดลอก' : zh ? '复制' : 'COPY'}</span>
                    </>
                  )}
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  setSubmitError(null);
                  setView('donation');
                }}
                className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 bg-[#0B172B] hover:bg-[#132242] border border-emerald-500/45 hover:border-emerald-400 text-xs font-pixel text-emerald-200 transition-colors whitespace-nowrap cursor-pointer"
              >
                <BadgeDollarSign className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>
                  {th
                    ? 'แจ้งโอนสนับสนุน (เก็บสถิติ)'
                    : zh
                    ? '登记赞赏支持记录'
                    : 'Notify Donation'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setSubmitError(null);
                  setView('feedback');
                }}
                className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 bg-[#0B172B] hover:bg-[#132242] border border-slate-600 hover:border-[#38BDF8]/70 text-xs font-pixel text-slate-200 hover:text-white transition-colors whitespace-nowrap cursor-pointer"
              >
                <MessageSquareWarning className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                <span>
                  {th
                    ? 'ส่งคำแนะนำ/แจ้งบัค'
                    : zh
                    ? '提交建议 / Bug 反馈'
                    : 'Feedback / Bug Report'}
                </span>
              </button>

              <a
                href="https://www.instagram.com/gothboikev/"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 bg-[#0B172B] hover:bg-[#132242] border border-[#F472B6]/50 hover:border-[#F472B6] text-xs font-pixel text-pink-200 hover:text-white transition-colors whitespace-nowrap cursor-pointer"
              >
                <Instagram className="w-3.5 h-3.5 text-[#F472B6] shrink-0" />
                <span>{zh ? '关注作者 Instagram' : 'Follow me on Instagram'}</span>
                <ExternalLink className="w-3 h-3 text-slate-400 shrink-0" />
              </a>
            </div>
          ) : view === 'donation' ? (
            <form onSubmit={(e) => void handleSubmitDonation(e)} className="space-y-2.5">
              <input
                type="text"
                maxLength={60}
                value={donorName}
                onChange={(e) => setDonorName(e.target.value)}
                placeholder={
                  th ? 'ชื่อผู้โอน / ชื่อเล่น' : zh ? '赞赏人名称 / 昵称' : 'Your name / nickname'
                }
                className="w-full px-3 py-2 bg-[#0B172B] border border-slate-700 focus:border-[#38BDF8] focus:outline-none text-xs text-white placeholder:text-slate-500"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  min={1}
                  max={1000000}
                  step="any"
                  required
                  value={amountThb}
                  onChange={(e) => setAmountThb(e.target.value)}
                  placeholder={th ? 'จำนวนเงิน (บาท)' : zh ? '金额 (THB)' : 'Amount (THB)'}
                  className="w-full px-3 py-2 bg-[#0B172B] border border-slate-700 focus:border-[#38BDF8] focus:outline-none text-xs font-mono-num text-white placeholder:text-slate-500"
                />
                <input
                  type="text"
                  maxLength={60}
                  value={transferRef}
                  onChange={(e) => setTransferRef(e.target.value)}
                  placeholder={
                    th ? 'เวลาโอน เช่น 20:15' : zh ? '转账时间 (如 20:15)' : 'Transfer time'
                  }
                  className="w-full px-3 py-2 bg-[#0B172B] border border-slate-700 focus:border-[#38BDF8] focus:outline-none text-xs font-mono-num text-white placeholder:text-slate-500"
                />
              </div>
              <input
                type="text"
                maxLength={400}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder={
                  th
                    ? 'ข้อความถึงผู้พัฒนา (ไม่บังคับ)'
                    : zh
                    ? '给开发者的留言（选填）'
                    : 'Note (optional)'
                }
                className="w-full px-3 py-2 bg-[#0B172B] border border-slate-700 focus:border-[#38BDF8] focus:outline-none text-xs text-white placeholder:text-slate-500"
              />
              {submitError && <div className="text-[11px] text-rose-300">{submitError}</div>}
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setView('support')}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-transparent hover:bg-slate-800/70 border border-slate-700 text-[11px] font-pixel text-slate-300 transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-3 h-3" />
                  <span>{th ? 'กลับ' : zh ? '返回' : 'Back'}</span>
                </button>
                <button
                  type="submit"
                  disabled={submitting || !amountThb}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-emerald-400 hover:bg-emerald-300 disabled:bg-slate-800 disabled:text-slate-500 border border-emerald-400 disabled:border-slate-700 text-[11px] font-pixel font-bold text-slate-950 transition-colors cursor-pointer disabled:cursor-not-allowed"
                >
                  <Send className="w-3 h-3" />
                  <span>
                    {submitting ? '...' : th ? 'ส่งแจ้งโอน' : zh ? '提交登记' : 'Submit'}
                  </span>
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={(e) => void handleSubmitFeedback(e)} className="space-y-2.5">
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => setKind('suggestion')}
                  className={`py-1.5 text-[11px] font-pixel border transition-colors cursor-pointer ${
                    kind === 'suggestion'
                      ? 'bg-[#38BDF8]/18 border-[#38BDF8] text-cyan-200'
                      : 'bg-[#0B172B] border-slate-700 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {th ? 'คำแนะนำ' : zh ? '优化建议' : 'Suggestion'}
                </button>
                <button
                  type="button"
                  onClick={() => setKind('bug')}
                  className={`py-1.5 text-[11px] font-pixel border transition-colors cursor-pointer ${
                    kind === 'bug'
                      ? 'bg-amber-500/18 border-amber-400 text-amber-200'
                      : 'bg-[#0B172B] border-slate-700 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {th ? 'แจ้งบัค' : zh ? 'Bug 反馈' : 'Bug Report'}
                </button>
              </div>

              <input
                type="text"
                maxLength={60}
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                placeholder={
                  th
                    ? 'ชื่อของคุณ / ช่องทางติดต่อ'
                    : zh
                    ? '你的称呼 / 联系方式'
                    : 'Your name / contact'
                }
                className="w-full px-3 py-2 bg-[#0B172B] border border-slate-700 focus:border-[#38BDF8] focus:outline-none text-xs text-white placeholder:text-slate-500"
              />

              <textarea
                rows={3}
                maxLength={1000}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={
                  kind === 'bug'
                    ? th
                      ? 'อธิบายปัญหาหรือบัคที่พบ...'
                      : zh
                      ? '请描述遇到的问题或 Bug...'
                      : 'Describe the bug you found...'
                    : th
                    ? 'พิมพ์คำแนะนำหรือไอเดียเพิ่มเติม...'
                    : zh
                    ? '写下你的建议或创意想法...'
                    : 'Share your suggestion...'
                }
                className="w-full px-3 py-2 bg-[#0B172B] border border-slate-700 focus:border-[#38BDF8] focus:outline-none text-xs text-white placeholder:text-slate-500 resize-none"
              />

              {submitError && <div className="text-[11px] text-rose-300">{submitError}</div>}

              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setView('support')}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-transparent hover:bg-slate-800/70 border border-slate-700 text-[11px] font-pixel text-slate-300 transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-3 h-3" />
                  <span>{th ? 'กลับ' : zh ? '返回' : 'Back'}</span>
                </button>
                <button
                  type="submit"
                  disabled={submitting || message.trim().length < 2}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#38BDF8] hover:bg-cyan-300 disabled:bg-slate-800 disabled:text-slate-500 border border-[#38BDF8] disabled:border-slate-700 text-[11px] font-pixel font-bold text-slate-950 transition-colors cursor-pointer disabled:cursor-not-allowed"
                >
                  <Send className="w-3 h-3" />
                  <span>
                    {submitting ? '...' : th ? 'ส่งข้อความ' : zh ? '发送' : 'Send'}
                  </span>
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      <button
        type="button"
        onClick={() => {
          setOpen((prev) => !prev);
          setView('support');
          setSubmittedType(null);
          setSubmitError(null);
        }}
        className={`inline-flex items-center gap-2 px-3 py-2 border-2 text-xs font-pixel transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-[2px_2px_0_rgba(2,6,23,0.85)] ${
          open
            ? 'bg-[#132242] border-[#F472B6] text-white'
            : 'bg-[#0B1428]/92 hover:bg-[#132242] border-[#F472B6]/60 hover:border-[#F472B6] text-slate-100'
        }`}
      >
        <Heart className="w-3.5 h-3.5 text-[#F472B6] shrink-0" />
        <span>{th ? 'สนับสนุนผู้พัฒนา' : zh ? '支持开发者' : 'Support Creator'}</span>
      </button>
    </div>
  );
};
