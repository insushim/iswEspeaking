import { NextRequest, NextResponse } from 'next/server';
import { gemini } from '@/lib/ai/gemini';
import { CONVERSATION_TUTOR_PROMPT } from '@/lib/ai/prompts';
import { createClient } from '@/lib/supabase/server';

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { messages, topic, level = 'intermediate' } = await request.json();

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json(
        { error: 'Messages array is required' },
        { status: 400 }
      );
    }

    // Format messages for Gemini
    const formattedMessages = messages.map((m: { role: string; content: string }) => ({
      role: m.role === 'user' ? 'user' : 'model',
      parts: [{ text: m.content }],
    }));

    // Create system prompt
    const systemPrompt = CONVERSATION_TUTOR_PROMPT
      .replace('{topic}', topic || 'general')
      .replace('{level}', level);

    // Start chat with history
    const chat = gemini.startChat({
      history: formattedMessages.slice(0, -1),
      systemInstruction: systemPrompt,
    });

    // Send the last message
    const lastMessage = messages[messages.length - 1];
    const result = await chat.sendMessage(lastMessage.content);
    const response = await result.response;

    return NextResponse.json({
      reply: response.text(),
    });
  } catch (error) {
    console.error('Chat API error:', error);
    return NextResponse.json(
      { error: 'Failed to generate response' },
      { status: 500 }
    );
  }
}
