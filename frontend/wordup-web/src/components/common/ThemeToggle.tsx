import { MoonStar, SunMedium } from 'lucide-react';

import { useTheme, type ThemeMode } from '../../app/theme';
import { cn } from '../../utils/cn';

const themeOptions: Array<{
  value: ThemeMode;
  label: string;
  icon: typeof SunMedium;
}> = [
  { value: 'light', label: 'Sáng', icon: SunMedium },
  { value: 'dark', label: 'Tối', icon: MoonStar },
];

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();

  return (
    <div className="fixed bottom-4 right-4 z-[70] rounded-full border border-[color:var(--line)]/28 bg-[color:var(--surface-strong)] px-1.5 py-1.5 shadow-[var(--shadow-card)] backdrop-blur-xl sm:bottom-5 sm:right-5">
      <div
        aria-label="Chon giao dien sang hoac toi"
        className="flex items-center gap-1"
        role="group"
      >
        {themeOptions.map((option) => {
          const Icon = option.icon;
          const isActive = option.value === theme;

          return (
            <button
              key={option.value}
              aria-pressed={isActive}
              className={cn(
                'inline-flex items-center gap-2 rounded-full px-3 py-2 text-xs font-semibold text-[color:var(--ink)]/72 transition-all duration-200 ease-[var(--ease-bounce)] hover:-translate-y-0.5 hover:text-[color:var(--ink)]',
                isActive &&
                  'border border-[color:var(--line)]/18 bg-[color:var(--paper-deep)] text-[color:var(--ink)] shadow-[var(--shadow-soft)]',
              )}
              onClick={() => setTheme(option.value)}
              type="button"
            >
              <Icon className="h-4 w-4" />
              <span>{option.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
