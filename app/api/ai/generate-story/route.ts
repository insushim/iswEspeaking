import { NextRequest, NextResponse } from 'next/server';
import { generateStory } from '@/lib/ai/storyGenerator';
import { createClient } from '@/lib/supabase/server';

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { topic, level, ageGroup } = await request.json();

    if (!topic || !level || !ageGroup) {
      return NextResponse.json(
        { error: 'Missing required fields: topic, level, ageGroup' },
        { status: 400 }
      );
    }

    // Generate story using Gemini
    const story = await generateStory({ topic, level, ageGroup });

    // Save to database
    const { data: savedStory, error } = await supabase
      .from('stories')
      .insert({
        title: story.title,
        title_ko: story.title_ko,
        description: story.description,
        content: { sentences: story.sentences },
        difficulty_level: level,
        age_group: [ageGroup],
        tags: [topic],
        word_count: story.sentences.reduce(
          (acc, s) => acc + s.text.split(' ').length,
          0
        ),
        estimated_time: Math.ceil(story.sentences.length / 2),
        vocabulary: story.vocabulary,
        grammar_points: [],
      })
      .select()
      .single();

    if (error) {
      console.error('Failed to save story:', error);
      return NextResponse.json(
        { error: 'Failed to save story' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      story: savedStory,
      comprehensionQuestions: story.comprehensionQuestions,
    });
  } catch (error) {
    console.error('Story generation error:', error);
    return NextResponse.json(
      { error: 'Failed to generate story' },
      { status: 500 }
    );
  }
}
