import { useEffect, useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';

import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { AppButton } from '../../components/common/AppButton';
import { ErrorState } from '../../components/common/ErrorState';
import { FeedbackBanner } from '../../components/common/FeedbackBanner';
import { LoadingState } from '../../components/common/LoadingState';
import { PaperCard } from '../../components/common/PaperCard';
import { ScreenShell } from '../../components/common/ScreenShell';
import { SectionHeader } from '../../components/common/SectionHeader';
import { TextField } from '../../components/common/TextField';
import { logout } from '../../features/auth/authSlice';
import {
  useChangePasswordMutation,
  useGetProfileQuery,
  useUpdateMeMutation,
} from '../../features/users/usersApi';
import { colors, spacing } from '../../theme/tokens';
import type { AuthUser } from '../../types/responses';
import { getApiErrorMessage } from '../../utils/api-error';

type FeedbackState = {
  tone: 'success' | 'info' | 'error';
  message: string;
};

type ProfileFormState = {
  fullName: string;
  avatarUrl: string;
  level: string;
  dailyGoal: string;
};

type PasswordFormState = {
  oldPassword: string;
  newPassword: string;
  confirmPassword: string;
};

type ProfileFormErrors = {
  fullName?: string;
  dailyGoal?: string;
};

type PasswordFormErrors = {
  oldPassword?: string;
  newPassword?: string;
  confirmPassword?: string;
};

function createProfileForm(user: AuthUser | null | undefined): ProfileFormState {
  return {
    fullName: user?.fullName ?? '',
    avatarUrl: user?.avatarUrl ?? '',
    level: user?.level ?? '',
    dailyGoal: user ? `${user.dailyGoal}` : '1',
  };
}

function formatRole(role: AuthUser['role'] | undefined): string {
  if (role === 'ADMIN') {
    return 'Admin';
  }

  return 'Student';
}

export function ProfileScreen() {
  const dispatch = useAppDispatch();
  const authUser = useAppSelector((state) => state.auth.user);
  const { data, error, isLoading, isFetching, refetch } = useGetProfileQuery();
  const [updateMe, { isLoading: isUpdatingProfile }] = useUpdateMeMutation();
  const [changePassword, { isLoading: isChangingPassword }] = useChangePasswordMutation();

  const profile = data ?? authUser;
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const [profileForm, setProfileForm] = useState<ProfileFormState>(createProfileForm(profile));
  const [passwordForm, setPasswordForm] = useState<PasswordFormState>({
    oldPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [profileErrors, setProfileErrors] = useState<ProfileFormErrors>({});
  const [passwordErrors, setPasswordErrors] = useState<PasswordFormErrors>({});

  useEffect(() => {
    setProfileForm(createProfileForm(profile));
  }, [
    profile?.avatarUrl,
    profile?.dailyGoal,
    profile?.fullName,
    profile?.id,
    profile?.level,
  ]);

  function validateProfileForm(): { fullName: string; avatarUrl: string; level: string; dailyGoal: number } | null {
    const nextErrors: ProfileFormErrors = {};
    const fullName = profileForm.fullName.trim();
    const avatarUrl = profileForm.avatarUrl.trim();
    const level = profileForm.level.trim();
    const dailyGoal = Number(profileForm.dailyGoal);

    if (!fullName) {
      nextErrors.fullName = 'Full name khong duoc de trong.';
    }

    if (!Number.isInteger(dailyGoal) || dailyGoal < 1) {
      nextErrors.dailyGoal = 'Daily goal phai la so nguyen >= 1.';
    }

    setProfileErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      return null;
    }

    return {
      fullName,
      avatarUrl,
      level,
      dailyGoal,
    };
  }

  function validatePasswordForm(): { oldPassword: string; newPassword: string } | null {
    const nextErrors: PasswordFormErrors = {};
    const oldPassword = passwordForm.oldPassword.trim();
    const newPassword = passwordForm.newPassword;
    const confirmPassword = passwordForm.confirmPassword;

    if (!oldPassword) {
      nextErrors.oldPassword = 'Nhap mat khau hien tai.';
    }

    if (newPassword.length < 6) {
      nextErrors.newPassword = 'Mat khau moi can it nhat 6 ky tu.';
    }

    if (confirmPassword !== newPassword) {
      nextErrors.confirmPassword = 'Confirm password phai trung voi mat khau moi.';
    }

    setPasswordErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      return null;
    }

    return {
      oldPassword,
      newPassword,
    };
  }

  async function handleUpdateProfile(): Promise<void> {
    const payload = validateProfileForm();

    if (!payload) {
      setFeedback({
        tone: 'error',
        message: 'Vui long kiem tra lai form profile.',
      });
      return;
    }

    try {
      await updateMe(payload).unwrap();
      setFeedback({
        tone: 'success',
        message: 'Da cap nhat thong tin profile.',
      });
    } catch (updateError) {
      setFeedback({
        tone: 'error',
        message: getApiErrorMessage(updateError, 'Khong the cap nhat profile luc nay.'),
      });
    }
  }

  async function handleChangePassword(): Promise<void> {
    const payload = validatePasswordForm();

    if (!payload) {
      setFeedback({
        tone: 'error',
        message: 'Vui long kiem tra lai form doi mat khau.',
      });
      return;
    }

    try {
      await changePassword(payload).unwrap();
      setPasswordForm({
        oldPassword: '',
        newPassword: '',
        confirmPassword: '',
      });
      setPasswordErrors({});
      setFeedback({
        tone: 'success',
        message: 'Da doi mat khau thanh cong.',
      });
    } catch (changePasswordError) {
      setFeedback({
        tone: 'error',
        message: getApiErrorMessage(
          changePasswordError,
          'Khong the doi mat khau luc nay.',
        ),
      });
    }
  }

  if (isLoading && !profile) {
    return (
      <ScreenShell>
        <PaperCard>
          <LoadingState label="Dang tai thong tin user..." />
        </PaperCard>
      </ScreenShell>
    );
  }

  if (error && !profile) {
    return (
      <ScreenShell>
        <PaperCard tone="pink" style={styles.stateCard}>
          <ErrorState
            title="Khong tai duoc profile"
            description={getApiErrorMessage(error, 'Khong the tai profile luc nay.')}
          />
          <AppButton
            label="Thu lai"
            onPress={() => {
              void refetch();
            }}
            variant="secondary"
          />
        </PaperCard>
      </ScreenShell>
    );
  }

  return (
    <ScreenShell>
      <SectionHeader
        eyebrow="Profile"
        title={profile?.fullName ?? 'Student profile'}
        description="Cap nhat thong tin ca nhan, doi mat khau, va giu auth state dong bo ngay tren mobile."
      />

      {feedback ? <FeedbackBanner message={feedback.message} tone={feedback.tone} /> : null}

      {error ? (
        <FeedbackBanner
          message={getApiErrorMessage(error, 'Khong dong bo duoc profile moi nhat, dang hien data hien co.')}
          tone="error"
        />
      ) : null}

      <PaperCard tone="blue" style={styles.summaryCard}>
        <View style={styles.summaryHeader}>
          <View style={styles.summaryHeaderContent}>
            <Text style={styles.primaryText}>{profile?.email ?? 'No email'}</Text>
            <Text style={styles.secondaryText}>
              {formatRole(profile?.role)} · {profile?.level?.trim() || 'Starter'}
            </Text>
          </View>
          <Text style={styles.syncText}>{isFetching ? 'Dang dong bo...' : 'Synced'}</Text>
        </View>

        <View style={styles.metaGrid}>
          <View style={styles.metaPill}>
            <Text style={styles.metaLabel}>Daily goal</Text>
            <Text style={styles.metaValue}>{profile?.dailyGoal ?? 0}</Text>
          </View>
          <View style={styles.metaPill}>
            <Text style={styles.metaLabel}>Total XP</Text>
            <Text style={styles.metaValue}>{profile?.totalXp ?? 0}</Text>
          </View>
          <View style={styles.metaPill}>
            <Text style={styles.metaLabel}>Role</Text>
            <Text style={styles.metaValue}>{formatRole(profile?.role)}</Text>
          </View>
          <View style={styles.metaPill}>
            <Text style={styles.metaLabel}>Level</Text>
            <Text style={styles.metaValue}>{profile?.level?.trim() || 'Starter'}</Text>
          </View>
        </View>
      </PaperCard>

      <PaperCard tone="default" style={styles.formCard}>
        <SectionHeader
          eyebrow="Update profile"
          title="Thong tin ca nhan"
          description="PATCH /users/me"
        />

        <TextField
          autoCapitalize="words"
          errorMessage={profileErrors.fullName}
          label="Full name"
          onChangeText={(value) => {
            setProfileForm((previous) => ({ ...previous, fullName: value }));
          }}
          placeholder="Nhap ho ten..."
          value={profileForm.fullName}
        />
        <TextField
          autoCapitalize="none"
          autoCorrect={false}
          label="Avatar URL"
          onChangeText={(value) => {
            setProfileForm((previous) => ({ ...previous, avatarUrl: value }));
          }}
          placeholder="https://example.com/avatar.png"
          value={profileForm.avatarUrl}
        />
        <TextField
          autoCapitalize="characters"
          label="Level"
          onChangeText={(value) => {
            setProfileForm((previous) => ({ ...previous, level: value }));
          }}
          placeholder="A1, A2, B1..."
          value={profileForm.level}
        />
        <TextField
          errorMessage={profileErrors.dailyGoal}
          keyboardType="number-pad"
          label="Daily goal"
          onChangeText={(value) => {
            setProfileForm((previous) => ({ ...previous, dailyGoal: value }));
          }}
          placeholder="10"
          value={profileForm.dailyGoal}
        />
        <AppButton
          disabled={isUpdatingProfile}
          label={isUpdatingProfile ? 'Dang cap nhat...' : 'Cap nhat profile'}
          onPress={() => {
            void handleUpdateProfile();
          }}
        />
      </PaperCard>

      <PaperCard tone="pink" style={styles.formCard}>
        <SectionHeader
          eyebrow="Change password"
          title="Doi mat khau"
          description="PATCH /users/me/password"
        />

        <TextField
          autoCapitalize="none"
          autoCorrect={false}
          errorMessage={passwordErrors.oldPassword}
          label="Old password"
          onChangeText={(value) => {
            setPasswordForm((previous) => ({ ...previous, oldPassword: value }));
          }}
          placeholder="Nhap mat khau hien tai..."
          secureTextEntry
          value={passwordForm.oldPassword}
        />
        <TextField
          autoCapitalize="none"
          autoCorrect={false}
          errorMessage={passwordErrors.newPassword}
          label="New password"
          onChangeText={(value) => {
            setPasswordForm((previous) => ({ ...previous, newPassword: value }));
          }}
          placeholder="Mat khau moi toi thieu 6 ky tu..."
          secureTextEntry
          value={passwordForm.newPassword}
        />
        <TextField
          autoCapitalize="none"
          autoCorrect={false}
          errorMessage={passwordErrors.confirmPassword}
          label="Confirm password"
          onChangeText={(value) => {
            setPasswordForm((previous) => ({ ...previous, confirmPassword: value }));
          }}
          placeholder="Nhap lai mat khau moi..."
          secureTextEntry
          value={passwordForm.confirmPassword}
        />
        <AppButton
          disabled={isChangingPassword}
          label={isChangingPassword ? 'Dang doi mat khau...' : 'Doi mat khau'}
          onPress={() => {
            void handleChangePassword();
          }}
          variant="secondary"
        />
      </PaperCard>

      <PaperCard tone="yellow" style={styles.logoutCard}>
        <Text style={styles.logoutTitle}>Session</Text>
        <Text style={styles.logoutDescription}>
          Logout se xoa auth session local va quay ve man hinh dang nhap.
        </Text>
        <AppButton
          label="Dang xuat"
          onPress={() => {
            Alert.alert('Dang xuat', 'Ban muon dang xuat khoi student app?', [
              { text: 'Huy' },
              {
                text: 'Dang xuat',
                style: 'destructive',
                onPress: () => {
                  dispatch(logout());
                },
              },
            ]);
          }}
          variant="ghost"
        />
      </PaperCard>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  stateCard: {
    gap: spacing.md,
  },
  summaryCard: {
    gap: spacing.md,
  },
  summaryHeader: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: spacing.sm,
    justifyContent: 'space-between',
  },
  summaryHeaderContent: {
    flex: 1,
    gap: spacing.xs,
  },
  primaryText: {
    color: colors.ink,
    fontSize: 20,
    fontWeight: '900',
  },
  secondaryText: {
    color: colors.inkSoft,
    fontSize: 14,
    fontWeight: '700',
  },
  syncText: {
    color: colors.inkSoft,
    fontSize: 12,
    fontWeight: '800',
  },
  metaGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  metaPill: {
    minWidth: 110,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.75)',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  metaLabel: {
    color: colors.inkSoft,
    fontSize: 12,
    fontWeight: '800',
  },
  metaValue: {
    color: colors.ink,
    fontSize: 16,
    fontWeight: '900',
    marginTop: 4,
  },
  formCard: {
    gap: spacing.md,
  },
  logoutCard: {
    gap: spacing.sm,
  },
  logoutTitle: {
    color: colors.ink,
    fontSize: 18,
    fontWeight: '900',
  },
  logoutDescription: {
    color: colors.inkSoft,
    fontSize: 14,
    lineHeight: 22,
  },
});
