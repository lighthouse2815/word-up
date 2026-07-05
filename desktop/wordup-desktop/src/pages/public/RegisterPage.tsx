import { zodResolver } from '@hookform/resolvers/zod';
import { KeyRound, LoaderCircle, Mail, NotebookPen, UserRound } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { z } from 'zod';

import { useAppSelector } from '../../app/hooks';
import { HandDrawnButton } from '../../components/common/HandDrawnButton';
import { PaperCard } from '../../components/common/PaperCard';
import { StickyNote } from '../../components/common/StickyNote';
import { useRegisterMutation } from '../../features/auth/authApi';
import { getDefaultRouteByRole } from '../../utils/auth-routing';
import { getApiErrorMessage } from '../../utils/api-error';

const registerSchema = z
  .object({
    fullName: z.string().trim().min(1, 'Bạn chưa nhập họ tên.'),
    email: z.string().email('Email chưa đúng định dạng.'),
    password: z.string().min(6, 'Mật khẩu cần ít nhất 6 ký tự.'),
    confirmPassword: z.string().min(1, 'Bạn cần xác nhận mật khẩu.'),
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: 'Mật khẩu xác nhận chưa khớp.',
    path: ['confirmPassword'],
  });

type RegisterFormValues = z.infer<typeof registerSchema>;

const inputClassName =
  'w-full rounded-[20px] border-2 border-[color:var(--line)]/30 bg-white/90 px-4 py-3 text-sm text-[color:var(--ink)] outline-none transition focus:border-[color:var(--ink)]/45 focus:ring-4 focus:ring-[color:var(--pink)]/35';

const labelClassName = 'mb-2 block text-sm font-semibold text-[color:var(--ink)]';

export function RegisterPage() {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAppSelector((state) => state.auth);
  const [registerUser, { isLoading }] = useRegisterMutation();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  if (isAuthenticated && user) {
    return <Navigate to={getDefaultRouteByRole(user.role)} replace />;
  }

  const onSubmit = handleSubmit(async (values) => {
    try {
      await registerUser({
        fullName: values.fullName,
        email: values.email,
        password: values.password,
      }).unwrap();

      toast.success('Đăng ký thành công. Bạn có thể đăng nhập ngay bây giờ.');
      navigate('/login', {
        replace: true,
        state: {
          registeredEmail: values.email,
        },
      });
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Không thể tạo tài khoản lúc này.'));
    }
  });

  return (
    <div className="notebook-shell">
      <div className="mx-auto flex min-h-screen max-w-6xl items-center px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid w-full gap-8 lg:grid-cols-[420px_minmax(0,1fr)]">
          <PaperCard className="space-y-6 bg-[color:var(--blue)]/35">
            <StickyNote className="inline-flex" tone="yellow">
              <span className="text-xs font-semibold uppercase tracking-[0.24em] text-[color:var(--ink)]/70">
                Join WordUp
              </span>
            </StickyNote>

            <div className="space-y-3">
              <h1 className="text-4xl font-black leading-tight">Tạo tài khoản mới</h1>
              <p className="text-sm leading-7 text-[color:var(--ink-soft)]">
                Bắt đầu hành trình học từ vựng với flashcard, quiz và tiến độ rõ ràng mỗi
                ngày.
              </p>
            </div>

            <div className="grid gap-3">
              <StickyNote tone="pink">
                <p className="text-sm font-semibold">1. Tạo tài khoản student</p>
                <p className="mt-1 text-sm text-[color:var(--ink)]/72">
                  Mọi tài khoản đăng ký từ frontend sẽ là `STUDENT`.
                </p>
              </StickyNote>
              <StickyNote tone="green">
                <p className="text-sm font-semibold">2. Đăng nhập sau khi tạo xong</p>
                <p className="mt-1 text-sm text-[color:var(--ink)]/72">
                  WordUp sẽ chuyển bạn về trang đăng nhập sau khi đăng ký thành công.
                </p>
              </StickyNote>
            </div>
          </PaperCard>

          <PaperCard className="relative overflow-hidden border-[color:var(--line)]/45 bg-white/90 p-0">
            <div className="absolute right-8 top-0 h-16 w-28 rotate-[8deg] rounded-b-[28px] bg-[color:var(--pink)]/75" />
            <div className="relative space-y-6 p-6 sm:p-8">
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[color:var(--ink)]/55">
                  Register
                </p>
                <h2 className="text-3xl font-black">Tạo sổ học WordUp của bạn</h2>
                <p className="text-sm leading-6 text-[color:var(--ink-soft)]">
                  Chỉ mất một phút để bắt đầu lưu từ mới, ôn tập và theo dõi tiến độ.
                </p>
              </div>

              <form className="grid gap-5 md:grid-cols-2" onSubmit={onSubmit}>
                <div className="md:col-span-2">
                  <label className={labelClassName} htmlFor="fullName">
                    Họ và tên
                  </label>
                  <div className="relative">
                    <UserRound className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[color:var(--ink)]/45" />
                    <input
                      id="fullName"
                      autoComplete="name"
                      className={`${inputClassName} pl-11`}
                      placeholder="Linh Demo"
                      {...register('fullName')}
                    />
                  </div>
                  {errors.fullName ? (
                    <p className="mt-2 text-sm text-rose-600">{errors.fullName.message}</p>
                  ) : null}
                </div>

                <div className="md:col-span-2">
                  <label className={labelClassName} htmlFor="email">
                    Email
                  </label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[color:var(--ink)]/45" />
                    <input
                      id="email"
                      autoComplete="email"
                      className={`${inputClassName} pl-11`}
                      placeholder="you@example.com"
                      {...register('email')}
                    />
                  </div>
                  {errors.email ? (
                    <p className="mt-2 text-sm text-rose-600">{errors.email.message}</p>
                  ) : null}
                </div>

                <div>
                  <label className={labelClassName} htmlFor="password">
                    Mật khẩu
                  </label>
                  <div className="relative">
                    <KeyRound className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[color:var(--ink)]/45" />
                    <input
                      id="password"
                      type="password"
                      autoComplete="new-password"
                      className={`${inputClassName} pl-11`}
                      placeholder="Ít nhất 6 ký tự"
                      {...register('password')}
                    />
                  </div>
                  {errors.password ? (
                    <p className="mt-2 text-sm text-rose-600">{errors.password.message}</p>
                  ) : null}
                </div>

                <div>
                  <label className={labelClassName} htmlFor="confirmPassword">
                    Xác nhận mật khẩu
                  </label>
                  <div className="relative">
                    <NotebookPen className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[color:var(--ink)]/45" />
                    <input
                      id="confirmPassword"
                      type="password"
                      autoComplete="new-password"
                      className={`${inputClassName} pl-11`}
                      placeholder="Nhập lại mật khẩu"
                      {...register('confirmPassword')}
                    />
                  </div>
                  {errors.confirmPassword ? (
                    <p className="mt-2 text-sm text-rose-600">
                      {errors.confirmPassword.message}
                    </p>
                  ) : null}
                </div>

                <div className="flex flex-col gap-3 md:col-span-2 md:flex-row md:items-center md:justify-between">
                  <Link
                    className="text-sm font-semibold text-[color:var(--ink)] underline-offset-4 hover:underline"
                    to="/login"
                  >
                    Đã có tài khoản? Đăng nhập
                  </Link>
                  <HandDrawnButton disabled={isLoading} type="submit">
                    {isLoading ? (
                      <>
                        <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
                        Đang tạo tài khoản...
                      </>
                    ) : (
                      'Tạo tài khoản'
                    )}
                  </HandDrawnButton>
                </div>
              </form>
            </div>
          </PaperCard>
        </div>
      </div>
    </div>
  );
}
