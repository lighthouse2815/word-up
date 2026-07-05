import { Pressable, StyleSheet, Text, type PressableProps } from 'react-native';

import { colors, radius, spacing } from '../../theme/tokens';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost';

interface AppButtonProps extends PressableProps {
  label: string;
  variant?: ButtonVariant;
}

export function AppButton({
  label,
  variant = 'primary',
  disabled,
  style,
  ...props
}: AppButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      style={({ pressed }) => {
        const resolvedStyle = typeof style === 'function' ? style({ pressed }) : style;

        return [
          styles.base,
          variantStyles[variant],
          pressed && !disabled ? styles.pressed : null,
          disabled ? styles.disabled : null,
          resolvedStyle,
        ];
      }}
      {...props}
    >
      <Text style={[styles.label, labelStyles[variant], disabled ? styles.disabledLabel : null]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.input,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  label: {
    fontSize: 15,
    fontWeight: '800',
  },
  pressed: {
    transform: [{ translateY: 1 }],
    opacity: 0.92,
  },
  disabled: {
    opacity: 0.55,
  },
  disabledLabel: {
    color: colors.inkSoft,
  },
});

const variantStyles = StyleSheet.create({
  primary: {
    backgroundColor: colors.yellow,
    borderWidth: 1.5,
    borderColor: 'rgba(183, 139, 94, 0.22)',
  },
  secondary: {
    backgroundColor: colors.blue,
    borderWidth: 1.5,
    borderColor: 'rgba(183, 139, 94, 0.18)',
  },
  outline: {
    backgroundColor: 'rgba(255,255,255,0.75)',
    borderWidth: 1.5,
    borderColor: 'rgba(23, 50, 77, 0.16)',
  },
  ghost: {
    backgroundColor: 'transparent',
    borderWidth: 0,
  },
});

const labelStyles = StyleSheet.create({
  primary: {
    color: colors.ink,
  },
  secondary: {
    color: colors.ink,
  },
  outline: {
    color: colors.ink,
  },
  ghost: {
    color: colors.inkSoft,
  },
});
