import * as Speech from 'expo-speech';

export async function speakWord(text: string): Promise<boolean> {
  const normalizedText = text.trim();

  if (!normalizedText) {
    return false;
  }

  try {
    Speech.stop();
    Speech.speak(normalizedText, {
      language: 'en-US',
      pitch: 1.02,
      rate: 0.92,
    });

    return true;
  } catch {
    return false;
  }
}
