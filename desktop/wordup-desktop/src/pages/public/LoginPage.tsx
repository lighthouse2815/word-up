import { zodResolver } from '@hookform/resolvers/zod';
import { BookOpenText, KeyRound, LoaderCircle, Mail, Sparkles, UserRound } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { z } from 'zod';

import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { HandDrawnButton } from '../../components/common/HandDrawnButton';
import { PaperCard } from '../../components/common/PaperCard';
import { StickyNote } from '../../components/common/StickyNote';
import { useLoginMutation } from '../../features/auth/authApi';
import { loginSuccess } from '../../features/auth/authSlice';
import { getDefaultRouteByRole } from '../../utils/auth-routing';
import { getApiErrorMessage } from '../../utils/api-error';

const loginSchema = z.object({
  email: z.string().email('Email chưa đúng định dạng.'),
  password: z.string().min(1, 'Bạn chưa nhập mật khẩu.'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

const inputClassName =
  'w-full rounded-[20px] border-2 border-[color:var(--line)]/30 bg-white/92 px-4 py-3 text-sm text-[color:var(--ink)] shadow-[var(--shadow-soft)] outline-none transition focus:border-[color:var(--ink)]/45 focus:bg-white focus:ring-4 focus:ring-[color:var(--blue)]/35';

const labelClassName = 'mb-2 block text-sm font-semibold text-[color:var(--ink)]';

export function LoginPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAppSelector((state) => state.auth);
  const [login, { isLoading }] = useLoginMutation();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  if (isAuthenticated && user) {
    return <Navigate to={getDefaultRouteByRole(user.role)} replace />;
  }

  const onSubmit = handleSubmit(async (values) => {
    try {
      const session = await login(values).unwrap();
      dispatch(loginSuccess(session));
      if (session.user.role === 'ADMIN') {
        toast.info(
          'Desktop MVP hiện ưu tiên giao diện học viên. Tài khoản admin sẽ được chuyển vào dashboard student.',
        );
      } else {
        toast.success(`Chào mừng ${session.user.fullName} quay lại WordUp.`);
      }
      navigate(getDefaultRouteByRole(session.user.role), { replace: true });
    } catch (error) {
      toast.error(
        getApiErrorMessage(error, 'Email hoặc mật khẩu chưa đúng. Vui lòng thử lại.'),
      );
    }
  });

  return (
    <div className="notebook-shell">
      <div className="mx-auto flex min-h-screen max-w-6xl items-center px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <div className="grid w-full gap-6 lg:grid-cols-[minmax(0,1.05fr)_460px] lg:gap-8">
          <section className="space-y-6">
            <StickyNote className="inline-flex" tone="yellow">
              <span className="text-xs font-semibold uppercase tracking-[0.24em] text-[color:var(--ink)]/70">
                WordUp Desktop
              </span>
            </StickyNote>

            <div className="space-y-4">
              <h1 className="max-w-xl text-5xl font-black leading-[1.05] text-[color:var(--ink)] sm:text-6xl">
                Học từ vựng tiếng Anh mỗi ngày theo cách dễ thương hơn.
              </h1>
              <p className="max-w-2xl text-base leading-7 text-[color:var(--ink-soft)]">
                WordUp biến việc học thành một cuốn sổ tay nhỏ: nhẹ nhàng, có mục
                tiêu, và đủ vui để bạn muốn quay lại mỗi ngày.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <PaperCard className="space-y-3 bg-[color:var(--yellow)]/80">
                <BookOpenText className="h-7 w-7 text-[color:var(--ink)]" />
                <div>
                  <h2 className="text-lg font-black">Học mỗi ngày</h2>
                  <p className="mt-1 text-sm leading-6 text-[color:var(--ink)]/75">
                    Mỗi buổi học đều gọn, rõ và bám sát mục tiêu của bạn.
                  </p>
                </div>
              </PaperCard>
              <PaperCard className="space-y-3 bg-[color:var(--blue)]/75">
                <Sparkles className="h-7 w-7 text-[color:var(--ink)]" />
                <div>
                  <h2 className="text-lg font-black">Flashcard & Quiz</h2>
                  <p className="mt-1 text-sm leading-6 text-[color:var(--ink)]/75">
                    Ôn tập bằng nhiều nhịp ngắn để nhớ lâu hơn, bớt chán hơn.
                  </p>
                </div>
              </PaperCard>
              <PaperCard className="space-y-3 bg-[color:var(--pink)]/72">
                <UserRound className="h-7 w-7 text-[color:var(--ink)]" />
                <div>
                  <h2 className="text-lg font-black">Tiến độ rõ ràng</h2>
                  <p className="mt-1 text-sm leading-6 text-[color:var(--ink)]/75">
                    Bạn luôn biết mình đang đi tới đâu và cần ôn gì tiếp theo.
                  </p>
                </div>
              </PaperCard>
            </div>
          </section>

          <PaperCard className="relative overflow-hidden border-[color:var(--line)]/45 bg-white/88 p-0">
            <div className="absolute right-6 top-5 h-20 w-20 rotate-6 rounded-full bg-[color:var(--pink)]/35 blur-2xl" />
            <div className="absolute left-6 top-0 h-12 w-28 -rotate-6 rounded-b-[24px] bg-[color:var(--yellow)]/75 opacity-90" />

            <div className="relative space-y-6 p-6 sm:p-8">
              <div className="space-y-3">
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[color:var(--ink)]/55">
                  Welcome Back
                </p>
                <div>
                  <h2 className="text-3xl font-black">Đăng nhập WordUp</h2>
                  <p className="mt-2 text-sm leading-6 text-[color:var(--ink-soft)]">
                    Bản desktop student app kết nối trực tiếp với backend WordUp của bạn.
                  </p>
                </div>
              </div>

              <form className="space-y-5" onSubmit={onSubmit}>
                <div>
                  <label className={labelClassName} htmlFor="email">
                    Email
                  </label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[color:var(--ink)]/45" />
                    <input
                      id="email"
                      autoComplete="email"
                      className={`${inputClassName} pl-11`}
                      placeholder="student@example.com"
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
                      autoComplete="current-password"
                      className={`${inputClassName} pl-11`}
                      placeholder="Nhập mật khẩu của bạn"
                      {...register('password')}
                    />
                  </div>
                  {errors.password ? (
                    <p className="mt-2 text-sm text-rose-600">{errors.password.message}</p>
                  ) : null}
                </div>

                <div className="flex items-center justify-between gap-4 text-sm">
                  <Link className="font-semibold text-[color:var(--ink)] underline-offset-4 hover:underline" to="/forgot-password">
                    Quên mật khẩu?
                  </Link>
                  <Link className="text-[color:var(--ink-soft)] underline-offset-4 hover:text-[color:var(--ink)] hover:underline" to="/register">
                    Chưa có tài khoản?
                  </Link>
                </div>

                <HandDrawnButton className="w-full justify-center" disabled={isLoading} type="submit">
                  {isLoading ? (
                    <>
                      <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
                      Đang đăng nhập...
                    </>
                  ) : (
                    'Đăng nhập'
                  )}
                </HandDrawnButton>
              </form>

              <div className="grid gap-3 sm:grid-cols-2">
                <StickyNote tone="green">
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[color:var(--ink)]/60">
                    Student Seed
                  </p>
                  <p className="mt-2 text-sm font-semibold text-[color:var(--ink)]">
                    student@example.com
                  </p>
                  <p className="text-sm text-[color:var(--ink)]/72">123456</p>
                </StickyNote>
                <StickyNote tone="blue">
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[color:var(--ink)]/60">
                    Admin Seed
                  </p>
                  <p className="mt-2 text-sm font-semibold text-[color:var(--ink)]">
                    admin@wordup.local
                  </p>
                  <p className="text-sm text-[color:var(--ink)]/72">Admin123!</p>
                </StickyNote>
              </div>
            </div>
          </PaperCard>
        </div>
      </div>
    </div>
  );
}
