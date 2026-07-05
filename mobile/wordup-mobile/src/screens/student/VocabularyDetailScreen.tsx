import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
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
import {
  useAddFavoriteMutation,
  useGetFavoritesQuery,
} from '../../features/favorites/favoritesApi';
import { useGetVocabularyByIdQuery } from '../../features/vocabularies/vocabulariesApi';
import type { StudentStackParamList } from '../../navigation/types';
import { speakWord } from '../../services/speech';
import { colors, spacing } from '../../theme/tokens';
import { getApiErrorMessage } from '../../utils/api-error';
import { isAlreadyFavoriteMessage, isVocabularyFavorited } from '../../utils/favorites';

type Props = NativeStackScreenProps<StudentStackParamList, 'VocabularyDetail'>;

type FeedbackState = {
  tone: 'success' | 'info' | 'error';
  message: string;
};

export function VocabularyDetailScreen({ navigation, route }: Props) {
  const { vocabularyId } = route.params;
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const [savedLocally, setSavedLocally] = useState(false);
  const {
    data,
    error,
    isLoading,
    refetch: refetchVocabulary,
  } = useGetVocabularyByIdQuery(vocabularyId);
  const {
    data: favorites = [],
    error: favoritesError,
    refetch: refetchFavorites,
  } = useGetFavoritesQuery();
  const [addFavorite, { isLoading: isSavingFavorite }] = useAddFavoriteMutation();

  const isSaved = savedLocally || isVocabularyFavorited(favorites, vocabularyId);

  async function handlePronounce(): Promise<void> {
    if (!data) {
      return;
    }

    const success = await speakWord(data.word);

    if (!success) {
      setFeedback({
        tone: 'error',
        message: 'Khong the phat am tu nay luc nay, nhung man hinh van hoat dong binh thuong.',
      });
    }
  }

  async function handleAddFavorite(): Promise<void> {
    if (!data) {
      return;
    }

    if (isSaved) {
      setFeedback({
        tone: 'info',
        message: 'Tu nay da co trong danh sach yeu thich.',
      });
      return;
    }

    try {
      await addFavorite(vocabularyId).unwrap();
      setSavedLocally(true);
      setFeedback({
        tone: 'success',
        message: 'Da luu tu vao danh sach yeu thich.',
      });
      void refetchFavorites();
    } catch (favoriteError) {
      const message = getApiErrorMessage(
        favoriteError,
        'Khong the luu favorite luc nay.',
      );

      if (isAlreadyFavoriteMessage(message)) {
        setSavedLocally(true);
        setFeedback({
          tone: 'success',
          message: 'Tu nay da co trong danh sach yeu thich.',
        });
        void refetchFavorites();
        return;
      }

      setFeedback({
        tone: 'error',
        message,
      });
    }
  }

  return (
    <ScreenShell>
      <AppButton
        label="Quay lai"
        onPress={() => {
          if (navigation.canGoBack()) {
            navigation.goBack();
            return;
          }

          navigation.navigate('StudentTabs', {
            screen: 'TopicsTab',
          });
        }}
        style={styles.backButton}
        variant="ghost"
      />

      <SectionHeader
        eyebrow="Vocabulary detail"
        title={data?.word ?? 'Vocabulary detail'}
        description="Chi tiet tu vung, nut loa an toan, va favorite state duoc doc tu true API."
      />

      {feedback ? <FeedbackBanner message={feedback.message} tone={feedback.tone} /> : null}
      {favoritesError ? (
        <FeedbackBanner
          message="Khong the dong bo danh sach favorites luc nay. Ban van co the thu luu truc tiep."
          tone="info"
        />
      ) : null}

      {isLoading ? (
        <PaperCard>
          <LoadingState label="Dang tai chi tiet vocabulary tu GET /vocabularies/:id..." />
        </PaperCard>
      ) : error ? (
        <PaperCard tone="pink" style={styles.stateCard}>
          <ErrorState
            title="Khong tai duoc vocabulary"
            description={getApiErrorMessage(error, 'Khong the tai chi tiet vocabulary.')}
          />
          <AppButton
            label="Thu lai"
            onPress={() => {
              void refetchVocabulary();
            }}
            variant="secondary"
          />
        </PaperCard>
      ) : data ? (
        <>
          <PaperCard tone="yellow" style={styles.heroCard}>
            <View style={styles.wordHeader}>
              <View style={styles.wordHeaderContent}>
                <Text style={styles.word}>{data.word}</Text>
                <Text style={styles.meta}>
                  {data.phonetic ?? 'No phonetic'} | {data.partOfSpeech ?? 'Vocabulary'} |{' '}
                  {data.level ?? 'All levels'}
                </Text>
              </View>
              <View style={styles.levelSticker}>
                <Text style={styles.levelStickerText}>{data.level ?? 'ALL'}</Text>
              </View>
            </View>
            <Text style={styles.meaning}>{data.vietnameseMeaning}</Text>
            <Text style={styles.definition}>
              {data.englishDefinition || 'No English definition yet.'}
            </Text>
            <View style={styles.topicRow}>
              <MaterialCommunityIcons color={colors.ink} name="tag-outline" size={18} />
              <Text style={styles.topicText}>{data.topic?.name ?? 'No topic yet'}</Text>
            </View>
            <View style={styles.buttonRow}>
              <AppButton
                label="Phat am"
                onPress={() => {
                  void handlePronounce();
                }}
                variant="secondary"
              />
              <AppButton
                disabled={isSavingFavorite}
                label={isSavingFavorite ? 'Dang luu...' : isSaved ? 'Da luu' : 'Luu favorite'}
                onPress={() => {
                  void handleAddFavorite();
                }}
                variant={isSaved ? 'outline' : 'primary'}
              />
            </View>
          </PaperCard>

          <PaperCard tone="blue" style={styles.infoCard}>
            <View style={styles.infoRow}>
              <View style={styles.infoItem}>
                <Text style={styles.infoLabel}>Phonetic</Text>
                <Text style={styles.infoValue}>{data.phonetic ?? 'No phonetic yet'}</Text>
              </View>
              <View style={styles.infoItem}>
                <Text style={styles.infoLabel}>Part of speech</Text>
                <Text style={styles.infoValue}>{data.partOfSpeech ?? 'Vocabulary'}</Text>
              </View>
            </View>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Topic name</Text>
              <Text style={styles.infoValue}>{data.topic?.name ?? 'No topic yet'}</Text>
            </View>
          </PaperCard>

          <PaperCard>
            <SectionHeader
              eyebrow="Examples"
              title="Vi du Anh - Viet"
              description="Danh sach example lay truc tiep tu truong examples cua vocabulary detail."
            />
            <View style={styles.examples}>
              {data.examples.length > 0 ? (
                data.examples.map((example) => (
                  <PaperCard key={example.id} style={styles.exampleRow} tone="default">
                    <Text style={styles.exampleEnglish}>{example.exampleEnglish}</Text>
                    <Text style={styles.exampleVietnamese}>{example.exampleVietnamese}</Text>
                  </PaperCard>
                ))
              ) : (
                <EmptyState
                  title="Chua co vi du"
                  description="Vocabulary nay chua co example de hien thi."
                />
              )}
            </View>
          </PaperCard>
        </>
      ) : null}
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  backButton: {
    alignSelf: 'flex-start',
    paddingHorizontal: 0,
  },
  stateCard: {
    gap: spacing.md,
  },
  heroCard: {
    gap: spacing.md,
  },
  wordHeader: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: spacing.sm,
    justifyContent: 'space-between',
  },
  wordHeaderContent: {
    flex: 1,
    gap: spacing.xs,
  },
  word: {
    color: colors.ink,
    fontSize: 36,
    fontWeight: '900',
  },
  levelSticker: {
    backgroundColor: 'rgba(255,255,255,0.78)',
    borderRadius: 18,
    paddingHorizontal: spacing.sm,
    paddingVertical: 8,
  },
  levelStickerText: {
    color: colors.ink,
    fontSize: 12,
    fontWeight: '900',
  },
  meta: {
    color: colors.inkSoft,
    fontSize: 14,
    fontWeight: '700',
  },
  meaning: {
    color: colors.ink,
    fontSize: 22,
    fontWeight: '800',
    lineHeight: 30,
  },
  definition: {
    color: colors.inkSoft,
    fontSize: 15,
    lineHeight: 24,
  },
  topicRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.xs,
  },
  topicText: {
    color: colors.ink,
    fontSize: 14,
    fontWeight: '700',
  },
  buttonRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  infoCard: {
    gap: spacing.md,
  },
  infoRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  infoItem: {
    flex: 1,
    minWidth: 140,
  },
  infoLabel: {
    color: colors.inkSoft,
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.8,
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  infoValue: {
    color: colors.ink,
    fontSize: 15,
    fontWeight: '700',
    lineHeight: 22,
  },
  examples: {
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  exampleRow: {
    gap: spacing.xs,
  },
  exampleEnglish: {
    color: colors.ink,
    fontSize: 15,
    fontWeight: '700',
  },
  exampleVietnamese: {
    color: colors.inkSoft,
    fontSize: 14,
    lineHeight: 22,
    marginTop: 4,
  },
});
