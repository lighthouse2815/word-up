import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, Mail, Sparkles } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { z } from 'zod';

import { HandDrawnButton } from '../../components/common/HandDrawnButton';
import { PaperCard } from '../../components/common/PaperCard';
import { StickyNote } from '../../components/common/StickyNote';

const forgotPasswordSchema = z.object({
  email: z.string().email('Email chưa đúng định dạng.'),
});

type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>;

const inputClassName =
  'w-full rounded-[20px] border-2 border-[color:var(--line)]/30 bg-white/90 px-4 py-3 text-sm text-[color:var(--ink)] outline-none transition focus:border-[color:var(--ink)]/45 focus:ring-4 focus:ring-[color:var(--yellow)]/35';

export function ForgotPasswordPage() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: '',
    },
  });

  const onSubmit = handleSubmit(() => {
    toast.success('Chức năng đặt lại mật khẩu sẽ được bổ sung sau.');
  });

  return (
    <div className="notebook-shell">
      <div className="mx-auto flex min-h-screen max-w-4xl items-center px-4 py-10 sm:px-6 lg:px-8">
        <PaperCard className="mx-auto w-full max-w-2xl space-y-6 bg-white/90">
          <StickyNote className="inline-flex" tone="blue">
            <span className="text-xs font-semibold uppercase tracking-[0.24em] text-[color:var(--ink)]/70">
              Forgot Password
            </span>
          </StickyNote>

          <div className="space-y-3">
            <h1 className="text-4xl font-black">Quên mật khẩu?</h1>
            <p className="text-sm leading-7 text-[color:var(--ink-soft)]">
              Nhập email của bạn để giữ chỗ cho luồng đặt lại mật khẩu sau này.
            </p>
          </div>

          <form className="space-y-5" onSubmit={onSubmit}>
            <div>
              <label className="mb-2 block text-sm font-semibold text-[color:var(--ink)]" htmlFor="email">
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

            <StickyNote tone="yellow">
              <div className="flex items-start gap-3">
                <Sparkles className="mt-0.5 h-4 w-4 shrink-0" />
                <p className="text-sm leading-6 text-[color:var(--ink)]/80">
                  Chức năng đặt lại mật khẩu sẽ được bổ sung sau.
                </p>
              </div>
            </StickyNote>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <Link
                className="inline-flex items-center gap-2 text-sm font-semibold text-[color:var(--ink)] underline-offset-4 hover:underline"
                to="/login"
              >
                <ArrowLeft className="h-4 w-4" />
                Quay lại đăng nhập
              </Link>
              <HandDrawnButton type="submit" variant="accent">
                Gửi email nhắc lại
              </HandDrawnButton>
            </div>
          </form>
        </PaperCard>
      </div>
    </div>
  );
}
