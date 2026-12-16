import { MetricScaleTag, PromptCategory, TriviaPrompt } from '../types/game';

export const SCALE_DEPTH_ORDER: Record<MetricScaleTag, number> = {
  km: 0,
  m: 1,
  cm: 2,
  mm: 3,
  'µm': 4,
  nm: 5,
  subatomic: 6,
};

export interface ScaleTagMeta {
  id: MetricScaleTag;
  depth: number;
  labelEn: string;
  labelTh: string;
  labelZh: string;
  unit: string;
  comparisonEn: string;
  comparisonTh: string;
  comparisonZh: string;
  color: string;
  bgClass: string;
  borderClass: string;
  textClass: string;
}

export const SCALE_TAG_META: Record<MetricScaleTag, ScaleTagMeta> = {
  km: {
    id: 'km',
    depth: 0,
    labelEn: 'Kilometer (km)',
    labelTh: 'ระดับกิโลเมตร (km)',
    labelZh: '千米级 (km)',
    unit: 'km',
    comparisonEn: 'Planetary, geographical & continental scale (≥ 1,000 m)',
    comparisonTh: 'ขนาดระดับภูมิศาสตร์ ทวีป และเมือง (≥ 1,000 m)',
    comparisonZh: '行星、地理与大陆尺度 (≥ 1,000 m)',
    color: '#38BDF8',
    bgClass: 'bg-sky-950/80',
    borderClass: 'border-sky-500/60',
    textClass: 'text-sky-300',
  },
  m: {
    id: 'm',
    depth: 1,
    labelEn: 'Meter (m)',
    labelTh: 'ระดับเมตร (m)',
    labelZh: '米级 (m)',
    unit: 'm',
    comparisonEn: 'Human, architectural & organism scale (1 – 100 m)',
    comparisonTh: 'ขนาดระดับร่างกายมนุษย์ สถาปัตยกรรม และสัตว์ใหญ่ (1 – 100 m)',
    comparisonZh: '人类、建筑与大型生物尺度 (1 – 100 m)',
    color: '#2DD4BF',
    bgClass: 'bg-teal-950/80',
    borderClass: 'border-teal-500/60',
    textClass: 'text-teal-300',
  },
  cm: {
    id: 'cm',
    depth: 2,
    labelEn: 'Centimeter (cm)',
    labelTh: 'ระดับเซนติเมตร (cm)',
    labelZh: '厘米级 (cm)',
    unit: 'cm',
    comparisonEn: 'Handheld objects, cards, food & anatomy (1 – 10 cm)',
    comparisonTh: 'ขนาดระดับวัตถุมือถือ ไพ่ อาหาร และอวัยวะ (1 – 10 cm)',
    comparisonZh: '手持物品、卡牌、美食与器官尺度 (1 – 10 cm)',
    color: '#34D399',
    bgClass: 'bg-emerald-950/80',
    borderClass: 'border-emerald-500/60',
    textClass: 'text-emerald-300',
  },
  mm: {
    id: 'mm',
    depth: 3,
    labelEn: 'Millimeter (mm)',
    labelTh: 'ระดับมิลลิเมตร (mm)',
    labelZh: '毫米级 (mm)',
    unit: 'mm',
    comparisonEn: 'Insects, seeds, grains of sand & fine details (1 – 9 mm)',
    comparisonTh: 'ขนาดระดับแมลง เมล็ดทราย เมล็ดพืช และปลายเข็ม (1 – 9 mm)',
    comparisonZh: '昆虫、沙粒、种子与微细构造 (1 – 9 mm)',
    color: '#818CF8',
    bgClass: 'bg-indigo-950/80',
    borderClass: 'border-indigo-500/60',
    textClass: 'text-indigo-300',
  },
  'µm': {
    id: 'µm',
    depth: 4,
    labelEn: 'Micrometer (µm)',
    labelTh: 'ระดับไมโครเมตร (µm)',
    labelZh: '微米级 (µm)',
    unit: 'µm',
    comparisonEn: 'Cells, bacteria, human hair & microscopic structures (1 – 999 µm)',
    comparisonTh: 'ขนาดระดับเซลล์ แบคทีเรีย เม็ดเลือดแดง และเส้นผม (1 – 999 µm)',
    comparisonZh: '细胞、细菌、发丝与微观结构 (1 – 999 µm)',
    color: '#F472B6',
    bgClass: 'bg-pink-950/80',
    borderClass: 'border-pink-500/60',
    textClass: 'text-pink-300',
  },
  nm: {
    id: 'nm',
    depth: 5,
    labelEn: 'Nanometer (nm)',
    labelTh: 'ระดับนาโนเมตร (nm)',
    labelZh: '纳米级 (nm)',
    unit: 'nm',
    comparisonEn: 'Viruses, DNA, chemical molecules & element lattices (0.1 – 999 nm)',
    comparisonTh: 'ขนาดระดับไวรัส เกลียว DNA โมเลกุลสาร และธาตุเคมี (0.1 – 999 nm)',
    comparisonZh: '病毒、DNA 双螺旋、分子与元素晶格 (0.1 – 999 nm)',
    color: '#C084FC',
    bgClass: 'bg-purple-950/80',
    borderClass: 'border-purple-500/60',
    textClass: 'text-purple-300',
  },
  subatomic: {
    id: 'subatomic',
    depth: 6,
    labelEn: 'Subatomic / Quantum',
    labelTh: 'ระดับอนุภาคย่อยควอนตัม',
    labelZh: '亚原子 / 量子级',
    unit: 'subatomic',
    comparisonEn: 'Quarks, leptons, quantum foam & Planck singularity (< 0.1 nm)',
    comparisonTh: 'ขนาดระดับควาร์ก เลปตอน โฟตอน โฟมควอนตัม และระยะพลังค์ (< 0.1 nm)',
    comparisonZh: '夸克、轻子、量子泡沫与普朗克奇点 (< 0.1 nm)',
    color: '#FACC15',
    bgClass: 'bg-yellow-950/80',
    borderClass: 'border-yellow-500/70',
    textClass: 'text-yellow-300',
  },
};

/**
 * Explicit scale mapping for prompts in SUBATOMIC,
 * establishing a scientifically coherent depth hierarchy.
 */
export const PROMPT_SCALE_MAP: Record<string, MetricScaleTag> = {
  // === Geography (15 prompts) ===
  'geo-landlocked': 'km',
  'geo-starts-b': 'km',
  'geo-island-nations': 'km',
  'geo-us-states-m': 'km',
  'geo-capitals-not-largest': 'km',
  'geo-rivers-europe': 'km',
  'geo-asian-capitals': 'km',
  'geo-deserts': 'km',
  'geo-seas-oceans': 'km',
  'geo-world-wonders': 'm',
  'geo-south-america': 'km',
  'geo-mountain-ranges': 'km',
  'geo-eu-members': 'km',
  'geo-currencies': 'cm',
  'geo-three-word-countries': 'km',

  // === Nature (18 prompts) ===
  'nat-volcanoes': 'km',
  'nat-clouds': 'km',
  'nat-ocean-mammals': 'm',
  'nat-dinosaurs': 'm',
  'nat-trees': 'm',
  'nat-african-animals': 'm',
  'nat-sharks': 'm',
  'nat-big-cats': 'm',
  'nat-dog-breeds': 'm',
  'nat-birds-of-prey': 'm',
  'nat-flightless-birds': 'm',
  'nat-marsupials': 'm',
  'nat-snakes': 'cm',
  'nat-cephalopods': 'cm',
  'nat-nocturnal-animals': 'cm',
  'nat-flowers': 'cm',
  'nat-gemstones': 'cm',
  'nat-insects': 'mm',

  // === Science (55 prompts: 25 base/custom + 30 hard expansion) ===
  'sci_hard_01': 'km', // asteroids/comets visited by spacecraft
  'sci_hard_02': 'km', // pulsars, magnetars & neutron stars
  'sci_hard_03': 'km', // hypervelocity impact craters & astroblemes
  'sci_hard_04': 'km', // extraterrestrial volcanoes & cryovolcanoes
  'sci_hard_05': 'km', // deep oceanic trenches & subduction zones
  'sci_hard_06': 'm',  // particle detectors & underground caverns
  'sci_hard_07': 'm',  // telescope dishes & radio arrays
  'sci_hard_08': 'm',  // giant prehistoric animals exceeding 18m
  'sci_hard_09': 'm',  // space station pressurized modules (ISS/Mir)
  'sci_hard_10': 'm',  // hydrothermal vent fields & sulfide spires
  'sci_hard_11': 'cm', // classified meteorite fall specimens
  'sci_hard_12': 'cm', // laser crystals & polarizing prisms
  'sci_hard_13': 'cm', // human endocrine & neuroendocrine glands
  'sci_hard_14': 'cm', // natural radioactive uranium/thorium minerals
  'sci_hard_15': 'cm', // deep brain nuclei & cerebral chambers
  'sci_hard_16': 'mm', // micro-invertebrates under 4mm (tardigrades)
  'sci_hard_17': 'mm', // semiconductor integrated circuit die elements
  'sci_hard_18': 'mm', // auditory ossicles & acoustic inner ear structures
  'sci_hard_19': 'mm', // meteorite chondrules & primitive inclusions
  'sci_hard_20': 'mm', // physics detector sensor crystals & pixel pads
  'sci_hard_21': 'µm', // giant viruses (NCLDVs) > 0.3 µm
  'sci_hard_22': 'µm', // eukaryotic organelle sub-compartments (cristae, thylakoids)
  'sci_hard_23': 'µm', // polyextremophile bacteria & archaea
  'sci_hard_24': 'µm', // specialized CNS & retinal neurons
  'sci_hard_25': 'µm', // microscopic atmospheric aerosols & cosmic dust
  'sci_hard_26': 'nm', // multi-subunit macromolecular nanomachines
  'sci_hard_27': 'nm', // viral capsids under 90 nm
  'sci_hard_28': 'nm', // carbon allotropes & synthetic 2D nanomaterials
  'sci_hard_29': 'nm', // nucleic acid geometric dimensions & motifs
  'sci_hard_30': 'nm', // crystal systems & Bravais space lattices

  'sci_custom_02': 'km', // galaxies, nebulae, deep space
  'sci-constellations': 'km',
  'sci-planets-dwarf': 'km',
  'sci-moons-solar': 'km',
  'sci_custom_06': 'km', // atmospheric layers & mantle
  'sci-spacecraft': 'm',
  'sci_custom_10': 'm', // human scientists
  'sci-human-bones': 'cm',
  'sci-organs': 'cm',
  'sci_custom_07': 'mm', // eye & ear anatomy (cochlea, retina)
  'sci-blood-types': 'µm',
  'sci_custom_03': 'µm', // cell organelles
  'sci_custom_08': 'nm', // hormones
  'sci_custom_05': 'nm', // chemical acids & bases
  'sci_custom_01': 'nm', // periodic gas elements
  'sci-metals': 'nm',
  'sci-noble-gases': 'nm',
  'sci-one-letter-elements': 'nm',
  'sci-subatomic': 'subatomic',
  'sci_custom_09': 'subatomic', // electromagnetic & cosmic radiation
  'sci_custom_04': 'subatomic', // physics laws & equations
  'sci-math-constants': 'subatomic',
  'sci-physics-units': 'subatomic',
  'sci-programming-lang': 'subatomic',
  'sci-nobel-categories': 'subatomic',

  // === Food & Drink (15 prompts) ===
  'food-breads': 'm',
  'food-japanese-dishes': 'cm',
  'food-thai-dishes': 'cm',
  'food-pasta-shapes': 'cm',
  'food-cheeses': 'cm',
  'food-citrus': 'cm',
  'food-fruits-red': 'cm',
  'food-sushi-fish': 'cm',
  'food-ice-cream': 'cm',
  'food-cocktails': 'cm',
  'food-coffee-drinks': 'cm',
  'food-mushrooms': 'cm',
  'food-nuts': 'mm',
  'food-spices': 'mm',
  'food-tea': 'mm',

  // === Movies (7 prompts) ===
  'cul-best-picture': 'km',
  'cul-tarantino-films': 'm',
  'cul-pixar-films': 'm',
  'cul-studio-ghibli': 'm',
  'cul-james-bond-actors': 'm',
  'cul-disney-princess': 'm',
  'cul-harry-potter-houses': 'cm',

  // === Music (11 prompts) ===
  'mus-iconic-albums': 'm',
  'mus-rock-bands': 'm',
  'mus-hiphop': 'm',
  'mus-kpop-groups': 'm',
  'mus-solo-pop': 'm',
  'mus-thai-artists': 'm',
  'mus-composers': 'm',
  'cul-orchestra-instruments': 'cm',
  'cul-beatles-songs': 'cm',
  'cul-music-genres': 'cm',
  'mus-notation-terms': 'mm',

  // === Games (4 prompts) ===
  'cul-board-games': 'm',
  'cul-mario-characters': 'm',
  'cul-pokemon-gen1': 'cm',
  'his-card-games': 'cm',

  // === History (15 prompts) ===
  'his-ancient-civilizations': 'km',
  'his-world-cup-winners': 'km',
  'his-tennis-slams': 'km',
  'his-us-presidents': 'm',
  'his-olympic-sports': 'm',
  'his-martial-arts': 'm',
  'his-renaissance-artists': 'm',
  'his-knights-round-table': 'm',
  'his-greek-olympians': 'm',
  'his-norse-gods': 'm',
  'his-egyptian-gods': 'm',
  'cul-shakespeare-plays': 'cm',
  'his-inventions': 'cm',
  'his-chess-pieces': 'cm',
  'his-zodiac-signs': 'subatomic',

  // === Art & Design (9 prompts) ===
  'art-museums': 'km',
  'art-sculptures': 'm',
  'art-modern-artists': 'm',
  'art-famous-paintings': 'cm',
  'art-movements': 'cm',
  'art-mediums': 'cm',
  'cul-colors-rainbow': 'mm',
  'art-pigments': 'µm',
  'art-design-terms': 'subatomic',

  // === Substances (15 prompts) ===
  'sub-polysubstance-pairs': 'km',
  'sub-harm-reduction': 'cm',
  'sub-otc-polysubstance': 'cm',
  'sub-benzodiazepines': 'mm',
  'sub-opioids': 'mm',
  'sub-stimulants': 'mm',
  'sub-cns-depressants': 'mm',
  'sub-antidotes-treatment': 'µm',
  'sub-depressant-mix-risks': 'µm',
  'sub-cyp450-modifiers': 'nm',
  'sub-neurotransmitters': 'nm',
  'sub-serotonin-syndrome': 'nm',
  'sub-cannabinoids': 'nm',
  'sub-psychedelics': 'nm',
  'sub-dissociatives': 'subatomic',

  // === Anime (8 prompts) ===
  'ani-studios': 'km',
  'ani-mecha': 'm',
  'ani-creators': 'm',
  'ani-protagonists': 'm',
  'ani-villains': 'm',
  'ani-sports': 'm',
  'ani-shonen-series': 'cm',
  'ani-isekai': 'subatomic',

  // === Creators (8 prompts) ===
  'cre-platforms': 'km',
  'cre-mega-youtubers': 'm',
  'cre-gaming-youtubers': 'm',
  'cre-thai-creators': 'm',
  'cre-twitch-streamers': 'm',
  'cre-vtubers': 'cm',
  'cre-streaming-slang': 'mm',
  'cre-edu-tech': 'subatomic',

  // === Psychology (18 prompts) ===
  'psy-experiments': 'km',
  'psy_custom_10': 'km',
  'psy-psychologists': 'm',
  'psy-therapies': 'm',
  'psy-maslow': 'm',
  'psy-disorders': 'cm',
  'psy_custom_06': 'cm',
  'psy-big-five': 'mm',
  'psy_custom_08': 'mm',
  'psy_custom_07': 'mm',
  'psy_custom_04': 'µm',
  'psy_custom_03': 'µm',
  'psy_custom_01': 'nm',
  'psy_custom_05': 'nm',
  'psy-defense-mechanisms': 'nm',
  'psy-cognitive-biases': 'subatomic',
  'psy_custom_02': 'subatomic',
  'psy_custom_09': 'subatomic',

  // === Poker (48 prompts) ===
  'pok-tournaments': 'km',
  'pok-scale-km-01': 'km',
  'pok-scale-km-02': 'km',
  'pok-scale-km-03': 'km',
  'pok-scale-km-04': 'km',
  'pok_custom_08': 'm',
  'pok_custom_09': 'm',
  'pok-positions': 'm',
  'pok_custom_03': 'm',
  'pok-scale-m-01': 'm',
  'pok-scale-m-02': 'm',
  'pok-scale-m-03': 'm',
  'pok-scale-m-04': 'm',
  'pok-variants': 'cm',
  'pok-actions': 'cm',
  'pok_custom_01': 'cm',
  'pok_custom_06': 'cm',
  'pok_custom_07': 'cm',
  'pok_custom_02': 'cm',
  'pok-hand-ranks': 'cm',
  'pok-pros': 'cm',
  'pok-scale-cm-01': 'cm',
  'pok-scale-cm-02': 'cm',
  'pok-scale-cm-03': 'cm',
  'pok-scale-cm-04': 'cm',
  'pok-scale-cm-05': 'cm',
  'pok_custom_05': 'mm',
  'pok-slang': 'mm',
  'pok_custom_10': 'mm',
  'pok_custom_04': 'mm',
  'pok-scale-mm-01': 'mm',
  'pok-scale-mm-02': 'mm',
  'pok-scale-mm-03': 'mm',
  'pok-scale-mm-04': 'mm',
  'pok-scale-mm-05': 'mm',
  'pok-scale-µm-01': 'µm',
  'pok-scale-µm-02': 'µm',
  'pok-scale-µm-03': 'µm',
  'pok-scale-µm-04': 'µm',
  'pok-scale-nm-01': 'nm',
  'pok-scale-nm-02': 'nm',
  'pok-scale-nm-03': 'nm',
  'pok-scale-nm-04': 'nm',
  'pok-strategy-math': 'subatomic',
  'pok-scale-subatomic-01': 'subatomic',
  'pok-scale-subatomic-02': 'subatomic',
  'pok-scale-subatomic-03': 'subatomic',
  'pok-scale-subatomic-04': 'subatomic',

  // === Gambling & Casino (8 prompts) ===
  'gam-cities': 'km',
  'gam-famous-casinos': 'km',
  'gam-casino-games': 'm',
  'gam-roulette-bets': 'cm',
  'gam-sports-bets': 'cm',
  'gam-slang': 'cm',
  'gam-dice-number': 'mm',
  'gam-responsible': 'subatomic',

  // === China (28 prompts) ===
  'china-km-major-cities': 'km',
  'china-km-rivers': 'km',
  'china-km-landforms': 'km',
  'china-km-provinces': 'km',
  'china-m-landmarks': 'm',
  'china-m-dynasties': 'm',
  'china-m-historical-figures': 'm',
  'china-m-wildlife-trees': 'm',
  'china-cm-dishes': 'cm',
  'china-cm-cuisines': 'cm',
  'china-cm-instruments': 'cm',
  'china-cm-art-objects': 'cm',
  'china-mm-teas': 'mm',
  'china-mm-spices-botanicals': 'mm',
  'china-mm-inventions-mini': 'mm',
  'china-mm-writing-strokes': 'mm',
  'china-um-textiles-fibers': 'µm',
  'china-um-agriculture-crops': 'µm',
  'china-um-tcm-herbs-micro': 'µm',
  'china-um-porcelain-clay-ink': 'µm',
  'china-nm-compounds': 'nm',
  'china-nm-elements-alloys': 'nm',
  'china-nm-tea-flavor-molecules': 'nm',
  'china-nm-modern-tech': 'nm',
  'china-sub-scientists-physics': 'subatomic',
  'china-sub-philosophy-concepts': 'subatomic',
  'china-sub-five-elements-trigams': 'subatomic',
  'china-sub-math-classics': 'subatomic',

  // === Thailand (28 prompts) ===
  'thailand-km-provinces': 'km',
  'thailand-km-rivers-dams': 'km',
  'thailand-km-mountains-parks': 'km',
  'thailand-km-islands-bays': 'km',
  'thailand-m-landmarks-temples': 'm',
  'thailand-m-infrastructure': 'm',
  'thailand-m-history-kingdoms': 'm',
  'thailand-m-wildlife-trees': 'm',
  'thailand-cm-dishes': 'cm',
  'thailand-cm-desserts-fruits': 'cm',
  'thailand-cm-instruments-arts': 'cm',
  'thailand-cm-festivals-language': 'cm',
  'thailand-mm-rice-grains': 'mm',
  'thailand-mm-spices-aromatics': 'mm',
  'thailand-mm-currency-coins': 'mm',
  'thailand-mm-insects-marine': 'mm',
  'thailand-um-textiles-silk': 'µm',
  'thailand-um-herbs-botanicals': 'µm',
  'thailand-um-fermentation-microbes': 'µm',
  'thailand-um-ceramics-kilns': 'µm',
  'thailand-nm-herb-molecules': 'nm',
  'thailand-nm-minerals-alloys': 'nm',
  'thailand-nm-space-research': 'nm',
  'thailand-nm-tropical-pathogens': 'nm',
  'thailand-sub-scientists': 'subatomic',
  'thailand-sub-astronomy-time': 'subatomic',
  'thailand-sub-philosophy-concepts': 'subatomic',
  'thailand-sub-thai-phonology': 'subatomic',

  // === Tech / IT (20 prompts) ===
  'tech-km-submarine-cables': 'km',
  'tech-km-satellites': 'km',
  'tech-km-data-centers': 'km',
  'tech-m-supercomputers': 'm',
  'tech-m-datacenter-infra': 'm',
  'tech-cm-ports-connectors': 'cm',
  'tech-cm-motherboard-parts': 'cm',
  'tech-cm-storage-media': 'cm',
  'tech-mm-microcontrollers-boards': 'mm',
  'tech-mm-display-sensor': 'mm',
  'tech-mm-cpu-architectures': 'mm',
  'tech-um-operating-systems': 'µm',
  'tech-um-programming-languages': 'µm',
  'tech-um-databases-devops': 'µm',
  'tech-nm-chip-nodes-lithography': 'nm',
  'tech-nm-network-protocols': 'nm',
  'tech-nm-ai-ml-concepts': 'nm',
  'tech-sub-cybersecurity-attacks': 'subatomic',
  'tech-sub-cryptography': 'subatomic',
  'tech-sub-quantum-logic': 'subatomic',

  // === Fashion (20 prompts) ===
  'fashion-km-fashion-capitals': 'km',
  'fashion-km-textile-hubs': 'km',
  'fashion-km-fashion-events': 'km',
  'fashion-m-houses': 'm',
  'fashion-m-designers': 'm',
  'fashion-cm-trousers': 'cm',
  'fashion-cm-outerwear': 'cm',
  'fashion-cm-footwear': 'cm',
  'fashion-mm-bags': 'mm',
  'fashion-mm-watches-jewelry': 'mm',
  'fashion-mm-hardware-stitches': 'mm',
  'fashion-um-fabrics': 'µm',
  'fashion-um-weaves-knits': 'µm',
  'fashion-um-dyeing-finishing': 'µm',
  'fashion-nm-natural-fibers': 'nm',
  'fashion-nm-synthetic-membranes': 'nm',
  'fashion-nm-dyes-tanning': 'nm',
  'fashion-sub-subcultures': 'subatomic',
  'fashion-sub-couture-terms': 'subatomic',
  'fashion-sub-phenomena': 'subatomic',

  // === Everyday Objects (20 prompts) ===
  'everyday-km-home-stores': 'km',
  'everyday-km-home-utilities': 'km',
  'everyday-m-bedroom-furniture': 'm',
  'everyday-m-kitchen-appliances': 'm',
  'everyday-m-bathroom-fixtures': 'm',
  'everyday-cm-kitchen-utensils': 'cm',
  'everyday-cm-desk-stationery': 'cm',
  'everyday-cm-hand-tools': 'cm',
  'everyday-cm-cleaning-tools': 'cm',
  'everyday-mm-fasteners': 'mm',
  'everyday-mm-pen-pencil-parts': 'mm',
  'everyday-mm-electrical-parts': 'mm',
  'everyday-mm-mechanical-parts': 'mm',
  'everyday-um-household-fibers': 'µm',
  'everyday-um-kitchen-powders': 'µm',
  'everyday-um-filters-wraps': 'µm',
  'everyday-nm-household-plastics': 'nm',
  'everyday-nm-cookware-coatings': 'nm',
  'everyday-sub-cooking-heating': 'subatomic',
  'everyday-sub-household-physics': 'subatomic',

  // === Curated Specific Expansion (10 prompts) ===
  'astro-001': 'km',
  'arch-001': 'km',
  'tech-001': 'cm',
  'music-001': 'cm',
  'bio-001': 'mm',
  'everyday-101': 'mm',
  'bio-002': 'µm',
  'food-101': 'µm',
  'tech-002': 'nm',
  'science-101': 'nm',

  // === Geography Expansion (25 prompts) ===
  'geo-001': 'm',
  'geo-002': 'km',
  'geo-003': 'km',
  'geo-004': 'km',
  'geo-005': 'm',
  'geo-006': 'm',
  'geo-007': 'm',
  'geo-008': 'm',
  'geo-009': 'km',
  'geo-010': 'km',
  'geo-011': 'km',
  'geo-012': 'km',
  'geo-013': 'km',
  'geo-014': 'm',
  'geo-015': 'km',
  'geo-016': 'km',
  'geo-017': 'km',
  'geo-018': 'km',
  'geo-019': 'km',
  'geo-020': 'km',
  'geo-021': 'km',
  'geo-022': 'km',
  'geo-023': 'km',
  'geo-024': 'km',
  'geo-025': 'km',

  // === Nature & Animals Expansion (25 prompts) ===
  'nat-001': 'm',
  'nat-002': 'm',
  'nat-003': 'm',
  'nat-004': 'm',
  'nat-005': 'm',
  'nat-006': 'm',
  'nat-007': 'cm',
  'nat-008': 'cm',
  'nat-009': 'cm',
  'nat-010': 'cm',
  'nat-011': 'cm',
  'nat-012': 'cm',
  'nat-013': 'cm',
  'nat-014': 'cm',
  'nat-015': 'cm',
  'nat-016': 'cm',
  'nat-017': 'cm',
  'nat-018': 'mm',
  'nat-019': 'mm',
  'nat-020': 'cm',
  'nat-021': 'mm',
  'nat-022': 'mm',
  'nat-023': 'µm',
  'nat-024': 'µm',
  'nat-025': 'µm',

  // === Food & Drink Expansion (25 prompts) ===
  'food-001': 'cm',
  'food-002': 'cm',
  'food-003': 'cm',
  'food-004': 'cm',
  'food-005': 'cm',
  'food-006': 'cm',
  'food-007': 'cm',
  'food-008': 'cm',
  'food-009': 'cm',
  'food-010': 'cm',
  'food-011': 'cm',
  'food-012': 'mm',
  'food-013': 'mm',
  'food-014': 'mm',
  'food-015': 'mm',
  'food-016': 'mm',
  'food-017': 'mm',
  'food-018': 'mm',
  'food-019': 'mm',
  'food-020': 'mm',
  'food-021': 'µm',
  'food-022': 'µm',
  'food-023': 'µm',
  'food-024': 'µm',
  'food-025': 'nm',

  // === Movies & Cinema Expansion (25 prompts) ===
  'mov-001': 'km',
  'mov-002': 'm',
  'mov-003': 'm',
  'mov-004': 'm',
  'mov-005': 'm',
  'mov-006': 'm',
  'mov-007': 'm',
  'mov-008': 'm',
  'mov-009': 'cm',
  'mov-010': 'cm',
  'mov-011': 'cm',
  'mov-012': 'cm',
  'mov-013': 'cm',
  'mov-014': 'cm',
  'mov-015': 'cm',
  'mov-016': 'cm',
  'mov-017': 'cm',
  'mov-018': 'cm',
  'mov-019': 'cm',
  'mov-020': 'mm',
  'mov-021': 'mm',
  'mov-022': 'mm',
  'mov-023': 'mm',
  'mov-024': 'cm',
  'mov-025': 'µm',

  // === Music & Sound Expansion (25 prompts) ===
  'mus-001': 'm',
  'mus-002': 'm',
  'mus-003': 'm',
  'mus-004': 'm',
  'mus-005': 'm',
  'mus-006': 'cm',
  'mus-007': 'cm',
  'mus-008': 'cm',
  'mus-009': 'cm',
  'mus-010': 'cm',
  'mus-011': 'cm',
  'mus-012': 'cm',
  'mus-013': 'cm',
  'mus-014': 'cm',
  'mus-015': 'cm',
  'mus-016': 'cm',
  'mus-017': 'cm',
  'mus-018': 'mm',
  'mus-019': 'mm',
  'mus-020': 'mm',
  'mus-021': 'mm',
  'mus-022': 'mm',
  'mus-023': 'µm',
  'mus-024': 'µm',
  'mus-025': 'nm',

  // === Video Games & Esports Expansion (25 prompts) ===
  'gam-001': 'km',
  'gam-002': 'km',
  'gam-003': 'km',
  'gam-004': 'm',
  'gam-005': 'm',
  'gam-006': 'm',
  'gam-007': 'm',
  'gam-008': 'm',
  'gam-009': 'cm',
  'gam-010': 'cm',
  'gam-011': 'cm',
  'gam-012': 'cm',
  'gam-013': 'cm',
  'gam-014': 'cm',
  'gam-015': 'cm',
  'gam-016': 'cm',
  'gam-017': 'cm',
  'gam-018': 'mm',
  'gam-019': 'mm',
  'gam-020': 'mm',
  'gam-021': 'mm',
  'gam-022': 'mm',
  'gam-023': 'mm',
  'gam-024': 'µm',
  'gam-025': 'nm',

  // === Anime & Manga Expansion (25 prompts) ===
  'ani-001': 'km',
  'ani-002': 'km',
  'ani-003': 'm',
  'ani-004': 'm',
  'ani-005': 'm',
  'ani-006': 'm',
  'ani-007': 'm',
  'ani-008': 'm',
  'ani-009': 'm',
  'ani-010': 'cm',
  'ani-011': 'cm',
  'ani-012': 'cm',
  'ani-013': 'cm',
  'ani-014': 'cm',
  'ani-015': 'cm',
  'ani-016': 'cm',
  'ani-017': 'cm',
  'ani-018': 'cm',
  'ani-019': 'cm',
  'ani-020': 'cm',
  'ani-021': 'cm',
  'ani-022': 'mm',
  'ani-023': 'mm',
  'ani-024': 'cm',
  'ani-025': 'mm',

  // === YouTuber / Streamer Expansion (25 prompts) ===
  'yt-001': 'm',
  'yt-002': 'cm',
  'yt-003': 'cm',
  'yt-004': 'cm',
  'yt-005': 'cm',
  'yt-006': 'cm',
  'yt-007': 'cm',
  'yt-008': 'cm',
  'yt-009': 'cm',
  'yt-010': 'cm',
  'yt-011': 'cm',
  'yt-012': 'cm',
  'yt-013': 'cm',
  'yt-014': 'cm',
  'yt-015': 'cm',
  'yt-016': 'cm',
  'yt-017': 'cm',
  'yt-018': 'cm',
  'yt-019': 'cm',
  'yt-020': 'cm',
  'yt-021': 'mm',
  'yt-022': 'mm',
  'yt-023': 'mm',
  'yt-024': 'mm',
  'yt-025': 'µm',

  // === Thailand Expansion (25 prompts) ===
  'th-001': 'km',
  'th-002': 'km',
  'th-003': 'm',
  'th-004': 'm',
  'th-005': 'm',
  'th-006': 'm',
  'th-007': 'm',
  'th-008': 'm',
  'th-009': 'm',
  'th-010': 'cm',
  'th-011': 'cm',
  'th-012': 'cm',
  'th-013': 'cm',
  'th-014': 'cm',
  'th-015': 'cm',
  'th-016': 'cm',
  'th-017': 'cm',
  'th-018': 'cm',
  'th-019': 'cm',
  'th-020': 'cm',
  'th-021': 'mm',
  'th-022': 'mm',
  'th-023': 'mm',
  'th-024': 'mm',
  'th-025': 'µm',
};

/**
 * Returns the metric scale tag for a trivia prompt.
 */
export function getPromptScale(prompt: TriviaPrompt): MetricScaleTag {
  if (prompt.scaleTag) return prompt.scaleTag;
  return PROMPT_SCALE_MAP[prompt.id] ?? 'm';
}

/**
 * Returns integer scale depth (0 = km, 1 = m, 2 = cm, 3 = mm, 4 = µm, 5 = nm, 6 = subatomic).
 */
export function getPromptScaleDepth(prompt: TriviaPrompt): number {
  const tag = getPromptScale(prompt);
  return SCALE_DEPTH_ORDER[tag] ?? 1;
}

/**
 * Helper to shuffle an array immutably.
 */
export function shufflePrompts<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Sorts an array of prompts so that their scale depths strictly progress
 * from macroscopic (km, m, cm) down to microscopic / subatomic (mm, µm, nm, subatomic).
 * Prompts at the same depth are randomized among themselves to keep runs varied.
 */
export function sortPromptsByScaleProgression(prompts: TriviaPrompt[]): TriviaPrompt[] {
  // Group by scale depth (0..6)
  const buckets: Record<number, TriviaPrompt[]> = {
    0: [],
    1: [],
    2: [],
    3: [],
    4: [],
    5: [],
    6: [],
  };

  prompts.forEach((p) => {
    const depth = getPromptScaleDepth(p);
    buckets[depth].push(p);
  });

  // Shuffle within each bucket to avoid deterministic ordering among same-scale questions
  const result: TriviaPrompt[] = [];
  for (let d = 0; d <= 6; d++) {
    if (buckets[d].length > 0) {
      result.push(...shufflePrompts(buckets[d]));
    }
  }

  return result;
}
