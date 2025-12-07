export interface Story {
  id: string;
  title: string;
  titleKo: string | null;
  description: string | null;
  content: StoryContent;
  contentKo?: string | null;
  thumbnailUrl: string | null;
  difficultyLevel: number;
  ageGroup: string[];
  genre?: string;
  tags: string[];
  wordCount: number;
  estimatedTime: number;
  vocabulary: VocabularyItem[];
  grammarPoints: GrammarPoint[];
  isPremium: boolean;
  isCompleted?: boolean;
  progress?: number;
  playCount: number;
  createdAt: string;
}

export interface StoryContent {
  sentences: StorySentence[];
}

export interface StorySentence {
  text: string;
  translation: string;
  keywords: string[];
  grammarPoint?: string;
  audioUrl?: string;
}

export interface VocabularyItem {
  word: string;
  meaning: string;
  phonetic: string;
  example: string;
}

export interface GrammarPoint {
  name: string;
  explanation: string;
  examples: string[];
}

export interface ComprehensionQuestion {
  question: string;
  options: string[];
  correct: number;
}

export interface GeneratedStory {
  title: string;
  title_ko: string;
  description: string;
  sentences: {
    text: string;
    translation: string;
    keywords: string[];
    grammarPoint?: string;
  }[];
  vocabulary: {
    word: string;
    meaning: string;
    phonetic: string;
    example: string;
  }[];
  comprehensionQuestions: ComprehensionQuestion[];
}

export interface StoryGenerationParams {
  topic: string;
  level: number;
  ageGroup: 'child' | 'teen' | 'adult';
}
