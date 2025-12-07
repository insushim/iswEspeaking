import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const storyId = searchParams.get('storyId');

    if (storyId) {
      // Get progress for specific story
      const { data, error } = await supabase
        .from('user_progress')
        .select('*')
        .eq('user_id', user.id)
        .eq('story_id', storyId)
        .single();

      if (error && error.code !== 'PGRST116') {
        return NextResponse.json({ error: error.message }, { status: 500 });
      }

      return NextResponse.json({ progress: data });
    }

    // Get all progress
    const { data, error } = await supabase
      .from('user_progress')
      .select('*, stories(*)')
      .eq('user_id', user.id)
      .order('updated_at', { ascending: false });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ progress: data });
  } catch (error) {
    console.error('Progress API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();

    const progressData = {
      user_id: user.id,
      story_id: body.storyId,
      progress_percent: body.progressPercent || 0,
      reading_completed: body.readingCompleted || false,
      listening_completed: body.listeningCompleted || false,
      speaking_completed: body.speakingCompleted || false,
      shadowing_completed: body.shadowingCompleted || false,
      quiz_score: body.quizScore,
      pronunciation_scores: body.pronunciationScores || [],
      time_spent: body.timeSpent || 0,
      completed_at: body.progressPercent === 100 ? new Date().toISOString() : null,
      updated_at: new Date().toISOString(),
    };

    const { data, error } = await supabase
      .from('user_progress')
      .upsert(progressData, {
        onConflict: 'user_id,story_id',
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // Update daily stats
    const today = new Date().toISOString().split('T')[0];
    await supabase.from('daily_stats').upsert(
      {
        user_id: user.id,
        date: today,
        study_time: body.timeSpent || 0,
        sentences_spoken: body.sentencesSpoken || 0,
      },
      { onConflict: 'user_id,date' }
    );

    return NextResponse.json({ progress: data });
  } catch (error) {
    console.error('Progress POST error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
