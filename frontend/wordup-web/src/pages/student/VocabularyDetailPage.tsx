import { useEffect, useRef } from 'react';
import {
  ArrowLeft,
  BookMarked,
  Languages,
  Sparkles,
} from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';

import { ErrorState } from '../../components/common/ErrorState';
import { HandDrawnButton } from '../../components/common/HandDrawnButton';
import { LoadingState } from '../../components/common/LoadingState';
import { PaperCard } from '../../components/common/PaperCard';
import { SpeakerButton } from '../../components/common/SpeakerButton';
import { StudentPageIntro } from '../../components/common/StudentPageIntro';
import { StickyNote } from '../../components/common/StickyNote';
import {
  useAddFavoriteMutation,
  useGetFavoritesQuery,
} from '../../features/favorites/favoritesApi';
import { useGetVocabularyByIdQuery } from '../../features/vocabularies/vocabulariesApi';
import { getApiErrorMessage } from '../../utils/api-error';

export function VocabularyDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const {
    data: vocabulary,
    error,
    isLoading,
    refetch,
  } = useGetVocabularyByIdQuery(id ?? '', {
    skip: !id,
  });
  const { data: favorites = [] } = useGetFavoritesQuery();
  const [addFavorite, { isLoading: isSavingFavorite }] = useAddFavoriteMutation();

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
        // Fall through to speech synthesis when hosted audio fails.
      }
    }

    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(vocabulary.word);
      utterance.lang = 'en-US';
      utterance.rate = 0.92;
      window.speechSynthesis.speak(utterance);
      return;
    }

    toast.error('Thiết bị hiện tại chưa hỗ trợ phát âm tự động.');
  }

  async function handleFavorite(): Promise<void> {
    if (!vocabulary) {
      return;
    }

    try {
      await addFavorite(vocabulary.id).unwrap();
      toast.success('Đã lưu từ này vào danh sách yêu thích.');
    } catch (favoriteError) {
      toast.error(
        getApiErrorMessage(favoriteError, 'Không thể lưu từ yêu thích lúc này.'),
      );
    }
  }

  if (!id) {
    return (
      <ErrorState
        title="Thiếu mã từ vựng"
        description="Không tìm thấy mã từ vựng trên đường dẫn hiện tại."
      />
    );
  }

  if (error && !vocabulary) {
    return (
      <ErrorState
        title="Không mở được từ vựng"
        description={getApiErrorMessage(
          error,
          'Không thể lấy chi tiết từ vựng từ máy chủ.',
        )}
        actionLabel="Thử lại"
        onAction={() => {
          void refetch();
        }}
      />
    );
  }

  if (isLoading || !vocabulary) {
    return (
      <PaperCard className="min-h-80">
        <LoadingState label="Đang tải chi tiết từ vựng..." />
      </PaperCard>
    );
  }

  const isFavorite = favorites.some((favorite) => favorite.vocabularyId === vocabulary.id);

  return (
    <div className="space-y-6">
      <StudentPageIntro
        eyebrow="Vocabulary Detail"
        title={vocabulary.word}
        description={
          vocabulary.englishDefinition ??
          'Chi tiết từ vựng này được lấy từ API công khai cùng topic và ví dụ minh họa.'
        }
        actions={
          <>
            <HandDrawnButton
              onClick={() => {
                navigate(-1);
              }}
              variant="secondary"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Quay lại
            </HandDrawnButton>
            {vocabulary.topic ? (
              <Link to={`/student/topics/${vocabulary.topic.id}`}>
                <HandDrawnButton variant="accent">
                  Chủ đề {vocabulary.topic.name}
                </HandDrawnButton>
              </Link>
            ) : null}
          </>
        }
        meta={
          <StickyNote className="rotate-0" tone="pink">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[color:var(--ink)]/58">
              Level
            </p>
            <p className="mt-2 text-3xl font-black">{vocabulary.level ?? '--'}</p>
          </StickyNote>
        }
      />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-6">
          <PaperCard className="space-y-6 bg-white/92">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-3">
                  <h2 className="text-4xl font-black sm:text-5xl">{vocabulary.word}</h2>
                  <SpeakerButton
                    label={`Nghe phát âm của ${vocabulary.word}`}
                    onClick={() => {
                      void handlePronunciation();
                    }}
                  />
                </div>
                <div className="flex flex-wrap items-center gap-3 text-sm text-[color:var(--ink)]/68">
                  {vocabulary.phonetic ? <span>{vocabulary.phonetic}</span> : null}
                  {vocabulary.partOfSpeech ? (
                    <span className="rounded-full bg-[color:var(--paper-alt)] px-3 py-1 font-semibold">
                      {vocabulary.partOfSpeech}
                    </span>
                  ) : null}
                </div>
              </div>

              <StickyNote className="rotate-0" tone="yellow">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[color:var(--ink)]/58">
                  Nghĩa tiếng Việt
                </p>
                <p className="mt-2 text-lg font-black">{vocabulary.vietnameseMeaning}</p>
              </StickyNote>
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
              <div className="rounded-[24px] bg-[color:var(--paper)]/82 p-5">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--ink)]/58">
                  <Languages className="h-4 w-4" />
                  English Definition
                </div>
                <p className="mt-3 text-sm leading-7 text-[color:var(--ink)]/78">
                  {vocabulary.englishDefinition ?? 'Chưa có định nghĩa tiếng Anh cho từ này.'}
                </p>
              </div>
              <div className="rounded-[24px] bg-[color:var(--blue)]/28 p-5">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--ink)]/58">
                  <Sparkles className="h-4 w-4" />
                  Topic
                </div>
                <p className="mt-3 text-sm leading-7 text-[color:var(--ink)]/78">
                  {vocabulary.topic?.name ?? 'Từ này hiện chưa gắn vào chủ đề nào.'}
                </p>
              </div>
            </div>
          </PaperCard>

          <div className="grid gap-4 lg:grid-cols-2">
            {vocabulary.examples.length > 0 ? (
              vocabulary.examples.map((example, index) => (
                <PaperCard
                  key={example.id}
                  className="space-y-3 border-[color:var(--line)]/35 bg-white/92 p-5"
                >
                  <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--ink)]/56">
                    Ví dụ {index + 1}
                  </p>
                  <p className="text-sm font-semibold leading-7 text-[color:var(--ink)]">
                    {example.exampleEnglish}
                  </p>
                  <p className="text-sm leading-7 text-[color:var(--ink)]/72">
                    {example.exampleVietnamese}
                  </p>
                </PaperCard>
              ))
            ) : (
              <PaperCard className="lg:col-span-2">
                <p className="text-sm leading-7 text-[color:var(--ink)]/72">
                  Chưa có ví dụ Anh - Việt cho từ vựng này.
                </p>
              </PaperCard>
            )}
          </div>
        </div>

        <PaperCard className="space-y-5 bg-white/88">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--ink)]/56">
              Hành động nhanh
            </p>
            <p className="text-sm leading-7 text-[color:var(--ink)]/72">
              Bạn có thể nghe phát âm bằng audio thật nếu có, hoặc dùng Web Speech API làm phương án dự phòng.
            </p>
          </div>

          <div className="grid gap-3">
            <HandDrawnButton
              className="justify-center"
              disabled={isSavingFavorite || isFavorite}
              onClick={() => {
                void handleFavorite();
              }}
            >
              <BookMarked className="mr-2 h-4 w-4" />
              {isFavorite ? 'Đã lưu yêu thích' : isSavingFavorite ? 'Đang lưu...' : 'Lưu yêu thích'}
            </HandDrawnButton>
            <HandDrawnButton
              className="justify-center"
              onClick={() => {
                void handlePronunciation();
              }}
              variant="secondary"
            >
              Nghe phát âm
            </HandDrawnButton>
          </div>

          <div className="rounded-[24px] bg-[color:var(--green)]/34 px-4 py-4 text-sm leading-7 text-[color:var(--ink)]/74">
            {vocabulary.audioUrl
              ? 'API đã trả về audioUrl cho từ này. Nút nghe sẽ ưu tiên phát file thật trước.'
              : 'Từ này chưa có audioUrl. Nút nghe sẽ rơi về Web Speech API.'}
          </div>
        </PaperCard>
      </div>
    </div>
  );
}
