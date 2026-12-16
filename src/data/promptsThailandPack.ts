import { TriviaPrompt } from '../types/game';

export const THAILAND_EXPANSION_PROMPTS: TriviaPrompt[] = [
  {
    id: 'th-001',
    category: 'thailand',
    scaleTag: 'km',
    prompt:
      "Name Thailand's first national park, a UNESCO World Heritage forest complex spanning Nakhon Ratchasima and neighboring provinces",
    promptTh:
      'ชื่ออุทยานแห่งชาติแห่งแรกของประเทศไทยที่ครอบคลุมพื้นที่ป่าผืนใหญ่ในจังหวัดนครราชสีมา ปราจีนบุรี นครนายก และสระบุรี',
    promptZh: '说出泰国第一个国家公园、被列入世界自然遗产的著名森林保护区名称',
    answers: [
      {
        label: 'Khao Yai National Park',
        tier: 'rare',
        sharePct: 9,
        aliases: ['Khao Yai', 'อุทยานแห่งชาติเขาใหญ่', 'เขาใหญ่', '考艾国家公园', '考艾'],
        noteEn:
          'Spanning roughly 65 km across four provinces in northeastern and central Thailand, Khao Yai National Park became the nation’s first national park in 1962.',
        noteTh:
          'อุทยานแห่งชาติเขาใหญ่ครอบคลุมพื้นที่ป่ากว้างราว 65 กิโลเมตรใน 4 จังหวัด และเป็นอุทยานแห่งชาติแห่งแรกของไทยที่ก่อตั้งขึ้นในปี พ.ศ. 2505',
        noteZh:
          '横跨泰国四个府约 65 公里的考艾国家公园建于 1962 年，是泰国第一个国家公园及世界自然遗产地。',
      },
    ],
  },
  {
    id: 'th-002',
    category: 'thailand',
    scaleTag: 'km',
    prompt:
      "Name the largest island in Thailand, located in the Andaman Sea and nicknamed the 'Pearl of the Andaman'",
    promptTh: "ชื่อเกาะขนาดใหญ่ที่สุดของประเทศไทยในทะเลอันดามัน ฉายา 'ไข่มุกแห่งอันดามัน'",
    promptZh: '说出位于安达曼海、被称为“安达曼明珠”的泰国最大岛屿名称',
    answers: [
      {
        label: 'Phuket',
        tier: 'rare',
        sharePct: 10,
        aliases: ['Phuket Island', 'ภูเก็ต', 'เกาะภูเก็ต', '普吉岛', '普吉'],
        noteEn:
          'Measuring roughly 48 km from north to south in the Andaman Sea, Phuket is Thailand’s largest island and only island province.',
        noteTh:
          'เกาะภูเก็ตมีความยาวเหนือจรดใต้ราว 48 กิโลเมตรในทะเลอันดามัน นับเป็นเกาะที่ใหญ่ที่สุดและเป็นจังหวัดเดียวของไทยที่มีพื้นที่เป็นเกาะทั้งจังหวัด',
        noteZh:
          '位于安达曼海的普吉岛南北长约 48 公里，是泰国面积最大的岛屿，也是泰国唯一的岛屿府。',
      },
    ],
  },
  {
    id: 'th-003',
    category: 'thailand',
    scaleTag: 'm',
    prompt:
      'Name the highest mountain peak in Thailand, located in Chiang Mai province at 2,565 meters above sea level',
    promptTh:
      'ชื่อยอดเขาที่สูงที่สุดในประเทศไทย ตั้งอยู่ในจังหวัดเชียงใหม่ สูงจากระดับน้ำทะเล 2,565 เมตร',
    promptZh: '说出位于清迈府、海拔2565米的泰国最高山峰名称',
    answers: [
      {
        label: 'Doi Inthanon',
        tier: 'rare',
        sharePct: 10,
        aliases: ['ดอยอินทนนท์', '因他农山', '茵他侬山'],
        noteEn:
          'Rising 2,565 m above sea level in Chiang Mai’s Thanon Thong Chai Range, Doi Inthanon is Thailand’s highest summit.',
        noteTh:
          'ดอยอินทนนท์ในจังหวัดเชียงใหม่สูง 2,565 เมตรเหนือระดับน้ำทะเล เป็นยอดเขาที่สูงที่สุดในประเทศไทย',
        noteZh:
          '位于清迈府他念他翁山脉的因他农山海拔 2,565 米，是泰国最高峰，素有“泰国屋脊”之称。',
      },
    ],
  },
  {
    id: 'th-004',
    category: 'thailand',
    scaleTag: 'm',
    prompt:
      'Name the tallest stupa in Thailand, located in Nakhon Pathom province standing about 120 meters high',
    promptTh:
      'ชื่อพระธาตุเจดีย์องค์ใหญ่ที่สุดในประเทศไทย ตั้งอยู่ที่จังหวัดนครปฐม สูงประมาณ 120 เมตร',
    promptZh: '说出位于佛统府、高约120米的泰国最高佛塔名称',
    answers: [
      {
        label: 'Phra Pathommachedi',
        tier: 'deep_cut',
        sharePct: 4,
        aliases: ['Phra Pathom Chedi', 'พระปฐมเจดีย์', 'องค์พระปฐมเจดีย์', '佛统大塔'],
        noteEn:
          'Standing 120.45 m tall in Nakhon Pathom, Phra Pathommachedi is the tallest bell-shaped Buddhist stupa in Thailand.',
        noteTh:
          'องค์พระปฐมเจดีย์ในจังหวัดนครปฐมมีความสูง 120.45 เมตร นับเป็นพระเจดีย์ทรงระฆังคว่ำที่สูงใหญ่ที่สุดในประเทศไทย',
        noteZh:
          '矗立在佛统府的佛统大塔高达 120.45 米，是泰国乃至世界上最高的钟形佛塔建筑之一。',
      },
    ],
  },
  {
    id: 'th-005',
    category: 'thailand',
    scaleTag: 'm',
    prompt:
      'Name the iconic riverside temple spire on the Thonburi bank of the Chao Phraya River decorated with colorful porcelain',
    promptTh:
      'ชื่อพระปรางค์ริมแม่น้ำเจ้าพระยาฝั่งธนบุรีที่ประดับด้วยกระเบื้องเคลือบและเปลือกหอยสวยงาม สูงกว่า 80 เมตร',
    promptZh: '说出矗立在湄南河吞武里西岸、镶嵌彩色瓷片的著名佛塔寺庙名称',
    answers: [
      {
        label: 'Wat Arun',
        tier: 'rare',
        sharePct: 9,
        aliases: [
          'Temple of Dawn',
          'วัดอรุณราชวราราม',
          'วัดอรุณ',
          'พระปรางค์วัดอรุณ',
          'วัดแจ้ง',
          '郑王庙',
          '黎明寺',
        ],
        noteEn:
          'Rising ~82 m above the Thonburi bank of the Chao Phraya River, Wat Arun’s central prang is encrusted with vibrant glazed porcelain and seashells.',
        noteTh:
          'พระปรางค์วัดอรุณราชวรารามฝั่งธนบุรีสูงราว 82 เมตร โดดเด่นด้วยงานประดับกระเบื้องเคลือบสีสันวิจิตรและเปลือกหอยริมแม่น้ำเจ้าพระยา',
        noteZh:
          '矗立在湄南河西岸、高达约 82 米的郑王庙（黎明寺）主塔外覆彩色陶瓷碎片与贝壳，是曼谷标志性地标。',
      },
    ],
  },
  {
    id: 'th-006',
    category: 'thailand',
    scaleTag: 'm',
    prompt:
      'Name the central Bangkok traffic circle monument erected in 1941 to commemorate Thai casualties in the Franco-Thai War',
    promptTh:
      'ชื่ออนุสาวรีย์ใจกลางวงเวียนสำคัญในกรุงเทพฯ ที่สร้างขึ้นเพื่อรำลึกถึงผู้เสียสละในกรณีพิพาทอินโดจีนปี 2484',
    promptZh: '说出曼谷市中心为纪念1941年法泰战争阵亡将士而建的著名环形广场纪念碑名称',
    answers: [
      {
        label: 'Victory Monument',
        tier: 'deep_cut',
        sharePct: 4,
        aliases: ['อนุสาวรีย์ชัยสมรภูมิ', '胜利纪念碑'],
        noteEn:
          'Standing 50 m tall at a major Bangkok roundabout, Victory Monument was built in 1941 in the shape of five bayonets joined together.',
        noteTh:
          'อนุสาวรีย์ชัยสมรภูมิสูง 50 เมตร ออกแบบเป็นรูปดาบปลายปืน 5 เล่มรวมกัน ใจกลางวงเวียนคมนาคมสำคัญของกรุงเทพมหานคร',
        noteZh:
          '高达 50 米的曼谷胜利纪念碑建于 1941 年，外形由五把刺刀汇聚构成，矗立在曼谷核心交通环岛中央。',
      },
    ],
  },
  {
    id: 'th-007',
    category: 'thailand',
    scaleTag: 'm',
    prompt:
      'Name the towering red teakwood religious structure in front of Wat Suthat in Bangkok once used for an ancient Brahmin ceremony',
    promptTh:
      'ชื่อโครงสร้างเสาไม้สักสีแดงคู่ขนาดใหญ่หน้าวัดสุทัศนเทพวรารามที่เคยใช้ประกอบพิธีโล้ชิงช้าในอดีต',
    promptZh: '说出曼谷苏泰寺前曾用于古代婆罗门教荡秋千仪式的红色巨型柚木门架名称',
    answers: [
      {
        label: 'Giant Swing',
        tier: 'deep_cut',
        sharePct: 4,
        aliases: ['Sao Chingcha', 'เสาชิงช้า', '大秋千', '巨型秋千'],
        noteEn:
          'Towering 21.15 m high in front of Wat Suthat, Bangkok’s crimson teakwood Giant Swing hosted the royal Triyampawai swinging ceremony until 1935.',
        noteTh:
          'เสาชิงช้าหน้าวัดสุทัศน์สูงถึง 21.15 เมตร สร้างจากเสาไม้สักสีแดงขนาดใหญ่เพื่อใช้ในพระราชพิธีตรียัมปวายหรือพิธีโล้ชิงช้าในอดีต',
        noteZh:
          '矗立在曼谷苏泰寺前的红色柚木大秋千高达 21.15 米，历史上曾长期用于举办古代婆罗门教秋千仪式。',
      },
    ],
  },
  {
    id: 'th-008',
    category: 'thailand',
    scaleTag: 'm',
    prompt:
      'Name the traditional Thai wooden watercraft powered by an automotive engine mounted on a long rotatable drive shaft',
    promptTh:
      'ชื่อเรือท้องแบนติดเครื่องยนต์หางยาวของไทยที่มีเพลาใบพัดยื่นยาวออกมาด้านท้ายเพื่อแล่นในแม่น้ำลำคลอง',
    promptZh: '说出泰国河道与海岛常见、尾部装有长轴螺旋桨发动机的传统木船名称',
    answers: [
      {
        label: 'Long-tail boat',
        tier: 'rare',
        sharePct: 8,
        aliases: ['Longtail boat', 'เรือหางยาว', '长尾船'],
        noteEn:
          'Measuring around 9 m in hull length, a Thai long-tail boat mounts a swivel engine with an extended propeller shaft suited for shallow rivers and coastal coves.',
        noteTh:
          'เรือหางยาวของไทยมีความยาวตัวเรือเฉลี่ยราว 9 เมตร ใช้เพลาใบพัดยื่นยาวด้านท้ายเพื่อให้บังคับเลี้ยวและแล่นผ่านน้ำตื้นในลำคลองหรือชายฝั่งได้คล่องตัว',
        noteZh:
          '船身长约 9 米的泰国长尾船将发动机安装在船尾并延伸出长轴螺旋桨，能灵活穿梭于浅水河道与海湾之间。',
      },
    ],
  },
  {
    id: 'th-009',
    category: 'thailand',
    scaleTag: 'm',
    prompt: "Name Thailand's iconic three-wheeled motorized auto rickshaw taxi",
    promptTh: 'ชื่อรถสามล้อเครื่องเปิดประทุนอันเป็นเอกลักษณ์ของการเดินทางในกรุงเทพฯ และทั่วประเทศไทย',
    promptZh: '说出曼谷及泰国各地最具代表性的三轮机动出租车名称',
    answers: [
      {
        label: 'Tuk-tuk',
        tier: 'rare',
        sharePct: 10,
        aliases: ['Tuk tuk', 'รถตุ๊กตุ๊ก', 'ตุ๊กตุ๊ก', 'สามล้อเครื่อง', '嘟嘟车', '三轮嘟嘟车'],
        noteEn:
          'Stretching ~2.9 m long, Thailand’s open-air three-wheeled tuk-tuk takes its name from the distinctive rhythmic chug of its compact engine.',
        noteTh:
          'รถตุ๊กตุ๊กมีความยาวตัวรถราว 2.9 เมตร เป็นรถสามล้อเครื่องเปิดประทุนสัญลักษณ์การเดินทางของไทยที่ตั้งชื่อตามเสียงเครื่องยนต์',
        noteZh:
          '车长约 2.9 米的泰式敞篷三轮嘟嘟车以紧凑灵活和独特的发动机哒哒声闻名，是泰国街头最具代表性的交通工具。',
      },
    ],
  },
  {
    id: 'th-010',
    category: 'thailand',
    scaleTag: 'cm',
    prompt:
      'Name the traditional woven bamboo container with a lid used in Northern and Northeastern Thailand to keep sticky rice warm',
    promptTh:
      'ชื่อกระบอกไม้ไผ่สานทรงกลมมีฝาปิดของชาวอีสานและภาคเหนือที่ใช้เก็บข้าวเหนียวนึ่งให้ร้อนและนุ่มอยู่เสมอ',
    promptZh: '说出泰北与泰东北地区用来盛放并保温糯米饭的传统竹编带盖小篓名称',
    answers: [
      {
        label: 'Kratip',
        tier: 'deep_cut',
        sharePct: 3.5,
        aliases: [
          'Bamboo sticky rice basket',
          'กระติบข้าวเหนียว',
          'กระติบ',
          'กระติ๊บ',
          '糯米竹篓',
          '竹编糯米盒',
        ],
        noteEn:
          'Measuring ~16 cm across, a double-woven bamboo kratip insulates steamed sticky rice while letting excess steam escape so grains stay soft.',
        noteTh:
          'กระติบข้าวเหนียวขนาดราว 16 เซนติเมตร สานจากไม้ไผ่สองชั้นช่วยกักเก็บความร้อนและระบายไอน้ำส่วนเกินไม่ให้ข้าวเหนียวแฉะ',
        noteZh:
          '直径约 16 厘米的双层竹编糯米篓（Kratip）既能锁住糯米饭的热度，又能透气排湿防止米粒变黏。',
      },
    ],
  },
  {
    id: 'th-011',
    category: 'thailand',
    scaleTag: 'cm',
    prompt:
      'Name the handcrafted mulberry paper umbrellas famously painted with floral designs in Bo Sang, Chiang Mai',
    promptTh: 'ชื่อร่มกระดาษสาทำมือขึ้นชื่อของอำเภอสันกำแพง จังหวัดเชียงใหม่ ที่วาดลวดลายดอกไม้สีสันสดใส',
    promptZh: '说出清迈博桑村以手绘花卉图案闻名的传统桑皮纸工艺伞名称',
    answers: [
      {
        label: 'Bo Sang umbrella',
        tier: 'deep_cut',
        sharePct: 3.5,
        aliases: ['Saa paper umbrella', 'ร่มบ่อสร้าง', 'ร่มกระดาษสา', '博桑纸伞', '桑皮纸伞'],
        noteEn:
          'Spanning ~85 cm across its bamboo-ribbed canopy, a Bo Sang umbrella pairs handmade saa mulberry paper with hand-painted northern Thai floral motifs.',
        noteTh:
          'ร่มบ่อสร้างกางออกกว้างราว 85 เซนติเมตร ทำจากโครงไม้ไผ่กรุกระดาษสาทำมือและเพนต์ลวดลายดอกไม้ประณีตอันขึ้นชื่อของเชียงใหม่',
        noteZh:
          '伞面宽约 85 厘米的清迈博桑纸伞以竹骨撑起手工桑皮纸，并绘有色彩明丽的兰纳传统花卉纹样。',
      },
    ],
  },
  {
    id: 'th-012',
    category: 'thailand',
    scaleTag: 'cm',
    prompt:
      'Name the traditional Isan bamboo mouth organ made of 16 bamboo pipes arranged in two rows',
    promptTh:
      'ชื่อเครื่องดนตรีพื้นบ้านอีสานทำจากไม้ซาง 16 ลำเรียงเป็นแพ 2 แถว เป่าด้วยปากให้เสียงประสานกังวาน',
    promptZh: '说出泰国东北部由16根竹管排成两列吹奏的传统簧管乐器名称',
    answers: [
      {
        label: 'Khaen',
        tier: 'krillion',
        sharePct: 1.5,
        aliases: ['Khene', 'แคน', 'แคนอีสาน', '芦笙', '泰式芦笙'],
        noteEn:
          'Measuring around 100 cm in length, the Isan khaen mouth organ binds 16 tuned bamboo pipes with brass free reeds into a wooden windchest.',
        noteTh:
          'แคนอีสานมีความยาวราว 100 เซนติเมตร ประกอบจากลำไม้กู่แคน 16 ลำเรียงคู่พร้อมลิ้นโลหะ ให้เสียงประสานเป็นเอกลักษณ์ของดนตรีหมอลำ',
        noteZh:
          '长约 100 厘米的泰东北芦笙（Khaen）将 16 根竹管分两排嵌于木制气室，靠金属自由簧片吹奏出浑厚和声。',
      },
    ],
  },
  {
    id: 'th-013',
    category: 'thailand',
    scaleTag: 'cm',
    prompt:
      'Name the lightweight, loose-fitting cotton trousers printed with elephant motifs popular with travelers in Thailand',
    promptTh:
      'ชื่อกางเกงผ้าฝ้ายพิมพ์ลายช้างขาปล่อยสวมใส่สบายที่เป็นไอเทมยอดฮิตของนักท่องเที่ยวต่างชาติในไทย',
    promptZh: '说出印有大象图案、宽松透气且深受赴泰游客喜爱的棉质长裤名称',
    answers: [
      {
        label: 'Elephant pants',
        tier: 'deep_cut',
        sharePct: 4,
        aliases: ['กางเกงช้าง', '大象裤'],
        noteEn:
          'Cut to roughly 100 cm in full length from breathable rayon or cotton, Thailand’s elephant pants became a global soft-power fashion staple.',
        noteTh:
          'กางเกงช้างมีความยาวขาราว 100 เซนติเมตร ตัดเย็บจากผ้าฝ้ายหรือผ้าเรยอนโปร่งสบายจนกลายเป็นไอเทมแฟชั่นซอฟต์พาวเวอร์ยอดนิยมของไทย',
        noteZh:
          '裤长约 100 厘米的泰国大象裤采用轻薄透气的棉或人造丝面料，凭独特象纹印花成为享誉全球的泰国代表性服饰。',
      },
    ],
  },
  {
    id: 'th-014',
    category: 'thailand',
    scaleTag: 'cm',
    prompt:
      'Name the shallow flat woven bamboo tray used in Thailand for winnowing rice and sun-drying food',
    promptTh:
      'ชื่ออุปกรณ์สานไม้ไผ่ทรงกลมขอบเตี้ยสำหรับฝัดข้าวเปลือกหรือตากแห้งอาหารของคนไทยสมัยก่อน',
    promptZh: '说出泰国传统用来簸米或晾晒食材的浅口圆形竹编扁筛名称',
    answers: [
      {
        label: 'Kradong',
        tier: 'krillion',
        sharePct: 1.2,
        aliases: ['Bamboo winnowing basket', 'กระด้ง', '竹簸箕', '竹筛盘'],
        noteEn:
          'Measuring ~55 cm in diameter with a low rimmed edge, a woven bamboo kradong separates rice chaff by tossing and doubles as a sun-drying tray.',
        noteTh:
          'กระด้งไม้ไผ่สานมีเส้นผ่านศูนย์กลางราว 55 เซนติเมตร ขอบเตี้ยแบน ใช้สำหรับฝัดแยกแกลบออกจากเมล็ดข้าวและตากแห้งอาหารพื้นบ้าน',
        noteZh:
          '直径约 55 厘米的浅边圆形竹编簸箕（Kradong）在泰国传统生活中常用于扬谷去糠以及日晒食材。',
      },
    ],
  },
  {
    id: 'th-015',
    category: 'thailand',
    scaleTag: 'cm',
    prompt:
      'Name the traditional Thai triangular grilled dessert wrapped in banana leaf made of sticky rice flour and coconut',
    promptTh:
      'ชื่อขนมไทยโบราณทรงสามเหลี่ยมห่อด้วยใบตองปิ้งจนหอม ทำจากแป้งข้าวเหนียว ไส้มะพร้าวขูด และน้ำตาลโตนด',
    promptZh: '说出用香蕉叶包成三角形炭烤、内馅为椰丝与棕榈糖的传统泰式甜点名称',
    answers: [
      {
        label: 'Khanom Chak',
        tier: 'krillion',
        sharePct: 1.2,
        aliases: ['ขนมจาก', '烤椰丝糯米粽', '香兰叶烤糕'],
        noteEn:
          'Folded into ~8 cm parcels wrapped in nipa palm or banana leaves, khanom chak is charcoal-grilled until smoky, sweet coconut filling sets inside.',
        noteTh:
          'ขนมจากห่อเป็นชิ้นสามเหลี่ยมขนาดราว 8 เซนติเมตรด้วยใบจากหรือใบตอง แล้วนำไปปิ้งบนเตาถ่านจนได้กลิ่นหอมของมะพร้าวและน้ำตาลโตนด',
        noteZh:
          '大小约 8 厘米的泰式烤椰丝糯米糕（Khanom Chak）以叶片折成三角包炭火烤制，散发焦香与棕榈糖椰丝甜香。',
      },
    ],
  },
  {
    id: 'th-016',
    category: 'thailand',
    scaleTag: 'cm',
    prompt:
      'Name the colorful ghost mask festival headdress crafted from sticky rice steamers and coconut husks in Loei province',
    promptTh:
      'ชื่อหุ่นกระบอกผีตาโขนที่มีหน้ากากทำจากหวดนึ่งข้าวเหนียวและทางมะพร้าว ในประเพณีบุญหลวงอำเภอด่านซ้าย จังหวัดเลย',
    promptZh: '说出泰国黎府丹赛县鬼脸节上用蒸糯米竹笼和椰壳制作的彩色面具名称',
    answers: [
      {
        label: 'Phi Ta Khon mask',
        tier: 'deep_cut',
        sharePct: 3.5,
        aliases: ['Phi Ta Khon', 'หน้ากากผีตาโขน', 'ผีตาโขน', '鬼脸面具', '皮塔空面具'],
        noteEn:
          'Standing ~50 cm tall, a Phi Ta Khon mask tops a woven bamboo rice steamer crown with a curved coconut-husk nose during Loei’s Bun Luang festival.',
        noteTh:
          'หน้ากากผีตาโขนสูงราว 50 เซนติเมตร ประดิษฐ์จากหวดนึ่งข้าวเหนียวและกาบมะพร้าวแกะจมูกงอ โดดเด่นในประเพณีบุญหลวงอำเภอด่านซ้าย',
        noteZh:
          '高约 50 厘米的鬼脸节面具（Phi Ta Khon）以竹制蒸笼为头冠、椰壳为长鼻，是泰国黎府丹赛县传统节庆的文化象征。',
      },
    ],
  },
  {
    id: 'th-017',
    category: 'thailand',
    scaleTag: 'cm',
    prompt:
      "Name the decorated floating banana-leaf vessel carrying flowers and candles released onto rivers during Thailand's November full moon",
    promptTh: 'ชื่อกระทงใบตองประดับดอกไม้ธูปเทียนที่คนไทยลอยลงสู่แม่น้ำลำคลองในคืนวันเพ็ญเดือนสิบสอง',
    promptZh: '说出泰国每年水灯节月圆之夜放入河中漂流的香蕉叶鲜花蜡烛小船名称',
    answers: [
      {
        label: 'Krathong',
        tier: 'rare',
        sharePct: 10,
        aliases: ['Loy Krathong float', 'กระทง', 'กระทงใบตอง', '水灯'],
        noteEn:
          'Measuring ~20 cm wide across its banana-trunk base, a traditional krathong is folded from banana leaves and topped with flowers, incense, and a candle.',
        noteTh:
          'กระทงใบตองขนาดเส้นผ่านศูนย์กลางราว 20 เซนติเมตร ประดิษฐ์จากหยวกกล้วยและกลีบใบตองพับ ประดับดอกไม้ ธูป และเทียนเพื่อลอยขอขมาพระแม่คงคา',
        noteZh:
          '直径约 20 厘米的传统泰式水灯以芭蕉树干为底座、香蕉叶折花装饰，点亮香烛后在水灯节月圆之夜放流河面。',
      },
    ],
  },
  {
    id: 'th-018',
    category: 'thailand',
    scaleTag: 'cm',
    prompt:
      'Name the traditional Thai triangular kapok-stuffed backrest cushion woven with Isan geometric patterns',
    promptTh: 'ชื่อหมอนสามเหลี่ยมยัดนุ่นลายขิตที่เป็นงานหัตถกรรมเอกลักษณ์ของภาคอีสาน ใช้หนุนพิงหลังได้อย่างมั่นคง',
    promptZh: '说出泰东北地区手工编织几何纹样、内部填充木棉的传统三角形靠枕名称',
    answers: [
      {
        label: 'Thai triangle pillow',
        tier: 'deep_cut',
        sharePct: 4,
        aliases: ['Khit pillow', 'หมอนขิต', 'หมอนสามเหลี่ยม', '泰式三角枕', '三角靠枕'],
        noteEn:
          'Standing ~50 cm along its base, an Isan khit triangle pillow packs firm natural kapok inside geometric-patterned handwoven cotton.',
        noteTh:
          'หมอนขิตทรงสามเหลี่ยมฐานยาวราว 50 เซนติเมตร ทอด้วยผ้าฝ้ายลวดลายเรขาคณิตแบบอีสานและยัดไส้นุ่นแน่นกระชับสำหรับพิงหลัง',
        noteZh:
          '底边宽约 50 厘米的泰东北三角靠枕（Khit Pillow）以几何提花手工棉布包裹紧实天然木棉，支撑稳固舒适。',
      },
    ],
  },
  {
    id: 'th-019',
    category: 'thailand',
    scaleTag: 'cm',
    prompt: 'Name the pocket-sized Thai herbal menthol nasal inhaler tube or green jar carried by locals everywhere',
    promptTh: 'ชื่อสมุนไพรหอมระเหยบรรจุในกระปุกสีเขียวหรือหลอดพกพาที่เป็นของคู่กระเป๋าคนไทยแทบทุกคน',
    promptZh: '说出泰国人几乎随身携带的薄荷草本鼻通管或绿色草药鼻吸罐名称',
    answers: [
      {
        label: 'Ya Dom',
        tier: 'rare',
        sharePct: 9,
        aliases: [
          'Thai herbal inhaler',
          'Nasal inhaler',
          'ยาดม',
          'ยาดมสมุนไพร',
          'ยาดมหงส์ไทย',
          '泰式鼻通',
          '八仙筒',
          '草药鼻通',
        ],
        noteEn:
          'Measuring ~6.5 cm long, a pocket ya dom blends menthol, camphor, borneol, and dried Thai herbs into an everyday aromatic pick-me-up.',
        noteTh:
          'ยาดมพกพาขนาดยาวราว 6.5 เซนติเมตร ผสานเมนทอล การบูร พิมเสน และสมุนไพรไทยแห้ง ช่วยให้สดชื่นผ่อนคลายจนเป็นไอเทมคู่กระเป๋าคนไทย',
        noteZh:
          '长约 6.5 厘米的泰式草药鼻通（Ya Dom）融合薄荷脑、樟脑、冰片与干制草本，是泰国街头人人常备的便携提神神器。',
      },
    ],
  },
  {
    id: 'th-020',
    category: 'thailand',
    scaleTag: 'cm',
    prompt: 'Name the small sacred Thai Buddhist pendant amulet worn around the neck for protection and blessing',
    promptTh: 'ชื่อเครื่องรางขนาดเล็กที่สร้างขึ้นเป็นรูปพระพุทธเจ้าหรือพระเกจิอาจารย์ของไทย นิยมเลี่ยมกรอบห้อยคอ',
    promptZh: '说出泰国信众常镶框佩戴在颈间以祈求平安庇佑的小型佛教护身圣物名称',
    answers: [
      {
        label: 'Thai amulet',
        tier: 'deep_cut',
        sharePct: 4,
        aliases: ['Buddhist amulet', 'Phra Krueng', 'พระเครื่อง', 'พระสมเด็จ', '泰国佛牌', '佛牌'],
        noteEn:
          'Typically ~3.5 cm tall inside a protective gold or acrylic casing, a Thai phra krueng amulet is cast from sacred clay, herbs, or metal alloys.',
        noteTh:
          'พระเครื่องของไทยมีขนาดสูงราว 3.5 เซนติเมตร สร้างจากเนื้อผงพุทธคุณ ว่าน หรือโลหะมงคล นิยมเลี่ยมกรอบห้อยคอเพื่อความเป็นสิริมงคล',
        noteZh:
          '高约 3.5 厘米的泰国佛牌（Phra Krueng）常由圣土、草药粉或金属铸造并镶框佩戴，承载信仰庇佑与传统工艺。',
      },
    ],
  },
  {
    id: 'th-021',
    category: 'thailand',
    scaleTag: 'mm',
    prompt: 'Name the cupronickel-clad Thai coin worth 5 Baht featuring a nine-sided inner border',
    promptTh: 'ชื่อเหรียญกษาปณ์หมุนเวียนสีเงินขอบเฟืองของไทยที่มีมูลค่าสูงที่สุดในบรรดาเหรียญสีเงินล้วนมูลค่า 5 บาท',
    promptZh: '说出内圈呈九边形设计的泰国5泰铢银色硬币名称',
    answers: [
      {
        label: '5 Baht coin',
        tier: 'deep_cut',
        sharePct: 3.5,
        aliases: ['Five-baht coin', 'เหรียญ 5 บาท', 'เหรียญห้าบาท', '5泰铢硬币', '五泰铢硬币'],
        noteEn:
          'Measuring 24 mm in diameter with a cupronickel-clad copper core, Thailand’s 5 Baht coin carries a distinctive nine-sided inner rim.',
        noteTh:
          'เหรียญ 5 บาทมีเส้นผ่านศูนย์กลาง 24 มิลลิเมตร ไส้ทองแดงเคลือบคิวโปรนิกเกิลสีเงิน โดดเด่นด้วยขอบด้านในเป็นรูปเก้าเหลี่ยม',
        noteZh:
          '直径 24 毫米的泰国 5 泰铢硬币采用铜芯外覆白铜镀层，并在币面内圈设计有独特的九边形轮廓。',
      },
    ],
  },
  {
    id: 'th-022',
    category: 'thailand',
    scaleTag: 'mm',
    prompt: "Name Thailand's bimetallic circulating coin worth 10 Baht with a silver-colored ring and brass center",
    promptTh: 'ชื่อเหรียญกษาปณ์สองสีวงนอกสีเงินวงในสีทองที่ใช้หมุนเวียนในประเทศไทยมีมูลค่า 10 บาท',
    promptZh: '说出外银内金双色设计的泰国10泰铢流通硬币名称',
    answers: [
      {
        label: '10 Baht coin',
        tier: 'deep_cut',
        sharePct: 4,
        aliases: ['Ten-baht coin', 'เหรียญ 10 บาท', 'เหรียญสิบบาท', '10泰铢硬币', '十泰铢硬币'],
        noteEn:
          'Spanning 26 mm across, Thailand’s bimetallic 10 Baht coin pairs a cupronickel outer ring with an aluminum-bronze gold-toned core.',
        noteTh:
          'เหรียญ 10 บาทมีเส้นผ่านศูนย์กลาง 26 มิลลิเมตร ผลิตแบบสองสีโดยวงนอกเป็นคิวโปรนิกเกิลสีเงินและวงในเป็นอะลูมิเนียมบรอนซ์สีทอง',
        noteZh:
          '直径 26 毫米的泰国 10 泰铢流通硬币采用外圈白铜、内芯铝青铜的双金属双色结构，也是泰国面额最大的流通硬币。',
      },
    ],
  },
  {
    id: 'th-023',
    category: 'thailand',
    scaleTag: 'mm',
    prompt: 'Name the tiny pea-sized green berry-like eggplant commonly added to Thai green and red curries',
    promptTh: 'ชื่อเครื่องเทศทรงกลมเล็กสีเขียวอมเหลืองที่เป็นส่วนประกอบสำคัญของพริกแกงเขียวหวานและแกงเผ็ดของไทย',
    promptZh: '说出泰式绿咖喱和红咖喱中常见的豌豆大小绿色小圆茄子名称',
    answers: [
      {
        label: 'Pea eggplant',
        tier: 'krillion',
        sharePct: 1.5,
        aliases: ['Turkey berry', 'มะเขือพวง', '水茄子', '泰式小圆茄'],
        noteEn:
          'Measuring ~8 mm across, pea eggplant (makhuea phuang) bursts with a slightly bitter, earthy snap inside Thai green curries and nam prik.',
        noteTh:
          'มะเขือพวงมีขนาดผลกลมเล็กเพียงราว 8 มิลลิเมตร ให้รสขมมันเฉพาะตัวและนิยมใส่ทั้งพวงในแกงเขียวหวาน แกงเผ็ด และน้ำพริกกะปิ',
        noteZh:
          '直径约 8 毫米的泰式小圆茄（水茄子）在泰式绿咖喱、红咖喱与虾酱蘸碟中提供清脆微苦的风味点缀。',
      },
    ],
  },
  {
    id: 'th-024',
    category: 'thailand',
    scaleTag: 'mm',
    prompt: 'Name the tiny, fiery Thai chili pepper famous for packing intense heat into curries and dipping sauces',
    promptTh: 'ชื่อพริกเม็ดเล็กจิ๋วของไทยที่ขึ้นชื่อเรื่องความเผ็ดจัดจ้าน ใช้ตำน้ำพริกและโรยหน้าอาหารไทย',
    promptZh: '说出泰国料理中以极高辣度闻名的超小型辣椒名称',
    answers: [
      {
        label: "Bird's eye chili",
        tier: 'rare',
        sharePct: 10,
        aliases: [
          'Thai chili',
          'พริกขี้หนู',
          'พริกขี้หนูสวน',
          '朝天椒',
          '泰国小米辣',
          '指天椒',
        ],
        noteEn:
          'At just ~18 mm long, Thai phrik khi nu garden chilies concentrate capsaicin heat up to 100,000 Scoville units for curries and nam prik.',
        noteTh:
          'พริกขี้หนูสวนมีขนาดเล็กเพียงราว 18 มิลลิเมตร แต่อัดแน่นด้วยความเผ็ดจัดจ้านถึงระดับแสนสโควิลล์จนขาดไม่ได้ในน้ำพริกและอาหารไทย',
        noteZh:
          '长度仅约 18 毫米的泰国小米辣（指天椒）辣度可达 10 万史高维尔单位，是冬阴功与泰式蘸酱的灵魂辛料。',
      },
    ],
  },
  {
    id: 'th-025',
    category: 'thailand',
    scaleTag: 'µm',
    prompt: 'Name the lustrous natural protein fiber spun from silkworm cocoons used to weave traditional Thai textiles',
    promptTh:
      'ชื่อเส้นใยธรรมชาติสีเหลืองทองที่มีความเงางามและเหนียวนุ่ม ซึ่งผลิตจากรังไหมของหนอนไหมในภาคอีสานของไทย',
    promptZh: '说出泰国东北部从蚕茧中抽丝制成、光泽柔和的天然桑蚕丝纤维名称',
    answers: [
      {
        label: 'Thai silk fiber',
        tier: 'deep_cut',
        sharePct: 3.5,
        aliases: [
          'Silk fiber',
          'Silk filament',
          'เส้นไหม',
          'ไหมไทย',
          'ใยไหม',
          '泰丝纤维',
          '蚕丝',
          '生丝',
        ],
        noteEn:
          'Measuring ~12 µm in filament diameter, native Isan Thai silk fibers refract light through triangular prism-like cross sections for rich golden sheen.',
        noteTh:
          'เส้นไหมไทยพื้นบ้านมีขนาดเส้นใยละเอียดราว 12 ไมโครเมตร มีหน้าตัดทรงสามเหลี่ยมที่สะท้อนแสงเป็นประกายสีเหลืองทองเงางามเป็นเอกลักษณ์',
        noteZh:
          '直径约 12 微米的泰东北桑蚕丝纤维具有独特的三角形截面，能折射出柔和华丽的天然金黄光泽。',
      },
    ],
  },
];
