import React, { useState } from 'react';
import { Copy, Check, RotateCcw, Home, X, Trash2 } from 'lucide-react';
import { ALL_PROMPTS, getDeepestSampleAnswer, getOverallQuantumTier, TIER_META } from '../data/prompts';
import { GameMode, Language, QuantumStats, RarityTier, RoundResult } from '../types/game';
import {
  formatOrdersDelta,
  formatQuantumScale,
  getQuantumZone,
} from '../utils/quantumScale';
import { ScaleReferenceIcon } from './ScaleReferenceIcon';
import { TierBadge, TierIcon } from './TierBadge';

interface PauseModalProps {
  language: Language;
  onResume: () => void;
  onRestart: () => void;
  onMainMenu: () => void;
}

export const PauseModal: React.FC<PauseModalProps> = ({
  language,
  onResume,
  onRestart,
  onMainMenu,
}) => {
  const th = language === 'th';
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/80 px-4">
      <div className="w-full max-w-sm bg-[#071122] border-2 border-[#38BDF8] p-6 space-y-5 pixel-cta-glow">
        <div className="flex items-center justify-between">
          <h3 className="font-pixel text-xl font-bold text-white">
            {th ? 'หยุดชั่วคราว' : 'PAUSED'}
          </h3>
          <button
            type="button"
            onClick={onResume}
            aria-label="Close"
            className="p-1.5 text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="space-y-2.5">
          <button
            type="button"
            onClick={onResume}
            className="w-full py-3 bg-[#38BDF8] hover:bg-cyan-300 border-2 border-[#38BDF8] text-slate-950 font-pixel font-bold text-xs tracking-wider transition-colors cursor-pointer"
          >
            {th ? 'ดำเนินการต่อ (ESC)' : 'RESUME (ESC)'}
          </button>
          <button
            type="button"
            onClick={onRestart}
            className="w-full py-3 bg-[#0A172D] hover:bg-[#13264A] border-2 border-slate-600 text-slate-100 font-pixel text-xs tracking-wide transition-colors cursor-pointer"
          >
            {th ? 'เริ่มรอบใหม่' : 'NEW RUN'}
          </button>
          <button
            type="button"
            onClick={onMainMenu}
            className="w-full py-3 bg-transparent hover:bg-slate-800/70 border-2 border-slate-700 text-slate-300 font-pixel text-xs tracking-wide transition-colors cursor-pointer"
          >
            {th ? 'กลับหน้าหลัก' : 'MAIN MENU'}
          </button>
        </div>
      </div>
    </div>
  );
};

interface GameOverModalProps {
  language: Language;
  mode: GameMode;
  results: RoundResult[];
  scaleExponent: number;
  totalPoints: number;
  isNewBest: boolean;
  onPlayAgain: () => void;
  onMainMenu: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  language,
  mode,
  results,
  scaleExponent,
  totalPoints,
  isNewBest,
  onPlayAgain,
  onMainMenu,
}) => {
  const [copied, setCopied] = useState(false);
  const th = language === 'th';
  const overallTier = getOverallQuantumTier(totalPoints, results.length);
  const zone = getQuantumZone(scaleExponent);
  const formatted = formatQuantumScale(scaleExponent);

  const handleCopyShare = async () => {
    const emojis = results.map((r) => TIER_META[r.tier].emoji).join('');
    const comparisonText = th ? formatted.comparisonTh : formatted.comparisonEn;
    const text = [
      `SUBATOMIC: UNLIMITED (${mode === 'classic' ? 'Classic 7' : 'Quantum Foam Survival'})`,
      `Size: ${formatted.fullText} (${comparisonText}) · ${totalPoints} pts`,
      `Band: ${th ? zone.nameTh : zone.nameEn}`,
      `Rank: ${TIER_META[overallTier].labelEn}`,
      emojis,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/85 px-4 py-6">
      <div className="w-full max-w-2xl bg-[#071122] border-2 border-[#38BDF8] p-6 sm:p-7 pixel-cta-glow space-y-5 max-h-[90dvh] flex flex-col">
        {/* Top Summary */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b-2 border-slate-700/70">
          <div className="space-y-1.5">
            <div className="font-pixel text-[11px] text-[#38BDF8]">
              {mode === 'classic'
                ? th
                  ? 'สรุปผล CLASSIC SCALE'
                  : 'CLASSIC SCALE COMPLETE'
                : th
                ? 'สรุปผล QUANTUM FOAM'
                : 'QUANTUM FOAM COMPLETE'}
              {isNewBest && (th ? ' · สถิติใหม่!' : ' · NEW BEST!')}
            </div>
            <div className="font-mono-num text-2xl sm:text-4xl font-bold text-white">
              {formatted.fullText}
            </div>
            <div className="flex items-center gap-2.5 text-xs sm:text-sm text-slate-300">
              <ScaleReferenceIcon unit={formatted.unit} className="w-7 h-7 shrink-0" />
              <div className="min-w-0">
                <span className="text-slate-400">{th ? 'เทียบขนาด: ' : 'Scale: '}</span>
                <span className="font-semibold text-[#38BDF8]">
                  {th ? formatted.comparisonTh : formatted.comparisonEn}
                </span>{' '}
                · {th ? zone.nameTh : zone.nameEn} ·{' '}
                <span className="font-mono-num">{totalPoints} pts</span> ·{' '}
                <span className="font-mono-num">
                  {results.length} {th ? 'ข้อ' : 'prompts'}
                </span>
              </div>
            </div>
          </div>

          <TierBadge tier={overallTier} language={language} showPoints={false} />
        </div>

        {/* Prompt-by-Prompt Log */}
        <div className="flex-1 overflow-y-auto space-y-2 pr-1">
          {results.map((res, idx) => {
            const meta = TIER_META[res.tier];
            const deepSample =
              res.tier === 'miss' || res.tier === 'plankton'
                ? getDeepestSampleAnswer(res.prompt)
                : null;
            return (
              <div
                key={`${res.prompt.id}-${idx}`}
                className="flex items-center justify-between gap-3 bg-[#0B172B] border border-slate-700/70 px-3.5 py-2.5"
              >
                <div className="min-w-0">
                  <div className="text-xs text-slate-400 truncate">
                    {idx + 1}. {res.prompt.prompt}
                  </div>
                  <div className="text-sm font-semibold text-white truncate">
                    {res.matchedAnswer
                      ? res.matchedAnswer.label
                      : th
                      ? 'Decoherence (พลาดเป้า)'
                      : 'Decoherence'}
                  </div>
                  {deepSample && (
                    <div className="text-[11px] text-slate-400/80 truncate mt-0.5">
                      {th
                        ? `คำตอบระดับลึก: ${deepSample.label}`
                        : `Deep answer: ${deepSample.label}`}
                    </div>
                  )}
                </div>
                <div
                  className={`flex items-center gap-2 shrink-0 text-xs font-pixel ${meta.textClass}`}
                >
                  {res.streakCount && res.streakCount >= 2 && (
                    <span className="text-[10px] text-amber-300 font-mono-num">
                      ⚡x{res.streakCount}
                    </span>
                  )}
                  <TierIcon tier={res.tier} className="w-4 h-4" />
                  <span className="hidden sm:inline">{meta.labelEn}</span>
                  <span className="font-mono-num text-slate-200">
                    {formatOrdersDelta(res.ordersShrunk, language)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t-2 border-slate-700/70">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyShare}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#0A172D] hover:bg-[#13264A] border-2 border-slate-600 text-xs font-pixel text-slate-100 transition-colors cursor-pointer"
            >
              {copied ? (
                <Check className="w-4 h-4 text-emerald-400" />
              ) : (
                <Copy className="w-4 h-4 text-[#38BDF8]" />
              )}
              <span>
                {copied
                  ? th
                    ? 'คัดลอกแล้ว!'
                    : 'COPIED!'
                  : th
                  ? 'คัดลอกผล'
                  : 'COPY LOG'}
              </span>
            </button>
            <button
              type="button"
              onClick={onMainMenu}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-transparent hover:bg-slate-800/60 border-2 border-slate-700 text-xs font-pixel text-slate-300 transition-colors cursor-pointer"
            >
              <Home className="w-4 h-4" />
              <span>{th ? 'หน้าหลัก' : 'MENU'}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onPlayAgain}
            className="inline-flex items-center gap-2 px-6 py-3 bg-[#091326] hover:bg-[#10213F] border-2 border-[#38BDF8] text-white font-pixel font-bold text-xs sm:text-sm tracking-wider transition-colors whitespace-nowrap shrink-0 cursor-pointer pixel-cta-glow"
          >
            <RotateCcw className="w-4 h-4" />
            <span>{th ? 'เล่นรอบใหม่' : 'PLAY AGAIN'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

interface LogbookModalProps {
  language: Language;
  stats: QuantumStats;
  onResetSeen: () => void;
  onClose: () => void;
}

const GUIDE_TIER_ROWS: Array<{
  tier: RarityTier;
  tagTh: string;
  tagEn: string;
  multTh: string;
  multEn: string;
}> = [
  {
    tier: 'krillion',
    tagTh: 'หายากที่สุด',
    tagEn: 'Rarest',
    multTh: 'เล็กลง 100×',
    multEn: '100× smaller',
  },
  {
    tier: 'deep_cut',
    tagTh: 'ลึกมาก',
    tagEn: 'Ultra Deep',
    multTh: 'เล็กลง 50×',
    multEn: '50× smaller',
  },
  {
    tier: 'rare',
    tagTh: 'เฉพาะทาง',
    tagEn: 'Uncommon',
    multTh: 'เล็กลง 16×',
    multEn: '16× smaller',
  },
  {
    tier: 'schooler',
    tagTh: 'ปานกลาง',
    tagEn: 'Moderate',
    multTh: 'เล็กลง 4×',
    multEn: '4× smaller',
  },
  {
    tier: 'too_clever',
    tagTh: 'กับดักคำตอบฮิต',
    tagEn: 'Clever Trap',
    multTh: 'เล็กลง 2×',
    multEn: '2× smaller',
  },
  {
    tier: 'plankton',
    tagTh: 'คำตอบทั่วไป',
    tagEn: 'Obvious',
    multTh: 'เล็กลง 1.6×',
    multEn: '1.6× smaller',
  },
];

const SCALE_STOPS: Array<{
  unit: string;
  labelTh: string;
  labelEn: string;
  dotColor: string;
}> = [
  { unit: '1 km', labelTh: 'เมือง', labelEn: 'City', dotColor: '#38BDF8' },
  { unit: '1 m', labelTh: 'คน', labelEn: 'Human', dotColor: '#2DD4BF' },
  { unit: '1 cm', labelTh: 'เล็บ', labelEn: 'Nail', dotColor: '#34D399' },
  { unit: '1 mm', labelTh: 'เหรียญ', labelEn: 'Coin', dotColor: '#818CF8' },
  { unit: '1 µm', labelTh: 'เซลล์', labelEn: 'Cell', dotColor: '#A78BFA' },
  { unit: '1 nm', labelTh: 'อะตอม', labelEn: 'Atom', dotColor: '#F472B6' },
];

export const LogbookModal: React.FC<LogbookModalProps> = ({
  language,
  stats,
  onResetSeen,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'guide' | 'logbook'>('guide');
  const th = language === 'th';

  const bestClassicFmt = formatQuantumScale(stats.bestClassicExponent);
  const bestEndlessFmt = formatQuantumScale(stats.bestEndlessExponent);

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/85 backdrop-blur-xs px-4 py-6">
      <div className="w-full max-w-2xl bg-[#071122]/96 border border-[#38BDF8]/50 shadow-[0_0_28px_rgba(56,189,248,0.18)] p-6 sm:p-7 space-y-5 font-sans">
        {/* Top Header + Minimal Tab Switcher */}
        <div className="space-y-3.5">
          <div className="flex items-center justify-between">
            <h3 className="font-pixel text-lg sm:text-xl font-bold text-white tracking-wide">
              {th ? 'คู่มือ & บันทึก' : 'GUIDE & LOGBOOK'}
            </h3>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="p-1.5 text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="inline-flex p-1 bg-[#0B172B] border border-slate-700/70 gap-1">
            <button
              type="button"
              onClick={() => setActiveTab('guide')}
              className={`px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === 'guide'
                  ? 'bg-[#38BDF8]/18 text-[#38BDF8] border border-[#38BDF8]/50'
                  : 'text-slate-400 hover:text-slate-200 border border-transparent'
              }`}
            >
              {th ? 'วิธีเล่น & ระดับคะแนน' : 'Guide & Tiers'}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('logbook')}
              className={`px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === 'logbook'
                  ? 'bg-[#38BDF8]/18 text-[#38BDF8] border border-[#38BDF8]/50'
                  : 'text-slate-400 hover:text-slate-200 border border-transparent'
              }`}
            >
              {th ? 'สถิติ & ประวัติ' : 'Stats & History'}
            </button>
          </div>
        </div>

        {activeTab === 'guide' ? (
          <div className="space-y-5">
            {/* 1-Line Core Rule */}
            <p className="text-sm text-slate-200 leading-relaxed bg-[#0B172B]/80 border border-[#38BDF8]/30 px-3.5 py-2">
              {th
                ? 'ตอบคำตอบที่คนนึกไม่ถึง เพื่อย่อตัวจาก 1 km สู่ระดับอะตอม (< 0.1 nm)'
                : 'Pick rarer answers to shrink from 1 km down to atomic scale (< 0.1 nm)'}
            </p>

            {/* 6-Row Single-Column Tier List */}
            <div className="divide-y divide-slate-800/80 border border-slate-800 bg-[#0B172B]/70">
              {GUIDE_TIER_ROWS.map((row) => {
                const meta = TIER_META[row.tier];
                return (
                  <div
                    key={row.tier}
                    className="grid grid-cols-[minmax(175px,1.75fr)_minmax(85px,1fr)_auto] sm:grid-cols-[minmax(205px,1.8fr)_minmax(115px,1fr)_auto] items-center gap-2 sm:gap-4 px-3.5 py-2.5 text-xs sm:text-sm"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <TierIcon tier={row.tier} className={`w-4 h-4 shrink-0 ${meta.textClass}`} />
                      <span className={`font-semibold tracking-normal whitespace-nowrap ${meta.textClass}`}>
                        {meta.labelEn.toUpperCase()}
                      </span>
                    </div>
                    <span className="text-slate-300 font-medium truncate">
                      {th ? row.tagTh : row.tagEn}
                    </span>
                    <span className="font-mono-num text-xs text-slate-200 whitespace-nowrap text-right">
                      +{meta.points} pts{' '}
                      <span className="text-slate-400">({th ? row.multTh : row.multEn})</span>
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Visual Scale Progress Bar (6 landmarks) */}
            <div className="pt-1">
              <div className="relative px-2 sm:px-4">
                <div
                  aria-hidden="true"
                  className="absolute left-5 right-5 top-2.5 h-0.5 bg-gradient-to-r from-[#38BDF8] via-[#818CF8] to-[#F472B6] opacity-75"
                />
                <div className="relative grid grid-cols-6 gap-1">
                  {SCALE_STOPS.map((stop) => (
                    <div key={stop.unit} className="flex flex-col items-center text-center gap-1">
                      <span
                        className="w-3 h-3 rounded-full border-2 border-[#071122] ring-1 ring-white/25 z-10 mt-1"
                        style={{ backgroundColor: stop.dotColor }}
                      />
                      <span className="font-mono-num text-[11px] sm:text-xs font-bold text-white leading-tight">
                        {stop.unit}
                      </span>
                      <span className="text-[11px] text-slate-400 leading-none">
                        {th ? stop.labelTh : stop.labelEn}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4 max-h-[58dvh] overflow-y-auto pr-1">
            {/* Minimal Summary Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <div className="bg-[#0B172B]/80 border border-slate-800 px-3 py-2.5">
                <div className="text-[11px] text-slate-400">
                  {th ? 'จำนวนรอบ' : 'Total Runs'}
                </div>
                <div className="font-mono-num text-base font-bold text-white mt-0.5">
                  {stats.totalRuns}
                </div>
              </div>
              <div className="bg-[#0B172B]/80 border border-slate-800 px-3 py-2.5">
                <div className="text-[11px] text-slate-400">
                  {th ? 'สถิติ Classic' : 'Best Classic'}
                </div>
                <div className="font-mono-num text-base font-bold text-[#38BDF8] mt-0.5">
                  {bestClassicFmt.shortText}
                </div>
              </div>
              <div className="bg-[#0B172B]/80 border border-slate-800 px-3 py-2.5">
                <div className="text-[11px] text-slate-400">
                  {th ? 'สถิติ Foam' : 'Best Foam'}
                </div>
                <div className="font-mono-num text-base font-bold text-[#F472B6] mt-0.5">
                  {bestEndlessFmt.shortText}
                </div>
              </div>
              <div className="bg-[#0B172B]/80 border border-slate-800 px-3 py-2.5">
                <div className="text-[11px] text-slate-400">
                  {th ? 'ระดับพลังค์' : 'Planck Hits'}
                </div>
                <div className="font-mono-num text-base font-bold text-amber-300 mt-0.5">
                  {stats.totalPlanckHits}
                </div>
              </div>
            </div>

            {/* Archive Progress + Reset */}
            <div className="flex items-center justify-between bg-[#0B172B]/80 border border-slate-800 px-4 py-3">
              <div>
                <div className="text-xs font-semibold text-white">
                  {th ? 'คลังโจทย์ที่เล่นไปแล้ว' : 'Explored Prompts'}
                </div>
                <div className="text-xs text-slate-400 font-mono-num mt-0.5">
                  {stats.seenPromptIds.length} / {ALL_PROMPTS.length}{' '}
                  {th ? 'ข้อ' : 'prompts'}
                </div>
              </div>
              {stats.seenPromptIds.length > 0 && (
                <button
                  type="button"
                  onClick={onResetSeen}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-800/90 hover:bg-slate-700 border border-slate-600 text-xs font-medium text-slate-200 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{th ? 'รีเซ็ตคำถาม' : 'Reset Seen'}</span>
                </button>
              )}
            </div>

            {/* Recent Runs */}
            <div className="space-y-2">
              <div className="text-xs font-semibold text-slate-300">
                {th ? 'ประวัติรอบล่าสุด' : 'Recent Runs'}
              </div>
              {stats.recentRuns.length === 0 ? (
                <div className="text-xs text-slate-400 py-5 text-center border border-slate-800/90 bg-[#0B172B]/40">
                  {th
                    ? 'ยังไม่มีประวัติการเล่น ลองเริ่มรอบแรกเลย!'
                    : 'No runs logged yet. Start your first run!'}
                </div>
              ) : (
                <div className="space-y-1.5">
                  {stats.recentRuns.map((rec) => {
                    const meta = TIER_META[rec.overallTier];
                    const fmt = formatQuantumScale(rec.totalScaleExponent);
                    return (
                      <div
                        key={rec.id}
                        className="flex items-center justify-between bg-[#0B172B]/80 border border-slate-800 px-3.5 py-2 text-xs"
                      >
                        <div className="flex items-center gap-2.5">
                          <span className={`font-semibold ${meta.textClass}`}>{meta.labelEn}</span>
                          <span className="text-slate-400 font-mono-num">
                            {rec.mode === 'classic' ? 'Classic' : 'Foam'} · {rec.promptsCount}{' '}
                            {th ? 'ข้อ' : 'prompts'}
                          </span>
                        </div>
                        <span className="font-mono-num font-bold text-[#38BDF8]">
                          {fmt.shortText}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
