export type PracticeMode = 'dictation' | 'speaking';

export type PracticeAttempt = {
  id: string;
  mode: PracticeMode;
  vocabularyId: string;
  vocabularyWord: string;
  topicId: string | null;
  topicName: string | null;
  level: string | null;
  promptText: string;
  promptTranslation: string | null;
  exampleIndex: number | null;
  actualText: string;
  score: number;
  createdAt: string;
};

type SavePracticeAttemptInput = Omit<PracticeAttempt, 'createdAt' | 'id'>;

const STORAGE_KEY = 'wordup-practice-attempts';
const STORAGE_LIMIT = 120;

function canUseStorage(): boolean {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

export function loadPracticeAttempts(): PracticeAttempt[] {
  if (!canUseStorage()) {
    return [];
  }

  try {
    const rawValue = window.localStorage.getItem(STORAGE_KEY);
    if (!rawValue) {
      return [];
    }

    const parsedValue = JSON.parse(rawValue);
    return Array.isArray(parsedValue) ? (parsedValue as PracticeAttempt[]) : [];
  } catch {
    return [];
  }
}

export function savePracticeAttempt(
  input: SavePracticeAttemptInput,
): PracticeAttempt[] {
  const nextAttempt: PracticeAttempt = {
    ...input,
    id: `practice-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`,
    createdAt: new Date().toISOString(),
  };

  const nextAttempts = [nextAttempt, ...loadPracticeAttempts()].slice(0, STORAGE_LIMIT);

  if (canUseStorage()) {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextAttempts));
  }

  return nextAttempts;
}

export function getPracticeSummary(attempts: PracticeAttempt[]) {
  const totalAttempts = attempts.length;
  const averageScore =
    totalAttempts === 0
      ? 0
      : Math.round(
          attempts.reduce((sum, attempt) => sum + attempt.score, 0) / totalAttempts,
        );
  const dictationAttempts = attempts.filter((attempt) => attempt.mode === 'dictation').length;
  const speakingAttempts = attempts.filter((attempt) => attempt.mode === 'speaking').length;

  return {
    totalAttempts,
    averageScore,
    dictationAttempts,
    speakingAttempts,
  };
}

export function getWeakPracticeAttempts(
  attempts: PracticeAttempt[],
  limit = 5,
): PracticeAttempt[] {
  return attempts.filter((attempt) => attempt.score < 80).slice(0, limit);
}
