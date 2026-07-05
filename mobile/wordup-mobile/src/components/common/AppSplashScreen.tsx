import { StyleSheet, Text, View } from 'react-native';

import { colors, spacing } from '../../theme/tokens';
import { PaperCard } from './PaperCard';
import { ScreenShell } from './ScreenShell';
import { StatusState } from './StatusState';

export function AppSplashScreen() {
  return (
    <ScreenShell scrollable={false}>
      <View style={styles.center}>
        <PaperCard style={styles.card} tone="yellow">
          <Text style={styles.brand}>WordUp Mobile</Text>
          <StatusState
            tone="loading"
            title="Dang khoi dong student app"
            description="Dang nap auth state, navigation, va mobile API shell."
          />
        </PaperCard>
      </View>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: 'center',
  },
  card: {
    gap: spacing.md,
  },
  brand: {
    color: colors.ink,
    fontSize: 30,
    fontWeight: '900',
    textAlign: 'center',
  },
});
