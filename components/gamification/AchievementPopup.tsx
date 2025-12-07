'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, X, ChevronRight } from 'lucide-react';
import { Achievement } from '@/types/achievement';

interface AchievementPopupProps {
  achievement: Achievement;
  onClose: () => void;
  autoClose?: boolean;
  autoCloseDelay?: number;
}

export function AchievementPopup({
  achievement,
  onClose,
  autoClose = true,
  autoCloseDelay = 5000
}: AchievementPopupProps) {
  useEffect(() => {
    if (autoClose) {
      const timer = setTimeout(onClose, autoCloseDelay);
      return () => clearTimeout(timer);
    }
  }, [autoClose, autoCloseDelay, onClose]);

  const getRarityColor = () => {
    switch (achievement.rarity) {
      case 'legendary':
        return 'from-yellow-400 via-orange-500 to-red-500';
      case 'epic':
        return 'from-purple-500 to-pink-500';
      case 'rare':
        return 'from-blue-400 to-cyan-400';
      default:
        return 'from-green-400 to-emerald-500';
    }
  };

  const getRarityGlow = () => {
    switch (achievement.rarity) {
      case 'legendary':
        return 'shadow-[0_0_30px_rgba(255,165,0,0.5)]';
      case 'epic':
        return 'shadow-[0_0_30px_rgba(168,85,247,0.5)]';
      case 'rare':
        return 'shadow-[0_0_20px_rgba(59,130,246,0.4)]';
      default:
        return 'shadow-xl';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -100, scale: 0.8 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -50, scale: 0.9 }}
      className="fixed top-4 left-1/2 -translate-x-1/2 z-50"
    >
      <div
        className={`bg-gradient-to-r ${getRarityColor()} p-1 rounded-2xl ${getRarityGlow()}`}
      >
        <div className="bg-white rounded-xl p-4 flex items-center gap-4">
          <motion.div
            animate={{ rotate: [0, -10, 10, 0], scale: [1, 1.1, 1] }}
            transition={{ duration: 0.5, repeat: 2 }}
            className="text-4xl"
          >
            {achievement.icon}
          </motion.div>

          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <Trophy className="w-4 h-4 text-yellow-500" />
              <span className="text-xs font-medium text-gray-500 uppercase">
                Achievement Unlocked!
              </span>
            </div>
            <h3 className="font-bold text-gray-800">{achievement.name}</h3>
            <p className="text-sm text-gray-500">{achievement.description}</p>
            {achievement.xpReward && (
              <p className="text-sm text-purple-600 font-medium mt-1">
                +{achievement.xpReward} XP
              </p>
            )}
          </div>

          <button
            onClick={onClose}
            className="p-1 text-gray-400 hover:text-gray-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}

interface AchievementToastProps {
  achievements: Achievement[];
  onDismiss: (id: string) => void;
}

export function AchievementToastContainer({ achievements, onDismiss }: AchievementToastProps) {
  return (
    <div className="fixed top-4 right-4 z-50 space-y-2">
      <AnimatePresence>
        {achievements.map((achievement) => (
          <AchievementToast
            key={achievement.id}
            achievement={achievement}
            onClose={() => onDismiss(achievement.id)}
          />
        ))}
      </AnimatePresence>
    </div>
  );
}

interface AchievementToastSingleProps {
  achievement: Achievement;
  onClose: () => void;
}

function AchievementToast({ achievement, onClose }: AchievementToastSingleProps) {
  useEffect(() => {
    const timer = setTimeout(onClose, 4000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <motion.div
      initial={{ opacity: 0, x: 100, scale: 0.8 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 100, scale: 0.8 }}
      className="bg-white rounded-xl shadow-lg p-3 flex items-center gap-3 min-w-[280px] border border-gray-100"
    >
      <motion.span
        animate={{ scale: [1, 1.2, 1] }}
        transition={{ duration: 0.3 }}
        className="text-2xl"
      >
        {achievement.icon}
      </motion.span>
      <div className="flex-1">
        <p className="text-xs text-purple-600 font-medium">New Achievement!</p>
        <p className="font-bold text-gray-800 text-sm">{achievement.name}</p>
      </div>
      <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
        <X className="w-4 h-4" />
      </button>
    </motion.div>
  );
}

interface AchievementCardProps {
  achievement: Achievement;
  isUnlocked?: boolean;
  progress?: number;
  onClick?: () => void;
}

export function AchievementCard({
  achievement,
  isUnlocked = false,
  progress = 0,
  onClick
}: AchievementCardProps) {
  const getRarityBorder = () => {
    if (!isUnlocked) return 'border-gray-200';
    switch (achievement.rarity) {
      case 'legendary':
        return 'border-yellow-400';
      case 'epic':
        return 'border-purple-400';
      case 'rare':
        return 'border-blue-400';
      default:
        return 'border-green-400';
    }
  };

  const getRarityBadge = () => {
    if (!isUnlocked) return null;
    const colors = {
      legendary: 'bg-yellow-100 text-yellow-700',
      epic: 'bg-purple-100 text-purple-700',
      rare: 'bg-blue-100 text-blue-700',
      common: 'bg-green-100 text-green-700',
    };
    return (
      <span className={`text-xs px-2 py-0.5 rounded-full ${colors[achievement.rarity]}`}>
        {achievement.rarity}
      </span>
    );
  };

  return (
    <motion.button
      onClick={onClick}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      className={`w-full text-left bg-white rounded-xl p-4 border-2 transition-all ${getRarityBorder()} ${
        isUnlocked ? 'shadow-sm' : 'opacity-60'
      }`}
    >
      <div className="flex items-start gap-3">
        <div
          className={`text-3xl ${isUnlocked ? '' : 'grayscale opacity-50'}`}
        >
          {achievement.icon}
        </div>
        <div className="flex-1">
          <div className="flex items-center justify-between mb-1">
            <h3 className={`font-bold ${isUnlocked ? 'text-gray-800' : 'text-gray-400'}`}>
              {achievement.name}
            </h3>
            {getRarityBadge()}
          </div>
          <p className={`text-sm ${isUnlocked ? 'text-gray-500' : 'text-gray-400'}`}>
            {achievement.description}
          </p>

          {!isUnlocked && progress > 0 && (
            <div className="mt-2">
              <div className="flex justify-between text-xs text-gray-400 mb-1">
                <span>Progress</span>
                <span>{Math.round(progress)}%</span>
              </div>
              <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-gradient-to-r from-purple-400 to-pink-400 rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}

          {isUnlocked && achievement.xpReward && (
            <p className="text-xs text-purple-600 mt-1">+{achievement.xpReward} XP earned</p>
          )}
        </div>
        {onClick && (
          <ChevronRight className={`w-5 h-5 ${isUnlocked ? 'text-gray-400' : 'text-gray-300'}`} />
        )}
      </div>
    </motion.button>
  );
}

interface AchievementsListProps {
  achievements: Achievement[];
  unlockedIds: string[];
  progressMap?: Record<string, number>;
}

export function AchievementsList({ achievements, unlockedIds, progressMap = {} }: AchievementsListProps) {
  const [selectedAchievement, setSelectedAchievement] = useState<Achievement | null>(null);

  const sortedAchievements = [...achievements].sort((a, b) => {
    const aUnlocked = unlockedIds.includes(a.id);
    const bUnlocked = unlockedIds.includes(b.id);
    if (aUnlocked !== bUnlocked) return bUnlocked ? 1 : -1;

    const rarityOrder = { legendary: 0, epic: 1, rare: 2, common: 3 };
    return rarityOrder[a.rarity] - rarityOrder[b.rarity];
  });

  return (
    <div className="space-y-3">
      {sortedAchievements.map((achievement) => (
        <AchievementCard
          key={achievement.id}
          achievement={achievement}
          isUnlocked={unlockedIds.includes(achievement.id)}
          progress={progressMap[achievement.id] || 0}
          onClick={() => setSelectedAchievement(achievement)}
        />
      ))}

      <AnimatePresence>
        {selectedAchievement && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={() => setSelectedAchievement(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-2xl p-6 max-w-sm w-full text-center"
            >
              <div className="text-6xl mb-4">{selectedAchievement.icon}</div>
              <h2 className="text-xl font-bold text-gray-800 mb-2">
                {selectedAchievement.name}
              </h2>
              <p className="text-gray-500 mb-4">{selectedAchievement.description}</p>
              {selectedAchievement.xpReward && (
                <p className="text-purple-600 font-medium mb-4">
                  Reward: +{selectedAchievement.xpReward} XP
                </p>
              )}
              <button
                onClick={() => setSelectedAchievement(null)}
                className="bg-purple-600 text-white px-6 py-2 rounded-full hover:bg-purple-700"
              >
                Close
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
