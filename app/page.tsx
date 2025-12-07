'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { BookOpen, Mic, MessageSquare, Trophy, ArrowRight, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/Button';

const features = [
  {
    icon: BookOpen,
    title: 'AI-Generated Stories',
    description: 'Learn with unique, copyright-free stories tailored to your level.',
    color: 'from-blue-500 to-cyan-500',
  },
  {
    icon: Mic,
    title: 'Speaking Practice',
    description: 'Improve pronunciation with real-time speech recognition feedback.',
    color: 'from-purple-500 to-pink-500',
  },
  {
    icon: MessageSquare,
    title: 'Free Talk with AI',
    description: 'Practice conversations with an AI tutor on various topics.',
    color: 'from-orange-500 to-red-500',
  },
  {
    icon: Trophy,
    title: 'Gamified Learning',
    description: 'Earn XP, unlock achievements, and track your progress.',
    color: 'from-green-500 to-emerald-500',
  },
];

const benefits = [
  '100% Free AI-powered learning',
  'Copyright-free original stories',
  'Personalized difficulty levels',
  'Track your progress and streaks',
  'Learn reading, listening, and speaking',
  'Works on mobile and desktop',
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-pink-50">
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link href="/" className="flex items-center gap-2">
              <span className="text-2xl">📖</span>
              <span className="font-bold text-xl bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                SpeakStory
              </span>
            </Link>
            <div className="flex items-center gap-4">
              <Link href="/login">
                <Button variant="ghost" size="sm">Sign In</Button>
              </Link>
              <Link href="/signup">
                <Button size="sm">Get Started Free</Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      <section className="pt-32 pb-20 px-4">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center max-w-4xl mx-auto"
          >
            <h1 className="text-5xl md:text-7xl font-bold text-gray-900 mb-6">
              Learn English Through{' '}
              <span className="bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                AI Stories
              </span>
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
              Master English reading, listening, and speaking with personalized AI-generated
              stories. Fun, effective, and completely free.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/signup">
                <Button size="xl" rightIcon={<ArrowRight className="w-5 h-5" />}>
                  Start Learning Free
                </Button>
              </Link>
              <Link href="/login">
                <Button variant="outline" size="xl">I have an account</Button>
              </Link>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="mt-16 relative"
          >
            <div className="bg-gradient-to-r from-purple-500 to-pink-500 rounded-3xl p-1 shadow-2xl max-w-5xl mx-auto">
              <div className="bg-white rounded-[22px] p-6 md:p-10">
                <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl p-6 md:p-8">
                  <div className="flex items-center gap-4 mb-6">
                    <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                      <BookOpen className="w-6 h-6 text-purple-600" />
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-900">The Magic Garden</h3>
                      <p className="text-sm text-gray-500">Level 3 - Reading Mode</p>
                    </div>
                  </div>
                  <p className="text-lg text-gray-700 leading-relaxed mb-4">
                    Once upon a time, there was a little girl named Luna who discovered a
                    magical garden behind her house...
                  </p>
                  <p className="text-gray-500 text-sm">
                    옛날 옛적에 루나라는 어린 소녀가 집 뒤에서 마법의 정원을 발견했습니다...
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="py-20 px-4 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Everything you need to learn English
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              A complete learning platform with AI-powered features to help you improve.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="bg-white rounded-2xl p-6 border border-gray-100 hover:shadow-xl transition-shadow"
              >
                <div className={`w-14 h-14 rounded-xl bg-gradient-to-r ${feature.color} flex items-center justify-center mb-4`}>
                  <feature.icon className="w-7 h-7 text-white" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 px-4 bg-gradient-to-br from-purple-600 to-pink-600">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
                Why choose SpeakStory?
              </h2>
              <div className="space-y-4">
                {benefits.map((benefit) => (
                  <div key={benefit} className="flex items-center gap-3">
                    <CheckCircle className="w-6 h-6 text-green-300 flex-shrink-0" />
                    <span className="text-white text-lg">{benefit}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-3xl p-8">
              <div className="text-center">
                <div className="text-6xl mb-4">🎯</div>
                <h3 className="text-2xl font-bold text-white mb-2">
                  Personalized Learning Path
                </h3>
                <p className="text-white/80 mb-6">
                  Take a level test and get stories matched to your skill level.
                </p>
                <Link href="/signup">
                  <Button variant="secondary" size="lg" rightIcon={<ArrowRight className="w-5 h-5" />}>
                    Start Free Test
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl md:text-5xl font-bold text-gray-900 mb-6">
            Ready to improve your English?
          </h2>
          <p className="text-xl text-gray-600 mb-8">
            Join thousands of learners using AI-powered stories to master English.
          </p>
          <Link href="/signup">
            <Button size="xl" rightIcon={<ArrowRight className="w-5 h-5" />}>
              Start Learning Now - It is Free
            </Button>
          </Link>
          <p className="mt-4 text-sm text-gray-500">
            No credit card required. Start learning in seconds.
          </p>
        </div>
      </section>

      <footer className="bg-gray-900 text-white py-12 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-2">
              <span className="text-2xl">📖</span>
              <span className="font-bold text-xl">SpeakStory</span>
            </div>
            <p className="text-gray-400 text-sm">
              2024 SpeakStory. Free AI English Learning Platform.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
