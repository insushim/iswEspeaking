'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Mic,
  MicOff,
  Send,
  Volume2,
  VolumeX,
  RefreshCw,
  MessageSquare,
  Sparkles,
  Bot,
  User,
  Settings,
  X,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { useSpeechSynthesis } from '@/lib/hooks/useSpeechSynthesis';
import { useSpeechRecognition } from '@/lib/hooks/useSpeechRecognition';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  contentKo?: string;
  timestamp: Date;
  grammarFeedback?: string;
}

const topics = [
  { id: 'daily', label: 'Daily Life', emoji: '🏠', description: 'Talk about everyday activities' },
  { id: 'travel', label: 'Travel', emoji: '✈️', description: 'Discuss travel experiences' },
  { id: 'food', label: 'Food', emoji: '🍕', description: 'Chat about food and cooking' },
  { id: 'hobbies', label: 'Hobbies', emoji: '🎮', description: 'Share your interests' },
  { id: 'work', label: 'Work/Study', emoji: '💼', description: 'Talk about career and studies' },
  { id: 'weather', label: 'Weather', emoji: '☀️', description: 'Discuss the weather' },
  { id: 'movies', label: 'Movies', emoji: '🎬', description: 'Chat about films and shows' },
  { id: 'free', label: 'Free Topic', emoji: '💬', description: 'Talk about anything' },
];

export default function FreeTalkPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [showTranslations, setShowTranslations] = useState(true);
  const [showGrammarFeedback, setShowGrammarFeedback] = useState(true);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const { speak, stop, isSpeaking, voices } = useSpeechSynthesis();
  const { transcript, isListening, startListening, stopListening, resetTranscript, isSupported } =
    useSpeechRecognition();

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Update input from speech recognition
  useEffect(() => {
    if (transcript) {
      setInputText(transcript);
    }
  }, [transcript]);

  const handleStartConversation = async (topic: string) => {
    setSelectedTopic(topic);
    setIsLoading(true);

    const topicInfo = topics.find((t) => t.id === topic);
    const systemMessage = `You are a friendly English tutor. Start a conversation about ${topicInfo?.label || 'any topic'}. Be encouraging and help the user practice English.`;

    try {
      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [],
          topic: topicInfo?.label,
          systemMessage,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        const assistantMessage: Message = {
          id: Date.now().toString(),
          role: 'assistant',
          content: data.response,
          contentKo: data.responseKo,
          timestamp: new Date(),
        };
        setMessages([assistantMessage]);

        if (autoSpeak) {
          speakMessage(data.response);
        }
      }
    } catch (error) {
      console.error('Error starting conversation:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendMessage = async () => {
    if (!inputText.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: inputText,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputText('');
    resetTranscript();
    setIsLoading(true);

    try {
      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...messages, userMessage].map((m) => ({
            role: m.role,
            content: m.content,
          })),
          topic: topics.find((t) => t.id === selectedTopic)?.label,
          includeGrammarFeedback: showGrammarFeedback,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        const assistantMessage: Message = {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: data.response,
          contentKo: data.responseKo,
          timestamp: new Date(),
          grammarFeedback: data.grammarFeedback,
        };
        setMessages((prev) => [...prev, assistantMessage]);

        if (autoSpeak) {
          speakMessage(data.response);
        }
      }
    } catch (error) {
      console.error('Error sending message:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const speakMessage = useCallback(
    (text: string) => {
      const englishVoice =
        voices.find((v) => v.lang.startsWith('en') && v.name.includes('Female')) ||
        voices.find((v) => v.lang.startsWith('en'));
      speak(text, englishVoice || undefined);
    },
    [speak, voices]
  );

  const handleMicClick = () => {
    if (isListening) {
      stopListening();
    } else {
      resetTranscript();
      startListening();
    }
  };

  const handleNewConversation = () => {
    setMessages([]);
    setSelectedTopic(null);
    stop();
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // Topic selection screen
  if (!selectedTopic) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-4 md:p-8">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-8"
          >
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl mb-4">
              <MessageSquare className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-gray-800 mb-2">Free Talk</h1>
            <p className="text-gray-600">
              Practice English conversation with your AI tutor
            </p>
          </motion.div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {topics.map((topic, index) => (
              <motion.button
                key={topic.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.05 }}
                onClick={() => handleStartConversation(topic.id)}
                disabled={isLoading}
                className="bg-white rounded-2xl p-6 text-center shadow-sm hover:shadow-lg transition-all border-2 border-transparent hover:border-purple-300 disabled:opacity-50"
              >
                <span className="text-4xl mb-3 block">{topic.emoji}</span>
                <h3 className="font-bold text-gray-800 mb-1">{topic.label}</h3>
                <p className="text-xs text-gray-500">{topic.description}</p>
              </motion.button>
            ))}
          </div>

          {isLoading && (
            <div className="text-center mt-8">
              <div className="inline-flex items-center gap-2 text-purple-600">
                <div className="animate-spin rounded-full h-5 w-5 border-2 border-purple-600 border-t-transparent" />
                <span>Starting conversation...</span>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Chat screen
  return (
    <div className="h-[calc(100vh-4rem)] flex flex-col bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
      {/* Header */}
      <div className="bg-white border-b px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-2xl">{topics.find((t) => t.id === selectedTopic)?.emoji}</span>
          <div>
            <h1 className="font-bold text-gray-800">
              {topics.find((t) => t.id === selectedTopic)?.label}
            </h1>
            <p className="text-xs text-gray-500">AI English Tutor</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowSettings(true)}
            className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-full"
          >
            <Settings className="w-5 h-5" />
          </button>
          <button
            onClick={handleNewConversation}
            className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-full"
          >
            <RefreshCw className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <AnimatePresence>
          {messages.map((message) => (
            <motion.div
              key={message.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] md:max-w-[70%] ${
                  message.role === 'user' ? 'order-1' : 'order-2'
                }`}
              >
                <div
                  className={`rounded-2xl px-4 py-3 ${
                    message.role === 'user'
                      ? 'bg-purple-600 text-white rounded-br-md'
                      : 'bg-white shadow-sm rounded-bl-md'
                  }`}
                >
                  <p className={message.role === 'user' ? 'text-white' : 'text-gray-800'}>
                    {message.content}
                  </p>
                  {showTranslations && message.contentKo && message.role === 'assistant' && (
                    <p className="text-sm text-gray-500 mt-2 pt-2 border-t border-gray-100">
                      {message.contentKo}
                    </p>
                  )}
                </div>

                {/* Grammar Feedback */}
                {message.grammarFeedback && showGrammarFeedback && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="mt-2 bg-yellow-50 rounded-xl px-3 py-2 text-sm"
                  >
                    <div className="flex items-center gap-1 text-yellow-700 font-medium mb-1">
                      <Sparkles className="w-4 h-4" />
                      Grammar Tip
                    </div>
                    <p className="text-yellow-800">{message.grammarFeedback}</p>
                  </motion.div>
                )}

                {/* Message actions */}
                {message.role === 'assistant' && (
                  <div className="flex items-center gap-2 mt-2">
                    <button
                      onClick={() => {
                        if (isSpeaking) {
                          stop();
                        } else {
                          speakMessage(message.content);
                        }
                      }}
                      className="text-gray-400 hover:text-purple-600 p-1"
                    >
                      {isSpeaking ? (
                        <VolumeX className="w-4 h-4" />
                      ) : (
                        <Volume2 className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                )}
              </div>

              <div
                className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                  message.role === 'user'
                    ? 'bg-purple-100 order-2 ml-2'
                    : 'bg-gradient-to-r from-purple-500 to-pink-500 order-1 mr-2'
                }`}
              >
                {message.role === 'user' ? (
                  <User className="w-4 h-4 text-purple-600" />
                ) : (
                  <Bot className="w-4 h-4 text-white" />
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {isLoading && (
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center">
              <Bot className="w-4 h-4 text-white" />
            </div>
            <div className="bg-white rounded-2xl px-4 py-3 shadow-sm">
              <div className="flex gap-1">
                <div className="w-2 h-2 bg-gray-300 rounded-full animate-bounce" />
                <div className="w-2 h-2 bg-gray-300 rounded-full animate-bounce [animation-delay:0.1s]" />
                <div className="w-2 h-2 bg-gray-300 rounded-full animate-bounce [animation-delay:0.2s]" />
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="bg-white border-t p-4">
        <div className="max-w-4xl mx-auto flex items-center gap-2">
          {isSupported && (
            <button
              onClick={handleMicClick}
              className={`p-3 rounded-full transition-all ${
                isListening
                  ? 'bg-red-500 text-white animate-pulse'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
            </button>
          )}
          <input
            ref={inputRef}
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder={isListening ? 'Listening...' : 'Type your message...'}
            className="flex-1 px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
          <Button
            onClick={handleSendMessage}
            disabled={!inputText.trim() || isLoading}
            className="!p-3"
          >
            <Send className="w-5 h-5" />
          </Button>
        </div>
        {isListening && (
          <p className="text-center text-sm text-purple-600 mt-2">
            Listening... Speak now!
          </p>
        )}
      </div>

      {/* Settings Modal */}
      <Modal isOpen={showSettings} onClose={() => setShowSettings(false)} title="Chat Settings">
        <div className="space-y-4">
          <label className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
            <div>
              <p className="font-medium text-gray-800">Auto-speak responses</p>
              <p className="text-sm text-gray-500">Read AI responses aloud</p>
            </div>
            <button
              onClick={() => setAutoSpeak(!autoSpeak)}
              className={`w-12 h-6 rounded-full transition-colors ${
                autoSpeak ? 'bg-purple-600' : 'bg-gray-300'
              }`}
            >
              <div
                className={`w-5 h-5 bg-white rounded-full transition-transform ${
                  autoSpeak ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </label>

          <label className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
            <div>
              <p className="font-medium text-gray-800">Show translations</p>
              <p className="text-sm text-gray-500">Display Korean translations</p>
            </div>
            <button
              onClick={() => setShowTranslations(!showTranslations)}
              className={`w-12 h-6 rounded-full transition-colors ${
                showTranslations ? 'bg-purple-600' : 'bg-gray-300'
              }`}
            >
              <div
                className={`w-5 h-5 bg-white rounded-full transition-transform ${
                  showTranslations ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </label>

          <label className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
            <div>
              <p className="font-medium text-gray-800">Grammar feedback</p>
              <p className="text-sm text-gray-500">Get corrections for your messages</p>
            </div>
            <button
              onClick={() => setShowGrammarFeedback(!showGrammarFeedback)}
              className={`w-12 h-6 rounded-full transition-colors ${
                showGrammarFeedback ? 'bg-purple-600' : 'bg-gray-300'
              }`}
            >
              <div
                className={`w-5 h-5 bg-white rounded-full transition-transform ${
                  showGrammarFeedback ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </label>
        </div>
      </Modal>
    </div>
  );
}
