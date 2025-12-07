'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User, UserStats, EnglishLevel } from '@/types/user';
import type { Story } from '@/types/story';
import { getSupabaseClient } from '@/lib/supabase/client';
import { calculateLevel, XP_REWARDS } from '@/lib/utils/levelSystem';

interface UserState {
  user: User | null;
  stats: UserStats | null;
  recommendedStories: Story[];
  isLoading: boolean;
  error: string | null;

  // Actions
  setUser: (user: User | null) => void;
  updateUser: (updates: Partial<User>) => void;
  setStats: (stats: UserStats) => void;
  addXP: (amount: number, source?: string) => Promise<void>;
  updateStreak: () => Promise<void>;
  loadDashboardData: () => Promise<void>;
  loadUserProfile: () => Promise<void>;
  signOut: () => Promise<void>;
}

export const useUserStore = create<UserState>()(
  persist(
    (set, get) => ({
      user: null,
      stats: null,
      recommendedStories: [],
      isLoading: false,
      error: null,

      setUser: (user) => set({ user }),

      updateUser: (updates) =>
        set((state) => ({
          user: state.user ? { ...state.user, ...updates } : null,
        })),

      setStats: (stats) => set({ stats }),

      addXP: async (amount, source) => {
        const { user } = get();
        if (!user) return;

        const newTotalXP = user.totalXp + amount;
        const newLevel = calculateLevel(newTotalXP);
        const leveledUp = newLevel > user.currentLevel;

        // Update local state
        set((state) => ({
          user: state.user
            ? {
                ...state.user,
                totalXp: newTotalXP,
                currentLevel: newLevel,
              }
            : null,
        }));

        // Update in database
        const supabase = getSupabaseClient();
        await supabase
          .from('profiles')
          .update({
            total_xp: newTotalXP,
            current_level: newLevel,
          })
          .eq('id', user.id);

        // If leveled up, add bonus XP
        if (leveledUp) {
          console.log(`Level up! Now level ${newLevel}`);
          // Could trigger a celebration here
        }

        console.log(`+${amount} XP from ${source || 'unknown'}`);
      },

      updateStreak: async () => {
        const { user } = get();
        if (!user) return;

        const today = new Date().toISOString().split('T')[0];
        const lastStudy = user.lastStudyDate;

        let newStreak = user.currentStreak;

        if (!lastStudy) {
          // First study
          newStreak = 1;
        } else {
          const lastDate = new Date(lastStudy);
          const todayDate = new Date(today);
          const diffDays = Math.floor(
            (todayDate.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24)
          );

          if (diffDays === 0) {
            // Same day, no change
            return;
          } else if (diffDays === 1) {
            // Consecutive day
            newStreak += 1;
          } else {
            // Streak broken
            newStreak = 1;
          }
        }

        const longestStreak = Math.max(newStreak, user.longestStreak);

        set((state) => ({
          user: state.user
            ? {
                ...state.user,
                currentStreak: newStreak,
                longestStreak,
                lastStudyDate: today,
              }
            : null,
        }));

        // Update in database
        const supabase = getSupabaseClient();
        await supabase
          .from('profiles')
          .update({
            current_streak: newStreak,
            longest_streak: longestStreak,
            last_study_date: today,
          })
          .eq('id', user.id);

        // Add streak XP bonus
        if (newStreak > (user.currentStreak || 0)) {
          await get().addXP(XP_REWARDS.dailyStreak, 'daily_streak');
        }
      },

      loadDashboardData: async () => {
        set({ isLoading: true, error: null });

        try {
          const supabase = getSupabaseClient();
          const { data: { user: authUser } } = await supabase.auth.getUser();

          if (!authUser) {
            set({ isLoading: false });
            return;
          }

          // Load user profile
          const { data: profile } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', authUser.id)
            .single();

          if (profile) {
            const user: User = {
              id: profile.id,
              username: profile.username,
              displayName: profile.display_name,
              avatarUrl: profile.avatar_url,
              currentLevel: profile.current_level,
              totalXp: profile.total_xp,
              currentStreak: profile.current_streak,
              longestStreak: profile.longest_streak,
              lastStudyDate: profile.last_study_date,
              studyGoalMinutes: profile.study_goal_minutes,
              preferredVoice: profile.preferred_voice,
              ageGroup: profile.age_group,
              englishLevel: profile.english_level,
              createdAt: profile.created_at,
              updatedAt: profile.updated_at,
            };
            set({ user });
          }

          // Load today's stats
          const today = new Date().toISOString().split('T')[0];
          const { data: dailyStats } = await supabase
            .from('daily_stats')
            .select('*')
            .eq('user_id', authUser.id)
            .eq('date', today)
            .single();

          // Load aggregate stats
          const { data: progressData } = await supabase
            .from('user_progress')
            .select('*')
            .eq('user_id', authUser.id);

          const storiesCompleted = progressData?.filter(
            (p: { reading_completed: boolean; speaking_completed: boolean }) => p.reading_completed && p.speaking_completed
          ).length || 0;

          const stats: UserStats = {
            currentStreak: profile?.current_streak || 0,
            longestStreak: profile?.longest_streak || 0,
            totalStudyTime: dailyStats?.study_time || 0,
            totalStoriesCompleted: storiesCompleted,
            totalSentencesSpoken: dailyStats?.sentences_spoken || 0,
            totalWordsLearned: dailyStats?.words_learned || 0,
            todayStudyTime: Math.floor((dailyStats?.study_time || 0) / 60),
            todayStoriesCompleted: dailyStats?.stories_completed || 0,
            todayWordsLearned: dailyStats?.words_learned || 0,
          };
          set({ stats });

          // Load recommended stories
          const { data: stories } = await supabase
            .from('stories')
            .select('*')
            .limit(6)
            .order('created_at', { ascending: false });

          if (stories) {
            const recommendedStories: Story[] = stories.map((s: any) => ({
              id: s.id,
              title: s.title,
              titleKo: s.title_ko,
              description: s.description,
              content: s.content,
              thumbnailUrl: s.thumbnail_url,
              difficultyLevel: s.difficulty_level,
              ageGroup: s.age_group,
              tags: s.tags,
              wordCount: s.word_count,
              estimatedTime: s.estimated_time,
              vocabulary: s.vocabulary,
              grammarPoints: s.grammar_points,
              isPremium: s.is_premium,
              playCount: s.play_count,
              createdAt: s.created_at,
            }));
            set({ recommendedStories });
          }

          set({ isLoading: false });
        } catch (error) {
          console.error('Failed to load dashboard data:', error);
          set({ error: 'Failed to load data', isLoading: false });
        }
      },

      loadUserProfile: async () => {
        const supabase = getSupabaseClient();
        const { data: { user: authUser } } = await supabase.auth.getUser();

        if (!authUser) return;

        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', authUser.id)
          .single();

        if (profile) {
          const user: User = {
            id: profile.id,
            username: profile.username,
            displayName: profile.display_name,
            avatarUrl: profile.avatar_url,
            currentLevel: profile.current_level,
            totalXp: profile.total_xp,
            currentStreak: profile.current_streak,
            longestStreak: profile.longest_streak,
            lastStudyDate: profile.last_study_date,
            studyGoalMinutes: profile.study_goal_minutes,
            preferredVoice: profile.preferred_voice,
            ageGroup: profile.age_group,
            englishLevel: profile.english_level,
            createdAt: profile.created_at,
            updatedAt: profile.updated_at,
          };
          set({ user });
        }
      },

      signOut: async () => {
        const supabase = getSupabaseClient();
        await supabase.auth.signOut();
        set({ user: null, stats: null, recommendedStories: [] });
      },
    }),
    {
      name: 'user-storage',
      partialize: (state) => ({
        user: state.user,
      }),
    }
  )
);
