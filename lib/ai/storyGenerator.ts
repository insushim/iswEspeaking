import { gemini } from './gemini';
import { STORY_GENERATION_PROMPT } from './prompts';
import type { GeneratedStory, StoryGenerationParams } from '@/types/story';

export async function generateStory(params: StoryGenerationParams): Promise<GeneratedStory> {
  const prompt = STORY_GENERATION_PROMPT
    .replace('{topic}', params.topic)
    .replace('{level}', String(params.level))
    .replace('{ageGroup}', params.ageGroup);

  const result = await gemini.generateContent(prompt);
  const response = await result.response;
  const text = response.text();

  // Extract JSON from response
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error('Invalid story format: No JSON found in response');
  }

  try {
    const story = JSON.parse(jsonMatch[0]) as GeneratedStory;

    // Validate required fields
    if (!story.title || !story.sentences || !Array.isArray(story.sentences)) {
      throw new Error('Invalid story structure');
    }

    return story;
  } catch (error) {
    console.error('Failed to parse story JSON:', error);
    throw new Error('Failed to parse generated story');
  }
}

export async function generateStoryTopics(
  ageGroup: 'child' | 'teen' | 'adult',
  count: number = 5
): Promise<string[]> {
  const prompt = `
Generate ${count} creative and engaging story topics for English learners.
Age group: ${ageGroup}

Return as a JSON array of strings only:
["topic 1", "topic 2", ...]

Topics should be:
- Age-appropriate
- Culturally inclusive
- Educational potential
- Engaging and fun

Return ONLY the JSON array, no additional text.
`;

  const result = await gemini.generateContent(prompt);
  const response = await result.response;
  const text = response.text();

  const jsonMatch = text.match(/\[[\s\S]*\]/);
  if (!jsonMatch) {
    return getDefaultTopics(ageGroup);
  }

  try {
    return JSON.parse(jsonMatch[0]);
  } catch {
    return getDefaultTopics(ageGroup);
  }
}

function getDefaultTopics(ageGroup: 'child' | 'teen' | 'adult'): string[] {
  const topics = {
    child: [
      'A magical garden adventure',
      'The friendly robot helper',
      'A day at the zoo',
      'The little chef\'s first recipe',
      'Space adventure with friends',
    ],
    teen: [
      'First day at a new school',
      'The mysterious message',
      'Learning to play guitar',
      'A summer job adventure',
      'The school science fair',
    ],
    adult: [
      'A business trip surprise',
      'The neighborhood cafe',
      'Learning a new hobby',
      'Planning the perfect vacation',
      'A memorable job interview',
    ],
  };

  return topics[ageGroup];
}
