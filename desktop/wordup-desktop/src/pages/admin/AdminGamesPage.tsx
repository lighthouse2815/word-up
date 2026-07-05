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
  useCreateMatchingGameMutation,
  useDeleteMatchingGameMutation,
  useGetMatchingGameByIdQuery,
  useGetMatchingGamesQuery,
  useUpdateMatchingGameMutation,
} from '../../features/games/gamesApi';
import { useGetTopicsQuery } from '../../features/topics/topicsApi';
import type {
  MatchingGameDetail,
  MatchingGameSummary,
} from '../../types/responses';
import { getApiErrorMessage } from '../../utils/api-error';

const itemSchema = z.object({
  word: z.string().trim().min(1, 'Word la bat buoc.').max(200),
  meaning: z.string().trim().min(1, 'Meaning la bat buoc.').max(500),
});

const matchingGameSchema = z.object({
  title: z.string().trim().min(1, 'Title la bat buoc.').max(200),
  topicId: z.string(),
  level: z.string().trim().max(20),
  isActive: z.boolean(),
  items: z.array(itemSchema).min(2, 'Can it nhat 2 item de tao matching game.'),
});

type MatchingGameFormValues = z.infer<typeof matchingGameSchema>;

const inputClassName =
  'w-full rounded-[20px] border-2 border-[color:var(--line)]/28 bg-white/90 px-4 py-3 text-sm text-[color:var(--ink)] outline-none transition focus:border-[color:var(--ink)]/42 focus:ring-4 focus:ring-[color:var(--blue)]/28';
const labelClassName = 'mb-2 block text-sm font-semibold text-[color:var(--ink)]';
const errorClassName = 'mt-2 text-sm text-rose-600';

function createDefaultGameValues(defaultTopicId?: string): MatchingGameFormValues {
  return {
    title: '',
    topicId: defaultTopicId ?? '',
    level: '',
    isActive: true,
    items: [
      { word: '', meaning: '' },
      { word: '', meaning: '' },
    ],
  };
}

function mapGameToFormValues(game: MatchingGameDetail): MatchingGameFormValues {
  return {
    title: game.title,
    topicId: game.topicId ?? '',
    level: game.level ?? '',
    isActive: game.isActive,
    items: game.items.map((item) => ({
      word: item.word,
      meaning: item.meaning,
    })),
  };
}

function toOptionalString(value: string): string | null {
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export function AdminGamesPage() {
  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [previewGameId, setPreviewGameId] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingGameId, setEditingGameId] = useState<string | null>(null);
  const [gameToDelete, setGameToDelete] = useState<MatchingGameSummary | null>(null);

  const { data: topics = [] } = useGetTopicsQuery();
  const {
    data: gameList,
    error: listError,
    isLoading: isListLoading,
    refetch,
  } = useGetMatchingGamesQuery({
    page,
    limit: 8,
  });
  const {
    data: previewGame,
    error: previewError,
    isFetching: isPreviewLoading,
  } = useGetMatchingGameByIdQuery(previewGameId ?? skipToken);
  const {
    data: editingGame,
    error: editDetailError,
    isFetching: isEditingGameLoading,
  } = useGetMatchingGameByIdQuery(editingGameId ?? skipToken);

  const [createMatchingGame, { isLoading: isCreating }] =
    useCreateMatchingGameMutation();
  const [updateMatchingGame, { isLoading: isUpdating }] =
    useUpdateMatchingGameMutation();
  const [deleteMatchingGame, { isLoading: isDeleting }] =
    useDeleteMatchingGameMutation();

  const form = useForm<MatchingGameFormValues>({
    resolver: zodResolver(matchingGameSchema),
    defaultValues: createDefaultGameValues(),
  });
  const { fields, append, remove, replace } = useFieldArray({
    control: form.control,
    name: 'items',
  });

  useEffect(() => {
    if (!previewGameId && gameList?.items.length) {
      setPreviewGameId(gameList.items[0].id);
    }
  }, [gameList, previewGameId]);

  useEffect(() => {
    if (!isModalOpen) {
      return;
    }

    if (!editingGameId) {
      form.reset(createDefaultGameValues(topics[0]?.id));
      return;
    }

    if (editingGame) {
      form.reset(mapGameToFormValues(editingGame));
      replace(mapGameToFormValues(editingGame).items);
    }
  }, [editingGame, editingGameId, form, isModalOpen, replace, topics]);

  if (isListLoading && !gameList) {
    return (
      <PaperCard className="min-h-80">
        <LoadingState label="Dang tai matching games..." />
      </PaperCard>
    );
  }

  if (listError && !gameList) {
    return (
      <ErrorState
        title="Khong tai duoc admin games"
        description={getApiErrorMessage(
          listError,
          'Khong the lay danh sach matching games tu backend.',
        )}
        actionLabel="Thu lai"
        onAction={() => {
          void refetch();
        }}
      />
    );
  }

  const filteredGames = (gameList?.items ?? []).filter((game) => {
    const normalizedSearch = searchTerm.trim().toLowerCase();
    if (!normalizedSearch) {
      return true;
    }

    return (
      game.title.toLowerCase().includes(normalizedSearch) ||
      (game.topic?.name ?? '').toLowerCase().includes(normalizedSearch)
    );
  });

  const gameColumns: AdminTableColumn<MatchingGameSummary>[] = [
    {
      id: 'title',
      header: 'Game',
      render: (game) => (
        <div className="space-y-1">
          <p className="font-semibold text-[color:var(--ink)]">{game.title}</p>
          <p className="text-xs text-[color:var(--ink)]/58">
            {game.topic?.name ?? 'General'}
          </p>
        </div>
      ),
    },
    {
      id: 'level',
      header: 'Level',
      render: (game) => game.level ?? '--',
    },
    {
      id: 'items',
      header: 'Items',
      render: (game) => game.itemCount,
    },
    {
      id: 'status',
      header: 'Status',
      render: (game) => (
        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold ${
            game.isActive
              ? 'bg-[color:var(--green)]/34 text-[color:var(--ink)]'
              : 'bg-[color:var(--pink)]/34 text-[color:var(--ink)]'
          }`}
        >
          {game.isActive ? 'Active' : 'Inactive'}
        </span>
      ),
    },
    {
      id: 'actions',
      header: 'Action',
      render: (game) => (
        <div className="flex flex-wrap gap-2">
          <HandDrawnButton
            onClick={() => setPreviewGameId(game.id)}
            size="compact"
            variant="secondary"
          >
            Preview
          </HandDrawnButton>
          <HandDrawnButton
            onClick={() => {
              setEditingGameId(game.id);
              setIsModalOpen(true);
            }}
            size="compact"
            variant="secondary"
          >
            <PencilLine className="mr-2 h-4 w-4" />
            Sua
          </HandDrawnButton>
          <HandDrawnButton
            onClick={() => setGameToDelete(game)}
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
    setEditingGameId(null);
    setIsModalOpen(false);
    form.reset(createDefaultGameValues(topics[0]?.id));
  };

  const handleSubmit = form.handleSubmit(async (values) => {
    const payload = {
      title: values.title.trim(),
      topicId: values.topicId.trim() || null,
      level: toOptionalString(values.level),
      isActive: values.isActive,
      items: values.items.map((item) => ({
        word: item.word.trim(),
        meaning: item.meaning.trim(),
      })),
    };

    try {
      if (editingGameId) {
        await updateMatchingGame({
          id: editingGameId,
          body: payload,
        }).unwrap();
        toast.success('Da cap nhat matching game.');
      } else {
        await createMatchingGame(payload).unwrap();
        toast.success('Da tao matching game moi.');
      }

      handleCloseModal();
    } catch (submitError) {
      toast.error(
        getApiErrorMessage(submitError, 'Khong the luu matching game luc nay.'),
      );
    }
  });

  const handleDelete = async () => {
    if (!gameToDelete) {
      return;
    }

    try {
      await deleteMatchingGame(gameToDelete.id).unwrap();
      toast.success('Da xoa mem matching game.');
      if (previewGameId === gameToDelete.id) {
        setPreviewGameId(null);
      }
      setGameToDelete(null);
    } catch (deleteError) {
      toast.error(
        getApiErrorMessage(deleteError, 'Khong the xoa matching game luc nay.'),
      );
    }
  };

  return (
    <div className="space-y-6">
      <PaperCard className="space-y-4 bg-white/92">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[color:var(--ink)]/56">
          Admin Games
        </p>
        <h1 className="text-3xl font-black text-[color:var(--ink)]">
          CRUD matching game bang API that
        </h1>
        <p className="text-sm leading-7 text-[color:var(--ink)]/72">
          Trang nay list tu GET /games/matching, nap detail tu GET
          /games/matching/:id va mutate qua POST/PATCH/DELETE
          /admin/games/matching.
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
              placeholder="basic, travel, food..."
              value={searchTerm}
            />

            <HandDrawnButton
              onClick={() => {
                setEditingGameId(null);
                setIsModalOpen(true);
              }}
            >
              <Plus className="mr-2 h-4 w-4" />
              Them game
            </HandDrawnButton>
          </div>

          <AdminTable
            columns={gameColumns}
            emptyDescription="Khong co matching game nao khop voi bo loc hien tai."
            emptyTitle="Khong tim thay matching game"
            rowKey={(game) => game.id}
            rows={filteredGames}
          />

          {gameList?.pagination && gameList.pagination.totalItems > 0 ? (
            <Pagination meta={gameList.pagination} onPageChange={setPage} />
          ) : null}
        </PaperCard>

        <PaperCard className="space-y-5 bg-[color:var(--paper)]/84">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--ink)]/56">
              Preview
            </p>
            <h2 className="mt-2 text-2xl font-black text-[color:var(--ink)]">
              Word - meaning pairs
            </h2>
          </div>

          {isPreviewLoading && !previewGame ? (
            <LoadingState label="Dang tai chi tiet game..." />
          ) : previewError ? (
            <ErrorState
              title="Khong tai duoc chi tiet game"
              description={getApiErrorMessage(
                previewError,
                'Khong the lay du lieu preview cho matching game nay.',
              )}
            />
          ) : previewGame ? (
            <div className="space-y-4">
              <div className="rounded-[22px] bg-white/82 px-4 py-4">
                <p className="text-lg font-bold text-[color:var(--ink)]">
                  {previewGame.title}
                </p>
                <p className="mt-2 text-sm text-[color:var(--ink)]/72">
                  {previewGame.topic?.name ?? 'General'} · level{' '}
                  {previewGame.level ?? '--'} · {previewGame.items.length} items
                </p>
              </div>

              <div className="grid gap-3">
                {previewGame.items.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-[20px] border border-[color:var(--line)]/16 bg-white/82 px-4 py-4"
                  >
                    <p className="font-semibold text-[color:var(--ink)]">{item.word}</p>
                    <p className="mt-1 text-sm text-[color:var(--ink)]/72">
                      {item.meaning}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <EmptyState
              title="Chua chon game"
              description="Chon mot game trong bang de xem nhanh danh sach item."
            />
          )}
        </PaperCard>
      </div>

      <AdminFormModal
        bodyClassName="max-h-[65vh]"
        description={
          editingGameId
            ? 'Cap nhat matching game va thay item qua PATCH /admin/games/matching/:id.'
            : 'Tao matching game moi va item qua POST /admin/games/matching.'
        }
        disableSubmit={
          isSubmitting || (Boolean(editingGameId) && isEditingGameLoading && !editingGame)
        }
        isSubmitting={isSubmitting}
        onClose={handleCloseModal}
        onSubmit={handleSubmit}
        open={isModalOpen}
        panelClassName="max-w-5xl"
        submitLabel={editingGameId ? 'Luu game' : 'Tao game'}
        submittingLabel={editingGameId ? 'Dang cap nhat...' : 'Dang tao...'}
        title={editingGameId ? 'Cap nhat matching game' : 'Tao matching game moi'}
      >
        {editingGameId && isEditingGameLoading && !editingGame ? (
          <LoadingState label="Dang tai chi tiet game..." />
        ) : editDetailError ? (
          <ErrorState
            title="Khong tai duoc chi tiet game"
            description={getApiErrorMessage(
              editDetailError,
              'Khong the nap du lieu de sua matching game nay.',
            )}
          />
        ) : (
          <>
            <div className="grid gap-5 md:grid-cols-2">
              <div className="md:col-span-2">
                <label className={labelClassName} htmlFor="matching-game-title">
                  Title
                </label>
                <input
                  id="matching-game-title"
                  className={inputClassName}
                  {...form.register('title')}
                />
                {form.formState.errors.title ? (
                  <p className={errorClassName}>
                    {form.formState.errors.title.message}
                  </p>
                ) : null}
              </div>

              <div>
                <label className={labelClassName} htmlFor="matching-game-topicId">
                  Topic
                </label>
                <select
                  id="matching-game-topicId"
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
                <label className={labelClassName} htmlFor="matching-game-level">
                  Level
                </label>
                <input
                  id="matching-game-level"
                  className={inputClassName}
                  placeholder="A1, A2..."
                  {...form.register('level')}
                />
                {form.formState.errors.level ? (
                  <p className={errorClassName}>
                    {form.formState.errors.level.message}
                  </p>
                ) : null}
              </div>
            </div>

            <label className="flex items-center gap-3 rounded-[20px] border border-[color:var(--line)]/18 bg-[color:var(--paper)]/72 px-4 py-3 text-sm font-semibold text-[color:var(--ink)]">
              <input type="checkbox" {...form.register('isActive')} />
              Matching game dang active
            </label>

            <div className="space-y-4 rounded-[24px] border border-[color:var(--line)]/18 bg-[color:var(--paper)]/72 px-4 py-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-[color:var(--ink)]">Items</p>
                  <p className="text-sm text-[color:var(--ink)]/72">
                    Can it nhat 2 cap word - meaning.
                  </p>
                </div>
                <HandDrawnButton
                  onClick={() => append({ word: '', meaning: '' })}
                  size="compact"
                  variant="secondary"
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Them item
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
                        Item {index + 1}
                      </p>
                      <HandDrawnButton
                        disabled={fields.length <= 2}
                        onClick={() => remove(index)}
                        size="compact"
                        variant="secondary"
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Xoa
                      </HandDrawnButton>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                      <div>
                        <label className={labelClassName} htmlFor={`game-word-${field.id}`}>
                          Word
                        </label>
                        <input
                          id={`game-word-${field.id}`}
                          className={inputClassName}
                          {...form.register(`items.${index}.word`)}
                        />
                        {form.formState.errors.items?.[index]?.word ? (
                          <p className={errorClassName}>
                            {form.formState.errors.items[index]?.word?.message}
                          </p>
                        ) : null}
                      </div>

                      <div>
                        <label
                          className={labelClassName}
                          htmlFor={`game-meaning-${field.id}`}
                        >
                          Meaning
                        </label>
                        <input
                          id={`game-meaning-${field.id}`}
                          className={inputClassName}
                          {...form.register(`items.${index}.meaning`)}
                        />
                        {form.formState.errors.items?.[index]?.meaning ? (
                          <p className={errorClassName}>
                            {form.formState.errors.items[index]?.meaning?.message}
                          </p>
                        ) : null}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </AdminFormModal>

      <ConfirmDialog
        confirmLabel="Xoa mem game"
        description={
          gameToDelete
            ? `Matching game "${gameToDelete.title}" se duoc chuyen sang isActive=false.`
            : ''
        }
        isSubmitting={isDeleting}
        onClose={() => setGameToDelete(null)}
        onConfirm={() => {
          void handleDelete();
        }}
        open={Boolean(gameToDelete)}
        title="Xac nhan xoa matching game"
      />
    </div>
  );
}
