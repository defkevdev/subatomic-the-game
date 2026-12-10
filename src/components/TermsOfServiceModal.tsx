import React, { useEffect, useRef } from 'react';
import {
  X,
  FileText,
  AlertTriangle,
  HardDrive,
  RefreshCw,
  Sliders,
  ShieldCheck,
  Check,
} from 'lucide-react';
import { Language } from '../types/game';

interface TermsOfServiceModalProps {
  language: Language;
  onClose: () => void;
}

export const TermsOfServiceModal: React.FC<TermsOfServiceModalProps> = ({
  language,
  onClose,
}) => {
  const modalRef = useRef<HTMLDivElement | null>(null);
  const th = language === 'th';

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
      aria-labelledby="tos-title"
      onClick={handleBackdropClick}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-xs px-4 py-4 sm:py-6"
    >
      <div
        ref={modalRef}
        className="w-full max-w-2xl bg-[#071122]/98 border border-slate-700/80 shadow-[0_0_36px_rgba(2,6,23,0.95),0_0_24px_rgba(56,189,248,0.12)] p-5 sm:p-7 space-y-4 font-sans max-h-[92dvh] flex flex-col text-slate-200"
      >
        {/* Header */}
        <div className="flex items-start justify-between pb-3.5 border-b border-slate-800 shrink-0 gap-3">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-[#0B172B] border border-slate-700/80 text-[#38BDF8] shrink-0 mt-0.5">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3
                  id="tos-title"
                  className="font-pixel text-base sm:text-lg font-bold text-white tracking-wide"
                >
                  {th ? 'ข้อตกลงและเงื่อนไขการใช้งาน' : 'TERMS OF SERVICE'}
                </h3>
                <span className="text-[10px] font-mono-num px-2 py-0.5 bg-slate-800/90 border border-slate-700 text-slate-400">
                  Terms of Service
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                {th
                  ? 'ข้อกำหนดการใช้งานและข้อจำกัดความรับผิดชอบของผู้พัฒนาเกม SUBATOMIC'
                  : 'Usage terms and developer limitation of liability for SUBATOMIC'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={th ? 'ปิดหน้าต่าง' : 'Close modal'}
            className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800/70 rounded transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Legal Sections */}
        <div className="space-y-4 overflow-y-auto pr-1 sm:pr-2 text-xs sm:text-[13px] leading-relaxed text-slate-300">
          {/* Introductory Notice */}
          <div className="bg-[#0B172B]/85 border-l-2 border-[#38BDF8] px-3.5 py-2.5 text-xs text-slate-300">
            {th ? (
              <p>
                การเข้าถึง ดาวน์โหลด หรือเล่นเกม <span className="font-bold text-white">SUBATOMIC</span> ถือว่าท่านได้รับทราบ ทำความเข้าใจ และตกลงยอมรับข้อกำหนด เงื่อนไข และข้อจำกัดความรับผิดชอบทั้งหมดที่ระบุไว้ด้านล่างนี้
              </p>
            ) : (
              <p>
                By accessing, loading, or playing <span className="font-bold text-white">SUBATOMIC</span>, you acknowledge that you have read, understood, and agreed to be bound by the terms and liability limitations set forth below.
              </p>
            )}
          </div>

          {/* Section 1: As-Is Provision */}
          <section className="bg-[#0A162B]/60 border border-slate-800/90 p-3.5 sm:p-4 space-y-2">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="w-1.5 h-3.5 bg-[#38BDF8]" />
              <h4 className="font-bold text-white text-xs sm:text-sm">
                1. การให้บริการตามสภาพที่เป็นอยู่
              </h4>
              <span className="text-[10px] font-mono-num px-1.5 py-0.5 bg-cyan-950/60 border border-cyan-500/30 text-cyan-300">
                Provision of Service &quot;As-Is&quot;
              </span>
            </div>
            <p className="text-slate-300">
              {th
                ? 'เกม SUBATOMIC รวมถึงระบบประมวลผล สเกลวัดขนาดควอนตัม แอนิเมชัน และระบบเซิร์ฟเวอร์ ให้บริการในลักษณะ "ตามสภาพที่เป็นอยู่" (As-Is) และ "ตามความพร้อมให้บริการ" (As-Available)'
                : 'The SUBATOMIC game, including its scaling engines, quantum animations, and backend services, is provided strictly on an "As-Is" and "As-Available" basis.'}
            </p>
            <ul className="list-disc list-inside space-y-1 text-slate-400 pl-1 text-[11px] sm:text-xs">
              <li>
                <strong className="text-slate-300">
                  {th ? 'ไม่รับประกันความเสถียร 100%:' : 'No 100% uptime warranty:'}
                </strong>{' '}
                {th
                  ? 'ผู้พัฒนาไม่รับประกันว่าระบบจะทำงานได้อย่างต่อเนื่อง ไร้ข้อบกพร่อง ปราศจากบัค (Bugs) หรือไม่มีช่วงเวลาหยุดทำงาน (Downtime)'
                  : 'The developer does not warrant uninterrupted service, 100% availability, or that the application will be bug-free or error-free at all times.'}
              </li>
              <li>
                <strong className="text-slate-300">
                  {th ? 'การบำรุงรักษาทางเทคนิค:' : 'Technical maintenance:'}
                </strong>{' '}
                {th
                  ? 'ระบบอาจเกิดความหน่วง ปัญหาเครือข่าย หรือการหยุดให้บริการชั่วคราวเพื่อปรับปรุงแก้ไขโดยมิต้องแจ้งล่วงหน้า'
                  : 'The service may experience latency, network drops, or temporary downtime for maintenance or upgrades without prior notice.'}
              </li>
            </ul>
          </section>

          {/* Section 2: No Warranty on Accuracy */}
          <section className="bg-[#0A162B]/60 border border-slate-800/90 p-3.5 sm:p-4 space-y-2">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="w-1.5 h-3.5 bg-amber-400" />
              <h4 className="font-bold text-white text-xs sm:text-sm">
                2. การไม่รับประกันความถูกต้องสมบูรณ์ของข้อมูล
              </h4>
              <span className="text-[10px] font-mono-num px-1.5 py-0.5 bg-amber-950/60 border border-amber-500/30 text-amber-300">
                No Warranty on Accuracy of Content
              </span>
            </div>
            <p className="text-slate-300">
              {th
                ? 'ตัวเลขสเกลขนาด (Scale / Orders of Magnitude), ค่าการย่อขนาด, ข้อมูลเชิงวิทยาศาสตร์, ระยะทาง, มิติของวัตถุ ตลอดจนคำถาม ข้อเท็จจริง และเนื้อหาในทุกหมวดหมู่ จัดทำขึ้นเพื่อ ความบันเทิงและการส่งเสริมการเรียนรู้ทั่วไปเท่านั้น (For Entertainment & General Trivia Only)'
                : 'All scale measurements, orders of magnitude, scientific references, trivia questions, facts, and content across all categories are compiled purely for entertainment and general curiosity.'}
            </p>
            <ul className="list-disc list-inside space-y-1 text-slate-400 pl-1 text-[11px] sm:text-xs">
              <li>
                <strong className="text-slate-300">
                  {th ? 'ไม่รับประกันความสมบูรณ์ทางวิชาการ:' : 'No academic completeness guarantee:'}
                </strong>{' '}
                {th
                  ? 'ผู้พัฒนาไม่รับประกันความถูกต้องแม่นยำ 100% หรือความครบถ้วนสมบูรณ์ทางวิชาการ ข้อมูลบางส่วนอาจมีการปัดเศษ หรือใช้เป็นภาพแทนเชิงสัญลักษณ์'
                  : 'The developer makes no warranties regarding absolute scientific precision or scholarly completeness. Approximations or creative generalizations may be utilized.'}
              </li>
              <li>
                <strong className="text-slate-300">
                  {th ? 'ไม่ถือเป็นคำแนะนำเฉพาะทาง:' : 'Not professional advice:'}
                </strong>{' '}
                {th
                  ? 'เนื้อหาและข้อมูลในเกมนี้ไม่สามารถนำไปใช้เป็นคำแนะนำเฉพาะทาง คำแนะนำทางกฎหมาย ทางการแพทย์ หรือใช้อ้างอิงในเอกสารทางวิชาการ/การสอบทางการใดๆ'
                  : 'No content within this game constitutes professional, legal, medical, or technical advice, and must not be cited for academic examinations or formal documentation.'}
              </li>
            </ul>
          </section>

          {/* Section 3: Limitation of Liability */}
          <section className="bg-[#0A162B]/60 border border-slate-800/90 p-3.5 sm:p-4 space-y-2">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="w-1.5 h-3.5 bg-rose-400" />
              <h4 className="font-bold text-white text-xs sm:text-sm">
                3. ข้อจำกัดความรับผิดชอบของผู้พัฒนา
              </h4>
              <span className="text-[10px] font-mono-num px-1.5 py-0.5 bg-rose-950/60 border border-rose-500/30 text-rose-300">
                Limitation of Liability
              </span>
            </div>
            <p className="text-slate-300">
              {th
                ? 'ในขอบเขตสูงสุดที่กฎหมายอนุญาต ผู้พัฒนาไม่มีส่วนรับผิดชอบต่อความสูญเสีย ความเสียหาย ค่าใช้จ่าย หรือผลสืบเนื่องใดๆ ทั้งทางตรง ทางอ้อม ค่าเสียหายพิเศษ หรือค่าเสียหายเชิงลงโทษ (Direct, Indirect, Incidental, or Consequential Damages) ที่เกิดขึ้นจากการใช้งานหรือไม่สามารถใช้งานเกมนี้ได้'
                : 'To the maximum extent permitted by applicable law, the developer shall not be liable for any direct, indirect, incidental, consequential, special, or exemplary damages arising out of or relating to your use of or inability to use this game.'}
            </p>
            <div className="bg-[#071122] border border-slate-800 p-2.5 text-[11px] sm:text-xs text-slate-300">
              <strong className="text-amber-300">
                {th ? 'การสูญหายของข้อมูลและอันดับโลก:' : 'Loss of data & leaderboard standings:'}
              </strong>{' '}
              {th
                ? 'ผู้พัฒนาไม่รับผิดชอบต่อการสูญหายของข้อมูล สถิติการเล่น ประวัติคำถาม คะแนน (Points) เลเวลและแต้มประสบการณ์ (XP) ตลอดจนอันดับบนตารางผู้นำระดับโลก (Leaderboard) อันเกิดจากข้อผิดพลาดของระบบ การปรับปรุงเซิร์ฟเวอร์ หรือเหตุขัดข้องทางเทคนิคใดๆ'
                : 'The developer disclaims all liability for any loss of user data, gameplay records, unlocked archive history, points, researcher levels/XP, or world leaderboard rankings caused by system bugs, server migrations, or technical resets.'}
            </div>
          </section>

          {/* Section 4: Local Storage & Client Data */}
          <section className="bg-[#0A162B]/60 border border-slate-800/90 p-3.5 sm:p-4 space-y-2">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="w-1.5 h-3.5 bg-purple-400" />
              <h4 className="font-bold text-white text-xs sm:text-sm">
                4. การจัดเก็บข้อมูลในหน่วยความจำเครื่องของผู้ใช้
              </h4>
              <span className="text-[10px] font-mono-num px-1.5 py-0.5 bg-purple-950/60 border border-purple-500/30 text-purple-300">
                Data Storage & Local Storage Policy
              </span>
            </div>
            <p className="text-slate-300">
              {th
                ? 'ข้อมูลความคืบหน้าของผู้เล่น (เช่น สถิติคะแนน สถิติสเกลที่เคยทำได้ รายการโจทย์ที่เล่นแล้ว และการตั้งค่าภาษา/เสียง) ได้รับการจัดเก็บบนอุปกรณ์ของผู้ใช้งานเองผ่านหน่วยความจำเบราว์เซอร์ (Browser Local Storage & Cache) เป็นหลัก'
                : 'Player progress data—including run statistics, best scale depths, explored prompt IDs, and preferences—is primarily stored locally within your own browser and device (Local Storage & Cache).'}
            </p>
            <div className="bg-[#071122] border border-slate-800 p-2.5 text-[11px] sm:text-xs text-slate-300 flex items-start gap-2">
              <HardDrive className="w-4 h-4 text-purple-400 shrink-0 mt-0.5" />
              <div>
                <strong className="text-purple-200">
                  {th ? 'ข้อจำกัดในการกู้คืนข้อมูล:' : 'Data recovery limitation:'}
                </strong>{' '}
                {th
                  ? 'หากผู้ใช้ทำการล้างประวัติการท่องเว็บ (Clear Browser Data / Cookies / Cache), ใช้งานในโหมดส่วนตัว (Incognito Mode), สลับเบราว์เซอร์ หรือเปลี่ยนอุปกรณ์ ข้อมูลในเครื่องอาจสูญหายถาวร โดยผู้พัฒนาไม่สามารถกู้คืนข้อมูลดังกล่าวให้แก่ผู้ใช้งานได้'
                  : 'If you clear browser cookies/storage, browse in private/incognito mode, switch browsers, or change devices, local progress may be permanently erased. The developer cannot recover locally lost game data.'}
              </div>
            </div>
          </section>

          {/* Section 5: Right to Modify or Terminate Service */}
          <section className="bg-[#0A162B]/60 border border-slate-800/90 p-3.5 sm:p-4 space-y-2">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="w-1.5 h-3.5 bg-emerald-400" />
              <h4 className="font-bold text-white text-xs sm:text-sm">
                5. สิทธิในการเปลี่ยนแปลง ปรับปรุง หรือยุติการให้บริการ
              </h4>
              <span className="text-[10px] font-mono-num px-1.5 py-0.5 bg-emerald-950/60 border border-emerald-500/30 text-emerald-300">
                Right to Modify or Discontinue Service
              </span>
            </div>
            <p className="text-slate-300">
              {th
                ? 'ผู้พัฒนาสงวนสิทธิ์แต่เพียงผู้เดียวในการแก้ไข ดัดแปลง ปรับปรุง เพิ่มเติม หรือลบเนื้อหา คำถาม เกณฑ์คะแนน สเกลวัด ตลอดจนระงับหรือยุติการให้บริการเกม SUBATOMIC ทั้งหมดหรือบางส่วนได้ทุกเมื่อตามดุลยพินิจ โดยไม่จำเป็นต้องแจ้งให้ผู้ใช้ทราบล่วงหน้า'
                : 'The developer reserves the exclusive right to modify, update, balance, or remove game mechanics, scoring formulas, trivia prompts, or to suspend or terminate the game service in whole or in part at any time without prior notice.'}
            </p>
            <p className="text-slate-400 text-[11px] sm:text-xs">
              {th
                ? 'การเข้าเล่นเกมต่อไปภายหลังจากการปรับปรุงหรือแก้ไขข้อกำหนด ให้ถือว่าท่านได้ยอมรับข้อกำหนดฉบับปรับปรุงใหม่แล้วโดยสมบูรณ์'
                : 'Continued access or play after any modifications constitutes full acceptance of the updated terms.'}
            </p>
          </section>

          {/* Section 6: Acceptance */}
          <section className="border border-slate-800 p-3 text-[11px] sm:text-xs text-slate-400 text-center">
            {th
              ? 'หากท่านไม่เห็นชอบด้วยข้อตกลงและข้อจำกัดความรับผิดชอบข้างต้น โปรดยุติการเข้าเล่นเกมนี้'
              : 'If you do not agree with any part of these terms or liability limitations, please cease using this game.'}
          </section>
        </div>

        {/* Footer actions */}
        <div className="pt-3 border-t border-slate-800 shrink-0 flex flex-wrap items-center justify-between gap-3">
          <div className="text-[11px] font-mono-num text-slate-500">
            SUBATOMIC · v1.0 · Last Updated: 2026
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 px-5 py-2 bg-[#38BDF8] hover:bg-cyan-300 text-slate-950 font-pixel text-xs font-bold transition-colors cursor-pointer shadow-[2px_2px_0_rgba(2,6,23,0.9)] ml-auto"
          >
            <Check className="w-4 h-4" />
            <span>{th ? 'รับทราบและปิด' : 'ACCEPT & CLOSE'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
