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
import { useGetTopicsQuery } from '../../features/topics/topicsApi';
import {
  useCreateVocabularyMutation,
  useDeleteVocabularyMutation,
  useGetVocabulariesQuery,
  useGetVocabularyByIdQuery,
  useUpdateVocabularyMutation,
} from '../../features/vocabularies/vocabulariesApi';
import type { VocabularyDetail, VocabularySummary } from '../../types/responses';
import { getApiErrorMessage } from '../../utils/api-error';
import { formatDateTime } from '../../utils/date';

const optionalUrlSchema = z
  .string()
  .trim()
  .max(500)
  .refine(
    (value) => value.length === 0 || /^https?:\/\//.test(value),
    'URL phải bắt đầu bằng http:// hoặc https://.',
  );

const exampleSchema = z.object({
  exampleEnglish: z.string().trim().min(1, 'Câu tiếng Anh là bắt buộc.').max(1000),
  exampleVietnamese: z.string().trim().min(1, 'Nghĩa tiếng Việt là bắt buộc.').max(1000),
  audioUrl: optionalUrlSchema,
});

const vocabularySchema = z.object({
  word: z.string().trim().min(1, 'Word là bắt buộc.').max(120),
  phonetic: z.string().trim().max(120),
  partOfSpeech: z.string().trim().max(100),
  vietnameseMeaning: z.string().trim().min(1, 'Nghĩa tiếng Việt là bắt buộc.').max(500),
  englishDefinition: z.string().trim().max(1000),
  audioUrl: optionalUrlSchema,
  imageUrl: optionalUrlSchema,
  level: z.string().trim().max(20),
  difficulty: z
    .number()
    .int('Difficulty phải là số nguyên.')
    .min(1, 'Difficulty tối thiểu là 1.')
    .max(10, 'Difficulty tối đa là 10.'),
  topicId: z.string().uuid('Bạn cần chọn một topic hợp lệ.'),
  isActive: z.boolean(),
  examples: z.array(exampleSchema),
});

type VocabularyFormValues = z.infer<typeof vocabularySchema>;

const inputClassName =
  'w-full rounded-[20px] border-2 border-[color:var(--line)]/28 bg-white/90 px-4 py-3 text-sm text-[color:var(--ink)] outline-none transition focus:border-[color:var(--ink)]/42 focus:ring-4 focus:ring-[color:var(--blue)]/28';
const textareaClassName = `${inputClassName} min-h-24 resize-y`;
const selectClassName = inputClassName;
const labelClassName = 'mb-2 block text-sm font-semibold text-[color:var(--ink)]';
const errorClassName = 'mt-2 text-sm text-rose-600';

function toOptionalString(value: string): string | undefined {
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function createDefaultVocabularyValues(defaultTopicId?: string): VocabularyFormValues {
  return {
    word: '',
    phonetic: '',
    partOfSpeech: '',
    vietnameseMeaning: '',
    englishDefinition: '',
    audioUrl: '',
    imageUrl: '',
    level: '',
    difficulty: 1,
    topicId: defaultTopicId ?? '',
    isActive: true,
    examples: [],
  };
}

function mapVocabularyToFormValues(vocabulary: VocabularyDetail): VocabularyFormValues {
  return {
    word: vocabulary.word,
    phonetic: vocabulary.phonetic ?? '',
    partOfSpeech: vocabulary.partOfSpeech ?? '',
    vietnameseMeaning: vocabulary.vietnameseMeaning,
    englishDefinition: vocabulary.englishDefinition ?? '',
    audioUrl: vocabulary.audioUrl ?? '',
    imageUrl: vocabulary.imageUrl ?? '',
    level: vocabulary.level ?? '',
    difficulty: vocabulary.difficulty,
    topicId: vocabulary.topicId,
    isActive: vocabulary.isActive,
    examples: vocabulary.examples.map((example) => ({
      exampleEnglish: example.exampleEnglish,
      exampleVietnamese: example.exampleVietnamese,
      audioUrl: example.audioUrl ?? '',
    })),
  };
}

const vocabularyColumns: AdminTableColumn<VocabularySummary>[] = [
  {
    id: 'word',
    header: 'Word',
    render: (vocabulary) => (
      <div>
        <p className="font-semibold text-[color:var(--ink)]">{vocabulary.word}</p>
        <p className="text-xs text-[color:var(--ink)]/58">
          {vocabulary.partOfSpeech ?? 'Unknown POS'} · {vocabulary.phonetic ?? '--'}
        </p>
      </div>
    ),
  },
  {
    id: 'meaning',
    header: 'Meaning',
    render: (vocabulary) => (
      <div>
        <p>{vocabulary.vietnameseMeaning}</p>
        <p className="text-xs text-[color:var(--ink)]/58">
          {vocabulary.englishDefinition ?? 'Không có định nghĩa.'}
        </p>
      </div>
    ),
  },
  {
    id: 'topic',
    header: 'Topic',
    render: (vocabulary) => vocabulary.topic?.name ?? '--',
  },
  {
    id: 'level',
    header: 'Level',
    render: (vocabulary) => vocabulary.level ?? '--',
  },
  {
    id: 'difficulty',
    header: 'Difficulty',
    render: (vocabulary) => vocabulary.difficulty,
  },
  {
    id: 'status',
    header: 'Trạng thái',
    render: (vocabulary) => (
      <span
        className={`rounded-full px-3 py-1 text-xs font-semibold ${
          vocabulary.isActive
            ? 'bg-[color:var(--green)]/34 text-[color:var(--ink)]'
            : 'bg-[color:var(--pink)]/34 text-[color:var(--ink)]'
        }`}
      >
        {vocabulary.isActive ? 'Active' : 'Inactive'}
      </span>
    ),
  },
  {
    id: 'updatedAt',
    header: 'Updated',
    render: (vocabulary) => formatDateTime(vocabulary.updatedAt),
  },
];

export function AdminVocabulariesPage() {
  const [page, setPage] = useState(1);
  const [keyword, setKeyword] = useState('');
  const [topicFilter, setTopicFilter] = useState('');
  const [levelFilter, setLevelFilter] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingVocabularyId, setEditingVocabularyId] = useState<string | null>(null);
  const [vocabularyToDelete, setVocabularyToDelete] = useState<VocabularySummary | null>(null);

  const { data: topics = [] } = useGetTopicsQuery();
  const {
    data: vocabularyList,
    error: listError,
    isLoading: isListLoading,
    refetch,
  } = useGetVocabulariesQuery({
    page,
    limit: 8,
    keyword: keyword.trim() || undefined,
    topicId: topicFilter || undefined,
    level: levelFilter || undefined,
  });
  const {
    data: vocabularyDetail,
    error: detailError,
    isFetching: isDetailLoading,
  } = useGetVocabularyByIdQuery(editingVocabularyId ?? skipToken);

  const [createVocabulary, { isLoading: isCreating }] = useCreateVocabularyMutation();
  const [updateVocabulary, { isLoading: isUpdating }] = useUpdateVocabularyMutation();
  const [deleteVocabulary, { isLoading: isDeleting }] = useDeleteVocabularyMutation();

  const form = useForm<VocabularyFormValues>({
    resolver: zodResolver(vocabularySchema),
    defaultValues: createDefaultVocabularyValues(),
  });
  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'examples',
  });

  useEffect(() => {
    if (!isModalOpen) {
      return;
    }

    if (!editingVocabularyId) {
      form.reset(createDefaultVocabularyValues(topics[0]?.id));
      return;
    }

    if (vocabularyDetail) {
      form.reset(mapVocabularyToFormValues(vocabularyDetail));
    }
  }, [editingVocabularyId, form, isModalOpen, topics, vocabularyDetail]);

  if (isListLoading && !vocabularyList) {
    return (
      <PaperCard className="min-h-80">
        <LoadingState label="Đang tải danh sách từ vựng..." />
      </PaperCard>
    );
  }

  if (listError && !vocabularyList) {
    return (
      <ErrorState
        title="Không tải được vocabularies"
        description={getApiErrorMessage(
          listError,
          'Không thể lấy danh sách từ vựng từ backend.',
        )}
        actionLabel="Thử lại"
        onAction={() => {
          void refetch();
        }}
      />
    );
  }

  const isSubmitting = isCreating || isUpdating;

  const handleOpenCreate = () => {
    setEditingVocabularyId(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (vocabulary: VocabularySummary) => {
    setEditingVocabularyId(vocabulary.id);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingVocabularyId(null);
    form.reset(createDefaultVocabularyValues(topics[0]?.id));
  };

  const handleSubmit = form.handleSubmit(async (values) => {
    const payload = {
      word: values.word.trim(),
      phonetic: toOptionalString(values.phonetic),
      partOfSpeech: toOptionalString(values.partOfSpeech),
      vietnameseMeaning: values.vietnameseMeaning.trim(),
      englishDefinition: toOptionalString(values.englishDefinition),
      audioUrl: toOptionalString(values.audioUrl),
      imageUrl: toOptionalString(values.imageUrl),
      level: toOptionalString(values.level),
      difficulty: values.difficulty,
      topicId: values.topicId,
      isActive: values.isActive,
      examples: values.examples.map((example) => ({
        exampleEnglish: example.exampleEnglish.trim(),
        exampleVietnamese: example.exampleVietnamese.trim(),
        audioUrl: toOptionalString(example.audioUrl),
      })),
    };

    try {
      if (editingVocabularyId) {
        await updateVocabulary({
          id: editingVocabularyId,
          body: payload,
        }).unwrap();
        toast.success('Đã cập nhật từ vựng.');
      } else {
        await createVocabulary(payload).unwrap();
        toast.success('Đã tạo từ vựng mới.');
      }

      handleCloseModal();
    } catch (submitError) {
      toast.error(getApiErrorMessage(submitError, 'Không thể lưu từ vựng lúc này.'));
    }
  });

  const handleDelete = async () => {
    if (!vocabularyToDelete) {
      return;
    }

    try {
      await deleteVocabulary(vocabularyToDelete.id).unwrap();
      toast.success('Đã xóa mềm từ vựng.');
      setVocabularyToDelete(null);
    } catch (deleteError) {
      toast.error(getApiErrorMessage(deleteError, 'Không thể xóa từ vựng lúc này.'));
    }
  };

  return (
    <div className="space-y-6">
      <PaperCard className="space-y-4 bg-white/92">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[color:var(--ink)]/56">
          Admin Vocabularies
        </p>
        <h1 className="text-3xl font-black text-[color:var(--ink)]">
          CRUD từ vựng với examples và filter thật
        </h1>
        <p className="text-sm leading-7 text-[color:var(--ink)]/72">
          Trang này list từ <code>GET /vocabularies</code>, tải chi tiết edit qua{' '}
          <code>GET /vocabularies/:id</code> và mutate bằng{' '}
          <code>POST/PATCH/DELETE /admin/vocabularies</code>.
        </p>
      </PaperCard>

      <PaperCard className="space-y-5 bg-white/90">
        <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_220px_160px_200px]">
          <SearchInput
            label="Keyword"
            onChange={(value) => {
              setKeyword(value);
              setPage(1);
            }}
            placeholder="breakfast, climate..."
            value={keyword}
          />

          <label className="block">
            <span className={labelClassName}>Topic</span>
            <select
              className={selectClassName}
              onChange={(event) => {
                setTopicFilter(event.target.value);
                setPage(1);
              }}
              value={topicFilter}
            >
              <option value="">Tất cả topic</option>
              {topics.map((topic) => (
                <option key={topic.id} value={topic.id}>
                  {topic.name}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className={labelClassName}>Level</span>
            <select
              className={selectClassName}
              onChange={(event) => {
                setLevelFilter(event.target.value);
                setPage(1);
              }}
              value={levelFilter}
            >
              <option value="">Tất cả level</option>
              <option value="A1">A1</option>
              <option value="A2">A2</option>
              <option value="B1">B1</option>
              <option value="B2">B2</option>
              <option value="C1">C1</option>
            </select>
          </label>

          <div className="flex items-end">
            <HandDrawnButton className="w-full justify-center" onClick={handleOpenCreate}>
              <Plus className="mr-2 h-4 w-4" />
              Thêm từ vựng
            </HandDrawnButton>
          </div>
        </div>

        <AdminTable
          columns={[
            ...vocabularyColumns,
            {
              id: 'actions',
              header: 'Action',
              render: (vocabulary) => (
                <div className="flex flex-wrap gap-2">
                  <HandDrawnButton
                    onClick={() => handleOpenEdit(vocabulary)}
                    size="compact"
                    variant="secondary"
                  >
                    <PencilLine className="mr-2 h-4 w-4" />
                    Sửa
                  </HandDrawnButton>
                  <HandDrawnButton
                    onClick={() => setVocabularyToDelete(vocabulary)}
                    size="compact"
                    variant="secondary"
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Xóa
                  </HandDrawnButton>
                </div>
              ),
            },
          ]}
          emptyDescription="Không có vocabulary nào khớp với bộ lọc hiện tại."
          emptyTitle="Không tìm thấy từ vựng"
          rowKey={(vocabulary) => vocabulary.id}
          rows={vocabularyList?.items ?? []}
        />

        {vocabularyList?.pagination ? (
          <Pagination meta={vocabularyList.pagination} onPageChange={setPage} />
        ) : null}
      </PaperCard>

      <AdminFormModal
        description={
          editingVocabularyId
            ? 'Chi tiết edit được nạp từ GET /vocabularies/:id để sửa examples hiện tại.'
            : 'Tạo vocabulary mới cùng danh sách examples gửi tới POST /admin/vocabularies.'
        }
        disableSubmit={
          isSubmitting || (Boolean(editingVocabularyId) && isDetailLoading && !vocabularyDetail)
        }
        isSubmitting={isSubmitting}
        onClose={handleCloseModal}
        onSubmit={handleSubmit}
        open={isModalOpen}
        submitLabel={editingVocabularyId ? 'Lưu từ vựng' : 'Tạo từ vựng'}
        submittingLabel={editingVocabularyId ? 'Đang cập nhật...' : 'Đang tạo...'}
        title={editingVocabularyId ? 'Cập nhật từ vựng' : 'Tạo từ vựng mới'}
      >
        {editingVocabularyId && isDetailLoading && !vocabularyDetail ? (
          <LoadingState label="Đang tải chi tiết từ vựng..." />
        ) : detailError ? (
          <ErrorState
            title="Không tải được chi tiết từ vựng"
            description={getApiErrorMessage(
              detailError,
              'Không thể nạp dữ liệu edit cho từ vựng này.',
            )}
          />
        ) : (
          <>
            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <label className={labelClassName} htmlFor="vocabulary-word">
                  Word
                </label>
                <input
                  id="vocabulary-word"
                  className={inputClassName}
                  {...form.register('word')}
                />
                {form.formState.errors.word ? (
                  <p className={errorClassName}>{form.formState.errors.word.message}</p>
                ) : null}
              </div>

              <div>
                <label className={labelClassName} htmlFor="vocabulary-phonetic">
                  Phonetic
                </label>
                <input
                  id="vocabulary-phonetic"
                  className={inputClassName}
                  {...form.register('phonetic')}
                />
                {form.formState.errors.phonetic ? (
                  <p className={errorClassName}>{form.formState.errors.phonetic.message}</p>
                ) : null}
              </div>

              <div>
                <label className={labelClassName} htmlFor="vocabulary-partOfSpeech">
                  Part of speech
                </label>
                <input
                  id="vocabulary-partOfSpeech"
                  className={inputClassName}
                  {...form.register('partOfSpeech')}
                />
                {form.formState.errors.partOfSpeech ? (
                  <p className={errorClassName}>
                    {form.formState.errors.partOfSpeech.message}
                  </p>
                ) : null}
              </div>

              <div>
                <label className={labelClassName} htmlFor="vocabulary-level">
                  Level
                </label>
                <input
                  id="vocabulary-level"
                  className={inputClassName}
                  placeholder="A1, A2..."
                  {...form.register('level')}
                />
                {form.formState.errors.level ? (
                  <p className={errorClassName}>{form.formState.errors.level.message}</p>
                ) : null}
              </div>

              <div className="md:col-span-2">
                <label className={labelClassName} htmlFor="vocabulary-vietnameseMeaning">
                  Vietnamese meaning
                </label>
                <input
                  id="vocabulary-vietnameseMeaning"
                  className={inputClassName}
                  {...form.register('vietnameseMeaning')}
                />
                {form.formState.errors.vietnameseMeaning ? (
                  <p className={errorClassName}>
                    {form.formState.errors.vietnameseMeaning.message}
                  </p>
                ) : null}
              </div>

              <div className="md:col-span-2">
                <label className={labelClassName} htmlFor="vocabulary-englishDefinition">
                  English definition
                </label>
                <textarea
                  id="vocabulary-englishDefinition"
                  className={textareaClassName}
                  {...form.register('englishDefinition')}
                />
                {form.formState.errors.englishDefinition ? (
                  <p className={errorClassName}>
                    {form.formState.errors.englishDefinition.message}
                  </p>
                ) : null}
              </div>

              <div>
                <label className={labelClassName} htmlFor="vocabulary-audioUrl">
                  Audio URL
                </label>
                <input
                  id="vocabulary-audioUrl"
                  className={inputClassName}
                  {...form.register('audioUrl')}
                />
                {form.formState.errors.audioUrl ? (
                  <p className={errorClassName}>{form.formState.errors.audioUrl.message}</p>
                ) : null}
              </div>

              <div>
                <label className={labelClassName} htmlFor="vocabulary-imageUrl">
                  Image URL
                </label>
                <input
                  id="vocabulary-imageUrl"
                  className={inputClassName}
                  {...form.register('imageUrl')}
                />
                {form.formState.errors.imageUrl ? (
                  <p className={errorClassName}>{form.formState.errors.imageUrl.message}</p>
                ) : null}
              </div>

              <div>
                <label className={labelClassName} htmlFor="vocabulary-topicId">
                  Topic
                </label>
                <select
                  id="vocabulary-topicId"
                  className={selectClassName}
                  {...form.register('topicId')}
                >
                  <option value="">Chọn topic</option>
                  {topics.map((topic) => (
                    <option key={topic.id} value={topic.id}>
                      {topic.name}
                    </option>
                  ))}
                </select>
                {form.formState.errors.topicId ? (
                  <p className={errorClassName}>{form.formState.errors.topicId.message}</p>
                ) : null}
              </div>

              <div>
                <label className={labelClassName} htmlFor="vocabulary-difficulty">
                  Difficulty
                </label>
                <input
                  id="vocabulary-difficulty"
                  className={inputClassName}
                  max={10}
                  min={1}
                  step={1}
                  type="number"
                  {...form.register('difficulty', { valueAsNumber: true })}
                />
                {form.formState.errors.difficulty ? (
                  <p className={errorClassName}>{form.formState.errors.difficulty.message}</p>
                ) : null}
              </div>
            </div>

            <label className="flex items-center gap-3 rounded-[20px] border border-[color:var(--line)]/18 bg-[color:var(--paper)]/72 px-4 py-3 text-sm font-semibold text-[color:var(--ink)]">
              <input type="checkbox" {...form.register('isActive')} />
              Vocabulary đang active
            </label>

            <div className="space-y-4 rounded-[24px] border border-[color:var(--line)]/18 bg-[color:var(--paper)]/72 px-4 py-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-[color:var(--ink)]">Examples</p>
                  <p className="text-sm text-[color:var(--ink)]/72">
                    Bạn có thể thêm/xóa nhiều ví dụ ngay trong modal này.
                  </p>
                </div>
                <HandDrawnButton
                  onClick={() =>
                    append({
                      exampleEnglish: '',
                      exampleVietnamese: '',
                      audioUrl: '',
                    })
                  }
                  size="compact"
                  variant="secondary"
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Thêm example
                </HandDrawnButton>
              </div>

              {fields.length === 0 ? (
                <EmptyState
                  title="Chưa có example"
                  description="Bạn có thể lưu vocabulary mà không cần example, hoặc thêm vài câu ví dụ ngay bây giờ."
                />
              ) : (
                <div className="space-y-4">
                  {fields.map((field, index) => (
                    <div
                      key={field.id}
                      className="rounded-[20px] border border-[color:var(--line)]/16 bg-white/84 px-4 py-4"
                    >
                      <div className="mb-4 flex items-center justify-between gap-3">
                        <p className="text-sm font-semibold text-[color:var(--ink)]">
                          Example {index + 1}
                        </p>
                        <HandDrawnButton
                          onClick={() => remove(index)}
                          size="compact"
                          variant="secondary"
                        >
                          <Trash2 className="mr-2 h-4 w-4" />
                          Xóa
                        </HandDrawnButton>
                      </div>

                      <div className="space-y-4">
                        <div>
                          <label
                            className={labelClassName}
                            htmlFor={`example-english-${field.id}`}
                          >
                            Example English
                          </label>
                          <textarea
                            id={`example-english-${field.id}`}
                            className={textareaClassName}
                            {...form.register(`examples.${index}.exampleEnglish`)}
                          />
                          {form.formState.errors.examples?.[index]?.exampleEnglish ? (
                            <p className={errorClassName}>
                              {form.formState.errors.examples[index]?.exampleEnglish?.message}
                            </p>
                          ) : null}
                        </div>

                        <div>
                          <label
                            className={labelClassName}
                            htmlFor={`example-vietnamese-${field.id}`}
                          >
                            Example Vietnamese
                          </label>
                          <textarea
                            id={`example-vietnamese-${field.id}`}
                            className={textareaClassName}
                            {...form.register(`examples.${index}.exampleVietnamese`)}
                          />
                          {form.formState.errors.examples?.[index]?.exampleVietnamese ? (
                            <p className={errorClassName}>
                              {form.formState.errors.examples[index]?.exampleVietnamese?.message}
                            </p>
                          ) : null}
                        </div>

                        <div>
                          <label
                            className={labelClassName}
                            htmlFor={`example-audio-${field.id}`}
                          >
                            Example audio URL
                          </label>
                          <input
                            id={`example-audio-${field.id}`}
                            className={inputClassName}
                            {...form.register(`examples.${index}.audioUrl`)}
                          />
                          {form.formState.errors.examples?.[index]?.audioUrl ? (
                            <p className={errorClassName}>
                              {form.formState.errors.examples[index]?.audioUrl?.message}
                            </p>
                          ) : null}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </AdminFormModal>

      <ConfirmDialog
        confirmLabel="Xóa mềm từ vựng"
        description={
          vocabularyToDelete
            ? `Vocabulary "${vocabularyToDelete.word}" sẽ bị soft delete qua /admin/vocabularies/:id.`
            : ''
        }
        isSubmitting={isDeleting}
        onClose={() => setVocabularyToDelete(null)}
        onConfirm={() => {
          void handleDelete();
        }}
        open={Boolean(vocabularyToDelete)}
        title="Xác nhận xóa từ vựng"
      />
    </div>
  );
}
