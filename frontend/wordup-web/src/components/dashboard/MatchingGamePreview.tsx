import { Gamepad2, Layers3, Puzzle } from 'lucide-react';
import { Link } from 'react-router-dom';

import type { MatchingGameSummary } from '../../types/responses';
import { HandDrawnButton } from '../common/HandDrawnButton';
import { LoadingState } from '../common/LoadingState';
import { PaperCard } from '../common/PaperCard';
import { StickyNote } from '../common/StickyNote';

type MatchingGamePreviewProps = {
  errorMessage?: string | null;
  game: MatchingGameSummary | null;
  isLoading: boolean;
};

const previewTiles = [
  'apple',
  'quả táo',
  'travel',
  'du lịch',
  'curious',
  'tò mò',
];

export function MatchingGamePreview({
  errorMessage,
  game,
  isLoading,
}: MatchingGamePreviewProps) {
  if (isLoading && !game) {
    return (
      <PaperCard className="min-h-[280px]">
        <LoadingState label="Đang tải trò chơi ghép đôi..." />
      </PaperCard>
    );
  }

  return (
    <PaperCard className="space-y-6 bg-[color:var(--paper-alt)]/68">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="space-y-3">
          <StickyNote className="inline-flex rotate-0" tone="pink">
            <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--ink)]/70">
              Trò chơi: Ghép đôi
            </span>
          </StickyNote>
          <div>
            <h2 className="text-3xl font-black">
              {game?.title ?? 'Sẵn sàng ghép đúng nghĩa thật nhanh'}
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-7 text-[color:var(--ink)]/72">
              {game
                ? `Có ${game.itemCount} cặp thẻ${game.topic ? ` trong chủ đề ${game.topic.name}` : ''}.`
                : 'Thử một ván mini để khởi động trí nhớ trước khi học tiếp.'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 rounded-full bg-white/80 px-4 py-2 text-sm font-semibold text-[color:var(--ink)]">
          <Gamepad2 className="h-4 w-4" />
          {game?.level ?? 'All levels'}
        </div>
      </div>

      {errorMessage ? (
        <div className="rounded-[22px] border border-[color:var(--line)]/22 bg-white/70 px-4 py-3 text-sm text-[color:var(--ink)]/72">
          {errorMessage}
        </div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_220px] lg:items-center">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {/* TODO: Replace this CSS tile preview with SVG assets from assets/wordup_notebook_asset_pack when available. */}
          {previewTiles.map((tile, index) => (
            <div
              key={`${tile}-${index}`}
              className="flex min-h-[78px] items-center justify-center rounded-[24px] border border-[color:var(--line)]/22 bg-white/82 px-3 text-center text-sm font-semibold text-[color:var(--ink)] shadow-sm"
              style={{
                transform: `rotate(${index % 2 === 0 ? '-1.2deg' : '1.1deg'})`,
              }}
            >
              {tile}
            </div>
          ))}
        </div>

        <div className="space-y-4 rounded-[28px] border border-[color:var(--line)]/18 bg-white/78 p-5">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--ink)]/55">
            <Layers3 className="h-4 w-4" />
            Preview board
          </div>
          <p className="text-sm leading-7 text-[color:var(--ink)]/72">
            Ghép đúng thật nhiều cặp để kiếm XP và tăng phản xạ nhớ nghĩa.
          </p>
          <Link to="/student/games/matching">
            <HandDrawnButton className="w-full justify-center" variant="accent">
              <Puzzle className="mr-2 h-4 w-4" />
              Chơi ngay
            </HandDrawnButton>
          </Link>
        </div>
      </div>
    </PaperCard>
  );
}
