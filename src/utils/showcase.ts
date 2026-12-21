import {
  AchievementBranch,
  AchievementId,
  ApexTrophyId,
  Language,
  ResearcherProfile,
  TrophyId,
} from '../types/game';
import {
  ACHIEVEMENTS,
  ALL_TROPHY_ORDER,
  APEX_TROPHIES,
  isApexTrophyId,
  isApexTrophyUnlocked,
  isMilestoneTrophyId,
  isMilestoneTrophyUnlocked,
  MILESTONE_TROPHIES,
} from './progression';
import { QUANTUM_RANKS, QuantumRankId } from './quantumRank';

export interface ShowcaseItemMeta {
  id: string;
  kind: 'trophy' | 'achievement';
  titleEn: string;
  titleTh: string;
  titleZh: string;
  shortTitleEn: string;
  shortTitleTh: string;
  shortTitleZh: string;
  descEn: string;
  descTh: string;
  descZh: string;
  accentColor: string;
  rarityTagEn: string;
  rarityTagTh: string;
  rarityTagZh: string;
  trophyId?: TrophyId;
  achievementId?: AchievementId;
  branch?: AchievementBranch;
}

export function isTrophyUnlocked(trophyId: TrophyId, profile: ResearcherProfile): boolean {
  if (isApexTrophyId(trophyId)) {
    return isApexTrophyUnlocked(trophyId, profile);
  }
  if (isMilestoneTrophyId(trophyId)) {
    return isMilestoneTrophyUnlocked(trophyId, profile);
  }
  return profile.unlockedRanks.includes(trophyId);
}

export function isAchievementUnlocked(achId: AchievementId, profile: ResearcherProfile): boolean {
  if (profile.unlockedAchievements?.includes(achId)) return true;
  const match = ACHIEVEMENTS.find((a) => a.id === achId);
  return match ? match.isConditionMet(profile) : false;
}

export function isShowcaseItemUnlocked(id: string, profile: ResearcherProfile): boolean {
  if (ALL_TROPHY_ORDER.includes(id as TrophyId)) {
    return isTrophyUnlocked(id as TrophyId, profile);
  }
  const ach = ACHIEVEMENTS.find((a) => a.id === id);
  if (ach) {
    return isAchievementUnlocked(ach.id, profile);
  }
  return false;
}

export function getShowcaseItemMeta(id: string): ShowcaseItemMeta | null {
  // Check Trophies first
  if (ALL_TROPHY_ORDER.includes(id as TrophyId)) {
    const trophyId = id as TrophyId;
    if (isApexTrophyId(trophyId)) {
      const meta = APEX_TROPHIES[trophyId];
      return {
        id,
        kind: 'trophy',
        titleEn: meta.titleEn,
        titleTh: meta.titleTh,
        titleZh: meta.titleZh,
        shortTitleEn: meta.titleEn.replace('THE ', ''),
        shortTitleTh: meta.titleTh,
        shortTitleZh: meta.titleZh,
        descEn: meta.descEn,
        descTh: meta.descTh,
        descZh: meta.descZh,
        accentColor: meta.color,
        rarityTagEn: 'APEX',
        rarityTagTh: 'เกียรติยศสูงสุด',
        rarityTagZh: '巅峰荣誉',
        trophyId,
      };
    } else if (isMilestoneTrophyId(trophyId)) {
      const meta = MILESTONE_TROPHIES[trophyId];
      const isApex = meta.badge === 'APEX';
      return {
        id,
        kind: 'trophy',
        titleEn: meta.titleEn,
        titleTh: meta.titleTh,
        titleZh: meta.titleZh,
        shortTitleEn: meta.titleEn,
        shortTitleTh: meta.titleTh,
        shortTitleZh: meta.titleZh,
        descEn: meta.descEn,
        descTh: meta.descTh,
        descZh: meta.descZh,
        accentColor: meta.color,
        rarityTagEn: isApex ? 'APEX' : 'RANK',
        rarityTagTh: isApex ? 'เกียรติยศสูงสุด' : 'แรงก์ควอนตัม',
        rarityTagZh: isApex ? '巅峰荣誉' : '量子段位',
        trophyId,
      };
    } else {
      const rankMeta = QUANTUM_RANKS[trophyId as QuantumRankId];
      if (rankMeta) {
        return {
          id,
          kind: 'trophy',
          titleEn: rankMeta.titleEn,
          titleTh: rankMeta.titleTh,
          titleZh: rankMeta.titleZh,
          shortTitleEn: rankMeta.titleEn.replace('THE ', ''),
          shortTitleTh: rankMeta.titleTh,
          shortTitleZh: rankMeta.titleZh,
          descEn: rankMeta.messageEn,
          descTh: rankMeta.messageTh,
          descZh: rankMeta.messageZh,
          accentColor: rankMeta.color,
          rarityTagEn: 'QUANTUM RANK',
          rarityTagTh: 'แรงก์ควอนตัม',
          rarityTagZh: '量子段位',
          trophyId,
        };
      }
    }
  }

  // Check Achievements
  const ach = ACHIEVEMENTS.find((a) => a.id === id);
  if (ach) {
    const branchTagMap: Record<
      AchievementBranch,
      { en: string; th: string; zh: string }
    > = {
      speed: { en: 'SPEED', th: 'ความเร็ว', zh: '极速' },
      depth: { en: 'DEPTH', th: 'ความลึก', zh: '深潜' },
      collector: { en: 'STATS', th: 'สถิติ', zh: '典藏' },
      secret: { en: 'SECRET', th: 'สายลับ', zh: '机密' },
    };
    const bTag = branchTagMap[ach.branch];

    return {
      id,
      kind: 'achievement',
      titleEn: ach.titleEn,
      titleTh: ach.titleTh,
      titleZh: ach.titleZh,
      shortTitleEn: ach.titleEn,
      shortTitleTh: ach.titleTh,
      shortTitleZh: ach.titleZh,
      descEn: ach.descEn,
      descTh: ach.descTh,
      descZh: ach.descZh,
      accentColor: ach.accentColor,
      rarityTagEn: bTag.en,
      rarityTagTh: bTag.th,
      rarityTagZh: bTag.zh,
      achievementId: ach.id,
      branch: ach.branch,
    };
  }

  return null;
}

export function sanitizeShowcase(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const validIds: string[] = [];
  for (const item of raw) {
    if (typeof item === 'string' && item.trim()) {
      const clean = item.trim();
      const meta = getShowcaseItemMeta(clean);
      if (meta && !validIds.includes(clean)) {
        validIds.push(clean);
      }
    }
    if (validIds.length >= 3) break;
  }
  return validIds;
}

export function getAllUnlockedShowcaseItems(
  profile: ResearcherProfile
): ShowcaseItemMeta[] {
  const result: ShowcaseItemMeta[] = [];

  // Trophies
  for (const tId of ALL_TROPHY_ORDER) {
    if (isTrophyUnlocked(tId, profile)) {
      const meta = getShowcaseItemMeta(tId);
      if (meta) result.push(meta);
    }
  }

  // Achievements
  for (const ach of ACHIEVEMENTS) {
    if (isAchievementUnlocked(ach.id, profile)) {
      const meta = getShowcaseItemMeta(ach.id);
      if (meta) result.push(meta);
    }
  }

  return result;
}

export function getLocalizedShowcaseLabels(meta: ShowcaseItemMeta, language: Language) {
  const th = language === 'th';
  const zh = language === 'zh';
  return {
    title: th ? meta.titleTh : zh ? meta.titleZh : meta.titleEn,
    shortTitle: th ? meta.shortTitleTh : zh ? meta.shortTitleZh : meta.shortTitleEn,
    desc: th ? meta.descTh : zh ? meta.descZh : meta.descEn,
    rarity: th ? meta.rarityTagTh : zh ? meta.rarityTagZh : meta.rarityTagEn,
  };
}
