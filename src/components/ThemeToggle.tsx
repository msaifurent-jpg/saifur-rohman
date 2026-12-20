import React from 'react';
import { Moon, Sun } from 'lucide-react';

interface ThemeToggleProps {
  isDark: boolean;
  onToggle: () => void;
  className?: string;
}

export const ThemeToggle: React.FC<ThemeToggleProps> = ({
  isDark,
  onToggle,
  className = '',
}) => {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={isDark ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
      aria-pressed={isDark}
      className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-white/80 bg-white/75 px-3.5 py-2 text-xs font-medium text-zinc-700 whitespace-nowrap shrink-0 backdrop-blur-sm transition-colors duration-150 hover:border-slate-300 hover:bg-white hover:text-zinc-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-2 dark:border-white/15 dark:bg-[#15222E]/80 dark:text-zinc-200 dark:hover:border-white/25 dark:hover:bg-[#1B2B3A] dark:hover:text-zinc-50 dark:focus-visible:ring-zinc-100 dark:focus-visible:ring-offset-[#0B1319] ${className}`}
    >
      {isDark ? (
        <>
          <Sun className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Mode Terang</span>
        </>
      ) : (
        <>
          <Moon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Mode Gelap</span>
        </>
      )}
    </button>
  );
};
