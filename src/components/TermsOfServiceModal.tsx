import React, { useEffect, useRef, useState } from 'react';
import { X, FileText, Shield, Check, Scale, Cpu, Database, Lock } from 'lucide-react';
import { Language } from '../types/game';

export type LegalTab = 'terms' | 'privacy';

interface TermsOfServiceModalProps {
  language: Language;
  initialTab?: LegalTab;
  onClose: () => void;
}

const SPACE_GRID_STYLE: React.CSSProperties = {
  backgroundImage:
    'linear-gradient(to right, rgba(56, 189, 248, 0.055) 1px, transparent 1px), linear-gradient(to bottom, rgba(56, 189, 248, 0.055) 1px, transparent 1px)',
  backgroundSize: '24px 24px',
};

export const TermsOfServiceModal: React.FC<TermsOfServiceModalProps> = ({
  language,
  initialTab = 'terms',
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<LegalTab>(initialTab);
  const modalRef = useRef<HTMLDivElement | null>(null);
  const th = language === 'th';
  const zh = language === 'zh';

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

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

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
      onClick={handleBackdropClick}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/88 backdrop-blur-xs px-4 py-4 sm:py-6"
    >
      <div
        ref={modalRef}
        style={SPACE_GRID_STYLE}
        className="w-full max-w-2xl bg-[#060B18]/98 border-2 border-[#38BDF8]/70 rounded-none shadow-[0_0_40px_rgba(2,6,23,0.95),0_0_24px_rgba(56,189,248,0.14)] p-5 sm:p-7 space-y-4 font-sans max-h-[92dvh] flex flex-col text-slate-200"
      >
        {/* Header */}
        <div className="flex items-start justify-between pb-3.5 border-b border-slate-800 shrink-0 gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <div className="p-2 bg-[#0A1529] border border-[#38BDF8]/45 text-[#38BDF8] shrink-0 mt-0.5 rounded-none">
              {activeTab === 'terms' ? (
                <FileText className="w-5 h-5" />
              ) : (
                <Shield className="w-5 h-5 text-[#FACC15]" />
              )}
            </div>
            <div className="min-w-0">
              <div className="font-pixel text-[10px] tracking-[0.22em] text-[#FACC15]">
                SUBATOMIC · TRANSPARENCY PROTOCOL
              </div>
              <h3
                id="legal-modal-title"
                className="font-pixel text-base sm:text-lg font-bold text-white tracking-wide mt-0.5"
              >
                {activeTab === 'terms'
                  ? th
                    ? 'ข้อกำหนดการใช้งาน (TERMS OF SERVICE)'
                    : zh
                    ? '服务条款 (TERMS OF SERVICE)'
                    : 'TERMS OF SERVICE'
                  : th
                  ? 'นโยบายความเป็นส่วนตัว (PRIVACY POLICY)'
                  : zh
                  ? '隐私政策 (PRIVACY POLICY)'
                  : 'PRIVACY POLICY'}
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

        {/* Tab Switcher */}
        <div className="grid grid-cols-2 gap-2 p-1 bg-[#040812] border border-slate-800 shrink-0 rounded-none">
          <button
            type="button"
            onClick={() => setActiveTab('terms')}
            className={`flex items-center justify-center gap-2 px-3 py-2 font-pixel text-[11px] sm:text-xs tracking-wider transition-colors cursor-pointer rounded-none whitespace-nowrap ${
              activeTab === 'terms'
                ? 'bg-[#0D1D36] border border-[#38BDF8] text-[#38BDF8] font-bold shadow-[0_0_14px_rgba(56,189,248,0.18)]'
                : 'bg-transparent border border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Scale className="w-3.5 h-3.5 shrink-0" />
            <span>
              {th ? 'ข้อกำหนดการใช้งาน' : zh ? '服务条款' : 'TERMS OF SERVICE'}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('privacy')}
            className={`flex items-center justify-center gap-2 px-3 py-2 font-pixel text-[11px] sm:text-xs tracking-wider transition-colors cursor-pointer rounded-none whitespace-nowrap ${
              activeTab === 'privacy'
                ? 'bg-[#171207] border border-[#FACC15] text-[#FACC15] font-bold shadow-[0_0_14px_rgba(250,204,21,0.16)]'
                : 'bg-transparent border border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Lock className="w-3.5 h-3.5 shrink-0" />
            <span>
              {th ? 'นโยบายความเป็นส่วนตัว' : zh ? '隐私政策' : 'PRIVACY POLICY'}
            </span>
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="space-y-3.5 overflow-y-auto pr-1 sm:pr-2 text-xs sm:text-[13px] leading-relaxed text-slate-300">
          {activeTab === 'terms' ? (
            <>
              <div className="bg-[#0A1426]/90 border border-[#38BDF8]/35 px-3.5 py-2.5 text-xs text-slate-300 rounded-none">
                {th ? (
                  <p>
                    การเข้าถึงหรือเล่นเกม <span className="font-bold text-white">SUBATOMIC</span> ถือว่าท่านตกลงปฏิบัติตามกติกาการเล่นอย่างยุติธรรมและยอมรับข้อจำกัดความรับผิดชอบด้านล่างนี้
                  </p>
                ) : zh ? (
                  <p>
                    访问或游玩 <span className="font-bold text-white">SUBATOMIC</span> 即表示您同意遵守公平竞赛规则并接受以下服务条款与免责声明。
                  </p>
                ) : (
                  <p>
                    By accessing or playing <span className="font-bold text-white">SUBATOMIC</span>, you agree to abide by our fair play standards and the service limitations outlined below.
                  </p>
                )}
              </div>

              {/* Section 1: Fair Play */}
              <section className="bg-[#091224]/85 border border-slate-800 p-4 space-y-2 rounded-none">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <h4 className="font-pixel text-xs sm:text-[13px] font-bold text-[#38BDF8] tracking-wide">
                    {th
                      ? '1. กติกาการเล่นอย่างยุติธรรม (FAIR PLAY)'
                      : zh
                      ? '1. 公平游戏与反作弊协议 (FAIR PLAY)'
                      : '1. FAIR PLAY & ANTI-AUTOMATION'}
                  </h4>
                  <span className="font-mono-num text-[10px] text-slate-500">
                    SEC-01 / INTEGRITY
                  </span>
                </div>
                <p className="text-slate-300">
                  {th
                    ? 'ห้ามใช้บอท สคริปต์อัตโนมัติ โปรแกรมช่วยตอบคำถาม หรือวิธีการดัดแปลงคำขอเครือข่ายเพื่อปั่นคะแนนและทำอันดับบน Leaderboard โดยเด็ดขาด'
                    : zh
                    ? '严禁使用自动化脚本、外挂机器人、答题辅助工具或篡改网络请求数据包，以此刷分或操纵全球排行榜名次。'
                    : 'The use of bots, automated scripts, solver macros, or payload tampering to manipulate scores or climb the global Leaderboard is strictly prohibited.'}
                </p>
                <p className="text-slate-400 text-[11px] sm:text-xs">
                  {th
                    ? 'หากตรวจพบพฤติกรรมที่ละเมิดความยุติธรรม ทีมพัฒนาขอสงวนสิทธิ์ในการเพิกถอนคะแนนหรือระงับสิทธิ์การแสดงผลบนตารางอันดับโดยไม่ต้องแจ้งให้ทราบล่วงหน้า'
                    : zh
                    ? '一经发现违规刷分或异常数据行为，开发团队保留在不另行通知的情况下清除异常成绩或移出排行榜的权利。'
                    : 'Entries identified as fraudulent or automated may be invalidated or removed from public rankings without prior notice.'}
                </p>
              </section>

              {/* Section 2: Score & Rank Balancing */}
              <section className="bg-[#091224]/85 border border-slate-800 p-4 space-y-2 rounded-none">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <h4 className="font-pixel text-xs sm:text-[13px] font-bold text-[#FACC15] tracking-wide">
                    {th
                      ? '2. สิทธิ์ในการปรับสมดุลคะแนนและแรงค์'
                      : zh
                      ? '2. 积分权重与段位平衡调整权'
                      : '2. SCORE & RANK BALANCING RIGHTS'}
                  </h4>
                  <span className="font-mono-num text-[10px] text-slate-500">
                    SEC-02 / BALANCING
                  </span>
                </div>
                <p className="text-slate-300">
                  {th
                    ? 'ทีมพัฒนาสงวนสิทธิ์ในการปรับปรุงเกณฑ์คะแนน อัตราการได้รับ RP เกณฑ์การเลื่อน/ลดขั้นแรงค์ในโหมด Event Horizon รวมถึงคลังคำถามได้ทุกเมื่อเพื่อรักษาความสมดุลและความสนุกของเกม'
                    : zh
                    ? '为维持竞技公平性与游戏体验，开发团队保留随时调整计分权重、RP 胜点曲线、事件视界段位门槛及题库内容的权利。'
                    : 'The development team reserves the right to rebalance scoring weights, RP curves, Event Horizon rank thresholds, and prompt pools at any time to maintain competitive fairness.'}
                </p>
              </section>

              {/* Section 3: AI-Generated Content & Semantic Judge Disclaimer */}
              <section className="bg-[#091224]/85 border border-amber-500/35 p-4 space-y-2 rounded-none">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2">
                    <Cpu className="w-4 h-4 text-[#FACC15] shrink-0" />
                    <h4 className="font-pixel text-xs sm:text-[13px] font-bold text-[#FEF08A] tracking-wide">
                      {th
                        ? '3. ข้อจำกัดความรับผิดชอบของระบบ AI'
                        : zh
                        ? '3. AI 生成内容与语义裁判免责声明'
                        : '3. AI CONTENT & SEMANTIC JUDGE DISCLAIMER'}
                    </h4>
                  </div>
                  <span className="font-mono-num text-[10px] text-amber-400/80">
                    SEC-03 / AI-SYSTEM
                  </span>
                </div>
                <p className="text-slate-300">
                  {th
                    ? 'ชุดคำถามสดในโหมด Event Horizon และระบบตรวจคำตอบเชิงความหมาย (AI Semantic Judge) ประมวลผลด้วยโมเดลปัญญาประดิษฐ์เพื่อประเมินความเหมาะสมและความหายากของคำตอบแบบเรียลไทม์'
                    : zh
                    ? '事件视界实时题库与 AI 深度语义裁判 (Semantic Judge) 均由生成式人工智能模型驱动，用于实时评估玩家答案的概念契合度与稀有度。'
                    : 'Live Event Horizon prompts and semantic answer evaluations are powered by generative AI models designed to judge conceptual accuracy and rarity in real time.'}
                </p>
                <p className="text-slate-400 text-[11px] sm:text-xs">
                  {th
                    ? 'เนื่องจากข้อจำกัดของ AI คำตัดสินหรือข้อมูลเชิงสเกลในบางบริบทอาจมีความคลาดเคลื่อนได้ เกมนี้จัดทำขึ้นเพื่อความบันเทิงและการเรียนรู้ทั่วไป หากพบคำตัดสินผิดพลาด กรุณาแจ้งผ่านปุ่ม Report Issue เพื่อให้ทีมพัฒนาตรวจสอบและปรับปรุง'
                    : zh
                    ? '受限于大语言模型自身特性，AI 判分或尺度估算在极少数边缘情况下可能出现偏差，游戏结果仅供科学趣味探索参考。如发现误判，请通过“问题反馈 (Report Issue)”提交给我们持续优化。'
                    : 'Because AI evaluations can occasionally misinterpret edge cases or approximate scientific facts, results are provided for entertainment and general curiosity only. Please report misjudgments via the Report Issue form.'}
                </p>
              </section>

              {/* Section 4: As-Is Service */}
              <section className="bg-[#091224]/85 border border-slate-800 p-4 space-y-2 rounded-none">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <h4 className="font-pixel text-xs sm:text-[13px] font-bold text-slate-100 tracking-wide">
                    {th
                      ? '4. การให้บริการตามสภาพที่เป็นอยู่ (AS-IS)'
                      : zh
                      ? '4. “按现状”服务条款与责任限制 (AS-IS)'
                      : '4. AS-IS PROVISION & LIABILITY'}
                  </h4>
                  <span className="font-mono-num text-[10px] text-slate-500">
                    SEC-04 / SERVICE
                  </span>
                </div>
                <p className="text-slate-400 text-[11px] sm:text-xs">
                  {th
                    ? 'ตัวเกมให้บริการในลักษณะ "ตามสภาพที่เป็นอยู่" (As-Is) ผู้พัฒนาไม่รับผิดชอบต่อความขัดข้องชั่วคราวของเซิร์ฟเวอร์ การเปลี่ยนแปลงของระบบคลาวด์ หรือการสูญหายของข้อมูลที่บันทึกในเบราว์เซอร์ของผู้ใช้'
                    : zh
                    ? 'SUBATOMIC 按“现状”(As-Is) 及“可用性”基础提供服务。开发者不对临时服务器维护、网络波动或浏览器本地缓存数据的意外丢失承担责任。'
                    : 'SUBATOMIC is provided on an "As-Is" and "As-Available" basis. The developer is not liable for temporary downtime, network interruptions, or loss of client-side browser storage data.'}
                </p>
              </section>
            </>
          ) : (
            <>
              <div className="bg-[#120E05]/90 border border-[#FACC15]/35 px-3.5 py-2.5 text-xs text-slate-300 rounded-none">
                {th ? (
                  <p>
                    <span className="font-bold text-white">SUBATOMIC</span> ให้ความสำคัญกับความเป็นส่วนตัวของผู้เล่น เอกสารฉบับนี้อธิบายข้อมูลที่ถูกจัดเก็บและวัตถุประสงค์ในการใช้งานอย่างโปร่งใส
                  </p>
                ) : zh ? (
                  <p>
                    <span className="font-bold text-white">SUBATOMIC</span> 高度重视您的个人隐私。本政策将透明说明我们收集的数据类型及使用方式。
                  </p>
                ) : (
                  <p>
                    <span className="font-bold text-white">SUBATOMIC</span> respects your privacy. This policy transparently explains what data is collected and how it is stored.
                  </p>
                )}
              </div>

              {/* Privacy 1: Account Info */}
              <section className="bg-[#091224]/85 border border-slate-800 p-4 space-y-2 rounded-none">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <h4 className="font-pixel text-xs sm:text-[13px] font-bold text-[#38BDF8] tracking-wide">
                    {th
                      ? '1. ข้อมูลบัญชีจาก GOOGLE SIGN-IN'
                      : zh
                      ? '1. GOOGLE 账号登录信息'
                      : '1. ACCOUNT INFORMATION (GOOGLE SIGN-IN)'}
                  </h4>
                  <span className="font-mono-num text-[10px] text-slate-500">
                    PRIV-01 / IDENTITY
                  </span>
                </div>
                <p className="text-slate-300">
                  {th
                    ? 'เมื่อท่านเลือกเข้าสู่ระบบนักวิจัยผ่าน Google Sign-In ระบบจะได้รับข้อมูลพื้นฐาน ได้แก่ ชื่อแสดงผล (Display Name), อีเมล (Email) และรูปโปรไฟล์จากบัญชี Google ของท่าน'
                    : zh
                    ? '当您通过 Google Sign-In 登录研究员档案时，系统仅获取基础账号标识信息：显示名称 (Display Name)、电子邮箱及 Google 头像链接。'
                    : 'When you sign in via Google Sign-In, the application receives your basic account identifiers: display name, email address, and Google profile photo URL.'}
                </p>
                <p className="text-slate-400 text-[11px] sm:text-xs">
                  {th
                    ? 'อีเมลของท่านใช้เพื่อยืนยันตัวตนในการซิงค์ข้อมูลและตรวจสอบสิทธิ์เท่านั้น จะไม่ถูกแสดงต่อสาธารณะบนหน้า Leaderboard โดยผู้เล่นสามารถตั้งชื่อแสดงผล (Display Name) บนบัตรนักวิจัยแยกต่างหากได้'
                    : zh
                    ? '您的电子邮箱仅用于身份验证与权限校验，绝不会在公共排行榜上公开显示。您可随时在研究员档案卡上自定义公开代号。'
                    : 'Your email is used strictly for authentication and account ownership verification and is never exposed publicly on the Leaderboard. You may customize your public Researcher Display Name anytime.'}
                </p>
              </section>

              {/* Privacy 2: Gameplay Stats & Leaderboard */}
              <section className="bg-[#091224]/85 border border-slate-800 p-4 space-y-2 rounded-none">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <h4 className="font-pixel text-xs sm:text-[13px] font-bold text-[#FACC15] tracking-wide">
                    {th
                      ? '2. สถิติการเล่นและคะแนนอันดับโลก'
                      : zh
                      ? '2. 游戏统计数据与全球排行榜'
                      : '2. GAMEPLAY STATS & WORLD LEADERBOARD'}
                  </h4>
                  <span className="font-mono-num text-[10px] text-slate-500">
                    PRIV-02 / TELEMETRY
                  </span>
                </div>
                <p className="text-slate-300">
                  {th
                    ? 'ระบบจะบันทึกสถิติการเล่น (จำนวนรอบที่เล่น, ค่าสเกลที่ลึกที่สุด, คะแนน XP, เลเวล, คำตอบที่ค้นพบ และอันดับ Event Horizon RP/Rank) เพื่อสร้างความก้าวหน้าและจัดอันดับ Top 50 บน Leaderboard'
                    : zh
                    ? '系统将记录您的研究进展——包括实验场次、触及最小尺度指数、XP 经验、研究员等级、稀有发现及事件视界 RP/段位，用于生成研究员档案与全球 Top 50 榜单。'
                    : 'We record your gameplay progression—runs completed, deepest scale exponents, XP, researcher level, discoveries, and Event Horizon RP/Rank—to power your Researcher ID and the public Top 50 Leaderboard.'}
                </p>
              </section>

              {/* Privacy 3: LocalStorage & Firebase Sync */}
              <section className="bg-[#091224]/85 border border-slate-800 p-4 space-y-2 rounded-none">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2">
                    <Database className="w-4 h-4 text-[#38BDF8] shrink-0" />
                    <h4 className="font-pixel text-xs sm:text-[13px] font-bold text-slate-100 tracking-wide">
                      {th
                        ? '3. การใช้ LOCALSTORAGE และ FIREBASE SYNC'
                        : zh
                        ? '3. LOCALSTORAGE 与 FIREBASE 云端同步'
                        : '3. LOCALSTORAGE & FIREBASE CLOUD SYNC'}
                    </h4>
                  </div>
                  <span className="font-mono-num text-[10px] text-slate-500">
                    PRIV-03 / STORAGE
                  </span>
                </div>
                <p className="text-slate-300">
                  {th
                    ? 'สำหรับผู้เล่นทั่วไป การตั้งค่าภาษา เสียง และความคืบหน้าชั่วคราวจะจัดเก็บไว้ใน LocalStorage ของเบราว์เซอร์ สำหรับผู้เล่นที่เข้าสู่ระบบ ข้อมูลจะถูกซิงค์กับ Google Firebase Firestore เพื่อบันทึกความคืบหน้าข้ามอุปกรณ์'
                    : zh
                    ? '语言偏好、音效开关与访客临时进度将保存在浏览器 LocalStorage 中；已登录玩家的研究员档案与成绩将通过 Google Firebase Firestore 安全同步。'
                    : 'Preferences (language, audio mute) and guest progress are stored locally in browser LocalStorage. Signed-in players sync their Researcher profile and scores securely via Google Firebase Firestore.'}
                </p>
              </section>

              {/* Privacy 4: No Data Selling */}
              <section className="bg-[#091224]/85 border border-emerald-500/35 p-4 space-y-2 rounded-none">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <h4 className="font-pixel text-xs sm:text-[13px] font-bold text-emerald-300 tracking-wide">
                    {th
                      ? '4. ไม่มีการจำหน่ายข้อมูลส่วนบุคคล'
                      : zh
                      ? '4. 绝不向第三方出售个人数据'
                      : '4. ZERO THIRD-PARTY DATA SALE'}
                  </h4>
                  <span className="font-mono-num text-[10px] text-emerald-400/80">
                    PRIV-04 / GUARANTEE
                  </span>
                </div>
                <p className="text-slate-300">
                  {th
                    ? 'ผู้พัฒนาไม่นำข้อมูลส่วนตัว อีเมล หรือสถิติของผู้เล่นไปจำหน่าย แลกเปลี่ยน หรือเปิดเผยต่อบุคคลที่สามเพื่อการโฆษณาหรือการตลาดใดๆ ทั้งสิ้น ข้อมูลรายงานข้อผิดพลาด (Report Issue) ใช้เพื่อการแก้ไขบัคและปรับปรุงความแม่นยำของระบบเท่านั้น'
                    : zh
                    ? '我们绝不会将您的个人数据、邮箱或游戏记录出售、出租或共享给任何第三方用于广告营销。您提交的异常反馈仅用于系统修复与判分优化。'
                    : 'We never sell, rent, or trade your personal data, email, or gameplay records to third parties for advertising or commercial profiling. Submitted issue reports are used strictly for debugging and improving game quality.'}
                </p>
              </section>
            </>
          )}
        </div>

        {/* Footer actions */}
        <div className="pt-3 border-t border-slate-800 shrink-0 flex flex-wrap items-center justify-between gap-3">
          <div className="text-[11px] font-mono-num text-slate-500">
            SUBATOMIC · LEGAL &amp; AI TRANSPARENCY · 2026
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 px-5 py-2 bg-[#38BDF8] hover:bg-cyan-300 text-slate-950 font-pixel text-xs font-bold transition-colors cursor-pointer rounded-none shadow-[2px_2px_0_rgba(2,6,23,0.9)] ml-auto whitespace-nowrap"
          >
            <Check className="w-4 h-4" />
            <span>
              {th ? 'รับทราบและปิด' : zh ? '知晓并关闭' : 'ACKNOWLEDGE & CLOSE'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
