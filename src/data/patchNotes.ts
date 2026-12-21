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
    version: 'v1.9.2',
    date: {
      th: '21 ธันวาคม 2026',
      en: '21 Dec 2026',
      zh: '2026-12-21',
    },
    title: {
      th: 'รีดีไซน์หน้าสรุปผล, ปรับปรุงหน้าโปรไฟล์ & ขยายคอลเลกชัน',
      en: 'Result Summary Redesign, Profile Modal Cleanup & Collection Expansion',
      zh: '结算面板重构、个人档案优化与收藏系统扩充',
    },
    changes: [
      {
        type: 'IMPROVED',
        th: 'หน้าสรุปผล (Result Summary): รีดีไซน์ให้คลีนและอ่านง่ายขึ้น ชูคะแนนและระยะทางขนาดใหญ่พร้อมแอนิเมชัน count-up หลอดความคืบหน้า XP เอฟเฟกต์ฉลองแบบพอดี และยุบรายการเฉลยให้อ่านได้ไวขึ้น',
        en: 'Result Summary: Redesigned for a cleaner, easier-to-read layout featuring oversized score and distance readouts with count-up animation, XP progress bar, restrained celebration effects, and a collapsible answer breakdown for quick review.',
        zh: '结算面板（Result Summary）：重构为更清爽易读的布局，突出显示大号分数与距离读数并配备 count-up 递增动画、XP 经验进度条、克制的庆祝特效，以及可折叠的答案解析列表以便快速浏览。',
      },
      {
        type: 'IMPROVED',
        th: 'หน้าโปรไฟล์ส่วนตัว (Profile Modal): ลบบล็อกสกินธีมห้องแล็บและบล็อกไอเท็มพิเศษจากร้านค้าที่ซ้ำซ้อนออก, ย้ายหัวข้อและตัวนับคลังคำตอบระดับตำนานขึ้นไปไว้บนแถบด้านขวา และแยก "เหรียญตราความสำเร็จ" ออกเป็นแท็บอิสระข้าง "ถ้วยรางวัล"',
        en: 'Profile Modal: Removed the redundant lab theme skin block and shop exclusive items block, moved the Rarest Discoveries Archive heading and counter to the right sidebar, and split "Achievements" into its own standalone tab next to "Trophies".',
        zh: '个人档案（Profile Modal）：移除重复的实验室主题皮肤区块与商店限定道具区块，将稀有观测档案馆标题与计数器移至右侧栏顶部，并将「成就徽章」拆分为独立标签页置于「奖杯」旁。',
      },
      {
        type: 'NEW',
        th: 'คอลเลกชัน & เงื่อนไขปลดล็อก: เพิ่มฉายาใหม่ 10 แบบ (รวม 18 แบบ), กรอบรูปใหม่ 10 แบบ (รวม 27 แบบ) และถ้วยรางวัลใหม่ 10 ใบ (รวม 24 ใบ) พร้อมเงื่อนไขการปลดล็อกครบทุกชิ้น',
        en: 'Collection & Unlocks: Added 10 new titles (18 total), 10 new avatar frames (27 total), and 10 new trophies (24 total) with dedicated unlock requirements.',
        zh: '收藏与解锁条件：新增 10 款称号（共 18 款）、10 款头像边框（共 27 款）以及 10 座奖杯（共 24 座），并同步配套对应解锁条件。',
      },
      {
        type: 'IMPROVED',
        th: 'ลำดับความแรร์ & สมดุลเอฟเฟกต์: เรียงลำดับรายการคอลเลกชันตามระดับความแรร์จากน้อยไปมาก และคุมเอฟเฟกต์ไม่ให้เด่นเกินระดับ Special (Luxury Gold / Limited Edition)',
        en: 'Rarity Ordering & Visual Balance: Sorted collection items by rarity from lowest to highest and tuned visual effects so they stay subordinate to the Special tier (Luxury Gold / Limited Edition).',
        zh: '稀有度排序与视觉平衡：所有收藏物品按稀有度从低到高排列，并严格控制特效强度，确保不掩盖 Special 级别（Luxury Gold / Limited Edition）的专属表现。',
      },
    ],
  },
];

export const LATEST_PATCH_NOTE = patchNotes[0];
export const LATEST_PATCH_VERSION = LATEST_PATCH_NOTE?.version ?? 'v1.0.0';
