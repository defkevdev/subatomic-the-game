import { TriviaPrompt } from '../types/game';

export const ANIME_EXPANSION_PROMPTS: TriviaPrompt[] = [
  {
    id: 'ani-001',
    category: 'anime',
    scaleTag: 'km',
    prompt: 'Name the outermost concentric wall protecting humanity from Titans in Attack on Titan',
    promptTh:
      'ชื่อกำแพงวงกลมชั้นนอกสุดในเรื่อง Attack on Titan ที่สร้างขึ้นเพื่อปกป้องมนุษยชาติจากการรุกรานของเหล่าไททัน',
    promptZh: '说出《进击的巨人》中保护人类免受巨人侵袭的最外层同心圆巨墙名称',
    answers: [
      {
        label: 'Wall Maria',
        tier: 'rare',
        sharePct: 9,
        aliases: ['กำแพงมาเรีย', 'วอลล์ มาเรีย', '玛利亚之墙'],
        noteEn:
          'Spanning roughly 480 km in radius around humanity’s territory, Wall Maria stands 50 m tall as the outermost defense in Attack on Titan.',
        noteTh:
          'กำแพงมาเรียมีรัศมีวงกลมราว 480 กม. และสูง 50 เมตร เป็นปราการชั้นนอกสุดที่ปกป้องมนุษยชาติในเรื่อง Attack on Titan',
        noteZh:
          '半径约 480 公里、高 50 米的玛利亚之墙是《进击的巨人》中守护人类领地的最外层同心圆巨墙。',
      },
    ],
  },
  {
    id: 'ani-002',
    category: 'anime',
    scaleTag: 'km',
    prompt:
      "Name the legendary floating sky island featured in Studio Ghibli's 1986 animated film directed by Hayao Miyazaki",
    promptTh:
      'ชื่อปราสาทลอยฟ้าในตำนานที่เป็นจุดหมายปลายทางของเรื่องในภาพยนตร์แอนิเมชันเรื่องแรกของสตูดิโอจิบลิปี 1986',
    promptZh: '说出宫崎骏执导的1986年吉卜力首部动画电影中传说中的天空悬浮岛屿名称',
    answers: [
      {
        label: 'Laputa',
        tier: 'rare',
        sharePct: 8,
        aliases: [
          'Castle in the Sky',
          'ลาพิวต้า',
          'ปราสาทลอยฟ้าลาพิวต้า',
          '拉普达',
          '天空之城',
        ],
        noteEn:
          'Spanning ~2.5 km across above the clouds, the ancient sky island Laputa is kept aloft by a massive Volucite crystal core.',
        noteTh:
          'ลาพิวต้ามีเส้นผ่านศูนย์กลางราว 2.5 กม. ลอยอยู่เหนือหมู่เมฆด้วยพลังของผลึกศิลาลอยฟ้าขนาดมหึมาในเรื่อง Castle in the Sky',
        noteZh:
          '直径约 2.5 公里的拉普达借助巨大飞行石核心悬浮于云海之上，是吉卜力 1986 年开山之作中的传说天空之城。',
      },
    ],
  },
  {
    id: 'ani-003',
    category: 'anime',
    scaleTag: 'm',
    prompt:
      'Name the iconic purple-and-green biomechanical mecha piloted by Shinji Ikari in Neon Genesis Evangelion',
    promptTh:
      'ชื่อหุ่นยนต์ชีวกลไกยักษ์รหัส 01 สีม่วง-เขียวที่ขับโดย อิคาริ ชินจิ ในเรื่อง Neon Genesis Evangelion',
    promptZh: '说出《新世纪福音战士》中碇真嗣驾驶的标志性紫绿色泛用人形决战兵器名称',
    answers: [
      {
        label: 'Evangelion Unit-01',
        tier: 'rare',
        sharePct: 9,
        aliases: [
          'Eva Unit-01',
          'Eva-01',
          'อีวานเกเลียน หมายเลข 01',
          'อีวา 01',
          '初号机',
          'EVA初号机',
        ],
        noteEn:
          'Towering ~80 m tall, Evangelion Unit-01 is a biomechanical combatant piloted by Shinji Ikari from NERV’s GeoFront.',
        noteTh:
          'อีวานเกเลียน หมายเลข 01 สูงราว 80 ม. เป็นหุ่นชีวกลไกที่ อิคาริ ชินจิ ขับเพื่อต่อสู้กับเหล่าเทวทูตใน Neon Genesis Evangelion',
        noteZh:
          '高约 80 米的 EVA 初号机是《新世纪福音战士》中由碇真嗣驾驶、抵御使徒袭来的标志性紫绿色泛用人形决战兵器。',
      },
    ],
  },
  {
    id: 'ani-004',
    category: 'anime',
    scaleTag: 'm',
    prompt:
      'Name the second ship of the Straw Hat Pirates built by Franky from Adam Wood in One Piece',
    promptTh:
      'ชื่อเรือโจรสลัดลำที่สองของกลุ่มหมวกฟางในเรื่อง One Piece ที่สร้างจากไม้อดัมโดย แฟรงกี้',
    promptZh: '说出《海贼王》中弗兰奇用宝树亚当为草帽一伙建造的第二艘海贼船名称',
    answers: [
      {
        label: 'Thousand Sunny',
        tier: 'rare',
        sharePct: 9,
        aliases: ['เธาซันด์ ซันนี่', 'ซันนี่', 'เรือซันนี่', '万里阳光号', '桑尼号'],
        noteEn:
          'Measuring ~56 m tall from keel to mainmast, the Thousand Sunny was crafted from Treasure Tree Adam and equipped with Coup de Burst.',
        noteTh:
          'เรือเธาซันด์ ซันนี่สูงราว 56 ม. สร้างจากไม้อดัมอันแข็งแกร่งโดยแฟรงกี้ พร้อมระบบพุ่งทะยาน Coup de Burst ของกลุ่มหมวกฟาง',
        noteZh:
          '高约 56 米的万里阳光号由弗兰奇选用宝树亚当打造，搭载风来炮与士兵船坞系统，载着草帽一伙航向新世界。',
      },
    ],
  },
  {
    id: 'ani-005',
    category: 'anime',
    scaleTag: 'm',
    prompt:
      "Name the walking magical fortress powered by the fire demon Calcifer in Hayao Miyazaki's 2004 film",
    promptTh:
      'ชื่อปราสาทเคลื่อนที่ที่ใช้เวทมนตร์และพลังของปีศาจไฟ แคลซิเฟอร์ ในภาพยนตร์แอนิเมชันของสตูดิโอจิบลิ',
    promptZh: '说出宫崎骏2004年动画电影中由火恶魔卡西法驱动的行走魔法城堡名称',
    answers: [
      {
        label: "Howl's Moving Castle",
        tier: 'rare',
        sharePct: 9,
        aliases: [
          "Howl's Castle",
          'ปราสาทเวทมนตร์ของฮาวล์',
          'ปราสาทของฮาวล์',
          '哈尔的移动城堡',
        ],
        noteEn:
          'Lumbering across hillsides at ~45 m tall, Howl’s Moving Castle fuses steampunk scrap with Calcifer’s fire magic and a four-way portal door.',
        noteTh:
          'ปราสาทเคลื่อนที่ของฮาวล์สูงราว 45 ม. เดินทางข้ามหุบเขาด้วยพลังของปีศาจไฟแคลซิเฟอร์ พร้อมประตูเชื่อมมิติสู่หลายเมือง',
        noteZh:
          '高约 45 米的哈尔的移动城堡在火恶魔卡西法的驱动下迈着铁足穿梭原野，内部还藏着通往四个地点的魔法转门。',
      },
    ],
  },
  {
    id: 'ani-006',
    category: 'anime',
    scaleTag: 'm',
    prompt:
      'Name the iconic white, blue, and red prototype mobile suit piloted by Amuro Ray in the 1979 mecha anime',
    promptTh:
      'ชื่อโมบิลสูทต้นแบบตัวแรกสีขาว-น้ำเงิน-แดงที่ขับโดย อามุโร่ เรย์ ในอนิเมะสงครามอวกาศปี 1979',
    promptZh: '说出1979年经典机甲动画中阿姆罗·雷驾驶的白色原型机动战士型号名称',
    answers: [
      {
        label: 'RX-78-2 Gundam',
        tier: 'rare',
        sharePct: 9,
        aliases: ['Gundam', 'กันดั้ม', 'RX-78-2', 'RX-78-2 กันดั้ม', '元祖高达', '高达'],
        noteEn:
          'Standing 18 m tall, the RX-78-2 Gundam inaugurated the Real Robot genre with lunar titanium armor and beam weaponry.',
        noteTh:
          'RX-78-2 กันดั้มสูง 18 ม. เป็นโมบิลสูทต้นแบบในตำนานปี 1979 ที่บุกเบิกแนวหุ่นยนต์สมจริงและเป็นจุดเริ่มต้นของแฟรนไชส์ Gundam',
        noteZh:
          '全高 18 米的 RX-78-2 元祖高达于 1979 年登场，凭借月神钛合金装甲与光束武器开启了日本真实系机器人动画时代。',
      },
    ],
  },
  {
    id: 'ani-007',
    category: 'anime',
    scaleTag: 'm',
    prompt:
      "Name the giant furry forest spirit who waits at a rainy bus stop with an umbrella in Studio Ghibli's 1988 classic",
    promptTh:
      'ชื่อเทพผู้พิทักษ์ป่าตัวอ้วนกลมขนสีเทาที่ชอบนอนหลับในโพรงต้นไม้ใหญ่และรอรถบัสแมวในอนิเมะของสตูดิโอจิบลิ',
    promptZh: '说出吉卜力1988年经典动画中在雨夜公交站撑伞等猫巴士的毛茸茸森林精灵名称',
    answers: [
      {
        label: 'Totoro',
        tier: 'rare',
        sharePct: 10,
        aliases: ['My Neighbor Totoro', 'โทโทโร่', 'โตโตโร่', '龙猫', '多多洛'],
        noteEn:
          'Standing ~2.5 m tall, the gentle forest guardian Totoro sleeps inside a giant camphor tree and rides the Catbus through rainy nights.',
        noteTh:
          'โทโทโร่สูงราว 2.5 ม. เป็นเทพผู้พิทักษ์ป่าแสนอ่อนโยนที่อาศัยอยู่ในโพรงต้นการบูรยักษ์และกลายเป็นสัญลักษณ์ประจำสตูดิโอจิบลิ',
        noteZh:
          '身高约 2.5 米的森林精灵龙猫栖息于巨大樟树树洞中，在雨夜站台撑伞等待猫巴士的一幕成为吉卜力永恒象征。',
      },
    ],
  },
  {
    id: 'ani-008',
    category: 'anime',
    scaleTag: 'm',
    prompt:
      'Name the colossal slab-like iron greatsword wielded by Guts in Kentaro Miura’s dark fantasy manga Berserk',
    promptTh:
      'ชื่อดาบเหล็กขนาดมหึมาที่ดูเหมือนก้อนเหล็กดิบซึ่ง กัซ นักรบดำแบกไว้บนหลังในมังงะเรื่อง Berserk',
    promptZh: '说出三浦建太郎黑暗奇幻漫画《剑风传奇》中格斯背负的巨型铁块大剑名称',
    answers: [
      {
        label: 'Dragon Slayer',
        tier: 'deep_cut',
        sharePct: 4,
        aliases: ['Dragonslayer', 'ดราก้อนสเลเยอร์', 'ดาบฆ่ามังกร', '斩龙剑', '屠龙大剑'],
        noteEn:
          'Measuring ~2 m long and forged by blacksmith Godot, the Dragon Slayer is described as far too massive and rough to be called a normal sword.',
        noteTh:
          'ดาบดราก้อนสเลเยอร์ยาวราว 2 ม. ตีขึ้นโดยช่างเหล็กโกโดต์จนใหญ่และหนักเกินกว่าจะเป็นดาบธรรมดา คู่กายของกัซใน Berserk',
        noteZh:
          '全长约 2 米的斩龙剑由铁匠戈多锻造，厚重如生铁块般的刃身能斩断魔物与幽界存在，是《剑风传奇》格斯的标志性巨剑。',
      },
    ],
  },
  {
    id: 'ani-009',
    category: 'anime',
    scaleTag: 'm',
    prompt:
      'Name the iconic red futuristic motorcycle ridden by Shotaro Kaneda in the 1988 cyberpunk anime film Akira',
    promptTh:
      'ชื่อมอเตอร์ไซค์ซุปเปอร์ไบค์สีแดงสุดล้ำที่ คาเนดะ ขับขี่ในเมืองนีโอ-โตเกียว ในภาพยนตร์อนิเมะไซเบอร์พังก์ปี 1988',
    promptZh: '说出1988年赛博朋克动画电影《阿基拉》中金田正太郎驾驶的标志性红色未来摩托车名称',
    answers: [
      {
        label: "Kaneda's bike",
        tier: 'deep_cut',
        sharePct: 3.5,
        aliases: [
          "Kaneda's motorcycle",
          'Akira bike',
          'มอเตอร์ไซค์ของคาเนดะ',
          'รถของคาเนดะ',
          '金田的摩托车',
          '阿基拉摩托车',
        ],
        noteEn:
          'Stretching ~2.9 m long with a reclined ceramic rotor chassis, Kaneda’s red bike inspired the famous Akira Slide replicated across animation and cinema.',
        noteTh:
          'มอเตอร์ไซค์สีแดงของคาเนดะยาวราว 2.9 ม. จากเรื่อง Akira เป็นต้นแบบของท่าเบรกสไลด์ระดับตำนาน (Akira Slide) ที่ถูกอ้างอิงไปทั่วโลก',
        noteZh:
          '车身长达约 2.9 米的金田红色未来摩托车在《阿基拉》中甩尾刹车的经典画面（阿基拉滑行）成为影视动画史致敬标杆。',
      },
    ],
  },
  {
    id: 'ani-010',
    category: 'anime',
    scaleTag: 'cm',
    prompt:
      'Name the earless blue robotic cat from the 22nd century with a four-dimensional pocket on his belly',
    promptTh: 'ชื่อหุ่นยนต์แมวสีฟ้าจากศตวรรษที่ 22 ที่ไม่มีหูและมีกระเป๋าสี่มิติหน้าท้อง',
    promptZh: '说出来自22世纪、没有耳朵且肚子上有四次元口袋的蓝色机器猫名称',
    answers: [
      {
        label: 'Doraemon',
        tier: 'rare',
        sharePct: 10,
        aliases: ['โดราเอมอน', 'โดเรม่อน', '哆啦A梦', '机器猫'],
        noteEn:
          'Officially standing 129.3 cm tall (and weighing 129.3 kg), Doraemon carries endless future gadgets inside his fourth-dimensional pocket.',
        noteTh:
          'โดราเอมอนมีความสูงตามข้อมูลทางการ 129.3 ซม. มาจากศตวรรษที่ 22 พร้อมกระเป๋าวิเศษสี่มิติที่บรรจุของวิเศษนับพันชิ้น',
        noteZh:
          '官方设定身高精确为 129.3 厘米的哆啦A梦来自 22 世纪，肚子上的四次元口袋装着各式各样的未来秘密道具。',
      },
    ],
  },
  {
    id: 'ani-011',
    category: 'anime',
    scaleTag: 'cm',
    prompt: "Name Denji's small orange Chainsaw Devil companion in Chainsaw Man",
    promptTh:
      'ชื่อสัตว์ประหลาดปีศาจเลื่อยยนต์ตัวจิ๋วสีส้มคู่หูของ เดนจิ ในเรื่อง Chainsaw Man ก่อนที่จะรวมร่างเป็นหัวใจ',
    promptZh: '说出《电锯人》中电次的橙色小型电锯恶魔伙伴名称',
    answers: [
      {
        label: 'Pochita',
        tier: 'rare',
        sharePct: 9,
        aliases: ['โปจิตะ', '波奇塔'],
        noteEn:
          'Measuring ~45 cm long with a pull-cord tail and snout blade, Pochita merges with Denji’s heart to power the Chainsaw Man transformation.',
        noteTh:
          'โปจิตะยาวราว 45 ซม. เป็นปีศาจเลื่อยยนต์ตัวจิ๋วคู่หูของเดนจิที่ยอมสละตัวเองรวมเป็นหัวใจให้เดนจิแปลงร่างเป็น Chainsaw Man',
        noteZh:
          '体长约 45 厘米的橙色电锯恶魔波奇塔长着拉绳尾巴与链锯鼻刃，最终化作电次的心脏缔结“让我看看你的梦想”契约。',
      },
    ],
  },
  {
    id: 'ani-012',
    category: 'anime',
    scaleTag: 'cm',
    prompt: 'Name the treasured woven hat passed down from Shanks to Monkey D. Luffy in One Piece',
    promptTh:
      'ชื่อหมวกฟางใบโปรดของ มังกี้ ดี. ลูฟี่ ที่ได้รับสืบทอดมาจาก แชงคูส ผมแดง ในเรื่อง One Piece',
    promptZh: '说出《海贼王》中红发香克斯托付给路飞的珍贵草帽名称',
    answers: [
      {
        label: 'Straw hat',
        tier: 'rare',
        sharePct: 10,
        aliases: [
          "Luffy's straw hat",
          'หมวกฟาง',
          'หมวกฟางของลูฟี่',
          '草帽',
          '路飞的草帽',
        ],
        noteEn:
          'Spanning ~35 cm across its brim, Luffy’s red-banded straw hat originally sailed with Gol D. Roger before Shanks entrusted it to him.',
        noteTh:
          'หมวกฟางของลูฟี่กว้างราว 35 ซม. เป็นสมบัติล้ำค่าที่สืบทอดจากโกล ดี. โรเจอร์ ผ่านแชงคูสผมแดงจนกลายเป็นสัญลักษณ์ของกลุ่มหมวกฟาง',
        noteZh:
          '帽檐宽约 35 厘米的红带草帽曾属于海贼王罗杰与红发香克斯，托付给路飞后成为草帽海贼团最具号召力的信物。',
      },
    ],
  },
  {
    id: 'ani-013',
    category: 'anime',
    scaleTag: 'cm',
    prompt:
      'Name the supernatural black notebook that kills anyone whose name is written inside while picturing their face',
    promptTh:
      'ชื่อสมุดบันทึกสีดำของยมทูตที่เมื่อเขียนชื่อจริงและนึกใบหน้าของใครลงไป คนผู้นั้นจะหัวใจวายเสียชีวิตใน 40 วินาที',
    promptZh: '说出只要写下真实姓名并想象其样貌就能在40秒内致人死亡的黑色死神笔记本名称',
    answers: [
      {
        label: 'Death Note',
        tier: 'rare',
        sharePct: 10,
        aliases: ['เดธโน้ต', 'สมุดบันทึกมรณะ', '死亡笔记'],
        noteEn:
          'Measuring ~26 cm tall, Ryuk’s dropped Death Note lets Light Yagami trigger fatal heart attacks within 40 seconds of writing a target’s name.',
        noteTh:
          'สมุดเดธโน้ตสูงราว 26 ซม. เป็นสมุดบันทึกมรณะของยมทูตรุค ที่ยางามิ ไลท์ ใช้พิพากษาผู้คนด้วยการเขียนชื่อลงไป',
        noteZh:
          '高约 26 厘米的黑色死亡笔记由死神硫克遗落人间，写下姓名并默念样貌即可在 40 秒内夺走目标性命。',
      },
    ],
  },
  {
    id: 'ani-014',
    category: 'anime',
    scaleTag: 'cm',
    prompt:
      'Name the handheld circular tracking device invented by Bulma to locate the seven Dragon Balls',
    promptTh:
      'ชื่อเครื่องมือติดตามทรงกลมขนาดพกพาที่ บูลม่า ประดิษฐ์ขึ้นเพื่อค้นหาตำแหน่งของดราก้อนบอลทั้ง 7 ลูก',
    promptZh: '说出《龙珠》中布尔玛发明用来追踪七颗龙珠位置的手持圆形探测仪名称',
    answers: [
      {
        label: 'Dragon Radar',
        tier: 'deep_cut',
        sharePct: 4,
        aliases: ['ดราก้อนเรดาร์', 'เรดาร์ดราก้อนบอล', '龙珠雷达'],
        noteEn:
          'Sized ~10 cm across like a pocket stopwatch, Bulma’s Dragon Radar detects the faint electromagnetic pulse emitted by every Dragon Ball.',
        noteTh:
          'ดราก้อนเรดาร์กว้างราว 10 ซม. ออกแบบโดยบูลม่าในรูปทรงคล้ายนาฬิกาจับเวลาเพื่อตรวจจับคลื่นสัญญาณของดราก้อนบอลทั้ง 7 ลูก',
        noteZh:
          '直径约 10 厘米如怀表般大小的龙珠雷达由天才科学家布尔玛研制，可精准捕捉七颗龙珠散发的微弱电磁波。',
      },
    ],
  },
  {
    id: 'ani-015',
    category: 'anime',
    scaleTag: 'cm',
    prompt:
      'Name the metal-plated cloth headband engraved with a village symbol worn by shinobi in Naruto',
    promptTh:
      'ชื่อกระบังหน้าผากโลหะสลักสัญลักษณ์หมู่บ้านที่นินจาทุกคนในเรื่อง Naruto สวมใส่เพื่อแสดงสังกัด',
    promptZh: '说出《火影忍者》中忍者佩戴在额头上刻有忍村标志的金属护额名称',
    answers: [
      {
        label: 'Ninja headband',
        tier: 'rare',
        sharePct: 8,
        aliases: [
          'Forehead protector',
          'Konoha headband',
          'กระบังหน้าผากนินจา',
          'ผ้าคาดหน้าผากนินจา',
          'กระบังหน้าผากโคโนฮะ',
          '忍者护额',
          '木叶护额',
        ],
        noteEn:
          'Built around a ~12 cm engraved steel plate, the shinobi forehead protector displays village allegiance—or rogue status when slashed across.',
        noteTh:
          'กระบังหน้าผากนินจามีแผ่นโลหะกว้างราว 12 ซม. สลักสัญลักษณ์หมู่บ้าน เช่น โคโนฮะงาคุเระ เพื่อแสดงเกียรติและความภาคภูมิใจของนินจา',
        noteZh:
          '金属片宽约 12 厘米的忍者护额既能保护额头，更是火影世界忍者归属忍村与守护信念的荣耀象征。',
      },
    ],
  },
  {
    id: 'ani-016',
    category: 'anime',
    scaleTag: 'cm',
    prompt:
      'Name the seven orange crystalline spheres marked with red stars that summon Shenron when gathered',
    promptTh:
      'ชื่อลูกแก้วสีส้มใสที่มีดาวสีแดงอยู่ข้างในจำนวน 1 ถึง 7 ดวง ซึ่งเมื่อรวบรวมครบจะอัญเชิญเทพเจ้ามังกรออกมาขอพรได้',
    promptZh: '说出集齐七颗刻有红色星星的橙色晶体球即可召唤神龙实现愿望的宝珠名称',
    answers: [
      {
        label: 'Dragon Ball',
        tier: 'rare',
        sharePct: 10,
        aliases: ['Dragon Balls', 'ดราก้อนบอล', 'ลูกแก้วมังกร', '龙珠', '七龙珠'],
        noteEn:
          'Earth’s seven Dragon Balls measure ~7.5 cm across (larger on Namek) and scatter across the sky once Shenron grants a wish.',
        noteTh:
          'ลูกแก้วดราก้อนบอลบนโลกมีเส้นผ่านศูนย์กลางราว 7.5 ซม. เมื่อรวมครบ 7 ลูกจะอัญเชิญเทพเจ้ามังกรเชนรอนออกมาขอพรได้',
        noteZh:
          '地球龙珠直径约 7.5 厘米，内部悬浮一至七颗红星，集齐七颗便可唤醒神龙许愿并在愿望达成后飞散四方。',
      },
    ],
  },
  {
    id: 'ani-017',
    category: 'anime',
    scaleTag: 'cm',
    prompt:
      'Name the mystical fruits in One Piece that grant superhuman powers at the cost of losing the ability to swim',
    promptTh:
      'ชื่อผลไม้ต้องคำสาปในเรื่อง One Piece ที่เมื่อกินเข้าไปแล้วจะได้รับพลังพิเศษเหนือมนุษย์แต่แลกกับการว่ายน้ำไม่ได้ตลอดชีวิต',
    promptZh: '说出《海贼王》中吃下后能获得超凡能力但会永远失去游泳能力的神秘果实名称',
    answers: [
      {
        label: 'Devil Fruit',
        tier: 'rare',
        sharePct: 9,
        aliases: ['Gomu Gomu no Mi', 'ผลปีศาจ', 'ผลโกมุ โกมุ', '恶魔果实', '橡胶果实'],
        noteEn:
          'Roughly ~15 cm wide and patterned with spiral swirls, each Devil Fruit imparts Paramecia, Zoan, or Logia powers while cursing users to sink in seawater.',
        noteTh:
          'ผลปีศาจขนาดราว 15 ซม. มีลวดลายก้นหอยอันเป็นเอกลักษณ์ มอบพลังพิเศษสายพารามีเซีย โซออน หรือโรเกีย แต่ทำให้ผู้ใช้จมน้ำทะเล',
        noteZh:
          '直径约 15 厘米、表面布满螺旋纹路的恶魔果实能赋予超人系、动物系或自然系能力，但会让食用者被大海厌恶而丧失游泳能力。',
      },
    ],
  },
  {
    id: 'ani-018',
    category: 'anime',
    scaleTag: 'cm',
    prompt:
      'Name the twenty indestructible mummified fingers of Ryomen Sukuna sought after in Jujutsu Kaisen',
    promptTh:
      'ชื่อวัตถุต้องสาประดับพิเศษในเรื่อง Jujutsu Kaisen ซึ่งเป็นนิ้วแห้ง 20 นิ้วของราชาคำสาป เรียวเมน สุคุนะ',
    promptZh: '说出《咒术回战》中诅咒之王两面宿傩被封印的二十根特级咒物手指名称',
    answers: [
      {
        label: "Sukuna's finger",
        tier: 'rare',
        sharePct: 8,
        aliases: [
          'Finger of Sukuna',
          'นิ้วของสุคุนะ',
          'นิ้วสุคุนะ',
          'นิ้วต้องสาป',
          '宿傩的手指',
          '两面宿傩的手指',
        ],
        noteEn:
          'Measuring ~9 cm long, each of Ryomen Sukuna’s 20 wax-sealed fingers acts as a Special Grade cursed object attracting curses across Japan.',
        noteTh:
          'นิ้วของสุคุนะยาวราว 9 ซม. เป็นวัตถุต้องสาประดับพิเศษทั้ง 20 ชิ้นที่ไม่อาจทำลายได้และเป็นจุดเริ่มต้นเรื่องราวของยูจิ อิตาโดริ',
        noteZh:
          '长约 9 厘米的两面宿傩手指共有二十根，被封印为无法摧毁的特级咒物，吞食后可成为诅咒之王的容器。',
      },
    ],
  },
  {
    id: 'ani-019',
    category: 'anime',
    scaleTag: 'cm',
    prompt:
      'Name the red bow tie gadget invented by Professor Agasa that allows Conan Edogawa to mimic any voice',
    promptTh:
      'ชื่อหูกระต่ายสีแดงติดไมโครโฟนเปลี่ยนเสียงที่ ดร.อากาสะ ประดิษฐ์ให้ เอโดงาวะ โคนัน ใช้เลียนเสียงคนอื่นไขคดี',
    promptZh: '说出《名侦探柯南》中阿笠博士发明让柯南模仿他人声音推理的红色领结道具名称',
    answers: [
      {
        label: 'Voice-Changing Bowtie',
        tier: 'deep_cut',
        sharePct: 3.5,
        aliases: [
          'Bowtie voice changer',
          'หูกระต่ายเปลี่ยนเสียง',
          'โบว์หูกระต่ายเปลี่ยนเสียง',
          '蝴蝶结变声器',
          '变声蝴蝶结',
        ],
        noteEn:
          'Measuring ~11 cm wide with dual adjustment dials on the back, Professor Agasa’s Voice-Changing Bowtie lets Conan impersonate Kogoro Mouri seamlessly.',
        noteTh:
          'หูกระต่ายเปลี่ยนเสียงกว้างราว 11 ซม. มีปุ่มหมุนปรับย่านความถี่เสียงด้านหลังเพื่อให้โคนันสวมรอยเป็นโคโกโร่นิทราในการคลี่คลายคดี',
        noteZh:
          '宽约 11 厘米的蝴蝶结变声器由阿笠博士研发，背面设有音调旋钮，帮助柯南在毛利小五郎沉睡时精准模仿声音破案。',
      },
    ],
  },
  {
    id: 'ani-020',
    category: 'anime',
    scaleTag: 'cm',
    prompt:
      "Name the single-eye wearable computer worn by Frieza's army and Saiyans to measure power levels in Dragon Ball Z",
    promptTh:
      'ชื่ออุปกรณ์สวมตาข้างเดียวของนักรบชาวไซย่าในเรื่อง Dragon Ball Z ที่ใช้วัดระดับพลังต่อสู้และระบุพิกัดเป้าหมาย',
    promptZh: '说出《龙珠Z》中赛亚人和弗利萨军团佩戴在单眼上用来探测战斗力数值的仪器名称',
    answers: [
      {
        label: 'Scouter',
        tier: 'deep_cut',
        sharePct: 4,
        aliases: ['สเกาเตอร์', 'เครื่องวัดพลัง', '战斗力探测器', '史考特'],
        noteEn:
          'Measuring ~8 cm across the translucent visor, the Scouter calculates battle power levels and often shatters when readings surge past 9,000.',
        noteTh:
          'สเกาเตอร์กว้างราว 8 ซม. สวมครอบหูและดวงตาข้างเดียวเพื่อวัดค่าพลังต่อสู้และสื่อสารระยะไกลในกองทัพฟรีซเซอร์และชาวไซย่า',
        noteZh:
          '镜片宽约 8 厘米的战斗力探测器可实时测算目标战力并充当通讯器，但在面对暴涨能量时常因过载而爆裂。',
      },
    ],
  },
  {
    id: 'ani-021',
    category: 'anime',
    scaleTag: 'cm',
    prompt:
      'Name the golden crescent-and-star transformation brooch used by Usagi Tsukino in Sailor Moon',
    promptTh:
      'ชื่อเข็มกลัดสีทองรูปดวงจันทร์เสี้ยวและดาวที่ อุกิโนะ สึคางิ ใช้แปลงร่างเป็นอัศวินสาวผู้พิทักษ์ความรักและความยุติธรรม',
    promptZh: '说出《美少女战士》中月野兔用来变身的金色新月与星星胸针名称',
    answers: [
      {
        label: 'Transformation Brooch',
        tier: 'krillion',
        sharePct: 1.5,
        aliases: [
          'Sailor Moon brooch',
          'Crystal Star',
          'เข็มกลัดแปลงร่าง',
          'เข็มกลัดเซเลอร์มูน',
          '变身胸针',
          '美少女战士变身器',
        ],
        noteEn:
          'Sized ~6 cm across, Usagi Tsukino’s golden Transformation Brooch channels Moon Prism Power to awaken Sailor Moon.',
        noteTh:
          'เข็มกลัดแปลงร่างของเซเลอร์มูนกว้างราว 6 ซม. ประดับอัญมณีรูปดวงจันทร์เสี้ยวและดวงดาวเพื่อปลุกพลัง Moon Prism Power',
        noteZh:
          '直径约 6 厘米的金色变身胸针镶嵌新月与幻之银水晶元素，是月野兔高喊“月棱镜威力变身”的核心圣物。',
      },
    ],
  },
  {
    id: 'ani-022',
    category: 'anime',
    scaleTag: 'mm',
    prompt:
      'Name the mystical beans grown by Korin in Dragon Ball that instantly heal injuries and restore stamina',
    promptTh:
      'ชื่อถั่ววิเศษจากหอคอยคารินในเรื่อง Dragon Ball ที่กินเพียงเม็ดเดียวก็ฟื้นฟูบาดแผลและอิ่มท้องไปได้นาน 10 วัน',
    promptZh: '说出《龙珠》中卡林仙人种植、吃下一颗就能瞬间治愈伤势并饱腹十天的神奇豆子名称',
    answers: [
      {
        label: 'Senzu Bean',
        tier: 'rare',
        sharePct: 8,
        aliases: ['ถั่วเซียน', '仙豆'],
        noteEn:
          'Measuring ~14 mm long, a single Senzu Bean grown atop Korin Tower heals mortal wounds in seconds and keeps a fighter full for ten days.',
        noteTh:
          'ถั่วเซียนเม็ดเล็กยาวราว 14 มม. ปลูกโดยท่านคารินบนยอดหอคอย มีสรรพคุณฟื้นฟูบาดแผลร้ายแรงทันทีและอิ่มท้องนานถึง 10 วัน',
        noteZh:
          '长度仅约 14 毫米的仙豆生长于卡林塔顶，吞服一颗即可在数秒内愈合致命伤势并维持十天体能充沛。',
      },
    ],
  },
  {
    id: 'ani-023',
    category: 'anime',
    scaleTag: 'mm',
    prompt:
      'Name the experimental poison capsule administered by the Black Organization that shrank Shinichi Kudo into a child',
    promptTh:
      'ชื่อยาแคปซูลพิษรหัส APTX 4869 ที่องค์กรชุดดำกรอกให้ คุโด้ ชินอิจิ กินจนร่างกายหดเล็กลงกลายเป็นเด็กประถม',
    promptZh: '说出《名侦探柯南》中黑衣组织给工藤新一灌下使其身体缩小成小学生的毒药胶囊代号',
    answers: [
      {
        label: 'APTX 4869',
        tier: 'krillion',
        sharePct: 1.5,
        aliases: [
          'Apotoxin 4869',
          'APTX4869',
          'APTX-4869',
          'ยา APTX 4869',
          'ยาหดตัว',
        ],
        noteEn:
          'Packed into an ~18 mm red-and-white capsule, Shiho Miyano’s Apotoxin 4869 triggers apoptosis—or rare cellular regression into childhood.',
        noteTh:
          'แคปซูล APTX 4869 ขนาดราว 18 มม. พัฒนาโดยไฮบาระ ไอ เพื่อสังหารเป้าหมายไร้ร่องรอย แต่กลับทำให้ชินอิจิหดตัวกลายเป็นเด็กประถม',
        noteZh:
          '长约 18 毫米的红白胶囊 APTX 4869 本是宫野志保研制的细胞凋亡毒药，却在极小概率下引发返老还童般的躯体缩小反应。',
      },
    ],
  },
  {
    id: 'ani-024',
    category: 'anime',
    scaleTag: 'cm',
    prompt:
      'Name the hand-carved protective fox mask given by Sakonji Urokodaki to Tanjiro in Demon Slayer',
    promptTh:
      'ชื่อหน้ากากจิ้งจอกสีขาวมีลายสีแดงที่ ทันจิโร่ และลูกศิษย์ของอาจารย์อุโรโกะดากิสวมไว้ข้างศีรษะในเรื่อง Demon Slayer',
    promptZh: '说出《鬼灭之刃》中鳞泷左近次赠予炭治郎佩戴在头侧的消灾狐狸面具名称',
    answers: [
      {
        label: 'Fox mask',
        tier: 'deep_cut',
        sharePct: 3.5,
        aliases: ['Warding mask', 'หน้ากากจิ้งจอก', 'หน้ากากกันภัย', '狐狸面具', '消灾面具'],
        noteEn:
          'Carved ~20 cm tall from wood, Urokodaki’s Warding Mask carries protective charms worn on the side of every student’s head during Final Selection.',
        noteTh:
          'หน้ากากจิ้งจอกกันภัยสูงราว 20 ซม. แกะสลักจากไม้และลงอาคมคุ้มครองโดยอาจารย์อุโรโกะดากิให้ลูกศิษย์สวมเข้าสอบคัดเลือกรอบสุดท้าย',
        noteZh:
          '高约 20 厘米的消灾狐狸面具由鳞泷左近次亲手木雕并施加护佑法术，陪伴炭治郎等弟子闯过最终选拔试炼。',
      },
    ],
  },
  {
    id: 'ani-025',
    category: 'anime',
    scaleTag: 'mm',
    prompt:
      'Name the microscopic worm-like alien parasites that burrow into human noses or ears to take over brains in Parasyte',
    promptTh:
      'ชื่อปรสิตต่างดาวขนาดจิ๋วที่แทรกซึมเข้าทางหูและจมูกเพื่อยึดครองสมองมนุษย์ในมังงะไซไฟสยองขวัญเรื่อง Parasyte',
    promptZh: '说出科幻恐怖漫画《寄生兽》中从人类耳鼻钻入并试图占据大脑的微小外星寄生虫名称',
    answers: [
      {
        label: 'Parasite',
        tier: 'deep_cut',
        sharePct: 4,
        aliases: ['Migi', 'ปรสิต', 'มิกิ', '寄生兽', '米奇'],
        noteEn:
          'Descending to Earth as ~25 mm worm-like spores, Parasyte organisms fuse with host tissue—with Migi famously bonding to Shinichi Izumi’s right hand.',
        noteTh:
          'ตัวอ่อนปรสิตต่างดาวขนาดราว 25 มม. มุ่งยึดครองสมองมนุษย์ ยกเว้นมิกิที่ถูกขัดขวางจนต้องไปเติบโตอยู่ที่มือขวาของชินอิจิในเรื่อง Parasyte',
        noteZh:
          '体长约 25 毫米的蠕虫状外星寄生体降临地球寻找宿主大脑，其中“米奇”因宿主阻拦而意外寄生在泉新一的右手中。',
      },
    ],
  },
];
