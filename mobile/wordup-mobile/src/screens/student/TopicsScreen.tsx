import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useState } from 'react';
import {
  FlatList,
  Image,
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
import { TextField } from '../../components/common/TextField';
import { useGetTopicsQuery } from '../../features/topics/topicsApi';
import type { StudentStackParamList } from '../../navigation/types';
import { colors, spacing } from '../../theme/tokens';
import { getApiErrorMessage } from '../../utils/api-error';

type StudentNavigation = NativeStackNavigationProp<StudentStackParamList>;

const topicTones = ['pink', 'blue', 'yellow', 'green'] as const;
const topicAccentColors = [colors.pink, colors.blue, colors.yellow, colors.green];

function getTopicAccentColor(color: string | null, index: number): string {
  return color || topicAccentColors[index % topicAccentColors.length];
}

export function TopicsScreen() {
  const navigation = useNavigation<StudentNavigation>();
  const [searchQuery, setSearchQuery] = useState('');
  const {
    data: topics = [],
    error,
    isLoading,
    isFetching,
    refetch,
  } = useGetTopicsQuery();

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredTopics = topics.filter((topic) =>
    topic.name.toLowerCase().includes(normalizedQuery),
  );

  function renderListEmptyState() {
    if (isLoading) {
      return (
        <PaperCard>
          <LoadingState label="Dang tai danh sach topic tu GET /topics..." />
        </PaperCard>
      );
    }

    if (error) {
      return (
        <PaperCard tone="pink" style={styles.stateCard}>
          <ErrorState
            title="Khong tai duoc topics"
            description={getApiErrorMessage(error, 'Khong the tai danh sach topic luc nay.')}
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

    if (!topics.length) {
      return (
        <PaperCard tone="yellow">
          <EmptyState
            title="Chua co topic"
            description="Backend dang tra ve danh sach rong nen mobile hien empty state ro rang."
          />
        </PaperCard>
      );
    }

    return (
      <PaperCard tone="blue">
        <EmptyState
          title="Khong tim thay topic"
          description="Thu doi tu khoa tim kiem ngan hon de hien lai danh sach topic."
        />
      </PaperCard>
    );
  }

  return (
    <ScreenShell
      scrollable={false}
      contentContainerStyle={styles.screenShellContent}
    >
      <FlatList
        contentContainerStyle={styles.listContent}
        data={filteredTopics}
        keyExtractor={(item) => item.id}
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={renderListEmptyState}
        ListHeaderComponent={
          <View style={styles.headerBlock}>
            <SectionHeader
              eyebrow="Topics"
              title="Topic notebook"
              description="Tim chu de theo ten, keo de refresh, va mo thang vao vocabulary list cua tung topic."
            />

            <PaperCard tone="default" style={styles.searchCard}>
              <TextField
                autoCapitalize="none"
                autoCorrect={false}
                label="Tim topic"
                onChangeText={setSearchQuery}
                placeholder="Vi du: Travel, Family, School..."
                returnKeyType="search"
                value={searchQuery}
              />

              <View style={styles.searchMetaRow}>
                <Text style={styles.searchMetaText}>
                  {normalizedQuery
                    ? `${filteredTopics.length}/${topics.length} topic khop`
                    : `${topics.length} topic tu API`}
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
        renderItem={({ item, index }) => {
          const accentColor = getTopicAccentColor(item.color, index);

          return (
            <Pressable
              onPress={() => {
                navigation.navigate('TopicDetail', {
                  topicId: item.id,
                });
              }}
              style={({ pressed }) => (pressed ? styles.topicCardPressed : null)}
            >
              <PaperCard
                style={styles.topicCard}
                tone={topicTones[index % topicTones.length]}
              >
                <View
                  style={[
                    styles.topicAccent,
                    {
                      backgroundColor: accentColor,
                    },
                  ]}
                />

                <View style={styles.topicTopRow}>
                  <View style={[styles.iconBubble, { borderColor: accentColor }]}>
                    {item.iconUrl ? (
                      <Image source={{ uri: item.iconUrl }} style={styles.iconImage} />
                    ) : (
                      <MaterialCommunityIcons
                        color={accentColor}
                        name="book-open-page-variant"
                        size={28}
                      />
                    )}
                  </View>

                  <View style={styles.topicHeader}>
                    <View style={styles.badgeRow}>
                      <Text style={styles.levelBadge}>{item.level ?? 'All levels'}</Text>
                      {item.color ? (
                        <View style={styles.colorBadge}>
                          <View
                            style={[
                              styles.colorDot,
                              {
                                backgroundColor: accentColor,
                              },
                            ]}
                          />
                          <Text style={styles.colorBadgeText}>Pastel color</Text>
                        </View>
                      ) : null}
                    </View>
                    <Text style={styles.topicName}>{item.name}</Text>
                  </View>
                </View>

                <Text style={styles.topicDescription}>
                  {item.description ||
                    'Topic nay hien chua co mo ta, nhung van co the mo de xem vocabulary.'}
                </Text>

                <View style={styles.topicFooter}>
                  <Text style={styles.topicFooterText}>Tap de mo topic detail</Text>
                  <MaterialCommunityIcons
                    color={colors.ink}
                    name="arrow-right-circle-outline"
                    size={22}
                  />
                </View>
              </PaperCard>
            </Pressable>
          );
        }}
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
  searchCard: {
    gap: spacing.sm,
  },
  searchMetaRow: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    justifyContent: 'space-between',
  },
  searchMetaText: {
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
  topicCard: {
    gap: spacing.sm,
    overflow: 'hidden',
    position: 'relative',
  },
  topicCardPressed: {
    opacity: 0.95,
  },
  topicAccent: {
    borderRadius: 999,
    height: 82,
    opacity: 0.14,
    position: 'absolute',
    right: -18,
    top: -18,
    width: 82,
  },
  topicTopRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  iconBubble: {
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.8)',
    borderRadius: 24,
    borderWidth: 2,
    height: 62,
    justifyContent: 'center',
    overflow: 'hidden',
    width: 62,
  },
  iconImage: {
    height: 38,
    width: 38,
  },
  topicHeader: {
    flex: 1,
    gap: spacing.xs,
  },
  badgeRow: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  topicName: {
    color: colors.ink,
    flex: 1,
    fontSize: 20,
    fontWeight: '900',
  },
  levelBadge: {
    backgroundColor: 'rgba(255,255,255,0.82)',
    borderRadius: 999,
    color: colors.ink,
    fontSize: 12,
    fontWeight: '800',
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
  },
  colorBadge: {
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.78)',
    borderRadius: 999,
    flexDirection: 'row',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
  },
  colorDot: {
    borderRadius: 999,
    height: 10,
    width: 10,
  },
  colorBadgeText: {
    color: colors.inkSoft,
    fontSize: 11,
    fontWeight: '700',
  },
  topicDescription: {
    color: colors.inkSoft,
    fontSize: 14,
    lineHeight: 22,
  },
  topicFooter: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.xs,
  },
  topicFooterText: {
    color: colors.ink,
    fontSize: 13,
    fontWeight: '700',
  },
});
