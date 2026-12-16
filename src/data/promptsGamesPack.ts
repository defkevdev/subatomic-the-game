import { TriviaPrompt } from '../types/game';

export const GAMES_EXPANSION_PROMPTS: TriviaPrompt[] = [
  {
    id: 'gam-001',
    category: 'games',
    scaleTag: 'km',
    prompt:
      "Name the colossal ring-shaped artificial megastructure world from Bungie and 343 Industries' sci-fi shooter franchise",
    promptTh:
      'ชื่อวงแหวนโลกจำลองขนาดยักษ์ในอวกาศจากเกมไซไฟยิงมุมมองบุคคลที่หนึ่งของค่าย Bungie และ 343 Industries',
    promptZh: '说出《光环》系列科幻射击游戏中巨型环形人工天体世界的名称',
    answers: [
      {
        label: 'Halo ring',
        tier: 'rare',
        sharePct: 9,
        aliases: ['Halo', 'Installation 04', 'วงแหวนเฮโล', 'เฮโล', '光环', '光晕环带'],
        noteEn:
          'Spanning 10,000 km in diameter, each Halo ring megastructure generates artificial Earth-like gravity via orbital rotation while serving as a galactic containment weapon.',
        noteTh:
          'วงแหวนเฮโลมีเส้นผ่านศูนย์กลางถึง 10,000 กม. หมุนรอบตัวเองเพื่อสร้างแรงโน้มถ่วงเทียมและเป็นอาวุธยุทธศาสตร์ระดับกาแล็กซีในซีรีส์ Halo',
        noteZh:
          '直径达 10,000 公里的光环巨型人工天体通过自转产生类地重力，是《光环》宇宙中极具震撼力的环形世界与武器阵列。',
      },
    ],
  },
  {
    id: 'gam-002',
    category: 'games',
    scaleTag: 'km',
    prompt:
      'Name the iconic 8x8 km main battle royale map in PUBG featuring Pochinki and Sosnovka Military Base',
    promptTh:
      'ชื่อเกาะสมรภูมิรบหลักในเกม Battle Royale ชื่อดัง PUBG ที่มีฐานทัพ Sosnovka และเมือง Pochinki',
    promptZh: '说出《绝地求生》中拥有P城（Pochinki）和军事基地的经典8x8公里主地图名称',
    answers: [
      {
        label: 'Erangel',
        tier: 'rare',
        sharePct: 9,
        aliases: ['อีแรนเกล', 'เอเรนเกล', '艾伦格', '海岛图'],
        noteEn:
          'Covering an 8x8 km abandoned Soviet-era island, Erangel anchors PUBG with iconic drop zones such as Pochinki, School, and Sosnovka Military Base.',
        noteTh:
          'อีแรนเกลเป็นเกาะสมรภูมิขนาด 8x8 กม. ซึ่งเป็นแผนที่ต้นฉบับของ PUBG ที่รวมจุดลงยอดนิยมอย่าง Pochinki และฐานทัพ Sosnovka',
        noteZh:
          '占地 8x8 公里的艾伦格是《绝地求生》最具代表性的海岛战场，囊括了 P 城与军事基地等经典跳伞点。',
      },
    ],
  },
  {
    id: 'gam-003',
    category: 'games',
    scaleTag: 'km',
    prompt: 'Name the floating airborne city above the clouds in BioShock Infinite',
    promptTh:
      'ชื่อนครลอยฟ้าเหนือหมู่เมฆในเกม BioShock Infinite ที่ก่อตั้งโดย Zachary Hale Comstock',
    promptZh: '说出《生化奇兵：无限》中悬浮于云端之上的天空之城名称',
    answers: [
      {
        label: 'Columbia',
        tier: 'deep_cut',
        sharePct: 4,
        aliases: ['โคลัมเบีย', 'นครโคลัมเบีย', '哥伦比亚', '天空之城哥伦比亚'],
        noteEn:
          'Suspended roughly 4 km above the clouds by quantum levitation, Columbia serves as the airborne steampunk metropolis in BioShock Infinite.',
        noteTh:
          'นครโคลัมเบียลอยตัวอยู่กลางหมู่เมฆที่ระดับความสูงราว 4 กม. ด้วยเทคโนโลยีลอยตัวควอนตัม เป็นฉากหลังหลักของเกม BioShock Infinite',
        noteZh:
          '凭借量子悬浮技术悬停于云端约 4 公里高空的哥伦比亚，是《生化奇兵：无限》中令人难忘的空中蒸汽朋克都市。',
      },
    ],
  },
  {
    id: 'gam-004',
    category: 'games',
    scaleTag: 'm',
    prompt:
      'Name the towering headquarters skyscraper of the Shinra Electric Power Company in Midgar from Final Fantasy VII',
    promptTh:
      'ชื่อหอคอยสำนักงานใหญ่ขนาดยักษ์ของบริษัทพลังงานชินระใจกลางเมืองมิดการ์ในเกม Final Fantasy VII',
    promptZh: '说出《最终幻想7》米德加市中心神罗电力公司巨型总部大楼的名称',
    answers: [
      {
        label: 'Shinra Building',
        tier: 'deep_cut',
        sharePct: 3.5,
        aliases: ['Shinra Headquarters', 'ตึกชินระ', 'อาคารชินระ', '神罗大厦', '神罗总部'],
        noteEn:
          'Towering ~600 m above Midgar’s central Sector 0 plate, the 70-story Shinra Building houses executive suites, Mako labs, and Hojo’s research floors.',
        noteTh:
          'ตึกชินระสูงราว 600 ม. ตั้งตระหง่านใจกลางเมืองมิดการ์ใน Final Fantasy VII ครอบคลุม 70 ชั้นตั้งแต่ศูนย์วิจัยไปจนถึงห้องผู้บริหาร',
        noteZh:
          '矗立在米德加中心区域、高达约 600 米的 70 层神罗大厦是《最终幻想7》中神罗电力公司的核心总部。',
      },
    ],
  },
  {
    id: 'gam-005',
    category: 'games',
    scaleTag: 'm',
    prompt: 'Name the standard 1x1x1 meter cubic building unit that forms the world of Minecraft',
    promptTh:
      'ชื่อบล็อกลูกบาศก์มาตรฐาน 1 หน่วยในเกม Minecraft ที่มีขนาดความกว้าง ยาว และสูงเท่ากับ 1 เมตร',
    promptZh: '说出《我的世界》中构成整个世界、边长为1米的标准立方体基本单位名称',
    answers: [
      {
        label: 'Minecraft block',
        tier: 'rare',
        sharePct: 10,
        aliases: [
          'Block',
          'Dirt block',
          'บล็อก',
          'บล็อกไมน์คราฟต์',
          'บล็อกดิน',
          '方块',
          '我的世界方块',
        ],
        noteEn:
          'Measuring exactly 1 m on every edge, the standard Minecraft cubic block defines terrain, redstone circuits, and player scale across the entire voxel world.',
        noteTh:
          'บล็อกมาตรฐานใน Minecraft มีขนาด 1x1x1 เมตรทุกด้าน เป็นหน่วยพื้นฐานที่ประกอบขึ้นเป็นภูมิประเทศ สิ่งปลูกสร้าง และวงจรทั้งหมดในเกม',
        noteZh:
          '边长精确为 1 米的《我的世界》标准立方体方块构成了整个体素沙盒世界的地形、建筑与物理尺度基准。',
      },
    ],
  },
  {
    id: 'gam-006',
    category: 'games',
    scaleTag: 'm',
    prompt: 'Name the silent green four-legged mob in Minecraft that hisses and explodes near players',
    promptTh:
      'ชื่อสัตว์ประหลาดสีเขียวไร้แขนในเกม Minecraft ที่เดินย่องเงียบเข้ามาใกล้ผู้เล่นแล้วส่งเสียงฟู่ก่อนระเบิด',
    promptZh: '说出《我的世界》中会悄悄靠近玩家发出嘶嘶声并自爆的绿色四足怪物名称',
    answers: [
      {
        label: 'Creeper',
        tier: 'rare',
        sharePct: 10,
        aliases: ['ครีปเปอร์', '苦力怕', '爬行者'],
        noteEn:
          'Standing 1.7 m tall, the Creeper originated from a failed pig model in 2009 and became Minecraft’s signature silent ambush predator.',
        noteTh:
          'ครีปเปอร์มีความสูง 1.7 ม. มีต้นกำเนิดจากความผิดพลาดในการสร้างโมเดลหมูในปี 2009 ก่อนกลายเป็นมาสคอตจอมระเบิดระดับตำนานของ Minecraft',
        noteZh:
          '身高 1.7 米的苦力怕诞生于 2009 年一次失败的猪模型编程，随后凭借悄无声息的自爆袭击成为《我的世界》标志性怪物。',
      },
    ],
  },
  {
    id: 'gam-007',
    category: 'games',
    scaleTag: 'm',
    prompt: "Name Cloud Strife's iconic broadsword with two Materia slots in Final Fantasy VII",
    promptTh:
      'ชื่อดาบเล่มยักษ์ของตัวเอก คลาวด์ สไตรฟ์ ในเกม Final Fantasy VII ที่มีรูกลม 2 รูสำหรับใส่มาทีเรีย',
    promptZh: '说出《最终幻想7》主角克劳德使用的带有两个魔晶石插槽的标志性巨剑名称',
    answers: [
      {
        label: 'Buster Sword',
        tier: 'rare',
        sharePct: 9,
        aliases: ['บัสเตอร์ซอร์ด', 'ดาบบัสเตอร์', '破坏剑', '毁灭剑'],
        noteEn:
          'Measuring ~1.8 m from pommel to tip, the twin-slotted Buster Sword passed from Angeal Hewley to Zack Fair and finally to Cloud Strife.',
        noteTh:
          'บัสเตอร์ซอร์ดยาวราว 1.8 ม. พร้อมช่องใส่มาทีเรีย 2 ช่อง เป็นดาบสืบทอดเจตนารมณ์จากแองจีลสู่แซ็คและคลาวด์ใน Final Fantasy VII',
        noteZh:
          '全长约 1.8 米、带双魔晶石插槽的破坏剑经由安吉尔与扎克斯传承至克劳德手中，是《最终幻想7》最具象征意义的武器。',
      },
    ],
  },
  {
    id: 'gam-008',
    category: 'games',
    scaleTag: 'm',
    prompt:
      'Name the iconic three-person UNSC reconnaissance vehicle with a rear turret in the Halo series',
    promptTh:
      'ชื่อรถกระบะติดอาวุธเคลื่อนที่เร็ว 3 ที่นั่งที่เป็นยานพาหนะคู่ใจของ Master Chief ในเกม Halo',
    promptZh: '说出《光环》系列中UNSC部队标志性的三座带后置机枪全地形侦察战车名称',
    answers: [
      {
        label: 'Warthog',
        tier: 'deep_cut',
        sharePct: 4,
        aliases: ['M12 Warthog', 'วอร์ธ็อก', 'รถวอร์ธ็อก', '疣猪号', '疣猪战车'],
        noteEn:
          'At ~6 m long, the hydrogen-powered M12 Warthog carries a driver, passenger, and rear-mounted chaingun across Halo’s battlefields.',
        noteTh:
          'รถหุ้มเกราะ M12 วอร์ธ็อกยาวราว 6 ม. รองรับพลขับ พลปืนท้ายกระบะ และผู้โดยสาร เป็นยานพาหนะคู่บุญในซีรีส์ Halo',
        noteZh:
          '全长约 6 米的 M12 疣猪号全地形侦察战车搭载氢燃料引擎与后置转管机枪，可容纳三人协同作战。',
      },
    ],
  },
  {
    id: 'gam-009',
    category: 'games',
    scaleTag: 'cm',
    prompt:
      'Name the humble corrugated stealth item Solid Snake hides inside to sneak past guards in Metal Gear Solid',
    promptTh:
      'ชื่อกล่องกระดาษลูกฟูกที่ Solid Snake ใช้สวมคลุมตัวเพื่อแอบพรางตัวหลบสายตาทหารยามในเกม Metal Gear Solid',
    promptZh: '说出《合金装备》中固蛇用来套在身上躲避守卫视线的经典潜行道具名称',
    answers: [
      {
        label: 'Cardboard box',
        tier: 'rare',
        sharePct: 8,
        aliases: ["Snake's box", 'กล่องกระดาษ', 'กล่องลัง', 'กล่องของสเนค', '纸箱', '硬纸箱'],
        noteEn:
          'Standing ~90 cm tall when crouched beneath, the humble corrugated cardboard box is Solid Snake’s most beloved tactical stealth tool.',
        noteTh:
          'กล่องกระดาษขนาดราว 90 ซม. กลายเป็นอุปกรณ์ลอบเร้นระดับตำนานที่ Solid Snake ใช้ซ่อนตัวหลบสายตาทหารยามใน Metal Gear Solid',
        noteZh:
          '高度约 90 厘米的普通瓦楞纸箱是固蛇在《合金装备》系列中最具反差感也最可靠的经典潜行掩体。',
      },
    ],
  },
  {
    id: 'gam-010',
    category: 'games',
    scaleTag: 'cm',
    prompt:
      "Name the handheld device used to create linked orange and blue spatial portals in Valve's Portal",
    promptTh:
      'ชื่ออุปกรณ์ยิงประตูมิติสีส้มและสีฟ้าของตัวเอก Chell ในเกมไขปริศนามุมมองบุคคลที่หนึ่งของค่าย Valve',
    promptZh: '说出V社解谜游戏《传送门》中用于发射橙蓝两色空间传送门的手持装置名称',
    answers: [
      {
        label: 'Portal Gun',
        tier: 'rare',
        sharePct: 9,
        aliases: [
          'Aperture Science Handheld Portal Device',
          'ปืนพอร์ทัล',
          'พอร์ทัลกัน',
          '传送门枪',
        ],
        noteEn:
          'Measuring ~75 cm long, the Aperture Science Handheld Portal Device links two quantum-tunneled orange and blue apertures across solid surfaces.',
        noteTh:
          'พอร์ทัลกันยาวราว 75 ซม. ยิงประตูมิติสีส้มและสีฟ้าที่เชื่อมโยงกันโดยรักษาโมเมนตัมของวัตถุที่พุ่งผ่านได้อย่างสมจริง',
        noteZh:
          '长约 75 厘米的传送门枪由光圈科技研发，可在墙面射出相互连通的橙蓝两色空间虫洞并完美保留物体动量。',
      },
    ],
  },
  {
    id: 'gam-011',
    category: 'games',
    scaleTag: 'cm',
    prompt: "Name Nintendo's iconic 1989 monochrome handheld game console bundled with Tetris",
    promptTh: 'ชื่อเครื่องเล่นเกมคอนโซลพกพาหน้าจอขาวดำของนินเทนโดที่วางจำหน่ายในปี 1989 พร้อมเกม Tetris',
    promptZh: '说出任天堂1989年发售、捆绑《俄罗斯方块》的经典黑白屏幕掌上游戏机名称',
    answers: [
      {
        label: 'Game Boy',
        tier: 'rare',
        sharePct: 10,
        aliases: ['Nintendo Game Boy', 'เกมบอย', 'GB掌机'],
        noteEn:
          'Standing 14.8 cm tall, Gunpei Yokoi’s 1989 Game Boy paired an olive-green dot-matrix LCD with Tetris to sell over 118 million units.',
        noteTh:
          'เครื่องเกมบอยรุ่นแรกปี 1989 สูง 14.8 ซม. ใช้จอ LCD สีเขียวอมเทาที่ประหยัดพลังงานและสร้างปรากฏการณ์ไปทั่วโลกพร้อมเกม Tetris',
        noteZh:
          '机身高度为 14.8 厘米的任天堂初代 Game Boy 于 1989 年随《俄罗斯方块》一同发售，以持久续航风靡全球。',
      },
    ],
  },
  {
    id: 'gam-012',
    category: 'games',
    scaleTag: 'cm',
    prompt: 'Name the wrist-mounted wearable computer worn by Vault Dwellers in the Fallout series',
    promptTh:
      'ชื่อคอมพิวเตอร์สวมข้อมือสีเขียวเรืองแสงที่ตัวเอกในเกมซีรีส์ Fallout ใช้เปิดแผนที่ ตรวจค่ากัมมันตรังสี และจัดการไอเทม',
    promptZh: '说出《辐射》系列中避难所居民佩戴在手腕上的绿屏多功能个人电脑名称',
    answers: [
      {
        label: 'Pip-Boy',
        tier: 'rare',
        sharePct: 8,
        aliases: ['Pip-Boy 3000', 'พิป-บอย', '哔哔小子'],
        noteEn:
          'Strapped ~18 cm across the forearm, the RobCo Industries Pip-Boy serves as Vault Dwellers’ retro-futuristic map, Geiger counter, and inventory hub.',
        noteTh:
          'พิป-บอยยาวราว 18 ซม. สวมรัดท่อนแขนเพื่อแสดงแผนที่ ตรวจค่ารังสี และจัดการอุปกรณ์ทั้งหมดของชาว Vault ในจักรวาล Fallout',
        noteZh:
          '长约 18 厘米、固定在前臂上的哔哔小子集成了地图导航、辐射监测、状态栏与广播功能，是《辐射》系列的灵魂界面。',
      },
    ],
  },
  {
    id: 'gam-013',
    category: 'games',
    scaleTag: 'cm',
    prompt:
      'Name the championship trophy awarded to the winners of the League of Legends World Championship',
    promptTh:
      'ชื่อถ้วยรางวัลแชมป์โลกของการแข่งขันอีสปอร์ตเกม League of Legends ที่ออกแบบร่วมกับ Tiffany & Co.',
    promptZh: '说出《英雄联盟》全球总决赛冠军战队捧起的奖杯名称',
    answers: [
      {
        label: "Summoner's Cup",
        tier: 'deep_cut',
        sharePct: 3.5,
        aliases: ['ซัมมอนเนอร์ส คัพ', 'ถ้วยซัมมอนเนอร์', '召唤师杯'],
        noteEn:
          "Standing ~70 cm tall and forged in sterling silver with Tiffany & Co., the Summoner's Cup honors the League of Legends World Champions.",
        noteTh:
          'ถ้วยซัมมอนเนอร์ส คัพสูงราว 70 ซม. ทำจากเงินแท้ร่วมออกแบบโดย Tiffany & Co. เพื่อมอบให้แชมป์โลก League of Legends',
        noteZh:
          '高约 70 厘米的召唤师杯由蒂芙尼参与打造，纯银锻造的厚重奖杯象征着《英雄联盟》全球总决赛最高荣耀。',
      },
    ],
  },
  {
    id: 'gam-014',
    category: 'games',
    scaleTag: 'cm',
    prompt:
      "Name the championship shield trophy awarded to the winners of Dota 2's The International",
    promptTh:
      'ชื่อโล่รางวัลทรงกลมสีเงินและสัมฤทธิ์ที่เป็นรางวัลสูงสุดของการแข่งขันอีสปอร์ตเกม Dota 2 รายการ The International',
    promptZh: '说出《Dota 2》国际邀请赛（TI）冠军获得的盾牌形最高荣誉奖杯名称',
    answers: [
      {
        label: 'Aegis of Champions',
        tier: 'deep_cut',
        sharePct: 3.5,
        aliases: ['Aegis', 'เอจิส ออฟ แชมเปียนส์', 'โล่เอจิส', 'เอจิส', '冠军之神盾', '不朽盾'],
        noteEn:
          'Measuring ~55 cm across, the bronze-and-silver Aegis of Champions is engraved on the back with every winning Dota 2 TI roster.',
        noteTh:
          'โล่เอจิส ออฟ แชมเปียนส์กว้างราว 55 ซม. ทำจากสัมฤทธิ์และเงิน พร้อมสลักรายชื่อผู้เล่นแชมป์ The International ไว้ด้านหลัง',
        noteZh:
          '直径约 55 厘米的银铜质冠军之神盾背面铭刻着历届《Dota 2》国际邀请赛冠军战队的全部选手姓名。',
      },
    ],
  },
  {
    id: 'gam-015',
    category: 'games',
    scaleTag: 'cm',
    prompt: 'Name the red-and-white spherical device used by Trainers to catch and store Pokémon',
    promptTh: 'ชื่อลูกบอลทรงกลมสีแดงสลับขาวที่ใช้จับและเก็บมอนสเตอร์พกพาในเกมซีรีส์ Pokémon',
    promptZh: '说出《宝可梦》系列中训练家用来捕捉和存放宝可梦的红白双色球形道具名称',
    answers: [
      {
        label: 'Poké Ball',
        tier: 'rare',
        sharePct: 10,
        aliases: ['Poke Ball', 'Pokeball', 'โปเกบอล', 'มอนสเตอร์บอล', '精灵球', '宝贝球'],
        noteEn:
          'Expanding to ~7.5 cm in diameter when active, the red-and-white Poké Ball shrinks down to pocket size for Pokémon Trainers.',
        noteTh:
          'โปเกบอลมีขนาดปกติราว 7.5 ซม. และสามารถย่อขนาดลงเพื่อพกพาได้สะดวก เป็นสัญลักษณ์สำคัญที่สุดของจักรวาล Pokémon',
        noteZh:
          '展开直径约 7.5 厘米的红白精灵球可收放自如，是每位宝可梦训练家捕捉并携带伙伴的核心装置。',
      },
    ],
  },
  {
    id: 'gam-016',
    category: 'games',
    scaleTag: 'cm',
    prompt:
      'Name the specialized Japanese drum controller used to play Bandai Namco’s rhythm game Taiko no Tatsujin',
    promptTh:
      'ชื่อกลองสองหน้าสีแดงแบบญี่ปุ่นที่เป็นตัวควบคุมเฉพาะของเกมตีกลองจังหวะดนตรี Taiko no Tatsujin',
    promptZh: '说出万代南梦宫音乐节奏游戏《太鼓达人》专用的日式双面鼓控制器名称',
    answers: [
      {
        label: 'Taiko drum controller',
        tier: 'krillion',
        sharePct: 1.5,
        aliases: [
          'Taiko drum',
          'Tatacon',
          'กลองไทโกะ',
          'คอนโทรลเลอร์ไทโกะ',
          'ไทโกะ',
          '太鼓控制器',
          '太鼓',
        ],
        noteEn:
          'With a ~24 cm drumhead, the Tatacon controller registers separate center Don hits and rim Ka strikes for Taiko no Tatsujin.',
        noteTh:
          'กลองไทโกะ (Tatacon) มีหน้ากลองกว้างราว 24 ซม. แยกเซนเซอร์ตรวจจับการตีหน้ากลอง (Don) และขอบกลอง (Ka) ได้แม่นยำ',
        noteZh:
          '鼓面直径约 24 厘米的《太鼓达人》专用太鼓控制器（Tatacon）能精准区分鼓面中央的“咚”与鼓边的“咔”敲击。',
      },
    ],
  },
  {
    id: 'gam-017',
    category: 'games',
    scaleTag: 'cm',
    prompt:
      'Name the removable flash storage cartridge used to save game progress on PlayStation 1 and PlayStation 2',
    promptTh: 'ชื่อการ์ดหน่วยความจำขนาดเล็กของ Sony ที่ใช้บันทึกเซฟเกมในเครื่อง PlayStation 1 และ PlayStation 2',
    promptZh: '说出初代PlayStation和PS2游戏机用来保存游戏进度的可插拔存储卡名称',
    answers: [
      {
        label: 'PlayStation Memory Card',
        tier: 'rare',
        sharePct: 9,
        aliases: [
          'Memory Card',
          'เมมโมรีการ์ด',
          'เมมโมรี่การ์ด PS2',
          'การ์ดเซฟ',
          '记忆卡',
          'PS2记忆卡',
        ],
        noteEn:
          'Measuring ~5.6 cm wide, Sony’s 8 MB PS2 Memory Card held iconic 3D save icons inside the console’s front browser menu.',
        noteTh:
          'เมมโมรีการ์ดของ Sony กว้างราว 5.6 ซม. บรรจุความจุ 8 MB ในยุค PS2 พร้อมไอคอนเซฟเกมแบบ 3 มิติสุดคลาสสิก',
        noteZh:
          '宽约 5.6 厘米的索尼 PlayStation 记忆卡是早期主机玩家的必备配件，PS2 经典的 8MB 记忆卡还带有立体存档图标。',
      },
    ],
  },
  {
    id: 'gam-018',
    category: 'games',
    scaleTag: 'mm',
    prompt:
      "Name the small flash game cartridge for Nintendo Switch famously coated with denatonium benzoate so children won't swallow it",
    promptTh:
      'ชื่อตลับเกมขนาดเล็กของเครื่อง Nintendo Switch ที่ขึ้นชื่อว่าเคลือบสารรสขมจัดเพื่อป้องกันเด็กกลืน',
    promptZh:
      '说出任天堂Switch游戏机专用、为防止儿童误吞而涂有极苦物质的小型游戏卡带名称',
    answers: [
      {
        label: 'Nintendo Switch game card',
        tier: 'rare',
        sharePct: 8,
        aliases: [
          'Switch cartridge',
          'ตลับเกมสวิตช์',
          'ตลับ Nintendo Switch',
          'การ์ดเกม Switch',
          'Switch卡带',
          '任天堂Switch游戏卡',
        ],
        noteEn:
          'Measuring 31 mm tall, each Nintendo Switch game card is coated in denatonium benzoate, the bitterest known chemical compound, to deter accidental ingestion.',
        noteTh:
          'ตลับเกม Nintendo Switch ยาว 31 มม. เคลือบสารเดนาโทเนียมเบนโซเอตซึ่งเป็นสารที่ขมที่สุดในโลกเพื่อป้องกันเด็กเล็กเผลอกลืน',
        noteZh:
          '长度仅为 31 毫米的任天堂 Switch 游戏卡带表面涂有已知最苦的化合物苯甲地那铵，专门防止儿童误食吞咽。',
      },
    ],
  },
  {
    id: 'gam-019',
    category: 'games',
    scaleTag: 'mm',
    prompt:
      'Name the individual mechanical spring-loaded switch mounted beneath each keycap on a gaming keyboard',
    promptTh:
      'ชื่อสวิตช์ปุ่มกดคีย์บอร์ดเชิงกลที่อยู่ใต้ปุ่มกดแต่ละปุ่มของคีย์บอร์ดเกมมิ่ง Mechanical',
    promptZh: '说出机械游戏键盘每个键帽下方独立的弹簧触发开关组件名称',
    answers: [
      {
        label: 'Mechanical key switch',
        tier: 'rare',
        sharePct: 8,
        aliases: [
          'Key switch',
          'Cherry MX switch',
          'เมคานิคอลสวิตช์',
          'สวิตช์คีย์บอร์ด',
          'สวิตช์',
          '机械轴',
          '键盘轴体',
        ],
        noteEn:
          'Built on a ~15 mm housing footprint, mechanical key switches use precision metal leaf contacts and coil springs tuned for linear, tactile, or clicky actuation.',
        noteTh:
          'เมคานิคอลสวิตช์มีขนาดฐานราว 15 มม. ใช้กลไกสปริงและหน้าสัมผัสโลหะแยกอิสระใต้ปุ่มกดเพื่อให้ระยะกดแม่นยำและตอบสนองฉับไว',
        noteZh:
          '底座约 15 毫米见方的机械键盘轴体内部装有独立弹簧与金属触点，可根据需求调校出线性、段落或清脆有声的触发手感。',
      },
    ],
  },
  {
    id: 'gam-020',
    category: 'games',
    scaleTag: 'mm',
    prompt:
      'Name the low-friction PTFE pads attached to the bottom of a gaming mouse for smooth gliding',
    promptTh:
      'ชื่อแผ่นรองเลื่อนใต้ท้องเมาส์เกมมิ่งที่ทำจากสารเทฟลอน (PTFE) เพื่อช่วยให้เมาส์ลื่นไหลบนแผ่นรองเมาส์',
    promptZh: '说出贴在游戏鼠标底部以提供顺滑移动体验的特氟龙（PTFE）脚贴名称',
    answers: [
      {
        label: 'Mouse skates',
        tier: 'krillion',
        sharePct: 1.5,
        aliases: [
          'Mouse feet',
          'PTFE mouse feet',
          'เมาส์ฟีต',
          'ฟีตเมาส์',
          'สเก็ตเมาส์',
          '鼠标脚贴',
          '特氟龙脚贴',
        ],
        noteEn:
          'Cut to ~12 mm pads from virgin PTFE or tempered glass, mouse skates minimize static and dynamic friction for fast esports micro-adjustments.',
        noteTh:
          'เมาส์ฟีตขนาดราว 12 มม. ผลิตจากสารเทฟลอนบริสุทธิ์ (PTFE) เพื่อลดแรงเสียดทานกับแผ่นรองเมาส์ ช่วยให้สะบัดเล็งเป้าในเกม FPS ได้ลื่นไหล',
        noteZh:
          '尺寸约 12 毫米的纯特氟龙（PTFE）鼠标脚贴能大幅降低与鼠标垫之间的动静摩擦力，助力电竞选手实现微距精准拉枪。',
      },
    ],
  },
  {
    id: 'gam-021',
    category: 'games',
    scaleTag: 'mm',
    prompt:
      'Name the metal token inserted into coin-operated arcade cabinets to add credits and play',
    promptTh:
      'ชื่อเหรียญโลหะกลมที่ใช้หยอดตู้เกมอาร์เคดในยุค 1980–1990 เพื่อเริ่มเล่นเกมต่อสู้หรือเกมยานยิง',
    promptZh: '说出20世纪八九十年代投币式街机游戏厅用来投币续命的金属代币名称',
    answers: [
      {
        label: 'Arcade token',
        tier: 'rare',
        sharePct: 9,
        aliases: [
          'Game token',
          'เหรียญหยอดตู้เกม',
          'โทเคนอาร์เคด',
          'เหรียญเกมตู้',
          '游戏币',
          '街机代币',
        ],
        noteEn:
          'Stamped around ~25 mm across, brass or steel arcade tokens calibrated coin mechs to grant credits on classic cabinets worldwide.',
        noteTh:
          'เหรียญหยอดตู้เกมขนาดมาตรฐานราว 25 มม. เป็นสื่อกลางแห่งความทรงจำของยุคทองเกมอาร์เคดทั้งเกมต่อสู้และเกมยิง',
        noteZh:
          '直径约 25 毫米的街机金属代币是上世纪八九十年代街机厅用来投币开局与续关的经典象征。',
      },
    ],
  },
  {
    id: 'gam-022',
    category: 'games',
    scaleTag: 'mm',
    prompt: 'Name the four standard keyboard keys used for directional movement in PC gaming',
    promptTh:
      'ชื่อปุ่มอักษร 4 ปุ่มมาตรฐานบนคีย์บอร์ดคอมพิวเตอร์ที่ใช้บังคับทิศทางตัวละครเดินหน้า ถอยหลัง ซ้าย และขวา',
    promptZh: '说出电脑PC游戏中用于控制角色前后左右移动的四个标准键盘按键组合名称',
    answers: [
      {
        label: 'WASD',
        tier: 'rare',
        sharePct: 10,
        aliases: ['WASD keys', 'ปุ่ม WASD', 'WASD键'],
        noteEn:
          'Spaced on standard ~19 mm key pitch grids, the WASD cluster was popularized in 1997 Quake tournaments by Dennis "Thresh" Fong.',
        noteTh:
          'ปุ่ม WASD บนระยะห่างมาตรฐานปุ่มละ 19 มม. กลายเป็นผังปุ่มบังคับหลักของเกม PC ตั้งแต่ยุคแข่ง Quake ในปี 1997',
        noteZh:
          '按 19 毫米标准键距排列的 WASD 键位自 1997 年《雷神之锤》赛事普及以来，一直统治着 PC 游戏的方向操控。',
      },
    ],
  },
  {
    id: 'gam-023',
    category: 'games',
    scaleTag: 'mm',
    prompt:
      "Name the 20-sided icosahedral die used to determine skill checks and attacks in Dungeons & Dragons and Baldur's Gate 3",
    promptTh:
      "ชื่อลูกเต๋า 20 หน้าทรงยี่สิบหน้าปกติที่ใช้ทอยตัดสินความสำเร็จของแอ็กชันในเกมสวมบทบาทอย่าง Dungeons & Dragons และ Baldur's Gate 3",
    promptZh:
      '说出《龙与地下城》和《博德之门3》中用来判定检定与攻击成败的二十面骰子名称',
    answers: [
      {
        label: 'D20',
        tier: 'rare',
        sharePct: 9,
        aliases: [
          'Twenty-sided die',
          'Icosahedral die',
          'ลูกเต๋า D20',
          'ลูกเต๋า 20 หน้า',
          '二十面骰',
          'D20骰子',
        ],
        noteEn:
          'Measuring ~20 mm across, the regular icosahedral D20 anchors tabletop RPGs and Baldur’s Gate 3 from Critical Fail 1 to Critical Success 20.',
        noteTh:
          'ลูกเต๋า D20 ขนาดราว 20 มม. มีรูปทรงยี่สิบหน้าปกติ ใช้สุ่มผลลัพธ์สำคัญตั้งแต่ Critical Fail (1) จนถึง Critical Success (20)',
        noteZh:
          '直径约 20 毫米的正二十面骰（D20）决定了桌面 RPG 与《博德之门3》中从大失败（1）到大成功（20）的关键命运判定。',
      },
    ],
  },
  {
    id: 'gam-024',
    category: 'games',
    scaleTag: 'µm',
    prompt:
      'Name the smallest addressable single point of color on a digital display screen, defining Pixel Art games',
    promptTh:
      'ชื่อหน่วยจุดภาพเดี่ยวที่เล็กที่สุดบนหน้าจอแสดงผล ซึ่งเป็นเอกลักษณ์ของงานศิลปะเกมแนว Pixel Art',
    promptZh: '说出数字显示屏上最小的可控单色显示点，也是像素艺术游戏的核心基本单位',
    answers: [
      {
        label: 'Pixel',
        tier: 'rare',
        sharePct: 9,
        aliases: ['พิกเซล', 'เม็ดพิกเซล', '像素', '像素点'],
        noteEn:
          'Typically ~280 µm wide on a standard desktop monitor, each pixel blends red, green, and blue subpixels to form every sprite in Pixel Art games.',
        noteTh:
          'เม็ดพิกเซลบนหน้าจอมอนิเตอร์มาตรฐานมีขนาดราว 280 ไมโครเมตร ผสมแสงสีแดง เขียว และน้ำเงินเป็นจุดภาพพื้นฐานของเกม Pixel Art',
        noteZh:
          '在标准桌面显示器上宽约 280 微米的单个像素点通过红绿蓝子像素混色，构成了像素艺术游戏中每一帧精细画面。',
      },
    ],
  },
  {
    id: 'gam-025',
    category: 'games',
    scaleTag: 'nm',
    prompt:
      'Name the engineered mutagenic virus created by the Umbrella Corporation in Resident Evil that causes zombie outbreaks',
    promptTh:
      'ชื่อไวรัสสังเคราะห์ขนาดจิ๋วที่สร้างโดยบริษัท Umbrella Corporation ในเกม Resident Evil ซึ่งเปลี่ยนมนุษย์ให้กลายเป็นซอมบี้',
    promptZh: '说出《生化危机》中保护伞公司研发、能将人类变异为丧尸的合成病毒名称',
    answers: [
      {
        label: 'T-Virus',
        tier: 'deep_cut',
        sharePct: 4,
        aliases: ['Tyrant virus', 'ที-ไวรัส', 'ไวรัสที', 'T病毒', '暴君病毒'],
        noteEn:
          'Spanning ~120 nm in viral particle diameter, Umbrella Corporation’s engineered Tyrant (T-Virus) triggers cellular necrosis and rapid mutation.',
        noteTh:
          'ที-ไวรัส (Tyrant Virus) มีขนาดอนุภาคไวรัสราว 120 นาโนเมตร เป็นอาวุธชีวภาพของบริษัท Umbrella ที่ทำให้เกิดการกลายพันธุ์เป็นซอมบี้ใน Resident Evil',
        noteZh:
          '病毒颗粒直径约 120 纳米的 T 病毒（暴君病毒）由保护伞公司人工改造，是《生化危机》系列引发丧尸危机的核心病原体。',
      },
    ],
  },
];
