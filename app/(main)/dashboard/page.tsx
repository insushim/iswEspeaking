'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { BookOpen, MessageSquare, Mic, BarChart3, Flame, Star, Clock, Target } from 'lucide-react';
import { useUserStore } from '@/lib/stores/userStore';
import { Card } from '@/components/ui/Card';
import { Progress } from '@/components/ui/Progress';
import { DashboardSkeleton } from '@/components/common/Loading';
import { getXPProgress, getLevelInfo } from '@/lib/utils/levelSystem';

const quickActions = [
  { href: '/learn', icon: BookOpen, label: 'Continue Learning', labelKo: '학습 계속하기', color: 'from-blue-500 to-blue-600' },
  { href: '/free-talk', icon: MessageSquare, label: 'Free Talk', labelKo: '프리토킹', color: 'from-purple-500 to-purple-600' },
  { href: '/pronunciation', icon: Mic, label: 'Pronunciation', labelKo: '발음 연습', color: 'from-pink-500 to-pink-600' },
  { href: '/level-test', icon: BarChart3, label: 'Level Test', labelKo: '레벨 테스트', color: 'from-green-500 to-green-600' },
];

export default function DashboardPage() {
  const { user, stats, recommendedStories, loadDashboardData } = useUserStore();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadDashboardData().finally(() => setIsLoading(false));
  }, [loadDashboardData]);

  if (isLoading) {
    return (
      <div className="p-4 md:p-8 max-w-7xl mx-auto">
        <DashboardSkeleton />
      </div>
    );
  }

  const xpProgress = user ? getXPProgress(user.totalXp) : null;
  const levelInfo = xpProgress?.levelInfo || null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Welcome Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-3xl p-6 shadow-lg"
        >
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-gray-800">
                Hello, {user?.displayName || 'Friend'}! 👋
              </h1>
              <p className="text-gray-600 mt-1">
                Ready to continue your English adventure?
              </p>
            </div>

            {/* Streak Counter */}
            <motion.div
              className="flex items-center gap-2 bg-gradient-to-r from-orange-500 to-red-500 text-white px-4 py-2 rounded-full"
              animate={{ scale: stats?.currentStreak ? [1, 1.1, 1] : 1 }}
              transition={{ duration: 0.3 }}
            >
              <Flame className="w-5 h-5" />
              <span className="font-bold">{stats?.currentStreak || 0}</span>
              <span className="text-sm opacity-90">day streak</span>
            </motion.div>
          </div>

          {/* XP Bar */}
          {xpProgress && levelInfo && (
            <div className="mt-6 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span
                    className="text-2xl font-bold"
                    style={{ color: levelInfo.color }}
                  >
                    Lv.{xpProgress.level}
                  </span>
                  <span className="text-gray-600 font-medium">{levelInfo.name}</span>
                  <span className="text-xl">{levelInfo.icon}</span>
                </div>
                <span className="text-sm text-gray-500">
                  {xpProgress.current} / {xpProgress.required} XP
                </span>
              </div>
              <Progress value={xpProgress.percent} variant="gradient" size="md" />
            </div>
          )}
        </motion.div>

        {/* Daily Goal Progress */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="bg-gradient-to-r from-purple-500 to-pink-500 text-white">
            <div className="flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center">
                  <Target className="w-8 h-8" />
                </div>
                <div>
                  <h2 className="text-xl font-bold">Daily Goal</h2>
                  <p className="text-white/80">
                    {stats?.todayStudyTime || 0} / {user?.studyGoalMinutes || 15} minutes
                  </p>
                </div>
              </div>
              <div className="w-full md:w-1/2">
                <Progress
                  value={((stats?.todayStudyTime || 0) / (user?.studyGoalMinutes || 15)) * 100}
                  size="lg"
                  className="bg-white/20"
                />
              </div>
              <div className="flex gap-6 text-center">
                <div>
                  <div className="text-2xl font-bold">{stats?.todayStoriesCompleted || 0}</div>
                  <div className="text-white/80 text-sm">Stories</div>
                </div>
                <div>
                  <div className="text-2xl font-bold">{stats?.todayWordsLearned || 0}</div>
                  <div className="text-white/80 text-sm">Words</div>
                </div>
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {quickActions.map((action, index) => (
            <motion.div
              key={action.href}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 + index * 0.05 }}
            >
              <Link href={action.href}>
                <Card
                  hoverable
                  className={`bg-gradient-to-r ${action.color} text-white text-center`}
                >
                  <action.icon className="w-8 h-8 mx-auto mb-2" />
                  <span className="font-medium text-sm md:text-base">{action.label}</span>
                  <span className="block text-xs text-white/80">{action.labelKo}</span>
                </Card>
              </Link>
            </motion.div>
          ))}
        </div>

        {/* Recommended Stories */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
              <Star className="w-5 h-5 text-yellow-500" />
              Recommended for You
            </h2>
            <Link href="/stories" className="text-purple-600 hover:text-purple-700 font-medium text-sm">
              View All
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {recommendedStories?.length > 0 ? (
              recommendedStories.slice(0, 6).map((story, index) => (
                <motion.div
                  key={story.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 + index * 0.1 }}
                >
                  <Link href={`/learn/${story.id}`}>
                    <Card hoverable>
                      <div className="aspect-video bg-gradient-to-br from-purple-100 to-pink-100 rounded-xl mb-4 flex items-center justify-center">
                        <BookOpen className="w-12 h-12 text-purple-400" />
                      </div>
                      <h3 className="font-bold text-gray-900 mb-1">{story.title}</h3>
                      <p className="text-sm text-gray-500 mb-3">{story.titleKo}</p>
                      <div className="flex items-center gap-2 text-xs text-gray-500">
                        <span className="bg-purple-100 text-purple-700 px-2 py-1 rounded-full">
                          Level {story.difficultyLevel}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {story.estimatedTime} min
                        </span>
                      </div>
                    </Card>
                  </Link>
                </motion.div>
              ))
            ) : (
              <Card className="col-span-full text-center py-12">
                <BookOpen className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <h3 className="font-medium text-gray-600 mb-2">No stories yet</h3>
                <p className="text-gray-500 text-sm mb-4">
                  Start generating AI stories to begin your learning journey!
                </p>
                <Link href="/learn">
                  <button className="bg-purple-600 text-white px-6 py-2 rounded-full hover:bg-purple-700 transition">
                    Generate Story
                  </button>
                </Link>
              </Card>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
