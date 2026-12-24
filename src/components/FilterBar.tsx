import { Star, FileText, X } from 'lucide-react';
import type { FilterState, LanguageItem, NoteItem } from '../types';

interface FilterBarProps {
  notes: NoteItem[];
  languages: LanguageItem[];
  filters: FilterState;
  onUpdateFilters: (patch: Partial<FilterState>) => void;
  onAddLanguagePrompt: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function FilterBar({
  notes,
  languages,
  filters,
  onUpdateFilters,
  onAddLanguagePrompt,
  mobileOpen,
  onCloseMobile,
}: FilterBarProps) {
  const pinnedCount = notes.filter((note) => note.pinned).length;
  const countsByLang = notes.reduce<Record<string, number>>((acc, note) => {
    acc[note.language] = (acc[note.language] ?? 0) + 1;
    return acc;
  }, {});

  const selectLanguage = (lang: string) => {
    onUpdateFilters({ selectedLanguage: lang, view: 'all' });
    onCloseMobile();
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={`fixed bottom-0 left-0 top-0 z-50 flex w-64 flex-col gap-6 overflow-y-auto border-r border-slate-200 bg-white p-4 transition-transform lg:static lg:z-auto lg:translate-x-0 dark:border-[#2c3543] dark:bg-[#161b22] ${
          mobileOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between lg:hidden">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Filters
          </span>
          <button
            type="button"
            onClick={onCloseMobile}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-[#1f2631]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div>
          <h3 className="mb-2 px-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Views
          </h3>
          <div className="flex flex-col gap-1">
            <button
              type="button"
              onClick={() => {
                onUpdateFilters({ view: 'all', selectedLanguage: 'ALL' });
                onCloseMobile();
              }}
              className={`flex items-center justify-between rounded-lg px-2.5 py-1.5 text-sm font-medium transition ${
                filters.view === 'all' && filters.selectedLanguage === 'ALL'
                  ? 'bg-orange-500/15 text-orange-600 dark:text-orange-400'
                  : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-[#1f2631]'
              }`}
            >
              <span className="flex items-center gap-2">
                <FileText className="h-4 w-4" />
                All Notes
              </span>
              <span className="rounded-full bg-slate-100 px-2 py-0.5 font-mono text-[11px] dark:bg-[#0d1117]">
                {notes.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                onUpdateFilters({ view: 'pinned' });
                onCloseMobile();
              }}
              className={`flex items-center justify-between rounded-lg px-2.5 py-1.5 text-sm font-medium transition ${
                filters.view === 'pinned'
                  ? 'bg-orange-500/15 text-orange-600 dark:text-orange-400'
                  : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-[#1f2631]'
              }`}
            >
              <span className="flex items-center gap-2">
                <Star className="h-4 w-4" />
                Pinned
              </span>
              <span className="rounded-full bg-slate-100 px-2 py-0.5 font-mono text-[11px] dark:bg-[#0d1117]">
                {pinnedCount}
              </span>
            </button>
          </div>
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between px-2">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Languages
            </h3>
            <button
              type="button"
              onClick={onAddLanguagePrompt}
              className="rounded px-1.5 py-0.5 text-[11px] font-semibold text-orange-500 hover:bg-orange-500/10"
            >
              + Add
            </button>
          </div>

          <div className="flex flex-col gap-0.5">
            <button
              type="button"
              onClick={() => selectLanguage('ALL')}
              className={`flex items-center justify-between rounded-lg px-2.5 py-1.5 text-sm font-medium transition ${
                filters.selectedLanguage === 'ALL' && filters.view === 'all'
                  ? 'bg-orange-500/15 text-orange-600 dark:text-orange-400'
                  : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-[#1f2631]'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <span className="h-2.5 w-2.5 rounded-full bg-slate-400" />
                All Languages
              </span>
              <span className="rounded-full bg-slate-100 px-2 py-0.5 font-mono text-[11px] dark:bg-[#0d1117]">
                {notes.length}
              </span>
            </button>

            {languages.map((lang) => {
              const active = filters.selectedLanguage === lang.name;
              const count = countsByLang[lang.name] ?? 0;
              return (
                <button
                  key={lang.name}
                  type="button"
                  onClick={() => selectLanguage(lang.name)}
                  className={`flex items-center justify-between rounded-lg px-2.5 py-1.5 text-sm font-medium transition ${
                    active
                      ? 'bg-orange-500/15 text-orange-600 dark:text-orange-400'
                      : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-[#1f2631]'
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: lang.color }}
                    />
                    <span className="truncate">{lang.name}</span>
                  </span>
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 font-mono text-[11px] dark:bg-[#0d1117]">
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-auto border-t border-slate-200 pt-3 text-[11.5px] text-slate-500 dark:border-[#2c3543] dark:text-slate-400">
          <div className="mb-1.5 flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 dark:border-[#2c3543] dark:bg-[#0d1117]">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            <span>Saved locally • {notes.length} notes</span>
          </div>
          <p className="px-1">
            Press <kbd className="rounded border border-slate-300 px-1 font-mono text-[10px] dark:border-[#3d4859]">/</kbd> or{' '}
            <kbd className="rounded border border-slate-300 px-1 font-mono text-[10px] dark:border-[#3d4859]">Cmd+K</kbd> to search
          </p>
        </div>
      </aside>
    </>
  );
}
