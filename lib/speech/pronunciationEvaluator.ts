import type { PronunciationResult, WordScore } from '@/types/learning';

export function evaluatePronunciation(
  targetText: string,
  spokenText: string
): PronunciationResult {
  const targetWords = normalizeText(targetText).split(/\s+/);
  const spokenWords = normalizeText(spokenText).split(/\s+/);

  // Calculate word scores
  const wordScores: WordScore[] = [];
  let matchedWords = 0;
  let totalSimilarity = 0;

  targetWords.forEach((targetWord, index) => {
    const cleanTarget = targetWord.replace(/[^a-z']/g, '');
    const spokenWord = spokenWords[index]?.replace(/[^a-z']/g, '') || '';

    const similarity = calculateSimilarity(cleanTarget, spokenWord);
    const score = Math.round(similarity * 100);

    if (similarity > 0.8) matchedWords++;
    totalSimilarity += similarity;

    wordScores.push({
      word: targetWord,
      score,
      suggestion:
        score < 70
          ? `Try pronouncing "${targetWord}" more clearly`
          : undefined,
    });
  });

  // Calculate overall scores
  const accuracy = targetWords.length > 0
    ? (matchedWords / targetWords.length) * 100
    : 0;

  const completeness = targetWords.length > 0
    ? Math.min(100, (spokenWords.length / targetWords.length) * 100)
    : 0;

  const fluency = calculateFluency(spokenText);

  const overallScore = Math.round(
    accuracy * 0.4 + fluency * 0.3 + completeness * 0.3
  );

  // Generate feedback
  const feedback = generateFeedback(overallScore, wordScores);

  return {
    overallScore,
    accuracy: Math.round(accuracy),
    fluency,
    completeness: Math.round(completeness),
    feedback,
    wordScores,
  };
}

function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .replace(/[.,!?;:'"]/g, '')
    .trim();
}

// Levenshtein distance based similarity
function calculateSimilarity(str1: string, str2: string): number {
  if (str1 === str2) return 1;
  if (!str1 || !str2) return 0;

  const len1 = str1.length;
  const len2 = str2.length;

  // Quick check for very different lengths
  if (Math.abs(len1 - len2) > Math.max(len1, len2) * 0.5) {
    return 0;
  }

  const matrix: number[][] = [];

  // Initialize matrix
  for (let i = 0; i <= len1; i++) {
    matrix[i] = [i];
  }
  for (let j = 0; j <= len2; j++) {
    matrix[0][j] = j;
  }

  // Fill matrix
  for (let i = 1; i <= len1; i++) {
    for (let j = 1; j <= len2; j++) {
      const cost = str1[i - 1] === str2[j - 1] ? 0 : 1;
      matrix[i][j] = Math.min(
        matrix[i - 1][j] + 1, // deletion
        matrix[i][j - 1] + 1, // insertion
        matrix[i - 1][j - 1] + cost // substitution
      );
    }
  }

  const distance = matrix[len1][len2];
  return 1 - distance / Math.max(len1, len2);
}

function calculateFluency(text: string): number {
  if (!text.trim()) return 0;

  let score = 100;

  // Check for hesitation markers
  const hesitations = (text.match(/\b(um|uh|er|ah|hmm)\b/gi) || []).length;
  score -= hesitations * 5;

  // Check for word repetitions
  const repetitions = (text.match(/\b(\w+)\s+\1\b/gi) || []).length;
  score -= repetitions * 10;

  // Check for unnatural pauses (multiple spaces or very long text)
  const excessiveSpaces = (text.match(/\s{3,}/g) || []).length;
  score -= excessiveSpaces * 3;

  return Math.max(0, Math.min(100, score));
}

function generateFeedback(
  overallScore: number,
  wordScores: WordScore[]
): string[] {
  const feedback: string[] = [];

  // Overall feedback based on score
  if (overallScore >= 90) {
    feedback.push('Excellent! Perfect pronunciation!');
  } else if (overallScore >= 80) {
    feedback.push('Great job! Your pronunciation is very good.');
  } else if (overallScore >= 70) {
    feedback.push('Good effort! Keep practicing for better results.');
  } else if (overallScore >= 50) {
    feedback.push('Nice try! Focus on the highlighted words.');
  } else {
    feedback.push("Let's try again slowly. Take your time!");
  }

  // Specific word feedback
  const lowScoreWords = wordScores.filter((w) => w.score < 70);
  if (lowScoreWords.length > 0 && lowScoreWords.length <= 3) {
    feedback.push(
      `Practice these words: ${lowScoreWords.map((w) => `"${w.word}"`).join(', ')}`
    );
  } else if (lowScoreWords.length > 3) {
    feedback.push(
      `Several words need practice. Try speaking more slowly.`
    );
  }

  // Additional tips based on patterns
  const avgScore =
    wordScores.reduce((sum, w) => sum + w.score, 0) / wordScores.length;

  if (avgScore < 60 && wordScores.length > 5) {
    feedback.push('Tip: Try breaking the sentence into smaller parts.');
  }

  return feedback;
}

// Advanced evaluation with phonetic analysis (simplified)
export function evaluatePhonetics(
  targetWord: string,
  spokenWord: string
): {
  isCorrect: boolean;
  commonMistakes: string[];
} {
  const commonMistakes: string[] = [];

  // Common Korean speaker mistakes
  const patterns = [
    { pattern: /r/g, mistake: 'l', tip: 'R sound: curl your tongue back' },
    { pattern: /th/g, mistake: 's/d', tip: 'TH sound: put tongue between teeth' },
    { pattern: /v/g, mistake: 'b', tip: 'V sound: bite your lower lip' },
    { pattern: /f/g, mistake: 'p', tip: 'F sound: upper teeth on lower lip' },
    { pattern: /z/g, mistake: 'j', tip: 'Z sound: vibrate while making S' },
  ];

  patterns.forEach(({ pattern, tip }) => {
    if (pattern.test(targetWord.toLowerCase())) {
      commonMistakes.push(tip);
    }
  });

  const similarity = calculateSimilarity(
    targetWord.toLowerCase(),
    spokenWord.toLowerCase()
  );

  return {
    isCorrect: similarity > 0.8,
    commonMistakes: similarity < 0.8 ? commonMistakes : [],
  };
}
