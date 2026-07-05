import { useEffect, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { PencilLine, Plus, Trash2 } from 'lucide-react';
import { skipToken } from '@reduxjs/toolkit/query';
import { useFieldArray, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';

import { AdminFormModal } from '../../components/admin/AdminFormModal';
import { ConfirmDialog } from '../../components/admin/ConfirmDialog';
import { AdminTable, type AdminTableColumn } from '../../components/admin/AdminTable';
import { Pagination } from '../../components/admin/Pagination';
import { SearchInput } from '../../components/admin/SearchInput';
import { EmptyState } from '../../components/common/EmptyState';
import { ErrorState } from '../../components/common/ErrorState';
import { HandDrawnButton } from '../../components/common/HandDrawnButton';
import { LoadingState } from '../../components/common/LoadingState';
import { PaperCard } from '../../components/common/PaperCard';
import {
  useCreateQuizMutation,
  useDeleteQuizMutation,
  useGetQuizByIdQuery,
  useGetQuizzesQuery,
  useUpdateQuizMutation,
} from '../../features/quizzes/quizzesApi';
import { useGetTopicsQuery } from '../../features/topics/topicsApi';
import type { QuizDetail, QuizQuestionType, QuizSummary } from '../../types/responses';
import { getApiErrorMessage } from '../../utils/api-error';

const questionTypeOptions = [
  'CHOOSE_MEANING',
  'CHOOSE_WORD',
  'FILL_BLANK',
  'LISTENING',
] as const satisfies QuizQuestionType[];
const correctAnswerOptions = ['A', 'B', 'C', 'D'] as const;

const questionSchema = z.object({
  questionText: z.string().trim().min(1, 'Question text la bat buoc.').max(1000),
  questionType: z.enum(questionTypeOptions),
  optionA: z.string().trim().min(1, 'Option A la bat buoc.').max(500),
  optionB: z.string().trim().min(1, 'Option B la bat buoc.').max(500),
  optionC: z.string().trim().min(1, 'Option C la bat buoc.').max(500),
  optionD: z.string().trim().min(1, 'Option D la bat buoc.').max(500),
  correctAnswer: z.enum(correctAnswerOptions, {
    message: 'Correct answer la bat buoc.',
  }),
  explanation: z.string().trim().max(2000),
});

const quizSchema = z.object({
  title: z.string().trim().min(1, 'Title la bat buoc.').max(200),
  description: z.string().trim().max(2000),
  topicId: z.string(),
  level: z.string().trim().max(20),
  isActive: z.boolean(),
  questions: z.array(questionSchema).min(1, 'Can it nhat 1 cau hoi.'),
});

type QuizFormValues = z.infer<typeof quizSchema>;

const inputClassName =
  'w-full rounded-[20px] border-2 border-[color:var(--line)]/28 bg-white/90 px-4 py-3 text-sm text-[color:var(--ink)] outline-none transition focus:border-[color:var(--ink)]/42 focus:ring-4 focus:ring-[color:var(--blue)]/28';
const textareaClassName = `${inputClassName} min-h-24 resize-y`;
const labelClassName = 'mb-2 block text-sm font-semibold text-[color:var(--ink)]';
const errorClassName = 'mt-2 text-sm text-rose-600';

function createDefaultQuestion(): QuizFormValues['questions'][number] {
  return {
    questionText: '',
    questionType: 'CHOOSE_MEANING',
    optionA: '',
    optionB: '',
    optionC: '',
    optionD: '',
    correctAnswer: 'A',
    explanation: '',
  };
}

function createDefaultQuizValues(defaultTopicId?: string): QuizFormValues {
  return {
    title: '',
    description: '',
    topicId: defaultTopicId ?? '',
    level: '',
    isActive: true,
    questions: [createDefaultQuestion()],
  };
}

function mapQuizToFormValues(quiz: QuizDetail): QuizFormValues {
  return {
    title: quiz.title,
    description: quiz.description ?? '',
    topicId: quiz.topicId ?? '',
    level: quiz.level ?? '',
    isActive: quiz.isActive,
    questions: quiz.questions.length
      ? quiz.questions.map((question) => ({
          questionText: question.questionText,
          questionType: question.questionType,
          optionA: question.optionA,
          optionB: question.optionB,
          optionC: question.optionC,
          optionD: question.optionD,
          correctAnswer: 'A',
          explanation: '',
        }))
      : [createDefaultQuestion()],
  };
}

function toOptionalString(value: string): string | null {
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export function AdminQuizzesPage() {
  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [previewQuizId, setPreviewQuizId] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingQuizId, setEditingQuizId] = useState<string | null>(null);
  const [quizToDelete, setQuizToDelete] = useState<QuizSummary | null>(null);
  const [replaceQuestions, setReplaceQuestions] = useState(true);

  const { data: topics = [] } = useGetTopicsQuery();
  const {
    data: quizList,
    error: listError,
    isLoading: isListLoading,
    refetch,
  } = useGetQuizzesQuery({
    page,
    limit: 8,
  });
  const {
    data: previewQuiz,
    error: previewError,
    isFetching: isPreviewLoading,
  } = useGetQuizByIdQuery(previewQuizId ?? skipToken);
  const {
    data: editingQuiz,
    error: editDetailError,
    isFetching: isEditingQuizLoading,
  } = useGetQuizByIdQuery(editingQuizId ?? skipToken);

  const [createQuiz, { isLoading: isCreating }] = useCreateQuizMutation();
  const [updateQuiz, { isLoading: isUpdating }] = useUpdateQuizMutation();
  const [deleteQuiz, { isLoading: isDeleting }] = useDeleteQuizMutation();

  const form = useForm<QuizFormValues>({
    resolver: zodResolver(quizSchema),
    defaultValues: createDefaultQuizValues(),
  });
  const { fields, append, remove, replace } = useFieldArray({
    control: form.control,
    name: 'questions',
  });

  useEffect(() => {
    if (!previewQuizId && quizList?.items.length) {
      setPreviewQuizId(quizList.items[0].id);
    }
  }, [previewQuizId, quizList]);

  useEffect(() => {
    if (!isModalOpen) {
      return;
    }

    if (!editingQuizId) {
      const defaultValues = createDefaultQuizValues(topics[0]?.id);
      form.reset(defaultValues);
      replace(defaultValues.questions);
      return;
    }

    if (editingQuiz) {
      const mappedValues = mapQuizToFormValues(editingQuiz);
      form.reset(mappedValues);
      replace(mappedValues.questions);
    }
  }, [editingQuiz, editingQuizId, form, isModalOpen, replace, topics]);

  if (isListLoading && !quizList) {
    return (
      <PaperCard className="min-h-80">
        <LoadingState label="Dang tai danh sach quiz..." />
      </PaperCard>
    );
  }

  if (listError && !quizList) {
    return (
      <ErrorState
        title="Khong tai duoc quiz"
        description={getApiErrorMessage(
          listError,
          'Khong the lay danh sach quiz tu backend.',
        )}
        actionLabel="Thu lai"
        onAction={() => {
          void refetch();
        }}
      />
    );
  }

  const filteredQuizzes = (quizList?.items ?? []).filter((quiz) => {
    const normalizedSearch = searchTerm.trim().toLowerCase();
    if (!normalizedSearch) {
      return true;
    }

    return (
      quiz.title.toLowerCase().includes(normalizedSearch) ||
      (quiz.description ?? '').toLowerCase().includes(normalizedSearch)
    );
  });

  const quizColumns: AdminTableColumn<QuizSummary>[] = [
    {
      id: 'title',
      header: 'Quiz',
      render: (quiz) => (
        <div className="space-y-1">
          <p className="font-semibold text-[color:var(--ink)]">{quiz.title}</p>
          <p className="text-xs text-[color:var(--ink)]/58">
            {quiz.description ?? 'Khong co mo ta.'}
          </p>
        </div>
      ),
    },
    {
      id: 'topic',
      header: 'Topic',
      render: (quiz) => quiz.topic?.name ?? 'General',
    },
    {
      id: 'level',
      header: 'Level',
      render: (quiz) => quiz.level ?? '--',
    },
    {
      id: 'questions',
      header: 'Questions',
      render: (quiz) => quiz.questionCount,
    },
    {
      id: 'status',
      header: 'Status',
      render: (quiz) => (
        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold ${
            quiz.isActive
              ? 'bg-[color:var(--green)]/34 text-[color:var(--ink)]'
              : 'bg-[color:var(--pink)]/34 text-[color:var(--ink)]'
          }`}
        >
          {quiz.isActive ? 'Active' : 'Inactive'}
        </span>
      ),
    },
    {
      id: 'actions',
      header: 'Action',
      render: (quiz) => (
        <div className="flex flex-wrap gap-2">
          <HandDrawnButton
            onClick={() => setPreviewQuizId(quiz.id)}
            size="compact"
            variant="secondary"
          >
            Preview
          </HandDrawnButton>
          <HandDrawnButton
            onClick={() => {
              setEditingQuizId(quiz.id);
              setReplaceQuestions(false);
              setIsModalOpen(true);
            }}
            size="compact"
            variant="secondary"
          >
            <PencilLine className="mr-2 h-4 w-4" />
            Sua
          </HandDrawnButton>
          <HandDrawnButton
            onClick={() => setQuizToDelete(quiz)}
            size="compact"
            variant="secondary"
          >
            <Trash2 className="mr-2 h-4 w-4" />
            Xoa
          </HandDrawnButton>
        </div>
      ),
    },
  ];

  const isSubmitting = isCreating || isUpdating;

  const handleCloseModal = () => {
    setEditingQuizId(null);
    setReplaceQuestions(true);
    setIsModalOpen(false);
    const defaultValues = createDefaultQuizValues(topics[0]?.id);
    form.reset(defaultValues);
    replace(defaultValues.questions);
  };

  const handleSubmit = form.handleSubmit(async (values) => {
    const questionPayload = values.questions.map((question) => ({
      questionText: question.questionText.trim(),
      questionType: question.questionType,
      optionA: question.optionA.trim(),
      optionB: question.optionB.trim(),
      optionC: question.optionC.trim(),
      optionD: question.optionD.trim(),
      correctAnswer: question.correctAnswer,
      explanation: toOptionalString(question.explanation),
    }));

    const basePayload = {
      title: values.title.trim(),
      description: toOptionalString(values.description),
      topicId: values.topicId.trim() || null,
      level: toOptionalString(values.level),
      isActive: values.isActive,
    };

    try {
      if (editingQuizId) {
        await updateQuiz({
          id: editingQuizId,
          body: replaceQuestions
            ? {
                ...basePayload,
                questions: questionPayload,
              }
            : basePayload,
        }).unwrap();
        toast.success('Da cap nhat quiz.');
      } else {
        await createQuiz({
          ...basePayload,
          questions: questionPayload,
        }).unwrap();
        toast.success('Da tao quiz moi.');
      }

      handleCloseModal();
    } catch (submitError) {
      toast.error(getApiErrorMessage(submitError, 'Khong the luu quiz luc nay.'));
    }
  });

  const handleDelete = async () => {
    if (!quizToDelete) {
      return;
    }

    try {
      await deleteQuiz(quizToDelete.id).unwrap();
      toast.success('Da xoa mem quiz.');
      if (previewQuizId === quizToDelete.id) {
        setPreviewQuizId(null);
      }
      setQuizToDelete(null);
    } catch (deleteError) {
      toast.error(getApiErrorMessage(deleteError, 'Khong the xoa quiz luc nay.'));
    }
  };

  const showQuestionEditor = !editingQuizId || replaceQuestions;

  return (
    <div className="space-y-6">
      <PaperCard className="space-y-4 bg-white/92">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[color:var(--ink)]/56">
          Admin Quizzes
        </p>
        <h1 className="text-3xl font-black text-[color:var(--ink)]">
          Quiz CRUD da chuyen sang API that
        </h1>
        <p className="text-sm leading-7 text-[color:var(--ink)]/72">
          Trang nay list tu GET /quizzes, nap detail preview tu GET /quizzes/:id,
          va mutate qua POST/PATCH/DELETE /admin/quizzes.
        </p>
      </PaperCard>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <PaperCard className="space-y-5 bg-white/90">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <SearchInput
              label="Search"
              onChange={(value) => {
                setSearchTerm(value);
                setPage(1);
              }}
              placeholder="starter, travel, basics..."
              value={searchTerm}
            />

            <HandDrawnButton
              onClick={() => {
                setEditingQuizId(null);
                setReplaceQuestions(true);
                setIsModalOpen(true);
              }}
            >
              <Plus className="mr-2 h-4 w-4" />
              Them quiz
            </HandDrawnButton>
          </div>

          <AdminTable
            columns={quizColumns}
            emptyDescription="Khong co quiz nao khop voi bo loc hien tai."
            emptyTitle="Khong tim thay quiz"
            rowKey={(quiz) => quiz.id}
            rows={filteredQuizzes}
          />

          {quizList?.pagination && quizList.pagination.totalItems > 0 ? (
            <Pagination meta={quizList.pagination} onPageChange={setPage} />
          ) : null}
        </PaperCard>

        <PaperCard className="space-y-5 bg-[color:var(--paper)]/84">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--ink)]/56">
              Preview
            </p>
            <h2 className="mt-2 text-2xl font-black text-[color:var(--ink)]">
              Xem nhanh cau hoi quiz
            </h2>
          </div>

          {isPreviewLoading && !previewQuiz ? (
            <LoadingState label="Dang tai chi tiet quiz..." />
          ) : previewError ? (
            <ErrorState
              title="Khong tai duoc chi tiet quiz"
              description={getApiErrorMessage(
                previewError,
                'Khong the lay du lieu preview cho quiz nay.',
              )}
            />
          ) : previewQuiz ? (
            <div className="space-y-4">
              <div className="rounded-[22px] bg-white/82 px-4 py-4">
                <p className="text-lg font-bold text-[color:var(--ink)]">
                  {previewQuiz.title}
                </p>
                <p className="mt-2 text-sm text-[color:var(--ink)]/72">
                  {previewQuiz.topic?.name ?? 'General'} · level{' '}
                  {previewQuiz.level ?? '--'} · {previewQuiz.questions.length} questions
                </p>
              </div>

              {previewQuiz.questions.map((question, index) => (
                <div
                  key={question.id}
                  className="rounded-[20px] border border-[color:var(--line)]/16 bg-white/82 px-4 py-4"
                >
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[color:var(--ink)]/56">
                    Cau {index + 1}
                  </p>
                  <p className="mt-2 font-semibold text-[color:var(--ink)]">
                    {question.questionText}
                  </p>
                  <ul className="mt-3 space-y-2 text-sm text-[color:var(--ink)]/72">
                    <li>A. {question.optionA}</li>
                    <li>B. {question.optionB}</li>
                    <li>C. {question.optionC}</li>
                    <li>D. {question.optionD}</li>
                  </ul>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              title="Chua chon quiz"
              description="Chon mot quiz trong bang de xem nhanh noi dung cau hoi."
            />
          )}
        </PaperCard>
      </div>

      <AdminFormModal
        bodyClassName="max-h-[70vh]"
        description={
          editingQuizId
            ? 'Cap nhat quiz qua PATCH /admin/quizzes/:id. Ban co the sua metadata hoac thay toan bo questions.'
            : 'Tao quiz moi va danh sach questions qua POST /admin/quizzes.'
        }
        disableSubmit={
          isSubmitting || (Boolean(editingQuizId) && isEditingQuizLoading && !editingQuiz)
        }
        isSubmitting={isSubmitting}
        onClose={handleCloseModal}
        onSubmit={handleSubmit}
        open={isModalOpen}
        panelClassName="max-w-6xl"
        submitLabel={editingQuizId ? 'Luu quiz' : 'Tao quiz'}
        submittingLabel={editingQuizId ? 'Dang cap nhat...' : 'Dang tao...'}
        title={editingQuizId ? 'Cap nhat quiz' : 'Tao quiz moi'}
      >
        {editingQuizId && isEditingQuizLoading && !editingQuiz ? (
          <LoadingState label="Dang tai chi tiet quiz..." />
        ) : editDetailError ? (
          <ErrorState
            title="Khong tai duoc chi tiet quiz"
            description={getApiErrorMessage(
              editDetailError,
              'Khong the nap du lieu de sua quiz nay.',
            )}
          />
        ) : (
          <>
            <div className="grid gap-5 md:grid-cols-2">
              <div className="md:col-span-2">
                <label className={labelClassName} htmlFor="quiz-title">
                  Title
                </label>
                <input
                  id="quiz-title"
                  className={inputClassName}
                  {...form.register('title')}
                />
                {form.formState.errors.title ? (
                  <p className={errorClassName}>{form.formState.errors.title.message}</p>
                ) : null}
              </div>

              <div className="md:col-span-2">
                <label className={labelClassName} htmlFor="quiz-description">
                  Description
                </label>
                <textarea
                  id="quiz-description"
                  className={textareaClassName}
                  {...form.register('description')}
                />
                {form.formState.errors.description ? (
                  <p className={errorClassName}>
                    {form.formState.errors.description.message}
                  </p>
                ) : null}
              </div>

              <div>
                <label className={labelClassName} htmlFor="quiz-topicId">
                  Topic
                </label>
                <select
                  id="quiz-topicId"
                  className={inputClassName}
                  {...form.register('topicId')}
                >
                  <option value="">General</option>
                  {topics.map((topic) => (
                    <option key={topic.id} value={topic.id}>
                      {topic.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelClassName} htmlFor="quiz-level">
                  Level
                </label>
                <input
                  id="quiz-level"
                  className={inputClassName}
                  placeholder="A1, A2..."
                  {...form.register('level')}
                />
                {form.formState.errors.level ? (
                  <p className={errorClassName}>{form.formState.errors.level.message}</p>
                ) : null}
              </div>
            </div>

            <label className="flex items-center gap-3 rounded-[20px] border border-[color:var(--line)]/18 bg-[color:var(--paper)]/72 px-4 py-3 text-sm font-semibold text-[color:var(--ink)]">
              <input type="checkbox" {...form.register('isActive')} />
              Quiz dang active
            </label>

            {editingQuizId ? (
              <div className="space-y-4 rounded-[24px] border border-[color:var(--line)]/18 bg-[color:var(--paper)]/72 px-4 py-4">
                <label className="flex items-center gap-3 text-sm font-semibold text-[color:var(--ink)]">
                  <input
                    checked={replaceQuestions}
                    onChange={(event) => setReplaceQuestions(event.target.checked)}
                    type="checkbox"
                  />
                  Thay toan bo questions trong quiz nay
                </label>
                {replaceQuestions ? (
                  <p className="text-sm leading-7 text-[color:var(--ink)]/72">
                    Luu y: GET /quizzes/:id la public detail nen khong tra correctAnswer va
                    explanation hien tai. Neu ban thay questions, hay nhap lai dap an dung
                    va explanation cho tung cau hoi.
                  </p>
                ) : (
                  <div className="rounded-[20px] bg-white/82 px-4 py-4 text-sm leading-7 text-[color:var(--ink)]/72">
                    Ban dang o mode update metadata. Questions hien tai se duoc giu nguyen
                    va khong bi ghi de.
                  </div>
                )}
              </div>
            ) : null}

            {showQuestionEditor ? (
              <div className="space-y-4 rounded-[24px] border border-[color:var(--line)]/18 bg-[color:var(--paper)]/72 px-4 py-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-[color:var(--ink)]">
                      Questions
                    </p>
                    <p className="text-sm text-[color:var(--ink)]/72">
                      Ban co the them, xoa va thay toan bo bo cau hoi.
                    </p>
                  </div>
                  <HandDrawnButton
                    onClick={() => append(createDefaultQuestion())}
                    size="compact"
                    variant="secondary"
                  >
                    <Plus className="mr-2 h-4 w-4" />
                    Them cau hoi
                  </HandDrawnButton>
                </div>

                <div className="space-y-4">
                  {fields.map((field, index) => (
                    <div
                      key={field.id}
                      className="rounded-[20px] border border-[color:var(--line)]/16 bg-white/84 px-4 py-4"
                    >
                      <div className="mb-4 flex items-center justify-between gap-3">
                        <p className="text-sm font-semibold text-[color:var(--ink)]">
                          Question {index + 1}
                        </p>
                        <HandDrawnButton
                          disabled={fields.length <= 1}
                          onClick={() => remove(index)}
                          size="compact"
                          variant="secondary"
                        >
                          <Trash2 className="mr-2 h-4 w-4" />
                          Xoa
                        </HandDrawnButton>
                      </div>

                      <div className="grid gap-4 md:grid-cols-2">
                        <div className="md:col-span-2">
                          <label className={labelClassName} htmlFor={`quiz-question-${field.id}`}>
                            Question text
                          </label>
                          <textarea
                            id={`quiz-question-${field.id}`}
                            className={textareaClassName}
                            {...form.register(`questions.${index}.questionText`)}
                          />
                          {form.formState.errors.questions?.[index]?.questionText ? (
                            <p className={errorClassName}>
                              {
                                form.formState.errors.questions[index]?.questionText
                                  ?.message
                              }
                            </p>
                          ) : null}
                        </div>

                        <div>
                          <label className={labelClassName} htmlFor={`quiz-type-${field.id}`}>
                            Question type
                          </label>
                          <select
                            id={`quiz-type-${field.id}`}
                            className={inputClassName}
                            {...form.register(`questions.${index}.questionType`)}
                          >
                            {questionTypeOptions.map((questionType) => (
                              <option key={questionType} value={questionType}>
                                {questionType}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label
                            className={labelClassName}
                            htmlFor={`quiz-correct-${field.id}`}
                          >
                            Correct answer
                          </label>
                          <select
                            id={`quiz-correct-${field.id}`}
                            className={inputClassName}
                            {...form.register(`questions.${index}.correctAnswer`)}
                          >
                            {correctAnswerOptions.map((option) => (
                              <option key={option} value={option}>
                                {option}
                              </option>
                            ))}
                          </select>
                          {form.formState.errors.questions?.[index]?.correctAnswer ? (
                            <p className={errorClassName}>
                              {
                                form.formState.errors.questions[index]?.correctAnswer
                                  ?.message
                              }
                            </p>
                          ) : null}
                        </div>

                        {(['A', 'B', 'C', 'D'] as const).map((optionKey) => {
                          const fieldName = `option${optionKey}` as const;

                          return (
                            <div key={optionKey}>
                              <label
                                className={labelClassName}
                                htmlFor={`quiz-option-${optionKey}-${field.id}`}
                              >
                                Option {optionKey}
                              </label>
                              <input
                                id={`quiz-option-${optionKey}-${field.id}`}
                                className={inputClassName}
                                {...form.register(`questions.${index}.${fieldName}`)}
                              />
                              {form.formState.errors.questions?.[index]?.[fieldName] ? (
                                <p className={errorClassName}>
                                  {
                                    form.formState.errors.questions[index]?.[fieldName]
                                      ?.message
                                  }
                                </p>
                              ) : null}
                            </div>
                          );
                        })}

                        <div className="md:col-span-2">
                          <label
                            className={labelClassName}
                            htmlFor={`quiz-explanation-${field.id}`}
                          >
                            Explanation
                          </label>
                          <textarea
                            id={`quiz-explanation-${field.id}`}
                            className={textareaClassName}
                            {...form.register(`questions.${index}.explanation`)}
                          />
                          {form.formState.errors.questions?.[index]?.explanation ? (
                            <p className={errorClassName}>
                              {
                                form.formState.errors.questions[index]?.explanation
                                  ?.message
                              }
                            </p>
                          ) : null}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : editingQuiz ? (
              <div className="space-y-4 rounded-[24px] border border-[color:var(--line)]/18 bg-[color:var(--paper)]/72 px-4 py-4">
                <p className="text-sm font-semibold text-[color:var(--ink)]">
                  Current questions
                </p>
                <div className="space-y-3">
                  {editingQuiz.questions.map((question, index) => (
                    <div
                      key={question.id}
                      className="rounded-[20px] border border-[color:var(--line)]/16 bg-white/84 px-4 py-4"
                    >
                      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[color:var(--ink)]/56">
                        Cau {index + 1}
                      </p>
                      <p className="mt-2 font-semibold text-[color:var(--ink)]">
                        {question.questionText}
                      </p>
                      <ul className="mt-3 space-y-2 text-sm text-[color:var(--ink)]/72">
                        <li>A. {question.optionA}</li>
                        <li>B. {question.optionB}</li>
                        <li>C. {question.optionC}</li>
                        <li>D. {question.optionD}</li>
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </>
        )}
      </AdminFormModal>

      <ConfirmDialog
        confirmLabel="Xoa mem quiz"
        description={
          quizToDelete
            ? `Quiz "${quizToDelete.title}" se duoc chuyen sang isActive=false.`
            : ''
        }
        isSubmitting={isDeleting}
        onClose={() => setQuizToDelete(null)}
        onConfirm={() => {
          void handleDelete();
        }}
        open={Boolean(quizToDelete)}
        title="Xac nhan xoa quiz"
      />
    </div>
  );
}
