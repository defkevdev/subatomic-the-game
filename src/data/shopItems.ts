import { PixelAvatarId, PixelFrameId, ResearcherTitleId } from '../types/game';

export type ShopItemKind = 'avatar' | 'frame' | 'title';
export type ShopItemTier = 'exclusive' | 'limited';
export type ShopItemId = 'quantum_sovereign_19' | 'quantum_aureole' | 'chaos_void';

export interface ShopItemDefinition {
  id: ShopItemId;
  kind: ShopItemKind;
  tier?: ShopItemTier;
  price: number;
  avatarId?: PixelAvatarId;
  frameId?: PixelFrameId;
  titleId?: ResearcherTitleId;
  nameTh: string;
  nameEn: string;
  nameZh: string;
  subtitleTh: string;
  subtitleEn: string;
  subtitleZh: string;
  descTh: string;
  descEn: string;
  descZh: string;
}

export const SHOP_AVATAR_ID: PixelAvatarId = 'quantum_sovereign_19';
export const SHOP_FRAME_ID: PixelFrameId = 'quantum_aureole';
export const SHOP_TITLE_ID: ResearcherTitleId = 'chaos_void';

export const CHRISTMAS_AVATAR_ID = 'christmas_santa_avatar' as const;
export const CHRISTMAS_FRAME_ID = 'christmas_candy_frame' as const;
export const CHRISTMAS_TITLE_ID = 'christmas_2027_title' as const;

export type ChristmasPackItemId =
  | 'christmas_santa_avatar'
  | 'christmas_candy_frame'
  | 'christmas_2027_title';

export const CHRISTMAS_PACK_ITEM_IDS: readonly ChristmasPackItemId[] = [
  'christmas_santa_avatar',
  'christmas_candy_frame',
  'christmas_2027_title',
] as const;

export const SHOP_ITEM_PRICE_BY_ID: Record<ShopItemId, number> = {
  quantum_sovereign_19: 30,
  quantum_aureole: 20,
  chaos_void: 33,
};

export const VALID_SHOP_ITEM_IDS = new Set<string>([
  'quantum_sovereign_19',
  'quantum_aureole',
  'chaos_void',
]);

export const VALID_OWNED_ITEM_IDS = new Set<string>([
  ...VALID_SHOP_ITEM_IDS,
  ...CHRISTMAS_PACK_ITEM_IDS,
]);

export const SHOP_ITEMS: ShopItemDefinition[] = [
  {
    id: 'chaos_void',
    kind: 'title',
    tier: 'limited',
    price: 33,
    titleId: 'chaos_void',
    nameTh: 'โกลาหลแห่งความว่างเปล่า',
    nameEn: 'THE CHAOS VOID',
    nameZh: '混沌虚空',
    subtitleTh: 'สกินฉายาลิมิเต็ดธีม The Matrix',
    subtitleEn: 'Limited Matrix Title Skin',
    subtitleZh: '限定矩阵代码称号皮肤',
    descTh: 'ฉายาพิเศษระดับ Limited Edition พร้อมม่านรหัส Matrix เขียวมรกต-ดำ และคลื่นแฟลร์เรืองแสงทะลุมิติ',
    descEn: 'Limited Edition title forged in emerald-black Matrix code rain, scanlines, and pulsing dimensional flares.',
    descZh: 'Limited Edition 限量称号，附带翠绿黑矩阵代码雨幕、扫描线与高能脉冲耀斑特效。',
  },
  {
    id: 'quantum_sovereign_19',
    kind: 'avatar',
    tier: 'exclusive',
    price: 30,
    avatarId: 'quantum_sovereign_19',
    nameTh: 'ราชันย์เอกภพควอนตัม',
    nameEn: 'Quantum Sovereign',
    nameZh: '量子至尊',
    subtitleTh: 'Avatar พิเศษระดับพรีเมียม',
    subtitleEn: 'Exclusive Premium Avatar',
    subtitleZh: '典藏限定量子头像',
    descTh: 'ตัวตนแห่งผู้พิทักษ์เอกฐานในชุดเกราะออบซิเดียนขลิบทองคำ พร้อมกระบังแสงควอนตัมเรืองรอง',
    descEn: 'Ascended obsidian-and-gold guardian clad in a radiant quantum singularity visor.',
    descZh: '身披黑曜金甲与聚变光棱护目镜的高维量子至尊化身。',
  },
  {
    id: 'quantum_aureole',
    kind: 'frame',
    tier: 'exclusive',
    price: 20,
    frameId: 'quantum_aureole',
    nameTh: 'กรอบออร่าควอนตัมทองคำ',
    nameEn: 'Quantum Aureole',
    nameZh: '量子金辉御环',
    subtitleTh: 'กรอบโปรไฟล์พิเศษระดับพรีเมียม',
    subtitleEn: 'Exclusive Premium Frame',
    subtitleZh: '典藏限定金辉边框',
    descTh: 'กรอบแกะสลักทองคำบริสุทธิ์ผสานอัญมณีควอนตัมสีฟ้า พร้อมวงแหวนแสงชีพจรนุ่มนวล',
    descEn: 'Gilded filigree frame inlaid with cyan quantum crests and a calm luminous aura.',
    descZh: '纯金雕纹搭配青蓝量子菱晶徽记，环绕柔和脉冲光晕。',
  },
];
