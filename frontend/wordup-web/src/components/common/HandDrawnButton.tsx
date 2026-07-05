import { cva, type VariantProps } from 'class-variance-authority';
import { forwardRef, type ButtonHTMLAttributes } from 'react';

import { cn } from '../../utils/cn';

const buttonVariants = cva(
  'inline-flex items-center justify-center rounded-full border-2 font-semibold shadow-[var(--shadow-button)] transition-all duration-200 ease-[var(--ease-bounce)] hover:-translate-y-0.5 hover:shadow-[0_14px_26px_rgb(29_52_79_/_0.16)] active:translate-y-0 active:shadow-[0_6px_14px_rgb(29_52_79_/_0.12)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[color:var(--blue)]/40 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 disabled:hover:shadow-[var(--shadow-button)]',
  {
    variants: {
      variant: {
        primary:
          'border-[color:var(--ink)] bg-[color:var(--ink)] px-5 py-3 text-[color:var(--paper)] hover:bg-[color:var(--ink)]/92',
        secondary:
          'border-[color:var(--line)] bg-[color:var(--surface-strong)] px-5 py-3 text-[color:var(--ink)] hover:bg-[color:var(--surface)]',
        accent:
          'border-[color:var(--line)] bg-[color:var(--yellow)] px-5 py-3 text-[color:var(--ink)] hover:bg-[color:var(--yellow)]/88',
      },
      size: {
        default: 'text-sm',
        icon: 'h-11 w-11 text-sm',
        compact: 'px-4 py-2 text-xs',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'default',
    },
  },
);

type HandDrawnButtonProps = ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof buttonVariants>;

export const HandDrawnButton = forwardRef<HTMLButtonElement, HandDrawnButtonProps>(
  ({ className, variant, size, type = 'button', ...props }, ref) => {
    return (
      <button
        ref={ref}
        type={type}
        className={cn(buttonVariants({ variant, size }), className)}
        {...props}
      />
    );
  },
);

HandDrawnButton.displayName = 'HandDrawnButton';
