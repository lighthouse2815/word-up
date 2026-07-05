import { CheckCircle2, XCircle } from 'lucide-react';

import type { QuizQuestionPublic, QuizWrongAnswer } from '../../types/responses';
import { cn } from '../../utils/cn';
import { PaperCard } from './PaperCard';

type QuizQuestionCardProps = {
  index: number;
  question: QuizQuestionPublic;
  selectedAnswer?: string;
  onSelect?: (answer: string) => void;
  submitted?: boolean;
  wrongAnswer?: QuizWrongAnswer;
};

export function QuizQuestionCard({
  index,
  question,
  selectedAnswer,
  onSelect,
  submitted = false,
  wrongAnswer,
}: QuizQuestionCardProps) {
  const options = [
    { key: 'A', label: question.optionA },
    { key: 'B', label: question.optionB },
    { key: 'C', label: question.optionC },
    { key: 'D', label: question.optionD },
  ] as const;

  return (
    <PaperCard className="space-y-5 border-[color:var(--line)]/35 bg-white/92 p-5">
      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--ink)]/56">
          Câu {index + 1}
        </p>
        <h3 className="text-xl font-black leading-8">{question.questionText}</h3>
      </div>

      <div className="grid gap-3">
        {options.map((option) => {
          const isSelected = selectedAnswer === option.key;
          const isCorrect = wrongAnswer?.correctAnswer === option.key;
          const isWrongSelection = wrongAnswer
            ? isSelected && wrongAnswer.correctAnswer !== option.key
            : false;

          return (
            <button
              key={option.key}
              className={cn(
                'flex w-full items-start gap-3 rounded-[22px] border-2 px-4 py-4 text-left transition hover:-translate-y-0.5 hover:shadow-[var(--shadow-soft)]',
                isSelected
                  ? 'border-[color:var(--blue)]/48 bg-[color:var(--blue)]/20'
                  : 'border-[color:var(--line)]/30 bg-[color:var(--surface-muted)]/92 hover:border-[color:var(--line)]/42 hover:bg-[color:var(--surface-strong)]',
                submitted &&
                  !wrongAnswer &&
                  isSelected &&
                  'border-emerald-300/80 bg-emerald-500/18',
                submitted && isCorrect && 'border-emerald-300/80 bg-emerald-500/18',
                submitted && isWrongSelection && 'border-rose-300/80 bg-rose-500/16',
              )}
              disabled={submitted || !onSelect}
              onClick={() => onSelect?.(option.key)}
              type="button"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[color:var(--line)]/22 bg-[color:var(--surface-strong)] text-sm font-black text-[color:var(--ink)] shadow-[var(--shadow-soft)]">
                {option.key}
              </span>
              <span className="flex-1 text-sm leading-7 text-[color:var(--ink)]">
                {option.label}
              </span>
              {submitted && isCorrect ? (
                <CheckCircle2 className="mt-1 h-5 w-5 shrink-0 text-emerald-500" />
              ) : null}
              {submitted && isWrongSelection ? (
                <XCircle className="mt-1 h-5 w-5 shrink-0 text-rose-500" />
              ) : null}
            </button>
          );
        })}
      </div>

      {submitted ? (
        <div className="rounded-[22px] border border-[color:var(--line)]/24 bg-[color:var(--surface-muted)]/92 px-4 py-4 text-sm leading-7 text-[color:var(--ink-soft)] shadow-[var(--shadow-soft)]">
          {wrongAnswer ? (
            <div className="space-y-1">
              <p>
                Đáp án đúng là <strong>{wrongAnswer.correctAnswer}</strong>.
              </p>
              {wrongAnswer.explanation ? <p>{wrongAnswer.explanation}</p> : null}
            </div>
          ) : (
            <p>
              Bạn đã chọn đúng câu này.
            </p>
          )}
        </div>
      ) : null}
    </PaperCard>
  );
}
