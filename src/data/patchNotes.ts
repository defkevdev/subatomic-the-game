export type PatchChangeType = 'NEW' | 'IMPROVED' | 'FIX';

export interface PatchChangeItem {
  type: PatchChangeType;
  th: string;
  en: string;
  zh: string;
}

export interface PatchNoteEntry {
  version: string;
  date: {
    th: string;
    en: string;
    zh: string;
  };
  title: {
    th: string;
    en: string;
    zh: string;
  };
  changes: PatchChangeItem[];
}

/**
 * Ordered newest -> oldest.
 * UI badges, modal header, and unread detection automatically read patchNotes[0].
 */
export const patchNotes: PatchNoteEntry[] = [
  {
    version: 'v1.1.0',
    date: {
      th: '13 ธ.ค. 2026',
      en: '13 Dec 2026',
      zh: '2026-12-13',
    },
    title: {
      th: 'ระบบไต่ระดับสเกลเมตริก & คลังคำถามไม่ซ้ำ (Scale Progression)',
      en: 'Metric Scale Progression & Zero-Repeat Pool',
      zh: '公制尺度递进与零重复题库系统',
    },
    changes: [
      {
        type: 'NEW',
        th: 'ระบบจัดลำดับสเกลคำถาม 7 ระดับ (km → m → cm → mm → µm → nm → subatomic) เรียงจากระดับมหภาคสู่อนุภาคย่อยในทุก Wave พร้อมป้ายกำกับสเกลบนการ์ดคำถาม',
        en: 'Added 7-depth Metric Scale Progression (km to subatomic) ordering each 7-prompt wave from macroscopic to quantum scale with live scale badges on prompt cards',
        zh: '新增 7 阶公制尺度递进系统（km → m → cm → mm → µm → nm → subatomic），每 7 题按宏观至亚原子顺序推进并在题卡显示实时尺度标签',
      },
      {
        type: 'NEW',
        th: 'ระบบกรองคำถามไม่ให้ซ้ำรายหมวดหมู่ (Zero-Repeat Pool) พร้อมป้ายสถานะ 100% UNLOCKED และแบนเนอร์แจ้งเตือนเมื่อปลดล็อกครบเพื่อรีเซ็ตรอบใหม่',
        en: 'Added strict zero-repeat prompt filtering per category with a 100% UNLOCKED badge and automatic pool-reset banner notification',
        zh: '新增分领域严格零重复抽题机制，全题库解锁后显示 100% UNLOCKED 徽章并自动弹出新一轮重置提示横幅',
      },
      {
        type: 'NEW',
        th: 'เพิ่มหน้าต่างข้อกำหนดการใช้งาน (Terms), นโยบายความเป็นส่วนตัว (Privacy) และระบบแจ้งข้อผิดพลาด / AI ตรวจผิดที่แนบบริบทโจทย์ล่าสุดได้ทันที',
        en: 'Added Terms of Service, Privacy Policy, and an Issue / AI Error report modal that attaches the latest prompt and AI judgment context',
        zh: '新增服务条款、隐私政策以及问题反馈 / AI 误判弹窗，支持一键附带最近一道题目与 AI 判定上下文提交反馈',
      },
      {
        type: 'IMPROVED',
        th: 'ขยายคลังคำอธิบายความรู้ (Curated Trivia Notes) ครบ 3 ภาษา (TH / EN / ZH) สำหรับคำตอบหมวดจีน ไทย และวิทยาศาสตร์ พร้อมระบบแคชคำแปลภาษาจีนระหว่างเล่น',
        en: 'Expanded curated trilingual (TH / EN / ZH) trivia notes across Science, China, and Thailand packs with cached Chinese prompt translation support',
        zh: '扩充科学、中国与泰国题库的三语（TH / EN / ZH）精选知识点解析，并新增对局内中文题目译文缓存支持',
      },
      {
        type: 'IMPROVED',
        th: 'อัปเดตอันดับโลก Top 50 ให้รองรับหมวดประเทศจีนและไทย ซิงค์โปรไฟล์นักวิจัยแบบเรียลไทม์ และแสดงป้ายกำกับ [DEV] Benchmark บนหน้ากระดานอันดับ',
        en: 'Updated Top 50 Leaderboard for China and Thailand categories, live Researcher profile cosmetics sync, and [DEV] Benchmark badge display',
        zh: '升级全球 Top 50 排行榜以全面支持中国与泰国分类，同步研究员装扮展示并规范化 [DEV] 开发者基准徽章',
      },
      {
        type: 'FIX',
        th: 'แก้ไขระบบเติมโจทย์ในโหมด Quantum Foam ไม่ให้สุ่มชนคำถามที่กำลังจะถึงในคิว พร้อมปรับปรุงคำถามและ Aliases ในคลังคำถามให้แม่นยำยิ่งขึ้น',
        en: 'Fixed Quantum Foam wave replenishment to prevent duplicate upcoming prompts and refined prompt wording and trilingual aliases across packs',
        zh: '修复量子泡沫模式补题波次可能出现重复待答题目问题，并进一步校准各题库表述与三语别名映射',
      },
    ],
  },
  {
    version: 'v1.0.0',
    date: {
      th: '13 ธ.ค. 2026',
      en: '13 Dec 2026',
      zh: '2026-12-13',
    },
    title: {
      th: 'เปิดตัวระดับสากล (Global Launch)',
      en: 'Global Launch',
      zh: '全球正式上线 (Global Launch)',
    },
    changes: [
      {
        type: 'NEW',
        th: 'โหมดจัดอันดับ EVENT HORIZON 15 วินาที พร้อมระบบยศ 6 ระดับและ Prestige Stars',
        en: '15-second EVENT HORIZON Ranked mode with a 6-tier rank ladder and Prestige Stars',
        zh: '新增 15 秒 EVENT HORIZON 排位模式，搭载 6 阶军衔体系与 Prestige Stars 荣誉星级',
      },
      {
        type: 'NEW',
        th: 'เพิ่มหมวดหมู่คำถามใหม่ "ประเทศจีน (CHINA)" และ "ประเทศไทย (THAILAND)" (รวม 16 หมวดหมู่)',
        en: 'Added new question categories "CHINA" and "THAILAND" (16 categories total)',
        zh: '新增「中国 (CHINA)」与「泰国 (THAILAND)」专属题库分类（现共 16 个分类）',
      },
      {
        type: 'NEW',
        th: 'ขยายตู้โชว์ถ้วยรางวัลเป็น 14 ใบ, ระบบเหรียญตรา 20 Achievements, Avatar #11-#18 และกรอบรูปใหม่พร้อมเงื่อนไขปลดล็อก',
        en: 'Expanded Trophy Case to 14 trophies, 20 Achievements medal system, Avatars #11-#18, and new unlockable frames',
        zh: '奖杯陈列柜扩展至 14 座、新增 20 项成就勋章系统、#11-#18 号像素头像及全新可解锁边框',
      },
      {
        type: 'NEW',
        th: 'เพิ่มระบบตู้โชว์เกียรติยศ 3 ช่อง (Pinned Showcase) บนบัตรประจำตัวนักวิจัยและไฟล์ภาพ ID PNG',
        en: 'Added 3-slot Pinned Showcase on the Researcher ID Card and exported ID PNG image',
        zh: '研究员证件卡与导出 PNG 卡片新增 3 槽位荣誉展示柜 (Pinned Showcase)',
      },
      {
        type: 'IMPROVED',
        th: 'ปรับปรุงหน้าต่างสรุปผลหลังตอบคำถาม (3 โซน), แสดงขนาดเปรียบเทียบจริงของสเกล และเพิ่มคำขยายความคำตอบในช่อง AI NOTE',
        en: 'Redesigned 3-zone post-answer summary modal with real-world scale comparisons and detailed AI NOTE explanations',
        zh: '重构答题后三区结算面板，新增真实尺度对比参照，并在 AI NOTE 栏补充深度解析说明',
      },
      {
        type: 'IMPROVED',
        th: 'กวาดล้างวงเล็บยกตัวอย่างและคำชี้นำความสำคัญออกจากโจทย์คำถามทั้งหมด เพื่อให้ตอบลึกได้เต็มที่ตามหลักการย่อสเกล',
        en: 'Removed parenthetical examples and leading hints from all question prompts for pure deep-scale deduction',
        zh: '移除全部题目中的括号举例与倾向性提示，回归纯粹的量子尺度深度推理',
      },
    ],
  },
];

export const LATEST_PATCH_NOTE = patchNotes[0];
export const LATEST_PATCH_VERSION = LATEST_PATCH_NOTE?.version ?? 'v1.0.0';
