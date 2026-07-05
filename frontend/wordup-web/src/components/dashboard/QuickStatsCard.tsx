import {
  BarChart3,
  BookOpenCheck,
  Heart,
  ShieldAlert,
  Sparkles,
  Target,
  Trophy,
} from 'lucide-react';

import type { ProgressOverview } from '../../types/responses';
import { formatPercent, formatRatioAsPercent } from '../../utils/number';
import { LoadingState } from '../common/LoadingState';
import { PaperCard } from '../common/PaperCard';
import { StickyNote } from '../common/StickyNote';

type QuickStatsCardProps = {
  errorMessage?: string | null;
  isLoading: boolean;
  overview: ProgressOverview | null;
};

export function QuickStatsCard({
  errorMessage,
  isLoading,
  overview,
}: QuickStatsCardProps) {
  if (isLoading && !overview) {
    return (
      <PaperCard className="min-h-[340px]">
        <LoadingState label="Đang tải thống kê nhanh..." />
      </PaperCard>
    );
  }

  const stats = [
    {
      label: 'Tổng từ đã học',
      value: overview?.totalLearnedWords ?? 0,
      icon: BookOpenCheck,
      tone: 'rgba(199, 227, 255, 0.72)',
    },
    {
      label: 'Đã nhớ',
      value: overview?.rememberedWords ?? 0,
      icon: Trophy,
      tone: 'rgba(255, 232, 154, 0.72)',
    },
    {
      label: 'Từ khó',
      value: overview?.difficultWords ?? 0,
      icon: ShieldAlert,
      tone: 'rgba(255, 193, 207, 0.72)',
    },
    {
      label: 'Yêu thích',
      value: overview?.favoriteWords ?? 0,
      icon: Heart,
      tone: 'rgba(255, 193, 207, 0.46)',
    },
    {
      label: 'Tổng XP',
      value: overview?.totalXp ?? 0,
      icon: Sparkles,
      tone: 'rgba(198, 235, 202, 0.72)',
    },
    {
      label: 'Quiz accuracy',
      value: formatRatioAsPercent(overview?.quizAccuracy, 1),
      icon: BarChart3,
      tone: 'rgba(199, 227, 255, 0.46)',
    },
    {
      label: 'Today goal',
      value: formatPercent(overview?.todayGoalProgress, 1),
      icon: Target,
      tone: 'rgba(255, 232, 154, 0.5)',
    },
  ];

  return (
    <PaperCard className="space-y-5 bg-white/90">
      <div className="space-y-2">
        <StickyNote className="inline-flex rotate-0" tone="blue">
          <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--ink)]/70">
            Thống kê nhanh
          </span>
        </StickyNote>
        <div>
          <h2 className="text-2xl font-black">Toàn cảnh hôm nay</h2>
          <p className="mt-1 text-sm leading-6 text-[color:var(--ink)]/70">
            Những chỉ số chính để bạn biết mình đang tiến tới đâu.
          </p>
        </div>
      </div>

      {errorMessage ? (
        <div className="rounded-[22px] border border-[color:var(--line)]/22 bg-[color:var(--pink)]/28 px-4 py-3 text-sm text-[color:var(--ink)]/72">
          {errorMessage}
        </div>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-2">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="rounded-[24px] border border-[color:var(--line)]/18 p-4"
              style={{ backgroundColor: stat.tone }}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[color:var(--ink)]/58">
                    {stat.label}
                  </p>
                  <p className="text-2xl font-black text-[color:var(--ink)]">
                    {stat.value}
                  </p>
                </div>
                <div className="rounded-[18px] bg-white/72 p-3">
                  <Icon className="h-4 w-4 text-[color:var(--ink)]" />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </PaperCard>
  );
}
