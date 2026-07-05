import { useEffect, useRef } from 'react';
import {
  BookMarked,
  CheckCircle2,
  CircleAlert,
  CircleDashed,
  Layers3,
  Volume2,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';

import type { VocabularyDetail } from '../../types/responses';
import { speakEnglishText, stopSpeaking } from '../../utils/speech';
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
    return () => stopSpeaking(audioRef);
  }, []);

  async function handlePronunciation(): Promise<void> {
    if (!vocabulary) {
      return;
    }

    const handled = await speakEnglishText({
      text: vocabulary.word,
      audioRef,
      audioUrl: vocabulary.audioUrl,
      rate: 0.9,
    });

    if (!handled) {
      toast.error('Thiết bị hiện tại chưa hỗ trợ phát âm tự động.');
    }
  }

  const processedCount = totalWords > 0 ? totalWords - remainingWords : 0;
  const sessionProgress = totalWords > 0 ? (processedCount / totalWords) * 100 : 0;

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
    <PaperCard className="space-y-6 bg-white/92">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="space-y-3">
          <StickyNote className="inline-flex" tone="blue">
            <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--ink)]/70">
              Từ vựng hôm nay
            </span>
          </StickyNote>
          <div>
            <h2 className="text-4xl font-black sm:text-5xl">{vocabulary.word}</h2>
            <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-[color:var(--ink)]/68">
              {vocabulary.phonetic ? <span>{vocabulary.phonetic}</span> : null}
              {vocabulary.partOfSpeech ? (
                <span className="rounded-full bg-[color:var(--paper-alt)] px-3 py-1 font-semibold">
                  {vocabulary.partOfSpeech}
                </span>
              ) : null}
              {vocabulary.topic ? (
                <Link
                  className="rounded-full bg-[color:var(--yellow)]/70 px-3 py-1 font-semibold hover:bg-[color:var(--yellow)]"
                  to={`/student/topics/${vocabulary.topic.id}`}
                >
                  {vocabulary.topic.name}
                </Link>
              ) : null}
            </div>
          </div>
        </div>

        <div className="flex flex-col items-start gap-3 sm:items-end">
          <button
            aria-label="Phát âm từ vựng"
            className="inline-flex h-12 w-12 items-center justify-center rounded-full border-2 border-[color:var(--line)]/35 bg-[color:var(--paper)] text-[color:var(--ink)] transition-transform duration-150 hover:-translate-y-0.5"
            onClick={() => {
              void handlePronunciation();
            }}
            type="button"
          >
            <Volume2 className="h-5 w-5" />
          </button>
          <div className="text-right">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--ink)]/55">
              Tiến độ phiên
            </p>
            <p className="mt-1 text-sm font-semibold text-[color:var(--ink)]">
              {processedCount}/{totalWords} từ đã xử lý
            </p>
          </div>
        </div>
      </div>

      <ProgressBar className="h-4" value={sessionProgress} />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_300px]">
        <div className="space-y-5">
          <div className="rounded-[28px] bg-[color:var(--paper-alt)]/80 p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--ink)]/55">
              Nghĩa chính
            </p>
            <p className="mt-2 text-3xl font-black text-[color:var(--ink)]">
              {vocabulary.vietnameseMeaning}
            </p>
            {vocabulary.englishDefinition ? (
              <p className="mt-3 text-sm leading-7 text-[color:var(--ink)]/72">
                {vocabulary.englishDefinition}
              </p>
            ) : null}
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {(vocabulary.examples.length > 0 ? vocabulary.examples : [null])
              .slice(0, 2)
              .map((example, index) => (
                <div
                  key={example?.id ?? `fallback-${index}`}
                  className="rounded-[24px] border border-[color:var(--line)]/20 bg-white/70 p-4"
                >
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--ink)]/52">
                    <Layers3 className="h-4 w-4" />
                    Ví dụ {index + 1}
                  </div>
                  {example ? (
                    <div className="mt-3 space-y-3">
                      <p className="text-sm font-semibold leading-6 text-[color:var(--ink)]">
                        {example.exampleEnglish}
                      </p>
                      <p className="text-sm leading-6 text-[color:var(--ink)]/72">
                        {example.exampleVietnamese}
                      </p>
                    </div>
                  ) : (
                    <p className="mt-3 text-sm leading-6 text-[color:var(--ink)]/72">
                      Chưa có ví dụ minh họa cho từ này.
                    </p>
                  )}
                </div>
              ))}
          </div>
        </div>

        <div className="space-y-4 rounded-[28px] border border-[color:var(--line)]/18 bg-white/68 p-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--ink)]/55">
              Hành động nhanh
            </p>
            <p className="mt-2 text-sm leading-6 text-[color:var(--ink)]/72">
              Chọn cảm giác của bạn với từ này để WordUp sắp lịch ôn tập hợp lý hơn.
            </p>
          </div>

          <div className="grid gap-3">
            <HandDrawnButton disabled={isSubmitting} onClick={onRemembered}>
              <CheckCircle2 className="mr-2 h-4 w-4" />
              Đã biết
            </HandDrawnButton>
            <HandDrawnButton
              className="border-[color:var(--line)] bg-[color:var(--blue)]/75 text-[color:var(--ink)]"
              disabled={isSubmitting}
              onClick={onLearning}
              variant="secondary"
            >
              <CircleDashed className="mr-2 h-4 w-4" />
              Chưa nhớ
            </HandDrawnButton>
            <HandDrawnButton
              className="border-[color:var(--line)] bg-[color:var(--pink)]/75 text-[color:var(--ink)]"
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

          <div className="rounded-[22px] bg-[color:var(--paper)]/75 px-4 py-4">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--ink)]/55">
              Còn lại hôm nay
            </p>
            <p className="mt-2 text-2xl font-black">{remainingWords} từ</p>
            <p className="mt-2 text-sm leading-6 text-[color:var(--ink)]/72">
              Khi xử lý xong, dashboard sẽ tự chuyển sang từ tiếp theo trong danh sách.
            </p>
          </div>
        </div>
      </div>
    </PaperCard>
  );
}
