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
  color: string;
  secondaryColor: string;
  emoji: string;
  topPercentTh: string;
  topPercentEn: string;
  messageTh: string;
  messageEn: string;
}

export const QUANTUM_RANKS: Record<QuantumRankId, QuantumRankInfo> = {
  singularity: {
    id: 'singularity',
    titleEn: 'THE SINGULARITY',
    titleTh: 'ผู้หยั่งรู้ระดับเอกฐาน',
    color: '#FACC15',
    secondaryColor: '#C084FC',
    emoji: '👑',
    topPercentTh: 'Top 0.1% ของผู้สังเกต',
    topPercentEn: 'Top 0.1% of Observers',
    messageTh:
      'สมองระดับหลุมดำ! คุณมองเห็นสิ่งที่คน 99.9% บนโลกมองข้ามไปอย่างสมบูรณ์แบบ',
    messageEn:
      'Black-hole intellect! You spotted what 99.9% of observers completely overlooked.',
  },
  quark_architect: {
    id: 'quark_architect',
    titleEn: 'QUARK ARCHITECT',
    titleTh: 'สถาปนิกแห่งควาร์ก',
    color: '#F472B6',
    secondaryColor: '#EC4899',
    emoji: '⚡',
    topPercentTh: 'Top 1% ของผู้สังเกต',
    topPercentEn: 'Top 1% of Observers',
    messageTh:
      'ความรู้ลึกเกินต้าน ทะลุผ่านชั้นอะตอมลงมาสู่แกนกลางสสารได้อย่างสง่างาม',
    messageEn:
      'Unstoppable depth—piercing right past atoms into the subnuclear core of matter.',
  },
  subatomic_explorer: {
    id: 'subatomic_explorer',
    titleEn: 'SUBATOMIC EXPLORER',
    titleTh: 'นักสำรวจอนุภาคย่อย',
    color: '#A78BFA',
    secondaryColor: '#7C3AED',
    emoji: '⚛️',
    topPercentTh: 'Top 5% ของผู้สังเกต',
    topPercentEn: 'Top 5% of Observers',
    messageTh:
      'สายลึกตัวจริง! คุณหนีจากคำตอบกระแสหลักมาได้ไกลเกินกว่าคนทั่วไปจะตามทัน',
    messageEn:
      'A true deep diver! You wandered far beyond mainstream answers into rare territory.',
  },
  molecular_thinker: {
    id: 'molecular_thinker',
    titleEn: 'MOLECULAR THINKER',
    titleTh: 'นักคิดระดับโมเลกุล',
    color: '#10B981',
    secondaryColor: '#34D399',
    emoji: '🧬',
    topPercentTh: 'Top 15% ของผู้สังเกต',
    topPercentEn: 'Top 15% of Observers',
    messageTh:
      'ทำได้ดีมาก เริ่มฉีกกรอบความคิดจากคนส่วนใหญ่ได้แล้ว อีกนิดเดียวจะทะลุระดับอะตอม',
    messageEn:
      'Well played! You broke away from the obvious crowd—atomic depth is right ahead.',
  },
  observer_trapper: {
    id: 'observer_trapper',
    titleEn: 'OBSERVER TRAPPER',
    titleTh: 'ผู้ติดกับดักผู้สังเกต',
    color: '#F59E0B',
    secondaryColor: '#D97706',
    emoji: '👁️',
    topPercentTh: 'Top 40% ของผู้สังเกต',
    topPercentEn: 'Top 40% of Observers',
    messageTh:
      'เกือบจะลึกแล้วเชียว! คุณพยายามเลี่ยงคำตอบพื้นฐาน แต่ดันใจตรงกับคนอื่นเยอะไปหน่อย',
    messageEn:
      'So close! You avoided the obvious first pick, only to collide with the "clever" crowd.',
  },
  macroscopic_citizen: {
    id: 'macroscopic_citizen',
    titleEn: 'MACROSCOPIC CITIZEN',
    titleTh: 'พลเมืองโลกมหภาค',
    color: '#38BDF8',
    secondaryColor: '#0284C7',
    emoji: '🔹',
    topPercentTh: 'Top 70% ของผู้สังเกต',
    topPercentEn: 'Top 70% of Observers',
    messageTh:
      'ตอบถูกและปลอดภัย แต่เป็นคำตอบที่ใครๆ ก็นึกถึงเป็นอันดับแรก รอบหน้าลองแหวกแนวกว่านี้ดู!',
    messageEn:
      'Safe and accurate—though everyone thinks of those first. Try going bolder next run!',
  },
  decoherence: {
    id: 'decoherence',
    titleEn: 'DECOHERENCE',
    titleTh: 'สสารสลายตัว',
    color: '#64748B',
    secondaryColor: '#475569',
    emoji: '〰️',
    topPercentTh: 'Unranked (0 pts)',
    topPercentEn: 'Unranked (0 pts)',
    messageTh:
      'สถานะควอนตัมหลุดโฟกัสไปหน่อย ไม่ต้องเสียดาย รีเซ็ตเครื่องเร่งอนุภาคแล้วเริ่มทดลองใหม่ได้เลย',
    messageEn:
      'Wavefunction lost focus this round. Reset the collider and launch a fresh experiment!',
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
