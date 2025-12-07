'use client';

import { create } from 'zustand';

interface AudioState {
  // TTS state
  isSpeaking: boolean;
  isPaused: boolean;
  currentVoice: string;
  speechRate: number;
  speechPitch: number;
  availableVoices: SpeechSynthesisVoice[];

  // STT state
  isListening: boolean;
  transcript: string;
  interimTranscript: string;

  // Recording state
  isRecording: boolean;
  recordingDuration: number;
  audioBlob: Blob | null;
  audioUrl: string | null;

  // Playback state
  isPlaying: boolean;
  currentTime: number;
  duration: number;

  // Actions
  setIsSpeaking: (isSpeaking: boolean) => void;
  setIsPaused: (isPaused: boolean) => void;
  setCurrentVoice: (voice: string) => void;
  setSpeechRate: (rate: number) => void;
  setSpeechPitch: (pitch: number) => void;
  setAvailableVoices: (voices: SpeechSynthesisVoice[]) => void;

  setIsListening: (isListening: boolean) => void;
  setTranscript: (transcript: string) => void;
  setInterimTranscript: (transcript: string) => void;
  clearTranscript: () => void;

  setIsRecording: (isRecording: boolean) => void;
  setRecordingDuration: (duration: number) => void;
  setAudioBlob: (blob: Blob | null) => void;
  setAudioUrl: (url: string | null) => void;
  clearRecording: () => void;

  setIsPlaying: (isPlaying: boolean) => void;
  setCurrentTime: (time: number) => void;
  setDuration: (duration: number) => void;

  reset: () => void;
}

const initialState = {
  isSpeaking: false,
  isPaused: false,
  currentVoice: '',
  speechRate: 0.9,
  speechPitch: 1,
  availableVoices: [],

  isListening: false,
  transcript: '',
  interimTranscript: '',

  isRecording: false,
  recordingDuration: 0,
  audioBlob: null,
  audioUrl: null,

  isPlaying: false,
  currentTime: 0,
  duration: 0,
};

export const useAudioStore = create<AudioState>((set, get) => ({
  ...initialState,

  // TTS actions
  setIsSpeaking: (isSpeaking) => set({ isSpeaking }),
  setIsPaused: (isPaused) => set({ isPaused }),
  setCurrentVoice: (voice) => set({ currentVoice: voice }),
  setSpeechRate: (rate) => set({ speechRate: rate }),
  setSpeechPitch: (pitch) => set({ speechPitch: pitch }),
  setAvailableVoices: (voices) => set({ availableVoices: voices }),

  // STT actions
  setIsListening: (isListening) => set({ isListening }),
  setTranscript: (transcript) => set({ transcript }),
  setInterimTranscript: (transcript) => set({ interimTranscript: transcript }),
  clearTranscript: () => set({ transcript: '', interimTranscript: '' }),

  // Recording actions
  setIsRecording: (isRecording) => set({ isRecording }),
  setRecordingDuration: (duration) => set({ recordingDuration: duration }),
  setAudioBlob: (blob) => set({ audioBlob: blob }),
  setAudioUrl: (url) => {
    // Clean up previous URL
    const prevUrl = get().audioUrl;
    if (prevUrl) {
      URL.revokeObjectURL(prevUrl);
    }
    set({ audioUrl: url });
  },
  clearRecording: () => {
    const { audioUrl } = get();
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
    }
    set({
      isRecording: false,
      recordingDuration: 0,
      audioBlob: null,
      audioUrl: null,
    });
  },

  // Playback actions
  setIsPlaying: (isPlaying) => set({ isPlaying }),
  setCurrentTime: (time) => set({ currentTime: time }),
  setDuration: (duration) => set({ duration }),

  // Reset all
  reset: () => {
    const { audioUrl } = get();
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
    }
    set(initialState);
  },
}));
