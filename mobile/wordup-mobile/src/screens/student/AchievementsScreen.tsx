import { StyleSheet, Text, View } from 'react-native';

import { AppButton } from '../../components/common/AppButton';
import { EmptyState } from '../../components/common/EmptyState';
import { ErrorState } from '../../components/common/ErrorState';
import { LoadingState } from '../../components/common/LoadingState';
import { PaperCard } from '../../components/common/PaperCard';
import { ScreenShell } from '../../components/common/ScreenShell';
import { SectionHeader } from '../../components/common/SectionHeader';
import { useGetAchievementsQuery } from '../../features/progress/progressApi';
import { colors, spacing } from '../../theme/tokens';
import { getApiErrorMessage } from '../../utils/api-error';

function formatAchievementDate(value: string | null): string {
  if (!value) {
    return 'Chua mo khoa';
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

export function AchievementsScreen() {
  const { data, error, isLoading, refetch } = useGetAchievementsQuery();

  return (
    <ScreenShell>
      <SectionHeader
        eyebrow="Achievements"
        title="Sticker achievements"
        description="Danh sach badge duoc lay tu GET /progress/achievements va tach ro earned/locked state."
      />

      <PaperCard tone="yellow" style={styles.heroCard}>
        <Text style={styles.heroEyebrow}>Badge board</Text>
        <Text style={styles.heroNumber}>
          {data?.achievements.filter((achievement) => achievement.isEarned).length ?? 0}
        </Text>
        <Text style={styles.heroDescription}>achievement da mo khoa</Text>
      </PaperCard>

      {isLoading ? (
        <PaperCard>
          <LoadingState label="Dang tai achievements..." />
        </PaperCard>
      ) : error ? (
        <PaperCard tone="pink" style={styles.stateCard}>
          <ErrorState
            title="Khong tai duoc achievements"
            description={getApiErrorMessage(error, 'Khong the tai achievements luc nay.')}
          />
          <AppButton
            label="Thu lai"
            onPress={() => {
              void refetch();
            }}
            variant="secondary"
          />
        </PaperCard>
      ) : data?.achievements.length ? (
        <View style={styles.list}>
          {data.achievements.map((achievement, index) => (
            <PaperCard
              key={achievement.id}
              style={styles.item}
              tone={achievement.isEarned ? 'green' : index % 2 === 0 ? 'pink' : 'default'}
            >
              <View style={styles.itemHeader}>
                <View style={styles.itemHeaderContent}>
                  <Text style={styles.name}>{achievement.name}</Text>
                  <Text style={styles.description}>
                    {achievement.description?.trim() || 'Sticker nay se duoc mo khoa khi dat dung dieu kien.'}
                  </Text>
                </View>
                <View
                  style={[
                    styles.badge,
                    achievement.isEarned ? styles.badgeEarned : styles.badgeLocked,
                  ]}
                >
                  <Text style={styles.badgeText}>
                    {achievement.isEarned ? 'Da dat' : 'Chua dat'}
                  </Text>
                </View>
              </View>

              <View style={styles.metaRow}>
                <View style={styles.metaPill}>
                  <Text style={styles.metaLabel}>Condition</Text>
                  <Text style={styles.metaValue}>{achievement.conditionType}</Text>
                </View>
                <View style={styles.metaPill}>
                  <Text style={styles.metaLabel}>Target</Text>
                  <Text style={styles.metaValue}>{achievement.conditionValue}</Text>
                </View>
                <View style={styles.metaPill}>
                  <Text style={styles.metaLabel}>Earned at</Text>
                  <Text style={styles.metaValue}>{formatAchievementDate(achievement.earnedAt)}</Text>
                </View>
              </View>
            </PaperCard>
          ))}
        </View>
      ) : (
        <PaperCard tone="blue">
          <EmptyState
            title="Chua co achievement nao"
            description="Achievement list dang rong, nhung screen van render on dinh."
          />
        </PaperCard>
      )}
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  heroCard: {
    alignItems: 'center',
    gap: spacing.xs,
  },
  heroEyebrow: {
    color: colors.inkSoft,
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  heroNumber: {
    color: colors.ink,
    fontSize: 34,
    fontWeight: '900',
  },
  heroDescription: {
    color: colors.inkSoft,
    fontSize: 14,
    fontWeight: '700',
  },
  stateCard: {
    gap: spacing.md,
  },
  list: {
    gap: spacing.md,
  },
  item: {
    gap: spacing.md,
  },
  itemHeader: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: spacing.sm,
    justifyContent: 'space-between',
  },
  itemHeaderContent: {
    flex: 1,
    gap: spacing.xs,
  },
  name: {
    color: colors.ink,
    fontSize: 18,
    fontWeight: '900',
  },
  description: {
    color: colors.inkSoft,
    fontSize: 14,
    lineHeight: 22,
  },
  badge: {
    borderRadius: 999,
    paddingHorizontal: spacing.sm,
    paddingVertical: 8,
  },
  badgeEarned: {
    backgroundColor: 'rgba(190,232,197,0.95)',
  },
  badgeLocked: {
    backgroundColor: 'rgba(255,255,255,0.86)',
  },
  badgeText: {
    color: colors.ink,
    fontSize: 12,
    fontWeight: '800',
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  metaPill: {
    minWidth: 96,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.74)',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
  },
  metaLabel: {
    color: colors.inkSoft,
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  metaValue: {
    color: colors.ink,
    fontSize: 13,
    fontWeight: '700',
    marginTop: 4,
  },
});
