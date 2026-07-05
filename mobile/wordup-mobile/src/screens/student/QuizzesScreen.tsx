import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import {
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { AppButton } from '../../components/common/AppButton';
import { EmptyState } from '../../components/common/EmptyState';
import { ErrorState } from '../../components/common/ErrorState';
import { LoadingState } from '../../components/common/LoadingState';
import { PaperCard } from '../../components/common/PaperCard';
import { ScreenShell } from '../../components/common/ScreenShell';
import { SectionHeader } from '../../components/common/SectionHeader';
import { useGetQuizzesQuery } from '../../features/quizzes/quizzesApi';
import type { StudentStackParamList } from '../../navigation/types';
import { colors, spacing } from '../../theme/tokens';
import { getApiErrorMessage } from '../../utils/api-error';

type StudentNavigation = NativeStackNavigationProp<StudentStackParamList>;
const quizTones = ['yellow', 'blue', 'pink', 'green'] as const;

export function QuizzesScreen() {
  const navigation = useNavigation<StudentNavigation>();
  const {
    data,
    error,
    isLoading,
    isFetching,
    refetch,
  } = useGetQuizzesQuery({ limit: 20 });

  function renderListEmptyState() {
    if (isLoading) {
      return (
        <PaperCard>
          <LoadingState label="Dang tai danh sach quiz tu GET /quizzes..." />
        </PaperCard>
      );
    }

    if (error) {
      return (
        <PaperCard tone="pink" style={styles.stateCard}>
          <ErrorState
            title="Khong tai duoc quizzes"
            description={getApiErrorMessage(error, 'Khong the tai danh sach quiz.')}
          />
          <AppButton
            label="Thu lai"
            onPress={() => {
              void refetch();
            }}
            variant="secondary"
          />
        </PaperCard>
      );
    }

    return (
      <PaperCard tone="blue">
        <EmptyState
          title="Chua co quiz"
          description="Backend hien chua tra ve quiz nao cho mobile student."
        />
      </PaperCard>
    );
  }

  return (
    <ScreenShell scrollable={false} contentContainerStyle={styles.screenShellContent}>
      <FlatList
        contentContainerStyle={styles.listContent}
        data={data?.items ?? []}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={renderListEmptyState}
        ListHeaderComponent={
          <View style={styles.headerBlock}>
            <SectionHeader
              eyebrow="Quizzes"
              title="Quiz notebook"
              description="Doc danh sach quiz tu API that, keo de refresh, va mo vao bai lam chi tiet."
            />

            <PaperCard tone="default" style={styles.metaCard}>
              <View style={styles.metaRow}>
                <Text style={styles.metaText}>
                  {data?.pagination.totalItems ?? data?.items.length ?? 0} quiz tu API
                </Text>
                <View style={styles.pullHint}>
                  <MaterialCommunityIcons
                    color={colors.inkSoft}
                    name="refresh-circle"
                    size={18}
                  />
                  <Text style={styles.pullHintText}>Keo xuong de tai lai</Text>
                </View>
              </View>
            </PaperCard>
          </View>
        }
        refreshControl={
          <RefreshControl
            onRefresh={() => {
              void refetch();
            }}
            refreshing={!isLoading && isFetching}
            tintColor={colors.ink}
          />
        }
        renderItem={({ item, index }) => (
          <Pressable
            onPress={() => {
              navigation.navigate('QuizDetail', {
                quizId: item.id,
              });
            }}
            style={({ pressed }) => (pressed ? styles.quizPressed : null)}
          >
            <PaperCard style={styles.quizCard} tone={quizTones[index % quizTones.length]}>
              <View style={styles.quizHeader}>
                <View style={styles.quizHeaderContent}>
                  <Text style={styles.itemTitle}>{item.title}</Text>
                  <Text style={styles.itemDescription}>
                    {item.description || 'Quiz nay dang san sang de vao bai lam tren mobile.'}
                  </Text>
                </View>
                <View style={styles.questionBadge}>
                  <Text style={styles.questionBadgeText}>{item.questionCount} cau</Text>
                </View>
              </View>

              <View style={styles.badgeRow}>
                <View style={styles.infoBadge}>
                  <Text style={styles.infoBadgeText}>{item.level ?? 'All levels'}</Text>
                </View>
                <View style={styles.infoBadge}>
                  <Text style={styles.infoBadgeText}>{item.topic?.name ?? 'General topic'}</Text>
                </View>
              </View>

              <View style={styles.quizFooter}>
                <Text style={styles.quizFooterText}>Tap de mo quiz detail</Text>
                <MaterialCommunityIcons
                  color={colors.ink}
                  name="arrow-right-circle-outline"
                  size={22}
                />
              </View>
            </PaperCard>
          </Pressable>
        )}
        showsVerticalScrollIndicator={false}
      />
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  screenShellContent: {
    justifyContent: 'flex-start',
    paddingBottom: 0,
    paddingHorizontal: 0,
    paddingTop: 0,
  },
  listContent: {
    gap: spacing.md,
    paddingBottom: spacing.xxl,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
  },
  headerBlock: {
    gap: spacing.md,
  },
  metaCard: {
    gap: spacing.sm,
  },
  metaRow: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    justifyContent: 'space-between',
  },
  metaText: {
    color: colors.inkSoft,
    fontSize: 13,
    fontWeight: '700',
  },
  pullHint: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.xs,
  },
  pullHintText: {
    color: colors.inkSoft,
    fontSize: 12,
    fontWeight: '700',
  },
  stateCard: {
    gap: spacing.md,
  },
  quizPressed: {
    opacity: 0.95,
  },
  quizCard: {
    gap: spacing.md,
  },
  quizHeader: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: spacing.sm,
    justifyContent: 'space-between',
  },
  quizHeaderContent: {
    flex: 1,
    gap: spacing.xs,
  },
  itemTitle: {
    color: colors.ink,
    fontSize: 20,
    fontWeight: '900',
  },
  itemDescription: {
    color: colors.inkSoft,
    fontSize: 14,
    lineHeight: 22,
  },
  questionBadge: {
    backgroundColor: 'rgba(255,255,255,0.78)',
    borderRadius: 18,
    paddingHorizontal: spacing.sm,
    paddingVertical: 8,
  },
  questionBadgeText: {
    color: colors.ink,
    fontSize: 12,
    fontWeight: '800',
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  infoBadge: {
    backgroundColor: 'rgba(255,255,255,0.72)',
    borderRadius: 999,
    paddingHorizontal: spacing.sm,
    paddingVertical: 8,
  },
  infoBadgeText: {
    color: colors.inkSoft,
    fontSize: 12,
    fontWeight: '700',
  },
  quizFooter: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  quizFooterText: {
    color: colors.ink,
    fontSize: 13,
    fontWeight: '700',
  },
});
