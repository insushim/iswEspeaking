'use client';

import { useEffect, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BookOpen,
  Headphones,
  Mic,
  Volume2,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  ArrowLeft,
  Check,
  X,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Award,
  Star,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Progress } from '@/components/ui/Progress';
import { Tabs } from '@/components/ui/Tabs';
import { Modal } from '@/components/ui/Modal';
import { getSupabaseClient } from '@/lib/supabase/client';
import { useSpeechSynthesis } from '@/lib/hooks/useSpeechSynthesis';
import { useSpeechRecognition } from '@/lib/hooks/useSpeechRecognition';
import { evaluatePronunciation } from '@/lib/speech/pronunciationEvaluator';
import { Story } from '@/types/story';

type LearningMode = 'reading' | 'listening' | 'speaking' | 'shadowing' | 'quiz';

interface QuizQuestion {
  question: string;
  questionKo: string;
  options: string[];
  correctAnswer: number;
}

export default function LessonPage() {
  const params = useParams();
  const router = useRouter();
  const lessonId = params.lessonId as string;

  const [story, setStory] = useState<Story | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [currentMode, setCurrentMode] = useState<LearningMode>('reading');
  const [currentSentenceIndex, setCurrentSentenceIndex] = useState(0);
  const [showTranslation, setShowTranslation] = useState(true);
  const [completedModes, setCompletedModes] = useState<LearningMode[]>([]);

  // Speaking mode state
  const [pronunciationScore, setPronunciationScore] = useState<number | null>(null);
  const [pronunciationFeedback, setPronunciationFeedback] = useState<string>('');
  const [spokenText, setSpokenText] = useState('');

  // Quiz mode state
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([]);
  const [currentQuizIndex, setCurrentQuizIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [quizScore, setQuizScore] = useState(0);
  const [showQuizResult, setShowQuizResult] = useState(false);

  // Completion modal
  const [showCompletionModal, setShowCompletionModal] = useState(false);
  const [earnedXP, setEarnedXP] = useState(0);

  // Hooks
  const { speak, stop, isSpeaking, voices } = useSpeechSynthesis();
  const { transcript, isListening, startListening, stopListening, resetTranscript } =
    useSpeechRecognition();

  // Parse sentences from story content
  const storySentences = story?.content?.sentences || [];
  const sentences = storySentences.map((s) => s.text);
  const translations = storySentences.map((s) => s.translation);

  const currentSentence = sentences[currentSentenceIndex] || '';
  const currentTranslation = translations[currentSentenceIndex] || '';

  useEffect(() => {
    loadStory();
  }, [lessonId]);

  useEffect(() => {
    if (transcript && currentMode === 'speaking') {
      setSpokenText(transcript);
    }
  }, [transcript, currentMode]);

  const loadStory = async () => {
    try {
      const supabase = getSupabaseClient();
      const { data } = await supabase
        .from('stories')
        .select('*')
        .eq('id', lessonId)
        .single();

      if (data) {
        setStory(data as Story);
        // Generate quiz questions
        generateQuizQuestions(data as Story);
      }
    } catch (error) {
      console.error('Error loading story:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const generateQuizQuestions = (storyData: Story) => {
    // Simple quiz generation based on vocabulary
    const vocab = storyData.vocabulary || [];
    const questions: QuizQuestion[] = vocab.slice(0, 5).map((word) => ({
      question: `What does "${word.word}" mean?`,
      questionKo: `"${word.word}"의 의미는 무엇인가요?`,
      options: [
        word.meaning,
        'Something else',
        'Another meaning',
        'Different word',
      ],
      correctAnswer: 0,
    }));

    // Shuffle options for each question
    questions.forEach((q) => {
      const correctAnswer = q.options[0];
      q.options = q.options.sort(() => Math.random() - 0.5);
      q.correctAnswer = q.options.indexOf(correctAnswer);
    });

    setQuizQuestions(questions);
  };

  const handleSpeak = useCallback(() => {
    if (isSpeaking) {
      stop();
    } else {
      const englishVoice = voices.find(
        (v) => v.lang.startsWith('en') && v.name.includes('Female')
      ) || voices.find((v) => v.lang.startsWith('en'));
      speak(currentSentence, englishVoice || undefined);
    }
  }, [isSpeaking, stop, speak, currentSentence, voices]);

  const handleNextSentence = () => {
    if (currentSentenceIndex < sentences.length - 1) {
      setCurrentSentenceIndex((prev) => prev + 1);
      setPronunciationScore(null);
      setSpokenText('');
      resetTranscript();
    } else {
      // Mode completed
      if (!completedModes.includes(currentMode)) {
        setCompletedModes((prev) => [...prev, currentMode]);
      }
    }
  };

  const handlePrevSentence = () => {
    if (currentSentenceIndex > 0) {
      setCurrentSentenceIndex((prev) => prev - 1);
      setPronunciationScore(null);
      setSpokenText('');
      resetTranscript();
    }
  };

  const handleSpeakingStart = () => {
    resetTranscript();
    setSpokenText('');
    setPronunciationScore(null);
    startListening();
  };

  const handleSpeakingStop = async () => {
    stopListening();

    // Wait for final transcript
    setTimeout(() => {
      if (transcript) {
        const result = evaluatePronunciation(currentSentence, transcript);
        setPronunciationScore(result.overallScore);
        setPronunciationFeedback(result.feedback.join(' '));
        setSpokenText(transcript);
      }
    }, 500);
  };

  const handleQuizAnswer = (answerIndex: number) => {
    setSelectedAnswer(answerIndex);
    if (answerIndex === quizQuestions[currentQuizIndex].correctAnswer) {
      setQuizScore((prev) => prev + 1);
    }
  };

  const handleNextQuizQuestion = () => {
    if (currentQuizIndex < quizQuestions.length - 1) {
      setCurrentQuizIndex((prev) => prev + 1);
      setSelectedAnswer(null);
    } else {
      setShowQuizResult(true);
      if (!completedModes.includes('quiz')) {
        setCompletedModes((prev) => [...prev, 'quiz']);
      }
    }
  };

  const handleCompleteLesson = async () => {
    const xp = completedModes.length * 20 + (story?.difficultyLevel || 1) * 10;
    setEarnedXP(xp);
    setShowCompletionModal(true);

    // Save progress
    try {
      const supabase = getSupabaseClient();
      const { data: userData } = await supabase.auth.getUser();

      if (userData.user && story) {
        // Update story progress
        await supabase
          .from('stories')
          .update({ is_completed: true, progress: 100 })
          .eq('id', story.id);

        // Update user XP
        await supabase.rpc('increment_xp', {
          user_id: userData.user.id,
          xp_amount: xp,
        });
      }
    } catch (error) {
      console.error('Error saving progress:', error);
    }
  };

  const progress = sentences.length > 0
    ? ((currentSentenceIndex + 1) / sentences.length) * 100
    : 0;

  const modes = [
    { id: 'reading', label: 'Reading', icon: BookOpen },
    { id: 'listening', label: 'Listening', icon: Headphones },
    { id: 'speaking', label: 'Speaking', icon: Mic },
    { id: 'shadowing', label: 'Shadowing', icon: Volume2 },
    { id: 'quiz', label: 'Quiz', icon: Award },
  ];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-4 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-purple-500 border-t-transparent" />
      </div>
    );
  }

  if (!story) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-4 flex items-center justify-center">
        <Card className="text-center p-8">
          <h2 className="text-xl font-bold text-gray-800 mb-2">Story not found</h2>
          <p className="text-gray-600 mb-4">The story you're looking for doesn't exist.</p>
          <Button onClick={() => router.push('/learn')}>Back to Stories</Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
      {/* Header */}
      <div className="bg-white border-b sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <button
              onClick={() => router.push('/learn')}
              className="flex items-center gap-2 text-gray-600 hover:text-gray-800"
            >
              <ArrowLeft className="w-5 h-5" />
              <span className="hidden sm:inline">Back</span>
            </button>
            <div className="flex-1 mx-4">
              <h1 className="text-lg font-bold text-gray-800 truncate text-center">
                {story.title}
              </h1>
              <Progress value={progress} size="sm" className="mt-1" />
            </div>
            <div className="text-sm text-gray-500">
              {currentSentenceIndex + 1}/{sentences.length}
            </div>
          </div>
        </div>
      </div>

      {/* Mode Tabs */}
      <div className="bg-white border-b overflow-x-auto">
        <div className="max-w-4xl mx-auto px-4">
          <div className="flex gap-1 py-2">
            {modes.map((mode) => (
              <button
                key={mode.id}
                onClick={() => {
                  setCurrentMode(mode.id as LearningMode);
                  setCurrentSentenceIndex(0);
                  setPronunciationScore(null);
                  setSpokenText('');
                }}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl whitespace-nowrap transition-all ${
                  currentMode === mode.id
                    ? 'bg-purple-600 text-white'
                    : completedModes.includes(mode.id as LearningMode)
                    ? 'bg-green-100 text-green-700'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <mode.icon className="w-4 h-4" />
                <span className="text-sm font-medium">{mode.label}</span>
                {completedModes.includes(mode.id as LearningMode) && (
                  <Check className="w-4 h-4" />
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto p-4">
        <AnimatePresence mode="wait">
          {currentMode === 'quiz' ? (
            // Quiz Mode
            <motion.div
              key="quiz"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              {showQuizResult ? (
                <Card className="text-center p-8">
                  <div className="text-6xl mb-4">
                    {quizScore >= quizQuestions.length * 0.8 ? '🎉' : quizScore >= quizQuestions.length * 0.5 ? '👍' : '💪'}
                  </div>
                  <h2 className="text-2xl font-bold text-gray-800 mb-2">Quiz Complete!</h2>
                  <p className="text-gray-600 mb-4">
                    You got {quizScore} out of {quizQuestions.length} correct!
                  </p>
                  <div className="flex gap-3 justify-center">
                    <Button
                      variant="outline"
                      onClick={() => {
                        setCurrentQuizIndex(0);
                        setSelectedAnswer(null);
                        setQuizScore(0);
                        setShowQuizResult(false);
                      }}
                    >
                      Try Again
                    </Button>
                    <Button onClick={handleCompleteLesson}>Complete Lesson</Button>
                  </div>
                </Card>
              ) : quizQuestions.length > 0 ? (
                <Card>
                  <div className="mb-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-gray-500">
                        Question {currentQuizIndex + 1} of {quizQuestions.length}
                      </span>
                      <span className="text-sm font-medium text-purple-600">
                        Score: {quizScore}
                      </span>
                    </div>
                    <Progress value={((currentQuizIndex + 1) / quizQuestions.length) * 100} />
                  </div>

                  <h2 className="text-xl font-bold text-gray-800 mb-2">
                    {quizQuestions[currentQuizIndex].question}
                  </h2>
                  <p className="text-gray-500 mb-6">
                    {quizQuestions[currentQuizIndex].questionKo}
                  </p>

                  <div className="space-y-3">
                    {quizQuestions[currentQuizIndex].options.map((option, index) => (
                      <button
                        key={index}
                        onClick={() => handleQuizAnswer(index)}
                        disabled={selectedAnswer !== null}
                        className={`w-full p-4 rounded-xl text-left transition-all ${
                          selectedAnswer === null
                            ? 'bg-gray-50 hover:bg-gray-100 border-2 border-gray-200'
                            : index === quizQuestions[currentQuizIndex].correctAnswer
                            ? 'bg-green-100 border-2 border-green-500 text-green-700'
                            : selectedAnswer === index
                            ? 'bg-red-100 border-2 border-red-500 text-red-700'
                            : 'bg-gray-50 border-2 border-gray-200'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-medium">{option}</span>
                          {selectedAnswer !== null && (
                            <>
                              {index === quizQuestions[currentQuizIndex].correctAnswer && (
                                <Check className="w-5 h-5 text-green-600" />
                              )}
                              {selectedAnswer === index &&
                                index !== quizQuestions[currentQuizIndex].correctAnswer && (
                                  <X className="w-5 h-5 text-red-600" />
                                )}
                            </>
                          )}
                        </div>
                      </button>
                    ))}
                  </div>

                  {selectedAnswer !== null && (
                    <Button className="w-full mt-6" onClick={handleNextQuizQuestion}>
                      {currentQuizIndex < quizQuestions.length - 1 ? 'Next Question' : 'See Results'}
                    </Button>
                  )}
                </Card>
              ) : (
                <Card className="text-center p-8">
                  <p className="text-gray-600">No quiz questions available for this story.</p>
                </Card>
              )}
            </motion.div>
          ) : (
            // Reading, Listening, Speaking, Shadowing Modes
            <motion.div
              key={currentMode}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-4"
            >
              <Card className="min-h-[300px] flex flex-col justify-center">
                {/* Sentence Display */}
                <div className="text-center space-y-6">
                  <motion.p
                    key={currentSentenceIndex}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-2xl md:text-3xl font-medium text-gray-800 leading-relaxed"
                  >
                    {currentSentence}
                  </motion.p>

                  {showTranslation && (
                    <motion.p
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="text-lg text-gray-500"
                    >
                      {currentTranslation}
                    </motion.p>
                  )}
                </div>

                {/* Mode-specific controls */}
                {(currentMode === 'listening' || currentMode === 'shadowing') && (
                  <div className="flex justify-center mt-8">
                    <Button
                      size="lg"
                      onClick={handleSpeak}
                      leftIcon={isSpeaking ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
                    >
                      {isSpeaking ? 'Pause' : 'Listen'}
                    </Button>
                  </div>
                )}

                {currentMode === 'speaking' && (
                  <div className="mt-8 space-y-4">
                    <div className="flex justify-center">
                      <Button
                        size="lg"
                        variant={isListening ? 'danger' : 'primary'}
                        onClick={isListening ? handleSpeakingStop : handleSpeakingStart}
                        leftIcon={<Mic className={`w-5 h-5 ${isListening ? 'animate-pulse' : ''}`} />}
                      >
                        {isListening ? 'Stop Recording' : 'Start Speaking'}
                      </Button>
                    </div>

                    {spokenText && (
                      <div className="bg-gray-50 rounded-xl p-4 text-center">
                        <p className="text-sm text-gray-500 mb-1">You said:</p>
                        <p className="text-lg text-gray-800">{spokenText}</p>
                      </div>
                    )}

                    {pronunciationScore !== null && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className={`rounded-xl p-4 text-center ${
                          pronunciationScore >= 80
                            ? 'bg-green-50'
                            : pronunciationScore >= 60
                            ? 'bg-yellow-50'
                            : 'bg-red-50'
                        }`}
                      >
                        <div className="flex items-center justify-center gap-2 mb-2">
                          <Star
                            className={`w-6 h-6 ${
                              pronunciationScore >= 80
                                ? 'text-green-500'
                                : pronunciationScore >= 60
                                ? 'text-yellow-500'
                                : 'text-red-500'
                            }`}
                          />
                          <span className="text-2xl font-bold">{pronunciationScore}%</span>
                        </div>
                        <p className="text-gray-600">{pronunciationFeedback}</p>
                      </motion.div>
                    )}
                  </div>
                )}

                {currentMode === 'shadowing' && (
                  <div className="mt-4 text-center text-sm text-gray-500">
                    Listen to the sentence, then repeat it immediately after!
                  </div>
                )}
              </Card>

              {/* Navigation */}
              <div className="flex items-center justify-between">
                <Button
                  variant="outline"
                  onClick={handlePrevSentence}
                  disabled={currentSentenceIndex === 0}
                  leftIcon={<ChevronLeft className="w-5 h-5" />}
                >
                  Previous
                </Button>

                <button
                  onClick={() => setShowTranslation(!showTranslation)}
                  className="text-sm text-purple-600 hover:text-purple-700"
                >
                  {showTranslation ? 'Hide' : 'Show'} Translation
                </button>

                {currentSentenceIndex === sentences.length - 1 ? (
                  <Button
                    onClick={() => {
                      if (!completedModes.includes(currentMode)) {
                        setCompletedModes((prev) => [...prev, currentMode]);
                      }
                      if (completedModes.length >= 2) {
                        handleCompleteLesson();
                      } else {
                        // Move to next mode
                        const currentIndex = modes.findIndex((m) => m.id === currentMode);
                        if (currentIndex < modes.length - 1) {
                          setCurrentMode(modes[currentIndex + 1].id as LearningMode);
                          setCurrentSentenceIndex(0);
                        }
                      }
                    }}
                    rightIcon={<Check className="w-5 h-5" />}
                  >
                    Complete
                  </Button>
                ) : (
                  <Button onClick={handleNextSentence} rightIcon={<ChevronRight className="w-5 h-5" />}>
                    Next
                  </Button>
                )}
              </div>

              {/* Vocabulary Section */}
              {story.vocabulary && story.vocabulary.length > 0 && (
                <Card>
                  <h3 className="font-bold text-gray-800 mb-3">Key Vocabulary</h3>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                    {story.vocabulary.slice(0, 6).map((word, index) => (
                      <div
                        key={index}
                        className="bg-purple-50 rounded-xl p-3 text-center"
                      >
                        <p className="font-medium text-purple-700">{word.word}</p>
                        <p className="text-sm text-gray-600">{word.meaning}</p>
                      </div>
                    ))}
                  </div>
                </Card>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Completion Modal */}
      <Modal
        isOpen={showCompletionModal}
        onClose={() => {
          setShowCompletionModal(false);
          router.push('/learn');
        }}
        title="Lesson Complete!"
      >
        <div className="text-center">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="text-7xl mb-4"
          >
            🎉
          </motion.div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Great job!</h2>
          <p className="text-gray-600 mb-6">
            You've completed "{story?.title}"
          </p>
          <div className="bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-2xl p-6 mb-6">
            <p className="text-sm opacity-80 mb-1">You earned</p>
            <p className="text-4xl font-bold">+{earnedXP} XP</p>
          </div>
          <div className="flex gap-3">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => {
                setShowCompletionModal(false);
                router.push('/learn');
              }}
            >
              Back to Stories
            </Button>
            <Button
              className="flex-1"
              onClick={() => {
                setShowCompletionModal(false);
                router.push('/dashboard');
              }}
            >
              Dashboard
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
