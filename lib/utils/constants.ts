// Application constants

export const APP_NAME = 'SpeakStory';
export const APP_DESCRIPTION = 'AI English Speaking Learning Platform';

// Study settings
export const DEFAULT_STUDY_GOAL_MINUTES = 15;
export const MIN_STUDY_GOAL_MINUTES = 5;
export const MAX_STUDY_GOAL_MINUTES = 120;

// Speech settings
export const DEFAULT_SPEECH_RATE = 0.9;
export const MIN_SPEECH_RATE = 0.5;
export const MAX_SPEECH_RATE = 1.5;
export const DEFAULT_VOICE_LANG = 'en-US';

// Pronunciation thresholds
export const PRONUNCIATION_EXCELLENT = 90;
export const PRONUNCIATION_GOOD = 70;
export const PRONUNCIATION_FAIR = 50;

// Learning modes
export const LEARNING_MODES = [
  { id: 'reading', label: 'Reading', labelKo: '읽기', icon: '📖' },
  { id: 'listening', label: 'Listening', labelKo: '듣기', icon: '👂' },
  { id: 'speaking', label: 'Speaking', labelKo: '말하기', icon: '🎤' },
  { id: 'shadowing', label: 'Shadowing', labelKo: '쉐도잉', icon: '🔄' },
  { id: 'quiz', label: 'Quiz', labelKo: '퀴즈', icon: '❓' },
] as const;

// Age groups
export const AGE_GROUPS = [
  { id: 'child', label: 'Child (6-12)', labelKo: '어린이 (6-12세)' },
  { id: 'teen', label: 'Teen (13-18)', labelKo: '청소년 (13-18세)' },
  { id: 'adult', label: 'Adult (19+)', labelKo: '성인 (19세 이상)' },
] as const;

// English levels
export const ENGLISH_LEVELS = [
  { id: 'beginner', label: 'Beginner (A1)', labelKo: '초급 (A1)' },
  { id: 'elementary', label: 'Elementary (A2)', labelKo: '초중급 (A2)' },
  { id: 'intermediate', label: 'Intermediate (B1)', labelKo: '중급 (B1)' },
  { id: 'upper-intermediate', label: 'Upper Intermediate (B2)', labelKo: '중상급 (B2)' },
  { id: 'advanced', label: 'Advanced (C1)', labelKo: '고급 (C1)' },
] as const;

// Difficulty levels
export const DIFFICULTY_LEVELS = Array.from({ length: 10 }, (_, i) => ({
  value: i + 1,
  label: `Level ${i + 1}`,
  description: getDifficultyDescription(i + 1),
}));

function getDifficultyDescription(level: number): string {
  if (level <= 2) return 'Simple sentences, basic vocabulary';
  if (level <= 4) return 'Compound sentences, common phrases';
  if (level <= 6) return 'Complex sentences, idioms';
  if (level <= 8) return 'Advanced vocabulary, various tenses';
  return 'Native-level content, sophisticated expressions';
}

// Conversation topics for free talk
export const CONVERSATION_TOPICS = [
  { emoji: '☕', topic: 'Daily Life', prompt: "Let's talk about your daily routine!", topicKo: '일상생활' },
  { emoji: '✈️', topic: 'Travel', prompt: 'Where would you like to travel?', topicKo: '여행' },
  { emoji: '🍕', topic: 'Food', prompt: "What's your favorite food?", topicKo: '음식' },
  { emoji: '🎬', topic: 'Movies', prompt: 'Tell me about a movie you enjoyed!', topicKo: '영화' },
  { emoji: '🎮', topic: 'Hobbies', prompt: 'What do you do in your free time?', topicKo: '취미' },
  { emoji: '💼', topic: 'Work/School', prompt: 'Tell me about your work or school!', topicKo: '직장/학교' },
  { emoji: '🎵', topic: 'Music', prompt: 'What kind of music do you like?', topicKo: '음악' },
  { emoji: '⚽', topic: 'Sports', prompt: 'Do you play any sports?', topicKo: '스포츠' },
  { emoji: '📚', topic: 'Books', prompt: 'Have you read any good books lately?', topicKo: '독서' },
  { emoji: '🌍', topic: 'Culture', prompt: 'Tell me about Korean culture!', topicKo: '문화' },
] as const;

// Story topics by age group
export const STORY_TOPICS = {
  child: [
    'A magical garden adventure',
    'The friendly robot helper',
    'A day at the zoo',
    "The little chef's first recipe",
    'Space adventure with friends',
    'The rainbow bridge',
    'The talking animals',
    'A birthday surprise',
  ],
  teen: [
    'First day at a new school',
    'The mysterious message',
    'Learning to play guitar',
    'A summer job adventure',
    'The school science fair',
    'Making new friends',
    'The big game',
    'A weekend camping trip',
  ],
  adult: [
    'A business trip surprise',
    'The neighborhood cafe',
    'Learning a new hobby',
    'Planning the perfect vacation',
    'A memorable job interview',
    'Moving to a new city',
    'The cooking class',
    'Meeting old friends',
  ],
} as const;

// Routes
export const ROUTES = {
  home: '/',
  login: '/login',
  signup: '/signup',
  dashboard: '/dashboard',
  learn: '/learn',
  stories: '/stories',
  freeTalk: '/free-talk',
  pronunciation: '/pronunciation',
  levelTest: '/level-test',
  vocabulary: '/vocabulary',
  achievements: '/achievements',
  settings: '/settings',
  profile: '/profile',
} as const;
