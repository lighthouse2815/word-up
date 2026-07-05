import { Alert, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useState } from 'react';

import { useAppDispatch } from '../../app/hooks';
import { AppButton } from '../../components/common/AppButton';
import { PaperCard } from '../../components/common/PaperCard';
import { ScreenShell } from '../../components/common/ScreenShell';
import { SectionHeader } from '../../components/common/SectionHeader';
import { TextField } from '../../components/common/TextField';
import { useRegisterMutation } from '../../features/auth/authApi';
import { loginSuccess } from '../../features/auth/authSlice';
import type { AuthStackParamList } from '../../navigation/types';
import { colors, spacing } from '../../theme/tokens';
import { getApiErrorMessage } from '../../utils/api-error';

type Props = NativeStackScreenProps<AuthStackParamList, 'Register'>;

function validateEmail(email: string): boolean {
  return /\S+@\S+\.\S+/.test(email);
}

export function RegisterScreen({ navigation }: Props) {
  const dispatch = useAppDispatch();
  const [register, { isLoading }] = useRegisterMutation();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  async function handleSubmit(): Promise<void> {
    const nextErrors: Record<string, string> = {};

    if (!fullName.trim()) {
      nextErrors.fullName = 'Ban chua nhap ho ten.';
    }

    if (!validateEmail(email.trim())) {
      nextErrors.email = 'Email chua dung dinh dang.';
    }

    if (password.trim().length < 6) {
      nextErrors.password = 'Mat khau can it nhat 6 ky tu.';
    }

    if (confirmPassword !== password) {
      nextErrors.confirmPassword = 'Xac nhan mat khau chua khop.';
    }

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    try {
      const session = await register({
        fullName: fullName.trim(),
        email: email.trim(),
        password,
      }).unwrap();

      dispatch(loginSuccess(session));
    } catch (error) {
      Alert.alert(
        'Dang ky that bai',
        getApiErrorMessage(error, 'Khong the tao tai khoan luc nay.'),
      );
    }
  }

  return (
    <ScreenShell>
      <View style={styles.wrapper}>
        <SectionHeader
          eyebrow="Create student account"
          title="Dang ky WordUp mobile"
          description="Form mobile skeleton da noi thang vao POST /auth/register cua backend hien tai."
        />

        <PaperCard style={styles.card} tone="green">
          <TextField
            label="Ho va ten"
            errorMessage={errors.fullName}
            onChangeText={(value) => setFullName(value)}
            value={fullName}
          />
          <TextField
            autoCapitalize="none"
            autoComplete="email"
            keyboardType="email-address"
            label="Email"
            errorMessage={errors.email}
            onChangeText={(value) => setEmail(value)}
            value={email}
          />
          <TextField
            autoCapitalize="none"
            autoComplete="password"
            label="Mat khau"
            errorMessage={errors.password}
            onChangeText={(value) => setPassword(value)}
            secureTextEntry
            value={password}
          />
          <TextField
            autoCapitalize="none"
            label="Xac nhan mat khau"
            errorMessage={errors.confirmPassword}
            onChangeText={(value) => setConfirmPassword(value)}
            secureTextEntry
            value={confirmPassword}
          />

          <AppButton
            disabled={isLoading}
            label={isLoading ? 'Dang tao tai khoan...' : 'Dang ky'}
            onPress={() => {
              void handleSubmit();
            }}
          />
        </PaperCard>

        <PaperCard tone="blue">
          <Text style={styles.note}>
            Sau khi dang ky thanh cong, app se luu access token vao SecureStore va chuyen sang student shell.
          </Text>
          <AppButton
            label="Quay lai dang nhap"
            onPress={() => {
              navigation.navigate('Login');
            }}
            variant="outline"
          />
        </PaperCard>
      </View>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: spacing.lg,
  },
  card: {
    gap: spacing.md,
  },
  note: {
    color: colors.inkSoft,
    fontSize: 14,
    lineHeight: 22,
    marginBottom: spacing.md,
  },
});
