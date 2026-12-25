import { Moon, Sun } from 'lucide-react';

export type ThemeMode = 'light' | 'dark';

interface ThemeToggleButtonProps {
  theme: ThemeMode;
  onToggle: () => void;
  variant?: 'workspace' | 'header-dark';
  compactOnMobile?: boolean;
}

export function ThemeToggleButton({
  theme,
  onToggle,
  variant = 'workspace',
  compactOnMobile = false,
}: ThemeToggleButtonProps) {
  const isDark = theme === 'dark';
  const nextLabel = isDark ? 'Klasik Krem' : 'Mode Gelap';
  const ariaLabel = isDark
    ? 'Ganti ke tema Klasik Krem'
    : 'Ganti ke Mode Gelap untuk kenyamanan malam hari';

  if (variant === 'header-dark') {
    return (
      <button
        type="button"
        onClick={onToggle}
        aria-pressed={isDark}
        aria-label={ariaLabel}
        title={ariaLabel}
        className="inline-flex h-8 items-center gap-1.5 rounded-full border border-[#facc15]/35 bg-[#071e44]/65 px-3 text-[11.5px] font-bold text-[#facc15] transition-colors hover:border-[#facc15] hover:bg-[#133b7a] hover:text-white whitespace-nowrap shrink-0"
      >
        {isDark ? (
          <Sun className="h-3.5 w-3.5 text-[#facc15] shrink-0" aria-hidden="true" />
        ) : (
          <Moon className="h-3.5 w-3.5 text-[#facc15] shrink-0" aria-hidden="true" />
        )}
        <span className={compactOnMobile ? 'hidden sm:inline' : ''}>{nextLabel}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={isDark}
      aria-label={ariaLabel}
      title={ariaLabel}
      className="inline-flex h-8 items-center gap-1.5 rounded-full border border-[#c6d9f1] bg-white px-3 text-[11.5px] font-bold text-[#c8102e] transition-colors hover:border-[#e6c656] hover:bg-[#fef9c3] dark:border-[#21447a] dark:bg-[#132b54] dark:text-[#edf3fc] dark:hover:border-[#facc15]/45 dark:hover:bg-[#1b3664] whitespace-nowrap shrink-0"
    >
      {isDark ? (
        <Sun className="h-3.5 w-3.5 text-[#facc15] shrink-0" aria-hidden="true" />
      ) : (
        <Moon className="h-3.5 w-3.5 text-[#8a6100] shrink-0" aria-hidden="true" />
      )}
      <span className={compactOnMobile ? 'hidden sm:inline' : ''}>{nextLabel}</span>
    </button>
  );
}
