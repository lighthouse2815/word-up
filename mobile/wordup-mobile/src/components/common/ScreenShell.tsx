import { LinearGradient } from 'expo-linear-gradient';
import { PropsWithChildren } from 'react';
import {
  ScrollView,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, spacing } from '../../theme/tokens';

interface ScreenShellProps extends PropsWithChildren {
  scrollable?: boolean;
  contentContainerStyle?: StyleProp<ViewStyle>;
}

export function ScreenShell({
  children,
  scrollable = true,
  contentContainerStyle,
}: ScreenShellProps) {
  const content = scrollable ? (
    <ScrollView
      contentContainerStyle={[styles.content, contentContainerStyle]}
      showsVerticalScrollIndicator={false}
    >
      {children}
    </ScrollView>
  ) : (
    <View style={[styles.content, styles.fill, contentContainerStyle]}>{children}</View>
  );

  return (
    <LinearGradient colors={[colors.paper, '#FFFDF7']} style={styles.root}>
      <View style={[styles.blob, styles.blobPink]} />
      <View style={[styles.blob, styles.blobBlue]} />
      <View style={[styles.blob, styles.blobYellow]} />
      <View style={styles.rule} />
      <SafeAreaView edges={['top']} style={styles.safeArea}>
        {content}
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    gap: spacing.lg,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  fill: {
    justifyContent: 'center',
  },
  rule: {
    position: 'absolute',
    top: 112,
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: 'rgba(183, 139, 94, 0.12)',
  },
  blob: {
    position: 'absolute',
    borderRadius: 999,
    opacity: 0.55,
  },
  blobPink: {
    top: -24,
    right: -10,
    width: 164,
    height: 164,
    backgroundColor: colors.pink,
  },
  blobBlue: {
    top: 220,
    left: -36,
    width: 120,
    height: 120,
    backgroundColor: colors.blue,
  },
  blobYellow: {
    bottom: 120,
    right: -30,
    width: 140,
    height: 140,
    backgroundColor: colors.yellow,
  },
});
