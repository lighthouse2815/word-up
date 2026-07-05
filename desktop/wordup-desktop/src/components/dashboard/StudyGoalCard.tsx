import { Flame, Leaf, Sparkles, Star } from 'lucide-react';

import { PaperCard } from '../common/PaperCard';
import { ProgressBar } from '../common/ProgressBar';
import { StickyNote } from '../common/StickyNote';

type StudyGoalCardProps = {
  currentStreak: number;
  dailyGoal: number;
  fullName: string;
  learnedToday: number;
  progressPercentage: number;
  totalXp: number;
};

export function StudyGoalCard({
  currentStreak,
  dailyGoal,
  fullName,
  learnedToday,
  progressPercentage,
  totalXp,
}: StudyGoalCardProps) {
  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1.2fr)_320px]">
      <PaperCard className="relative overflow-hidden bg-white/88">
        <div className="absolute right-6 top-0 h-14 w-28 rotate-[8deg] rounded-b-[28px] bg-[color:var(--yellow)]/75" />

        <div className="relative grid gap-6 lg:grid-cols-[minmax(0,1fr)_240px] lg:items-end">
          <div className="space-y-5">
            <StickyNote className="inline-flex" tone="pink">
              <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--ink)]/70">
                Student Dashboard
              </span>
            </StickyNote>

            <div className="space-y-3">
              <h1 className="max-w-2xl text-4xl font-black leading-tight sm:text-5xl">
                Chào bạn, {fullName}!
              </h1>
              <p className="max-w-2xl text-sm leading-7 text-[color:var(--ink)]/72 sm:text-base">
                Hôm nay là một ngày tuyệt vời để học từ mới!
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <StickyNote className="rotate-0" tone="green">
                <div className="flex items-center gap-2 text-sm font-semibold">
                  <Flame className="h-4 w-4" />
                  {currentStreak} ngày streak
                </div>
              </StickyNote>
              <StickyNote className="rotate-0" tone="blue">
                <div className="flex items-center gap-2 text-sm font-semibold">
                  <Star className="h-4 w-4" />
                  {totalXp} XP tích lũy
                </div>
              </StickyNote>
            </div>
          </div>

          <div className="relative min-h-[180px] rounded-[30px] border-2 border-dashed border-[color:var(--line)]/30 bg-[color:var(--paper-alt)]/75 p-5">
            {/* TODO: Replace this CSS illustration with SVG assets from assets/wordup_notebook_asset_pack when available. */}
            <div className="absolute inset-x-5 top-8 h-3 rounded-full bg-[color:var(--line)]/20" />
            <div className="absolute left-7 top-11 h-20 w-8 rounded-t-[12px] rounded-b-[6px] bg-[color:var(--blue)] shadow-sm" />
            <div className="absolute left-16 top-4 h-27 w-9 rounded-t-[12px] rounded-b-[6px] bg-[color:var(--pink)] shadow-sm" />
            <div className="absolute left-28 top-16 h-15 w-7 rounded-t-[12px] rounded-b-[6px] bg-[color:var(--green)] shadow-sm" />
            <div className="absolute right-9 bottom-7 h-12 w-12 rounded-full bg-[color:var(--green)]/90 shadow-sm" />
            <div className="absolute right-11 bottom-14 h-6 w-8 rounded-t-full bg-[color:var(--green)]/70" />
            <div className="absolute right-17 bottom-16 h-7 w-7 rounded-full bg-[color:var(--green)]/75" />
            <div className="absolute right-24 bottom-7 h-9 w-8 rounded-b-[10px] rounded-t-[14px] border-2 border-[color:var(--line)]/35 bg-white/80" />
            <div className="absolute right-20 bottom-11 h-3 w-5 rounded-t-full border-t-2 border-[color:var(--line)]/35" />
            <div className="absolute bottom-5 left-6 right-6 h-2 rounded-full bg-[color:var(--line)]/15" />
            <div className="absolute right-36 top-7 flex h-10 w-10 items-center justify-center rounded-2xl bg-[color:var(--yellow)]/85">
              <Leaf className="h-5 w-5 text-[color:var(--ink)]" />
            </div>
          </div>
        </div>
      </PaperCard>

      <PaperCard className="space-y-5 bg-[color:var(--blue)]/30">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--ink)]/60">
            Mục tiêu hôm nay
          </p>
          <h2 className="text-3xl font-black">Học {dailyGoal} từ mới</h2>
          <p className="text-sm leading-6 text-[color:var(--ink)]/72">
            Bạn đã hoàn thành {learnedToday}/{dailyGoal} từ trong danh sách hôm nay.
          </p>
        </div>

        <ProgressBar className="h-4" value={progressPercentage} />

        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--ink)]/52">
              Tiến độ
            </p>
            <p className="mt-1 text-3xl font-black">
              {Math.round(progressPercentage)}%
            </p>
          </div>
          <StickyNote className="rotate-0" tone="yellow">
            <div className="flex items-center gap-2 text-sm font-semibold text-[color:var(--ink)]">
              <Sparkles className="h-4 w-4" />
              Giữ nhịp đều nhé
            </div>
          </StickyNote>
        </div>
      </PaperCard>
    </div>
  );
}
