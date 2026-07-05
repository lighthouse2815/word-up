import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { AppButton } from '../../components/common/AppButton';
import { EmptyState } from '../../components/common/EmptyState';
import { ErrorState } from '../../components/common/ErrorState';
import { FeedbackBanner } from '../../components/common/FeedbackBanner';
import { LoadingState } from '../../components/common/LoadingState';
import { PaperCard } from '../../components/common/PaperCard';
import { ScreenShell } from '../../components/common/ScreenShell';
import { SectionHeader } from '../../components/common/SectionHeader';
import { TextField } from '../../components/common/TextField';
import {
  useGetFavoritesQuery,
  useRemoveFavoriteMutation,
  useUpdateFavoriteNoteMutation,
} from '../../features/favorites/favoritesApi';
import { speakWord } from '../../services/speech';
import { colors, spacing } from '../../theme/tokens';
import type { FavoriteEntry } from '../../types/responses';
import { getApiErrorMessage } from '../../utils/api-error';
import { matchesFavoriteSearch } from '../../utils/favorites';

type FeedbackState = {
  tone: 'success' | 'info' | 'error';
  message: string;
};

export function FavoritesScreen() {
  const [searchQuery, setSearchQuery] = useState('');
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const [editingVocabularyId, setEditingVocabularyId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [collectionNameDraft, setCollectionNameDraft] = useState('');
  const [savingVocabularyId, setSavingVocabularyId] = useState<string | null>(null);
  const [removingVocabularyId, setRemovingVocabularyId] = useState<string | null>(null);

  const {
    data: favorites = [],
    error,
    isLoading,
    isFetching,
    refetch,
  } = useGetFavoritesQuery();
  const [removeFavorite] = useRemoveFavoriteMutation();
  const [updateFavoriteNote] = useUpdateFavoriteNoteMutation();

  const filteredFavorites = favorites.filter((favorite) =>
    matchesFavoriteSearch(favorite, searchQuery),
  );

  function beginEdit(favorite: FavoriteEntry): void {
    setEditingVocabularyId(favorite.vocabularyId);
    setNoteDraft(favorite.note ?? '');
    setCollectionNameDraft(favorite.collectionName ?? '');
  }

  function cancelEdit(): void {
    setEditingVocabularyId(null);
    setNoteDraft('');
    setCollectionNameDraft('');
  }

  async function handlePronounce(word: string): Promise<void> {
    const success = await speakWord(word);

    if (!success) {
      setFeedback({
        tone: 'error',
        message: 'Khong the phat am tu nay luc nay, nhung FavoritesScreen van hoat dong binh thuong.',
      });
    }
  }

  async function handleSaveFavorite(vocabularyId: string): Promise<void> {
    setSavingVocabularyId(vocabularyId);

    try {
      await updateFavoriteNote({
        vocabularyId,
        body: {
          note: noteDraft,
          collectionName: collectionNameDraft,
        },
      }).unwrap();

      setFeedback({
        tone: 'success',
        message: 'Da cap nhat note va collection cho favorite.',
      });
      cancelEdit();
      void refetch();
    } catch (saveError) {
      setFeedback({
        tone: 'error',
        message: getApiErrorMessage(saveError, 'Khong the cap nhat favorite luc nay.'),
      });
    } finally {
      setSavingVocabularyId(null);
    }
  }

  async function handleRemoveFavorite(vocabularyId: string): Promise<void> {
    setRemovingVocabularyId(vocabularyId);

    try {
      await removeFavorite(vocabularyId).unwrap();

      if (editingVocabularyId === vocabularyId) {
        cancelEdit();
      }

      setFeedback({
        tone: 'success',
        message: 'Da xoa tu khoi danh sach yeu thich.',
      });
      void refetch();
    } catch (removeError) {
      setFeedback({
        tone: 'error',
        message: getApiErrorMessage(removeError, 'Khong the xoa favorite luc nay.'),
      });
    } finally {
      setRemovingVocabularyId(null);
    }
  }

  return (
    <ScreenShell>
      <SectionHeader
        eyebrow="Favorites"
        title="Favorite notebook"
        description="Tim nhanh, nghe phat am, chinh ghi chu, va xoa favorite bang RTK Query."
      />

      {feedback ? <FeedbackBanner message={feedback.message} tone={feedback.tone} /> : null}

      <PaperCard tone="default" style={styles.searchCard}>
        <TextField
          autoCapitalize="none"
          autoCorrect={false}
          label="Tim favorite"
          onChangeText={setSearchQuery}
          placeholder="Tim theo word, meaning, note, collection..."
          returnKeyType="search"
          value={searchQuery}
        />
        <Text style={styles.searchMeta}>
          {searchQuery.trim()
            ? `${filteredFavorites.length}/${favorites.length} tu khop`
            : `${favorites.length} favorite words`}
          {isFetching && !isLoading ? ' · Dang dong bo...' : ''}
        </Text>
      </PaperCard>

      {isLoading ? (
        <PaperCard>
          <LoadingState label="Dang tai danh sach favorites tu GET /favorites..." />
        </PaperCard>
      ) : error ? (
        <PaperCard tone="pink" style={styles.stateCard}>
          <ErrorState
            title="Khong tai duoc favorites"
            description={getApiErrorMessage(error, 'Khong the tai favorite list luc nay.')}
          />
          <AppButton
            label="Thu lai"
            onPress={() => {
              void refetch();
            }}
            variant="secondary"
          />
        </PaperCard>
      ) : favorites.length === 0 ? (
        <PaperCard tone="blue">
          <EmptyState
            title="Chua co favorite"
            description="Ban chua luu tu yeu thich nao."
          />
        </PaperCard>
      ) : filteredFavorites.length === 0 ? (
        <PaperCard tone="yellow">
          <EmptyState
            title="Khong tim thay favorite"
            description="Thu doi tu khoa tim kiem ngan hon de hien lai danh sach da luu."
          />
        </PaperCard>
      ) : (
        <View style={styles.list}>
          {filteredFavorites.map((favorite, index) => {
            const isEditing = editingVocabularyId === favorite.vocabularyId;
            const isSaving = savingVocabularyId === favorite.vocabularyId;
            const isRemoving = removingVocabularyId === favorite.vocabularyId;

            return (
              <PaperCard
                key={favorite.id}
                style={styles.favoriteCard}
                tone={index % 2 === 0 ? 'pink' : 'default'}
              >
                <View style={styles.favoriteHeader}>
                  <View style={styles.favoriteHeaderContent}>
                    <Text style={styles.word}>{favorite.vocabulary.word}</Text>
                    <Text style={styles.meta}>
                      {favorite.vocabulary.phonetic ?? 'No phonetic'}
                    </Text>
                  </View>
                  {favorite.vocabulary.topic?.name ? (
                    <View style={styles.topicBadge}>
                      <Text style={styles.topicBadgeText}>{favorite.vocabulary.topic.name}</Text>
                    </View>
                  ) : null}
                </View>

                <Text style={styles.meaning}>{favorite.vocabulary.vietnameseMeaning}</Text>

                <View style={styles.infoBlock}>
                  <Text style={styles.infoLabel}>Note</Text>
                  <Text style={styles.infoValue}>
                    {favorite.note?.trim() ? favorite.note : 'Chua co ghi chu.'}
                  </Text>
                </View>

                <View style={styles.infoBlock}>
                  <Text style={styles.infoLabel}>Collection</Text>
                  <Text style={styles.infoValue}>
                    {favorite.collectionName?.trim()
                      ? favorite.collectionName
                      : 'Chua phan loai collection.'}
                  </Text>
                </View>

                <View style={styles.buttonRow}>
                  <AppButton
                    disabled={Boolean(savingVocabularyId || removingVocabularyId)}
                    label="Phat am"
                    onPress={() => {
                      void handlePronounce(favorite.vocabulary.word);
                    }}
                    variant="secondary"
                  />
                  <AppButton
                    disabled={Boolean(savingVocabularyId || removingVocabularyId)}
                    label={isEditing ? 'An form' : 'Sua ghi chu'}
                    onPress={() => {
                      if (isEditing) {
                        cancelEdit();
                        return;
                      }

                      beginEdit(favorite);
                    }}
                    variant="outline"
                  />
                  <AppButton
                    disabled={Boolean(savingVocabularyId || removingVocabularyId)}
                    label={isRemoving ? 'Dang xoa...' : 'Xoa'}
                    onPress={() => {
                      void handleRemoveFavorite(favorite.vocabularyId);
                    }}
                    variant="ghost"
                  />
                </View>

                {isEditing ? (
                  <View style={styles.editor}>
                    <TextField
                      label="Note"
                      multiline
                      numberOfLines={3}
                      onChangeText={setNoteDraft}
                      placeholder="Them ghi chu nho nhanh cho tu nay..."
                      style={styles.noteInput}
                      textAlignVertical="top"
                      value={noteDraft}
                    />
                    <TextField
                      label="Collection"
                      onChangeText={setCollectionNameDraft}
                      placeholder="Vi du: Travel, Daily review..."
                      value={collectionNameDraft}
                    />
                    <View style={styles.editorButtons}>
                      <AppButton
                        disabled={isSaving || isRemoving}
                        label={isSaving ? 'Dang luu...' : 'Luu'}
                        onPress={() => {
                          void handleSaveFavorite(favorite.vocabularyId);
                        }}
                      />
                      <AppButton
                        disabled={isSaving || isRemoving}
                        label="Huy"
                        onPress={cancelEdit}
                        variant="ghost"
                      />
                    </View>
                  </View>
                ) : null}
              </PaperCard>
            );
          })}
        </View>
      )}
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  searchCard: {
    gap: spacing.sm,
  },
  searchMeta: {
    color: colors.inkSoft,
    fontSize: 13,
    fontWeight: '700',
  },
  stateCard: {
    gap: spacing.md,
  },
  list: {
    gap: spacing.md,
  },
  favoriteCard: {
    gap: spacing.md,
  },
  favoriteHeader: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: spacing.sm,
    justifyContent: 'space-between',
  },
  favoriteHeaderContent: {
    flex: 1,
    gap: spacing.xs,
  },
  word: {
    color: colors.ink,
    fontSize: 22,
    fontWeight: '900',
  },
  meta: {
    color: colors.inkSoft,
    fontSize: 14,
    fontWeight: '700',
  },
  topicBadge: {
    backgroundColor: 'rgba(255,255,255,0.78)',
    borderRadius: 999,
    paddingHorizontal: spacing.sm,
    paddingVertical: 8,
  },
  topicBadgeText: {
    color: colors.ink,
    fontSize: 12,
    fontWeight: '700',
  },
  meaning: {
    color: colors.ink,
    fontSize: 18,
    fontWeight: '800',
    lineHeight: 26,
  },
  infoBlock: {
    gap: spacing.xs,
  },
  infoLabel: {
    color: colors.inkSoft,
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  infoValue: {
    color: colors.ink,
    fontSize: 14,
    lineHeight: 22,
  },
  buttonRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  editor: {
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  noteInput: {
    minHeight: 110,
    paddingTop: spacing.sm,
  },
  editorButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
});
