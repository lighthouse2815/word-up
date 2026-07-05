import type { ReactNode } from 'react';
import { BookOpenText, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

import type { VocabularyDetail, VocabularySummary } from '../../types/responses';
import { cn } from '../../utils/cn';
import { PaperCard } from './PaperCard';
import { StickyNote } from './StickyNote';

type VocabularyCardProps = {
  vocabulary: VocabularySummary | VocabularyDetail;
  href?: string;
  note?: string | null;
  collectionName?: string | null;
  footer?: ReactNode;
  className?: string;
};

function VocabularyCardBody({
  vocabulary,
  note,
  collectionName,
  footer,
  className,
}: Omit<VocabularyCardProps, 'href'>) {
  return (
    <PaperCard
      className={cn(
        'h-full space-y-4 border-[color:var(--line)]/35 bg-white/92 p-5',
        className,
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-2xl font-black">{vocabulary.word}</h3>
            {vocabulary.level ? (
              <span className="rounded-full bg-[color:var(--yellow)]/75 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-[color:var(--ink)]/78">
                {vocabulary.level}
              </span>
            ) : null}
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
        <div className="flex h-12 w-12 items-center justify-center rounded-[18px] bg-[color:var(--blue)]/55">
          <BookOpenText className="h-5 w-5 text-[color:var(--ink)]" />
        </div>
      </div>

      <div className="space-y-2">
        <p className="text-base font-semibold text-[color:var(--ink)]">
          {vocabulary.vietnameseMeaning}
        </p>
        {vocabulary.englishDefinition ? (
          <p className="text-sm leading-7 text-[color:var(--ink)]/72">
            {vocabulary.englishDefinition}
          </p>
        ) : null}
      </div>

      <div className="flex flex-wrap gap-2">
        {vocabulary.topic?.name ? (
          <StickyNote className="rotate-0" tone="green">
            <span className="text-sm font-semibold text-[color:var(--ink)]">
              {vocabulary.topic.name}
            </span>
          </StickyNote>
        ) : null}
        {collectionName ? (
          <StickyNote className="rotate-0" tone="pink">
            <span className="flex items-center gap-2 text-sm font-semibold text-[color:var(--ink)]">
              <Sparkles className="h-4 w-4" />
              {collectionName}
            </span>
          </StickyNote>
        ) : null}
      </div>

      {note ? (
        <div className="rounded-[22px] bg-[color:var(--paper)]/80 px-4 py-3 text-sm leading-7 text-[color:var(--ink)]/74">
          {note}
        </div>
      ) : null}

      {footer ? <div className="flex flex-wrap gap-3">{footer}</div> : null}
    </PaperCard>
  );
}

export function VocabularyCard({ href, ...props }: VocabularyCardProps) {
  if (href) {
    return (
      <Link className="block h-full" to={href}>
        <VocabularyCardBody {...props} />
      </Link>
    );
  }

  return <VocabularyCardBody {...props} />;
}
