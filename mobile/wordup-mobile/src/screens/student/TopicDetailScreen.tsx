import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AppButton } from '../../components/common/AppButton';
import { EmptyState } from '../../components/common/EmptyState';
import { ErrorState } from '../../components/common/ErrorState';
import { FeedbackBanner } from '../../components/common/FeedbackBanner';
import { LoadingState } from '../../components/common/LoadingState';
import { PaperCard } from '../../components/common/PaperCard';
import { ScreenShell } from '../../components/common/ScreenShell';
import { SectionHeader } from '../../components/common/SectionHeader';
import { useGetTopicByIdQuery, useGetTopicVocabulariesQuery } from '../../features/topics/topicsApi';
import type { StudentStackParamList } from '../../navigation/types';
import type { PaginationMeta, VocabularySummary } from '../../types/responses';
import { colors, spacing } from '../../theme/tokens';
import { getApiErrorMessage } from '../../utils/api-error';

type Props = NativeStackScreenProps<StudentStackParamList, 'TopicDetail'>;

const PAGE_SIZE = 10;

function mergeVocabularyPages(
  currentItems: VocabularySummary[],
  nextItems: VocabularySummary[],
): VocabularySummary[] {
  const seenIds = new Set(currentItems.map((item) => item.id));
  const appendedItems = nextItems.filter((item) => !seenIds.has(item.id));

  return [...currentItems, ...appendedItems];
}

export function TopicDetailScreen({ navigation, route }: Props) {
  const { topicId } = route.params;
  const [page, setPage] = useState(1);
  const [vocabularyItems, setVocabularyItems] = useState<VocabularySummary[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta | null>(null);

  const {
    data: topic,
    error: topicError,
    isLoading: isTopicLoading,
    refetch: refetchTopic,
  } = useGetTopicByIdQuery(topicId);
  const {
    data: vocabularyList,
    error: vocabularyError,
    isLoading: isVocabularyLoading,
    isFetching: isVocabularyFetching,
    refetch: refetchVocabularyList,
  } = useGetTopicVocabulariesQuery({
    id: topicId,
    page,
    limit: PAGE_SIZE,
  });

  useEffect(() => {
    setPage(1);
    setPagination(null);
    setVocabularyItems([]);
  }, [topicId]);

  useEffect(() => {
    if (!vocabularyList) {
      return;
    }

    setPagination(vocabularyList.pagination);
    setVocabularyItems((currentItems) =>
      vocabularyList.pagination.page <= 1
        ? vocabularyList.items
        : mergeVocabularyPages(currentItems, vocabularyList.items),
    );
  }, [vocabularyList]);

  const vocabularyErrorMessage =
    vocabularyError && vocabularyItems.length
      ? getApiErrorMessage(vocabularyError, 'Khong the tai them vocabulary luc nay.')
      : null;
  const isInitialVocabularyLoading =
    (isVocabularyLoading || isVocabularyFetching) && !vocabularyItems.length;

  return (
    <ScreenShell>
      <SectionHeader
        eyebrow="Topic detail"
        title={topic?.name ?? 'Topic detail'}
        description={
          topic?.description ??
          'Doc thong tin chu de va danh sach vocabulary phan trang trong cung mot man hinh.'
        }
      />

      {isTopicLoading ? (
        <PaperCard>
          <LoadingState label="Dang tai thong tin topic tu GET /topics/:id..." />
        </PaperCard>
      ) : topicError ? (
        <PaperCard tone="pink" style={styles.stateCard}>
          <ErrorState
            title="Khong tai duoc topic"
            description={getApiErrorMessage(topicError, 'Khong the tai topic chi tiet.')}
          />
          <AppButton
            label="Thu lai"
            onPress={() => {
              void refetchTopic();
            }}
            variant="secondary"
          />
        </PaperCard>
      ) : topic ? (
        <PaperCard tone="green" style={styles.topicMetaCard}>
          <View style={styles.topicMetaHeader}>
            <Text style={styles.topicMetaTitle}>{topic.name}</Text>
            <Text style={styles.topicMetaBadge}>{topic.level ?? 'All levels'}</Text>
          </View>
          <Text style={styles.topicMetaDescription}>
            {topic.description || 'Topic nay hien chua co mo ta chi tiet.'}
          </Text>
          <View style={styles.topicStatsRow}>
            <View style={styles.topicStatBox}>
              <Text style={styles.topicStatLabel}>Loaded</Text>
              <Text style={styles.topicStatValue}>{vocabularyItems.length}</Text>
            </View>
            <View style={styles.topicStatBox}>
              <Text style={styles.topicStatLabel}>Total</Text>
              <Text style={styles.topicStatValue}>
                {pagination?.totalItems ?? vocabularyList?.pagination.totalItems ?? 0}
              </Text>
            </View>
            <View style={styles.topicStatBox}>
              <Text style={styles.topicStatLabel}>Page</Text>
              <Text style={styles.topicStatValue}>
                {pagination ? `${pagination.page}/${pagination.totalPages}` : '1/1'}
              </Text>
            </View>
          </View>
        </PaperCard>
      ) : null}

      <PaperCard style={styles.listCard}>
        <View style={styles.listHeader}>
          <SectionHeader
            eyebrow="Vocabulary list"
            title="Tu trong chu de nay"
            description="Moi card hien word, phonetic, meaning, part of speech, va level."
          />
          {pagination ? (
            <View style={styles.paginationPill}>
              <Text style={styles.paginationPillText}>
                Page {pagination.page}/{pagination.totalPages}
              </Text>
            </View>
          ) : null}
        </View>

        {isInitialVocabularyLoading ? (
          <LoadingState label="Dang tai danh sach vocabulary tu GET /topics/:id/vocabularies..." />
        ) : vocabularyError && !vocabularyItems.length ? (
          <View style={styles.stateCard}>
            <ErrorState
              title="Khong tai duoc vocabulary list"
              description={getApiErrorMessage(
                vocabularyError,
                'Khong the tai danh sach vocabulary.',
              )}
            />
            <AppButton
              label="Thu lai"
              onPress={() => {
                void refetchVocabularyList();
              }}
              variant="secondary"
            />
          </View>
        ) : vocabularyItems.length ? (
          <View style={styles.vocabularyList}>
            {vocabularyItems.map((item, index) => (
              <Pressable
                key={item.id}
                onPress={() => {
                  navigation.navigate('VocabularyDetail', {
                    vocabularyId: item.id,
                  });
                }}
              >
                <PaperCard
                  style={styles.vocabularyItem}
                  tone={index % 2 === 0 ? 'blue' : 'default'}
                >
                  <Text style={styles.vocabularyWord}>{item.word}</Text>
                  <Text style={styles.vocabularyMeta}>
                    {item.phonetic ?? 'No phonetic'} | {item.partOfSpeech ?? 'Vocabulary'} |{' '}
                    {item.level ?? 'All levels'}
                  </Text>
                  <Text style={styles.vocabularyMeaning}>{item.vietnameseMeaning}</Text>
                  <Text style={styles.vocabularyHint}>Tap de mo vocabulary detail</Text>
                </PaperCard>
              </Pressable>
            ))}

            {vocabularyErrorMessage ? (
              <View style={styles.loadMoreBlock}>
                <FeedbackBanner message={vocabularyErrorMessage} tone="error" />
                <AppButton
                  label="Thu lai tai them"
                  onPress={() => {
                    void refetchVocabularyList();
                  }}
                  variant="outline"
                />
              </View>
            ) : null}

            {pagination?.hasNextPage ? (
              <View style={styles.loadMoreBlock}>
                <AppButton
                  disabled={isVocabularyFetching}
                  label={isVocabularyFetching ? 'Dang tai...' : 'Tai them'}
                  onPress={() => {
                    setPage((currentPage) => currentPage + 1);
                  }}
                  variant="secondary"
                />
              </View>
            ) : (
              <Text style={styles.allLoadedText}>
                Da hien thi het {vocabularyItems.length} vocabulary trong topic nay.
              </Text>
            )}
          </View>
        ) : (
          <EmptyState
            title="Chua co vocabulary"
            description="Topic nay hien chua tra ve tu nao de hien thi."
          />
        )}
      </PaperCard>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  topicMetaCard: {
    gap: spacing.xs,
  },
  stateCard: {
    gap: spacing.md,
  },
  topicMetaHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
    justifyContent: 'space-between',
  },
  topicMetaTitle: {
    color: colors.ink,
    flex: 1,
    fontSize: 22,
    fontWeight: '900',
  },
  topicMetaBadge: {
    backgroundColor: 'rgba(255,255,255,0.82)',
    borderRadius: 999,
    color: colors.ink,
    fontSize: 12,
    fontWeight: '800',
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
  },
  topicMetaDescription: {
    color: colors.inkSoft,
    fontSize: 14,
    lineHeight: 22,
  },
  topicStatsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  topicStatBox: {
    backgroundColor: 'rgba(255,255,255,0.72)',
    borderRadius: 20,
    minWidth: 92,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  topicStatLabel: {
    color: colors.inkSoft,
    fontSize: 12,
    fontWeight: '700',
  },
  topicStatValue: {
    color: colors.ink,
    fontSize: 18,
    fontWeight: '900',
    marginTop: 4,
  },
  listCard: {
    gap: spacing.md,
  },
  listHeader: {
    gap: spacing.sm,
  },
  paginationPill: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.78)',
    borderRadius: 999,
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
  },
  paginationPillText: {
    color: colors.inkSoft,
    fontSize: 12,
    fontWeight: '800',
  },
  vocabularyList: {
    gap: spacing.sm,
  },
  vocabularyItem: {
    gap: spacing.xs,
  },
  vocabularyWord: {
    color: colors.ink,
    fontSize: 17,
    fontWeight: '800',
  },
  vocabularyMeta: {
    color: colors.inkSoft,
    fontSize: 13,
    lineHeight: 20,
  },
  vocabularyMeaning: {
    color: colors.ink,
    fontSize: 14,
    lineHeight: 22,
  },
  vocabularyHint: {
    color: colors.inkSoft,
    fontSize: 12,
    fontWeight: '700',
    marginTop: spacing.xs,
  },
  loadMoreBlock: {
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  allLoadedText: {
    color: colors.inkSoft,
    fontSize: 12,
    fontWeight: '700',
    marginTop: spacing.sm,
    textAlign: 'center',
  },
});
