import { BookHeart, Clock3, NotebookPen } from 'lucide-react';
import { Link } from 'react-router-dom';

import type { FavoriteEntry } from '../../types/responses';
import { HandDrawnButton } from '../common/HandDrawnButton';
import { LoadingState } from '../common/LoadingState';
import { PaperCard } from '../common/PaperCard';
import { StickyNote } from '../common/StickyNote';

type FavoriteWordsCardProps = {
  errorMessage?: string | null;
  favorites: FavoriteEntry[];
  isLoading: boolean;
};

function formatSavedDate(value: string): string {
  return new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
  }).format(new Date(value));
}

export function FavoriteWordsCard({
  errorMessage,
  favorites,
  isLoading,
}: FavoriteWordsCardProps) {
  if (isLoading && favorites.length === 0) {
    return (
      <PaperCard className="min-h-[320px]">
        <LoadingState label="Đang tải danh sách yêu thích..." />
      </PaperCard>
    );
  }

  return (
    <PaperCard className="space-y-5 bg-white/90">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2">
          <StickyNote className="inline-flex rotate-0" tone="pink">
            <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--ink)]/70">
              Yêu thích
            </span>
          </StickyNote>
          <div>
            <h2 className="text-2xl font-black">Những từ bạn vừa lưu</h2>
            <p className="mt-1 text-sm leading-6 text-[color:var(--ink)]/70">
              Giữ lại vài từ nổi bật để quay lại bất cứ lúc nào.
            </p>
          </div>
        </div>

        <div className="rounded-full bg-[color:var(--yellow)]/62 px-4 py-2 text-sm font-semibold text-[color:var(--ink)]">
          {favorites.length} mục
        </div>
      </div>

      {errorMessage ? (
        <div className="rounded-[22px] border border-[color:var(--line)]/22 bg-[color:var(--pink)]/28 px-4 py-3 text-sm text-[color:var(--ink)]/72">
          {errorMessage}
        </div>
      ) : null}

      {favorites.length === 0 ? (
        <div className="flex min-h-[200px] flex-col items-center justify-center gap-3 rounded-[26px] border border-dashed border-[color:var(--line)]/28 bg-[color:var(--paper)]/72 px-6 text-center">
          <BookHeart className="h-8 w-8 text-[color:var(--line)]" />
          <h3 className="text-lg font-bold">Chưa có từ yêu thích</h3>
          <p className="max-w-sm text-sm leading-6 text-[color:var(--ink)]/70">
            Khi gặp từ muốn giữ lại, bấm “Lưu yêu thích” ngay trong card từ vựng hôm nay.
          </p>
        </div>
      ) : (
        <div className="grid gap-3">
          {favorites.slice(0, 4).map((favorite) => (
            <div
              key={favorite.id}
              className="rounded-[24px] border border-[color:var(--line)]/18 bg-[color:var(--paper-alt)]/55 p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-xl font-black">{favorite.vocabulary.word}</h3>
                  <p className="mt-1 text-sm leading-6 text-[color:var(--ink)]/72">
                    {favorite.vocabulary.vietnameseMeaning}
                  </p>
                </div>
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[color:var(--ink)]/52">
                  <Clock3 className="h-4 w-4" />
                  {formatSavedDate(favorite.createdAt)}
                </div>
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                {favorite.vocabulary.topic ? (
                  <span className="rounded-full bg-white/82 px-3 py-1 text-xs font-semibold text-[color:var(--ink)]">
                    {favorite.vocabulary.topic.name}
                  </span>
                ) : null}
                {favorite.note ? (
                  <span className="rounded-full bg-[color:var(--blue)]/65 px-3 py-1 text-xs font-semibold text-[color:var(--ink)]">
                    Có ghi chú
                  </span>
                ) : null}
              </div>

              {favorite.note ? (
                <div className="mt-3 flex items-start gap-2 rounded-[18px] bg-white/76 px-3 py-3 text-sm leading-6 text-[color:var(--ink)]/72">
                  <NotebookPen className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{favorite.note}</span>
                </div>
              ) : null}
            </div>
          ))}
        </div>
      )}

      <Link to="/student/favorites">
        <HandDrawnButton className="w-full justify-center" variant="secondary">
          Xem toàn bộ yêu thích
        </HandDrawnButton>
      </Link>
    </PaperCard>
  );
}
