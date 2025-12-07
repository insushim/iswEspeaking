export interface User {
  id: string;
  username: string | null;
  displayName: string | null;
  avatarUrl: string | null;
  currentLevel: number;
  totalXp: number;
  currentStreak: number;
  longestStreak: number;
  lastStudyDate: string | null;
  studyGoalMinutes: number;
  preferredVoice: string;
  ageGroup: 'child' | 'teen' | 'adult';
  englishLevel: EnglishLevel;
  createdAt: string;
  updatedAt: string;
}

export type EnglishLevel =
  | 'beginner'
  | 'elementary'
  | 'intermediate'
  | 'upper-intermediate'
  | 'advanced';

export interface UserProfile extends User {
  email?: string;
}

export interface UserStats {
  currentStreak: number;
  longestStreak: number;
  totalStudyTime: number;
  totalStoriesCompleted: number;
  totalSentencesSpoken: number;
  totalWordsLearned: number;
  todayStudyTime: number;
  todayStoriesCompleted: number;
  todayWordsLearned: number;
  lastLesson?: {
    storyId: string;
    storyTitle: string;
    progress: number;
  };
}

export interface DailyStats {
  id: string;
  userId: string;
  date: string;
  studyTime: number;
  storiesCompleted: number;
  sentencesSpoken: number;
  wordsLearned: number;
  xpEarned: number;
}

export interface LevelTestResult {
  id: string;
  userId: string;
  testType: 'initial' | 'periodic' | 'advancement';
  listeningScore: number;
  readingScore: number;
  speakingScore: number;
  vocabularyScore: number;
  grammarScore: number;
  overallScore: number;
  recommendedLevel: EnglishLevel;
  detailedFeedback: Record<string, unknown>;
  createdAt: string;
}
