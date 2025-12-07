'use client';

import { create } from 'zustand';
import type { Story, StorySentence } from '@/types/story';
import type { LearningMode, PronunciationResult, UserProgress } from '@/types/learning';
import { getSupabaseClient } from '@/lib/supabase/client';

interface LearningState {
  // Current lesson state
  currentStory: Story | null;
  currentMode: LearningMode;
  currentSentenceIndex: number;
  completedModes: Set<LearningMode>;
  pronunciationResults: Map<number, PronunciationResult>;

  // Session tracking
  sessionStartTime: number | null;
  sessionTimeSpent: number;
  sentencesSpoken: number;

  // Progress
  progress: UserProgress | null;
  isLoading: boolean;
  error: string | null;

  // Actions
  setCurrentStory: (story: Story | null) => void;
  setCurrentMode: (mode: LearningMode) => void;
  nextSentence: () => void;
  previousSentence: () => void;
  goToSentence: (index: number) => void;
  markModeComplete: (mode: LearningMode) => void;
  addPronunciationResult: (index: number, result: PronunciationResult) => void;

  // Session
  startSession: () => void;
  endSession: () => Promise<void>;
  incrementSentencesSpoken: () => void;

  // Data loading
  loadStory: (storyId: string) => Promise<void>;
  loadProgress: (storyId: string) => Promise<void>;
  saveProgress: () => Promise<void>;

  // Reset
  resetLesson: () => void;
}

export const useLearningStore = create<LearningState>((set, get) => ({
  currentStory: null,
  currentMode: 'reading',
  currentSentenceIndex: 0,
  completedModes: new Set(),
  pronunciationResults: new Map(),

  sessionStartTime: null,
  sessionTimeSpent: 0,
  sentencesSpoken: 0,

  progress: null,
  isLoading: false,
  error: null,

  setCurrentStory: (story) => set({ currentStory: story }),

  setCurrentMode: (mode) => set({ currentMode: mode }),

  nextSentence: () => {
    const { currentStory, currentSentenceIndex } = get();
    if (!currentStory) return;

    const maxIndex = currentStory.content.sentences.length - 1;
    if (currentSentenceIndex < maxIndex) {
      set({ currentSentenceIndex: currentSentenceIndex + 1 });
    }
  },

  previousSentence: () => {
    const { currentSentenceIndex } = get();
    if (currentSentenceIndex > 0) {
      set({ currentSentenceIndex: currentSentenceIndex - 1 });
    }
  },

  goToSentence: (index) => {
    const { currentStory } = get();
    if (!currentStory) return;

    const maxIndex = currentStory.content.sentences.length - 1;
    if (index >= 0 && index <= maxIndex) {
      set({ currentSentenceIndex: index });
    }
  },

  markModeComplete: (mode) => {
    set((state) => ({
      completedModes: new Set([...state.completedModes, mode]),
    }));
  },

  addPronunciationResult: (index, result) => {
    set((state) => {
      const newResults = new Map(state.pronunciationResults);
      newResults.set(index, result);
      return { pronunciationResults: newResults };
    });
  },

  startSession: () => {
    set({
      sessionStartTime: Date.now(),
      sessionTimeSpent: 0,
      sentencesSpoken: 0,
    });
  },

  endSession: async () => {
    const { sessionStartTime, currentStory, completedModes, pronunciationResults } = get();

    if (!sessionStartTime || !currentStory) return;

    const timeSpent = Math.floor((Date.now() - sessionStartTime) / 1000);
    set({ sessionTimeSpent: timeSpent });

    // Save progress to database
    await get().saveProgress();
  },

  incrementSentencesSpoken: () => {
    set((state) => ({ sentencesSpoken: state.sentencesSpoken + 1 }));
  },

  loadStory: async (storyId) => {
    set({ isLoading: true, error: null });

    try {
      const supabase = getSupabaseClient();
      const { data, error } = await supabase
        .from('stories')
        .select('*')
        .eq('id', storyId)
        .single();

      if (error) throw error;

      if (data) {
        const story: Story = {
          id: data.id,
          title: data.title,
          titleKo: data.title_ko,
          description: data.description,
          content: data.content,
          thumbnailUrl: data.thumbnail_url,
          difficultyLevel: data.difficulty_level,
          ageGroup: data.age_group,
          tags: data.tags,
          wordCount: data.word_count,
          estimatedTime: data.estimated_time,
          vocabulary: data.vocabulary,
          grammarPoints: data.grammar_points,
          isPremium: data.is_premium,
          playCount: data.play_count,
          createdAt: data.created_at,
        };

        set({ currentStory: story, isLoading: false });

        // Increment play count
        await supabase
          .from('stories')
          .update({ play_count: data.play_count + 1 })
          .eq('id', storyId);
      }
    } catch (error) {
      console.error('Failed to load story:', error);
      set({ error: 'Failed to load story', isLoading: false });
    }
  },

  loadProgress: async (storyId) => {
    const supabase = getSupabaseClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) return;

    const { data } = await supabase
      .from('user_progress')
      .select('*')
      .eq('user_id', user.id)
      .eq('story_id', storyId)
      .single();

    if (data) {
      const progress: UserProgress = {
        id: data.id,
        userId: data.user_id,
        storyId: data.story_id,
        progressPercent: data.progress_percent,
        readingCompleted: data.reading_completed,
        listeningCompleted: data.listening_completed,
        speakingCompleted: data.speaking_completed,
        shadowingCompleted: data.shadowing_completed,
        quizScore: data.quiz_score,
        pronunciationScores: data.pronunciation_scores || [],
        timeSpent: data.time_spent,
        completedAt: data.completed_at,
        createdAt: data.created_at,
        updatedAt: data.updated_at,
      };

      // Restore completed modes
      const completedModes = new Set<LearningMode>();
      if (progress.readingCompleted) completedModes.add('reading');
      if (progress.listeningCompleted) completedModes.add('listening');
      if (progress.speakingCompleted) completedModes.add('speaking');
      if (progress.shadowingCompleted) completedModes.add('shadowing');
      if (progress.quizScore !== null) completedModes.add('quiz');

      set({ progress, completedModes });
    }
  },

  saveProgress: async () => {
    const { currentStory, completedModes, sessionTimeSpent, pronunciationResults } = get();

    if (!currentStory) return;

    const supabase = getSupabaseClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) return;

    const allModes: LearningMode[] = ['reading', 'listening', 'speaking', 'shadowing', 'quiz'];
    const completedCount = completedModes.size;
    const progressPercent = Math.round((completedCount / allModes.length) * 100);

    const pronunciationScoresArray = Array.from(pronunciationResults.entries()).map(
      ([index, result]) => ({
        sentenceIndex: index,
        score: result.overallScore,
        feedback: result.feedback.join('; '),
      })
    );

    const progressData = {
      user_id: user.id,
      story_id: currentStory.id,
      progress_percent: progressPercent,
      reading_completed: completedModes.has('reading'),
      listening_completed: completedModes.has('listening'),
      speaking_completed: completedModes.has('speaking'),
      shadowing_completed: completedModes.has('shadowing'),
      pronunciation_scores: pronunciationScoresArray,
      time_spent: sessionTimeSpent,
      completed_at: progressPercent === 100 ? new Date().toISOString() : null,
      updated_at: new Date().toISOString(),
    };

    await supabase
      .from('user_progress')
      .upsert(progressData, {
        onConflict: 'user_id,story_id',
      });
  },

  resetLesson: () => {
    set({
      currentStory: null,
      currentMode: 'reading',
      currentSentenceIndex: 0,
      completedModes: new Set(),
      pronunciationResults: new Map(),
      sessionStartTime: null,
      sessionTimeSpent: 0,
      sentencesSpoken: 0,
      progress: null,
    });
  },
}));
