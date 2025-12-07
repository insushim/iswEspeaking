'use client';

import { motion } from 'framer-motion';
import { Star, Zap } from 'lucide-react';
import { getXPProgress, getLevelInfo, getXPToNextLevel } from '@/lib/utils/levelSystem';

interface XPBarProps {
  totalXP: number;
  showDetails?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function XPBar({ totalXP, showDetails = true, size = 'md', className = '' }: XPBarProps) {
  const xpProgress = getXPProgress(totalXP);
  const levelInfo = xpProgress.levelInfo;
  const xpToNextLevel = getXPToNextLevel(totalXP);

  const sizeClasses = {
    sm: {
      container: 'h-2',
      text: 'text-xs',
      icon: 'w-3 h-3',
      levelBadge: 'text-sm px-2 py-0.5',
    },
    md: {
      container: 'h-3',
      text: 'text-sm',
      icon: 'w-4 h-4',
      levelBadge: 'text-base px-3 py-1',
    },
    lg: {
      container: 'h-4',
      text: 'text-base',
      icon: 'w-5 h-5',
      levelBadge: 'text-lg px-4 py-1.5',
    },
  };

  const sizes = sizeClasses[size];

  return (
    <div className={className}>
      {showDetails && (
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <motion.span
              className={`font-bold ${sizes.levelBadge} rounded-full`}
              style={{
                backgroundColor: `${levelInfo.color}20`,
                color: levelInfo.color
              }}
              whileHover={{ scale: 1.05 }}
            >
              Lv.{xpProgress.level}
            </motion.span>
            <span className="text-gray-600 font-medium">{levelInfo.name}</span>
            <span className="text-xl">{levelInfo.icon}</span>
          </div>
          <div className={`flex items-center gap-1 ${sizes.text} text-gray-500`}>
            <Zap className={sizes.icon} style={{ color: levelInfo.color }} />
            <span>{xpProgress.current} / {xpProgress.required} XP</span>
          </div>
        </div>
      )}

      <div className={`bg-gray-200 rounded-full overflow-hidden ${sizes.container}`}>
        <motion.div
          className="h-full rounded-full"
          style={{
            background: `linear-gradient(90deg, ${levelInfo.color}, ${levelInfo.color}dd)`
          }}
          initial={{ width: 0 }}
          animate={{ width: `${xpProgress.percent}%` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        />
      </div>

      {showDetails && xpToNextLevel > 0 && (
        <p className={`text-gray-500 mt-1 ${sizes.text}`}>
          {xpToNextLevel} XP to next level
        </p>
      )}
    </div>
  );
}

interface XPGainAnimationProps {
  amount: number;
  onComplete?: () => void;
}

export function XPGainAnimation({ amount, onComplete }: XPGainAnimationProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 0, scale: 0.5 }}
      animate={{ opacity: [0, 1, 1, 0], y: -50, scale: 1 }}
      transition={{ duration: 1.5 }}
      onAnimationComplete={onComplete}
      className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 pointer-events-none"
    >
      <div className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-6 py-3 rounded-full font-bold text-xl shadow-lg flex items-center gap-2">
        <Zap className="w-6 h-6" />
        +{amount} XP
      </div>
    </motion.div>
  );
}

interface LevelUpAnimationProps {
  level: number;
  levelInfo: { name: string; icon: string; color: string };
  onComplete?: () => void;
}

export function LevelUpAnimation({ level, levelInfo, onComplete }: LevelUpAnimationProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
      onClick={onComplete}
    >
      <motion.div
        initial={{ scale: 0, rotate: -180 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: 'spring', damping: 15 }}
        className="bg-white rounded-3xl p-8 text-center max-w-sm mx-4"
      >
        <motion.div
          animate={{
            scale: [1, 1.2, 1],
            rotate: [0, 10, -10, 0]
          }}
          transition={{
            duration: 0.5,
            repeat: 2,
            repeatType: 'reverse'
          }}
          className="text-7xl mb-4"
        >
          {levelInfo.icon}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <p className="text-gray-500 mb-2">Congratulations!</p>
          <h2 className="text-3xl font-bold mb-2" style={{ color: levelInfo.color }}>
            Level {level}!
          </h2>
          <p className="text-xl font-medium text-gray-800">{levelInfo.name}</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="mt-6"
        >
          <button
            onClick={onComplete}
            className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-8 py-3 rounded-full font-medium hover:shadow-lg transition-shadow"
          >
            Continue
          </button>
        </motion.div>

        {/* Confetti-like particles */}
        {[...Array(12)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-3 h-3 rounded-full"
            style={{
              backgroundColor: ['#FFD700', '#FF69B4', '#00CED1', '#9370DB'][i % 4],
              left: '50%',
              top: '50%',
            }}
            initial={{ x: 0, y: 0, opacity: 1 }}
            animate={{
              x: Math.cos((i * 30 * Math.PI) / 180) * 150,
              y: Math.sin((i * 30 * Math.PI) / 180) * 150,
              opacity: 0,
            }}
            transition={{ duration: 1, delay: 0.2 }}
          />
        ))}
      </motion.div>
    </motion.div>
  );
}
