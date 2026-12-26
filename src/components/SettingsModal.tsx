import React, { useEffect, useRef } from 'react';
import { BookOpen, Check, ChevronRight, Eye, EyeOff, Globe, Palette, Settings, ShieldCheck, SlidersHorizontal, Terminal, Volume2, VolumeX, X } from 'lucide-react';
import { LATEST_PATCH_VERSION } from '../data/patchNotes';
import { Language, ThemeSkinId } from '../types/game';
import { soundEngine } from '../utils/sound';
import { THEME_SKINS } from '../utils/themeSkins';

interface SettingsModalProps {
  language: Language;
  muted: boolean;
  themeSkin: ThemeSkinId;
  hideSeenPrompts: boolean;
  hasUnreadPatchNotes: boolean;
  isAdmin?: boolean;
  syncNoteLoggedIn?: boolean;
  suspendEscape?: boolean;
  onChangeLanguage: (lang: Language) => void;
  onChangeMuted: (muted: boolean) => void;
  onChangeThemeSkin: (skin: ThemeSkinId) => void;
  onChangeHideSeenPrompts: (hide: boolean) => void;
  onOpenGuide: () => void;
  onOpenPatchNotes: () => void;
  onOpenAdmin?: () => void;
  onClose: () => void;
}

const LANGUAGE_OPTIONS: Array<{ id: Language; label: string; aria: string }> = [
  { id: 'th', label: 'TH', aria: 'ภาษาไทย' },
  { id: 'en', label: 'EN', aria: 'English' },
  { id: 'zh', label: '中文', aria: '简体中文' },
];

const PANEL_GRID_STYLE: React.CSSProperties = {
  backgroundImage:
    'linear-gradient(to right, rgba(56, 189, 248, 0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(56, 189, 248, 0.04) 1px, transparent 1px)',
  backgroundSize: '22px 22px',
};

export const SettingsModal: React.FC<SettingsModalProps> = ({
  language,
  muted,
  themeSkin,
  hideSeenPrompts,
  hasUnreadPatchNotes,
  isAdmin = false,
  syncNoteLoggedIn = false,
  suspendEscape = false,
  onChangeLanguage,
  onChangeMuted,
  onChangeThemeSkin,
  onChangeHideSeenPrompts,
  onOpenGuide,
  onOpenPatchNotes,
  onOpenAdmin,
  onClose,
}) => {
  const modalRef = useRef<HTMLDivElement | null>(null);
  const th = language === 'th';
  const zh = language === 'zh';
  const soundOn = !muted;

  useEffect(() => {
    if (suspendEscape) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, suspendEscape]);

  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (modalRef.current && !modalRef.current.contains(e.target as Node)) {
      onClose();
    }
  };

  const handleToggleSound = () => {
    const nextMuted = !muted;
    onChangeMuted(nextMuted);
    if (!nextMuted) {
      soundEngine.setMuted(false);
      soundEngine.playTick();
    }
  };

  const titleText = th ? 'ตั้งค่า' : zh ? '系统设置' : 'SETTINGS';
  const subtitleText = th
    ? 'SUBATOMIC · ปรับแต่งห้องแล็บ'
    : zh
    ? 'SUBATOMIC · 实验室控制台'
    : 'SUBATOMIC · LAB CONFIG';
  const generalSectionLabel = th
    ? 'เสียงและภาษา / AUDIO & LANGUAGE'
    : zh
    ? '声音与语言 / AUDIO & LANGUAGE'
    : 'AUDIO & LANGUAGE';
  const themeSectionLabel = th
    ? 'สกินธีม / THEME'
    : zh
    ? '界面主题 / THEME'
    : 'THEME';
  const gameplaySectionLabel = th
    ? 'เกมเพลย์ / GAMEPLAY'
    : zh
    ? '游戏玩法 / GAMEPLAY'
    : 'GAMEPLAY';
  const infoSectionLabel = th
    ? 'ข้อมูลระบบ / INFO'
    : zh
    ? '系统信息 / INFO'
    : 'INFO';

  const handleToggleHideSeen = () => {
    onChangeHideSeenPrompts(!hideSeenPrompts);
    if (!muted) {
      soundEngine.playTick();
    }
  };

  const hideSeenLabel = th
    ? 'ซ่อนโจทย์ที่เคยเจอแล้ว'
    : zh
    ? '隐藏已做过的题目'
    : 'Hide Seen Prompts';
  const hideSeenSub = th
    ? 'กรองโจทย์ที่เคยเล่นผ่านไปแล้วออกจากโหมดทั่วไป (Classic / Quantum Foam)'
    : zh
    ? '在常规模式（Classic / Quantum Foam）中过滤已玩过的题目'
    : 'Filter previously seen prompts out of standard modes (Classic / Quantum Foam)';

  const soundLabel = th ? 'เสียงเอฟเฟกต์' : zh ? '音效' : 'Sound / SFX';
  const soundSub = soundOn
    ? th
      ? 'เปิดเสียงประกอบเกม'
      : zh
      ? '已开启音效反馈'
      : 'Game audio enabled'
    : th
    ? 'ปิดเสียงทั้งหมด'
    : zh
    ? '已静音'
    : 'All audio muted';

  const langLabel = th ? 'ภาษา' : zh ? '语言' : 'Language';
  const langSub = th
    ? 'เปลี่ยนภาษาหน้าจอและคำถาม'
    : zh
    ? '切换界面与题目语言'
    : 'UI and prompt language';

  const syncNote = syncNoteLoggedIn
    ? th
      ? 'บันทึกลงเครื่องและซิงก์บัญชี'
      : zh
      ? '本地保存并同步账号'
      : 'Saved locally & synced'
    : th
    ? 'บันทึกลงเบราว์เซอร์อัตโนมัติ'
    : zh
    ? '自动保存至浏览器'
    : 'Saved automatically';

  const guideLabel = th ? 'คู่มือการเล่น' : zh ? '游戏指南' : 'Guide';
  const guideSub = th
    ? 'วิธีเล่น กติกา และระบบคะแนน'
    : zh
    ? '玩法规则与评分说明'
    : 'How to play, rules & scoring';

  const patchLabel = th ? 'บันทึกอัปเดต' : zh ? '更新日志' : 'Patch Notes';
  const patchSub = th
    ? 'ดูรายละเอียดการอัปเดตล่าสุด'
    : zh
    ? '查看最新版本更新内容'
    : 'View latest release notes';

  const adminLabel = th ? 'แผงควบคุมแอดมิน' : zh ? '管理员控制台' : 'Admin Panel';
  const adminSub = th
    ? 'จัดการระบบและตรวจสอบข้อมูลหลังบ้าน'
    : zh
    ? '管理系统与查看后台数据'
    : 'System management & dashboard';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
      onClick={handleBackdropClick}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#020612]/82 backdrop-blur-[3px] p-3 sm:p-5"
    >
      <div
        ref={modalRef}
        style={PANEL_GRID_STYLE}
        className="w-full max-w-[540px] max-h-[90dvh] flex flex-col bg-[#060E21]/97 border border-[#38BDF8]/75 rounded-none shadow-[0_0_26px_rgba(56,189,248,0.22),inset_0_0_20px_rgba(56,189,248,0.06),0_24px_60px_rgba(2,6,23,0.92)] text-slate-100 font-sans overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-4 py-3.5 sm:px-5 sm:py-4 border-b border-[#38BDF8]/35 bg-[#08132B]/90 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-8 h-8 flex items-center justify-center border border-[#38BDF8]/55 bg-[#0C1D3F] text-[#7DD3FC] shrink-0 shadow-[0_0_12px_rgba(56,189,248,0.18)]">
              <Settings className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <h2
                id="settings-modal-title"
                className={`${
                  th || zh ? 'font-sans tracking-wide' : 'font-pixel tracking-[0.1em]'
                } text-base sm:text-lg font-bold text-white leading-tight truncate`}
              >
                {titleText}
              </h2>
              <div className="font-mono-num text-[10px] tracking-[0.14em] text-[#7DD3FC]/80 leading-tight mt-0.5 truncate">
                {subtitleText}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={th ? 'ปิดหน้าต่างตั้งค่า' : zh ? '关闭设置窗口' : 'Close settings'}
            className="w-8 h-8 flex items-center justify-center border border-[#38BDF8]/35 hover:border-[#38BDF8] bg-[#0A1833]/80 hover:bg-[#11264D] text-slate-300 hover:text-white transition-colors cursor-pointer shrink-0 rounded-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#38BDF8]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-5 sm:py-5 space-y-5">
          {/* Section 1: Audio & Language */}
          <section className="space-y-1">
            <div className="font-mono-num text-[10px] sm:text-[11px] font-semibold tracking-[0.12em] text-[#7DD3FC] pb-1.5">
              {generalSectionLabel}
            </div>

            {/* Sound / SFX Row */}
            <div className="flex items-center justify-between gap-4 py-3 border-b border-slate-700/50">
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className={`w-7 h-7 flex items-center justify-center border shrink-0 transition-colors ${
                    soundOn
                      ? 'border-[#38BDF8]/60 bg-[#38BDF8]/12 text-[#7DD3FC]'
                      : 'border-slate-700 bg-slate-900/80 text-slate-500'
                  }`}
                >
                  {soundOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                </span>
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-white leading-snug truncate">
                    {soundLabel}
                  </div>
                  <div className="text-[11px] text-slate-400 leading-snug truncate">
                    {soundSub}
                  </div>
                </div>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={soundOn}
                aria-label={soundLabel}
                onClick={handleToggleSound}
                className="inline-flex items-center gap-2.5 shrink-0 cursor-pointer group focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#38BDF8]"
              >
                <span
                  className={`font-mono-num text-[11px] font-bold tracking-[0.08em] w-7 text-right transition-colors tabular-nums ${
                    soundOn ? 'text-[#7DD3FC]' : 'text-slate-500'
                  }`}
                >
                  {soundOn ? 'ON' : 'OFF'}
                </span>
                <span
                  className={`relative inline-flex items-center w-12 h-6 p-0.5 border transition-colors duration-150 ${
                    soundOn
                      ? 'bg-[#0E3A5C] border-[#38BDF8] shadow-[0_0_14px_rgba(56,189,248,0.48)]'
                      : 'bg-[#0B1220] border-slate-700/90 group-hover:border-slate-500'
                  }`}
                >
                  <span
                    className={`w-4.5 h-4.5 transition-transform duration-150 ease-out ${
                      soundOn
                        ? 'translate-x-[22px] bg-[#7DD3FC] shadow-[0_0_10px_rgba(125,211,252,0.9)]'
                        : 'translate-x-0 bg-slate-500'
                    }`}
                  />
                </span>
              </button>
            </div>

            {/* Language Row */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 py-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-7 h-7 flex items-center justify-center border border-[#38BDF8]/40 bg-[#0A1833] text-[#7DD3FC] shrink-0">
                  <Globe className="w-3.5 h-3.5" />
                </span>
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-white leading-snug truncate">
                    {langLabel}
                  </div>
                  <div className="text-[11px] text-slate-400 leading-snug truncate">
                    {langSub}
                  </div>
                </div>
              </div>

              <div
                role="radiogroup"
                aria-label={langLabel}
                className="grid grid-cols-3 gap-1.5 w-full sm:w-auto sm:min-w-[192px] shrink-0"
              >
                {LANGUAGE_OPTIONS.map((opt) => {
                  const active = language === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      aria-label={opt.aria}
                      onClick={() => onChangeLanguage(opt.id)}
                      className={`min-h-[36px] px-3 py-1.5 border font-pixel text-xs font-bold tracking-[0.06em] transition-colors cursor-pointer whitespace-nowrap rounded-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#38BDF8] ${
                        active
                          ? 'bg-[#38BDF8]/20 border-[#38BDF8] text-[#E0F2FE] shadow-[0_0_12px_rgba(56,189,248,0.34)]'
                          : 'bg-[#081226]/85 border-slate-700/80 text-slate-400 hover:border-[#38BDF8]/55 hover:text-slate-100'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Dashed Divider + Section 2: 6 Theme Skins */}
          <section className="pt-4 border-t border-dashed border-[#38BDF8]/30 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 font-mono-num text-[10px] sm:text-[11px] font-semibold tracking-[0.12em] text-[#7DD3FC]">
                <Palette className="w-3.5 h-3.5 shrink-0" />
                <span>{themeSectionLabel}</span>
              </div>
              <span className="text-[10.5px] text-slate-400 leading-snug">
                {syncNote}
              </span>
            </div>

            <div
              role="radiogroup"
              aria-label={themeSectionLabel}
              className="grid grid-cols-2 sm:grid-cols-3 gap-2"
            >
              {THEME_SKINS.map((skin) => {
                const active = themeSkin === skin.id;
                const isChristmas = skin.id === 'christmas-lab';
                const label = th ? skin.labelTh : zh ? skin.labelZh : skin.labelEn;
                const desc = th ? skin.descTh : zh ? skin.descZh : skin.descEn;
                return (
                  <button
                    key={skin.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    title={desc}
                    onClick={() => onChangeThemeSkin(skin.id)}
                    className={`min-w-0 flex flex-col justify-between gap-1.5 px-2.5 py-2 border text-left transition-colors cursor-pointer rounded-none focus-visible:outline-none focus-visible:ring-1 ${
                      isChristmas
                        ? 'col-span-2 sm:col-span-3 min-h-[54px] focus-visible:ring-[#FBBF24]'
                        : 'min-h-[58px] focus-visible:ring-[#38BDF8]'
                    } ${
                      active
                        ? isChristmas
                          ? 'bg-gradient-to-r from-[#E11D48]/22 via-[#0A1811]/95 to-[#10B981]/24 border-[#FBBF24] text-white shadow-[0_0_16px_rgba(16,185,129,0.28),0_0_12px_rgba(225,29,72,0.26)]'
                          : 'bg-[#38BDF8]/16 border-[#38BDF8] text-white shadow-[0_0_14px_rgba(56,189,248,0.28)]'
                        : isChristmas
                        ? 'bg-gradient-to-r from-[#210A11]/85 via-[#0B1912]/88 to-[#071D15]/85 border-[#10B981]/50 text-slate-200 hover:border-[#FBBF24]/85 hover:text-white'
                        : 'bg-[#081226]/80 border-slate-700/80 text-slate-300 hover:border-[#38BDF8]/55 hover:text-white hover:bg-[#0D1C38]/85'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1.5 w-full">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          aria-hidden="true"
                          className="inline-flex items-center gap-0.5 p-0.5 bg-slate-950/90 border border-slate-600/80 shrink-0"
                        >
                          {skin.swatches.map((hex, i) => (
                            <span
                              key={i}
                              className="w-2.5 h-2.5 block"
                              style={{ backgroundColor: hex }}
                            />
                          ))}
                          {isChristmas && (
                            <span
                              className="w-2.5 h-2.5 block"
                              style={{ backgroundColor: '#FBBF24' }}
                            />
                          )}
                        </span>
                        {isChristmas && (
                          <span className="font-mono-num text-[9.5px] font-bold tracking-[0.12em] text-[#FDE047] border border-[#FBBF24]/45 bg-[#FBBF24]/10 px-1.5 py-0.5 leading-none shrink-0">
                            {th ? 'พิเศษเทศกาล' : zh ? '节日限定' : 'HOLIDAY'}
                          </span>
                        )}
                      </div>
                      {active && (
                        <Check
                          aria-hidden="true"
                          className={`w-3.5 h-3.5 shrink-0 stroke-[2.75] ${
                            isChristmas ? 'text-[#FDE047]' : 'text-[#7DD3FC]'
                          }`}
                        />
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="font-pixel text-[11px] font-bold leading-snug tracking-[0.02em] truncate">
                        {label}
                      </div>
                      <div className="text-[10px] text-slate-400 leading-tight truncate mt-0.5">
                        {desc}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Dashed Divider + Section 3: Gameplay */}
          <section className="pt-4 border-t border-dashed border-[#38BDF8]/30 space-y-2">
            <div className="flex items-center gap-1.5 font-mono-num text-[10px] sm:text-[11px] font-semibold tracking-[0.12em] text-[#7DD3FC]">
              <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" />
              <span>{gameplaySectionLabel}</span>
            </div>

            <div className="flex items-center justify-between gap-4 py-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className={`w-7 h-7 flex items-center justify-center border shrink-0 transition-colors ${
                    hideSeenPrompts
                      ? 'border-[#38BDF8]/60 bg-[#38BDF8]/12 text-[#7DD3FC]'
                      : 'border-slate-700 bg-slate-900/80 text-slate-500'
                  }`}
                >
                  {hideSeenPrompts ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </span>
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-white leading-snug">
                    {hideSeenLabel}
                  </div>
                  <div className="text-[11px] text-slate-400 leading-snug mt-0.5">
                    {hideSeenSub}
                  </div>
                </div>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={hideSeenPrompts}
                aria-label={hideSeenLabel}
                onClick={handleToggleHideSeen}
                className="inline-flex items-center gap-2.5 shrink-0 cursor-pointer group focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#38BDF8]"
              >
                <span
                  className={`font-mono-num text-[11px] font-bold tracking-[0.08em] w-7 text-right transition-colors tabular-nums ${
                    hideSeenPrompts ? 'text-[#7DD3FC]' : 'text-slate-500'
                  }`}
                >
                  {hideSeenPrompts ? 'ON' : 'OFF'}
                </span>
                <span
                  className={`relative inline-flex items-center w-12 h-6 p-0.5 border transition-colors duration-150 ${
                    hideSeenPrompts
                      ? 'bg-[#0E3A5C] border-[#38BDF8] shadow-[0_0_14px_rgba(56,189,248,0.48)]'
                      : 'bg-[#0B1220] border-slate-700/90 group-hover:border-slate-500'
                  }`}
                >
                  <span
                    className={`w-4.5 h-4.5 transition-transform duration-150 ease-out ${
                      hideSeenPrompts
                        ? 'translate-x-[22px] bg-[#7DD3FC] shadow-[0_0_10px_rgba(125,211,252,0.9)]'
                        : 'translate-x-0 bg-slate-500'
                    }`}
                  />
                </span>
              </button>
            </div>
          </section>

          {/* Dashed Divider + Section 4: System Info / Patch Notes */}
          <section className="pt-4 border-t border-dashed border-[#38BDF8]/30 space-y-2">
            <div className="font-mono-num text-[10px] sm:text-[11px] font-semibold tracking-[0.12em] text-[#7DD3FC]">
              {infoSectionLabel}
            </div>

            <button
              type="button"
              onClick={onOpenGuide}
              className="w-full min-h-[52px] flex items-center justify-between gap-3 px-3 py-2.5 border text-left transition-colors cursor-pointer rounded-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#38BDF8] bg-[#081226]/85 hover:bg-[#0D1E3B] border-[#38BDF8]/35 hover:border-[#38BDF8] text-slate-100"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-7 h-7 flex items-center justify-center border shrink-0 border-[#38BDF8]/45 bg-[#0A1833] text-[#7DD3FC]">
                  <BookOpen className="w-3.5 h-3.5" />
                </span>
                <div className="min-w-0">
                  <div className="text-sm font-semibold leading-snug truncate">
                    {guideLabel}
                  </div>
                  <div className="text-[11px] text-slate-400 leading-snug truncate">
                    {guideSub}
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#7DD3FC] shrink-0" />
            </button>

            <button
              type="button"
              onClick={onOpenPatchNotes}
              className={`w-full min-h-[52px] flex items-center justify-between gap-3 px-3 py-2.5 border text-left transition-colors cursor-pointer rounded-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#38BDF8] ${
                hasUnreadPatchNotes
                  ? 'bg-[#0B1730]/90 hover:bg-[#102247] border-[#FACC15]/80 text-amber-100 shadow-[0_0_14px_rgba(250,204,21,0.16)]'
                  : 'bg-[#081226]/85 hover:bg-[#0D1E3B] border-[#38BDF8]/35 hover:border-[#38BDF8] text-slate-100'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className={`w-7 h-7 flex items-center justify-center border shrink-0 ${
                    hasUnreadPatchNotes
                      ? 'border-[#FACC15]/70 bg-[#FACC15]/12 text-[#FACC15]'
                      : 'border-[#38BDF8]/45 bg-[#0A1833] text-[#7DD3FC]'
                  }`}
                >
                  <Terminal className="w-3.5 h-3.5" />
                </span>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold leading-snug truncate">
                      {patchLabel}
                    </span>
                    <span className="font-mono-num text-[11px] font-semibold text-[#7DD3FC] tabular-nums shrink-0">
                      {LATEST_PATCH_VERSION}
                    </span>
                    {hasUnreadPatchNotes && (
                      <span className="inline-flex items-center px-1 py-0.5 bg-[#FACC15] text-slate-950 font-pixel text-[9px] font-bold leading-none shrink-0">
                        NEW
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-slate-400 leading-snug truncate">
                    {patchSub}
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#7DD3FC] shrink-0" />
            </button>

            {isAdmin && onOpenAdmin && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenAdmin();
                }}
                className="w-full min-h-[52px] flex items-center justify-between gap-3 px-3 py-2.5 border text-left transition-colors cursor-pointer rounded-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#38BDF8] bg-[#081226]/85 hover:bg-[#0D1E3B] border-[#38BDF8]/35 hover:border-[#38BDF8] text-slate-100"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-7 h-7 flex items-center justify-center border shrink-0 border-[#38BDF8]/45 bg-[#0A1833] text-[#7DD3FC]">
                    <ShieldCheck className="w-3.5 h-3.5" />
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold leading-snug truncate">
                        {adminLabel}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-400 leading-snug truncate">
                      {adminSub}
                    </div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#7DD3FC] shrink-0" />
              </button>
            )}
          </section>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-5 border-t border-[#38BDF8]/25 bg-[#050C1C]/95 shrink-0">
          <span className="font-mono-num text-[10.5px] text-slate-400 tabular-nums">
            {th
              ? `เวอร์ชัน ${LATEST_PATCH_VERSION}`
              : zh
              ? `当前版本 ${LATEST_PATCH_VERSION}`
              : `BUILD ${LATEST_PATCH_VERSION}`}
          </span>
          <button
            type="button"
            onClick={onClose}
            className={`px-4 py-1.5 bg-[#38BDF8]/18 hover:bg-[#38BDF8]/30 border border-[#38BDF8] text-[#E0F2FE] ${
              th || zh ? 'font-sans' : 'font-pixel tracking-[0.08em]'
            } text-xs font-bold transition-colors cursor-pointer rounded-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#38BDF8]`}
          >
            {th ? 'เสร็จสิ้น' : zh ? '完成' : 'DONE'}
          </button>
        </div>
      </div>
    </div>
  );
};
