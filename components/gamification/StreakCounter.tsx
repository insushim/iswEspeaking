'use client';

import { motion } from 'framer-motion';
import { Flame, Calendar, Trophy } from 'lucide-react';

interface StreakCounterProps {
  streak: number;
  longestStreak?: number;
  variant?: 'default' | 'compact' | 'detailed';
  className?: string;
}

export function StreakCounter({
  streak,
  longestStreak = 0,
  variant = 'default',
  className = ''
}: StreakCounterProps) {
  const isOnFire = streak >= 7;
  const isBurning = streak >= 30;

  const getFlameColor = () => {
    if (isBurning) return 'from-red-500 to-orange-500';
    if (isOnFire) return 'from-orange-500 to-yellow-500';
    return 'from-orange-400 to-yellow-400';
  };

  if (variant === 'compact') {
    return (
      <motion.div
        className={`flex items-center gap-1.5 bg-gradient-to-r ${getFlameColor()} text-white px-3 py-1.5 rounded-full ${className}`}
        animate={isOnFire ? { scale: [1, 1.05, 1] } : {}}
        transition={{ duration: 0.5, repeat: Infinity, repeatDelay: 2 }}
      >
        <Flame className={`w-4 h-4 ${isOnFire ? 'animate-pulse' : ''}`} />
        <span className="font-bold">{streak}</span>
      </motion.div>
    );
  }

  if (variant === 'detailed') {
    return (
      <div className={`bg-white rounded-2xl p-6 shadow-sm ${className}`}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-gray-800">Learning Streak</h3>
          <motion.div
            className={`p-2 rounded-full bg-gradient-to-r ${getFlameColor()}`}
            animate={isOnFire ? { scale: [1, 1.1, 1] } : {}}
            transition={{ duration: 0.5, repeat: Infinity, repeatDelay: 2 }}
          >
            <Flame className="w-5 h-5 text-white" />
          </motion.div>
        </div>

        <div className="flex items-end gap-4">
          <div>
            <motion.p
              className="text-5xl font-bold bg-gradient-to-r from-orange-500 to-red-500 bg-clip-text text-transparent"
              key={streak}
              initial={{ scale: 1.2 }}
              animate={{ scale: 1 }}
            >
              {streak}
            </motion.p>
            <p className="text-gray-500">day streak</p>
          </div>

          <div className="flex-1 border-l pl-4">
            <div className="flex items-center gap-2 text-gray-600 mb-2">
              <Trophy className="w-4 h-4 text-yellow-500" />
              <span className="text-sm">Longest: {longestStreak} days</span>
            </div>
            <div className="flex items-center gap-2 text-gray-600">
              <Calendar className="w-4 h-4 text-blue-500" />
              <span className="text-sm">Keep learning daily!</span>
            </div>
          </div>
        </div>

        {/* Weekly calendar */}
        <div className="mt-4 pt-4 border-t">
          <div className="flex justify-between">
            {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, index) => {
              const isCompleted = index < (streak % 7 || 7);
              return (
                <div key={index} className="text-center">
                  <span className="text-xs text-gray-400">{day}</span>
                  <motion.div
                    className={`w-8 h-8 rounded-full mt-1 flex items-center justify-center ${
                      isCompleted
                        ? 'bg-gradient-to-r from-orange-400 to-red-400'
                        : 'bg-gray-100'
                    }`}
                    initial={isCompleted ? { scale: 0 } : {}}
                    animate={isCompleted ? { scale: 1 } : {}}
                    transition={{ delay: index * 0.1 }}
                  >
                    {isCompleted && <Flame className="w-4 h-4 text-white" />}
                  </motion.div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // Default variant
  return (
    <motion.div
      className={`flex items-center gap-3 bg-gradient-to-r ${getFlameColor()} text-white px-4 py-2 rounded-2xl ${className}`}
      animate={isOnFire ? { scale: [1, 1.02, 1] } : {}}
      transition={{ duration: 0.5, repeat: Infinity, repeatDelay: 2 }}
    >
      <div className="relative">
        <Flame className={`w-6 h-6 ${isOnFire ? 'animate-pulse' : ''}`} />
        {isBurning && (
          <motion.div
            className="absolute -top-1 -right-1 w-3 h-3 bg-white rounded-full"
            animate={{ scale: [1, 1.2, 1], opacity: [1, 0.8, 1] }}
            transition={{ duration: 0.5, repeat: Infinity }}
          />
        )}
      </div>
      <div>
        <span className="font-bold text-lg">{streak}</span>
        <span className="text-white/80 text-sm ml-1">day{streak !== 1 ? 's' : ''}</span>
      </div>
    </motion.div>
  );
}

interface StreakMilestoneProps {
  milestone: number;
  onComplete?: () => void;
}

export function StreakMilestone({ milestone, onComplete }: StreakMilestoneProps) {
  const getMilestoneEmoji = () => {
    if (milestone >= 365) return '🏆';
    if (milestone >= 100) return '💎';
    if (milestone >= 30) return '🔥';
    if (milestone >= 7) return '⭐';
    return '🎯';
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
      onClick={onComplete}
    >
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', damping: 15 }}
        className="bg-gradient-to-br from-orange-400 to-red-500 rounded-3xl p-8 text-white text-center max-w-sm mx-4"
      >
        <motion.div
          animate={{
            y: [0, -10, 0],
            rotate: [0, 5, -5, 0]
          }}
          transition={{ duration: 1, repeat: Infinity }}
          className="text-7xl mb-4"
        >
          {getMilestoneEmoji()}
        </motion.div>

        <h2 className="text-3xl font-bold mb-2">Streak Milestone!</h2>
        <p className="text-white/90 text-xl mb-6">
          {milestone} Day{milestone !== 1 ? 's' : ''} in a row!
        </p>

        <button
          onClick={onComplete}
          className="bg-white text-orange-500 px-8 py-3 rounded-full font-bold hover:bg-orange-50 transition-colors"
        >
          Awesome!
        </button>
      </motion.div>
    </motion.div>
  );
}
