import { BookOpenCheck, BrainCircuit, Trophy } from 'lucide-react';
import { Link } from 'react-router-dom';

import bookmarkPink from '../../assets/wordup_notebook_asset_pack/decorations/bookmark-pink.svg';
import sparklesDecoration from '../../assets/wordup_notebook_asset_pack/decorations/sparkles.svg';
import spiralRingsDecoration from '../../assets/wordup_notebook_asset_pack/decorations/spiral-rings.svg';
import { HandDrawnButton } from '../common/HandDrawnButton';
import { PaperCard } from '../common/PaperCard';
import { StreakBadge } from './StreakBadge';
import { XpBadge } from './XpBadge';

type StudyGoalCardProps = {
  currentStreak: number;
  totalXp: number;
};

export function StudyGoalCard({
  currentStreak,
  totalXp,
}: StudyGoalCardProps) {
  return (
    <PaperCard className="relative overflow-hidden bg-white/92 px-8 py-10">
      <img
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute left-[-14px] top-1/2 hidden h-[190px] -translate-y-1/2 opacity-92 lg:block"
        src={spiralRingsDecoration}
      />
      <img
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute left-16 top-0 h-11 w-11"
        src={bookmarkPink}
      />
      <img
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-6 h-10 w-10 -translate-x-1/2 opacity-82"
        src={sparklesDecoration}
      />
      <img
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute bottom-6 right-4 h-10 w-10 opacity-72"
        src={sparklesDecoration}
      />

      <div className="relative z-10 grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-center">
        <div className="space-y-6 lg:pl-10">
          <div className="space-y-3">
            <h2 className="text-4xl font-black leading-tight text-[color:var(--ink)] sm:text-[2.65rem]">
              Sẵn sàng học từ mới hôm nay?
            </h2>
            <p className="max-w-2xl text-base leading-8 text-[color:var(--ink)]/70">
              Cùng duy trì thói quen mỗi ngày để tiến bộ hơn nhé!
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link to="/student/dashboard#today-word">
              <HandDrawnButton className="min-w-[112px]">
                <BookOpenCheck className="mr-2 h-4 w-4" />
                Học ngay
              </HandDrawnButton>
            </Link>
            <Link to="/student/review">
              <HandDrawnButton
                className="min-w-[112px] border-[color:var(--line)]/28 bg-[color:var(--blue)]/76 text-[color:var(--ink)]"
                variant="secondary"
              >
                <BrainCircuit className="mr-2 h-4 w-4" />
                Ôn tập
              </HandDrawnButton>
            </Link>
            <Link to="/student/quizzes">
              <HandDrawnButton className="min-w-[112px]" variant="accent">
                <Trophy className="mr-2 h-4 w-4" />
                Làm quiz
              </HandDrawnButton>
            </Link>
          </div>
        </div>

        <div className="flex flex-wrap items-end justify-center gap-4 lg:justify-end">
          <StreakBadge value={currentStreak} />
          <XpBadge value={totalXp} />
        </div>
      </div>
    </PaperCard>
  );
}
