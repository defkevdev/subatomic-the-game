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
    version: 'v1.9.1',
    date: {
      th: '19 ธ.ค. 2026',
      en: '19 Dec 2026',
      zh: '2026-12-19',
    },
    title: {
      th: 'อัปเดตแพทช์ v1.9.1: ขยายคลังคำถาม, สเกลบาร์ Lobby, Quanta Coin รายวัน & Game HUD',
      en: 'Patch v1.9.1 Update: Question Expansion, Lobby Scale Bar, Daily Quanta Coin & Game HUD',
      zh: 'v1.9.1 版本更新：题库扩充、大厅尺度条、每日量子币与 Game HUD',
    },
    changes: [
      {
        type: 'NEW',
        th: 'แก้อักขระซ้อนในหัวข้อการ์ด พร้อมขยายคลังคำถามหลัก, สกินธีม 3 แบบ (quantum-void / event-horizon / planck-lattice), สเกลบาร์แบบโต้ตอบได้เฉพาะหน้า Lobby และปุ่มรับ Quanta Coin ฟรีรายวัน (+5 QC / 24h) สำหรับผู้ใช้ที่ล็อกอินแล้ว พร้อมตัวนับเวลาถอยหลังและ Noti แจ้งเตือนเมื่อยังไม่ได้กดรับ',
        en: 'Fixed duplicate characters in card titles, expanded main question database, added 3 theme skins (quantum-void / event-horizon / planck-lattice), interactive scale bar on Lobby only, and free daily Quanta Coin claim button (+5 QC / 24h) for logged-in users with countdown and unclaimed notification',
        zh: '修复卡片标题中的重叠字符，扩充主线题库，新增 3 款主题皮肤（quantum-void / event-horizon / planck-lattice）、大厅专属交互式尺度条，以及登录用户每日免费领取量子币（+5 QC / 24h）按钮、倒计时与未领取提醒通知',
      },
      {
        type: 'IMPROVED',
        th: 'รีดีไซน์หน้า Lobby แบบ Game HUD, Dropdown เลือกหมวดหมู่พร้อมอิโมจิ, คืนค่า UI และเอฟเฟกต์แสงวิ่งของการ์ด Event Horizon, ล็อกกติกา Quantum Foam 30 วินาที (เสีย 1 ชีวิตเมื่อตอบผิด 1 ครั้ง) + อัปเดตหน้าคู่มือ, และขยาย Static DB / AI Fallback สำหรับเคส YouTube Creator Award, ตัวละคร Pokémon anime และคำตอบเฉพาะทาง',
        en: 'Redesigned Lobby as Game HUD, category dropdown with emojis, restored Event Horizon card UI & glowing light effects, locked Quantum Foam to 30s per question (lose 1 life on wrong answer) + manual update, and expanded Static DB / AI Fallback for YouTube Creator Awards, Pokémon anime characters, and specialized answers',
        zh: '采用 Game HUD 风格重设计大厅，配备带表情符号的分类下拉菜单，恢复事件视界卡片 UI 与流动光效，锁定量子泡沫模式 30 秒规则（答错 1 次扣 1 命）及手册更新，并为 YouTube 创作者奖杯、宝可梦动漫角色及专业特异答案扩充静态数据库与 AI 容错回退',
      },
      {
        type: 'FIX',
        th: 'คงรายการ FIXED ค่าเริ่มต้นของบัญชีผู้เล่นใหม่, Google Login บนมือถือ iOS และ UI ร้านค้าควอนตัมให้เลื่อนดูและกดซื้อได้ครบถ้วน',
        en: 'Maintained FIXED items for new player account defaults, Google Login on iOS mobile, and full scrollability & purchase buttons in the Quantum Shop UI',
        zh: '保留新玩家账号默认值、iOS 移动端 Google 登录及量子商店 UI 完整滚动与购买按钮的 FIXED 修复记录',
      },
    ],
  },
  {
    version: 'v1.9.0',
    date: {
      th: '16 ธ.ค. 2026',
      en: '16 Dec 2026',
      zh: '2026-12-16',
    },
    title: {
      th: 'อัปเดตแพทช์ใหญ่: ขยายคลังคำถามเป็น 799 โจทย์ และ 9 หมวดหมู่ใหม่',
      en: 'Major Patch Update: Question Bank Expanded to 799 Prompts & 9 Category Expansions',
      zh: '重大版本更新：题库扩充至 799 题与 9 大分类专题新增',
    },
    changes: [
      {
        type: 'NEW',
        th: 'ขยายคลังคำถามหลักจาก 599 ข้อ เป็น 799 โจทย์ (+200 โจทย์ใหม่ครบ 3 ภาษา TH / EN / ZH) พร้อมระบบนับจำนวนโจทย์และหมวดหมู่แบบเรียลไทม์บนหน้าหลัก',
        en: 'Expanded the main question bank from 599 to 799 prompts (+200 new trilingual TH / EN / ZH prompts) with real-time prompt and category counters on the Title Screen',
        zh: '将主线题库从 599 题扩充至 799 题（新增 200 道完整支持泰/英/中三语的新题），并在主界面配备实时题目与分类数量统计',
      },
      {
        type: 'NEW',
        th: 'เพิ่มคลังคำถามใหม่ใน 9 หมวดหมู่ ได้แก่ Geography, Nature & Animals, Food & Drink, Movies & Cinema, Music & Sound, Video Games & Esports, Anime & Manga, YouTuber / Streamer และ Thailand',
        en: 'Added new question packs across 9 categories: Geography, Nature & Animals, Food & Drink, Movies & Cinema, Music & Sound, Video Games & Esports, Anime & Manga, YouTuber / Streamer, and Thailand',
        zh: '在 9 个分类中新增大量扩充题目：Geography、Nature & Animals、Food & Drink、Movies & Cinema、Music & Sound、Video Games & Esports、Anime & Manga、YouTuber / Streamer 及 Thailand',
      },
      {
        type: 'NEW',
        th: 'เพิ่มสกินธีมเกมให้เลือก 3 แบบ (quantum-void, event-horizon, planck-lattice) บันทึกใน localStorage และซิงก์โปรไฟล์โดยไม่กระทบ XP/Level',
        en: 'Added 3 selectable game theme skins (quantum-void, event-horizon, planck-lattice), saved in localStorage and synced to player profiles without affecting XP or Level',
        zh: '新增 3 款可选游戏主题皮肤（quantum-void、event-horizon、planck-lattice），支持保存至 localStorage 并同步至个人档案，且不影响 XP 与等级',
      },
      {
        type: 'IMPROVED',
        th: 'ปรับสมดุลคำถามสดในโหมด Event Horizon (15s Live AI) ให้เป็นความรู้รอบตัวที่ชัดเจน เข้าใจง่าย ตอบได้ทันภายใน 15 วินาที',
        en: 'Rebalanced live questions in Event Horizon mode (15s Live AI) to focus on clear, accessible general knowledge that players can answer within 15 seconds',
        zh: '优化事件视界模式（15s Live AI）实时出题平衡，聚焦清晰易懂的通用百科常识，确保玩家可在 15 秒内顺利作答',
      },
      {
        type: 'FIX',
        th: 'แก้ไขระบบเข้าสู่ระบบด้วย Google บนมือถือ iOS และปรับ UI ร้านค้าควอนตัมให้เลื่อนดูรายการและกดซื้อได้ครบถ้วนบนทุกขนาดหน้าจอ',
        en: 'Fixed Google sign-in on iOS mobile devices and refined the Quantum Shop UI so all items scroll cleanly and can be purchased across every screen size',
        zh: '修复 iOS 移动端 Google 登录问题，并优化量子商店界面布局，确保所有屏幕尺寸下均可顺畅滑动浏览并完成购买',
      },
    ],
  },
  {
    version: 'v1.8.0',
    date: {
      th: '16 ธ.ค. 2026',
      en: '16 Dec 2026',
      zh: '2026-12-16',
    },
    title: {
      th: 'ระบบค่าเงิน QUANTA COIN, ร้านค้าควอนตัม และปรับปรุงประสิทธิภาพเซิร์ฟเวอร์',
      en: 'QUANTA COIN Currency System, Quantum Shop & Server Performance Optimization',
      zh: '量子币 (QUANTA COIN) 货币系统、量子商店与服务器性能优化',
    },
    changes: [
      {
        type: 'IMPROVED',
        th: 'ปรับสมดุลการสังเคราะห์คำถามสดในโหมด Event Horizon (15s Live AI) ให้เน้นคำถามความรู้รอบตัวทั่วไปที่ชัดเจน เข้าใจง่าย ครอบคลุมหลากหลายหมวดหมู่ (ภูมิศาสตร์, วิทยาศาสตร์พื้นฐาน, อาหาร, สัตว์โลก, ป๊อปคัลเจอร์ และสิ่งของรอบตัว) และตัดคำถามศัพท์เฉพาะทางที่คลุมเครือออก เพื่อให้ตอบได้ทันภายใน 15 วินาที',
        en: 'Rebalanced live question synthesis in Event Horizon mode (15s Live AI) to focus on clear, accessible General Knowledge across diverse categories (geography, basic science, food, animals, pop culture, and everyday objects) while removing ambiguous specialist jargon so players can answer comfortably within 15 seconds',
        zh: '优化事件视界模式（15s Live AI）实时出题平衡，聚焦清晰易懂的通用百科常识，涵盖多元类别（地理、基础科学、美食、动物、流行文化与日常物品），并剔除晦涩冷僻的专业术语，确保玩家能在 15 秒内从容作答',
      },
      {
        type: 'FIX',
        th: 'ปรับปรุงระบบเข้าสู่ระบบด้วย Google (Gmail) ให้รองรับการใช้งานบนมือถือ iOS และทุกเบราว์เซอร์ได้อย่างเสถียร พร้อมระบบแจ้งเตือนให้เปิดใน Safari / Chrome เมื่อเข้าผ่านเบราว์เซอร์ในแอป',
        en: 'Improved Google (Gmail) sign-in stability across iOS mobile and all web browsers, with an automatic prompt advising players to open in Safari or Chrome when accessing from an in-app browser',
        zh: '优化 Google (Gmail) 登录流程，全面提升 iOS 移动端与各主流浏览器的兼容性与稳定性，并在检测到应用内浏览器时自动提示切换至 Safari 或 Chrome 打开',
      },
      {
        type: 'FIX',
        th: 'ปรับปรุง UI หน้าต่างร้านค้าควอนตัมบนหน้าจอมือถือให้สามารถเลื่อนดูรายการสินค้าได้ลื่นไหล และแสดงชื่อไอเทมพร้อมปุ่มกดซื้อ/สวมใส่ครบถ้วนทุกชิ้น',
        en: 'Refined the Quantum Shop modal UI on mobile screens for smooth item-list scrolling while ensuring every item displays its full title alongside buy and equip buttons',
        zh: '优化移动端量子商店弹窗界面，确保商品列表在手机屏幕上可流畅滑动浏览，并完整显示每件物品的名称及购买/装配按钮',
      },
      {
        type: 'NEW',
        th: 'เพิ่มระบบค่าเงิน "Quanta Coin" (ยอดเริ่มต้น 0 สำหรับผู้เล่นที่ไม่ได้เข้าสู่ระบบ ปุ่มรับฟรี 50 Quanta Coin ได้ 1 ครั้งต่อบัญชีเมื่อเข้าสู่ระบบ และแสดงยอดแบบไร้กรอบคู่ไอคอนเหรียญทองมีแสงเรืองเบาๆ บนแถบขวาบนและหน้าโปรไฟล์ส่วนตัว)',
        en: 'Added "Quanta Coin" currency system: default balance of 0 for guest players, a one-time 50 Quanta Coin welcome gift per logged-in account, and a clean frameless balance readout paired with a soft glowing gold coin icon on the top-right header and player profile',
        zh: '新增「量子币 (Quanta Coin)」货币系统：未登录游客默认余额为 0，登录账号可领取每账号限领 1 次的 50 量子币新手礼包，右上角导航栏与个人档案页以无边框质感搭配微光金币图标呈现余额',
      },
      {
        type: 'NEW',
        th: 'เพิ่มหน้าต่าง "ร้านค้าควอนตัม" พร้อมไอเทมพิเศษ 2 ชิ้น ("ราชันย์เอกภพควอนตัม" 30 Quanta Coin และ "กรอบออร่าควอนตัมทองคำ" 20 Quanta Coin) รองรับแอนิเมชันวนลูป เอฟเฟกต์ออร่าพุ่งด้านหลัง Avatar และการสวมใส่ผ่านร้านค้าหรือโปรไฟล์ส่วนตัว',
        en: 'Introduced the "Quantum Shop" modal with 2 exclusive cosmetics: "Quantum Universe Sovereign" for 30 Quanta Coins and "Golden Quantum Aura Frame" for 20 Quanta Coins, featuring looping animations, radiant background aura flares behind avatars, and seamless equipping directly from the shop or player profile',
        zh: '新增「量子商店」弹窗并上架 2 款专属限定外观：30 量子币的「量子宇宙之冠」与 20 量子币的「黄金量子光环框」，配备循环流动动画与头像后方辐射光环特效，支持在商店或个人档案中即时装配使用',
      },
      {
        type: 'IMPROVED',
        th: 'เพิ่มระบบ Firestore Answer Cache เพื่อลดการเรียก API ซ้ำและเพิ่มความเร็วในการตรวจคำตอบ',
        en: 'Integrated Firestore Answer Cache to eliminate duplicate Gemini API calls and speed up semantic evaluation',
        zh: '引入 Firestore 答案缓存系统 (Answer Cache) 减少重复调用 Gemini API 并提升判定速度',
      },
      {
        type: 'IMPROVED',
        th: 'เพิ่มแท็บ "ผู้เล่นสด" ในระบบหลังบ้านแอดมินสำหรับติดตามสถานะผู้เล่นออนไลน์แบบเรียลไทม์',
        en: 'Added "Live Players" tab in Admin dashboard for real-time monitoring of online player status, active room states, and lobby presence',
        zh: '在管理员后台新增「实时玩家」标签页，支持实时监测在线玩家活跃状态、房间对局进度及大厅驻留情况',
      },
    ],
  },
  {
    version: 'v1.7.0',
    date: {
      th: '14 ธ.ค. 2026',
      en: '14 Dec 2026',
      zh: '2026-12-14',
    },
    title: {
      th: 'ธีมสีชมพูเรืองแสงโหมด QUANTUM FOAM & แอนิเมชันเริ่มเกม Long-Take Transition',
      en: 'QUANTUM FOAM Glowing Pink Theme & Long-Take Start Game Transition',
      zh: '量子泡沫 (QUANTUM FOAM) 霓虹粉主题与开局一镜到底过渡动画',
    },
    changes: [
      {
        type: 'NEW',
        th: 'ปรับโฉมหน้าจอการเล่นเฉพาะในโหมด QUANTUM FOAM เป็นโทนสีชมพูเรืองแสง (#F472B6 / #EC4899) ให้เข้ากับปุ่มเลือกโหมด ทั้งกรอบหน้าต่างคำถาม (.pixel-foam-glow), ป้ายหัวข้อ, แถบเวลา, กรอบช่องกรอกคำตอบพร้อมเอฟเฟกต์โฟกัสเรืองแสง, ปุ่มส่งคำตอบ, แผง HUD ด้านบน, หน้าต่างพักเกม (Pause) และบรรยากาศพื้นหลัง Quantum Void เริ่มต้น',
        en: 'Added a dedicated glowing pink theme (#F472B6 / #EC4899) exclusively for QUANTUM FOAM mode matching its selector button, styling the active prompt card (.pixel-foam-glow), timer bar, glowing pink input border & focus ring, submit button, top HUD, Pause modal, and initial Quantum Void canvas ambience',
        zh: '为「量子泡沫 (QUANTUM FOAM)」模式实装专属霓虹粉发光主题（#F472B6 / #EC4899），与模式选择按钮风格统一，全面覆盖答题卡片边框（.pixel-foam-glow）、倒计时条、发光粉色输入框与聚焦光环、提交按钮、顶部 HUD、暂停弹窗及初始量子虚空背景',
      },
      {
        type: 'NEW',
        th: 'เพิ่มแอนิเมชัน Long-Take Camera Transition (สถานะ ENTERING) ตอนกดเริ่มเกมจากหน้าหลัก เริ่มรอบใหม่ หรือเข้าสู่ Event Horizon โดยเคลื่อนกล้องต่อเนื่องไร้รอยต่อ: หน้าหลักย่อถอยขึ้นพร้อมกริดควอนตัมซูมทะลุเข้าฉาก (สีฟ้าในโหมดปกติ / สีชมพูใน Quantum Foam) ขณะที่ QuantumCanvas พอร์ทัล, แผง HUD, การ์ดคำถาม, ช่องพิมพ์, ScaleLandmarks และแถบสเกลเคลื่อนเข้าตำแหน่งตามจังหวะ',
        en: 'Added a continuous GPU-composited Long-Take Camera Transition (ENTERING state) when starting a run, restarting, or entering Event Horizon: the Title Screen glides out while a radial coordinate grid zooms in (cyan in standard modes, glowing pink in Quantum Foam) and the QuantumCanvas tunnel, HUD, prompt card, input bar, ScaleLandmarks, and Vertical Scale Bar animate smoothly into position',
        zh: '新增基于 GPU 合成的「一镜到底」开局镜头过渡动画（ENTERING 状态），支持主界面开局、重开与进入事件视界：主菜单平滑退场，背景网格按模式色调缩放跃迁（常规为青蓝、量子泡沫为霓虹粉），同步衔接隧道、HUD、题卡、输入框、尺度地标与右侧标尺入场',
      },
      {
        type: 'IMPROVED',
        th: 'อัปเกรด Vertical Scale Bar ด้านขวาและกล่องป้ายชี้ตำแหน่ง "YOU ARE HERE" ให้เปลี่ยนเป็นโทนสีชมพูเรืองแสงอัตโนมัติระหว่างเล่นโหมด QUANTUM FOAM ทั้งรางสเกล หลอดพลังงานไล่เฉดชมพู-ขาว ตัวชี้ตำแหน่ง กรอบกริด และลูกศรพิกเซล (ยังคงสลับเป็นสีแดง Red Glitch เมื่อถูกดีดกลับ และคงสีธีมเดิมในโหมดอื่นและหน้าหลัก)',
        en: 'Updated the right-side Vertical Scale Bar and "YOU ARE HERE" callout box to automatically adopt the glowing pink palette during active QUANTUM FOAM runs across the rail border, energy conduit gradient, reticle node, grid callout frame, and pixel arrow while preserving red glitch recoil and Title Screen / Classic / Event Horizon styling',
        zh: '升级右侧垂直尺度条与「YOU ARE HERE」定位标牌，在量子泡沫对局期间自动切换为霓虹粉主题，涵盖轨道边框、粉白渐变能量导管、定位节点、网格边框及像素箭头（保留回弹红色故障警示与主界面及其他模式原色）',
      },
      {
        type: 'FIX',
        th: 'ล็อกการกดปุ่มซ้ำ การพิมพ์คำตอบ และปุ่มควบคุมชั่วคราวระหว่างแอนิเมชัน ENTERING พร้อมรักษาตำแหน่งการเลื่อนหน้าจอ (Scroll Offset) ของหน้าหลักขณะเปลี่ยนฉาก และปิดแอนิเมชันทั้งหมดให้อัตโนมัติเมื่อผู้ใช้เปิดตั้งค่า prefers-reduced-motion',
        en: 'Locked duplicate start clicks, premature text input, and HUD actions during the ENTERING transition, preserved Title Screen scroll offset during exit, and bypassed all long-take animations automatically when prefers-reduced-motion is enabled',
        zh: '修复开局过渡期间可能发生的重复点击或误触操作，ENTER 过渡阶段自动锁定输入框与 HUD 按钮、保留主界面退出时的滚动偏移位置，并完整适配系统 prefers-reduced-motion 减弱动画偏好',
      },
    ],
  },
  {
    version: 'v1.6.0',
    date: {
      th: '14 ธ.ค. 2026',
      en: '14 Dec 2026',
      zh: '2026-12-14',
    },
    title: {
      th: 'รีดีไซน์ Vertical Scale Bar, ป้าย YOU ARE HERE & บรรยากาศควอนตัมตามระดับคำตอบ',
      en: 'Vertical Scale Bar Redesign, YOU ARE HERE Callout & Tier-Reactive Ambience',
      zh: '右侧垂直尺度条重设计、YOU ARE HERE 定位标牌与分级量子氛围特效',
    },
    changes: [
      {
        type: 'NEW',
        th: 'เพิ่มกล่องป้ายชี้ตำแหน่ง "YOU ARE HERE" ทางซ้ายของแถบสเกลพร้อมเส้นเชื่อมและลูกศรพิกเซลคมชัด แสดงหัวข้อ 3 ภาษา (TH / EN / ZH) ค่าสเกลเมตริกปัจจุบัน (เช่น 1 KM, 150 µM) และเลขยกกำลังทางวิทยาศาสตร์ (10^x M) แบบเรียลไทม์บนพื้นหลังกริดอวกาศ',
        en: 'Added a left-side "YOU ARE HERE" callout box paired with a glowing pixel connector line and crisp-edge arrow pointing directly to the active rail node, displaying a trilingual heading, live metric readout, and scientific power (10^x M) over a dark space-grid frame',
        zh: '在尺度条左侧新增「YOU ARE HERE」定位标牌及发光像素连接箭头，实时同步当前公制尺度读数与科学计数法量级（10^x M），并支持泰/英/中三语标题与太空网格边框展示',
      },
      {
        type: 'NEW',
        th: 'เพิ่มแอนิเมชันการเลื่อนและเน้นตำแหน่งสเกล: ตัวชี้สเกลและหลอดพลังงานเลื่อนไหลอย่างนุ่มนวล (760ms cubic-bezier) พร้อมแสงสแกนไลน์กวาดผ่านกล่องป้าย ชีพจรจุดโฟกัส และเอฟเฟกต์แฟลชพร้อมวงคลื่นสี่เหลี่ยม (Ripple & Flash Burst) ทุกครั้งที่ตอบถูกแล้วย่อขนาดลึกลงกว่าเดิม',
        en: 'Added scale-shift glide and highlight animations: smooth 760ms GPU-composited node and conduit travel, continuous scanline sweep and bracket pulses on the callout box, plus a one-shot square ripple and flash burst whenever a correct answer shrinks deeper',
        zh: '新增尺度位移与高亮动画系统：标尺节点与能量导管采用 760ms 丝滑缓动位移，定位框内置扫描光束与边角脉冲呼吸，并在答对向更深尺度坍缩时触发单次方形波纹扩散与闪光冲击特效',
      },
      {
        type: 'IMPROVED',
        th: 'รีดีไซน์ Vertical Scale Bar ด้านขวาใหม่ทั้งหมดเป็นรางสเกลคอนทราสต์สูง (High-Contrast Quantum Rail) พร้อมขีดแบ่งย่อยทุกขั้น (10^x) ขีดแบ่งหลักพร้อมป้ายหน่วยสีตัดแสงอ่านง่าย (1 KM → 1 M → 1 CM → 1 MM → 1 µM → 1 NM และขยายต่อ 1 PM / 1 FM อัตโนมัติในโหมดลึก) และแสดงผลต่อเนื่องตั้งแต่หน้าหลัก (1 KM) จนถึงระหว่างเล่น',
        en: 'Redesigned the right-side Vertical Scale Bar into a high-contrast Quantum Scale Rail with minor order-of-magnitude notches, color-coded milestone labels (1 KM to 1 NM with automatic 1 PM / 1 FM expansion at deeper Endless depths), anti-crowding tick filtering, and persistent visibility from Title Screen through active play',
        zh: '全面重构右侧垂直尺度条（Vertical Scale Bar）为高对比度量子轨道标尺，配备逐阶细刻度线、高辨识度阴影单位标签（1 KM 至 1 NM，并在深层无尽模式自动延伸 1 PM / 1 FM 且智能防重叠），现从主界面（1 KM）起即持续呈现至对局全程',
      },
      {
        type: 'IMPROVED',
        th: 'อัปเกรดสีสันของแถบสเกล แผนภาพพื้นหลัง Quantum Void ตารางพิกัด วงแหวนพอร์ทัล อนุภาคควอนตัม และเอฟเฟกต์ Scale Dive (ชุดนักประดาน้ำและเปลวไฟจรวด) ให้เปลี่ยนสีตามระดับความหายากของคำตอบล่าสุด (Gray → Green → Blue → Purple → Gold → Rainbow) รวมถึงสีแดง Red Glitch เมื่อถูกดีดกลับใน Quantum Foam',
        en: 'Connected the Vertical Scale Bar, QuantumCanvas background void, coordinate grid, portal rings, warp particles, and Scale Dive thruster visuals to dynamically adapt to the latest answer rarity tier (Gray to Rainbow) or red glitch recoil in Quantum Foam',
        zh: '将右侧尺度条、背景量子虚空网格、传送门圆环、跃迁粒子及潜跃喷射器视觉色调统一接入答案稀有度主题系统，随最新作答等级实时变换（灰→绿→蓝→紫→金→彩虹），并在量子泡沫回弹时切换为红色故障警示',
      },
      {
        type: 'FIX',
        th: 'ซ่อนแถบสเกลและกล่องป้าย YOU ARE HERE อย่างเหมาะสมบนหน้าจอมือถือและหน้าจอสรุปผล (GAME_OVER / EVENT_HORIZON_LOADING) เพื่อไม่ให้บังปุ่มสำคัญ ซ่อนยานสำรวจบนพื้นหลังระหว่างฉาก Scale Dive เพื่อไม่ให้ซ้อนทับกัน และรองรับการปิดแอนิเมชันอัตโนมัติตามการตั้งค่า prefers-reduced-motion',
        en: 'Refined responsive breakpoints and screen visibility so the scale bar and YOU ARE HERE callout never crowd compact mobile screens or Game Over / Event Horizon loading modals, suppressed duplicate background probe rendering during active Scale Dive transitions, and honored prefers-reduced-motion',
        zh: '优化移动端断点隐藏与界面层级控制，避免尺度条及定位标牌遮挡小屏设备、结算弹窗或事件视界加载界面；修复潜跃过场期间背景量子探测器重影叠加问题，并完整兼容系统 prefers-reduced-motion 减弱动画偏好',
      },
    ],
  },
  {
    version: 'v1.5.0',
    date: {
      th: '14 ธ.ค. 2026',
      en: '14 Dec 2026',
      zh: '2026-12-14',
    },
    title: {
      th: 'หมวดของใช้ในบ้าน (EVERYDAY OBJECTS) & ภาษาจีนครบ 599 โจทย์',
      en: 'Everyday Objects Category & Full 599-Prompt Trilingual Pack',
      zh: '日常用品 (EVERYDAY OBJECTS) 分类及全题库三语升级',
    },
    changes: [
      {
        type: 'NEW',
        th: 'เพิ่มหมวดหมู่คำถามใหม่ "ของใช้ในบ้าน (EVERYDAY OBJECTS)" จำนวน 20 ข้อ ครบทั้ง 7 สเกลเมตริก (km → m → cm → mm → µm → nm → subatomic) ครอบคลุมร้านจำหน่ายของใช้ในบ้าน สาธารณูปโภค เฟอร์นิเจอร์ เครื่องใช้ไฟฟ้าในครัว สุขภัณฑ์ เครื่องเขียน เครื่องมือช่าง ชิ้นส่วนเล็ก วัสดุ และวิทยาศาสตร์ในชีวิตประจำวัน พร้อม 248 คำตอบ, Aliases และ AI NOTE ครบทั้ง 3 ภาษา (TH / EN / ZH)',
        en: 'Added the new "EVERYDAY OBJECTS" category with 20 prompts across all 7 metric scales (km to subatomic), covering home retailers, residential utilities, bedroom furniture, kitchen appliances, bathroom fixtures, stationery, hand tools, fasteners, materials, and household physics with 248 trilingual answers, aliases, and offline AI NOTE explanations',
        zh: '新增「日常用品 (EVERYDAY OBJECTS)」分类共 20 道题目，完整覆盖从 km 至 subatomic 的 7 阶物理尺度，涵盖家居卖场、住宅管线、卧室家具、厨房电器、卫浴设施、办公文具、五金工具、材质与居家物理常识，内置 248 条三语答案、别名与离线 AI NOTE 解析',
      },
      {
        type: 'NEW',
        th: 'เพิ่มคำแปลภาษาจีนตัวย่อ (promptZh) แบบออฟไลน์ครบทั้ง 599 โจทย์ในคลังทุกหมวดหมู่ ทำให้ผู้เล่นโหมดภาษาจีนเห็นโจทย์ได้ทันทีโดยไม่ต้องรอแปลสดและไม่เปลืองโควตา AI',
        en: 'Pre-populated native Simplified Chinese prompts (promptZh) across all 599 static prompts in every category, enabling instant zero-token Chinese prompt rendering without waiting for on-demand AI translation',
        zh: '为全部 19 个分类共 599 道静态题库全面内置简体中文原生题面（promptZh），中文模式下可零延迟直接显示题目，无需等待在线翻译并节省 AI 配额',
      },
      {
        type: 'IMPROVED',
        th: 'ปรับโฉมชุดโจทย์หมวดวิทยาศาสตร์ระดับสูง (Science Hard), สารและยาสามัญ (Substances), เทคโนโลยี (Tech / IT) และคลังโจทย์ขยายให้เป็นความรู้รอบตัวสากล 100% ลดศัพท์เฉพาะทางเพื่อให้เข้าถึงง่ายขึ้นในขณะที่ยังคงสเกลคำตอบหายากไว้ครบถ้วน',
        en: 'Revamped specialist prompt packs (Science Hard, Substances, Tech / IT, and expansion packs) into 100% Universal Common Knowledge, removing dense academic jargon so everyday answers flow naturally while preserving deep rare-tier ceilings',
        zh: '全面重构高阶科学（Science Hard）、日常物质（Substances）、科技（Tech / IT）及扩展题库为 100% 通用大众常识题面，去除晦涩学术术语，让常规作答更顺畅的同时完整保留冷门高倍尺度上限',
      },
      {
        type: 'IMPROVED',
        th: 'อัปเดตตัวนับหมวดหมู่บนหน้าหลักและคลังคำถามเป็น 19 หมวดหมู่ (599 โจทย์) พร้อมปรับปรุงหน้าส่องโปรไฟล์สาธารณะ (Public Profile Inspection) ให้กรองแสดงเฉพาะถ้วยรางวัลและเหรียญตราที่ปลดล็อกแล้ว แสดงแท็บสายความสำเร็จที่มีผลงานจริง และใช้สเกลสถิติจาก Leaderboard เป็นค่าสำรองอย่างแม่นยำ',
        en: 'Updated Title Screen category counters and archive totals to 19 categories (599 prompts), and refined Public Profile Inspection to display only unlocked trophies and achievements, hide empty branch tabs, and fall back accurately to leaderboard scale snapshots',
        zh: '同步更新主界面分类计数器与总题库统计至 19 个分类（599 题），并优化公开档案查看弹窗（Public Profile Inspection），仅展示已解锁的奖杯与成就徽章、隐藏空分支标签页并精准回退显示排行榜尺度快照',
      },
      {
        type: 'FIX',
        th: 'ซิงค์หมวด everyday_objects, tech, fashion, poker และ gambling เข้ากับตัวกรองของระบบสุ่มโจทย์สด EVENT HORIZON (server.ts), ระบบตรวจบันทึกอันดับ Top 50 Leaderboard และแผนผังสเกลเมตริก (PROMPT_SCALE_MAP) ครบทั้ง 20 ข้อใหม่',
        en: 'Synchronized everyday_objects, tech, fashion, poker, and gambling across the EVENT HORIZON live generator whitelist (server.ts), Top 50 Leaderboard sanitizer, and PROMPT_SCALE_MAP for all 20 new prompts',
        zh: '同步将 everyday_objects、tech、fashion、poker 与 gambling 纳入事件视界实时出题白名单（server.ts）、Top 50 排行榜写入校验器与全部 20 道新题的公制尺度映射表',
      },
      {
        type: 'FIX',
        th: 'ตรวจสอบและแก้ไขข้อความโจทย์ทั้ง 599 ข้อให้ปลอดจากวงเล็บยกตัวอย่าง คำชี้นำ และคำที่เอนเอียงด้านชื่อเสียงหรือขนาด เพื่อมาตรฐานการให้คะแนนที่ยุติธรรม',
        en: 'Audited and cleaned all 599 prompt texts across every category pack to eliminate parenthetical examples, hints, and fame-or-size bias wording for fair scale deduction',
        zh: '全面核查并清理全部 599 道题目的中英泰三语题面，彻底移除括号示例、提示词及知名度/体量倾向性表述，保障纯正公平的尺度推理体验',
      },
    ],
  },
  {
    version: 'v1.4.0',
    date: {
      th: '13 ธ.ค. 2026',
      en: '13 Dec 2026',
      zh: '2026-12-13',
    },
    title: {
      th: 'หมวดหมู่แฟชั่น (FASHION) & ระบบนิเวศ 18 หมวดหมู่',
      en: 'Fashion Category Expansion & 18-Category Integration',
      zh: '时尚与服饰 (FASHION) 题库及 18 领域全链路集成',
    },
    changes: [
      {
        type: 'NEW',
        th: 'เพิ่มหมวดหมู่คำถามใหม่ "แฟชั่น (FASHION)" จำนวน 20 ข้อ ครบทั้ง 7 สเกลเมตริก (km → m → cm → mm → µm → nm → subatomic) ครอบคลุมเมืองหลวงแฟชั่น ศูนย์กลางสิ่งทอ แฟชั่นเฮาส์ ดีไซเนอร์ เครื่องแต่งกาย เครื่องประดับ โครงสร้างทอผ้า เส้นใยธรรมชาติ/สังเคราะห์ และมาตรฐานสิ่งทอ พร้อมคำถามและ Aliases ครบทั้ง 3 ภาษา (TH / EN / ZH)',
        en: 'Added the new "FASHION" category with 20 prompts across all 7 metric scales (km to subatomic), covering fashion capitals, textile hubs, couture houses, designers, garments, watches & jewelry, weaves, natural & synthetic fibers, and industry standards with full TH / EN / ZH prompts and aliases',
        zh: '新增「时尚与服饰 (FASHION)」专属分类共 20 道题目，完整覆盖从 km 至 subatomic 的 7 阶物理尺度，涵盖时装之都、纺织枢纽、高定时装屋、设计师、服饰鞋履、腕表珠宝、织物工艺、天然/合成纤维与行业标准，并配备完整三语题面与别名',
      },
      {
        type: 'NEW',
        th: 'เชื่อมต่อหมวดหมู่แฟชั่น (FASHION) เข้ากับระบบสร้างคำถามสด EVENT HORIZON (15 วินาที) และระบบตรวจคำตอบ AI Semantic Judge ระดับ 2 เพื่อรองรับการสุ่มโจทย์แฟชั่นตามสเกลจริง การตรวจคำตอบหายาก และการแคชคำตอบใหม่ข้ามภาษา',
        en: 'Integrated the FASHION category into the EVENT HORIZON 15s Live AI Question Generator and Level 2 AI Semantic Judge for scale-matched live fashion prompt synthesis, rare-answer evaluation, and automatic cross-language answer caching',
        zh: '将 FASHION 分类全面接入「事件视界 (EVENT HORIZON)」15 秒实时 AI 出题引擎与二级 AI 语义判定系统，支持按目标尺度实时生成时尚题目、冷门答案精准核验与跨语言稀有词条自动缓存',
      },
      {
        type: 'IMPROVED',
        th: 'อัปเดตตัวนับหมวดหมู่บนหน้าหลัก หน้าความถนัดในบัตรประจำตัวนักวิจัย (Researcher ID Card) หน้าส่องโปรไฟล์สาธารณะ (Public Profile Inspection) และกระดานอันดับโลก Top 50 ให้แสดงผลและบันทึกสถิติครบทั้ง 18 หมวดหมู่ (579 โจทย์ในคลัง)',
        en: 'Updated category counters and mastery grids across the Title Screen, Researcher ID Card, Public Profile Inspection, and Global Top 50 Leaderboard to track and display all 18 categories (579 total prompts)',
        zh: '同步更新主界面分类计数器、研究员档案卡专精条、公开档案查看弹窗与全球 Top 50 排行榜，全面支持全部 18 个分类与 579 道题库的战绩追踪与展示',
      },
      {
        type: 'IMPROVED',
        th: 'เพิ่มคำอธิบายความรู้ในช่อง AI NOTE ครบทั้ง 3 ภาษา (TH / EN / ZH) สำหรับคำตอบทั้งหมดในหมวดแฟชั่น 20 ข้อ เพื่อให้แสดงผลได้ทันทีแบบออฟไลน์โดยไม่เปลืองโควตา AI พร้อมคุมรูปแบบข้อความให้กระชับและปราศจากอีโมจิ',
        en: 'Added built-in trilingual (TH / EN / ZH) AI NOTE trivia explanations across all 20 Fashion prompts for instant zero-token offline resolution, keeping post-answer notes concise and emoji-free',
        zh: '为全部 20 道时尚题目内置三语（TH / EN / ZH）AI NOTE 知识解析，静态与缓存答案可实现零 Token 即时本地展示，并严格维持简练无表情符号的排版规范',
      },
      {
        type: 'FIX',
        th: 'ซิงค์รหัสหมวดหมู่ fashion และแผนผังสเกลทั้ง 20 ข้อเข้ากับระบบจัดอันดับ Top 50 Leaderboard, Prompt Scale Map และตัวกรอง Event Horizon เพื่อป้องกันสเกลคลาดเคลื่อนหรือรีเซ็ตหมวดหมู่เมื่อบันทึกคะแนน',
        en: 'Synchronized the fashion category key and all 20 prompt IDs across the Top 50 Leaderboard sanitizer, Metric Scale Map, and Event Horizon category validator to prevent scale fallbacks or category resets on score submission',
        zh: '同步校准 fashion 分类标识与全部 20 道题目的尺度映射表，修复排行榜写入校验、公制尺度表及事件视界分类白名单中可能出现的尺度回退或分类重置问题',
      },
      {
        type: 'FIX',
        th: 'เสริมระบบกรองวงเล็บยกตัวอย่างและคำชี้นำออกจากโจทย์ที่สร้างสดหรือแปลอัตโนมัติ พร้อมระบบกู้คืน JSON ที่ถูกตัดกลางคันในการตรวจคำตอบและสร้างโจทย์ Event Horizon ให้เสถียรยิ่งขึ้น',
        en: 'Hardened server-side stripping of parenthetical hints and examples in generated or translated prompts alongside resilient JSON recovery for truncated Event Horizon and AI Judge responses',
        zh: '加固服务端对实时生成与翻译题面中括号示例及提示词的自动过滤，并优化事件视界出题与 AI 语义判定的 JSON 截断容错恢复机制',
      },
    ],
  },
  {
    version: 'v1.2.0',
    date: {
      th: '13 ธ.ค. 2026',
      en: '13 Dec 2026',
      zh: '2026-12-13',
    },
    title: {
      th: 'ระบบส่องโปรไฟล์นักวิจัยสาธารณะ (Public Profile Inspection)',
      en: 'Public Researcher Profile Inspection',
      zh: '公开研究员档案查看系统 (Profile Inspection)',
    },
    changes: [
      {
        type: 'NEW',
        th: 'เพิ่มระบบส่องโปรไฟล์สาธารณะ (Public Researcher ID Card) ให้คลิกดูข้อมูลนักวิจัยทุกคนบนตาราง Leaderboard ทั้ง Top 3 Podium และอันดับ #4–#50 แบบ Read-Only โดยแสดง Avatar, กรอบรูป, Level/XP, ยศ Event Horizon, ป้าย [DEV] และรหัสประจำตัว #Q-XXXXXX',
        en: 'Added Public Researcher ID Card inspection directly from the Global Leaderboard (Top 3 Podium and Ranks #4–#50) in read-only mode, displaying Avatar, Frame, Level/XP, Event Horizon Rank, [DEV] badge, and Researcher ID #Q-XXXXXX',
        zh: '新增全球排行榜公开研究员档案卡（Public Researcher ID Card），支持在领奖台前三名与第 #4–#50 名列表中点击任一玩家以只读模式查看头像、边框、等级经验、事件视界段位、[DEV] 徽章与研究员编号',
      },
      {
        type: 'NEW',
        th: 'เพิ่มหน้าต่างวิเคราะห์โปรไฟล์สาธารณะครบ 3 แท็บ: สถิติ & ความถนัดทั้ง 16 หมวดหมู่, ประวัติและอันดับ EVENT HORIZON RANKED รวมถึงคลังถ้วยรางวัล 14 ใบ เหรียญตรา 20 Achievements (ซ่อนภารกิจลับที่ยังไม่ปลดล็อกเป็น ???) และคลังคำตอบระดับ Quark & Planck',
        en: 'Added 3-tab public profile breakdown covering Stats & 16-Category Mastery, Event Horizon Ranked stats & match history, and the Vault (14 Trophies, 20 Achievements with masked ??? secret tasks, and Quark & Planck Rarest Discoveries)',
        zh: '公开档案内置三大标签页：16 个领域专精与基础统计、事件视界排位战绩与历史记录，以及荣誉档案库（14 座奖杯、20 项成就与 ??? 隐藏秘密任务、夸克与普朗克稀有词条馆藏）',
      },
      {
        type: 'IMPROVED',
        th: 'อัปเกรดตู้โชว์เกียรติยศ 3 ช่อง (Honor Showcase) ให้รองรับโหมด Read-Only พร้อมแถบคำอธิบายเมื่อชี้หรือแตะดูรายละเอียดในหน้าต่างโปรไฟล์สาธารณะ และแสดงปุ่ม INSPECT บนแถวอันดับ Leaderboard อย่างชัดเจน',
        en: 'Enhanced the 3-slot Honor Showcase with interactive read-only hover/click tooltips during profile inspection and added clear INSPECT indicators across Leaderboard podium cards and ranking rows',
        zh: '升级 3 槽位荣誉展柜以支持只读模式下的悬停/点击详情浮窗，并在排行榜领奖台与排名行新增清晰的「查看档案 / INSPECT」交互引导',
      },
      {
        type: 'IMPROVED',
        th: 'ดึงข้อมูลโปรไฟล์สาธารณะจาก Firestore โดยตรงโดยไม่เรียกใช้ Gemini API พร้อมระบบแสดงข้อมูลจาก Leaderboard Snapshot อัตโนมัติสำหรับโปรไฟล์เก่าหรือกรณียังไม่มีเอกสารผู้เล่น และการเปิดดูโปรไฟล์ตัวเองได้ทันทีโดยไม่เสียโควตาอ่านซ้ำ',
        en: 'Implemented direct Firestore profile reads with zero Gemini API usage, instant zero-read viewing when inspecting your own profile, and automatic Leaderboard Snapshot fallback for legacy or missing user profiles',
        zh: '公开档案直接从 Firestore 读取且零消耗 Gemini API，查看个人自身档案时零额外读取即时展示，并为历史旧账号或缺失文档提供排行榜快照自动降级展示',
      },
      {
        type: 'FIX',
        th: 'ปรับปรุงการกดปุ่ม Esc และการซ้อนชั้นหน้าต่าง (Modal Layering) ให้ปิดหน้าต่างส่องโปรไฟล์กลับสู่ตาราง Leaderboard ได้อย่างถูกต้องโดยไม่ปิดตารางอันดับตามไปด้วย พร้อมผสานข้อมูลสถิติ Event Horizon จาก Leaderboard Snapshot อย่างแม่นยำ',
        en: 'Fixed Escape-key propagation and modal layering so closing an inspected profile returns cleanly to the Leaderboard without dismissing it, and cleanly merged Event Horizon fields when falling back to leaderboard snapshots',
        zh: '修复弹窗层级与 Esc 键事件冒泡，确保关闭查看他人档案时仅返回排行榜而不误关主榜弹窗，并修正降级快照模式下事件视界战绩字段的同步合并逻辑',
      },
    ],
  },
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
