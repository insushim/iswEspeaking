export type AchievementCategory = 'streak' | 'reading' | 'speaking' | 'listening' | 'milestone';
export type AchievementRarity = 'common' | 'rare' | 'epic' | 'legendary';

export interface Achievement {
  id: string;
  code: string;
  name: string;
  nameKo: string;
  description: string;
  descriptionKo: string;
  icon: string;
  xpReward: number;
  category: AchievementCategory;
  rarity: AchievementRarity;
  requirement: AchievementRequirement;
}

export interface AchievementRequirement {
  type: string;
  value: number;
}

export interface UserAchievement {
  id: string;
  userId: string;
  achievementId: string;
  earnedAt: string;
  achievement?: Achievement;
}

export interface AchievementProgress {
  achievement: Achievement;
  currentValue: number;
  isUnlocked: boolean;
  progress: number;
}
