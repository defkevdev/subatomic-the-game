import { PixelAvatarId, PixelFrameId } from '../types/game';

export type ShopItemKind = 'avatar' | 'frame';
export type ShopItemId = 'quantum_sovereign_19' | 'quantum_aureole';

export interface ShopItemDefinition {
  id: ShopItemId;
  kind: ShopItemKind;
  price: number;
  avatarId?: PixelAvatarId;
  frameId?: PixelFrameId;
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

export const SHOP_ITEM_PRICE_BY_ID: Record<ShopItemId, number> = {
  quantum_sovereign_19: 30,
  quantum_aureole: 20,
};

export const VALID_SHOP_ITEM_IDS = new Set<string>([
  'quantum_sovereign_19',
  'quantum_aureole',
]);

export const SHOP_ITEMS: ShopItemDefinition[] = [
  {
    id: 'quantum_sovereign_19',
    kind: 'avatar',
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
