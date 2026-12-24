import { Search } from 'lucide-react';

interface EmptyStateProps {
  onClearFilters: () => void;
  onAddNote: () => void;
}

export function EmptyState({ onClearFilters, onAddNote }: EmptyStateProps) {
  return (
    <div className="col-span-full flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center dark:border-[#3d4859] dark:bg-[#161b22]">
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400 dark:bg-[#0d1117]">
        <Search className="h-5 w-5" />
      </div>
      <h3 className="text-base font-bold">No matching notes found</h3>
      <p className="mt-1 max-w-sm text-sm text-slate-500 dark:text-slate-400">
        Try a different search term, clear your active filters, or add a new cheat-sheet.
      </p>
      <div className="mt-5 flex gap-2">
        <button
          type="button"
          onClick={onClearFilters}
          className="rounded-lg border border-slate-300 px-3.5 py-2 text-xs font-semibold hover:bg-slate-50 dark:border-[#2c3543] dark:hover:bg-[#1f2631]"
        >
          Clear Filters
        </button>
        <button
          type="button"
          onClick={onAddNote}
          className="rounded-lg bg-orange-500 px-3.5 py-2 text-xs font-semibold text-white hover:bg-orange-600"
        >
          New Note
        </button>
      </div>
    </div>
  );
}
