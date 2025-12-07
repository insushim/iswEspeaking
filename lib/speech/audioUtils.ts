// Audio utility functions

export function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function getAudioDuration(audioUrl: string): Promise<number> {
  return new Promise((resolve, reject) => {
    const audio = new Audio(audioUrl);
    audio.onloadedmetadata = () => {
      resolve(audio.duration);
    };
    audio.onerror = reject;
  });
}

export async function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result as string;
      resolve(base64.split(',')[1]); // Remove data URL prefix
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

export function createAudioContext(): AudioContext {
  const AudioContextClass =
    window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  return new AudioContextClass();
}

export async function getAudioLevel(stream: MediaStream): Promise<number> {
  const audioContext = createAudioContext();
  const analyser = audioContext.createAnalyser();
  const source = audioContext.createMediaStreamSource(stream);

  source.connect(analyser);
  analyser.fftSize = 256;

  const dataArray = new Uint8Array(analyser.frequencyBinCount);
  analyser.getByteFrequencyData(dataArray);

  const average = dataArray.reduce((a, b) => a + b) / dataArray.length;

  // Clean up
  source.disconnect();
  await audioContext.close();

  return average / 255; // Normalize to 0-1
}

// Speech rate calculation (words per minute)
export function calculateSpeechRate(
  text: string,
  durationSeconds: number
): number {
  if (durationSeconds === 0) return 0;
  const wordCount = text.trim().split(/\s+/).length;
  return Math.round((wordCount / durationSeconds) * 60);
}

// Check if audio input is available
export async function checkAudioPermission(): Promise<boolean> {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    stream.getTracks().forEach((track) => track.stop());
    return true;
  } catch {
    return false;
  }
}

// Check browser support for speech APIs
export function checkSpeechSupport(): {
  recognition: boolean;
  synthesis: boolean;
} {
  if (typeof window === 'undefined') {
    return { recognition: false, synthesis: false };
  }

  const recognition = !!(
    window.SpeechRecognition || window.webkitSpeechRecognition
  );
  const synthesis = !!window.speechSynthesis;

  return { recognition, synthesis };
}
