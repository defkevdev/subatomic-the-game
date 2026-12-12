export type QuantumRankId =
  | 'singularity'
  | 'quark_architect'
  | 'subatomic_explorer'
  | 'molecular_thinker'
  | 'observer_trapper'
  | 'macroscopic_citizen'
  | 'decoherence';

export interface QuantumRankInfo {
  id: QuantumRankId;
  titleEn: string;
  titleTh: string;
  titleZh: string;
  color: string;
  secondaryColor: string;
  emoji: string;
  topPercentTh: string;
  topPercentEn: string;
  topPercentZh: string;
  messageTh: string;
  messageEn: string;
  messageZh: string;
}

export const QUANTUM_RANKS: Record<QuantumRankId, QuantumRankInfo> = {
  singularity: {
    id: 'singularity',
    titleEn: 'THE SINGULARITY',
    titleTh: 'ผู้หยั่งรู้ระดับเอกฐาน',
    titleZh: '奇点洞察者',
    color: '#FACC15',
    secondaryColor: '#C084FC',
    emoji: '👑',
    topPercentTh: 'Top 0.1% ของผู้สังเกต',
    topPercentEn: 'Top 0.1% of Observers',
    topPercentZh: '前 0.1% 顶尖观测者',
    messageTh:
      'สมองระดับหลุมดำ! คุณมองเห็นสิ่งที่คน 99.9% บนโลกมองข้ามไปอย่างสมบูรณ์แบบ',
    messageEn:
      'Black-hole intellect! You spotted what 99.9% of observers completely overlooked.',
    messageZh:
      '黑洞级洞察力！你精准捕捉到了地球上 99.9% 的观测者都忽略的盲区。',
  },
  quark_architect: {
    id: 'quark_architect',
    titleEn: 'QUARK ARCHITECT',
    titleTh: 'สถาปนิกแห่งควาร์ก',
    titleZh: '夸克构筑师',
    color: '#F472B6',
    secondaryColor: '#EC4899',
    emoji: '⚡',
    topPercentTh: 'Top 1% ของผู้สังเกต',
    topPercentEn: 'Top 1% of Observers',
    topPercentZh: '前 1% 观测者',
    messageTh:
      'ความรู้ลึกเกินต้าน ทะลุผ่านชั้นอะตอมลงมาสู่แกนกลางสสารได้อย่างสง่างาม',
    messageEn:
      'Unstoppable depth—piercing right past atoms into the subnuclear core of matter.',
    messageZh:
      '深不可测的知识维度，轻松穿透原子壁垒直抵物质最深核心。',
  },
  subatomic_explorer: {
    id: 'subatomic_explorer',
    titleEn: 'SUBATOMIC EXPLORER',
    titleTh: 'นักสำรวจอนุภาคย่อย',
    titleZh: '亚原子探索者',
    color: '#A78BFA',
    secondaryColor: '#7C3AED',
    emoji: '⚛️',
    topPercentTh: 'Top 5% ของผู้สังเกต',
    topPercentEn: 'Top 5% of Observers',
    topPercentZh: '前 5% 观测者',
    messageTh:
      'สายลึกตัวจริง! คุณหนีจากคำตอบกระแสหลักมาได้ไกลเกินกว่าคนทั่วไปจะตามทัน',
    messageEn:
      'A true deep diver! You wandered far beyond mainstream answers into rare territory.',
    messageZh:
      '真正的深潜学者！你早已远离大众常规答案，步入常人难及的稀有领域。',
  },
  molecular_thinker: {
    id: 'molecular_thinker',
    titleEn: 'MOLECULAR THINKER',
    titleTh: 'นักคิดระดับโมเลกุล',
    titleZh: '分子思考者',
    color: '#10B981',
    secondaryColor: '#34D399',
    emoji: '🧬',
    topPercentTh: 'Top 15% ของผู้สังเกต',
    topPercentEn: 'Top 15% of Observers',
    topPercentZh: '前 15% 观测者',
    messageTh:
      'ทำได้ดีมาก เริ่มฉีกกรอบความคิดจากคนส่วนใหญ่ได้แล้ว อีกนิดเดียวจะทะลุระดับอะตอม',
    messageEn:
      'Well played! You broke away from the obvious crowd—atomic depth is right ahead.',
    messageZh:
      '表现出色！你已开始摆脱常规思维定式，距离原子层级仅一步之遥。',
  },
  observer_trapper: {
    id: 'observer_trapper',
    titleEn: 'OBSERVER TRAPPER',
    titleTh: 'ผู้ติดกับดักผู้สังเกต',
    titleZh: '观测者陷阱捕获者',
    color: '#F59E0B',
    secondaryColor: '#D97706',
    emoji: '👁️',
    topPercentTh: 'Top 40% ของผู้สังเกต',
    topPercentEn: 'Top 40% of Observers',
    topPercentZh: '前 40% 观测者',
    messageTh:
      'เกือบจะลึกแล้วเชียว! คุณพยายามเลี่ยงคำตอบพื้นฐาน แต่ดันใจตรงกับคนอื่นเยอะไปหน่อย',
    messageEn:
      'So close! You avoided the obvious first pick, only to collide with the "clever" crowd.',
    messageZh:
      '差一点就够冷门了！你成功避开了第一直觉，却和许多“同样聪明”的玩家想到了一处。',
  },
  macroscopic_citizen: {
    id: 'macroscopic_citizen',
    titleEn: 'MACROSCOPIC CITIZEN',
    titleTh: 'พลเมืองโลกมหภาค',
    titleZh: '宏观世界居民',
    color: '#38BDF8',
    secondaryColor: '#0284C7',
    emoji: '🔹',
    topPercentTh: 'Top 70% ของผู้สังเกต',
    topPercentEn: 'Top 70% of Observers',
    topPercentZh: '前 70% 观测者',
    messageTh:
      'ตอบถูกและปลอดภัย แต่เป็นคำตอบที่ใครๆ ก็นึกถึงเป็นอันดับแรก รอบหน้าลองแหวกแนวกว่านี้ดู!',
    messageEn:
      'Safe and accurate—though everyone thinks of those first. Try going bolder next run!',
    messageZh:
      '稳妥且正确——但这些往往是大家最先想到的答案。下局试着更剑走偏锋吧！',
  },
  decoherence: {
    id: 'decoherence',
    titleEn: 'DECOHERENCE',
    titleTh: 'สสารสลายตัว',
    titleZh: '量子退相干态',
    color: '#64748B',
    secondaryColor: '#475569',
    emoji: '〰️',
    topPercentTh: 'Unranked (0 pts)',
    topPercentEn: 'Unranked (0 pts)',
    topPercentZh: '未定级 (0 分)',
    messageTh:
      'สถานะควอนตัมหลุดโฟกัสไปหน่อย ไม่ต้องเสียดาย รีเซ็ตเครื่องเร่งอนุภาคแล้วเริ่มทดลองใหม่ได้เลย',
    messageEn:
      'Wavefunction lost focus this round. Reset the collider and launch a fresh experiment!',
    messageZh:
      '量子态本轮失焦了。别灰心，重置粒子对撞机开启新一轮实验吧！',
  },
};

export function getQuantumRank(totalPoints: number, promptsPlayed: number): QuantumRankInfo {
  if (promptsPlayed <= 0 || totalPoints <= 0) {
    return QUANTUM_RANKS.decoherence;
  }
  const avgPoints = totalPoints / Math.max(1, promptsPlayed);
  if (avgPoints >= 78) return QUANTUM_RANKS.singularity;
  if (avgPoints >= 62) return QUANTUM_RANKS.quark_architect;
  if (avgPoints >= 45) return QUANTUM_RANKS.subatomic_explorer;
  if (avgPoints >= 25) return QUANTUM_RANKS.molecular_thinker;
  if (avgPoints >= 14) return QUANTUM_RANKS.observer_trapper;
  return QUANTUM_RANKS.macroscopic_citizen;
}
