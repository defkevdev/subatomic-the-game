import { Language } from '../types/game';

export interface TrilingualNote {
  en: string;
  th: string;
  zh: string;
}

/**
 * Curated trilingual trivia notes for iconic static answers across SUBATOMIC.
 * Keys are normalized entity labels (lowercase) or `${promptId}::${normalizedLabel}` for prompt-specific context.
 * Strictly zero emojis, 1-2 concise sentences connecting the entity to the topic and physical scale.
 */
export const CURATED_ANSWER_NOTES: Record<string, TrilingualNote> = {
  // === Subatomic, Quantum & Physics ===
  electron: {
    en: 'An elementary negatively charged lepton orbiting atomic nuclei with a rest mass 1,836 times lighter than a proton.',
    th: 'เลปตอนพื้นฐานที่มีประจุลบ โคจรรอบนิวเคลียสของอะตอมและมีมวลน้อยกว่าโปรตอนถึง 1,836 เท่า',
    zh: '带负电的基本轻子，围绕原子核运动，其静止质量仅为质子的约 1/1836。',
  },
  proton: {
    en: 'A positively charged baryon composed of two up quarks and one down quark, defining an element’s atomic number at ~0.84 fm.',
    th: 'แบริออนประจุบวกที่ประกอบด้วยควาร์กอัพ 2 ตัวและดาวน์ 1 ตัว เป็นตัวกำหนดเลขอะตอมของธาตุที่ขนาดราว 0.84 เฟมโตเมตร',
    zh: '由两个上夸克和一个下夸克组成的带正电重子，半径约 0.84 飞米，决定了元素的原子序数。',
  },
  neutron: {
    en: 'An electrically neutral nucleon made of one up and two down quarks that stabilizes atomic nuclei against proton repulsion.',
    th: 'นิวคลีออนไร้ประจุที่ประกอบด้วยควาร์กอัพ 1 ตัวและดาวน์ 2 ตัว ทำหน้าที่ช่วยยึดนิวเคลียสให้เสถียรต้านแรงผลักของโปรตอน',
    zh: '由一个上夸克和两个下夸克组成的电中性核子，负责抵消质子间斥力并维持原子核稳定。',
  },
  photon: {
    en: 'The massless gauge boson carrying electromagnetic force, traveling at 299,792,458 m/s in vacuum as quantized light.',
    th: 'เกจโบซอนไร้ มวลที่เป็นพาหะของแรงแม่เหล็กไฟฟ้า เคลื่อนที่ด้วยความเร็วแสงคงที่ในสุญญากาศในฐานะควอนตัมของแสง',
    zh: '传递电磁相互作用的无质量规范玻色子，在真空中始终以约 30 万公里每秒的光速传播。',
  },
  quark: {
    en: 'A fundamental fermion confined inside hadrons by the strong force; comes in six flavors and carries fractional electric charge.',
    th: 'เฟอร์มิออนพื้นฐานที่ถูกกักขังอยู่ในแฮดรอนด้วยแรงนิวเคลียร์อย่างเข้ม มี 6 รสชาติและมีประจุไฟฟ้าเป็นเศษส่วน',
    zh: '受强核力禁闭在强子内部的基本费米子，共有六种“味”，并带有分数电荷。',
  },
  'higgs boson': {
    en: 'The scalar quantum excitation of the Higgs field discovered at CERN in 2012, giving elementary particles their mass.',
    th: 'ควอนตัมของสนามฮิกส์ที่ถูกค้นพบที่ CERN ในปี 2012 ซึ่งเป็นกลไกที่ทำให้อนุภาคมูลฐานต่างๆ มีมวล',
    zh: '2012 年在欧洲核子研究中心发现的希格斯场量子激发，赋予基本粒子以静止质量。',
  },
  gluon: {
    en: 'The massless carrier of the strong nuclear force that binds quarks together inside protons and neutrons.',
    th: 'โบซอนไร้มวลที่เป็นพาหะของแรงนิวเคลียร์อย่างเข้ม ทำหน้าที่ยึดเหนี่ยวควาร์กไว้ด้วยกันภายในโปรตอนและนิวตรอน',
    zh: '传递强相互作用的无质量玻色子，像胶水一样将夸克牢牢束缚在质子和中子内部。',
  },
  neutrino: {
    en: 'An ultra-light neutral lepton that interacts only via gravity and the weak force, passing through Earth by the trillions every second.',
    th: 'เลปตอนไร้ประจุที่มีมวลน้อยมากจนแทบไม่ทำอันตรกิริยากับสสาร สามารถพุ่งทะลุโลกได้หลายล้านล้านอนุภาคต่อวินาที',
    zh: '极轻的电中性轻子，仅参与弱相互作用和引力，每秒有数万亿个毫无阻碍地穿透地球。',
  },
  muon: {
    en: 'A second-generation lepton identical to the electron in charge but ~207 times heavier, decaying in just 2.2 microseconds.',
    th: 'เลปตอนรุ่นที่สองที่มีประจุเหมือนอิเล็กตรอนแต่หนักกว่าถึง 207 เท่า และสลายตัวภายในเวลาเพียง 2.2 ไมโครวินาที',
    zh: '第二代带负电轻子，性质与电子相似但质量约为电子的 207 倍，平均寿命仅 2.2 微秒。',
  },
  positron: {
    en: 'The antimatter counterpart of the electron carrying +1 electric charge; annihilates with an electron into gamma photons.',
    th: 'ปฏิอนุภาคของอิเล็กตรอนที่มีประจุบวก +1 เมื่อชนกับอิเล็กตรอนจะเกิดการประลัยกลายเป็นโฟตอนรังสีแกมมา',
    zh: '电子的反物质对应粒子，带正电荷；与电子相遇时会发生湮灭并释放出高能伽马光子。',
  },

  // === Science: Nanometer, Micrometer & Millimeter ===
  graphene: {
    en: 'A single-atom-thick 2D honeycomb lattice of carbon ~0.34 nm thin, roughly 200 times stronger than structural steel.',
    th: 'แผ่นคาร์บอน 2 มิติรูปรังผึ้งหนาเพียง 1 อะตอม (~0.34 นาโนเมตร) แต่แข็งแกร่งกว่าเหล็กกล้าถึงราว 200 เท่า',
    zh: '仅单原子厚（约 0.34 纳米）的二维碳蜂窝晶格，强度却达到结构钢的约 200 倍。',
  },
  buckyball: {
    en: 'Buckminsterfullerene (C60), a soccer-ball-shaped hollow carbon cage ~0.7 nm wide discovered during laser vaporization experiments.',
    th: 'ฟูลเลอรีน C60 โมเลกุลคาร์บอนทรงกลวงคล้ายลูกฟุตบอลขนาดราว 0.7 นาโนเมตร',
    zh: '富勒烯 C60 分子，是由 60 个碳原子构成的直径约 0.7 纳米的中空足球状纳米笼。',
  },
  'carbon nanotube': {
    en: 'A rolled cylindrical sheet of graphene 1–2 nm wide exhibiting extraordinary tensile strength and ballistic electrical conductivity.',
    th: 'ท่อนาโนคาร์บอนที่ม้วนจากแผ่นกราฟีน มีเส้นผ่านศูนย์กลาง 1–2 นาโนเมตรและนำไฟฟ้าได้ยอดเยี่ยม',
    zh: '由石墨烯卷曲而成的直径仅 1–2 纳米的中空圆筒结构，兼具超高抗拉强度与优异导电性。',
  },
  ribosome: {
    en: 'A ~25 nm RNA-protein nanomachine present in every living cell that translates mRNA codons into polypeptide chains.',
    th: 'เครื่องจักรระดับนาโน (~25 นาโนเมตร) จาก RNA และโปรตีนที่คอยถอดรหัส mRNA เพื่อสังเคราะห์โปรตีนในทุกเซลล์สิ่งมีชีวิต',
    zh: '存在于所有活细胞中的约 25 纳米核糖核蛋白复合体，负责将 mRNA 密码子翻译为多肽链。',
  },
  'atp synthase': {
    en: 'A ~10 nm rotary molecular motor embedded in membranes that spins to synthesize ATP, the energy currency of life.',
    th: 'มอเตอร์ชีวโมเลกุลแบบหมุนขนาดราว 10 นาโนเมตรที่สร้างพลังงาน ATP ให้กับเซลล์สิ่งมีชีวิต',
    zh: '镶嵌在生物膜上的约 10 纳米旋转分子马达，利用质子梯度驱动旋转并合成生命能量货币 ATP。',
  },
  mimivirus: {
    en: 'A giant virus (~750 nm) larger than many bacteria that carries over 1,000 genes and mimics microbes under a microscope.',
    th: 'ไวรัสยักษ์ขนาดราว 750 นาโนเมตรที่ใหญ่กว่าแบคทีเรียหลายชนิดและมียีนมากกว่า 1,000 ยีน',
    zh: '直径达约 750 纳米的巨型病毒，体型比许多细菌还大，并携带超过一千个基因。',
  },
  tardigrade: {
    en: 'A ~0.5 mm water bear capable of cryptobiosis, surviving extreme radiation, vacuum of space, and temperatures near absolute zero.',
    th: 'หมีน้ำขนาดราว 0.5 มิลลิเมตรที่จำศีลทนต่อรังสี สุญญากาศอวกาศ และอุณหภูมิใกล้ศูนย์สัมบูรณ์ได้',
    zh: '体长约 0.5 毫米的水熊虫，能通过隐生状态耐受强辐射、太空真空与接近绝对零度的极端环境。',
  },
  nucleus: {
    en: 'The ~5–10 µm membrane-bound command center of eukaryotic cells housing chromosomal DNA and coordinating transcription.',
    th: 'ศูนย์บัญชาการของเซลล์ยูคาริโอตขนาดราว 5–10 ไมโครเมตรที่เก็บรักษาสารพันธุกรรม DNA',
    zh: '真核细胞中直径约 5–10 微米的双层膜结构，储存着基因组 DNA 并统筹转录调控。',
  },
  mitochondria: {
    en: 'Double-membraned organelles (~1–2 µm) with their own circular DNA that evolved from ancient endosymbiotic bacteria to generate ATP.',
    th: 'ออร์แกเนลล์ขนาด 1–2 ไมโครเมตรที่มี DNA ของตัวเอง เชื่อว่าวิวัฒนาการมาจากแบคทีเรียโบราณเพื่อผลิตพลังงาน ATP',
    zh: '长约 1–2 微米的双层膜细胞器，拥有独立的环状 DNA，负责有氧呼吸并产生绝大多数 ATP。',
  },

  // === Science: Periodic Elements & Chemistry ===
  hydrogen: {
    en: 'Element 1 (H), the lightest and most abundant element in the universe, fueling stars via nuclear fusion.',
    th: 'ธาตุลำดับที่ 1 (H) ที่เบาและมีมากที่สุดในเอกภพ เป็นเชื้อเพลิงหลักในปฏิกิริยาฟิวชันของดาวฤกษ์',
    zh: '1 号元素（H），宇宙中最轻且丰度最高的元素，是恒星核聚变的核心燃料。',
  },
  oxygen: {
    en: 'Element 8 (O), making up ~21% of Earth’s atmosphere and nearly half the mass of Earth’s crust in silicate rocks.',
    th: 'ธาตุลำดับที่ 8 (O) คิดเป็นราว 21% ของบรรยากาศโลกและเกือบครึ่งหนึ่งของมวลเปลือกโลก',
    zh: '8 号元素（O），约占地球大气的 21%，并以氧化物形式构成了地壳近一半的质量。',
  },
  carbon: {
    en: 'Element 6 (C), capable of forming four stable covalent bonds to create the backbone of all organic molecules and diamond lattices.',
    th: 'ธาตุลำดับที่ 6 (C) ที่สร้างพันธะโคเวเลนต์ได้ 4 แขน เป็นโครงสร้างหลักของสารอินทรีย์และโครงผลึกเพชร',
    zh: '6 号元素（C），凭借四个价电子形成稳固共价键，构成了所有有机生命分子与金刚石的骨架。',
  },
  helium: {
    en: 'A monatomic noble gas (He) first detected in the Sun’s spectrum before being found on Earth; boils at just 4.2 K.',
    th: 'แก๊สมีสกุลอะตอมเดี่ยว (He) ที่ถูกค้นพบจากสเปกตรัมของดวงอาทิตย์ก่อนจะพบบนโลก มีจุดเดือดต่ำเพียง 4.2 เคลวิน',
    zh: '单原子惰性气体（He），最早通过太阳光谱被发现，沸点低至仅 4.2 开尔文。',
  },
  neon: {
    en: 'Noble gas (Ne) with atomic number 10 that emits intense reddish-orange light when ionized inside high-voltage discharge tubes.',
    th: 'แก๊สมีสกุลเลขอะตอม 10 (Ne) ที่เปล่งแสงสีส้มแดงเจิดจ้าเมื่อถูกกระตุ้นด้วยไฟฟ้าแรงสูง',
    zh: '10 号惰性气体元素（Ne），在高压放电管中电离时会发出醒目的橙红色辉光。',
  },
  argon: {
    en: 'The third-most abundant gas in Earth’s dry atmosphere (~0.93%), widely used as an inert shield in welding and lab gloveboxes.',
    th: 'แก๊สที่มีมากเป็นอันดับ 3 ในบรรยากาศโลก (ราว 0.93%) นิยมใช้เป็นแก๊สเฉื่อยป้องกันปฏิกิริยาในงานเชื่อมและห้องแล็บ',
    zh: '地球干燥大气中含量第三高的气体（约 0.93%），常作为惰性保护气用于焊接与实验操作箱。',
  },
  krypton: {
    en: 'A heavy noble gas (Kr) used in high-speed flash photography and once used to define the meter via its orange spectral line.',
    th: 'แก๊สมีสกุลมวลหนัก (Kr) ที่เคยใช้เส้นสเปกตรัมสีส้มของมันเป็นมาตรฐานนิยามความยาว 1 เมตร',
    zh: '重惰性气体元素（Kr），其橙红色光谱线曾被国际计量大会用来精确定义“米”的长度标准。',
  },

  // === Science: Cosmic, Planetary & Macro (km / m) ===
  halley: {
    en: 'A ~15 km dark, peanut-shaped short-period comet returning every 75–76 years, imaged up close by ESA’s Giotto probe in 1986.',
    th: 'ดาวหางคาบสั้นขนาดราว 15 กม. ที่โคจรกลับมาให้เห็นทุก 75–76 ปี และถูกยาน Giotto สำรวจระยะใกล้ในปี 1986',
    zh: '回归周期约 75–76 年的著名短周期彗星，直径约 15 公里，1986 年由欧洲乔托号近距离拍摄。',
  },
  bennu: {
    en: 'A ~490-meter rubble-pile carbonaceous asteroid sampled by NASA’s OSIRIS-REx mission, returning primordial solar system dust in 2023.',
    th: 'ดาวเคราะห์น้อยคาร์บอนทรงลูกข่างขนาดราว 490 เมตร ที่ยาน OSIRIS-REx เก็บตัวอย่างฝุ่นยุคกำเนิดระบบสุริยะกลับสู่โลก',
    zh: '直径约 490 米的碳质碎石堆小行星，NASA 冥王号探测器从中采集并带回了太阳系早期原始样本。',
  },
  ryugu: {
    en: 'A ~900-meter diamond-shaped asteroid visited by JAXA’s Hayabusa2, containing amino acids and water-bearing minerals.',
    th: 'ดาวเคราะห์น้อยทรงเพชรขนาดราว 900 เมตร ที่ยาน Hayabusa2 เก็บตัวอย่างมาพบกรดอะมิโนและแร่ที่มีน้ำเป็นองค์ประกอบ',
    zh: '直径约 900 米的钻石形小行星，日本隼鸟 2 号从中带回的样本中检出了氨基酸与含水矿物。',
  },
  'crab pulsar': {
    en: 'A ~20 km neutron star spinning 30 times per second at the heart of the Crab Nebula, formed by the recorded supernova of 1054 AD.',
    th: 'ดาวนิวตรอนขนาดราว 20 กม. ที่หมุนรอบตัวเอง 30 รอบต่อวินาทีใจกลางเนบิวลาปู กำเนิดจากซูเปอร์โนวาปี ค.ศ. 1054',
    zh: '位于蟹状星云中心的直径约 20 公里中子星，每秒自转约 30 圈，源自公元 1054 年的超新星爆发。',
  },
  chicxulub: {
    en: 'A ~180 km buried impact crater under Mexico’s Yucatán Peninsula caused by the asteroid strike 66 million years ago.',
    th: 'หลุมอุกกาบาตขนาดยักษ์กว้างราว 180 กม. ใต้คาบสมุทรยูกาตันที่ทำให้เกิดการสูญพันธุ์ของไดโนเสาร์เมื่อ 66 ล้านปีก่อน',
    zh: '位于墨西哥尤卡坦半岛的直径约 180 公里陨石撞击坑，约 6600 万年前的那次撞击导致了非鸟恐龙灭绝。',
  },
  'olympus mons': {
    en: 'The tallest volcano in the Solar System on Mars, rising ~21.9 km high and spanning ~600 km across.',
    th: 'ภูเขาไฟที่สูงที่สุดในระบบสุริยะบนดาวอังคาร สูงราว 21.9 กม. และมีฐานกว้างถึงประมาณ 600 กม.',
    zh: '火星上的太阳系最高火山，海拔高达约 21.9 公里，底部直径宽达约 600 公里。',
  },
  'mariana trench': {
    en: 'The deepest oceanic trench on Earth, plunging to ~10,984 meters at Challenger Deep in the western Pacific.',
    th: 'ร่องลึกก้นสมุทรที่ลึกที่สุดในโลกในมหาสมุทรแปซิฟิก ลึกถึงราว 10,984 เมตร ณ จุดแชลเลนเจอร์ดีป',
    zh: '地球海洋最深处，位于西太平洋，其挑战者深渊最大深度约 10,984 米。',
  },
  'milky way': {
    en: 'Our barred spiral home galaxy spanning roughly 105,700 light-years across and containing 100–400 billion stars.',
    th: 'ดาราจักรชนิดก้นหอยมีคานอันเป็นบ้านของระบบสุริยะ กว้างราว 105,700 ปีแสงและมีดาวฤกษ์กว่าแสนล้านดวง',
    zh: '人类所在的棒旋星系，直径约 10.57 万光年，包含约 1000 至 4000 亿颗恒星。',
  },
  'andromeda galaxy': {
    en: 'M31, the nearest major spiral galaxy to the Milky Way at ~2.5 million light-years away, on a 4.5-billion-year collision course.',
    th: 'ดาราจักร M31 ที่อยู่ใกล้ทางช้างเผือกที่สุดในระยะ 2.5 ล้านปีแสง และกำลังเคลื่อนเข้าหากันอย่างช้าๆ',
    zh: 'M31 仙女座星系，距离银河系约 250 万光年，是距我们最近的大型旋涡星系。',
  },

  // === Geography ===
  switzerland: {
    en: 'A landlocked Alpine federation bordered by five European nations, spanning ~41,285 sq km and home to CERN.',
    th: 'ประเทศไร้ทางออกสู่ทะเลกลางเทือกเขาแอลป์ ล้อมรอบด้วย 5 ประเทศในยุโรปและเป็นที่ตั้งขององค์กร CERN',
    zh: '位于阿尔卑斯山脉腹地的内陆联邦制国家，被五个欧洲国家环绕，也是欧洲核子研究中心 CERN 所在地。',
  },
  austria: {
    en: 'A mountainous Central European landlocked republic spanning the Eastern Alps, famed for Vienna and classical music heritage.',
    th: 'สาธารณรัฐไร้ทางออกสู่ทะเลในยุโรปกลางที่ทอดยาวตามแนวเทือกเขาแอลป์ตะวันออก',
    zh: '地处中欧阿尔卑斯山东段的内陆国家，国土多山，以维也纳与古典音乐传统闻名于世。',
  },
  bolivia: {
    en: 'A high-altitude landlocked South American country spanning the Andes and Salar de Uyuni, the world’s largest salt flat.',
    th: 'ประเทศไร้ทางออกสู่ทะเลในอเมริกาใต้ที่ครอบคลุมเทือกเขาแอนดีสและทะเลเกลือซาลาร์เดออูยูนีที่ใหญ่ที่สุดในโลก',
    zh: '南美洲著名的内陆高原国家，境内拥有安第斯山脉与世界最大的乌尤尼盐沼。',
  },
  nepal: {
    en: 'A landlocked Himalayan nation containing eight of the world’s ten highest peaks, including Mount Everest.',
    th: 'ประเทศไร้ทางออกสู่ทะเลในเทือกเขาหิมาลัย ซึ่งเป็นที่ตั้งของ 8 ใน 10 ยอดเขาที่สูงที่สุดในโลก',
    zh: '喜马拉雅山脉南麓的内陆国家，世界十大高峰中有八座（含珠穆朗玛峰）位于其境内或边境。',
  },
  bhutan: {
    en: 'A landlocked Himalayan kingdom famous for measuring Gross National Happiness and maintaining carbon-negative forest cover.',
    th: 'ราชอาณาจักรกลางหิมาลัยที่ไม่มีทางออกสู่ทะเล โดดเด่นเรื่องดัชนีความสุขมวลรวมและพื้นที่ป่าที่ดูดซับคาร์บอนสุทธิเป็นลบ',
    zh: '喜马拉雅山东段的内陆王国，以“国民幸福总值”理念及极高森林覆盖率著称。',
  },
  laos: {
    en: 'The only landlocked country in Southeast Asia, bisected for nearly 1,900 km by the Mekong River.',
    th: 'ประเทศเดียวในเอเชียตะวันออกเฉียงใต้ที่ไม่มีทางออกสู่ทะเล โดยมีแม่น้ำโขงไหลผ่านเป็นเส้นเลือดใหญ่ยาวเกือบ 1,900 กม.',
    zh: '东南亚唯一的内陆国家，湄公河在其境内与边境流经近 1900 公里。',
  },
  brazil: {
    en: 'South America’s largest nation (~8.5 million sq km), encompassing ~60% of the Amazon rainforest.',
    th: 'ประเทศขนาดใหญ่ที่สุดในอเมริกาใต้ (~8.5 ล้าน ตร.กม.) และครอบคลุมพื้นที่ป่าแอมะซอนราว 60%',
    zh: '南美洲面积最大的国家（约 851 万平方公里），境内涵盖了约 60% 的亚马逊热带雨林。',
  },
  japan: {
    en: 'An East Asian archipelago of 14,125 islands along the Pacific Ring of Fire, anchored by Honshu, Hokkaido, Kyushu, and Shikoku.',
    th: 'ประเทศหมู่เกาะในเอเชียตะวันออกบนแนววงแหวนแห่งไฟ ประกอบด้วยเกาะหลัก 4 เกาะและเกาะน้อยใหญ่กว่าหมื่นเกาะ',
    zh: '位于环太平洋火山地震带的东亚群岛国家，由本州、北海道、九州、四国等一万四千余座岛屿组成。',
  },
  iceland: {
    en: 'A volcanic North Atlantic island nation sitting directly atop the Mid-Atlantic Ridge, powered largely by geothermal energy.',
    th: 'ประเทศเกาะภูเขาไฟกลางมหาสมุทรแอตแลนติกเหนือที่ตั้งคร่อมแนวสันเขากลางสมุทรและใช้พลังงานความร้อนใต้พิภพเป็นหลัก',
    zh: '横跨大西洋中脊的北欧火山岛国，凭借地热与水力实现了极高比例的清洁能源自给。',
  },
  sahara: {
    en: 'The largest hot desert on Earth at ~9.2 million sq km, spanning eleven North African nations across roughly 4,800 km.',
    th: 'ทะเลทรายร้อนที่ใหญ่ที่สุดในโลก กินพื้นที่ราว 9.2 ล้าน ตร.กม. พาดผ่าน 11 ประเทศในแอฟริกาเหนือ',
    zh: '地球上面积最大的热带沙漠，面积约 920 万平方公里，横贯北非十一个国家。',
  },
  tokyo: {
    en: 'Japan’s capital on Tokyo Bay, forming the center of the world’s most populous metropolitan area (~37 million people).',
    th: 'เมืองหลวงของญี่ปุ่นริมอ่าวโตเกียว ซึ่งเป็นศูนย์กลางของเขตมหานครที่มีประชากรมากที่สุดในโลก',
    zh: '日本首都，坐落于东京湾畔，构成了世界人口规模最大的都会区核心。',
  },
  bangkok: {
    en: 'Thailand’s capital straddling the Chao Phraya River delta, holding the world’s longest ceremonial city name.',
    th: 'เมืองหลวงของไทยบนที่ราบลุ่มปากแม่น้ำเจ้าพระยา และเป็นเจ้าของชื่อเมืองพิธีการที่ยาวที่สุดในโลก',
    zh: '泰国首都，位于湄南河三角洲两岸，其完整皇家礼仪名称为世界最长的城市名。',
  },

  // === China Pack ===
  beijing: {
    en: 'China’s northern capital for over 800 years across the Yuan, Ming, and Qing dynasties, anchored by the Forbidden City.',
    th: 'เมืองหลวงทางตอนเหนือของจีนที่มีประวัติศาสตร์ยาวนานกว่า 800 ปี ตั้งแต่สมัยราชวงศ์หยวน หมิง และชิง',
    zh: '历经元、明、清三代的八百余年古都，以中轴线与紫禁城为核心的中国政治文化中心。',
  },
  shanghai: {
    en: 'A coastal megacity at the mouth of the Yangtze River Delta and home to the world’s busiest container port.',
    th: 'มหานครชายฝั่งบริเวณปากแม่น้ำแยงซีเกียง และเป็นที่ตั้งของท่าเรือตู้คอนเทนเนอร์ที่คับคั่งที่สุดในโลก',
    zh: '地处长江入海口的国际化大都市，拥有全球吞吐量第一的集装箱港口。',
  },
  'hong kong': {
    en: 'A Special Administrative Region on the Pearl River Delta comprising Hong Kong Island, Kowloon, and over 260 outlying islands.',
    th: 'เขตบริหารพิเศษบริเวณปากแม่น้ำไข่มุก ประกอบด้วยเกาะฮ่องกง เกาลูน และเกาะบริวารกว่า 260 แห่ง',
    zh: '位于珠江口东侧的特别行政区，由香港岛、九龙及新界和 260 余座离岛组成。',
  },
  'yangtze river': {
    en: 'Asia’s longest river (~6,300 km), flowing from the Tibetan Plateau down to Shanghai and sustaining nearly a third of China’s population.',
    th: 'แม่น้ำสายยาวที่สุดในเอเชีย (ราว 6,300 กม.) ไหลจากที่ราบสูงทิเบตสู่นครเซี่ยงไฮ้',
    zh: '亚洲第一长河（全长约 6300 公里），发源于青藏高原并最终在崇明岛附近注入东海。',
  },
  'yellow river': {
    en: 'The ~5,464 km cradle of ancient Chinese civilization, named for the golden-yellow silt carried from the Loess Plateau.',
    th: 'แม่น้ำสายสำคัญยาวราว 5,464 กม. อู่ข้าวอู่น้ำแห่งอารยธรรมจีนโบราณ ได้ชื่อมาจากตะกอนดินเหลืองที่พัดพามา',
    zh: '全长约 5464 公里、流经黄土高原并携带大量泥沙的中华文明母亲河。',
  },
  'great wall of china': {
    en: 'An ancient fortification network spanning over 21,000 km across northern China built across multiple dynasties from the Warring States to the Ming.',
    th: 'แนวปราการโบราณความยาวรวมกว่า 21,000 กม. ที่ก่อสร้างต่อเนื่องหลายราชวงศ์เพื่อป้องกันพรมแดนทางเหนือ',
    zh: '跨越战国至明代、总长度超过 2.1 万公里的中国古代北方军事防御工程体系。',
  },
  'forbidden city': {
    en: 'The 72-hectare imperial palace complex of the Ming and Qing dynasties in central Beijing, containing 980 surviving buildings.',
    th: 'พระราชวังต้องห้ามใจกลางกรุงปักกิ่ง ครอบคลุมพื้นที่ 72 เฮกตาร์และมีอาคารโบราณหลงเหลืออยู่ 980 หลัง',
    zh: '位于北京中轴线中心的明清两代皇家宫殿，占地约 72 万平方米，现存古建筑约 980 座。',
  },
  'terracotta army': {
    en: 'Over 8,000 life-sized clay warriors buried near Xi’an to guard Emperor Qin Shi Huang in the afterlife, discovered in 1974.',
    th: 'กองทัพทหารดินเผาขนาดเท่าคนจริงกว่า 8,000 นายใกล้เมืองซีอาน สร้างขึ้นเพื่อพิทักษ์สุสานจิ๋นซีฮ่องเต้',
    zh: '1974 年在西安临潼发现的秦始皇陵陪葬坑，包含八千余件神态各异的真人比例陶俑。',
  },
  artemisinin: {
    en: 'An antimalarial sesquiterpene lactone (~282 Da, ~1 nm) isolated from sweet wormwood by Tu Youyou, earning the 2015 Nobel Prize.',
    th: 'สารต้านมาลาเรียระดับนาโนเมตร (Qinghaosu) ที่ถูโยวโยวสกัดได้จากชิงเฮา จนคว้ารางวัลโนเบลปี 2015',
    zh: '屠呦呦从青蒿中成功提取的抗疟疾倍半萜内酯分子（尺度约 1 纳米），于 2015 年获诺贝尔奖。',
  },
  'chen-ning yang': {
    en: 'Theoretical physicist who co-proposed parity violation in weak interactions (1957 Nobel) and co-created Yang-Mills gauge theory.',
    th: 'นักฟิสิกส์ทฤษฎีผู้ร่วมเสนอการละเมิดสมมาตรพาริตี (โนเบลปี 1957) และผู้ร่วมสร้างทฤษฎีเกจ Yang-Mills',
    zh: '著名理论物理学家，因与李政道共同提出弱相互作用宇称不守恒获 1957 年诺贝尔物理学奖，并创立杨-米尔斯规范场论。',
  },
  'yin and yang': {
    en: 'A foundational Chinese philosophical principle describing how seemingly opposite cosmic forces are interconnected and mutually generating.',
    th: 'หลักปรัชญาจีนโบราณที่อธิบายว่าขั้วตรงข้ามในธรรมชาติล้วนพึ่งพา อาศัย และแปรเปลี่ยนเป็นกันและกัน',
    zh: '中国古代哲学核心概念，揭示自然界对立双方相互依存、消长转化的统一规律。',
  },

  // === Nature ===
  penguin: {
    en: 'Flightless aquatic birds with dense solid bones and flipper-like wings engineered for high-speed underwater swimming.',
    th: 'นกทะเลที่บินไม่ได้ มีกระดูกหนาแน่นและปีกที่วิวัฒนาการเป็นครีบสำหรับว่ายน้ำด้วยความเร็วสูง',
    zh: '适应海洋生活的不会飞的鸟类，演化出高密度骨骼与桨状鳍肢以利水下高速潜游。',
  },
  ostrich: {
    en: 'The tallest and heaviest living bird (~2.7 m), capable of sprinting at 70 km/h across African savannas.',
    th: 'นกที่สูงและหนักที่สุดในโลก (ราว 2.7 เมตร) สามารถวิ่งเร็วได้ถึง 70 กม./ชม. บนทุ่งหญ้าสะวันนา',
    zh: '现存体型最大、奔跑最快的鸟类，身高可达约 2.7 米，冲刺时速可达 70 公里。',
  },
  dolphin: {
    en: 'Highly social toothed whales that navigate and hunt using high-frequency biological sonar (echolocation).',
    th: 'สัตว์เลี้ยงลูกด้วยนมกลุ่มวาฬมีฟันที่สื่อสารและล่าเหยื่อด้วยคลื่นโซนาร์ชีวภาพความถี่สูง',
    zh: '高度社会化的齿鲸类海洋哺乳动物，擅长利用高频回声定位系统在水中导航与捕猎。',
  },
  diamond: {
    en: 'A metastable carbon allotrope arranged in a rigid tetrahedral crystal lattice, scoring 10 on the Mohs hardness scale.',
    th: 'อัญรูปของคาร์บอนที่จัดเรียงตัวเป็นโครงผลึกทรงสี่หน้าอย่างหนาแน่น มีความแข็งระดับ 10 ตามมาตราโมห์ส',
    zh: '碳原子以正四面体共价晶格排列而成的矿物，摩氏硬度达到最高等级 10。',
  },
  'tyrannosaurus rex': {
    en: 'A ~12-meter Late Cretaceous apex theropod wielding one of the strongest bite forces of any terrestrial animal.',
    th: 'ไดโนเสาร์นักล่าปลายยุคครีเทเชียสยาวราว 12 เมตร ที่มีแรงกัดรุนแรงที่สุดชนิดหนึ่งบนบก',
    zh: '白垩纪末期的顶级掠食性兽脚类恐龙，体长约 12 米，拥有陆生动物中最惊人的咬合力之一。',
  },

  // === Food, History, Psychology, Substances, Anime, Poker ===
  'pad thai': {
    en: 'A stir-fried rice noodle dish balancing tamarind sourness, palm sugar sweetness, and fish sauce umami.',
    th: 'ก๋วยเตี๋ยวผัดเอกลักษณ์ไทยที่ผสานรสเปรี้ยวจากมะขาม หวานจากน้ำตาลมะพร้าว และเค็มอูมามิจากน้ำปลาอย่างลงตัว',
    zh: '经典泰式炒河粉，巧妙融合了罗望子的酸、椰糖的甜与鱼露的鲜香风味。',
  },
  sushi: {
    en: 'A Japanese culinary tradition centered on vinegared rice (shari) paired with fresh seafood or seasonal toppings.',
    th: 'อาหารญี่ปุ่นดั้งเดิมที่เน้นข้าวปรุงรสน้ำส้มสายชู (ชาริ) คู่กับปลาดิบหรือวัตถุดิบตามฤดูกาล',
    zh: '以醋饭（舍利）为核心、搭配鲜鱼海产或时令食材的日本经典料理形式。',
  },
  'sigmund freud': {
    en: 'Austrian neurologist who founded psychoanalysis, mapping the unconscious mind into the id, ego, and superego.',
    th: 'นักประสาทวิทยาชาวออสเตรียผู้ก่อตั้งศาสตร์จิตวิเคราะห์ และจำแนกโครงสร้างจิตใจเป็น Id, Ego และ Superego',
    zh: '奥地利神经学家与精神分析学派创始人，提出了潜意识理论以及本我、自我、超我的人格结构模型。',
  },
  'confirmation bias': {
    en: 'The cognitive tendency to search for, interpret, and recall information in ways that confirm pre-existing beliefs.',
    th: 'อคติทางความคิดที่ทำให้สมองเลือกเปิดรับ ตีความ และจดจำข้อมูลที่สนับสนุนความเชื่อเดิมของตนเอง',
    zh: '人们倾向于寻找、解释和记忆那些能够印证自己既有信念的信息的认知偏差。',
  },
  dopamine: {
    en: 'A catecholamine neurotransmitter (~153 Da, sub-nanometer) driving motivation, reward prediction error, and motor control.',
    th: 'สารสื่อประสาทกลุ่มคาเทโคลามีนขนาดระดับซับนาโนเมตร ที่มีบทบาทหลักด้านแรงจูงใจ ระบบรางวัล และการควบคุมการเคลื่อนไหว',
    zh: '分子尺度不足 1 纳米的儿茶酚胺类神经递质，核心调控动机预期、奖赏机制与运动控制。',
  },
  serotonin: {
    en: '5-hydroxytryptamine (5-HT), a monoamine neurotransmitter regulating mood, sleep cycles, and gut motility.',
    th: 'สารสื่อประสาท 5-HT ที่ควบคุมอารมณ์ วงจรการนอนหลับ และการทำงานของระบบทางเดินอาหาร',
    zh: '5-羟色胺（5-HT），广泛调控情绪稳定、睡眠节律与肠道蠕动的重要单胺类神经递质。',
  },
  'royal flush': {
    en: 'The rarest 5-card poker hand (10-J-Q-K-A of the same suit), occurring with odds of 1 in 649,740 in a 5-card deal.',
    th: 'ไพ่ชุดใหญ่ที่สุดในโป๊กเกอร์ (10-J-Q-K-A ดอกเดียวกัน) มีโอกาสจั่วได้ตรงๆ เพียง 1 ใน 649,740',
    zh: '德州扑克中最高牌型（同花色的 10-J-Q-K-A），五张牌直接发出的概率仅约 649,740 分之一。',
  },
  'studio ghibli': {
    en: 'The Tokyo animation studio co-founded in 1985 by Hayao Miyazaki and Isao Takahata, renowned for hand-drawn worlds.',
    th: 'สตูดิโอแอนิเมชันระดับตำนานในโตเกียวที่ร่วมก่อตั้งในปี 1985 โดยฮายาโอะ มิยาซากิ และอิซาโอะ ทาคาฮาตะ',
    zh: '1985 年由宫崎骏、高畑勋与铃木敏夫在东京联合创立的动画工作室，以精致手绘美学闻名全球。',
  },

  // === Thailand Pack ===
  'chiang mai': {
    en: 'Founded in 1296 as the capital of the Lanna Kingdom, ringed by northern mountains and an ancient brick moat.',
    th: 'เมืองศูนย์กลางล้านนาที่สถาปนาขึ้นในปี พ.ศ. 1839 โดดเด่นด้วยคูเมืองโบราณและทิวเขาทางภาคเหนือของไทย',
    zh: '建于 1296 年的兰纳王国故都，至今保留着护城河与古城墙遗址，是泰北重要的文化中心。',
  },
  phuket: {
    en: 'Thailand’s largest island (~543 sq km) in the Andaman Sea, linked to the mainland by the Sarasin Bridge.',
    th: 'เกาะขนาดใหญ่ที่สุดของประเทศไทย (~543 ตร.กม.) ในทะเลอันดามัน เชื่อมต่อกับแผ่นดินใหญ่ด้วยสะพานสารสิน',
    zh: '泰国安达曼海面积最大的岛屿（约 543 平方公里），通过跨海大桥与本土相连，历史上海上锡矿贸易兴盛。',
  },
  'chao phraya river': {
    en: 'Thailand’s central ~372 km arterial river formed where the Ping and Nan rivers merge at Nakhon Sawan.',
    th: 'แม่น้ำสายหลักภาคกลางยาวราว 372 กม. เกิดจากการบรรจบกันของแม่น้ำปิงและแม่น้ำน่านที่ปากน้ำโพ จังหวัดนครสวรรค์',
    zh: '发源于那空沙旺宾河与难河交汇处的泰国母亲河，全长约 372 公里并穿流曼谷注入泰国湾。',
  },
  'bhumibol dam': {
    en: 'Thailand’s tallest concrete arch-gravity dam (154 m high) spanning the Ping River in Tak Province since 1964.',
    th: 'เขื่อนคอนกรีตรูปโค้งที่สูงที่สุดของไทย (154 เมตร) กั้นแม่น้ำปิงที่จังหวัดตาก เริ่มใช้งานตั้งแต่ปี พ.ศ. 2507',
    zh: '位于达府、横跨宾河的泰国最高混凝土拱坝（高 154 米），自 1964 年起承担水电与防洪枢纽职能。',
  },
  'doi inthanon': {
    en: 'Thailand’s highest peak at 2,565 meters in Chiang Mai, forming the southernmost spur of the Himalayan foothills.',
    th: 'ยอดเขาที่สูงที่สุดในประเทศไทย (2,565 เมตร) ในจังหวัดเชียงใหม่ เป็นส่วนปลายสุดของแนวเทือกเขาหิมาลัย',
    zh: '泰国最高峰，海拔 2,565 米，坐落于清迈府，属于喜马拉雅山脉余脉南端的高山云雾带。',
  },
  'khao yai national park': {
    en: 'Established in 1962 as Thailand’s first national park, spanning ~2,168 sq km of UNESCO-listed Dong Phayayen forest.',
    th: 'อุทยานแห่งชาติแห่งแรกของไทยที่ตั้งขึ้นในปี พ.ศ. 2505 ครอบคลุมผืนป่ามรดกโลกกว่า 2,168 ตร.กม.',
    zh: '1962 年设立的泰国首个国家公园，面积约 2,168 平方公里，现为联合国教科文组织世界自然遗产。',
  },
  'koh samui': {
    en: 'Thailand’s second-largest island (~228.7 sq km) in the Gulf of Thailand, historically renowned for coconut groves.',
    th: 'เกาะขนาดใหญ่เป็นอันดับ 2 ของไทย (~228.7 ตร.กม.) ในอ่าวไทย โดดเด่นด้วยสวนมะพร้าวและแนวปะการังรอบเกาะ',
    zh: '泰国湾内面积仅次于普吉岛的第二大岛（约 228.7 平方公里），曾以椰林种植和渔业闻名。',
  },
  'wat phra kaew': {
    en: 'The Temple of the Emerald Buddha inside Bangkok’s Grand Palace, built in 1782 to enshrine Thailand’s most sacred jadeite icon.',
    th: 'พระอารามหลวงในพระบรมมหาราชวังที่สร้างขึ้นปี พ.ศ. 2325 เพื่อประดิษฐานพระแก้วมรกตคู่บ้านคู่เมือง',
    zh: '建于 1782 年的曼谷大皇宫内皇家寺院，供奉着用整块翡翠雕琢而成的泰国国宝玉佛像。',
  },
  'wat arun': {
    en: 'Bangkok’s riverside Temple of Dawn, famous for its ~70-meter Khmer-style central prang inlaid with porcelain shards.',
    th: 'วัดอรุณราชวรารามริมแม่น้ำเจ้าพระยา โดดเด่นด้วยพระปรางค์สูงราว 70 เมตรที่ประดับด้วยกระเบื้องเคลือบและเครื่องถ้วย',
    zh: '矗立于湄南河西岸的黎明寺，其约 70 米高的高棉式主塔以各色瓷片与贝壳镶嵌装饰闻名。',
  },
  'ayutthaya kingdom': {
    en: 'A Siamese empire flourishing from 1351 to 1767 across an island confluence of three rivers, once among Asia’s largest trading cities.',
    th: 'อาณาจักรสยามที่รุ่งเรืองยาวนานถึง 417 ปี (พ.ศ. 1893–2310) บนเกาะเมืองที่มีแม่น้ำสามสายล้อมรอบ',
    zh: '1351 至 1767 年间统治暹罗的强盛王朝，建都于三河交汇的河心岛，曾是亚洲最繁华的国际商港之一。',
  },
  'sukhothai kingdom': {
    en: 'The 13th-century northern Siamese kingdom credited with developing the early Thai script and classic walking Buddha bronzes.',
    th: 'อาณาจักรไทยยุคต้นในศตวรรษที่ 13–15 แหล่งกำเนิดอักษรไทยสมัยพ่อขุนรามคำแหงและศิลปะพระพุทธรูปปางลีลา',
    zh: '十三世纪兴起的暹罗早期王朝，兰甘亨大帝在此创制早期泰文字母并奠定了古典素可泰艺术风格。',
  },
  'suvarnabhumi airport': {
    en: 'Bangkok’s primary international hub opened in 2006, featuring a 132-meter air traffic control tower and steel-glass concourse.',
    th: 'ท่าอากาศยานนานาชาติหลักของไทยที่เปิดให้บริการปี 2549 โดดเด่นด้วยโครงสร้างหลังคาเหล็กและหอบังคับการบินสูง 132 เมตร',
    zh: '2006 年启用的曼谷国际航空枢纽，拥有独特的悬索玻璃航站楼与高达 132 米的航空管制塔台。',
  },
  'tom yum kung': {
    en: 'Hot-and-sour Thai prawn soup infused with lemongrass, galangal, kaffir lime leaves, and bird’s eye chili.',
    th: 'ต้มยำกุ้งรสเผ็ดเปรี้ยวหอมสมุนไพรไทย ทั้งตะไคร้ ข่า ใบมะกรูด และพริกขี้หนู จนเป็นมรดกภูมิปัญญาทางวัฒนธรรม',
    zh: '以香茅、南姜、青柠叶和辣椒炖煮的泰式酸辣虾汤，已列入联合国非物质文化遗产代表作名录。',
  },
  'som tam': {
    en: 'Northeastern Thai green papaya salad pounded in a clay mortar to marry lime, chili, palm sugar, and fish sauce.',
    th: 'อาหารอีสานยอดนิยมที่ใช้สากตำมะละกอดิบในครกให้เข้ากับน้ำปลา มะนาว พริก และน้ำตาลปี๊บจนกลมกล่อม',
    zh: '源自泰东北的青木瓜沙拉，在陶臼中将青木瓜丝与青柠、辣椒、鱼露和椰糖捣拌入味。',
  },
  'khao soi': {
    en: 'A northern Thai Lanna noodle dish pairing wheat egg noodles in rich coconut curry broth with crispy fried noodle topping.',
    th: 'ก๋วยเตี๋ยวแกงกะทิสูตรล้านนาที่ผสานเส้นบะหมี่นุ่มในน้ำแกงเข้มข้นเข้ากับเส้นทอดกรอบด้านบน',
    zh: '泰北兰纳风味咖喱面，将煮熟的蛋面浸泡在椰奶香料咖喱汤中，再撒上金黄酥脆的炸面条。',
  },
  'muay thai': {
    en: 'Thailand’s traditional martial art of eight limbs, utilizing fists, elbows, knees, and shins alongside ceremonial Wai Kru.',
    th: 'ศิลปะการต่อสู้ประจำชาติไทยที่ใช้หมัด เท้า เข่า ศอก ทั้ง 8 อาวุธ พร้อมประเพณีไหว้ครูก่อนการชก',
    zh: '被称为“八肢艺术”的泰国传统搏击术，综合运用拳、肘、膝、胫攻击，并在赛前保留拜师舞传统。',
  },
  khon: {
    en: 'Classical Thai masked dance-drama performing episodes of the Ramakien with ornate gilded crowns and live Piphat ensembles.',
    th: 'นาฏศิลป์ชั้นสูงของไทยที่แสดงเรื่องรามเกียรติ์ผ่านท่วงท่ารำ สวมหัวโขน และบรรเลงด้วยวงปี่พาทย์',
    zh: '融合舞蹈、皮帕特传统乐队与精雕金面具的泰国古典宫廷舞剧，常演绎史诗《拉玛坚》篇章。',
  },
  'jasmine rice': {
    en: 'Khao Hom Mali, Thailand’s fragrant long-grain rice (~7 mm kernel) prized for its 2-acetyl-1-pyrroline pandan-like aroma.',
    th: 'ข้าวหอมมะลิไทยเมล็ดเรียวยาวราว 7 มม. ที่มีกลิ่นหอมเฉพาะตัวคล้ายใบเตยจากสารระเหย 2-acetyl-1-pyrroline',
    zh: '泰国茉莉香米（长度约 7 毫米），因富含呈香物质 2-乙酰基-1-吡咯啉而散发出天然斑兰叶清香。',
  },
  'thai silk': {
    en: 'Hand-reeled fibroin yarn (~10–14 µm filament) produced by Bombyx mori silkworms in northeastern Thailand, famed for subtle two-tone sheen.',
    th: 'เส้นใยโปรตีนไฟโบรอินขนาดราว 10–14 ไมโครเมตรจากตัวไหมภาคอีสานที่ขึ้นชื่อเรื่องความเงางามเหลือบสี',
    zh: '产自泰国东北部的手工缫制天然蚕丝，单根丝纤维直径约 10–14 微米，经纬交织呈独特双色光泽。',
  },
  mudmee: {
    en: 'Traditional Thai ikat weaving where bundled silk weft threads are resist-dyed before weaving to form intricate geometric motifs.',
    th: 'เทคนิคการมัดและย้อมเส้นไหมทีละส่วนก่อนนำไปทอเป็นลวดลายเรขาคณิตหรือลายสัตว์อันวิจิตรแบบอีสาน',
    zh: '泰式传统扎染经纬织锦工艺，先将丝线捆扎分色浸染，再按精准对位织出几何与祥瑞纹样。',
  },
  'fah talai jone': {
    en: 'Andrographis paniculata, a bitter Thai medicinal herb rich in labdane diterpenoids used in traditional respiratory formulas.',
    th: 'ฟ้าทะลายโจร สมุนไพรรสขมจัดที่มีสารสำคัญแอนโดรกราโฟไลด์ ใช้บรรเทาอาการไข้และทางเดินหายใจในตำรับยาไทย',
    zh: '穿心莲的泰语俗称，富含二萜内酯化合物，在泰国传统草药体系中广泛用于退热与呼吸道调理。',
  },
  sangkhalok: {
    en: 'High-fired celadon and underglaze stoneware produced at Sukhothai and Si Satchanalai kilns from the 13th to 16th centuries.',
    th: 'เครื่องถ้วยชามสังคโลกเคลือบสีเขียวไข่กาจากเตาเผายุคสุโขทัยและศรีสัชนาลัยที่ส่งออกข้ามทวีปทางเรือ',
    zh: '13 至 16 世纪素可泰与西萨查那莱窑烧制的著名高温青釉与釉下彩石胎瓷，曾大量远销东南亚与东亚。',
  },
  capsaicin: {
    en: 'The lipophilic vanilloid alkaloid (~305 Da, ~1 nm) in Thai bird’s eye chilies that triggers TRPV1 heat receptors.',
    th: 'สารอัลคาลอยด์ขนาดระดับนาโนเมตรในพริกขี้หนูที่จับกับตัวรับ TRPV1 จนทำให้เกิดความรู้สึกเผ็ดร้อน',
    zh: '存在于泰国朝天椒中的脂溶性香草酰胺生物碱（尺度约 1 纳米），能激活人体 TRPV1 热痛觉受体。',
  },
  curcumin: {
    en: 'A bright yellow polyphenolic pigment (~368 Da) extracted from turmeric rhizomes, forming a cornerstone of Thai curries and salves.',
    th: 'สารโพลีฟีนอลสีเหลืองทองระดับนาโนเมตรในเหง้าขมิ้นชันที่ให้สีสันและฤทธิ์ต้านการอักเสบในเครื่องแกงไทย',
    zh: '从姜黄根茎提取的金黄色多酚类纳米级分子，既是泰式咖喱的核心色素，也具有抗炎活性。',
  },
  andrographolide: {
    en: 'A ~350 Da labdane diterpene lactone concentrated in Fah Talai Jone leaves, responsible for its intense bitterness and bioactivity.',
    th: 'สารแลบเดนไดเทอร์พีนแลกโทนขนาดระดับนาโนเมตรที่เป็นสารออกฤทธิ์หลักและให้รสขมในใบฟ้าทะลายโจร',
    zh: '穿心莲叶中含量最高的二萜内酯分子（分子量约 350 道尔顿），也是其极苦味与生物活性的核心来源。',
  },
  theos: {
    en: 'Thailand’s first Earth observation satellite (Thaichote), launched in 2008 into an 822 km sun-synchronous orbit.',
    th: 'ดาวเทียมสำรวจทรัพยากรธรรมชาติดวงแรกของไทย (ไทยโชต) โคจรที่ความสูง 822 กิโลเมตรตั้งแต่ปี 2551',
    zh: '泰国首颗地球观测卫星（又名 Thaichote），于 2008 年发射并运行在 822 公里太阳同步轨道。',
  },
  'siam photon': {
    en: 'Thailand’s 1.2 GeV electron synchrotron in Nakhon Ratchasima generating intense ultraviolet and X-ray beams for nanoscale research.',
    th: 'เครื่องกำเนิดแสงซินโครตรอนพลังงาน 1.2 GeV ที่จังหวัดนครราชสีมา ใช้สำรวจโครงสร้างสสารระดับอะตอมและนาโน',
    zh: '位于呵叻府的 1.2 GeV 泰国同步辐射光源装置，可产生高亮度紫外与 X 射线束用于纳米与原子结构解析。',
  },
  'king mongkut': {
    en: 'King Rama IV, hailed as the Father of Thai Science after accurately calculating the 18 August 1868 total solar eclipse.',
    th: 'พระบาทสมเด็จพระจอมเกล้าเจ้าอยู่หัว พระบิดาแห่งวิทยาศาสตร์ไทย ผู้ทรงคำนวณสุริยุปราคาเต็มดวง ณ หว้ากอ ปี 2411 ได้อย่างแม่นยำ',
    zh: '暹罗拉玛四世国王，因精准推算出 1868 年 8 月 18 日华哥日全食轨迹与时刻而被尊为“泰国科学之父”。',
  },
  'sufficiency economy': {
    en: 'A Thai philosophy of development grounded in moderation, reasonableness, and resilience against external shocks.',
    th: 'ปรัชญาเศรษฐกิจพอเพียงที่ยึดหลักความพอประมาณ ความมีเหตุผล และการสร้างภูมิคุ้มกันที่ดีต่อการเปลี่ยนแปลง',
    zh: '强调适度节制、理性规划与构建抗风险韧性的泰国本土发展哲学理念。',
  },
};

export function normalizeNoteLookupKey(text: string): string {
  return text
    .toLowerCase()
    .replace(/[’'`]/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

export function lookupCuratedAnswerNote(
  promptId: string,
  label: string,
  language: Language
): string | undefined {
  const normLabel = normalizeNoteLookupKey(label);
  if (!normLabel) return undefined;

  const promptSpecific = CURATED_ANSWER_NOTES[`${promptId}::${normLabel}`];
  if (promptSpecific) {
    return promptSpecific[language] || promptSpecific.en;
  }

  const globalEntry = CURATED_ANSWER_NOTES[normLabel];
  if (globalEntry) {
    return globalEntry[language] || globalEntry.en;
  }

  return undefined;
}
