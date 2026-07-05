import { useEffect, useState } from 'react';
import { ArrowLeft, RotateCcw } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { toast } from 'sonner';

import { ErrorState } from '../../components/common/ErrorState';
import { HandDrawnButton } from '../../components/common/HandDrawnButton';
import { LoadingState } from '../../components/common/LoadingState';
import { PaperCard } from '../../components/common/PaperCard';
import { QuizQuestionCard } from '../../components/common/QuizQuestionCard';
import { ResultCard } from '../../components/common/ResultCard';
import { StudentPageIntro } from '../../components/common/StudentPageIntro';
import { StickyNote } from '../../components/common/StickyNote';
import { useGetQuizByIdQuery, useSubmitQuizMutation } from '../../features/quizzes/quizzesApi';
import type { QuizSubmitResult, QuizWrongAnswer } from '../../types/responses';
import { getApiErrorMessage } from '../../utils/api-error';

export function QuizDetailPage() {
  const { id } = useParams();
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});
  const [startedAt, setStartedAt] = useState(() => Date.now());
  const [submitResult, setSubmitResult] = useState<QuizSubmitResult | null>(null);

  const {
    data: quiz,
    error,
    isLoading,
    refetch,
  } = useGetQuizByIdQuery(id ?? '', {
    skip: !id,
  });
  const [submitQuiz, { isLoading: isSubmitting }] = useSubmitQuizMutation();

  useEffect(() => {
    setSelectedAnswers({});
    setSubmitResult(null);
    setStartedAt(Date.now());
  }, [id]);

  function handleSelect(questionId: string, answer: string): void {
    setSelectedAnswers((previous) => ({
      ...previous,
      [questionId]: answer,
    }));
  }

  async function handleSubmit(): Promise<void> {
    if (!quiz) {
      return;
    }

    const unansweredQuestion = quiz.questions.find((question) => !selectedAnswers[question.id]);
    if (unansweredQuestion) {
      toast.error('Bạn cần chọn đáp án cho tất cả câu hỏi trước khi nộp.');
      return;
    }

    try {
      const durationSeconds = Math.max(1, Math.round((Date.now() - startedAt) / 1000));
      const result = await submitQuiz({
        id: quiz.id,
        body: {
          answers: quiz.questions.map((question) => ({
            questionId: question.id,
            selectedAnswer: selectedAnswers[question.id] ?? '',
          })),
          durationSeconds,
        },
      }).unwrap();

      setSubmitResult(result);
      toast.success('Đã nộp bài quiz.');
    } catch (submitError) {
      toast.error(getApiErrorMessage(submitError, 'Không thể nộp bài quiz lúc này.'));
    }
  }

  function handleRetry(): void {
    setSelectedAnswers({});
    setSubmitResult(null);
    setStartedAt(Date.now());
  }

  if (!id) {
    return (
      <ErrorState
        title="Thiếu mã quiz"
        description="Không tìm thấy mã quiz trong đường dẫn hiện tại."
      />
    );
  }

  if (error && !quiz) {
    return (
      <ErrorState
        title="Không mở được quiz"
        description={getApiErrorMessage(error, 'Không thể tải chi tiết quiz.')}
        actionLabel="Thử lại"
        onAction={() => {
          void refetch();
        }}
      />
    );
  }

  if (isLoading || !quiz) {
    return (
      <PaperCard className="min-h-80">
        <LoadingState label="Đang tải nội dung quiz..." />
      </PaperCard>
    );
  }

  const wrongAnswerLookup: Record<string, QuizWrongAnswer> = {};
  if (submitResult) {
    submitResult.wrongAnswers.forEach((item) => {
      wrongAnswerLookup[item.questionId] = item;
    });
  }

  return (
    <div className="space-y-6">
      <StudentPageIntro
        eyebrow="Quiz Detail"
        title={quiz.title}
        description={
          quiz.description ??
          'Chọn A/B/C/D cho từng câu hỏi. Đáp án đúng chỉ hiện sau khi bạn nộp bài.'
        }
        actions={
          <Link to="/student/quizzes">
            <HandDrawnButton variant="secondary">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Quay lại quiz
            </HandDrawnButton>
          </Link>
        }
        meta={
          <StickyNote className="rotate-0" tone="yellow">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[color:var(--ink)]/58">
              Số câu hỏi
            </p>
            <p className="mt-2 text-3xl font-black">{quiz.questions.length}</p>
          </StickyNote>
        }
      />

      <PaperCard className="space-y-4 bg-white/90">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm leading-7 text-[color:var(--ink)]/72">
            Đã trả lời {Object.keys(selectedAnswers).length}/{quiz.questions.length} câu.
          </p>
          {quiz.topic?.name ? (
            <span className="rounded-full bg-[color:var(--green)]/55 px-4 py-2 text-sm font-semibold text-[color:var(--ink)]">
              {quiz.topic.name}
            </span>
          ) : null}
        </div>
      </PaperCard>

      {submitResult ? (
        <ResultCard
          score={submitResult.score}
          title="Kết quả quiz"
          total={submitResult.total}
          xpEarned={submitResult.xpEarned}
          details={
            <div className="grid gap-4 lg:grid-cols-2">
              <div className="rounded-[24px] bg-[color:var(--green)]/34 px-5 py-4">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[color:var(--ink)]/58">
                  Câu đúng
                </p>
                <p className="mt-2 text-3xl font-black">{submitResult.correctAnswers}</p>
              </div>
              <div className="rounded-[24px] bg-[color:var(--pink)]/34 px-5 py-4">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[color:var(--ink)]/58">
                  Câu sai
                </p>
                <p className="mt-2 text-3xl font-black">{submitResult.wrongAnswers.length}</p>
              </div>
            </div>
          }
        />
      ) : null}

      <div className="space-y-5">
        {quiz.questions.map((question, index) => (
          <QuizQuestionCard
            key={question.id}
            index={index}
            onSelect={(answer) => {
              handleSelect(question.id, answer);
            }}
            question={question}
            selectedAnswer={selectedAnswers[question.id]}
            submitted={Boolean(submitResult)}
            wrongAnswer={wrongAnswerLookup[question.id]}
          />
        ))}
      </div>

      <div className="flex flex-wrap gap-3">
        {submitResult ? (
          <HandDrawnButton onClick={handleRetry} variant="secondary">
            <RotateCcw className="mr-2 h-4 w-4" />
            Làm lại
          </HandDrawnButton>
        ) : (
          <HandDrawnButton disabled={isSubmitting} onClick={() => {
            void handleSubmit();
          }}>
            {isSubmitting ? 'Đang nộp bài...' : 'Nộp bài'}
          </HandDrawnButton>
        )}
      </div>
    </div>
  );
}
