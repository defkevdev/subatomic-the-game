import React, { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import {
  Activity,
  Check,
  LogIn,
  LogOut,
  Radio,
  RefreshCw,
  ShieldCheck,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { CATEGORIES } from '../data/prompts';
import {
  ADMIN_EMAIL,
  auth,
  getAuthFailureMessage,
  isInAppBrowser,
  isVerifiedAdminUser,
  parseAuthFailure,
  signInAdminWithGoogle,
  signOutAdmin,
} from '../firebase';
import {
  LIVE_ACTIVE_WINDOW_MS,
  LivePresenceMode,
  LivePresenceRecord,
  LivePresenceStatus,
  subscribeToLivePresence,
} from '../services/livePresenceService';
import {
  deleteDonationRecord,
  deleteFeedbackReport,
  DonationRecordDoc,
  DonationStatus,
  FeedbackReportDoc,
  FeedbackStatus,
  fetchAdminDonations,
  fetchAdminFeedbackReports,
  fetchAdminGameTelemetry,
  GameTelemetryStats,
  updateDonationStatus,
  updateFeedbackStatus,
} from '../services/supportService';
import { Language, PromptCategory } from '../types/game';

interface AdminModalProps {
  language: Language;
  onResetMyEventHorizonCooldown?: () => Promise<void> | void;
  onClose: () => void;
}

function formatDateTime(ms: number, language: Language): string {
  try {
    const locale = language === 'th' ? 'th-TH' : language === 'zh' ? 'zh-CN' : 'en-US';
    return new Date(ms).toLocaleString(locale, {
      day: '2-digit',
      month: 'short',
      year: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '-';
  }
}

function formatClockTime(ms: number, language: Language): string {
  try {
    const locale = language === 'th' ? 'th-TH' : language === 'zh' ? 'zh-CN' : 'en-US';
    return new Date(ms).toLocaleTimeString(locale, {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  } catch {
    return '--:--:--';
  }
}

function formatRelativeSeconds(updatedAtMs: number, nowMs: number, language: Language): string {
  const diffSec = Math.max(0, Math.floor((nowMs - updatedAtMs) / 1000));
  if (diffSec < 10) {
    return language === 'th' ? 'เมื่อสักครู่' : language === 'zh' ? '刚刚' : 'just now';
  }
  if (diffSec < 60) {
    return language === 'th'
      ? `${diffSec} วินาทีที่แล้ว`
      : language === 'zh'
      ? `${diffSec} 秒前`
      : `${diffSec}s ago`;
  }
  const mins = Math.floor(diffSec / 60);
  return language === 'th'
    ? `${mins} นาทีที่แล้ว`
    : language === 'zh'
    ? `${mins} 分钟前`
    : `${mins}m ago`;
}

function getCategoryLabel(category: PromptCategory, language: Language): string {
  const found = CATEGORIES.find((c) => c.id === category);
  if (!found) return category.toUpperCase();
  if (language === 'th') return found.labelTh;
  if (language === 'zh') return found.labelZh;
  return found.labelEn;
}

function getLiveModeMeta(
  mode: LivePresenceMode,
  language: Language
): { label: string; badgeClass: string } {
  if (mode === 'event_horizon') {
    return {
      label: language === 'zh' ? 'EVENT HORIZON' : 'EVENT HORIZON',
      badgeClass: 'bg-[#FACC15]/15 border-[#FACC15]/60 text-[#FACC15]',
    };
  }
  if (mode === 'foam') {
    return {
      label: 'QUANTUM FOAM',
      badgeClass: 'bg-[#F472B6]/15 border-[#F472B6]/60 text-[#F472B6]',
    };
  }
  if (mode === 'classic') {
    return {
      label: 'CLASSIC',
      badgeClass: 'bg-[#38BDF8]/15 border-[#38BDF8]/60 text-[#38BDF8]',
    };
  }
  return {
    label: language === 'th' ? 'LOBBY' : language === 'zh' ? '大厅' : 'LOBBY',
    badgeClass: 'bg-slate-800/80 border-slate-600/80 text-slate-300',
  };
}

function getLiveStatusLabel(status: LivePresenceStatus, language: Language): string {
  if (status === 'playing') {
    return language === 'th' ? 'กำลังเล่น' : language === 'zh' ? '游玩中' : 'IN GAME';
  }
  if (status === 'paused') {
    return language === 'th' ? 'พักเกม' : language === 'zh' ? '已暂停' : 'PAUSED';
  }
  if (status === 'gameover') {
    return language === 'th' ? 'จบเกม' : language === 'zh' ? '结算中' : 'SUMMARY';
  }
  return language === 'th' ? 'อยู่หน้าล็อบบี้' : language === 'zh' ? '大厅待机' : 'IN LOBBY';
}

export const AdminModal: React.FC<AdminModalProps> = ({
  language,
  onResetMyEventHorizonCooldown,
  onClose,
}) => {
  const th = language === 'th';
  const zh = language === 'zh';
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(auth.currentUser);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [ehResetBusy, setEhResetBusy] = useState(false);
  const [ehResetDone, setEhResetDone] = useState(false);

  const [activeTab, setActiveTab] = useState<'donations' | 'feedback' | 'users' | 'live'>(
    'donations'
  );
  const [donations, setDonations] = useState<DonationRecordDoc[]>([]);
  const [feedbacks, setFeedbacks] = useState<FeedbackReportDoc[]>([]);
  const [telemetry, setTelemetry] = useState<GameTelemetryStats>({
    totalPlays: 0,
    uniquePlayers: 0,
    registeredAccountsCount: 0,
    usersList: [],
  });
  const [liveRecords, setLiveRecords] = useState<LivePresenceRecord[]>([]);
  const [liveLoading, setLiveLoading] = useState(false);
  const [liveError, setLiveError] = useState<string | null>(null);
  const [liveNowMs, setLiveNowMs] = useState(() => Date.now());
  const [loadingData, setLoadingData] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const isAdmin = isVerifiedAdminUser(user);

  const loadDashboardData = useCallback(async () => {
    if (!authReady || !isAdmin) return;
    setLoadingData(true);
    setDataError(null);
    try {
      const [donList, fbList, telStats] = await Promise.all([
        fetchAdminDonations(100),
        fetchAdminFeedbackReports(100),
        fetchAdminGameTelemetry(),
      ]);
      setDonations(donList);
      setFeedbacks(fbList);
      setTelemetry(telStats);
    } catch (err) {
      setDataError(err instanceof Error ? err.message : 'Failed to load admin records.');
    } finally {
      setLoadingData(false);
    }
  }, [authReady, isAdmin]);

  useEffect(() => {
    if (authReady && isAdmin) {
      void loadDashboardData();
    }
  }, [authReady, isAdmin, loadDashboardData]);

  // Realtime subscription strictly scoped to the Live Players tab; unsubscribes on tab switch or modal close
  useEffect(() => {
    if (!authReady || !isAdmin || activeTab !== 'live') {
      setLiveRecords([]);
      setLiveLoading(false);
      setLiveError(null);
      return;
    }

    setLiveLoading(true);
    setLiveError(null);
    setLiveNowMs(Date.now());

    const unsubscribe = subscribeToLivePresence(
      (records) => {
        setLiveRecords(records);
        setLiveLoading(false);
        setLiveNowMs(Date.now());
      },
      (err) => {
        setLiveError(err.message);
        setLiveLoading(false);
      }
    );

    const clockTick = window.setInterval(() => {
      setLiveNowMs(Date.now());
    }, 10000);

    return () => {
      unsubscribe();
      window.clearInterval(clockTick);
      setLiveRecords([]);
      setLiveLoading(false);
    };
  }, [authReady, isAdmin, activeTab]);

  const handleGoogleSignIn = async () => {
    setAuthError(null);
    if (isInAppBrowser()) {
      setAuthError(
        getAuthFailureMessage(
          { kind: 'in_app_browser', code: 'auth/in-app-browser' },
          language
        )
      );
      return;
    }
    setAuthLoading(true);
    try {
      await signInAdminWithGoogle();
    } catch (err) {
      const failure = parseAuthFailure(err);
      if (failure) {
        setAuthError(getAuthFailureMessage(failure, language));
      }
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    setAuthLoading(true);
    try {
      await signOutAdmin();
      setDonations([]);
      setFeedbacks([]);
      setLiveRecords([]);
      setTelemetry({ totalPlays: 0, uniquePlayers: 0, registeredAccountsCount: 0, usersList: [] });
    } finally {
      setAuthLoading(false);
    }
  };

  const handleDonationStatus = async (id: string, status: DonationStatus) => {
    try {
      await updateDonationStatus(id, status);
      setDonations((prev) => prev.map((d) => (d.id === id ? { ...d, status } : d)));
    } catch (err) {
      setDataError(err instanceof Error ? err.message : 'Failed to update status');
    }
  };

  const handleDeleteDonation = async (id: string) => {
    try {
      await deleteDonationRecord(id);
      setDonations((prev) => prev.filter((d) => d.id !== id));
    } catch (err) {
      setDataError(err instanceof Error ? err.message : 'Failed to delete donation');
    }
  };

  const handleFeedbackStatus = async (id: string, status: FeedbackStatus) => {
    try {
      await updateFeedbackStatus(id, status);
      setFeedbacks((prev) => prev.map((f) => (f.id === id ? { ...f, status } : f)));
    } catch (err) {
      setDataError(err instanceof Error ? err.message : 'Failed to update feedback');
    }
  };

  const handleDeleteFeedback = async (id: string) => {
    try {
      await deleteFeedbackReport(id);
      setFeedbacks((prev) => prev.filter((f) => f.id !== id));
    } catch (err) {
      setDataError(err instanceof Error ? err.message : 'Failed to delete feedback');
    }
  };

  const handleResetEhCooldown = async () => {
    if (!onResetMyEventHorizonCooldown || ehResetBusy) return;
    setEhResetBusy(true);
    setEhResetDone(false);
    setDataError(null);
    try {
      await onResetMyEventHorizonCooldown();
      setEhResetDone(true);
      window.setTimeout(() => setEhResetDone(false), 3500);
    } catch (err) {
      setDataError(err instanceof Error ? err.message : 'Failed to reset Event Horizon cooldown');
    } finally {
      setEhResetBusy(false);
    }
  };

  const verifiedTotalThb = donations
    .filter((d) => d.status === 'verified')
    .reduce((sum, d) => sum + d.amountThb, 0);
  const pendingTotalThb = donations
    .filter((d) => d.status === 'pending')
    .reduce((sum, d) => sum + d.amountThb, 0);
  const verifiedDonorsCount = donations.filter((d) => d.status === 'verified').length;
  const openBugsCount = feedbacks.filter((f) => f.kind === 'bug' && f.status === 'open').length;
  const activeLivePlayers = liveRecords.filter(
    (p) => p.status !== 'offline' && liveNowMs - p.updatedAtMs <= LIVE_ACTIVE_WINDOW_MS
  );
  const liveInGameCount = activeLivePlayers.filter(
    (p) => p.status === 'playing' || p.status === 'paused'
  ).length;
  const liveLobbyCount = activeLivePlayers.length - liveInGameCount;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/88 backdrop-blur-xs px-4 py-6">
      <div className="w-full max-w-4xl bg-[#071122]/98 border-2 border-[#38BDF8]/70 pixel-cta-glow p-5 sm:p-7 space-y-5 max-h-[90dvh] flex flex-col font-sans">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2.5 min-w-0">
            <ShieldCheck className="w-5 h-5 text-[#38BDF8] shrink-0" />
            <div className="min-w-0">
              <h3 className="font-pixel text-base sm:text-lg font-bold text-white truncate">
                {th
                  ? 'ระบบหลังบ้านแอดมิน'
                  : zh
                  ? '管理员后台面板'
                  : 'ADMIN DASHBOARD'}
              </h3>
              <p className="text-[11px] text-slate-400 font-mono-num truncate">
                {user?.email
                  ? `${user.email}${isAdmin ? ' · Verified Admin' : ' · Unauthorized'}`
                  : `SCB : 4058454859 · ${ADMIN_EMAIL}`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {isAdmin && (
              <button
                type="button"
                onClick={() => void loadDashboardData()}
                disabled={loadingData}
                title={th ? 'รีเฟรชข้อมูล' : zh ? '刷新数据' : 'Refresh'}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#0B172B] hover:bg-[#132242] border border-slate-600 text-xs font-medium text-slate-200 transition-colors cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loadingData ? 'animate-spin' : ''}`} />
                <span className="hidden sm:inline">
                  {th ? 'รีเฟรช' : zh ? '刷新' : 'Refresh'}
                </span>
              </button>
            )}
            {user && (
              <button
                type="button"
                onClick={() => void handleSignOut()}
                disabled={authLoading}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#0B172B] hover:bg-rose-950/60 border border-slate-600 hover:border-rose-400/60 text-xs font-medium text-slate-200 transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">
                  {th ? 'ออกจากระบบ' : zh ? '退出登录' : 'Sign Out'}
                </span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label={zh ? '关闭' : 'Close'}
              className="p-1.5 text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Auth Gate */}
        {!authReady ? (
          <div className="py-12 text-center text-sm text-slate-400">
            {th ? 'กำลังตรวจสอบสิทธิ์...' : zh ? '正在验证权限...' : 'Checking authentication...'}
          </div>
        ) : !user ? (
          <div className="py-8 px-4 bg-[#0B172B]/70 border border-slate-800 text-center space-y-4">
            <div className="space-y-1.5">
              <div className="text-base font-bold text-white">
                {th
                  ? 'เข้าสู่ระบบแอดมินด้วย Google (Gmail)'
                  : zh
                  ? '管理员 Google (Gmail) 登录'
                  : 'Admin Google Sign-In'}
              </div>
              <p className="text-xs text-slate-400 max-w-md mx-auto">
                {th
                  ? `เฉพาะบัญชี ${ADMIN_EMAIL} เท่านั้นที่สามารถเข้าดูสถิติยอดโอนสนับสนุน รายการแจ้งบัค และข้อมูลผู้เข้าเล่น`
                  : zh
                  ? `仅限 ${ADMIN_EMAIL} 账号查看赞赏统计、Bug 反馈及玩家遥测数据。`
                  : `Restricted to ${ADMIN_EMAIL} to view donations, bug reports, and player telemetry.`}
              </p>
            </div>
            {authError && (
              <div className="bg-rose-950/75 border border-rose-500/70 px-3 py-2 text-xs text-rose-200 font-sans max-w-md mx-auto break-words">
                {authError}
              </div>
            )}
            <button
              type="button"
              onClick={() => void handleGoogleSignIn()}
              disabled={authLoading}
              className="inline-flex items-center gap-2 px-5 py-3 bg-[#38BDF8] hover:bg-cyan-300 border-2 border-[#38BDF8] text-slate-950 font-pixel font-bold text-xs tracking-wide transition-colors cursor-pointer disabled:opacity-60"
            >
              <LogIn className="w-4 h-4" />
              <span>
                {authLoading
                  ? zh
                    ? '正在登录...'
                    : 'Signing in...'
                  : zh
                  ? '使用 Gmail 登录'
                  : 'Sign in with Gmail'}
              </span>
            </button>
          </div>
        ) : !isAdmin ? (
          <div className="py-8 px-4 bg-rose-950/25 border border-rose-500/40 text-center space-y-4">
            <div className="space-y-1.5">
              <div className="text-base font-bold text-rose-300">
                {th ? 'บัญชีนี้ไม่มีสิทธิ์เข้าถึงหลังบ้าน' : zh ? '无访问权限' : 'Access Denied'}
              </div>
              <p className="text-xs text-slate-300">
                {th
                  ? `คุณล็อกอินด้วย ${user.email} กรุณาเปลี่ยนไปใช้บัญชี ${ADMIN_EMAIL}`
                  : zh
                  ? `当前登录账号为 ${user.email}，请切换为 ${ADMIN_EMAIL}。`
                  : `Signed in as ${user.email}. Please sign in with ${ADMIN_EMAIL}.`}
              </p>
            </div>
            <button
              type="button"
              onClick={() => void handleGoogleSignIn()}
              disabled={authLoading}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#0B172B] hover:bg-[#132242] border border-[#38BDF8]/60 text-xs font-pixel text-cyan-200 cursor-pointer"
            >
              <LogIn className="w-4 h-4" />
              <span>
                {th ? 'สลับบัญชี Gmail' : zh ? '切换 Gmail 账号' : 'Switch Gmail Account'}
              </span>
            </button>
          </div>
        ) : (
          <>
            {/* KPI Stats Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5">
              <div className="bg-[#0B172B]/85 border border-slate-800 px-3 py-2.5">
                <div className="text-[10px] text-slate-400">
                  {th ? 'ยอดโอนยืนยันแล้ว' : zh ? '已核实赞赏' : 'Verified THB'}
                </div>
                <div className="font-mono-num text-base font-bold text-emerald-400 mt-0.5 truncate">
                  ฿{verifiedTotalThb.toLocaleString()}
                </div>
              </div>
              <div className="bg-[#0B172B]/85 border border-slate-800 px-3 py-2.5">
                <div className="text-[10px] text-slate-400">
                  {th ? 'รอยืนยันยอด' : zh ? '待核实金额' : 'Pending THB'}
                </div>
                <div className="font-mono-num text-base font-bold text-amber-300 mt-0.5 truncate">
                  ฿{pendingTotalThb.toLocaleString()}
                </div>
              </div>
              <div className="bg-[#0B172B]/85 border border-slate-800 px-3 py-2.5">
                <div className="text-[10px] text-slate-400">
                  {th ? 'จำนวนครั้งเข้าเล่น' : zh ? '累计游玩局数' : 'Total Plays'}
                </div>
                <div className="font-mono-num text-base font-bold text-[#38BDF8] mt-0.5 truncate">
                  {telemetry.totalPlays.toLocaleString()}
                </div>
              </div>
              <div className="bg-[#0B172B]/85 border border-slate-800 px-3 py-2.5">
                <div className="text-[10px] text-slate-400">
                  {th ? 'ผู้เล่นไม่ซ้ำราย' : zh ? '独立玩家数' : 'Unique Players'}
                </div>
                <div className="font-mono-num text-base font-bold text-cyan-300 mt-0.5 truncate">
                  {telemetry.uniquePlayers.toLocaleString()}
                </div>
              </div>
              <div className="bg-[#0B172B]/85 border border-slate-800 px-3 py-2.5">
                <div className="text-[10px] text-slate-400">
                  {th ? 'บัญชีสมัครทั้งหมด' : zh ? '已注册账号' : 'Registered Accts'}
                </div>
                <div className="font-mono-num text-base font-bold text-purple-400 mt-0.5 truncate">
                  {telemetry.registeredAccountsCount.toLocaleString()}
                </div>
              </div>
              <div className="bg-[#0B172B]/85 border border-slate-800 px-3 py-2.5">
                <div className="text-[10px] text-slate-400">
                  {th ? 'บัครอแก้ไข / ทั้งหมด' : zh ? '待处理 Bug' : 'Open Bugs'}
                </div>
                <div className="font-mono-num text-base font-bold text-[#F472B6] mt-0.5 truncate">
                  {openBugsCount} / {feedbacks.length}
                </div>
              </div>
            </div>

            {/* Admin Event Horizon Testing Controls */}
            {onResetMyEventHorizonCooldown && (
              <div className="flex flex-wrap items-center justify-between gap-3 bg-[#10071D]/90 border border-[#FACC15]/55 px-4 py-3">
                <div className="min-w-0">
                  <div className="font-pixel text-xs font-bold text-[#FACC15]">
                    {th
                      ? 'เครื่องมือทดสอบโหมด EVENT HORIZON'
                      : zh
                      ? '事件视界模式测试工具'
                      : 'EVENT HORIZON TESTING TOOL'}
                  </div>
                  <div className="text-xs text-slate-300 mt-0.5">
                    {th
                      ? 'รีเซตเวลารอ Cooldown 12 ชั่วโมงของบัญชีแอดมินเพื่อทดสอบโหมด Special Ranked ได้ทันที'
                      : zh
                      ? '清除管理员在 LocalStorage 与 Firestore 中的 12 小时冷却时间，立即进行排位测试。'
                      : 'Clear your 12-hour Event Horizon cooldown in localStorage & Firestore for immediate testing.'}
                  </div>
                </div>
                <button
                  type="button"
                  disabled={ehResetBusy}
                  onClick={() => void handleResetEhCooldown()}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-amber-400 to-yellow-300 hover:from-amber-300 hover:to-yellow-200 disabled:opacity-60 border border-amber-200 text-slate-950 font-pixel text-[11px] font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${ehResetBusy ? 'animate-spin' : ''}`} />
                  <span>
                    {ehResetDone
                      ? th
                        ? 'รีเซต Cooldown สำเร็จ ✓'
                        : zh
                        ? '冷却时间已重置 ✓'
                        : 'COOLDOWN RESET ✓'
                      : th
                      ? 'รีเซต Cooldown โหมด Event Horizon ของฉัน'
                      : zh
                      ? '重置我的事件视界冷却时间'
                      : 'RESET MY EVENT HORIZON COOLDOWN'}
                  </span>
                </button>
              </div>
            )}

            {dataError && (
              <div className="px-3 py-2 bg-rose-950/40 border border-rose-500/40 text-xs text-rose-200 font-mono-num">
                {dataError}
              </div>
            )}

            {/* Tab Switcher */}
            <div className="flex flex-wrap p-1 bg-[#0B172B] border border-slate-700/70 gap-1 self-start">
              <button
                type="button"
                onClick={() => setActiveTab('donations')}
                className={`px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  activeTab === 'donations'
                    ? 'bg-[#38BDF8]/18 text-[#38BDF8] border border-[#38BDF8]/50'
                    : 'text-slate-400 hover:text-slate-200 border border-transparent'
                }`}
              >
                {th
                  ? `แจ้งโอนสนับสนุน (${donations.length})`
                  : zh
                  ? `赞赏记录 (${donations.length})`
                  : `Donations (${donations.length})`}
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('users')}
                className={`px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  activeTab === 'users'
                    ? 'bg-[#38BDF8]/18 text-[#38BDF8] border border-[#38BDF8]/50'
                    : 'text-slate-400 hover:text-slate-200 border border-transparent'
                }`}
              >
                {th
                  ? `บัญชีผู้สมัคร (${telemetry.usersList.length})`
                  : zh
                  ? `已注册账号 (${telemetry.usersList.length})`
                  : `Accounts (${telemetry.usersList.length})`}
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('feedback')}
                className={`px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  activeTab === 'feedback'
                    ? 'bg-[#38BDF8]/18 text-[#38BDF8] border border-[#38BDF8]/50'
                    : 'text-slate-400 hover:text-slate-200 border border-transparent'
                }`}
              >
                {th
                  ? `แจ้งบัค & คำแนะนำ (${feedbacks.length})`
                  : zh
                  ? `Bug 与反馈 (${feedbacks.length})`
                  : `Bugs & Feedback (${feedbacks.length})`}
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('live')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  activeTab === 'live'
                    ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-400/60'
                    : 'text-slate-400 hover:text-slate-200 border border-transparent'
                }`}
              >
                <Radio
                  className={`w-3.5 h-3.5 ${
                    activeTab === 'live' ? 'text-emerald-400 animate-pulse' : 'text-slate-500'
                  }`}
                />
                <span>
                  {th
                    ? activeTab === 'live'
                      ? `ผู้เล่นสด (${activeLivePlayers.length})`
                      : 'ผู้เล่นสด'
                    : zh
                    ? activeTab === 'live'
                      ? `实时玩家 (${activeLivePlayers.length})`
                      : '实时玩家'
                    : activeTab === 'live'
                    ? `Live Players (${activeLivePlayers.length})`
                    : 'Live Players'}
                </span>
              </button>
            </div>

            {/* Records List */}
            <div className="flex-1 overflow-y-auto space-y-2 pr-1">
              {activeTab === 'live' ? (
                <div className="space-y-3">
                  {/* Live Telemetry Strip with subtle quantum grid */}
                  <div className="bg-[#060E1D] bg-[linear-gradient(to_right,rgba(56,189,248,0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(56,189,248,0.06)_1px,transparent_1px)] bg-[length:20px_20px] border border-emerald-500/35 px-3.5 py-3 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="inline-block w-2 h-2 bg-emerald-400 animate-pulse shrink-0" />
                      <div className="min-w-0">
                        <div className="font-pixel text-xs text-emerald-300 tracking-wide">
                          {th
                            ? 'สตรีมผู้เล่นออนไลน์แบบเรียลไทม์'
                            : zh
                            ? '实时在线玩家监测流'
                            : 'LIVE PRESENCE STREAM'}
                        </div>
                        <div className="text-[11px] font-mono-num text-slate-400">
                          {th
                            ? 'แสดงเฉพาะผู้เล่นที่อัปเดตภายใน 5 นาทีล่าสุด · ยกเลิกการเชื่อมต่ออัตโนมัติเมื่อปิดหน้านี้'
                            : zh
                            ? '仅显示最近 5 分钟内活跃的玩家 · 切换标签或关闭面板时自动断开监听'
                            : 'Filtered to last 5 min · Auto-unsubscribes on tab switch or modal close'}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 font-mono-num text-xs shrink-0">
                      <span className="px-2.5 py-1 bg-[#0B172B] border border-emerald-500/40 text-emerald-300">
                        {th
                          ? `ออนไลน์ ${activeLivePlayers.length}`
                          : zh
                          ? `在线 ${activeLivePlayers.length}`
                          : `ACTIVE ${activeLivePlayers.length}`}
                      </span>
                      <span className="px-2.5 py-1 bg-[#0B172B] border border-[#38BDF8]/40 text-[#38BDF8]">
                        {th
                          ? `กำลังเล่น ${liveInGameCount}`
                          : zh
                          ? `游戏中 ${liveInGameCount}`
                          : `PLAYING ${liveInGameCount}`}
                      </span>
                      <span className="px-2.5 py-1 bg-[#0B172B] border border-slate-700 text-slate-300">
                        {th
                          ? `ล็อบบี้ ${liveLobbyCount}`
                          : zh
                          ? `大厅 ${liveLobbyCount}`
                          : `LOBBY ${liveLobbyCount}`}
                      </span>
                    </div>
                  </div>

                  {liveError && (
                    <div className="px-3 py-2 bg-rose-950/40 border border-rose-500/40 text-xs text-rose-200 font-mono-num">
                      {liveError}
                    </div>
                  )}

                  {liveLoading ? (
                    <div className="py-10 text-center text-xs font-mono-num text-slate-400 border border-slate-800 bg-[#0B172B]/40">
                      {th
                        ? 'กำลังเชื่อมต่อสตรีมผู้เล่นสด...'
                        : zh
                        ? '正在连接实时玩家数据流...'
                        : 'Connecting to live presence stream...'}
                    </div>
                  ) : activeLivePlayers.length === 0 ? (
                    <div className="py-10 text-center text-xs font-mono-num text-slate-400 border border-slate-800 bg-[#0B172B]/40">
                      {th
                        ? 'ยังไม่มีผู้เล่นที่กำลังใช้งานอยู่ในช่วง 5 นาทีล่าสุด'
                        : zh
                        ? '最近 5 分钟内暂无活跃玩家'
                        : 'No active players detected within the last 5 minutes.'}
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {activeLivePlayers.map((p) => {
                        const modeMeta = getLiveModeMeta(p.mode, language);
                        const statusText = getLiveStatusLabel(p.status, language);
                        const catLabel = getCategoryLabel(p.category, language);
                        return (
                          <div
                            key={p.sessionId}
                            className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#0B172B] border border-slate-800 hover:border-[#38BDF8]/45 px-3.5 py-2.5 transition-colors"
                          >
                            <div className="min-w-0 space-y-1.5">
                              <div className="flex flex-wrap items-center gap-2">
                                <Activity
                                  className={`w-3.5 h-3.5 shrink-0 ${
                                    p.status === 'playing'
                                      ? 'text-emerald-400'
                                      : p.status === 'paused'
                                      ? 'text-amber-300'
                                      : 'text-slate-400'
                                  }`}
                                />
                                <span className="font-bold text-sm text-white truncate max-w-[200px]">
                                  {p.playerName}
                                </span>
                                <span
                                  className={`px-1.5 py-0.5 text-[10px] font-mono-num border ${
                                    p.uid
                                      ? 'bg-purple-950/60 border-purple-500/40 text-purple-200'
                                      : 'bg-slate-900 border-slate-700 text-slate-400'
                                  }`}
                                >
                                  {p.uid
                                    ? th
                                      ? 'สมาชิก'
                                      : zh
                                      ? '已登录'
                                      : 'ACCOUNT'
                                    : th
                                    ? 'ผู้เยี่ยมชม'
                                    : zh
                                    ? '游客'
                                    : 'GUEST'}
                                </span>
                                <span
                                  className={`px-2 py-0.5 text-[10px] font-pixel tracking-wide border ${modeMeta.badgeClass}`}
                                >
                                  {modeMeta.label}
                                </span>
                                <span className="text-[11px] font-mono-num text-slate-400">
                                  [{statusText}]
                                </span>
                              </div>

                              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-mono-num text-slate-400">
                                <span>
                                  {th ? 'หมวด: ' : zh ? '领域: ' : 'CAT: '}
                                  <span className="text-slate-200">{catLabel}</span>
                                </span>
                                <span>
                                  {th ? 'สเกล: ' : zh ? '尺度: ' : 'SCALE: '}
                                  <span className="text-[#38BDF8] font-bold">
                                    {p.mode === 'lobby' ? '-' : p.scaleLabel}
                                  </span>
                                </span>
                              </div>
                            </div>

                            <div className="flex sm:flex-col items-center sm:items-end justify-between gap-1 shrink-0 font-mono-num text-right">
                              <span className="text-xs text-emerald-300">
                                {formatRelativeSeconds(p.updatedAtMs, liveNowMs, language)}
                              </span>
                              <span className="text-[11px] text-slate-500">
                                {formatClockTime(p.updatedAtMs, language)}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              ) : loadingData && donations.length === 0 && feedbacks.length === 0 ? (
                <div className="py-10 text-center text-xs text-slate-400">
                  {th
                    ? 'กำลังโหลดข้อมูลจาก Firebase...'
                    : zh
                    ? '正在从 Firebase 加载记录...'
                    : 'Loading records...'}
                </div>
              ) : activeTab === 'donations' ? (
                donations.length === 0 ? (
                  <div className="py-10 text-center text-xs text-slate-400 border border-slate-800 bg-[#0B172B]/40">
                    {th
                      ? 'ยังไม่มีรายการแจ้งโอนสนับสนุน'
                      : zh
                      ? '暂无赞赏转账记录'
                      : 'No donation logs yet.'}
                  </div>
                ) : (
                  donations.map((d) => (
                    <div
                      key={d.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#0B172B] border border-slate-800 px-3.5 py-2.5"
                    >
                      <div className="min-w-0 space-y-0.5">
                        <div className="flex flex-wrap items-center gap-2 text-sm">
                          <span className="font-bold text-white">{d.donorName}</span>
                          <span className="font-mono-num font-bold text-emerald-400">
                            ฿{d.amountThb.toLocaleString()}
                          </span>
                          <span
                            className={`text-[11px] font-medium ${
                              d.status === 'verified'
                                ? 'text-emerald-300'
                                : d.status === 'rejected'
                                ? 'text-rose-300'
                                : 'text-amber-300'
                            }`}
                          >
                            {d.status === 'verified'
                              ? th
                                ? '· ยืนยันแล้ว'
                                : zh
                                ? '· 已核实'
                                : '· Verified'
                              : d.status === 'rejected'
                              ? th
                                ? '· ไม่พบยอด'
                                : zh
                                ? '· 未核实'
                                : '· Rejected'
                              : th
                              ? '· รอยืนยัน'
                              : zh
                              ? '· 待核实'
                              : '· Pending'}
                          </span>
                        </div>
                        <div className="text-xs text-slate-400 font-mono-num">
                          {formatDateTime(d.createdAtMs, language)}
                          {d.transferRef ? ` · Ref: ${d.transferRef}` : ''}
                        </div>
                        {d.note && <div className="text-xs text-slate-300">{d.note}</div>}
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {d.status !== 'verified' && (
                          <button
                            type="button"
                            onClick={() => void handleDonationStatus(d.id, 'verified')}
                            className="inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/50 text-[11px] font-medium text-emerald-200 cursor-pointer"
                          >
                            <Check className="w-3 h-3" />
                            <span>{th ? 'ยืนยันยอด' : zh ? '核实' : 'Verify'}</span>
                          </button>
                        )}
                        {d.status !== 'rejected' && (
                          <button
                            type="button"
                            onClick={() => void handleDonationStatus(d.id, 'rejected')}
                            className="px-2.5 py-1 bg-slate-800 hover:bg-rose-950/70 border border-slate-700 text-[11px] text-slate-300 cursor-pointer"
                          >
                            {th ? 'ไม่พบยอด' : zh ? '驳回' : 'Reject'}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => void handleDeleteDonation(d.id)}
                          aria-label="Delete donation"
                          className="p-1.5 text-slate-500 hover:text-rose-400 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
                )
              ) : activeTab === 'users' ? (
                telemetry.usersList.length === 0 ? (
                  <div className="py-10 text-center text-xs text-slate-400 border border-slate-800 bg-[#0B172B]/40">
                    {th
                      ? 'ยังไม่มีบัญชีผู้สมัครในระบบ'
                      : zh
                      ? '暂无已注册账号'
                      : 'No registered accounts found.'}
                  </div>
                ) : (
                  telemetry.usersList.map((u) => (
                    <div
                      key={u.uid}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#0B172B] border border-slate-800 px-3.5 py-2.5"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2 text-sm">
                          <Users className="w-4 h-4 text-purple-400 shrink-0" />
                          <span className="font-bold text-white">{u.displayName}</span>
                          <span className="px-2 py-0.5 bg-purple-950/60 border border-purple-500/40 text-purple-200 text-[10px] font-mono-num">
                            Lvl {u.level}
                          </span>
                          <span className="text-xs text-[#38BDF8] font-mono-num">
                            {u.xp.toLocaleString()} XP
                          </span>
                        </div>
                        <div className="text-xs text-slate-400 font-mono-num flex flex-wrap gap-3">
                          <span>
                            {th
                              ? `เล่นไปแล้ว: ${u.totalRuns} รอบ`
                              : zh
                              ? `已游玩: ${u.totalRuns} 局`
                              : `Runs: ${u.totalRuns}`}
                          </span>
                          <span>
                            {th
                              ? `สมัครเมื่อ: ${formatDateTime(u.createdAtMs, language)}`
                              : zh
                              ? `注册于: ${formatDateTime(u.createdAtMs, language)}`
                              : `Joined: ${formatDateTime(u.createdAtMs, language)}`}
                          </span>
                          <span className="truncate text-slate-500">ID: {u.uid.slice(0, 12)}...</span>
                        </div>
                      </div>
                    </div>
                  ))
                )
              ) : feedbacks.length === 0 ? (
                <div className="py-10 text-center text-xs text-slate-400 border border-slate-800 bg-[#0B172B]/40">
                  {th
                    ? 'ยังไม่มีรายการแจ้งบัคหรือคำแนะนำ'
                    : zh
                    ? '暂无 Bug 或意见反馈记录'
                    : 'No feedback or bug reports yet.'}
                </div>
              ) : (
                feedbacks.map((f) => {
                  const tagMatch = f.message.match(/^\[(AI_JUDGE|QUESTION_DATA|SYSTEM_BUG|SUGGESTION)\]\s*/);
                  const tagKey = tagMatch ? tagMatch[1] : null;
                  const bodyWithoutTag = tagMatch ? f.message.slice(tagMatch[0].length) : f.message;
                  const ctxSplit = bodyWithoutTag.split('\n[CTX] ');
                  const mainMessage = ctxSplit[0];
                  const ctxMessage = ctxSplit.length > 1 ? ctxSplit.slice(1).join(' ') : null;

                  const tagLabel =
                    tagKey === 'AI_JUDGE'
                      ? th
                        ? '[AI ตรวจผิด]'
                        : zh
                        ? '[AI 误判]'
                        : '[AI JUDGE]'
                      : tagKey === 'QUESTION_DATA'
                      ? th
                        ? '[ข้อมูลคำถาม]'
                        : zh
                        ? '[题目数据]'
                        : '[QUESTION]'
                      : tagKey === 'SYSTEM_BUG'
                      ? th
                        ? '[บั๊กระบบ]'
                        : zh
                        ? '[系统 Bug]'
                        : '[SYSTEM BUG]'
                      : tagKey === 'SUGGESTION'
                      ? th
                        ? '[ข้อเสนอแนะ]'
                        : zh
                        ? '[优化建议]'
                        : '[FEEDBACK]'
                      : f.kind === 'bug'
                      ? th
                        ? '[แจ้งบัค]'
                        : zh
                        ? '[Bug]'
                        : '[BUG]'
                      : th
                      ? '[คำแนะนำ]'
                      : zh
                      ? '[建议]'
                      : '[IDEA]';

                  const tagColor =
                    tagKey === 'AI_JUDGE'
                      ? 'text-[#FACC15]'
                      : tagKey === 'QUESTION_DATA'
                      ? 'text-[#38BDF8]'
                      : tagKey === 'SYSTEM_BUG' || f.kind === 'bug'
                      ? 'text-rose-300'
                      : 'text-cyan-300';

                  return (
                    <div
                      key={f.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#0B172B] border border-slate-800 px-3.5 py-2.5"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span className={`font-bold font-mono-num ${tagColor}`}>
                            {tagLabel}
                          </span>
                          <span className="font-semibold text-white">{f.senderName}</span>
                          <span className="text-slate-400 font-mono-num">
                            · {formatDateTime(f.createdAtMs, language)}
                          </span>
                          <span
                            className={
                              f.status === 'resolved' ? 'text-emerald-300' : 'text-slate-400'
                            }
                          >
                            {f.status === 'resolved'
                              ? th
                                ? '· แก้ไขแล้ว'
                                : zh
                                ? '· 已解决'
                                : '· Resolved'
                              : th
                              ? '· รอตรวจสอบ'
                              : zh
                              ? '· 待处理'
                              : '· Open'}
                          </span>
                        </div>
                        <div className="text-xs sm:text-sm text-slate-200 break-words">
                          {mainMessage}
                        </div>
                        {ctxMessage && (
                          <div className="text-[11px] font-mono-num text-slate-400 bg-[#071122] border border-slate-800 px-2 py-1 break-words">
                            {ctxMessage}
                          </div>
                        )}
                      </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          void handleFeedbackStatus(
                            f.id,
                            f.status === 'resolved' ? 'open' : 'resolved'
                          )
                        }
                        className="px-2.5 py-1 bg-slate-800 hover:bg-[#132242] border border-slate-600 text-[11px] text-slate-200 cursor-pointer whitespace-nowrap"
                      >
                        {f.status === 'resolved'
                          ? th
                            ? 'เปิดใหม่'
                            : zh
                            ? '重新打开'
                            : 'Reopen'
                          : th
                          ? 'แก้ไขแล้ว'
                          : zh
                          ? '标为已解决'
                          : 'Resolve'}
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDeleteFeedback(f.id)}
                        aria-label="Delete report"
                        className="p-1.5 text-slate-500 hover:text-rose-400 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  );
                })
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
