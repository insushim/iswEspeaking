'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Check, X, Volume2, BarChart3 } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Progress } from '@/components/ui/Progress';
import { useSpeechSynthesis } from '@/lib/hooks/useSpeechSynthesis';
import { getSupabaseClient } from '@/lib/supabase/client';

interface Question {
  id: number;
  type: 'vocabulary' | 'grammar' | 'reading' | 'listening';
  difficulty: number;
  question: string;
  questionKo?: string;
  options: string[];
  correctAnswer: number;
  audio?: string;
}

const testQuestions: Question[] = [
  // Level 1-2: Basic vocabulary
  {
    id: 1,
    type: 'vocabulary',
    difficulty: 1,
    question: 'What is "apple" in Korean?',
    options: ['바나나', '사과', '오렌지', '포도'],
    correctAnswer: 1,
  },
  {
    id: 2,
    type: 'vocabulary',
    difficulty: 1,
    question: 'Choose the correct word: "I ___ a student."',
    options: ['am', 'is', 'are', 'be'],
    correctAnswer: 0,
  },
  // Level 3-4: Basic grammar
  {
    id: 3,
    type: 'grammar',
    difficulty: 3,
    question: 'Choose the correct sentence:',
    options: [
      'She go to school.',
      'She goes to school.',
      'She going to school.',
      'She gone to school.',
    ],
    correctAnswer: 1,
  },
  {
    id: 4,
    type: 'grammar',
    difficulty: 3,
    question: 'Which is the past tense of "eat"?',
    options: ['eated', 'ate', 'eaten', 'eating'],
    correctAnswer: 1,
  },
  // Level 5-6: Intermediate
  {
    id: 5,
    type: 'reading',
    difficulty: 5,
    question: '"The book was so interesting that I couldn\'t put it down." What does this mean?',
    questionKo: '이 문장의 의미는 무엇인가요?',
    options: [
      'The book was heavy.',
      'The book was very engaging.',
      'The book fell on the floor.',
      'The book was boring.',
    ],
    correctAnswer: 1,
  },
  {
    id: 6,
    type: 'grammar',
    difficulty: 5,
    question: 'Choose the correct form: "If I ___ rich, I would travel the world."',
    options: ['am', 'was', 'were', 'will be'],
    correctAnswer: 2,
  },
  // Level 7-8: Upper intermediate
  {
    id: 7,
    type: 'reading',
    difficulty: 7,
    question: '"She took the news with a grain of salt." What does this idiom mean?',
    options: [
      'She was very sad about the news.',
      'She didn\'t fully believe the news.',
      'She celebrated the news.',
      'She ignored the news completely.',
    ],
    correctAnswer: 1,
  },
  {
    id: 8,
    type: 'grammar',
    difficulty: 7,
    question: 'Which sentence uses the passive voice correctly?',
    options: [
      'The cake was eaten by the children.',
      'The cake eaten by the children.',
      'The cake was ate by the children.',
      'The cake is eating by the children.',
    ],
    correctAnswer: 0,
  },
  // Level 9-10: Advanced
  {
    id: 9,
    type: 'reading',
    difficulty: 9,
    question: '"The company\'s decision to downsize was met with considerable consternation among employees." What is "consternation"?',
    options: ['joy', 'anxiety and dismay', 'indifference', 'agreement'],
    correctAnswer: 1,
  },
  {
    id: 10,
    type: 'grammar',
    difficulty: 9,
    question: 'Choose the grammatically correct sentence:',
    options: [
      'Had I known about the meeting, I would have attended.',
      'If I would have known about the meeting, I had attended.',
      'Have I known about the meeting, I would attended.',
      'If I had knew about the meeting, I would have attended.',
    ],
    correctAnswer: 0,
  },
];

const levelDescriptions: Record<string, { name: string; description: string }> = {
  beginner: {
    name: 'Beginner',
    description: 'You\'re just starting your English journey. Perfect for building foundational skills!',
  },
  elementary: {
    name: 'Elementary',
    description: 'You have basic English skills. Ready to expand your vocabulary and grammar!',
  },
  intermediate: {
    name: 'Intermediate',
    description: 'Good job! You can handle everyday conversations and texts.',
  },
  upper_intermediate: {
    name: 'Upper Intermediate',
    description: 'Impressive! You can understand complex texts and express yourself fluently.',
  },
  advanced: {
    name: 'Advanced',
    description: 'Excellent! You have near-native proficiency in English.',
  },
};

function LevelTestContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isWelcome = searchParams.get('welcome') === 'true';

  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>(new Array(testQuestions.length).fill(null));
  const [showResult, setShowResult] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [determinedLevel, setDeterminedLevel] = useState<string>('');

  const { speak, isSpeaking, voices } = useSpeechSynthesis();

  const currentQuestion = testQuestions[currentIndex];
  const progress = ((currentIndex + 1) / testQuestions.length) * 100;

  const handleAnswer = (answerIndex: number) => {
    const newAnswers = [...answers];
    newAnswers[currentIndex] = answerIndex;
    setAnswers(newAnswers);
  };

  const handleNext = () => {
    if (currentIndex < testQuestions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      calculateResult();
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    }
  };

  const handleListen = () => {
    const englishVoice = voices.find((v) => v.lang.startsWith('en'));
    speak(currentQuestion.question, englishVoice || undefined);
  };

  const calculateResult = async () => {
    setIsSubmitting(true);

    // Calculate weighted score based on difficulty
    let totalScore = 0;
    let maxScore = 0;

    testQuestions.forEach((question, index) => {
      const weight = question.difficulty;
      maxScore += weight;
      if (answers[index] === question.correctAnswer) {
        totalScore += weight;
      }
    });

    const percentage = (totalScore / maxScore) * 100;

    // Determine level
    let level: string;
    if (percentage < 20) {
      level = 'beginner';
    } else if (percentage < 40) {
      level = 'elementary';
    } else if (percentage < 60) {
      level = 'intermediate';
    } else if (percentage < 80) {
      level = 'upper_intermediate';
    } else {
      level = 'advanced';
    }

    setDeterminedLevel(level);

    // Save to database
    try {
      const supabase = getSupabaseClient();
      const { data: userData } = await supabase.auth.getUser();

      if (userData.user) {
        await supabase
          .from('profiles')
          .update({ english_level: level })
          .eq('id', userData.user.id);
      }
    } catch (error) {
      console.error('Error saving level:', error);
    }

    setShowResult(true);
    setIsSubmitting(false);
  };

  if (showResult) {
    const levelInfo = levelDescriptions[determinedLevel];

    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-4 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-md w-full"
        >
          <Card className="text-center">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: 'spring' }}
              className="text-7xl mb-4"
            >
              🎉
            </motion.div>
            <h1 className="text-2xl font-bold text-gray-800 mb-2">Level Test Complete!</h1>
            <p className="text-gray-600 mb-6">Your English level has been determined</p>

            <div className="bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-2xl p-6 mb-6">
              <p className="text-sm opacity-80 mb-1">Your Level</p>
              <h2 className="text-3xl font-bold mb-2">{levelInfo.name}</h2>
              <p className="text-sm opacity-90">{levelInfo.description}</p>
            </div>

            <div className="space-y-3">
              <p className="text-sm text-gray-500">
                We'll recommend stories and exercises matching your level.
              </p>
              <Button className="w-full" onClick={() => router.push('/dashboard')}>
                Go to Dashboard
              </Button>
              <Button
                variant="outline"
                className="w-full"
                onClick={() => {
                  setShowResult(false);
                  setCurrentIndex(0);
                  setAnswers(new Array(testQuestions.length).fill(null));
                }}
              >
                Retake Test
              </Button>
            </div>
          </Card>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl mb-4">
            <BarChart3 className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-800">
            {isWelcome ? 'Welcome! Let\'s find your level' : 'Level Test'}
          </h1>
          <p className="text-gray-600 mt-1">
            Answer questions to determine your English proficiency
          </p>
        </motion.div>

        {/* Progress */}
        <div className="mb-6">
          <div className="flex justify-between text-sm text-gray-500 mb-2">
            <span>Question {currentIndex + 1} of {testQuestions.length}</span>
            <span>{Math.round(progress)}% complete</span>
          </div>
          <Progress value={progress} />
        </div>

        {/* Question Card */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentIndex}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
          >
            <Card>
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm text-purple-600 font-medium capitalize">
                  {currentQuestion.type}
                </span>
                <span className="text-sm text-gray-400">
                  Difficulty: {currentQuestion.difficulty}/10
                </span>
              </div>

              <div className="flex items-start justify-between gap-4 mb-6">
                <div>
                  <h2 className="text-xl font-bold text-gray-800 mb-1">
                    {currentQuestion.question}
                  </h2>
                  {currentQuestion.questionKo && (
                    <p className="text-gray-500">{currentQuestion.questionKo}</p>
                  )}
                </div>
                {currentQuestion.type === 'listening' && (
                  <button
                    onClick={handleListen}
                    disabled={isSpeaking}
                    className="p-2 bg-purple-100 text-purple-600 rounded-full hover:bg-purple-200"
                  >
                    <Volume2 className={`w-5 h-5 ${isSpeaking ? 'animate-pulse' : ''}`} />
                  </button>
                )}
              </div>

              <div className="space-y-3">
                {currentQuestion.options.map((option, index) => (
                  <button
                    key={index}
                    onClick={() => handleAnswer(index)}
                    className={`w-full p-4 rounded-xl text-left transition-all border-2 ${
                      answers[currentIndex] === index
                        ? 'border-purple-500 bg-purple-50 text-purple-700'
                        : 'border-gray-200 hover:border-gray-300 bg-white'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                          answers[currentIndex] === index
                            ? 'border-purple-500 bg-purple-500'
                            : 'border-gray-300'
                        }`}
                      >
                        {answers[currentIndex] === index && (
                          <Check className="w-4 h-4 text-white" />
                        )}
                      </div>
                      <span className="font-medium">{option}</span>
                    </div>
                  </button>
                ))}
              </div>

              <div className="flex justify-between mt-8">
                <Button
                  variant="outline"
                  onClick={handlePrev}
                  disabled={currentIndex === 0}
                >
                  Previous
                </Button>
                <Button
                  onClick={handleNext}
                  disabled={answers[currentIndex] === null}
                  isLoading={isSubmitting}
                  rightIcon={<ArrowRight className="w-5 h-5" />}
                >
                  {currentIndex === testQuestions.length - 1 ? 'Finish' : 'Next'}
                </Button>
              </div>
            </Card>
          </motion.div>
        </AnimatePresence>

        {/* Quick navigation dots */}
        <div className="flex justify-center gap-1 mt-6">
          {testQuestions.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentIndex(index)}
              className={`w-2 h-2 rounded-full transition-all ${
                index === currentIndex
                  ? 'w-6 bg-purple-600'
                  : answers[index] !== null
                  ? 'bg-purple-300'
                  : 'bg-gray-300'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export default function LevelTestPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
      <LevelTestContent />
    </Suspense>
  );
}
