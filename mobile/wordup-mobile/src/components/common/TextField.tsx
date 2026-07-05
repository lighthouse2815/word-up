import { StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';

import { colors, radius, spacing } from '../../theme/tokens';

interface TextFieldProps extends TextInputProps {
  label: string;
  errorMessage?: string | null;
}

export function TextField({ label, errorMessage, style, ...props }: TextFieldProps) {
  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        placeholderTextColor="rgba(75, 98, 128, 0.7)"
        style={[styles.input, errorMessage ? styles.inputError : null, style]}
        {...props}
      />
      {errorMessage ? <Text style={styles.error}>{errorMessage}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: spacing.xs,
  },
  label: {
    color: colors.ink,
    fontSize: 14,
    fontWeight: '700',
  },
  input: {
    minHeight: 54,
    borderRadius: radius.input,
    borderWidth: 1.5,
    borderColor: 'rgba(183, 139, 94, 0.24)',
    backgroundColor: 'rgba(255,255,255,0.92)',
    paddingHorizontal: spacing.md,
    color: colors.ink,
    fontSize: 15,
  },
  inputError: {
    borderColor: 'rgba(216, 107, 122, 0.75)',
  },
  error: {
    color: colors.danger,
    fontSize: 13,
    fontWeight: '600',
  },
});
