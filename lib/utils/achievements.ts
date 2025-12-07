import type { Achievement, AchievementCategory, AchievementRarity } from '@/types/achievement';

export const ACHIEVEMENTS: Achievement[] = [
  // Streak Achievements
  {
    id: '1',
    code: 'streak_3',
    name: '3-Day Streak',
    nameKo: '3일 연속 학습',
    description: 'Study for 3 days in a row',
    descriptionKo: '3일 연속으로 학습하세요',
    icon: '🔥',
    xpReward: 50,
    category: 'streak',
    rarity: 'common',
    requirement: { type: 'streak', value: 3 },
  },
  {
    id: '2',
    code: 'streak_7',
    name: 'Week Warrior',
    nameKo: '일주일 전사',
    description: 'Study for 7 days in a row',
    descriptionKo: '7일 연속으로 학습하세요',
    icon: '⚔️',
    xpReward: 100,
    category: 'streak',
    rarity: 'rare',
    requirement: { type: 'streak', value: 7 },
  },
  {
    id: '3',
    code: 'streak_30',
    name: 'Monthly Master',
    nameKo: '한달의 달인',
    description: 'Study for 30 days in a row',
    descriptionKo: '30일 연속으로 학습하세요',
    icon: '👑',
    xpReward: 500,
    category: 'streak',
    rarity: 'legendary',
    requirement: { type: 'streak', value: 30 },
  },
  {
    id: '4',
    code: 'streak_100',
    name: 'Century Champion',
    nameKo: '100일 챔피언',
    description: 'Study for 100 days in a row',
    descriptionKo: '100일 연속으로 학습하세요',
    icon: '🏆',
    xpReward: 1000,
    category: 'streak',
    rarity: 'legendary',
    requirement: { type: 'streak', value: 100 },
  },

  // Reading Achievements
  {
    id: '5',
    code: 'first_story',
    name: 'First Steps',
    nameKo: '첫 걸음',
    description: 'Complete your first story',
    descriptionKo: '첫 번째 스토리를 완료하세요',
    icon: '📖',
    xpReward: 30,
    category: 'reading',
    rarity: 'common',
    requirement: { type: 'stories_completed', value: 1 },
  },
  {
    id: '6',
    code: 'stories_10',
    name: 'Story Explorer',
    nameKo: '이야기 탐험가',
    description: 'Complete 10 stories',
    descriptionKo: '10개의 스토리를 완료하세요',
    icon: '🗺️',
    xpReward: 100,
    category: 'reading',
    rarity: 'common',
    requirement: { type: 'stories_completed', value: 10 },
  },
  {
    id: '7',
    code: 'bookworm',
    name: 'Bookworm',
    nameKo: '책벌레',
    description: 'Complete 50 stories',
    descriptionKo: '50개의 스토리를 완료하세요',
    icon: '🐛',
    xpReward: 300,
    category: 'reading',
    rarity: 'epic',
    requirement: { type: 'stories_completed', value: 50 },
  },
  {
    id: '8',
    code: 'library_master',
    name: 'Library Master',
    nameKo: '도서관 마스터',
    description: 'Complete 100 stories',
    descriptionKo: '100개의 스토리를 완료하세요',
    icon: '📚',
    xpReward: 500,
    category: 'reading',
    rarity: 'legendary',
    requirement: { type: 'stories_completed', value: 100 },
  },

  // Speaking Achievements
  {
    id: '9',
    code: 'first_speak',
    name: 'Finding Your Voice',
    nameKo: '목소리 찾기',
    description: 'Complete your first speaking exercise',
    descriptionKo: '첫 번째 스피킹 연습을 완료하세요',
    icon: '🎙️',
    xpReward: 30,
    category: 'speaking',
    rarity: 'common',
    requirement: { type: 'sentences_spoken', value: 1 },
  },
  {
    id: '10',
    code: 'perfect_pronunciation',
    name: 'Perfect Voice',
    nameKo: '완벽한 발음',
    description: 'Get 100% on pronunciation',
    descriptionKo: '발음 점수 100점 달성',
    icon: '🎤',
    xpReward: 50,
    category: 'speaking',
    rarity: 'rare',
    requirement: { type: 'pronunciation_perfect', value: 1 },
  },
  {
    id: '11',
    code: 'sentences_100',
    name: 'Confident Speaker',
    nameKo: '자신감 있는 스피커',
    description: 'Speak 100 sentences',
    descriptionKo: '100개의 문장을 말하세요',
    icon: '💪',
    xpReward: 150,
    category: 'speaking',
    rarity: 'rare',
    requirement: { type: 'sentences_spoken', value: 100 },
  },
  {
    id: '12',
    code: 'chatterbox',
    name: 'Chatterbox',
    nameKo: '수다쟁이',
    description: 'Speak 1000 sentences',
    descriptionKo: '1000개의 문장을 말하세요',
    icon: '💬',
    xpReward: 400,
    category: 'speaking',
    rarity: 'epic',
    requirement: { type: 'sentences_spoken', value: 1000 },
  },

  // Listening Achievements
  {
    id: '13',
    code: 'good_listener',
    name: 'Good Listener',
    nameKo: '좋은 청취자',
    description: 'Complete 10 listening exercises',
    descriptionKo: '10개의 리스닝 연습을 완료하세요',
    icon: '👂',
    xpReward: 100,
    category: 'listening',
    rarity: 'common',
    requirement: { type: 'listening_completed', value: 10 },
  },
  {
    id: '14',
    code: 'audio_master',
    name: 'Audio Master',
    nameKo: '오디오 마스터',
    description: 'Complete 100 listening exercises',
    descriptionKo: '100개의 리스닝 연습을 완료하세요',
    icon: '🎧',
    xpReward: 300,
    category: 'listening',
    rarity: 'epic',
    requirement: { type: 'listening_completed', value: 100 },
  },

  // Milestone Achievements
  {
    id: '15',
    code: 'level_5',
    name: 'Rising Star',
    nameKo: '떠오르는 별',
    description: 'Reach Level 5',
    descriptionKo: '레벨 5 달성',
    icon: '⭐',
    xpReward: 200,
    category: 'milestone',
    rarity: 'rare',
    requirement: { type: 'level', value: 5 },
  },
  {
    id: '16',
    code: 'level_10',
    name: 'Legend',
    nameKo: '전설',
    description: 'Reach Level 10',
    descriptionKo: '레벨 10 달성',
    icon: '🏆',
    xpReward: 1000,
    category: 'milestone',
    rarity: 'legendary',
    requirement: { type: 'level', value: 10 },
  },
  {
    id: '17',
    code: 'vocab_100',
    name: 'Word Collector',
    nameKo: '단어 수집가',
    description: 'Learn 100 vocabulary words',
    descriptionKo: '100개의 단어를 학습하세요',
    icon: '📝',
    xpReward: 200,
    category: 'milestone',
    rarity: 'rare',
    requirement: { type: 'words_learned', value: 100 },
  },
  {
    id: '18',
    code: 'vocab_500',
    name: 'Dictionary',
    nameKo: '사전',
    description: 'Learn 500 vocabulary words',
    descriptionKo: '500개의 단어를 학습하세요',
    icon: '📕',
    xpReward: 500,
    category: 'milestone',
    rarity: 'epic',
    requirement: { type: 'words_learned', value: 500 },
  },
  {
    id: '19',
    code: 'study_1h',
    name: 'Dedicated Learner',
    nameKo: '열심히 학습',
    description: 'Study for 1 hour total',
    descriptionKo: '총 1시간 학습하세요',
    icon: '⏰',
    xpReward: 50,
    category: 'milestone',
    rarity: 'common',
    requirement: { type: 'study_time', value: 60 },
  },
  {
    id: '20',
    code: 'study_10h',
    name: 'Committed Student',
    nameKo: '성실한 학생',
    description: 'Study for 10 hours total',
    descriptionKo: '총 10시간 학습하세요',
    icon: '📅',
    xpReward: 200,
    category: 'milestone',
    rarity: 'rare',
    requirement: { type: 'study_time', value: 600 },
  },
];

export interface UserStats {
  streak: number;
  storiesCompleted: number;
  sentencesSpoken: number;
  perfectPronunciations: number;
  listeningCompleted: number;
  level: number;
  wordsLearned: number;
  studyTimeMinutes: number;
}

export function checkAchievements(
  userStats: UserStats,
  earnedAchievementCodes: string[]
): Achievement[] {
  const newAchievements: Achievement[] = [];

  ACHIEVEMENTS.forEach((achievement) => {
    // Skip already earned achievements
    if (earnedAchievementCodes.includes(achievement.code)) return;

    let earned = false;

    switch (achievement.requirement.type) {
      case 'streak':
        earned = userStats.streak >= achievement.requirement.value;
        break;
      case 'stories_completed':
        earned = userStats.storiesCompleted >= achievement.requirement.value;
        break;
      case 'sentences_spoken':
        earned = userStats.sentencesSpoken >= achievement.requirement.value;
        break;
      case 'pronunciation_perfect':
        earned = userStats.perfectPronunciations >= achievement.requirement.value;
        break;
      case 'listening_completed':
        earned = userStats.listeningCompleted >= achievement.requirement.value;
        break;
      case 'level':
        earned = userStats.level >= achievement.requirement.value;
        break;
      case 'words_learned':
        earned = userStats.wordsLearned >= achievement.requirement.value;
        break;
      case 'study_time':
        earned = userStats.studyTimeMinutes >= achievement.requirement.value;
        break;
    }

    if (earned) {
      newAchievements.push(achievement);
    }
  });

  return newAchievements;
}

export function getAchievementsByCategory(
  category: AchievementCategory
): Achievement[] {
  return ACHIEVEMENTS.filter((a) => a.category === category);
}

export function getAchievementsByRarity(rarity: AchievementRarity): Achievement[] {
  return ACHIEVEMENTS.filter((a) => a.rarity === rarity);
}

export function getAchievementProgress(
  achievement: Achievement,
  userStats: UserStats
): { current: number; target: number; percent: number } {
  let current = 0;
  const target = achievement.requirement.value;

  switch (achievement.requirement.type) {
    case 'streak':
      current = userStats.streak;
      break;
    case 'stories_completed':
      current = userStats.storiesCompleted;
      break;
    case 'sentences_spoken':
      current = userStats.sentencesSpoken;
      break;
    case 'pronunciation_perfect':
      current = userStats.perfectPronunciations;
      break;
    case 'listening_completed':
      current = userStats.listeningCompleted;
      break;
    case 'level':
      current = userStats.level;
      break;
    case 'words_learned':
      current = userStats.wordsLearned;
      break;
    case 'study_time':
      current = userStats.studyTimeMinutes;
      break;
  }

  const percent = Math.min(100, Math.round((current / target) * 100));

  return { current, target, percent };
}

export function getRarityColor(rarity: AchievementRarity): string {
  const colors: Record<AchievementRarity, string> = {
    common: '#9CA3AF',
    rare: '#3B82F6',
    epic: '#8B5CF6',
    legendary: '#F59E0B',
  };
  return colors[rarity];
}
