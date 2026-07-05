import { StyleSheet, Text } from 'react-native';

import { colors } from '../../theme/tokens';
import { PaperCard } from './PaperCard';

type FeedbackTone = 'success' | 'info' | 'error';

interface FeedbackBannerProps {
  message: string;
  tone: FeedbackTone;
}

export function FeedbackBanner({ message, tone }: FeedbackBannerProps) {
  const cardTone = tone === 'success' ? 'green' : tone === 'error' ? 'pink' : 'blue';

  return (
    <PaperCard tone={cardTone}>
      <Text style={[styles.message, tone === 'error' ? styles.error : null]}>{message}</Text>
    </PaperCard>
  );
}

const styles = StyleSheet.create({
  message: {
    color: colors.ink,
    fontSize: 14,
    lineHeight: 22,
    fontWeight: '700',
  },
  error: {
    color: colors.danger,
  },
});
