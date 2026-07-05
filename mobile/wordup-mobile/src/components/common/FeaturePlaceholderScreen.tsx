import { StyleSheet, Text, View } from 'react-native';

import { colors, spacing } from '../../theme/tokens';
import { PaperCard } from './PaperCard';
import { ScreenShell } from './ScreenShell';
import { SectionHeader } from './SectionHeader';

interface FeaturePlaceholderScreenProps {
  eyebrow: string;
  title: string;
  description: string;
  bullets: string[];
}

export function FeaturePlaceholderScreen({
  eyebrow,
  title,
  description,
  bullets,
}: FeaturePlaceholderScreenProps) {
  return (
    <ScreenShell>
      <SectionHeader eyebrow={eyebrow} title={title} description={description} />
      <PaperCard tone="blue" style={styles.card}>
        {bullets.map((bullet) => (
          <View key={bullet} style={styles.bulletRow}>
            <View style={styles.dot} />
            <Text style={styles.bulletText}>{bullet}</Text>
          </View>
        ))}
      </PaperCard>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  dot: {
    marginTop: 8,
    width: 9,
    height: 9,
    borderRadius: 99,
    backgroundColor: colors.ink,
  },
  bulletText: {
    flex: 1,
    color: colors.ink,
    fontSize: 15,
    lineHeight: 24,
  },
});
