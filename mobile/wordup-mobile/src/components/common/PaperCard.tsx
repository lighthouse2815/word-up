import { PropsWithChildren } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, radius, shadows, spacing } from '../../theme/tokens';

type CardTone = 'default' | 'yellow' | 'pink' | 'blue' | 'green';

interface PaperCardProps extends PropsWithChildren {
  style?: StyleProp<ViewStyle>;
  tone?: CardTone;
}

const toneMap: Record<CardTone, string> = {
  default: 'rgba(255,255,255,0.9)',
  yellow: 'rgba(255,232,154,0.72)',
  pink: 'rgba(255,182,200,0.4)',
  blue: 'rgba(184,221,248,0.45)',
  green: 'rgba(190,232,197,0.45)',
};

export function PaperCard({ children, style, tone = 'default' }: PaperCardProps) {
  return <View style={[styles.card, { backgroundColor: toneMap[tone] }, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.card,
    borderWidth: 1.5,
    borderColor: 'rgba(183, 139, 94, 0.24)',
    padding: spacing.lg,
    ...shadows,
  },
});
