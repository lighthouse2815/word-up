import { Alert, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useMemo, useState } from 'react';

import { useAppDispatch } from '../../app/hooks';
import { AppButton } from '../../components/common/AppButton';
import { PaperCard } from '../../components/common/PaperCard';
import { ScreenShell } from '../../components/common/ScreenShell';
import { SectionHeader } from '../../components/common/SectionHeader';
import { TextField } from '../../components/common/TextField';
import { useLoginMutation } from '../../features/auth/authApi';
import { loginSuccess } from '../../features/auth/authSlice';
import type { AuthStackParamList } from '../../navigation/types';
import { colors, spacing } from '../../theme/tokens';
import { getApiErrorMessage } from '../../utils/api-error';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

function validateEmail(email: string): boolean {
  return /\S+@\S+\.\S+/.test(email);
}

export function LoginScreen({ navigation }: Props) {
  const dispatch = useAppDispatch();
  const [login, { isLoading }] = useLoginMutation();
  const [email, setEmail] = useState('student@example.com');
  const [password, setPassword] = useState('123456');
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});

  const helperText = useMemo(
    () => 'MVP mobile hien chi ho tro STUDENT app, admin khong duoc mo tren mobile.',
    [],
  );

  async function handleSubmit(): Promise<void> {
    const nextErrors: { email?: string; password?: string } = {};

    if (!validateEmail(email.trim())) {
      nextErrors.email = 'Email chua dung dinh dang.';
    }

    if (!password.trim()) {
      nextErrors.password = 'Ban chua nhap mat khau.';
    }

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    try {
      const session = await login({
        email: email.trim(),
        password,
      }).unwrap();

      if (session.user.role !== 'STUDENT') {
        Alert.alert('Chua ho tro', 'Mobile MVP hien chi ho tro tai khoan student.');
        return;
      }

      dispatch(loginSuccess(session));
    } catch (error) {
      Alert.alert(
        'Dang nhap that bai',
        getApiErrorMessage(error, 'Khong the dang nhap luc nay.'),
      );
    }
  }

  return (
    <ScreenShell scrollable={false}>
      <View style={styles.center}>
        <SectionHeader
          eyebrow="WordUp Student App"
          title="Dang nhap notebook mobile"
          description="Skeleton mobile dau tien da noi Redux Toolkit, RTK Query, React Navigation va SecureStore."
        />

        <PaperCard style={styles.card} tone="yellow">
          <TextField
            autoCapitalize="none"
            autoComplete="email"
            keyboardType="email-address"
            label="Email"
            errorMessage={errors.email}
            onChangeText={(value) => {
              setEmail(value);
              if (errors.email) {
                setErrors((previous) => ({ ...previous, email: undefined }));
              }
            }}
            value={email}
          />
          <TextField
            autoCapitalize="none"
            autoComplete="password"
            label="Mat khau"
            errorMessage={errors.password}
            onChangeText={(value) => {
              setPassword(value);
              if (errors.password) {
                setErrors((previous) => ({ ...previous, password: undefined }));
              }
            }}
            secureTextEntry
            value={password}
          />

          <AppButton
            disabled={isLoading}
            label={isLoading ? 'Dang dang nhap...' : 'Dang nhap'}
            onPress={() => {
              void handleSubmit();
            }}
          />

          <Text style={styles.helper}>{helperText}</Text>
        </PaperCard>

        <PaperCard tone="pink">
          <Text style={styles.seedTitle}>Student seed</Text>
          <Text style={styles.seedText}>student@example.com</Text>
          <Text style={styles.seedText}>123456</Text>
          <AppButton
            label="Tao tai khoan moi"
            onPress={() => {
              navigation.navigate('Register');
            }}
            variant="outline"
          />
        </PaperCard>
      </View>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  center: {
    gap: spacing.lg,
    justifyContent: 'center',
  },
  card: {
    gap: spacing.md,
  },
  helper: {
    color: colors.inkSoft,
    fontSize: 13,
    lineHeight: 20,
  },
  seedTitle: {
    color: colors.ink,
    fontSize: 16,
    fontWeight: '800',
    marginBottom: spacing.xs,
  },
  seedText: {
    color: colors.inkSoft,
    fontSize: 14,
    marginBottom: 4,
  },
});
