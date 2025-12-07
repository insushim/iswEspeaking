'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { BookOpen, Plus, Clock, Star, Sparkles, Filter, Search } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { getSupabaseClient } from '@/lib/supabase/client';
import { Story } from '@/types/story';

const difficultyColors = {
  1: 'bg-green-100 text-green-700',
  2: 'bg-green-100 text-green-700',
  3: 'bg-blue-100 text-blue-700',
  4: 'bg-blue-100 text-blue-700',
  5: 'bg-purple-100 text-purple-700',
  6: 'bg-purple-100 text-purple-700',
  7: 'bg-orange-100 text-orange-700',
  8: 'bg-orange-100 text-orange-700',
  9: 'bg-red-100 text-red-700',
  10: 'bg-red-100 text-red-700',
};

const genres = [
  { id: 'all', label: 'All Stories', emoji: '📚' },
  { id: 'adventure', label: 'Adventure', emoji: '🗺️' },
  { id: 'fantasy', label: 'Fantasy', emoji: '🧙' },
  { id: 'daily_life', label: 'Daily Life', emoji: '🏠' },
  { id: 'science', label: 'Science', emoji: '🔬' },
  { id: 'mystery', label: 'Mystery', emoji: '🔍' },
  { id: 'friendship', label: 'Friendship', emoji: '👫' },
];

export default function LearnPage() {
  const [stories, setStories] = useState<Story[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedGenre, setSelectedGenre] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showGenerateModal, setShowGenerateModal] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generateForm, setGenerateForm] = useState({
    topic: '',
    genre: 'adventure',
    difficulty: 3,
  });

  useEffect(() => {
    loadStories();
  }, []);

  const loadStories = async () => {
    try {
      const supabase = getSupabaseClient();
      const { data: userData } = await supabase.auth.getUser();

      if (userData.user) {
        const { data } = await supabase
          .from('stories')
          .select('*')
          .eq('user_id', userData.user.id)
          .order('created_at', { ascending: false });

        if (data) {
          setStories(data as Story[]);
        }
      }
    } catch (error) {
      console.error('Error loading stories:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const generateStory = async () => {
    setIsGenerating(true);
    try {
      const response = await fetch('/api/ai/generate-story', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: generateForm.topic || undefined,
          genre: generateForm.genre,
          difficulty: generateForm.difficulty,
        }),
      });

      if (response.ok) {
        const newStory = await response.json();
        setStories((prev) => [newStory, ...prev]);
        setShowGenerateModal(false);
        setGenerateForm({ topic: '', genre: 'adventure', difficulty: 3 });
      }
    } catch (error) {
      console.error('Error generating story:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const filteredStories = stories.filter((story) => {
    const matchesGenre = selectedGenre === 'all' || story.genre === selectedGenre;
    const matchesSearch =
      searchQuery === '' ||
      story.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      story.titleKo?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesGenre && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-800 flex items-center gap-2">
              <BookOpen className="w-8 h-8 text-purple-600" />
              Story Library
            </h1>
            <p className="text-gray-600 mt-1">Learn English through AI-generated stories</p>
          </div>
          <Button
            onClick={() => setShowGenerateModal(true)}
            leftIcon={<Sparkles className="w-5 h-5" />}
          >
            Generate New Story
          </Button>
        </div>

        {/* Search and Filter */}
        <Card>
          <div className="flex flex-col md:flex-row gap-4">
            {/* Search */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search stories..."
                className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>

            {/* Genre Filter */}
            <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0">
              {genres.map((genre) => (
                <button
                  key={genre.id}
                  onClick={() => setSelectedGenre(genre.id)}
                  className={`flex items-center gap-1 px-3 py-2 rounded-xl whitespace-nowrap transition-all ${
                    selectedGenre === genre.id
                      ? 'bg-purple-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  <span>{genre.emoji}</span>
                  <span className="text-sm font-medium">{genre.label}</span>
                </button>
              ))}
            </div>
          </div>
        </Card>

        {/* Stories Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => (
              <Card key={i} className="animate-pulse">
                <div className="aspect-video bg-gray-200 rounded-xl mb-4" />
                <div className="h-6 bg-gray-200 rounded mb-2" />
                <div className="h-4 bg-gray-200 rounded w-2/3" />
              </Card>
            ))}
          </div>
        ) : filteredStories.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredStories.map((story, index) => (
              <motion.div
                key={story.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Link href={`/learn/${story.id}`}>
                  <Card hoverable className="h-full">
                    <div className="aspect-video bg-gradient-to-br from-purple-100 to-pink-100 rounded-xl mb-4 flex items-center justify-center relative overflow-hidden">
                      <span className="text-5xl">{genres.find(g => g.id === story.genre)?.emoji || '📖'}</span>
                      {story.isCompleted && (
                        <div className="absolute top-2 right-2 bg-green-500 text-white p-1 rounded-full">
                          <Star className="w-4 h-4" />
                        </div>
                      )}
                    </div>
                    <h3 className="font-bold text-gray-900 mb-1 line-clamp-1">{story.title}</h3>
                    <p className="text-sm text-gray-500 mb-3 line-clamp-1">{story.titleKo}</p>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={`text-xs px-2 py-1 rounded-full ${
                          difficultyColors[story.difficultyLevel as keyof typeof difficultyColors] ||
                          'bg-gray-100 text-gray-700'
                        }`}
                      >
                        Level {story.difficultyLevel}
                      </span>
                      <span className="flex items-center gap-1 text-xs text-gray-500">
                        <Clock className="w-3 h-3" />
                        {story.estimatedTime || 5} min
                      </span>
                      {story.progress && story.progress > 0 && (
                        <span className="text-xs text-purple-600 font-medium">
                          {Math.round(story.progress)}% done
                        </span>
                      )}
                    </div>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </div>
        ) : (
          <Card className="text-center py-16">
            <Sparkles className="w-16 h-16 text-purple-300 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-gray-800 mb-2">No stories yet</h3>
            <p className="text-gray-600 mb-6">
              Generate your first AI story to start learning!
            </p>
            <Button onClick={() => setShowGenerateModal(true)} leftIcon={<Plus className="w-5 h-5" />}>
              Generate Your First Story
            </Button>
          </Card>
        )}

        {/* Generate Story Modal */}
        <Modal
          isOpen={showGenerateModal}
          onClose={() => setShowGenerateModal(false)}
          title="Generate New Story"
        >
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Topic (Optional)
              </label>
              <input
                type="text"
                value={generateForm.topic}
                onChange={(e) => setGenerateForm({ ...generateForm, topic: e.target.value })}
                placeholder="e.g., A magical forest adventure"
                className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
              <p className="text-xs text-gray-500 mt-1">
                Leave empty for a random topic
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Genre</label>
              <div className="grid grid-cols-2 gap-2">
                {genres.slice(1).map((genre) => (
                  <button
                    key={genre.id}
                    type="button"
                    onClick={() => setGenerateForm({ ...generateForm, genre: genre.id })}
                    className={`flex items-center gap-2 p-3 rounded-xl border-2 transition-all ${
                      generateForm.genre === genre.id
                        ? 'border-purple-500 bg-purple-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <span className="text-xl">{genre.emoji}</span>
                    <span className="font-medium text-sm">{genre.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Difficulty Level: {generateForm.difficulty}
              </label>
              <input
                type="range"
                min="1"
                max="10"
                value={generateForm.difficulty}
                onChange={(e) =>
                  setGenerateForm({ ...generateForm, difficulty: parseInt(e.target.value) })
                }
                className="w-full accent-purple-600"
              />
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>Beginner</span>
                <span>Intermediate</span>
                <span>Advanced</span>
              </div>
            </div>

            <div className="flex gap-3 pt-4">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => setShowGenerateModal(false)}
              >
                Cancel
              </Button>
              <Button
                className="flex-1"
                onClick={generateStory}
                isLoading={isGenerating}
                leftIcon={<Sparkles className="w-5 h-5" />}
              >
                Generate Story
              </Button>
            </div>
          </div>
        </Modal>
      </div>
    </div>
  );
}
