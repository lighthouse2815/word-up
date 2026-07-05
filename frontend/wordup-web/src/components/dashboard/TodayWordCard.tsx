import { useEffect, useRef } from 'react';
import {
  BookMarked,
  CheckCircle2,
  CircleAlert,
  CircleDashed,
  Lightbulb,
  Volume2,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';

import type { VocabularyDetail } from '../../types/responses';
import { HandDrawnButton } from '../common/HandDrawnButton';
import { LoadingState } from '../common/LoadingState';
import { PaperCard } from '../common/PaperCard';
import { ProgressBar } from '../common/ProgressBar';
import { StickyNote } from '../common/StickyNote';

type TodayWordCardProps = {
  errorMessage?: string | null;
  isFavorite: boolean;
  isLoading: boolean;
  isSavingFavorite: boolean;
  isSubmitting: boolean;
  onDifficult: () => void;
  onFavorite: () => void;
  onLearning: () => void;
  onRemembered: () => void;
  remainingWords: number;
  totalWords: number;
  vocabulary: VocabularyDetail | null;
};

export function TodayWordCard({
  errorMessage,
  isFavorite,
  isLoading,
  isSavingFavorite,
  isSubmitting,
  onDifficult,
  onFavorite,
  onLearning,
  onRemembered,
  remainingWords,
  totalWords,
  vocabulary,
}: TodayWordCardProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
      }

      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  async function handlePronunciation(): Promise<void> {
    if (!vocabulary || typeof window === 'undefined') {
      return;
    }

    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }

    if (vocabulary.audioUrl) {
      try {
        if (!audioRef.current || audioRef.current.src !== vocabulary.audioUrl) {
          audioRef.current = new Audio(vocabulary.audioUrl);
        }

        audioRef.current.currentTime = 0;
        await audioRef.current.play();
        return;
      } catch {
        // Fall back to speech synthesis if hosted audio cannot be played.
      }
    }

    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(vocabulary.word);
      utterance.lang = 'en-US';
      utterance.rate = 0.9;
      window.speechSynthesis.speak(utterance);
      return;
    }

    toast.error('Thiết bị hiện tại chưa hỗ trợ phát âm tự động.');
  }

  const processedCount = totalWords > 0 ? totalWords - remainingWords : 0;
  const sessionProgress = totalWords > 0 ? (processedCount / totalWords) * 100 : 0;
  const featuredExample = vocabulary?.examples[0] ?? null;

  if (isLoading) {
    return (
      <PaperCard className="min-h-[420px]">
        <LoadingState label="Đang tải từ vựng hôm nay..." />
      </PaperCard>
    );
  }

  if (errorMessage && !vocabulary) {
    return (
      <PaperCard className="space-y-3 bg-white/90">
        <StickyNote className="inline-flex" tone="pink">
          <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--ink)]/70">
            Không tải được dữ liệu
          </span>
        </StickyNote>
        <h2 className="text-3xl font-black">Từ vựng hôm nay đang tạm gián đoạn.</h2>
        <p className="text-sm leading-7 text-[color:var(--ink)]/72">{errorMessage}</p>
      </PaperCard>
    );
  }

  if (!vocabulary) {
    return (
      <PaperCard className="space-y-4 bg-white/90">
        <StickyNote className="inline-flex" tone="green">
          <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--ink)]/70">
            Hoàn thành rồi
          </span>
        </StickyNote>
        <div className="space-y-3">
          <h2 className="text-3xl font-black">Bạn đã xử lý hết danh sách hôm nay.</h2>
          <p className="max-w-2xl text-sm leading-7 text-[color:var(--ink)]/72">
            Hãy nghỉ một chút, hoặc chuyển sang ôn tập và quiz để giữ nhịp thật đều.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link to="/student/review">
            <HandDrawnButton>Đi ôn tập</HandDrawnButton>
          </Link>
          <Link to="/student/quizzes">
            <HandDrawnButton variant="secondary">Mở quiz</HandDrawnButton>
          </Link>
        </div>
      </PaperCard>
    );
  }

  return (
    <PaperCard className="space-y-6 bg-white/94 px-6 py-6 sm:px-8">
      <div className="flex flex-col gap-5 xl:flex-row xl:items-start xl:justify-between">
        <div className="space-y-4">
          <StickyNote className="inline-flex rotate-0" tone="blue">
            <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--ink)]/70">
              Từ vựng hôm nay
            </span>
          </StickyNote>

          <div className="flex flex-wrap items-center gap-4">
            <h2 className="text-[4rem] font-black leading-none text-[color:var(--ink)] sm:text-[5rem]">
              {vocabulary.word}
            </h2>
            <button
              aria-label="Phát âm từ vựng"
              className="inline-flex h-[3.25rem] w-[3.25rem] items-center justify-center rounded-full border-2 border-[color:var(--line)]/28 bg-white text-[color:var(--ink)] shadow-[var(--shadow-soft)] transition-transform duration-150 hover:-translate-y-0.5"
              onClick={() => {
                void handlePronunciation();
              }}
              type="button"
            >
              <Volume2 className="h-5 w-5" />
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-lg text-[color:var(--ink)]/64">
            {vocabulary.phonetic ? <span>{vocabulary.phonetic}</span> : null}
            {vocabulary.partOfSpeech ? (
              <span className="rounded-full bg-[color:var(--yellow)]/74 px-5 py-2 text-sm font-semibold text-[color:var(--ink)]">
                {vocabulary.partOfSpeech}
              </span>
            ) : null}
            {vocabulary.topic ? (
              <Link
                className="rounded-full bg-[color:var(--pink)]/72 px-5 py-2 text-sm font-semibold text-[color:var(--ink)]"
                to={`/student/topics/${vocabulary.topic.id}`}
              >
                {vocabulary.topic.name}
              </Link>
            ) : null}
          </div>
        </div>

        <div className="w-full max-w-[230px] space-y-3 xl:pt-5">
          <div className="text-right">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[color:var(--ink)]/48">
              Tiến độ phiên
            </p>
            <p className="mt-2 text-sm font-semibold text-[color:var(--ink)]">
              {processedCount}/{totalWords} từ đã xử lý
            </p>
          </div>
          <ProgressBar className="h-3.5 bg-[color:var(--blue)]/26" value={sessionProgress} />
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <div className="rounded-[30px] border border-[#f2ddb0] bg-[linear-gradient(180deg,rgba(255,243,208,0.92)_0%,rgba(255,250,239,0.9)_100%)] p-6 text-[#18345B] shadow-[0_14px_28px_rgba(24,52,91,0.12)]">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#607893]">
            Nghĩa chính
          </p>
          <p className="mt-5 text-[2.1rem] font-black text-[#18345B]">
            {vocabulary.vietnameseMeaning}
          </p>
          {vocabulary.englishDefinition ? (
            <p className="mt-4 text-base leading-8 text-[#425C79]">
              {vocabulary.englishDefinition}
            </p>
          ) : null}
        </div>

        <div className="relative overflow-hidden rounded-[30px] border border-[#cfe0f6] bg-[linear-gradient(180deg,rgba(236,244,255,0.96)_0%,rgba(249,252,255,0.92)_100%)] p-6 text-[#18345B] shadow-[0_14px_28px_rgba(24,52,91,0.12)]">
          <div className="absolute right-0 top-0 h-16 w-16 rounded-bl-[28px] border-b border-l border-[#cfe0f6] bg-white/40" />
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#607893]">
            Ví dụ
          </p>
          {featuredExample ? (
            <div className="mt-5 space-y-4">
              <p className="text-[1.3rem] font-black leading-8 text-[#18345B]">
                {featuredExample.exampleEnglish}
              </p>
              <p className="text-base leading-8 text-[#425C79]">
                {featuredExample.exampleVietnamese}
              </p>
            </div>
          ) : (
            <p className="mt-5 text-base leading-8 text-[#425C79]">
              Chưa có ví dụ minh họa cho từ này.
            </p>
          )}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <HandDrawnButton
          className="justify-center border-[color:var(--line)]/24 bg-[color:var(--green)]/86 text-[color:var(--ink)]"
          disabled={isSubmitting}
          onClick={onRemembered}
          variant="secondary"
        >
          <CheckCircle2 className="mr-2 h-4 w-4" />
          Đã biết
        </HandDrawnButton>
        <HandDrawnButton
          className="justify-center border-[color:var(--line)]/24 bg-[color:var(--blue)]/84 text-[color:var(--ink)]"
          disabled={isSubmitting}
          onClick={onLearning}
          variant="secondary"
        >
          <CircleDashed className="mr-2 h-4 w-4" />
          Chưa nhớ
        </HandDrawnButton>
        <HandDrawnButton
          className="justify-center border-[color:var(--line)]/24 bg-[color:var(--pink)]/82 text-[color:var(--ink)]"
          disabled={isSubmitting}
          onClick={onDifficult}
          variant="secondary"
        >
          <CircleAlert className="mr-2 h-4 w-4" />
          Khó
        </HandDrawnButton>
        <HandDrawnButton
          className="justify-center"
          disabled={isSavingFavorite || isFavorite}
          onClick={onFavorite}
          variant="accent"
        >
          <BookMarked className="mr-2 h-4 w-4" />
          {isFavorite
            ? 'Đã lưu yêu thích'
            : isSavingFavorite
              ? 'Đang lưu...'
              : 'Lưu yêu thích'}
        </HandDrawnButton>
      </div>

      <div className="rounded-[22px] border border-dashed border-[color:var(--line)]/22 bg-white/72 px-5 py-4">
        <div className="flex items-start gap-3">
          <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[color:var(--yellow)]/72 text-[color:var(--ink)]">
            <Lightbulb className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-semibold text-[color:var(--ink)]">Gợi ý học</p>
            <p className="mt-1 text-sm leading-7 text-[color:var(--ink)]/68">
              Đặt câu với từ mới để ghi nhớ lâu hơn.
            </p>
          </div>
        </div>
      </div>
    </PaperCard>
  );
}
