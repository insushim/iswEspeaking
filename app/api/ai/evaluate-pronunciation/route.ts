import { NextRequest, NextResponse } from 'next/server';
import { evaluatePronunciation } from '@/lib/speech/pronunciationEvaluator';
import { createClient } from '@/lib/supabase/server';

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { targetText, spokenText } = await request.json();

    if (!targetText || !spokenText) {
      return NextResponse.json(
        { error: 'Both targetText and spokenText are required' },
        { status: 400 }
      );
    }

    const result = evaluatePronunciation(targetText, spokenText);

    return NextResponse.json(result);
  } catch (error) {
    console.error('Pronunciation evaluation error:', error);
    return NextResponse.json(
      { error: 'Failed to evaluate pronunciation' },
      { status: 500 }
    );
  }
}
