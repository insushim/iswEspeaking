import type { EnglishLevel } from '@/types/user';

export interface LevelInfo {
  name: string;
  minXP: number;
  maxXP: number;
  color: string;
  icon: string;
}

export const LEVELS: Record<number, LevelInfo> = {
  1: { name: 'Seedling', minXP: 0, maxXP: 100, color: '#8BC34A', icon: '🌱' },
  2: { name: 'Sprout', minXP: 100, maxXP: 300, color: '#4CAF50', icon: '🌿' },
  3: { name: 'Sapling', minXP: 300, maxXP: 600, color: '#009688', icon: '🌳' },
  4: { name: 'Growing Tree', minXP: 600, maxXP: 1000, color: '#00BCD4', icon: '🌲' },
  5: { name: 'Young Tree', minXP: 1000, maxXP: 1500, color: '#03A9F4', icon: '🎄' },
  6: { name: 'Tall Tree', minXP: 1500, maxXP: 2100, color: '#2196F3', icon: '🏔️' },
  7: { name: 'Strong Oak', minXP: 2100, maxXP: 2800, color: '#3F51B5', icon: '🦁' },
  8: { name: 'Ancient Oak', minXP: 2800, maxXP: 3600, color: '#673AB7', icon: '🐉' },
  9: { name: 'Forest Guardian', minXP: 3600, maxXP: 4500, color: '#9C27B0', icon: '🛡️' },
  10: { name: 'Legend', minXP: 4500, maxXP: Infinity, color: '#FF9800', icon: '👑' },
};

export const XP_REWARDS = {
  storyComplete: 50,
  perfectPronunciation: 30,
  goodPronunciation: 15,
  dailyStreak: 20,
  quizPerfect: 40,
  quizComplete: 20,
  shadowingComplete: 25,
  newVocabulary: 5,
  freeTalkMinute: 10,
  firstStoryOfDay: 25,
  levelUp: 100,
} as const;

export function calculateLevel(xp: number): number {
  for (const [level, data] of Object.entries(LEVELS).reverse()) {
    if (xp >= data.minXP) {
      return parseInt(level);
    }
  }
  return 1;
}

export function getLevelInfo(level: number): LevelInfo {
  return LEVELS[level] || LEVELS[1];
}

export function getXPProgress(xp: number): {
  current: number;
  required: number;
  percent: number;
  level: number;
  levelInfo: LevelInfo;
} {
  const level = calculateLevel(xp);
  const levelInfo = getLevelInfo(level);
  const nextLevelInfo = LEVELS[level + 1];

  if (!nextLevelInfo) {
    // Max level reached
    return {
      current: xp - levelInfo.minXP,
      required: xp - levelInfo.minXP,
      percent: 100,
      level,
      levelInfo,
    };
  }

  const current = xp - levelInfo.minXP;
  const required = nextLevelInfo.minXP - levelInfo.minXP;
  const percent = Math.round((current / required) * 100);

  return { current, required, percent, level, levelInfo };
}

export function getXPToNextLevel(xp: number): number {
  const level = calculateLevel(xp);
  const nextLevelInfo = LEVELS[level + 1];

  if (!nextLevelInfo) {
    return 0; // Max level
  }

  return nextLevelInfo.minXP - xp;
}

// English Level System
export interface LevelTestScores {
  listening: number;
  reading: number;
  speaking: number;
  vocabulary: number;
  grammar: number;
}

export interface EnglishLevelResult {
  level: EnglishLevel;
  difficulty: number;
  overall: number;
  strengths: string[];
  weaknesses: string[];
}

export function determineEnglishLevel(scores: LevelTestScores): EnglishLevelResult {
  const overall = Math.round(
    (scores.listening + scores.reading + scores.speaking + scores.vocabulary + scores.grammar) / 5
  );

  let level: EnglishLevel;
  let difficulty: number;

  if (overall >= 90) {
    level = 'advanced';
    difficulty = 9;
  } else if (overall >= 75) {
    level = 'upper-intermediate';
    difficulty = 7;
  } else if (overall >= 60) {
    level = 'intermediate';
    difficulty = 5;
  } else if (overall >= 40) {
    level = 'elementary';
    difficulty = 3;
  } else {
    level = 'beginner';
    difficulty = 1;
  }

  // Identify strengths and weaknesses
  const scoreEntries = Object.entries(scores) as [keyof LevelTestScores, number][];
  const sortedScores = scoreEntries.sort((a, b) => b[1] - a[1]);

  const strengths = sortedScores
    .slice(0, 2)
    .filter(([, score]) => score >= 60)
    .map(([skill]) => skill);

  const weaknesses = sortedScores
    .slice(-2)
    .filter(([, score]) => score < 60)
    .map(([skill]) => skill);

  return {
    level,
    difficulty,
    overall,
    strengths,
    weaknesses,
  };
}

export function getEnglishLevelLabel(level: EnglishLevel): string {
  const labels: Record<EnglishLevel, string> = {
    beginner: 'Beginner (A1)',
    elementary: 'Elementary (A2)',
    intermediate: 'Intermediate (B1)',
    'upper-intermediate': 'Upper Intermediate (B2)',
    advanced: 'Advanced (C1)',
  };
  return labels[level];
}

export function getDifficultyForLevel(level: EnglishLevel): number[] {
  const ranges: Record<EnglishLevel, number[]> = {
    beginner: [1, 2],
    elementary: [2, 4],
    intermediate: [4, 6],
    'upper-intermediate': [6, 8],
    advanced: [8, 10],
  };
  return ranges[level];
}
