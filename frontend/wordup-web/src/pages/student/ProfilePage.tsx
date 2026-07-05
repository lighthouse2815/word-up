import { useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { LoaderCircle } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { z } from 'zod';

import { useAppSelector } from '../../app/hooks';
import { ErrorState } from '../../components/common/ErrorState';
import { HandDrawnButton } from '../../components/common/HandDrawnButton';
import { LoadingState } from '../../components/common/LoadingState';
import { PaperCard } from '../../components/common/PaperCard';
import { StudentPageIntro } from '../../components/common/StudentPageIntro';
import { StickyNote } from '../../components/common/StickyNote';
import {
  useChangePasswordMutation,
  useGetMeQuery,
  useUpdateMeMutation,
} from '../../features/users/usersApi';
import { getApiErrorMessage } from '../../utils/api-error';

const profileSchema = z.object({
  fullName: z.string().trim().min(2, 'Tên hiển thị cần ít nhất 2 ký tự.'),
  avatarUrl: z
    .string()
    .trim()
    .refine(
      (value) => value.length === 0 || /^https?:\/\//.test(value),
      'Avatar URL cần là http:// hoặc https:// hợp lệ.',
    ),
  level: z.string().trim().max(20, 'Level tối đa 20 ký tự.'),
  dailyGoal: z
    .number()
    .int('Daily goal phải là số nguyên.')
    .min(0, 'Daily goal không được âm.')
    .max(1000, 'Daily goal tối đa 1000.'),
});

const passwordSchema = z
  .object({
    oldPassword: z.string().min(6, 'Mật khẩu cũ cần ít nhất 6 ký tự.'),
    newPassword: z.string().min(6, 'Mật khẩu mới cần ít nhất 6 ký tự.'),
    confirmPassword: z.string().min(6, 'Bạn cần xác nhận mật khẩu mới.'),
  })
  .refine((values) => values.newPassword === values.confirmPassword, {
    message: 'Mật khẩu xác nhận chưa khớp.',
    path: ['confirmPassword'],
  });

type ProfileFormValues = z.infer<typeof profileSchema>;
type PasswordFormValues = z.infer<typeof passwordSchema>;

const inputClassName =
  'w-full rounded-[20px] border-2 border-[color:var(--line)]/28 bg-white/90 px-4 py-3 text-sm text-[color:var(--ink)] outline-none transition focus:border-[color:var(--ink)]/42 focus:ring-4 focus:ring-[color:var(--blue)]/28';

const labelClassName = 'mb-2 block text-sm font-semibold text-[color:var(--ink)]';

export function ProfilePage() {
  const authUser = useAppSelector((state) => state.auth.user);
  const {
    data: profileData,
    error,
    isLoading,
    refetch,
  } = useGetMeQuery();
  const [updateMe, { isLoading: isUpdating }] = useUpdateMeMutation();
  const [changePassword, { isLoading: isChangingPassword }] = useChangePasswordMutation();

  const profile = profileData ?? authUser;

  const profileForm = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      fullName: '',
      avatarUrl: '',
      level: '',
      dailyGoal: 0,
    },
  });

  const passwordForm = useForm<PasswordFormValues>({
    resolver: zodResolver(passwordSchema),
    defaultValues: {
      oldPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
  });

  useEffect(() => {
    if (!profile) {
      return;
    }

    profileForm.reset({
      fullName: profile.fullName,
      avatarUrl: profile.avatarUrl ?? '',
      level: profile.level ?? '',
      dailyGoal: profile.dailyGoal ?? 0,
    });
  }, [profile, profileForm]);

  const onSubmitProfile = profileForm.handleSubmit(async (values) => {
    try {
      await updateMe(values).unwrap();
      toast.success('Đã cập nhật hồ sơ thành công.');
    } catch (submitError) {
      toast.error(getApiErrorMessage(submitError, 'Không thể cập nhật hồ sơ lúc này.'));
    }
  });

  const onSubmitPassword = passwordForm.handleSubmit(async (values) => {
    try {
      await changePassword({
        oldPassword: values.oldPassword,
        newPassword: values.newPassword,
      }).unwrap();
      passwordForm.reset();
      toast.success('Đã đổi mật khẩu thành công.');
    } catch (submitError) {
      toast.error(getApiErrorMessage(submitError, 'Không thể đổi mật khẩu lúc này.'));
    }
  });

  if (isLoading && !profile) {
    return (
      <PaperCard className="min-h-80">
        <LoadingState label="Đang tải hồ sơ của bạn..." />
      </PaperCard>
    );
  }

  if (error && !profile) {
    return (
      <ErrorState
        title="Không tải được hồ sơ"
        description={getApiErrorMessage(error, 'Không thể lấy thông tin user hiện tại.')}
        actionLabel="Thử lại"
        onAction={() => {
          void refetch();
        }}
      />
    );
  }

  return (
    <div className="space-y-6">
      <StudentPageIntro
        eyebrow="Hồ sơ học viên"
        title="Hồ sơ cá nhân và cài đặt học tập"
        description="Profile page ưu tiên dùng auth state làm fallback và đồng bộ lại bằng GET /users/me. Các form cập nhật hồ sơ và đổi mật khẩu đều dùng react-hook-form + zod."
        actions={
          profile ? (
            <>
              <Link
                className="inline-flex items-center justify-center rounded-full border-2 border-[color:var(--line)] bg-[color:var(--surface-strong)] px-5 py-3 text-sm font-semibold text-[color:var(--ink)] shadow-[var(--shadow-button)] transition hover:-translate-y-0.5"
                to={`/student/community/${profile.id}`}
              >
                Xem hồ sơ công khai
              </Link>
              <Link
                className="inline-flex items-center justify-center rounded-full border-2 border-[color:var(--line)] bg-[color:var(--yellow)] px-5 py-3 text-sm font-semibold text-[color:var(--ink)] shadow-[var(--shadow-button)] transition hover:-translate-y-0.5"
                to="/student/community"
              >
                Mở cộng đồng
              </Link>
            </>
          ) : null
        }
        meta={
          <StickyNote className="rotate-0" tone="blue">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[color:var(--ink)]/58">
              Email
            </p>
            <p className="mt-2 text-sm font-black">{profile?.email ?? '--'}</p>
          </StickyNote>
        }
      />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_420px]">
        <PaperCard className="space-y-6 bg-white/92">
          <div className="flex items-center gap-4">
            {profile?.avatarUrl ? (
              <img
                alt={profile.fullName}
                className="h-20 w-20 rounded-full border-2 border-[color:var(--line)]/25 object-cover"
                src={profile.avatarUrl}
              />
            ) : (
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[color:var(--yellow)]/72 text-2xl font-black text-[color:var(--ink)]">
                {profile?.fullName?.charAt(0).toUpperCase() ?? '?'}
              </div>
            )}
            <div>
              <h2 className="text-3xl font-black">{profile?.fullName ?? 'Student'}</h2>
              <p className="mt-1 text-sm text-[color:var(--ink)]/72">{profile?.email}</p>
            </div>
          </div>

          <form className="space-y-5" onSubmit={onSubmitProfile}>
            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <label className={labelClassName} htmlFor="profile-fullName">
                  Họ và tên
                </label>
                <input
                  id="profile-fullName"
                  className={inputClassName}
                  {...profileForm.register('fullName')}
                />
                {profileForm.formState.errors.fullName ? (
                  <p className="mt-2 text-sm text-rose-600">
                    {profileForm.formState.errors.fullName.message}
                  </p>
                ) : null}
              </div>

              <div>
                <label className={labelClassName} htmlFor="profile-level">
                  Level
                </label>
                <input
                  id="profile-level"
                  className={inputClassName}
                  placeholder="A1, A2, B1..."
                  {...profileForm.register('level')}
                />
                {profileForm.formState.errors.level ? (
                  <p className="mt-2 text-sm text-rose-600">
                    {profileForm.formState.errors.level.message}
                  </p>
                ) : null}
              </div>
            </div>

            <div>
              <label className={labelClassName} htmlFor="profile-avatarUrl">
                Avatar URL
              </label>
              <input
                id="profile-avatarUrl"
                className={inputClassName}
                placeholder="https://example.com/avatar.png"
                {...profileForm.register('avatarUrl')}
              />
              {profileForm.formState.errors.avatarUrl ? (
                <p className="mt-2 text-sm text-rose-600">
                  {profileForm.formState.errors.avatarUrl.message}
                </p>
              ) : null}
            </div>

            <div>
              <label className={labelClassName} htmlFor="profile-dailyGoal">
                Daily goal
              </label>
              <input
                id="profile-dailyGoal"
                className={inputClassName}
                min={0}
                step={1}
                type="number"
                {...profileForm.register('dailyGoal', { valueAsNumber: true })}
              />
              {profileForm.formState.errors.dailyGoal ? (
                <p className="mt-2 text-sm text-rose-600">
                  {profileForm.formState.errors.dailyGoal.message}
                </p>
              ) : null}
            </div>

            <HandDrawnButton className="justify-center" disabled={isUpdating} type="submit">
              {isUpdating ? (
                <>
                  <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
                  Đang lưu hồ sơ...
                </>
              ) : (
                'Lưu hồ sơ'
              )}
            </HandDrawnButton>
          </form>
        </PaperCard>

        <PaperCard className="space-y-6 bg-white/90">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--ink)]/56">
              Đổi mật khẩu
            </p>
            <h2 className="mt-2 text-2xl font-black">Bảo mật tài khoản</h2>
          </div>

          <form className="space-y-5" onSubmit={onSubmitPassword}>
            <div>
              <label className={labelClassName} htmlFor="oldPassword">
                Mật khẩu cũ
              </label>
              <input
                id="oldPassword"
                className={inputClassName}
                type="password"
                {...passwordForm.register('oldPassword')}
              />
              {passwordForm.formState.errors.oldPassword ? (
                <p className="mt-2 text-sm text-rose-600">
                  {passwordForm.formState.errors.oldPassword.message}
                </p>
              ) : null}
            </div>

            <div>
              <label className={labelClassName} htmlFor="newPassword">
                Mật khẩu mới
              </label>
              <input
                id="newPassword"
                className={inputClassName}
                type="password"
                {...passwordForm.register('newPassword')}
              />
              {passwordForm.formState.errors.newPassword ? (
                <p className="mt-2 text-sm text-rose-600">
                  {passwordForm.formState.errors.newPassword.message}
                </p>
              ) : null}
            </div>

            <div>
              <label className={labelClassName} htmlFor="confirmPassword">
                Xác nhận mật khẩu mới
              </label>
              <input
                id="confirmPassword"
                className={inputClassName}
                type="password"
                {...passwordForm.register('confirmPassword')}
              />
              {passwordForm.formState.errors.confirmPassword ? (
                <p className="mt-2 text-sm text-rose-600">
                  {passwordForm.formState.errors.confirmPassword.message}
                </p>
              ) : null}
            </div>

            <HandDrawnButton
              className="justify-center"
              disabled={isChangingPassword}
              type="submit"
            >
              {isChangingPassword ? 'Đang đổi mật khẩu...' : 'Đổi mật khẩu'}
            </HandDrawnButton>
          </form>
        </PaperCard>
      </div>
    </div>
  );
}
