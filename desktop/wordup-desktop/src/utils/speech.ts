import type { MutableRefObject } from 'react';

type SpeakEnglishTextOptions = {
  text: string;
  audioRef?: MutableRefObject<HTMLAudioElement | null>;
  audioUrl?: string | null;
  lang?: string;
  rate?: number;
};

export function stopSpeaking(audioRef?: MutableRefObject<HTMLAudioElement | null>): void {
  if (audioRef?.current) {
    audioRef.current.pause();
    audioRef.current.currentTime = 0;
  }

  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export async function speakEnglishText({
  text,
  audioRef,
  audioUrl,
  lang = 'en-US',
  rate = 0.9,
}: SpeakEnglishTextOptions): Promise<boolean> {
  if (typeof window === 'undefined') {
    return false;
  }

  stopSpeaking(audioRef);

  if (audioUrl) {
    try {
      if (!audioRef?.current || audioRef.current.src !== audioUrl) {
        if (!audioRef) {
          const standaloneAudio = new Audio(audioUrl);
          standaloneAudio.currentTime = 0;
          await standaloneAudio.play();
          return true;
        }

        audioRef.current = new Audio(audioUrl);
      }

      if (audioRef?.current) {
        audioRef.current.currentTime = 0;
        await audioRef.current.play();
        return true;
      }
    } catch {
      // Fall back to speech synthesis when hosted audio cannot be played.
    }
  }

  if ('speechSynthesis' in window) {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    utterance.rate = rate;
    window.speechSynthesis.speak(utterance);
    return true;
  }

  return false;
}
