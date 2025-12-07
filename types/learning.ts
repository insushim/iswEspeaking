export type LearningMode = 'reading' | 'listening' | 'speaking' | 'shadowing' | 'quiz';

export interface UserProgress {
  id: string;
  userId: string;
  storyId: string;
  progressPercent: number;
  readingCompleted: boolean;
  listeningCompleted: boolean;
  speakingCompleted: boolean;
  shadowingCompleted: boolean;
  quizScore: number | null;
  pronunciationScores: PronunciationScore[];
  timeSpent: number;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PronunciationScore {
  sentenceIndex: number;
  score: number;
  feedback: string;
}

export interface PronunciationResult {
  overallScore: number;
  accuracy: number;
  fluency: number;
  completeness: number;
  feedback: string[];
  wordScores: WordScore[];
}

export interface WordScore {
  word: string;
  score: number;
  suggestion?: string;
}

export interface UserVocabulary {
  id: string;
  userId: string;
  word: string;
  meaning: string | null;
  phonetic: string | null;
  exampleSentence: string | null;
  masteryLevel: number;
  nextReviewDate: string | null;
  reviewCount: number;
  createdAt: string;
}

export interface FreeTalkSession {
  id: string;
  userId: string;
  topic: string | null;
  messages: ChatMessage[];
  duration: number;
  vocabularyUsed: string[];
  grammarFeedback: Record<string, unknown>;
  fluencyScore: number | null;
  createdAt: string;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
}

export interface QuizResult {
  totalQuestions: number;
  correctAnswers: number;
  score: number;
  answers: {
    questionIndex: number;
    selectedIndex: number;
    isCorrect: boolean;
  }[];
}
