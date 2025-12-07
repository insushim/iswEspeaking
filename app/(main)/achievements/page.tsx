'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Trophy, Star, Lock } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Progress } from '@/components/ui/Progress';
import { AchievementsList } from '@/components/gamification';
import { getSupabaseClient } from '@/lib/supabase/client';
import { ACHIEVEMENTS } from '@/lib/utils/achievements';
import { Achievement } from '@/types/achievement';

export default function AchievementsPage() {
  const [unlockedAchievements, setUnlockedAchievements] = useState<string[]>([]);
  const [progressMap, setProgressMap] = useState<Record<string, number>>({});
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadAchievements();
  }, []);

  const loadAchievements = async () => {
    try {
      const supabase = getSupabaseClient();
      const { data: userData } = await supabase.auth.getUser();

      if (userData.user) {
        // Get unlocked achievements
        const { data: userAchievements } = await supabase
          .from('user_achievements')
          .select('achievement_id')
          .eq('user_id', userData.user.id);

        if (userAchievements) {
          setUnlockedAchievements(userAchievements.map((a: { achievement_id: string }) => a.achievement_id));
        }

        // Get user stats for progress calculation
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', userData.user.id)
          .single();

        const { data: stats } = await supabase
          .from('user_stats')
          .select('*')
          .eq('user_id', userData.user.id)
          .single();

        if (profile && stats) {
          // Calculate progress for each achievement
          const progress: Record<string, number> = {};

          // Story-related achievements
          progress['first_story'] = Math.min((stats.total_stories_completed || 0) * 100, 100);
          progress['story_lover'] = Math.min(((stats.total_stories_completed || 0) / 10) * 100, 100);
          progress['bookworm'] = Math.min(((stats.total_stories_completed || 0) / 50) * 100, 100);
          progress['story_master'] = Math.min(((stats.total_stories_completed || 0) / 100) * 100, 100);

          // Speaking achievements
          progress['first_words'] = Math.min((stats.total_speaking_time || 0) > 0 ? 100 : 0, 100);
          progress['chatterbox'] = Math.min(((stats.total_speaking_time || 0) / 60) * 100, 100);
          progress['eloquent'] = Math.min(((stats.total_speaking_time || 0) / 600) * 100, 100);

          // Streak achievements
          progress['consistent_learner'] = Math.min(((stats.current_streak || 0) / 7) * 100, 100);
          progress['dedicated'] = Math.min(((stats.current_streak || 0) / 30) * 100, 100);
          progress['unstoppable'] = Math.min(((stats.current_streak || 0) / 100) * 100, 100);

          // XP achievements
          progress['rising_star'] = Math.min(((profile.total_xp || 0) / 1000) * 100, 100);
          progress['xp_hunter'] = Math.min(((profile.total_xp || 0) / 10000) * 100, 100);

          setProgressMap(progress);
        }
      }
    } catch (error) {
      console.error('Error loading achievements:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const unlockedCount = unlockedAchievements.length;
  const totalCount = ACHIEVEMENTS.length;
  const completionPercentage = (unlockedCount / totalCount) * 100;

  // Group achievements by category
  const groupedAchievements = ACHIEVEMENTS.reduce((acc, achievement) => {
    if (!acc[achievement.category]) {
      acc[achievement.category] = [];
    }
    acc[achievement.category].push(achievement);
    return acc;
  }, {} as Record<string, Achievement[]>);

  const categoryLabels: Record<string, { label: string; emoji: string }> = {
    learning: { label: 'Learning', emoji: '📚' },
    speaking: { label: 'Speaking', emoji: '🎤' },
    streak: { label: 'Streak', emoji: '🔥' },
    social: { label: 'Social', emoji: '👥' },
    special: { label: 'Special', emoji: '⭐' },
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-4 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-purple-500 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-4 md:p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center">
                <Trophy className="w-8 h-8" />
              </div>
              <div className="flex-1">
                <h1 className="text-2xl font-bold">Achievements</h1>
                <p className="text-white/80">
                  {unlockedCount} of {totalCount} unlocked
                </p>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold">
                  {Math.round(completionPercentage)}%
                </div>
                <div className="text-white/80 text-sm">Complete</div>
              </div>
            </div>
            <div className="mt-4">
              <Progress value={completionPercentage} className="bg-white/20" size="md" />
            </div>
          </Card>
        </motion.div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Common', count: unlockedAchievements.filter(id => ACHIEVEMENTS.find(a => a.id === id)?.rarity === 'common').length, total: ACHIEVEMENTS.filter(a => a.rarity === 'common').length, color: 'text-green-500' },
            { label: 'Rare', count: unlockedAchievements.filter(id => ACHIEVEMENTS.find(a => a.id === id)?.rarity === 'rare').length, total: ACHIEVEMENTS.filter(a => a.rarity === 'rare').length, color: 'text-blue-500' },
            { label: 'Epic', count: unlockedAchievements.filter(id => ACHIEVEMENTS.find(a => a.id === id)?.rarity === 'epic').length, total: ACHIEVEMENTS.filter(a => a.rarity === 'epic').length, color: 'text-purple-500' },
            { label: 'Legendary', count: unlockedAchievements.filter(id => ACHIEVEMENTS.find(a => a.id === id)?.rarity === 'legendary').length, total: ACHIEVEMENTS.filter(a => a.rarity === 'legendary').length, color: 'text-yellow-500' },
          ].map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.05 }}
            >
              <Card className="text-center">
                <p className={`text-2xl font-bold ${stat.color}`}>
                  {stat.count}/{stat.total}
                </p>
                <p className="text-sm text-gray-500">{stat.label}</p>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Achievement Categories */}
        {Object.entries(groupedAchievements).map(([category, achievements], categoryIndex) => (
          <motion.section
            key={category}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: categoryIndex * 0.1 }}
          >
            <div className="flex items-center gap-2 mb-4">
              <span className="text-2xl">{categoryLabels[category]?.emoji || '🏆'}</span>
              <h2 className="text-xl font-bold text-gray-800">
                {categoryLabels[category]?.label || category}
              </h2>
              <span className="text-sm text-gray-500">
                ({achievements.filter(a => unlockedAchievements.includes(a.id)).length}/{achievements.length})
              </span>
            </div>
            <AchievementsList
              achievements={achievements}
              unlockedIds={unlockedAchievements}
              progressMap={progressMap}
            />
          </motion.section>
        ))}
      </div>
    </div>
  );
}
