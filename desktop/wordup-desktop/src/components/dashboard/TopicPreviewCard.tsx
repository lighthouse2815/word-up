import type { CSSProperties } from 'react';
import { ArrowUpRight, Bookmark, Shapes } from 'lucide-react';
import { Link } from 'react-router-dom';

import type { TopicSummary } from '../../types/responses';

type TopicPreviewCardProps = {
  topic: TopicSummary;
};

export function TopicPreviewCard({ topic }: TopicPreviewCardProps) {
  const accentColor = topic.color ?? '#c7e3ff';
  const toneStyle: CSSProperties = {
    borderColor: `${accentColor}66`,
    backgroundColor: 'rgba(255, 255, 255, 0.78)',
  };

  return (
    <Link
      className="group flex h-full flex-col rounded-[26px] border p-5 transition-transform duration-150 hover:-translate-y-1"
      style={toneStyle}
      to={`/student/topics/${topic.id}`}
    >
      <div className="flex items-start justify-between gap-4">
        <div
          className="flex h-12 w-12 items-center justify-center rounded-[18px] border border-[color:var(--line)]/20"
          style={{ backgroundColor: `${accentColor}33` }}
        >
          {topic.iconUrl ? (
            <img
              alt={topic.name}
              className="h-7 w-7 object-contain"
              src={topic.iconUrl}
            />
          ) : (
            <Shapes className="h-5 w-5 text-[color:var(--ink)]" />
          )}
        </div>
        <ArrowUpRight className="h-5 w-5 text-[color:var(--ink)]/55 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
      </div>

      <div className="mt-4 flex-1 space-y-3">
        <div>
          <h3 className="text-xl font-black">{topic.name}</h3>
          <p className="mt-2 text-sm leading-6 text-[color:var(--ink)]/70">
            {topic.description ?? 'Khám phá nhóm từ vựng nổi bật trong chủ đề này.'}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <span className="rounded-full bg-[color:var(--paper-alt)] px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-[color:var(--ink)]/70">
            {topic.level ?? 'Mixed'}
          </span>
          <span className="rounded-full bg-[color:var(--yellow)]/60 px-3 py-1 text-xs font-semibold text-[color:var(--ink)]">
            Sort {topic.sortOrder}
          </span>
        </div>
      </div>

      <div className="mt-5 flex items-center gap-2 text-sm font-semibold text-[color:var(--ink)]/74">
        <Bookmark className="h-4 w-4" />
        Mở chủ đề
      </div>
    </Link>
  );
}
