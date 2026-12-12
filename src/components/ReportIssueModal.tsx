import React, { useEffect, useRef, useState } from 'react';
import { User } from 'firebase/auth';
import { AlertTriangle, Check, Cpu, FileWarning, MessageSquare, Send, Terminal, X } from 'lucide-react';
import {
  FeedbackIssueCategory,
  submitFeedbackReport,
} from '../services/supportService';
import { GameMode, Language, RarityTier, ResearcherProfile } from '../types/game';

export interface ReportIssueContext {
  promptText?: string;
  userInput?: string;
  matchedLabel?: string;
  aiReason?: string;
  mode?: GameMode;
  tier?: RarityTier;
}

interface ReportIssueModalProps {
  language: Language;
  currentUser: User | null;
  researcherProfile: ResearcherProfile | null;
  latestContext?: ReportIssueContext | null;
  onClose: () => void;
}

const SPACE_GRID_STYLE: React.CSSProperties = {
  backgroundImage:
    'linear-gradient(to right, rgba(56, 189, 248, 0.055) 1px, transparent 1px), linear-gradient(to bottom, rgba(56, 189, 248, 0.055) 1px, transparent 1px)',
  backgroundSize: '24px 24px',
};

export const ReportIssueModal: React.FC<ReportIssueModalProps> = ({
  language,
  currentUser,
  researcherProfile,
  latestContext,
  onClose,
}) => {
  const th = language === 'th';
  const zh = language === 'zh';
  const modalRef = useRef<HTMLDivElement | null>(null);

  const defaultSenderName = (
    researcherProfile?.displayName ||
    currentUser?.displayName ||
    (currentUser?.email ? currentUser.email.split('@')[0] : '') ||
    ''
  ).slice(0, 60);

  const [category, setCategory] = useState<FeedbackIssueCategory>('ai_judge');
  const [senderName, setSenderName] = useState(defaultSenderName);
  const [details, setDetails] = useState('');
  const [attachContext, setAttachContext] = useState(Boolean(latestContext?.promptText));
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (modalRef.current && !modalRef.current.contains(e.target as Node)) {
      onClose();
    }
  };

  const categories: Array<{
    id: FeedbackIssueCategory;
    labelTh: string;
    labelZh: string;
    labelEn: string;
    icon: React.ReactNode;
    accent: 'gold' | 'cyan' | 'rose' | 'slate';
  }> = [
    {
      id: 'ai_judge',
      labelTh: 'AI ตรวจคำตอบผิดพลาด',
      labelZh: 'AI 语义判分误判',
      labelEn: 'AI Judge Misjudgment',
      icon: <Cpu className="w-3.5 h-3.5 shrink-0" />,
      accent: 'gold',
    },
    {
      id: 'question_data',
      labelTh: 'ข้อมูลคำถามคลาดเคลื่อน',
      labelZh: '题目或尺度数据有误',
      labelEn: 'Question / Scale Error',
      icon: <FileWarning className="w-3.5 h-3.5 shrink-0" />,
      accent: 'cyan',
    },
    {
      id: 'system_bug',
      labelTh: 'บั๊กหน้าจอ / ระบบ',
      labelZh: '界面显示或系统 Bug',
      labelEn: 'UI / System Bug',
      icon: <Terminal className="w-3.5 h-3.5 shrink-0" />,
      accent: 'rose',
    },
    {
      id: 'suggestion',
      labelTh: 'ข้อเสนอแนะทั่วไป',
      labelZh: '一般优化建议',
      labelEn: 'General Suggestion',
      icon: <MessageSquare className="w-3.5 h-3.5 shrink-0" />,
      accent: 'slate',
    },
  ];

  const hasPromptContext = Boolean(latestContext?.promptText);
  const hasAccountContext = Boolean(researcherProfile || currentUser);

  const buildContextSummary = (): string => {
    const parts: string[] = [];
    if (attachContext && latestContext?.promptText) {
      parts.push(`Prompt: ${latestContext.promptText.slice(0, 140)}`);
      if (latestContext.userInput) {
        parts.push(`Input: ${latestContext.userInput.slice(0, 80)}`);
      }
      if (latestContext.matchedLabel) {
        parts.push(`Matched: ${latestContext.matchedLabel.slice(0, 60)}`);
      }
      if (latestContext.aiReason) {
        parts.push(`AI: ${latestContext.aiReason.slice(0, 140)}`);
      }
      if (latestContext.mode) {
        parts.push(`Mode: ${latestContext.mode}`);
      }
    }
    if (hasAccountContext) {
      const uidShort = currentUser?.uid ? currentUser.uid.slice(0, 10) : undefined;
      const emailPart = currentUser?.email ? currentUser.email.slice(0, 40) : undefined;
      const acctStr = [
        researcherProfile?.displayName ? `Name:${researcherProfile.displayName}` : null,
        emailPart ? `Email:${emailPart}` : null,
        uidShort ? `UID:${uidShort}` : null,
      ]
        .filter(Boolean)
        .join(' | ');
      if (acctStr) {
        parts.push(acctStr);
      }
    }
    return parts.join(' | ');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = details.trim();
    if (trimmed.length < 2) {
      setErrorMsg(
        th
          ? 'กรุณาระบุรายละเอียดอย่างน้อย 2 ตัวอักษร'
          : zh
          ? '请至少输入 2 个字符的问题描述。'
          : 'Please enter at least 2 characters describing the issue.'
      );
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);
    try {
      const reportId = await submitFeedbackReport({
        kind: category === 'suggestion' ? 'suggestion' : 'bug',
        issueCategory: category,
        senderName:
          senderName.trim() ||
          (th ? 'ผู้เล่นทั่วไป' : zh ? '访客研究员' : 'Guest Researcher'),
        message: trimmed,
        contextSummary: buildContextSummary(),
      });
      setSubmittedId(reportId);
    } catch {
      setErrorMsg(
        th
          ? 'ไม่สามารถส่งรายงานได้ในขณะนี้ กรุณาลองใหม่อีกครั้ง'
          : zh
          ? '暂时无法提交反馈，请稍后重试。'
          : 'Unable to submit your report right now. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="report-issue-title"
      onClick={handleBackdropClick}
      onKeyDown={(e) => e.stopPropagation()}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/88 backdrop-blur-xs px-4 py-4 sm:py-6"
    >
      <div
        ref={modalRef}
        style={SPACE_GRID_STYLE}
        className="w-full max-w-lg bg-[#060B18]/98 border-2 border-[#FACC15]/75 rounded-none shadow-[0_0_40px_rgba(2,6,23,0.95),0_0_24px_rgba(250,204,21,0.14)] p-5 sm:p-6 space-y-4 font-sans max-h-[92dvh] flex flex-col text-slate-200"
      >
        {/* Header */}
        <div className="flex items-start justify-between pb-3 border-b border-slate-800 shrink-0 gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <div className="p-2 bg-[#161205] border border-[#FACC15]/55 text-[#FACC15] shrink-0 mt-0.5 rounded-none">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="font-pixel text-[10px] tracking-[0.2em] text-[#38BDF8]">
                ANOMALY &amp; AI FEEDBACK TERMINAL
              </div>
              <h3
                id="report-issue-title"
                className="font-pixel text-base sm:text-lg font-bold text-white tracking-wide mt-0.5"
              >
                {th
                  ? 'แจ้งข้อผิดพลาด / AI ตรวจผิด'
                  : zh
                  ? '问题反馈 / AI 判分纠错'
                  : 'REPORT ISSUE / AI FEEDBACK'}
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={th ? 'ปิดหน้าต่าง' : zh ? '关闭窗口' : 'Close modal'}
            className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800/70 border border-transparent hover:border-slate-700 rounded-none transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {submittedId ? (
          <div className="py-6 px-4 bg-[#081324]/95 border border-emerald-400/50 text-center space-y-3.5 rounded-none">
            <div className="w-11 h-11 mx-auto bg-emerald-950/80 border border-emerald-400 flex items-center justify-center text-emerald-300 rounded-none">
              <Check className="w-6 h-6" />
            </div>
            <div className="space-y-1.5">
              <div className="font-pixel text-sm font-bold text-emerald-300 tracking-wide">
                {th
                  ? 'บันทึกข้อมูลรายงานเรียบร้อยแล้ว'
                  : zh
                  ? '反馈报告已成功记录'
                  : 'REPORT LOGGED SUCCESSFULLY'}
              </div>
              <p className="text-xs sm:text-[13px] text-slate-300 leading-relaxed max-w-md mx-auto">
                {th
                  ? 'ขอขอบคุณที่สละเวลาแจ้งข้อผิดพลาด ทีมพัฒนาจะนำข้อมูลดังกล่าวไปตรวจสอบความถูกต้องของระบบ AI และปรับปรุงตัวเกมให้ดียิ่งขึ้น'
                  : zh
                  ? '感谢您协助完善 SUBATOMIC！开发团队将认真核查本次记录，持续优化 AI 判分准确度与题库数据。'
                  : 'Thank you for helping improve SUBATOMIC. Our development team will review this report and refine the AI evaluator and game data.'}
              </p>
            </div>
            <div className="font-mono-num text-[11px] text-slate-400">
              REF ID: {submittedId}
            </div>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center justify-center px-6 py-2.5 bg-[#38BDF8] hover:bg-cyan-300 text-slate-950 font-pixel text-xs font-bold tracking-wider transition-colors cursor-pointer rounded-none"
            >
              {th ? 'ปิดหน้าต่าง' : zh ? '关闭窗口' : 'CLOSE'}
            </button>
          </div>
        ) : (
          <form onSubmit={(e) => void handleSubmit(e)} className="space-y-3.5 overflow-y-auto pr-0.5">
            {/* Issue Category Selector */}
            <div className="space-y-1.5">
              <label className="block font-pixel text-[11px] text-[#38BDF8] tracking-wide">
                {th ? '1. เลือกประเภทปัญหา' : zh ? '1. 问题类别' : '1. ISSUE CATEGORY'}
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {categories.map((item) => {
                  const active = category === item.id;
                  const activeStyles =
                    item.accent === 'gold'
                      ? 'bg-amber-500/15 border-[#FACC15] text-[#FEF08A]'
                      : item.accent === 'cyan'
                      ? 'bg-cyan-500/15 border-[#38BDF8] text-cyan-200'
                      : item.accent === 'rose'
                      ? 'bg-rose-500/15 border-rose-400 text-rose-200'
                      : 'bg-slate-700/35 border-slate-300 text-white';
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setCategory(item.id)}
                      className={`flex items-center gap-2 px-3 py-2.5 border text-left text-xs font-medium transition-colors cursor-pointer rounded-none ${
                        active
                          ? activeStyles
                          : 'bg-[#091224] border-slate-700/80 text-slate-300 hover:border-slate-500'
                      }`}
                    >
                      {item.icon}
                      <span className="truncate">
                        {th ? item.labelTh : zh ? item.labelZh : item.labelEn}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Sender Name / Account */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="report-sender-input"
                  className="font-pixel text-[11px] text-[#38BDF8] tracking-wide"
                >
                  {th
                    ? '2. ชื่อผู้แจ้ง / บัญชีผู้เล่น'
                    : zh
                    ? '2. 反馈人名称 / 账号'
                    : '2. REPORTER NAME / ACCOUNT'}
                </label>
                {hasAccountContext && (
                  <span className="font-mono-num text-[10px] text-emerald-300">
                    {th
                      ? 'ดึงข้อมูลบัญชีอัตโนมัติ'
                      : zh
                      ? '已自动关联当前账号'
                      : 'Account linked'}
                  </span>
                )}
              </div>
              <input
                id="report-sender-input"
                type="text"
                maxLength={60}
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                placeholder={
                  th
                    ? 'ชื่อแสดงผล หรือช่องทางติดต่อ (ไม่บังคับ)'
                    : zh
                    ? '玩家代号或联系方式（选填）'
                    : 'Display name or contact (optional)'
                }
                className="w-full px-3 py-2 bg-[#091224] border border-slate-700 focus:border-[#38BDF8] focus:outline-none text-xs font-mono-num text-white placeholder:text-slate-500 rounded-none"
              />
            </div>

            {/* Auto-captured Latest Prompt Context */}
            {hasPromptContext && latestContext && (
              <div className="bg-[#091224]/95 border border-slate-700/90 p-3 space-y-2 rounded-none">
                <label className="flex items-center justify-between gap-2 cursor-pointer select-none">
                  <span className="font-pixel text-[10px] text-[#FACC15] tracking-wider">
                    {th
                      ? 'ข้อมูลคำถามและคำตอบล่าสุด (อัตโนมัติ)'
                      : zh
                      ? '附带最近题目与 AI 判定上下文（自动）'
                      : 'LATEST PROMPT & AI CONTEXT (AUTO)'}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-[11px] text-slate-300">
                    <input
                      type="checkbox"
                      checked={attachContext}
                      onChange={(e) => setAttachContext(e.target.checked)}
                      className="accent-[#38BDF8] w-3.5 h-3.5 cursor-pointer rounded-none"
                    />
                    <span>{th ? 'แนบไปกับรายงาน' : zh ? '随报告附带' : 'Attach'}</span>
                  </span>
                </label>
                {attachContext && (
                  <div className="font-mono-num text-[11px] text-slate-300 space-y-1 border-t border-slate-800 pt-2">
                    <div className="truncate">
                      <span className="text-slate-500">PROMPT:</span> {latestContext.promptText}
                    </div>
                    {latestContext.userInput && (
                      <div className="truncate">
                        <span className="text-slate-500">INPUT:</span> {latestContext.userInput}
                      </div>
                    )}
                    {latestContext.aiReason && (
                      <div className="truncate text-purple-200/90">
                        <span className="text-slate-500">AI:</span> {latestContext.aiReason}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Details Textarea */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="report-details-input"
                  className="font-pixel text-[11px] text-[#38BDF8] tracking-wide"
                >
                  {th ? '3. รายละเอียดเพิ่มเติม' : zh ? '3. 问题详情说明' : '3. ISSUE DETAILS'}
                </label>
                <span className="font-mono-num text-[10px] text-slate-500">
                  {details.length}/600
                </span>
              </div>
              <textarea
                id="report-details-input"
                rows={4}
                maxLength={600}
                required
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder={
                  category === 'ai_judge'
                    ? th
                      ? 'ระบุคำถาม คำตอบที่คุณพิมพ์ และเหตุผลที่คิดว่า AI ประเมินคลาดเคลื่อน...'
                      : zh
                      ? '请说明题目内容、您输入的答案，以及您认为 AI 判分不准确的原因...'
                      : 'Describe the prompt, your answer, and why the AI judgment seemed inaccurate...'
                    : category === 'question_data'
                    ? th
                      ? 'ระบุข้อคำถามหรือค่าสเกลที่คลาดเคลื่อน พร้อมข้อมูลที่ถูกต้อง...'
                      : zh
                      ? '请指出存在误差的题目或尺度数值，并提供更正参考...'
                      : 'Specify which prompt or scale reference is inaccurate and what the correction should be...'
                    : th
                    ? 'อธิบายปัญหาหรือข้อเสนอแนะที่ต้องการแจ้งทีมพัฒนา...'
                    : zh
                    ? '请详细描述您遇到的问题或改进建议...'
                    : 'Describe the issue or suggestion for the development team...'
                }
                className="w-full px-3 py-2.5 bg-[#091224] border border-slate-700 focus:border-[#38BDF8] focus:outline-none text-xs sm:text-[13px] text-white placeholder:text-slate-500 resize-none rounded-none"
              />
            </div>

            {errorMsg && (
              <div className="px-3 py-2 bg-rose-950/60 border border-rose-500/60 text-xs text-rose-200 rounded-none">
                {errorMsg}
              </div>
            )}

            {/* Submit Row */}
            <div className="flex items-center justify-between gap-3 pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 bg-transparent hover:bg-slate-800/70 border border-slate-700 font-pixel text-[11px] text-slate-300 transition-colors cursor-pointer rounded-none whitespace-nowrap"
              >
                {th ? 'ยกเลิก' : zh ? '取消' : 'CANCEL'}
              </button>
              <button
                type="submit"
                disabled={submitting || details.trim().length < 2}
                className="inline-flex items-center gap-2 px-5 py-2 bg-[#FACC15] hover:bg-amber-300 disabled:bg-slate-800 disabled:text-slate-500 border border-[#FEF08A] disabled:border-slate-700 text-slate-950 font-pixel text-[11px] font-bold tracking-wider transition-colors cursor-pointer disabled:cursor-not-allowed rounded-none whitespace-nowrap"
              >
                <Send className="w-3.5 h-3.5" />
                <span>
                  {submitting
                    ? th
                      ? 'กำลังส่งข้อมูล...'
                      : zh
                      ? '正在提交...'
                      : 'TRANSMITTING...'
                    : th
                    ? 'ส่งรายงานให้ทีมพัฒนา'
                    : zh
                    ? '提交报告'
                    : 'SUBMIT REPORT'}
                </span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
