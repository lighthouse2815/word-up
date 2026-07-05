import { useDeferredValue, useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Languages,
  Mic,
  NotebookPen,
  RotateCcw,
  Search,
  Sparkles,
  Target,
  TriangleAlert,
  Volume2,
} from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';

import { EmptyState } from '../../components/common/EmptyState';
import { ErrorState } from '../../components/common/ErrorState';
import { HandDrawnButton } from '../../components/common/HandDrawnButton';
import { LoadingState } from '../../components/common/LoadingState';
import { PaperCard } from '../../components/common/PaperCard';
import { StudentPageIntro } from '../../components/common/StudentPageIntro';
import { StickyNote } from '../../components/common/StickyNote';
import {
  getPracticeSummary,
  getWeakPracticeAttempts,
  loadPracticeAttempts,
  savePracticeAttempt,
  type PracticeAttempt,
  type PracticeMode,
} from '../../features/practice/practiceStorage';
import { useGetTopicsQuery } from '../../features/topics/topicsApi';
import { useGetVocabulariesQuery, useGetVocabularyByIdQuery } from '../../features/vocabularies/vocabulariesApi';
import type { PracticeComparison, PracticeTokenFeedback } from '../../utils/practice-text';
import { comparePracticeText } from '../../utils/practice-text';

const LEVEL_OPTIONS = ['ALL', 'A1', 'A2', 'B1', 'B2', 'C1'];

const inputClassName =
  'w-full rounded-[20px] border-2 border-[color:var(--line)]/34 bg-[color:var(--surface-strong)] px-4 py-3 text-sm text-[color:var(--ink)] shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] outline-none transition placeholder:text-[color:var(--ink-soft)] focus:border-[color:var(--blue)]/58 focus:ring-4 focus:ring-[color:var(--blue)]/24';

type PromptOption = {
  label: string;
  text: string;
  translation: string | null;
  audioUrl: string | null;
  exampleIndex: number | null;
};

const modeCopy: Record<
  PracticeMode,
  {
    title: string;
    description: string;
    cta: string;
    emptyHint: string;
  }
> = {
  dictation: {
    title: 'Dictation practice',
    description:
      'Listen to the selected prompt, type exactly what you hear, and get instant feedback on missing or extra words.',
    cta: 'Check dictation',
    emptyHint: 'Type what you hear from the prompt above.',
  },
  speaking: {
    title: 'Speaking shadowing',
    description:
      'Repeat the prompt, capture your transcript with speech recognition or manual text, then compare it against the target sentence.',
    cta: 'Score transcript',
    emptyHint: 'Record or type the transcript you spoke.',
  },
};

function renderTokens(tokens: PracticeTokenFeedback[]) {
  if (tokens.length === 0) {
    return <span className="text-sm text-[color:var(--ink)]/56">No tokens yet.</span>;
  }

  return (
    <div className="flex flex-wrap gap-2">
      {tokens.map((token, index) => {
        const className =
          token.status === 'match'
            ? 'bg-[color:var(--green)]/42 text-[color:var(--ink)]'
            : token.status === 'missing'
              ? 'bg-[color:var(--pink)]/42 text-[color:var(--ink)]'
              : 'bg-[color:var(--yellow)]/46 text-[color:var(--ink)]';

        return (
          <span
            key={`${token.token}-${index}`}
            className={`rounded-full px-3 py-1 text-xs font-semibold ${className}`}
          >
            {token.token}
          </span>
        );
      })}
    </div>
  );
}

function getFeedbackLine(score: number): string {
  if (score >= 90) {
    return 'Excellent. The sentence is very close to the target prompt.';
  }

  if (score >= 75) {
    return 'Good progress. Review the highlighted words and run one more round.';
  }

  if (score >= 55) {
    return 'You are close, but the weak words below still need another pass.';
  }

  return 'This prompt should go back into your smart review stack for another try.';
}

export function PracticeLabPage() {
  const [searchParams] = useSearchParams();
  const [mode, setMode] = useState<PracticeMode>('dictation');
  const [selectedTopicId, setSelectedTopicId] = useState(
    searchParams.get('topicId') ?? 'ALL',
  );
  const [selectedLevel, setSelectedLevel] = useState('ALL');
  const [keyword, setKeyword] = useState('');
  const [selectedVocabularyId, setSelectedVocabularyId] = useState(
    searchParams.get('vocabularyId') ?? '',
  );
  const [selectedPromptIndex, setSelectedPromptIndex] = useState(0);
  const [dictationAnswer, setDictationAnswer] = useState('');
  const [speakingTranscript, setSpeakingTranscript] = useState('');
  const [comparison, setComparison] = useState<PracticeComparison | null>(null);
  const [attempts, setAttempts] = useState<PracticeAttempt[]>(() => loadPracticeAttempts());
  const [isListening, setIsListening] = useState(false);

  const deferredKeyword = useDeferredValue(keyword);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const recognitionRef = useRef<any>(null);

  const {
    data: topics = [],
    error: topicsError,
    isLoading: isTopicsLoading,
  } = useGetTopicsQuery();
  const {
    data: vocabularyResponse,
    error: vocabularyListError,
    isLoading: isVocabularyListLoading,
    refetch: refetchVocabularyList,
  } = useGetVocabulariesQuery({
    limit: 48,
    topicId: selectedTopicId !== 'ALL' ? selectedTopicId : undefined,
    level: selectedLevel !== 'ALL' ? selectedLevel : undefined,
  });
  const {
    data: vocabulary,
    error: vocabularyError,
    isLoading: isVocabularyLoading,
    refetch: refetchVocabulary,
  } = useGetVocabularyByIdQuery(selectedVocabularyId, {
    skip: !selectedVocabularyId,
  });

  const vocabularyItems =
    vocabularyResponse?.items.filter((item) => {
      if (!deferredKeyword.trim()) {
        return true;
      }

      const searchableText = [
        item.word,
        item.vietnameseMeaning,
        item.englishDefinition ?? '',
        item.topic?.name ?? '',
      ]
        .join(' ')
        .toLowerCase();

      return searchableText.includes(deferredKeyword.trim().toLowerCase());
    }) ?? [];

  const promptOptions: PromptOption[] = vocabulary
    ? [
        {
          label: 'Core word',
          text: vocabulary.word,
          translation: vocabulary.vietnameseMeaning,
          audioUrl: vocabulary.audioUrl,
          exampleIndex: null,
        },
        ...vocabulary.examples.map((example, index) => ({
          label: `Example ${index + 1}`,
          text: example.exampleEnglish,
          translation: example.exampleVietnamese,
          audioUrl: example.audioUrl,
          exampleIndex: index,
        })),
      ]
    : [];

  const activePrompt =
    promptOptions[Math.min(selectedPromptIndex, Math.max(promptOptions.length - 1, 0))] ?? null;
  const summary = getPracticeSummary(attempts);
  const weakAttempts = getWeakPracticeAttempts(attempts, 6);

  useEffect(() => {
    if (vocabularyItems.length === 0) {
      return;
    }

    if (
      !selectedVocabularyId ||
      !vocabularyItems.some((item) => item.id === selectedVocabularyId)
    ) {
      setSelectedVocabularyId(vocabularyItems[0].id);
      setSelectedPromptIndex(0);
    }
  }, [selectedVocabularyId, vocabularyItems]);

  useEffect(() => {
    setComparison(null);
    setDictationAnswer('');
    setSpeakingTranscript('');

    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
  }, [mode, selectedPromptIndex, selectedVocabularyId]);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    const browserWindow = window as Window & {
      SpeechRecognition?: any;
      webkitSpeechRecognition?: any;
    };
    const SpeechRecognitionConstructor =
      browserWindow.SpeechRecognition ?? browserWindow.webkitSpeechRecognition;

    if (!SpeechRecognitionConstructor) {
      recognitionRef.current = null;
      return;
    }

    const recognition = new SpeechRecognitionConstructor();
    recognition.lang = 'en-US';
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.onresult = (event: any) => {
      const transcript = Array.from(event.results)
        .map((result: any) => result[0]?.transcript ?? '')
        .join(' ')
        .trim();

      setSpeakingTranscript(transcript);
    };
    recognition.onerror = () => {
      setIsListening(false);
      toast.error('Speech recognition could not capture your practice just now.');
    };
    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;

    return () => {
      recognition.stop();
      recognitionRef.current = null;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
      }

      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }

      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, []);

  async function playPrompt(rate: number): Promise<void> {
    if (!activePrompt || typeof window === 'undefined') {
      return;
    }

    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }

    if (activePrompt.audioUrl) {
      try {
        if (!audioRef.current || audioRef.current.src !== activePrompt.audioUrl) {
          audioRef.current = new Audio(activePrompt.audioUrl);
        }

        audioRef.current.pause();
        audioRef.current.currentTime = 0;
        audioRef.current.playbackRate = rate;
        await audioRef.current.play();
        return;
      } catch {
        // Fall back to speech synthesis below.
      }
    }

    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(activePrompt.text);
      utterance.lang = 'en-US';
      utterance.rate = rate;
      window.speechSynthesis.speak(utterance);
      return;
    }

    toast.error('This browser cannot play the selected prompt right now.');
  }

  function saveComparisonResult(actualText: string) {
    if (!vocabulary || !activePrompt) {
      return;
    }

    if (!actualText.trim()) {
      toast.error('Add your answer first so the lab can compare it.');
      return;
    }

    const nextComparison = comparePracticeText(activePrompt.text, actualText);
    const nextAttempts = savePracticeAttempt({
      mode,
      vocabularyId: vocabulary.id,
      vocabularyWord: vocabulary.word,
      topicId: vocabulary.topic?.id ?? null,
      topicName: vocabulary.topic?.name ?? null,
      level: vocabulary.level ?? null,
      promptText: activePrompt.text,
      promptTranslation: activePrompt.translation,
      exampleIndex: activePrompt.exampleIndex,
      actualText,
      score: nextComparison.score,
    });

    setComparison(nextComparison);
    setAttempts(nextAttempts);
    toast.success(
      nextComparison.score >= 80
        ? 'Practice attempt saved with a strong score.'
        : 'Attempt saved. Review the weak words in the smart review panel.',
    );
  }

  function handleWeakAttemptSelect(attempt: PracticeAttempt) {
    setMode(attempt.mode);
    setSelectedTopicId(attempt.topicId ?? 'ALL');
    setSelectedVocabularyId(attempt.vocabularyId);
    setSelectedPromptIndex(attempt.exampleIndex ?? 0);
  }

  function handleMicToggle() {
    const recognition = recognitionRef.current;

    if (!recognition) {
      toast.error('Speech recognition is not available in this browser.');
      return;
    }

    if (isListening) {
      recognition.stop();
      return;
    }

    setComparison(null);
    setSpeakingTranscript('');

    try {
      recognition.start();
      setIsListening(true);
    } catch {
      setIsListening(false);
      toast.error('Microphone practice could not start right now.');
    }
  }

  if (vocabularyListError && !vocabularyResponse) {
    return (
      <ErrorState
        title="Practice lab could not load lessons"
        description="The vocabulary list is unavailable right now, so the new dictation and shadowing modes cannot start yet."
        actionLabel="Retry"
        onAction={() => {
          void refetchVocabularyList();
        }}
      />
    );
  }

  return (
    <div className="space-y-6">
      <StudentPageIntro
        eyebrow="Practice Lab"
        title="Dictation, shadowing, and smart error review"
        description="Inspired by Parroto's practice flow, this lab adds guided listening and speaking drills on top of WordUp's existing vocabulary data without changing your current study routes."
        actions={
          <>
            <Link to="/student/review">
              <HandDrawnButton variant="secondary">Open spaced review</HandDrawnButton>
            </Link>
            <Link to="/student/quizzes">
              <HandDrawnButton variant="accent">Warm up with quizzes</HandDrawnButton>
            </Link>
          </>
        }
        meta={
          <StickyNote className="rotate-0" tone="green">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[color:var(--ink)]/58">
              Saved attempts
            </p>
            <p className="mt-2 text-3xl font-black">{summary.totalAttempts}</p>
          </StickyNote>
        }
      />

      <div className="grid gap-6 xl:grid-cols-[340px_minmax(0,1fr)]">
        <div className="space-y-6">
          <PaperCard className="space-y-4 bg-white/92">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--ink)]/56">
                  Practice modes
                </p>
                <h2 className="mt-2 text-2xl font-black">Switch the training lane</h2>
              </div>
              <div className="rounded-full border border-[color:var(--line)]/24 bg-[color:var(--surface-strong)] px-4 py-2 text-sm font-semibold text-[color:var(--ink)] shadow-[var(--shadow-soft)]">
                Avg {summary.averageScore}%
              </div>
            </div>

            <div className="grid gap-3">
              {(Object.keys(modeCopy) as PracticeMode[]).map((practiceMode) => (
                <button
                  key={practiceMode}
                  className={`rounded-[24px] border px-4 py-4 text-left transition ${
                    practiceMode === mode
                      ? 'border-[color:var(--blue)]/44 bg-[color:var(--blue)]/24 shadow-[var(--shadow-soft)]'
                      : 'border-[color:var(--line)]/24 bg-[color:var(--surface-muted)]/92 hover:border-[color:var(--line)]/42 hover:bg-[color:var(--surface-strong)]'
                  }`}
                  onClick={() => {
                    setMode(practiceMode);
                  }}
                  type="button"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-[18px] bg-[color:var(--surface-strong)] shadow-[var(--shadow-soft)]">
                      {practiceMode === 'dictation' ? (
                        <NotebookPen className="h-5 w-5 text-[color:var(--ink)]" />
                      ) : (
                        <Mic className="h-5 w-5 text-[color:var(--ink)]" />
                      )}
                    </div>
                    <div>
                      <p className="text-base font-black">{modeCopy[practiceMode].title}</p>
                      <p className="mt-1 text-sm leading-6 text-[color:var(--ink)]/72">
                        {modeCopy[practiceMode].description}
                      </p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </PaperCard>

          <PaperCard className="space-y-4 bg-white/90">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--ink)]/56">
              Filter lessons
            </p>

            <label className="block space-y-2">
              <span className="text-sm font-semibold text-[color:var(--ink)]">Topic</span>
              <select
                className={inputClassName}
                disabled={isTopicsLoading || Boolean(topicsError)}
                onChange={(event) => {
                  setSelectedTopicId(event.target.value);
                }}
                value={selectedTopicId}
              >
                <option value="ALL">All topics</option>
                {topics.map((topic) => (
                  <option key={topic.id} value={topic.id}>
                    {topic.name}
                  </option>
                ))}
              </select>
            </label>

            <div className="space-y-2">
              <span className="text-sm font-semibold text-[color:var(--ink)]">Level</span>
              <div className="flex flex-wrap gap-2">
                {LEVEL_OPTIONS.map((level) => (
                  <button
                    key={level}
                    className={`rounded-full border px-3 py-2 text-xs font-semibold transition ${
                      selectedLevel === level
                        ? 'border-[color:var(--ink)]/18 bg-[color:var(--ink)] text-[color:var(--paper)] shadow-[var(--shadow-soft)]'
                        : 'border-[color:var(--line)]/24 bg-[color:var(--surface-strong)] text-[color:var(--ink-soft)] hover:border-[color:var(--line)]/42 hover:text-[color:var(--ink)]'
                    }`}
                    onClick={() => {
                      setSelectedLevel(level);
                    }}
                    type="button"
                  >
                    {level === 'ALL' ? 'All' : level}
                  </button>
                ))}
              </div>
            </div>

            <label className="block space-y-2">
              <span className="text-sm font-semibold text-[color:var(--ink)]">Search</span>
              <div className="relative">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[color:var(--ink-soft)]" />
                <input
                  className={`${inputClassName} pl-11`}
                  onChange={(event) => {
                    setKeyword(event.target.value);
                  }}
                  placeholder="word, meaning, topic..."
                  value={keyword}
                />
              </div>
            </label>
          </PaperCard>

          <PaperCard className="space-y-4 bg-white/90">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--ink)]/56">
                  Smart review
                </p>
                <h2 className="mt-2 text-xl font-black">Weak prompts to revisit</h2>
              </div>
              <StickyNote className="rotate-0" tone="pink">
                <span className="text-sm font-semibold text-[color:var(--ink)]">
                  {weakAttempts.length} queued
                </span>
              </StickyNote>
            </div>

            {weakAttempts.length === 0 ? (
              <div className="rounded-[22px] border border-[color:var(--line)]/24 bg-[color:var(--surface-muted)]/92 px-4 py-4 text-sm leading-7 text-[color:var(--ink-soft)]">
                New lab attempts with lower scores will appear here automatically.
              </div>
            ) : (
              <div className="space-y-3">
                {weakAttempts.map((attempt) => (
                  <button
                    key={attempt.id}
                    className="w-full rounded-[22px] border border-[color:var(--line)]/24 bg-[color:var(--surface-muted)]/92 px-4 py-4 text-left transition hover:-translate-y-0.5 hover:border-[color:var(--line)]/42 hover:bg-[color:var(--surface-strong)] hover:shadow-[var(--shadow-soft)]"
                    onClick={() => {
                      handleWeakAttemptSelect(attempt);
                    }}
                    type="button"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-sm font-black text-[color:var(--ink)]">
                        {attempt.vocabularyWord}
                      </p>
                      <span className="rounded-full bg-[color:var(--pink)]/56 px-3 py-1 text-xs font-semibold text-[color:var(--ink)]">
                        {attempt.score}%
                      </span>
                    </div>
                    <p className="mt-2 line-clamp-2 text-sm leading-6 text-[color:var(--ink)]/72">
                      {attempt.promptText}
                    </p>
                    <p className="mt-2 text-xs uppercase tracking-[0.18em] text-[color:var(--ink-soft)]">
                      {attempt.mode} {attempt.topicName ? `• ${attempt.topicName}` : ''}
                    </p>
                  </button>
                ))}
              </div>
            )}
          </PaperCard>
        </div>

        <div className="space-y-6">
          <PaperCard className="space-y-5 bg-white/92">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--ink)]/56">
                  Lesson queue
                </p>
                <h2 className="text-2xl font-black">Choose a WordUp lesson</h2>
                <p className="text-sm leading-7 text-[color:var(--ink)]/72">
                  Practice uses your current WordUp vocabulary and examples, so it stays compatible with every existing route.
                </p>
              </div>
              <div className="rounded-full bg-[color:var(--yellow)]/62 px-4 py-2 text-sm font-semibold text-[color:var(--ink)]">
                {vocabularyItems.length} lessons
              </div>
            </div>

            {isVocabularyListLoading ? (
              <LoadingState label="Loading practice lesson queue..." />
            ) : vocabularyItems.length === 0 ? (
              <EmptyState
                title="No lessons match this filter"
                description="Try another topic or level to load prompts for the new practice lab."
              />
            ) : (
              <div className="grid max-h-[360px] gap-3 overflow-auto pr-1 md:grid-cols-2">
                {vocabularyItems.map((item) => (
                  <button
                    key={item.id}
                    className={`rounded-[24px] border px-4 py-4 text-left transition ${
                      item.id === selectedVocabularyId
                        ? 'border-[color:var(--blue)]/44 bg-[color:var(--blue)]/22 shadow-[var(--shadow-soft)]'
                        : 'border-[color:var(--line)]/24 bg-[color:var(--surface-muted)]/92 hover:-translate-y-0.5 hover:border-[color:var(--line)]/42 hover:bg-[color:var(--surface-strong)] hover:shadow-[var(--shadow-soft)]'
                    }`}
                    onClick={() => {
                      setSelectedVocabularyId(item.id);
                      setSelectedPromptIndex(0);
                    }}
                    type="button"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-lg font-black text-[color:var(--ink)]">{item.word}</p>
                        <p className="mt-1 text-sm leading-6 text-[color:var(--ink)]/72">
                          {item.vietnameseMeaning}
                        </p>
                      </div>
                      {item.level ? (
                        <span className="rounded-full border border-[color:var(--line)]/22 bg-[color:var(--surface-strong)] px-3 py-1 text-xs font-semibold text-[color:var(--ink)] shadow-[var(--shadow-soft)]">
                          {item.level}
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-3 text-xs uppercase tracking-[0.18em] text-[color:var(--ink-soft)]">
                      {item.topic?.name ?? 'General practice'}
                    </p>
                  </button>
                ))}
              </div>
            )}
          </PaperCard>

          {vocabularyListError && vocabularyResponse ? (
            <div className="rounded-[24px] border border-[color:var(--line)]/18 bg-[color:var(--pink)]/24 px-4 py-4 text-sm leading-7 text-[color:var(--ink)]/72">
              Topic filters were loaded, but the lesson queue needs a refresh.
            </div>
          ) : null}

          {vocabularyError && !vocabulary ? (
            <ErrorState
              title="This lesson could not open"
              description="The selected vocabulary detail is unavailable, so the practice prompt cannot be built right now."
              actionLabel="Retry lesson"
              onAction={() => {
                void refetchVocabulary();
              }}
            />
          ) : isVocabularyLoading || !vocabulary || !activePrompt ? (
            <PaperCard className="min-h-80">
              <LoadingState label="Preparing the selected lesson..." />
            </PaperCard>
          ) : (
            <>
              <PaperCard className="space-y-6 bg-white/92">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-3">
                      <h2 className="text-4xl font-black">{vocabulary.word}</h2>
                      <span className="rounded-full bg-[color:var(--paper-alt)] px-3 py-1 text-sm font-semibold text-[color:var(--ink)]">
                        {vocabulary.level ?? 'Mixed'}
                      </span>
                      {vocabulary.topic?.name ? (
                        <span className="rounded-full bg-[color:var(--green)]/42 px-3 py-1 text-sm font-semibold text-[color:var(--ink)]">
                          {vocabulary.topic.name}
                        </span>
                      ) : null}
                    </div>
                    <p className="text-sm leading-7 text-[color:var(--ink)]/72">
                      {modeCopy[mode].description}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-3">
                    <HandDrawnButton
                      onClick={() => {
                        void playPrompt(1);
                      }}
                      variant="secondary"
                    >
                      <Volume2 className="mr-2 h-4 w-4" />
                      Play
                    </HandDrawnButton>
                    <HandDrawnButton
                      onClick={() => {
                        void playPrompt(0.82);
                      }}
                      variant="accent"
                    >
                      Slow
                    </HandDrawnButton>
                    <Link to={`/student/vocabularies/${vocabulary.id}`}>
                      <HandDrawnButton variant="secondary">Open detail</HandDrawnButton>
                    </Link>
                  </div>
                </div>

                <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_280px]">
                  <div className="space-y-4">
                    <div className="rounded-[24px] border border-[color:var(--line)]/24 bg-[color:var(--surface-muted)]/92 px-5 py-5 shadow-[var(--shadow-soft)]">
                      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[color:var(--ink)]/56">
                        Active prompt
                      </p>
                      <p className="mt-3 text-2xl font-black leading-tight text-[color:var(--ink)]">
                        {activePrompt.text}
                      </p>
                      {activePrompt.translation ? (
                        <p className="mt-3 text-sm leading-7 text-[color:var(--ink)]/72">
                          {activePrompt.translation}
                        </p>
                      ) : null}
                    </div>

                    {promptOptions.length > 1 ? (
                      <div className="flex flex-wrap gap-2">
                        {promptOptions.map((prompt, index) => (
                          <button
                            key={`${prompt.label}-${index}`}
                            className={`rounded-full border px-3 py-2 text-xs font-semibold transition ${
                              index === selectedPromptIndex
                                ? 'border-[color:var(--ink)]/18 bg-[color:var(--ink)] text-[color:var(--paper)] shadow-[var(--shadow-soft)]'
                                : 'border-[color:var(--line)]/24 bg-[color:var(--surface-strong)] text-[color:var(--ink-soft)] hover:border-[color:var(--line)]/42 hover:text-[color:var(--ink)]'
                            }`}
                            onClick={() => {
                              setSelectedPromptIndex(index);
                            }}
                            type="button"
                          >
                            {prompt.label}
                          </button>
                        ))}
                      </div>
                    ) : null}

                    {mode === 'dictation' ? (
                      <div className="space-y-4">
                        <label className="block space-y-2">
                          <span className="text-sm font-semibold text-[color:var(--ink)]">
                            Your dictation
                          </span>
                          <textarea
                            className={`${inputClassName} min-h-36 resize-y`}
                            onChange={(event) => {
                              setDictationAnswer(event.target.value);
                            }}
                            placeholder={modeCopy.dictation.emptyHint}
                            value={dictationAnswer}
                          />
                        </label>

                        <div className="flex flex-wrap gap-3">
                          <HandDrawnButton
                            onClick={() => {
                              saveComparisonResult(dictationAnswer);
                            }}
                          >
                            <NotebookPen className="mr-2 h-4 w-4" />
                            {modeCopy.dictation.cta}
                          </HandDrawnButton>
                          <HandDrawnButton
                            onClick={() => {
                              setDictationAnswer('');
                              setComparison(null);
                            }}
                            variant="secondary"
                          >
                            <RotateCcw className="mr-2 h-4 w-4" />
                            Reset
                          </HandDrawnButton>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <div className="rounded-[22px] border border-[color:var(--line)]/24 bg-[color:var(--surface-muted)]/92 px-4 py-4 text-sm leading-7 text-[color:var(--ink-soft)] shadow-[var(--shadow-soft)]">
                          Use the microphone if supported, or type the transcript manually as a fallback.
                        </div>

                        <label className="block space-y-2">
                          <span className="text-sm font-semibold text-[color:var(--ink)]">
                            Captured transcript
                          </span>
                          <textarea
                            className={`${inputClassName} min-h-36 resize-y`}
                            onChange={(event) => {
                              setSpeakingTranscript(event.target.value);
                            }}
                            placeholder={modeCopy.speaking.emptyHint}
                            value={speakingTranscript}
                          />
                        </label>

                        <div className="flex flex-wrap gap-3">
                          <HandDrawnButton onClick={handleMicToggle} variant="accent">
                            <Mic className="mr-2 h-4 w-4" />
                            {isListening ? 'Stop listening' : 'Start mic practice'}
                          </HandDrawnButton>
                          <HandDrawnButton
                            onClick={() => {
                              saveComparisonResult(speakingTranscript);
                            }}
                          >
                            <Sparkles className="mr-2 h-4 w-4" />
                            {modeCopy.speaking.cta}
                          </HandDrawnButton>
                          <HandDrawnButton
                            onClick={() => {
                              setSpeakingTranscript('');
                              setComparison(null);
                            }}
                            variant="secondary"
                          >
                            <RotateCcw className="mr-2 h-4 w-4" />
                            Clear
                          </HandDrawnButton>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="space-y-4">
                    <PaperCard className="space-y-4 border-[color:var(--line)]/24 bg-[color:var(--surface-muted)]/92 p-5">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-[16px] bg-[color:var(--surface-strong)] shadow-[var(--shadow-soft)]">
                          <Target className="h-5 w-5 text-[color:var(--ink)]" />
                        </div>
                        <div>
                          <p className="text-sm font-black text-[color:var(--ink)]">
                            Practice snapshot
                          </p>
                          <p className="text-xs uppercase tracking-[0.18em] text-[color:var(--ink-soft)]">
                            {mode === 'dictation' ? 'dictation lane' : 'shadowing lane'}
                          </p>
                        </div>
                      </div>
                      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
                        <div className="rounded-[18px] border border-[color:var(--line)]/22 bg-[color:var(--surface-strong)] px-4 py-3 shadow-[var(--shadow-soft)]">
                          <p className="text-xs uppercase tracking-[0.18em] text-[color:var(--ink-soft)]">
                            Dictation attempts
                          </p>
                          <p className="mt-2 text-2xl font-black text-[color:var(--ink)]">
                            {summary.dictationAttempts}
                          </p>
                        </div>
                        <div className="rounded-[18px] border border-[color:var(--line)]/22 bg-[color:var(--surface-strong)] px-4 py-3 shadow-[var(--shadow-soft)]">
                          <p className="text-xs uppercase tracking-[0.18em] text-[color:var(--ink-soft)]">
                            Speaking attempts
                          </p>
                          <p className="mt-2 text-2xl font-black text-[color:var(--ink)]">
                            {summary.speakingAttempts}
                          </p>
                        </div>
                      </div>
                    </PaperCard>

                    {comparison ? (
                      <div className="rounded-[24px] border border-[color:var(--line)]/18 bg-[color:var(--green)]/22 px-4 py-4 text-sm leading-7 text-[color:var(--ink)]/78">
                        {getFeedbackLine(comparison.score)}
                      </div>
                    ) : (
                      <div className="rounded-[24px] border border-dashed border-[color:var(--line)]/26 bg-[color:var(--surface-muted)]/92 px-4 py-4 text-sm leading-7 text-[color:var(--ink-soft)]">
                        Play the prompt, submit an answer, and WordUp will save the result into a local smart review stack.
                      </div>
                    )}
                  </div>
                </div>
              </PaperCard>

              {comparison ? (
                <PaperCard className="space-y-5 bg-white/92">
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--ink)]/56">
                        Instant feedback
                      </p>
                      <h2 className="mt-2 text-2xl font-black text-[color:var(--ink)]">
                        Score {comparison.score}%
                      </h2>
                    </div>
                    <div className="flex flex-wrap gap-3">
                      <div className="rounded-full bg-[color:var(--green)]/42 px-4 py-2 text-sm font-semibold text-[color:var(--ink)]">
                        {comparison.matchedCount} matched
                      </div>
                      <div className="rounded-full bg-[color:var(--pink)]/42 px-4 py-2 text-sm font-semibold text-[color:var(--ink)]">
                        {comparison.missingTokens.length} missing
                      </div>
                      <div className="rounded-full bg-[color:var(--yellow)]/42 px-4 py-2 text-sm font-semibold text-[color:var(--ink)]">
                        {comparison.extraTokens.length} extra
                      </div>
                    </div>
                  </div>

                  <div className="grid gap-4 xl:grid-cols-2">
                    <div className="space-y-3 rounded-[24px] border border-[color:var(--line)]/24 bg-[color:var(--surface-muted)]/92 px-5 py-5 shadow-[var(--shadow-soft)]">
                      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[color:var(--ink-soft)]">
                        <CheckCircle2 className="h-4 w-4" />
                        Expected prompt
                      </div>
                      {renderTokens(comparison.expectedTokens)}
                    </div>

                    <div className="space-y-3 rounded-[24px] border border-[color:var(--line)]/24 bg-[color:var(--surface-strong)] px-5 py-5 shadow-[var(--shadow-soft)]">
                      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[color:var(--ink-soft)]">
                        <Languages className="h-4 w-4" />
                        Your answer
                      </div>
                      {renderTokens(comparison.actualTokens)}
                    </div>
                  </div>

                  {(comparison.missingTokens.length > 0 || comparison.extraTokens.length > 0) ? (
                    <div className="grid gap-4 xl:grid-cols-2">
                      <div className="rounded-[24px] border border-[color:var(--line)]/24 bg-[color:var(--pink)]/22 px-5 py-5 shadow-[var(--shadow-soft)]">
                        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[color:var(--ink-soft)]">
                          <TriangleAlert className="h-4 w-4" />
                          Missing words
                        </div>
                        <p className="mt-3 text-sm leading-7 text-[color:var(--ink)]/78">
                          {comparison.missingTokens.length > 0
                            ? comparison.missingTokens.join(', ')
                            : 'None'}
                        </p>
                      </div>
                      <div className="rounded-[24px] border border-[color:var(--line)]/24 bg-[color:var(--yellow)]/22 px-5 py-5 shadow-[var(--shadow-soft)]">
                        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[color:var(--ink-soft)]">
                          <Sparkles className="h-4 w-4" />
                          Extra words
                        </div>
                        <p className="mt-3 text-sm leading-7 text-[color:var(--ink)]/78">
                          {comparison.extraTokens.length > 0
                            ? comparison.extraTokens.join(', ')
                            : 'None'}
                        </p>
                      </div>
                    </div>
                  ) : null}
                </PaperCard>
              ) : null}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
