'use client';

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, MicOff, Volume2, RefreshCw, Star, ChevronRight, Check, Award } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Progress } from '@/components/ui/Progress';
import { useSpeechSynthesis } from '@/lib/hooks/useSpeechSynthesis';
import { useSpeechRecognition } from '@/lib/hooks/useSpeechRecognition';
import { evaluatePronunciation } from '@/lib/speech/pronunciationEvaluator';

interface PracticePhrase {
  id: number;
  text: string;
  textKo: string;
  difficulty: 'easy' | 'medium' | 'hard';
  category: string;
}

const practiceCategories = [
  { id: 'greetings', label: 'Greetings', emoji: '👋' },
  { id: 'daily', label: 'Daily Phrases', emoji: '🏠' },
  { id: 'travel', label: 'Travel', emoji: '✈️' },
  { id: 'business', label: 'Business', emoji: '💼' },
  { id: 'tongue_twisters', label: 'Tongue Twisters', emoji: '👅' },
];

const phrases: PracticePhrase[] = [
  // Greetings
  { id: 1, text: 'Hello, how are you today?', textKo: '안녕하세요, 오늘 어떠세요?', difficulty: 'easy', category: 'greetings' },
  { id: 2, text: 'Nice to meet you.', textKo: '만나서 반갑습니다.', difficulty: 'easy', category: 'greetings' },
  { id: 3, text: 'Good morning! Did you sleep well?', textKo: '좋은 아침이에요! 잘 주무셨어요?', difficulty: 'easy', category: 'greetings' },
  { id: 4, text: "It's a pleasure to make your acquaintance.", textKo: '당신을 알게 되어 기쁩니다.', difficulty: 'hard', category: 'greetings' },

  // Daily
  { id: 5, text: 'What time is it?', textKo: '지금 몇 시예요?', difficulty: 'easy', category: 'daily' },
  { id: 6, text: 'Could you please help me?', textKo: '도와주시겠어요?', difficulty: 'easy', category: 'daily' },
  { id: 7, text: 'I would like a cup of coffee, please.', textKo: '커피 한 잔 주세요.', difficulty: 'medium', category: 'daily' },
  { id: 8, text: 'The weather is beautiful today, isn\'t it?', textKo: '오늘 날씨가 정말 좋죠?', difficulty: 'medium', category: 'daily' },

  // Travel
  { id: 9, text: 'Where is the nearest subway station?', textKo: '가장 가까운 지하철역이 어디예요?', difficulty: 'medium', category: 'travel' },
  { id: 10, text: 'I\'d like to book a room for two nights.', textKo: '2박으로 방을 예약하고 싶습니다.', difficulty: 'medium', category: 'travel' },
  { id: 11, text: 'Could you recommend a good restaurant nearby?', textKo: '근처에 좋은 식당 추천해주시겠어요?', difficulty: 'hard', category: 'travel' },

  // Business
  { id: 12, text: 'Let me introduce myself.', textKo: '제 소개를 하겠습니다.', difficulty: 'easy', category: 'business' },
  { id: 13, text: 'I\'m looking forward to working with you.', textKo: '함께 일하게 되어 기대됩니다.', difficulty: 'medium', category: 'business' },
  { id: 14, text: 'Could we schedule a meeting for next week?', textKo: '다음 주에 회의 일정을 잡을 수 있을까요?', difficulty: 'hard', category: 'business' },

  // Tongue Twisters
  { id: 15, text: 'She sells seashells by the seashore.', textKo: '그녀는 해변에서 조개껍데기를 팝니다.', difficulty: 'hard', category: 'tongue_twisters' },
  { id: 16, text: 'Peter Piper picked a peck of pickled peppers.', textKo: '피터 파이퍼는 절인 고추 한 다발을 땄습니다.', difficulty: 'hard', category: 'tongue_twisters' },
  { id: 17, text: 'How much wood would a woodchuck chuck?', textKo: '마멋은 나무를 얼마나 던질까요?', difficulty: 'hard', category: 'tongue_twisters' },
];

export default function PronunciationPage() {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [currentPhraseIndex, setCurrentPhraseIndex] = useState(0);
  const [scores, setScores] = useState<Record<number, number>>({});
  const [currentScore, setCurrentScore] = useState<number | null>(null);
  const [feedback, setFeedback] = useState('');
  const [spokenText, setSpokenText] = useState('');
  const [showResult, setShowResult] = useState(false);

  const { speak, isSpeaking, voices } = useSpeechSynthesis();
  const { transcript, isListening, startListening, stopListening, resetTranscript, isSupported } =
    useSpeechRecognition();

  const categoryPhrases = selectedCategory
    ? phrases.filter((p) => p.category === selectedCategory)
    : [];
  const currentPhrase = categoryPhrases[currentPhraseIndex];

  const handleListen = useCallback(() => {
    if (currentPhrase) {
      const englishVoice = voices.find(
        (v) => v.lang.startsWith('en') && v.name.includes('Female')
      ) || voices.find((v) => v.lang.startsWith('en'));
      speak(currentPhrase.text, englishVoice || undefined);
    }
  }, [currentPhrase, speak, voices]);

  const handleStartRecording = () => {
    resetTranscript();
    setSpokenText('');
    setCurrentScore(null);
    setFeedback('');
    startListening();
  };

  const handleStopRecording = () => {
    stopListening();
    // Evaluate after a short delay to get final transcript
    setTimeout(() => {
      if (transcript && currentPhrase) {
        const result = evaluatePronunciation(currentPhrase.text, transcript);
        setCurrentScore(result.overallScore);
        setFeedback(result.feedback.join(' '));
        setSpokenText(transcript);
        setScores((prev) => ({ ...prev, [currentPhrase.id]: result.overallScore }));
      }
    }, 500);
  };

  const handleNext = () => {
    if (currentPhraseIndex < categoryPhrases.length - 1) {
      setCurrentPhraseIndex((prev) => prev + 1);
      setCurrentScore(null);
      setFeedback('');
      setSpokenText('');
      resetTranscript();
    } else {
      setShowResult(true);
    }
  };

  const handleTryAgain = () => {
    setCurrentScore(null);
    setFeedback('');
    setSpokenText('');
    resetTranscript();
  };

  const handleBackToCategories = () => {
    setSelectedCategory(null);
    setCurrentPhraseIndex(0);
    setScores({});
    setCurrentScore(null);
    setShowResult(false);
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-500';
    if (score >= 60) return 'text-yellow-500';
    return 'text-red-500';
  };

  const getScoreBg = (score: number) => {
    if (score >= 80) return 'bg-green-50';
    if (score >= 60) return 'bg-yellow-50';
    return 'bg-red-50';
  };

  const averageScore = Object.keys(scores).length > 0
    ? Math.round(Object.values(scores).reduce((a, b) => a + b, 0) / Object.keys(scores).length)
    : 0;

  // Category Selection
  if (!selectedCategory) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-4 md:p-8">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-8"
          >
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-pink-500 to-purple-500 rounded-2xl mb-4">
              <Mic className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-gray-800 mb-2">Pronunciation Practice</h1>
            <p className="text-gray-600">
              Choose a category and practice speaking English
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {practiceCategories.map((category, index) => {
              const categoryPhraseCount = phrases.filter((p) => p.category === category.id).length;
              return (
                <motion.button
                  key={category.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.05 }}
                  onClick={() => setSelectedCategory(category.id)}
                  className="bg-white rounded-2xl p-6 text-left shadow-sm hover:shadow-lg transition-all border-2 border-transparent hover:border-purple-300"
                >
                  <span className="text-4xl mb-3 block">{category.emoji}</span>
                  <h3 className="font-bold text-gray-800 mb-1">{category.label}</h3>
                  <p className="text-sm text-gray-500">{categoryPhraseCount} phrases</p>
                </motion.button>
              );
            })}
          </div>

          {!isSupported && (
            <div className="mt-8 bg-yellow-50 text-yellow-700 rounded-xl p-4 text-center">
              <p>Speech recognition is not supported in your browser. Please use Chrome for the best experience.</p>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Results Screen
  if (showResult) {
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
              className="text-6xl mb-4"
            >
              {averageScore >= 80 ? '🎉' : averageScore >= 60 ? '👍' : '💪'}
            </motion.div>
            <h1 className="text-2xl font-bold text-gray-800 mb-2">Practice Complete!</h1>

            <div className={`rounded-2xl p-6 mb-6 ${getScoreBg(averageScore)}`}>
              <p className="text-sm text-gray-600 mb-1">Average Score</p>
              <p className={`text-5xl font-bold ${getScoreColor(averageScore)}`}>
                {averageScore}%
              </p>
            </div>

            <div className="space-y-2 mb-6">
              {categoryPhrases.map((phrase, index) => (
                <div
                  key={phrase.id}
                  className="flex items-center justify-between bg-gray-50 rounded-xl px-4 py-2"
                >
                  <span className="text-sm text-gray-600 truncate flex-1">
                    {index + 1}. {phrase.text}
                  </span>
                  <span className={`font-bold ${getScoreColor(scores[phrase.id] || 0)}`}>
                    {scores[phrase.id] || 0}%
                  </span>
                </div>
              ))}
            </div>

            <div className="space-y-3">
              <Button
                className="w-full"
                onClick={() => {
                  setShowResult(false);
                  setCurrentPhraseIndex(0);
                  setScores({});
                  setCurrentScore(null);
                }}
              >
                Practice Again
              </Button>
              <Button variant="outline" className="w-full" onClick={handleBackToCategories}>
                Choose Another Category
              </Button>
            </div>
          </Card>
        </motion.div>
      </div>
    );
  }

  // Practice Screen
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={handleBackToCategories}
            className="text-gray-600 hover:text-gray-800"
          >
            ← Back
          </button>
          <div className="text-center">
            <h2 className="font-bold text-gray-800">
              {practiceCategories.find((c) => c.id === selectedCategory)?.label}
            </h2>
            <p className="text-sm text-gray-500">
              {currentPhraseIndex + 1} / {categoryPhrases.length}
            </p>
          </div>
          <div className="w-16" />
        </div>

        {/* Progress */}
        <Progress
          value={((currentPhraseIndex + 1) / categoryPhrases.length) * 100}
          className="mb-6"
        />

        {/* Phrase Card */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentPhraseIndex}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
          >
            <Card className="mb-4">
              <div className="flex items-center justify-between mb-4">
                <span
                  className={`text-xs px-2 py-1 rounded-full ${
                    currentPhrase?.difficulty === 'easy'
                      ? 'bg-green-100 text-green-700'
                      : currentPhrase?.difficulty === 'medium'
                      ? 'bg-yellow-100 text-yellow-700'
                      : 'bg-red-100 text-red-700'
                  }`}
                >
                  {currentPhrase?.difficulty}
                </span>
                <button
                  onClick={handleListen}
                  disabled={isSpeaking}
                  className="p-2 bg-purple-100 text-purple-600 rounded-full hover:bg-purple-200"
                >
                  <Volume2 className={`w-5 h-5 ${isSpeaking ? 'animate-pulse' : ''}`} />
                </button>
              </div>

              <div className="text-center mb-6">
                <p className="text-2xl font-medium text-gray-800 mb-2">
                  {currentPhrase?.text}
                </p>
                <p className="text-gray-500">{currentPhrase?.textKo}</p>
              </div>

              {/* Recording Button */}
              <div className="flex justify-center mb-4">
                <button
                  onClick={isListening ? handleStopRecording : handleStartRecording}
                  disabled={!isSupported}
                  className={`w-20 h-20 rounded-full flex items-center justify-center transition-all ${
                    isListening
                      ? 'bg-red-500 animate-pulse'
                      : 'bg-gradient-to-r from-purple-500 to-pink-500 hover:shadow-lg'
                  }`}
                >
                  {isListening ? (
                    <MicOff className="w-8 h-8 text-white" />
                  ) : (
                    <Mic className="w-8 h-8 text-white" />
                  )}
                </button>
              </div>
              <p className="text-center text-sm text-gray-500">
                {isListening ? 'Listening... Tap to stop' : 'Tap to start speaking'}
              </p>

              {/* Spoken Text */}
              {spokenText && (
                <div className="mt-4 bg-gray-50 rounded-xl p-4 text-center">
                  <p className="text-sm text-gray-500 mb-1">You said:</p>
                  <p className="text-lg text-gray-800">{spokenText}</p>
                </div>
              )}

              {/* Score */}
              {currentScore !== null && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className={`mt-4 rounded-xl p-4 text-center ${getScoreBg(currentScore)}`}
                >
                  <div className="flex items-center justify-center gap-2 mb-2">
                    <Star className={`w-6 h-6 ${getScoreColor(currentScore)}`} />
                    <span className={`text-3xl font-bold ${getScoreColor(currentScore)}`}>
                      {currentScore}%
                    </span>
                  </div>
                  <p className="text-gray-600">{feedback}</p>
                </motion.div>
              )}
            </Card>

            {/* Actions */}
            <div className="flex gap-3">
              {currentScore !== null && (
                <Button variant="outline" className="flex-1" onClick={handleTryAgain}>
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Try Again
                </Button>
              )}
              <Button
                className="flex-1"
                onClick={handleNext}
                disabled={currentScore === null}
                rightIcon={
                  currentPhraseIndex === categoryPhrases.length - 1 ? (
                    <Award className="w-5 h-5" />
                  ) : (
                    <ChevronRight className="w-5 h-5" />
                  )
                }
              >
                {currentPhraseIndex === categoryPhrases.length - 1 ? 'See Results' : 'Next'}
              </Button>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
