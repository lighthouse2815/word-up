import { useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';

import { EmptyState } from '../../components/common/EmptyState';
import { ErrorState } from '../../components/common/ErrorState';
import { HandDrawnButton } from '../../components/common/HandDrawnButton';
import { LoadingState } from '../../components/common/LoadingState';
import { PaperCard } from '../../components/common/PaperCard';
import { SimpleModal } from '../../components/common/SimpleModal';
import { StudentPageIntro } from '../../components/common/StudentPageIntro';
import { StickyNote } from '../../components/common/StickyNote';
import { VocabularyCard } from '../../components/common/VocabularyCard';
import {
  useGetFavoritesQuery,
  useRemoveFavoriteMutation,
  useUpdateFavoriteNoteMutation,
} from '../../features/favorites/favoritesApi';
import type { FavoriteEntry } from '../../types/responses';
import { getApiErrorMessage } from '../../utils/api-error';

const inputClassName =
  'w-full rounded-[20px] border-2 border-[color:var(--line)]/28 bg-white/90 px-4 py-3 text-sm text-[color:var(--ink)] outline-none transition focus:border-[color:var(--ink)]/42 focus:ring-4 focus:ring-[color:var(--blue)]/28';

const labelClassName = 'mb-2 block text-sm font-semibold text-[color:var(--ink)]';

export function FavoritesPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [editingFavorite, setEditingFavorite] = useState<FavoriteEntry | null>(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [collectionDraft, setCollectionDraft] = useState('');

  const {
    data: favorites = [],
    error,
    isLoading,
    refetch,
  } = useGetFavoritesQuery();
  const [removeFavorite, { isLoading: isRemoving }] = useRemoveFavoriteMutation();
  const [updateFavoriteNote, { isLoading: isSavingNote }] = useUpdateFavoriteNoteMutation();

  const normalizedSearch = searchTerm.trim().toLowerCase();
  const filteredFavorites = favorites.filter((favorite) => {
    if (!normalizedSearch) {
      return true;
    }

    return (
      favorite.vocabulary.word.toLowerCase().includes(normalizedSearch) ||
      favorite.vocabulary.vietnameseMeaning.toLowerCase().includes(normalizedSearch)
    );
  });

  function openEditModal(favorite: FavoriteEntry): void {
    setEditingFavorite(favorite);
    setNoteDraft(favorite.note ?? '');
    setCollectionDraft(favorite.collectionName ?? '');
  }

  function closeEditModal(): void {
    setEditingFavorite(null);
    setNoteDraft('');
    setCollectionDraft('');
  }

  async function handleRemove(vocabularyId: string): Promise<void> {
    try {
      await removeFavorite(vocabularyId).unwrap();
      toast.success('Đã xóa từ khỏi danh sách yêu thích.');
    } catch (removeError) {
      toast.error(
        getApiErrorMessage(removeError, 'Không thể xóa favorite lúc này.'),
      );
    }
  }

  async function handleSaveNote(): Promise<void> {
    if (!editingFavorite) {
      return;
    }

    try {
      await updateFavoriteNote({
        vocabularyId: editingFavorite.vocabularyId,
        body: {
          note: noteDraft,
          collectionName: collectionDraft || undefined,
        },
      }).unwrap();
      toast.success('Đã cập nhật ghi chú yêu thích.');
      closeEditModal();
    } catch (saveError) {
      toast.error(
        getApiErrorMessage(saveError, 'Không thể cập nhật ghi chú lúc này.'),
      );
    }
  }

  return (
    <div className="space-y-6">
      <StudentPageIntro
        eyebrow="Student Favorites"
        title="Góc từ vựng bạn muốn giữ lại lâu hơn"
        description="Trang này lấy danh sách từ yêu thích trực tiếp từ GET /favorites. Bạn có thể tìm nhanh, cập nhật note hoặc xóa từng mục mà không cần rời khỏi danh sách."
        meta={
          <StickyNote className="rotate-0" tone="pink">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[color:var(--ink)]/58">
              Favorite words
            </p>
            <p className="mt-2 text-3xl font-black">{favorites.length}</p>
          </StickyNote>
        }
      />

      <PaperCard className="space-y-4 bg-white/90">
        <label className={labelClassName} htmlFor="favorite-search">
          Tìm theo từ hoặc nghĩa
        </label>
        <input
          id="favorite-search"
          className={inputClassName}
          onChange={(event) => {
            setSearchTerm(event.target.value);
          }}
          placeholder="Ví dụ: curious, tò mò..."
          value={searchTerm}
        />
      </PaperCard>

      {isLoading ? (
        <PaperCard className="min-h-72">
          <LoadingState label="Đang tải danh sách yêu thích..." />
        </PaperCard>
      ) : error ? (
        <ErrorState
          title="Không tải được favorites"
          description={getApiErrorMessage(
            error,
            'Không thể lấy danh sách yêu thích từ máy chủ.',
          )}
          actionLabel="Thử lại"
          onAction={() => {
            void refetch();
          }}
        />
      ) : favorites.length === 0 ? (
        <EmptyState
          title="Bạn chưa lưu từ yêu thích nào"
          description="Hãy lưu từ từ trang chi tiết hoặc dashboard để bộ sưu tập này bắt đầu đầy lên."
        />
      ) : filteredFavorites.length === 0 ? (
        <EmptyState
          title="Không có kết quả phù hợp"
          description="Thử đổi từ khóa tìm kiếm để thấy lại danh sách yêu thích của bạn."
        />
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          {filteredFavorites.map((favorite) => (
            <VocabularyCard
              key={favorite.id}
              collectionName={favorite.collectionName}
              note={favorite.note}
              vocabulary={favorite.vocabulary}
              footer={
                <>
                  <Link to={`/student/vocabularies/${favorite.vocabularyId}`}>
                    <HandDrawnButton variant="secondary">Xem chi tiết</HandDrawnButton>
                  </Link>
                  <HandDrawnButton
                    onClick={() => {
                      openEditModal(favorite);
                    }}
                    variant="accent"
                  >
                    Sửa note
                  </HandDrawnButton>
                  <HandDrawnButton
                    disabled={isRemoving}
                    onClick={() => {
                      void handleRemove(favorite.vocabularyId);
                    }}
                    variant="secondary"
                  >
                    Xóa
                  </HandDrawnButton>
                </>
              }
            />
          ))}
        </div>
      )}

      <SimpleModal
        description="Bạn có thể lưu thêm ghi chú ngắn hoặc phân loại favorite vào một collection nhỏ."
        footer={
          <>
            <HandDrawnButton onClick={closeEditModal} variant="secondary">
              Hủy
            </HandDrawnButton>
            <HandDrawnButton
              disabled={isSavingNote}
              onClick={() => {
                void handleSaveNote();
              }}
            >
              {isSavingNote ? 'Đang lưu...' : 'Lưu ghi chú'}
            </HandDrawnButton>
          </>
        }
        onClose={closeEditModal}
        open={Boolean(editingFavorite)}
        title="Cập nhật ghi chú favorite"
      >
        <div>
          <label className={labelClassName} htmlFor="favorite-note">
            Ghi chú
          </label>
          <textarea
            id="favorite-note"
            className={`${inputClassName} min-h-36 resize-y`}
            onChange={(event) => {
              setNoteDraft(event.target.value);
            }}
            placeholder="Viết một ghi chú ngắn cho từ này..."
            value={noteDraft}
          />
        </div>

        <div>
          <label className={labelClassName} htmlFor="favorite-collection">
            Collection name
          </label>
          <input
            id="favorite-collection"
            className={inputClassName}
            onChange={(event) => {
              setCollectionDraft(event.target.value);
            }}
            placeholder="Ví dụ: Travel set"
            value={collectionDraft}
          />
        </div>
      </SimpleModal>
    </div>
  );
}
