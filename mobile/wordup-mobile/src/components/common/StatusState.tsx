import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { colors, spacing } from '../../theme/tokens';

interface StatusStateProps {
  title: string;
  description: string;
  tone?: 'loading' | 'empty' | 'error';
}

export function StatusState({
  title,
  description,
  tone = 'loading',
}: StatusStateProps) {
  return (
    <View style={[styles.wrapper, toneStyles[tone]]}>
      {tone === 'loading' ? <ActivityIndicator color={colors.ink} /> : null}
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.description}>{description}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 24,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xxl,
    gap: spacing.xs,
  },
  title: {
    color: colors.ink,
    fontSize: 17,
    fontWeight: '800',
    textAlign: 'center',
  },
  description: {
    color: colors.inkSoft,
    fontSize: 14,
    lineHeight: 22,
    textAlign: 'center',
  },
});

const toneStyles = StyleSheet.create({
  loading: {
    backgroundColor: 'rgba(184, 221, 248, 0.32)',
  },
  empty: {
    backgroundColor: 'rgba(255, 232, 154, 0.32)',
  },
  error: {
    backgroundColor: 'rgba(255, 182, 200, 0.32)',
  },
});
