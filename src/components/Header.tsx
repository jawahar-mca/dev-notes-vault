import { type RefObject } from 'react';
import {
  Code2,
  Menu,
  Moon,
  Plus,
  Search,
  Sun,
  Upload,
  X,
} from 'lucide-react';
import type { ThemeMode } from '../types';

interface HeaderProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  searchInputRef: RefObject<HTMLInputElement>;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onOpenNewNote: () => void;
  onOpenSync: () => void;
  onResetFilters: () => void;
  onToggleMobileMenu: () => void;
}

export function Header({
  searchQuery,
  onSearchChange,
  searchInputRef,
  theme,
  onToggleTheme,
  onOpenNewNote,
  onOpenSync,
  onResetFilters,
  onToggleMobileMenu,
}: HeaderProps) {
  const isMac =
    typeof navigator !== 'undefined' &&
    /Mac|iPhone|iPad/i.test(navigator.platform || navigator.userAgent || '');

  return (
    <header className="sticky top-0 z-40 flex flex-wrap items-center gap-3 border-b border-slate-200 bg-white/95 px-4 py-2.5 backdrop-blur dark:border-[#2c3543] dark:bg-[#161b22]/95">
      <button
        type="button"
        onClick={onToggleMobileMenu}
        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 lg:hidden dark:border-[#2c3543] dark:text-slate-300 dark:hover:bg-[#1f2631]"
        aria-label="Toggle filters"
      >
        <Menu className="h-4 w-4" />
      </button>

      <button
        type="button"
        onClick={onResetFilters}
        className="flex items-center gap-2.5 text-left"
      >
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-pink-500 text-white shadow-md shadow-orange-500/25">
          <Code2 className="h-5 w-5" />
        </span>
        <span className="leading-tight">
          <span className="block text-[15px] font-bold tracking-tight">
            DevNotes Vault
          </span>
          <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Cheat-Sheets &amp; Snippets
          </span>
        </span>
      </button>

      <div className="relative min-w-[200px] max-w-xl flex-1">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          ref={searchInputRef}
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Fuzzy search commands, snippets, tags, gotchas..."
          className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-20 text-sm outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 dark:border-[#2c3543] dark:bg-[#0d1117] dark:text-slate-100"
        />
        <div className="absolute right-2.5 top-1/2 flex -translate-y-1/2 items-center gap-1">
          {searchQuery && (
            <button
              type="button"
              onClick={() => {
                onSearchChange('');
                searchInputRef.current?.focus();
              }}
              className="rounded p-0.5 text-slate-400 hover:bg-slate-200 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              aria-label="Clear search"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
          <kbd className="hidden rounded border border-slate-300 bg-white px-1.5 py-0.5 font-mono text-[10px] text-slate-500 sm:inline dark:border-[#3d4859] dark:bg-[#161b22] dark:text-slate-400">
            /
          </kbd>
          <kbd className="hidden rounded border border-slate-300 bg-white px-1.5 py-0.5 font-mono text-[10px] text-slate-500 sm:inline dark:border-[#3d4859] dark:bg-[#161b22] dark:text-slate-400">
            {isMac ? '⌘K' : 'Ctrl+K'}
          </kbd>
        </div>
      </div>

      <div className="ml-auto flex items-center gap-2">
        <button
          type="button"
          onClick={onOpenSync}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-[#2c3543] dark:bg-[#1f2631] dark:text-slate-200 dark:hover:bg-[#27303d]"
        >
          <Upload className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Data &amp; Sync</span>
        </button>

        <button
          type="button"
          onClick={onToggleTheme}
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-50 dark:border-[#2c3543] dark:bg-[#1f2631] dark:text-slate-200 dark:hover:bg-[#27303d]"
          aria-label="Toggle theme"
          title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {theme === 'dark' ? (
            <Sun className="h-4 w-4" />
          ) : (
            <Moon className="h-4 w-4" />
          )}
        </button>

        <button
          type="button"
          onClick={onOpenNewNote}
          className="inline-flex items-center gap-1.5 rounded-lg bg-orange-500 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-orange-600"
        >
          <Plus className="h-4 w-4" />
          <span>New Note</span>
        </button>
      </div>
    </header>
  );
}
