import { useCallback, useMemo, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { EmptyState } from './components/EmptyState';
import { FilterBar } from './components/FilterBar';
import { Header } from './components/Header';
import { NoteCard } from './components/NoteCard';
import { NoteModal } from './components/NoteModal';
import { SyncModal } from './components/SyncModal';
import { useClipboard } from './hooks/useClipboard';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import { useTheme } from './hooks/useTheme';
import { useVault } from './hooks/useVault';
import { createNoteSearchIndex, searchNotes } from './lib/search';
import type { FilterState, NoteItem, SortOption } from './types';

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const { copiedKey, copy } = useClipboard();
  const {
    notes,
    languages,
    categories,
    getLanguageColor,
    addLanguage,
    addCategory,
    saveNote,
    deleteNote,
    togglePin,
    buildPayload,
    importPayload,
    resetToStarterData,
  } = useVault();

  const [filters, setFilters] = useState<FilterState>({
    searchQuery: '',
    view: 'all',
    selectedLanguage: 'ALL',
    selectedCategory: 'ALL',
    selectedTag: null,
    sortBy: 'pinned',
  });

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [noteModalOpen, setNoteModalOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<NoteItem | null>(null);
  const [syncModalOpen, setSyncModalOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((current) => (current === message ? null : current));
    }, 2200);
  }, []);

  const updateFilters = useCallback((patch: Partial<FilterState>) => {
    setFilters((prev) => ({ ...prev, ...patch }));
  }, []);

  const resetFilters = useCallback(() => {
    setFilters((prev) => ({
      ...prev,
      searchQuery: '',
      view: 'all',
      selectedLanguage: 'ALL',
      selectedCategory: 'ALL',
      selectedTag: null,
    }));
  }, []);

  useKeyboardShortcuts({
    onFocusSearch: () => {
      searchInputRef.current?.focus();
      searchInputRef.current?.select();
    },
    onEscape: () => {
      if (noteModalOpen) setNoteModalOpen(false);
      else if (syncModalOpen) setSyncModalOpen(false);
      else if (filters.searchQuery) updateFilters({ searchQuery: '' });
    },
  });

  const searchIndex = useMemo(() => createNoteSearchIndex(notes), [notes]);

  const filteredNotes = useMemo(() => {
    const matched = searchNotes(searchIndex, notes, filters.searchQuery);
    const narrowed = matched.filter((note) => {
      if (filters.view === 'pinned' && !note.pinned) return false;
      if (
        filters.selectedLanguage !== 'ALL' &&
        note.language !== filters.selectedLanguage
      ) {
        return false;
      }
      if (
        filters.selectedCategory !== 'ALL' &&
        note.category !== filters.selectedCategory
      ) {
        return false;
      }
      if (
        filters.selectedTag &&
        !note.tags
          .map((t) => t.toLowerCase())
          .includes(filters.selectedTag.toLowerCase())
      ) {
        return false;
      }
      return true;
    });

    if (filters.searchQuery.trim()) {
      return narrowed;
    }

    return [...narrowed].sort((a, b) => {
      if (filters.sortBy === 'pinned') {
        if (Boolean(b.pinned) !== Boolean(a.pinned)) {
          return b.pinned ? 1 : -1;
        }
        return b.updatedAt.localeCompare(a.updatedAt);
      }
      if (filters.sortBy === 'updated') {
        return b.updatedAt.localeCompare(a.updatedAt);
      }
      if (filters.sortBy === 'title') {
        return a.title.localeCompare(b.title);
      }
      return a.language.localeCompare(b.language) || a.title.localeCompare(b.title);
    });
  }, [searchIndex, notes, filters]);

  const handleCopy = async (text: string, key: string) => {
    const ok = await copy(text, key);
    if (ok) showToast('Copied to clipboard');
  };

  const handleAddLanguageSidebar = () => {
    setEditingNote(null);
    setNoteModalOpen(true);
  };

  const handleDeleteNote = (note: NoteItem) => {
    deleteNote(note.id);
    showToast(`Deleted "${note.title}"`);
  };

  return (
    <div className="min-h-screen">
      <Header
        searchQuery={filters.searchQuery}
        onSearchChange={(value) => updateFilters({ searchQuery: value })}
        searchInputRef={searchInputRef}
        theme={theme}
        onToggleTheme={toggleTheme}
        onOpenNewNote={() => {
          setEditingNote(null);
          setNoteModalOpen(true);
        }}
        onOpenSync={() => setSyncModalOpen(true)}
        onResetFilters={resetFilters}
        onToggleMobileMenu={() => setMobileMenuOpen((v) => !v)}
      />

      <div className="flex min-h-[calc(100vh-61px)]">
        <FilterBar
          notes={notes}
          languages={languages}
          filters={filters}
          onUpdateFilters={updateFilters}
          onAddLanguagePrompt={handleAddLanguageSidebar}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />

        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-medium text-slate-600 dark:text-slate-400">
                Showing {filteredNotes.length} of {notes.length} notes
              </span>
              {filters.selectedTag && (
                <span className="inline-flex items-center gap-1 rounded-full border border-orange-500/40 bg-orange-500/10 px-2.5 py-0.5 text-xs font-semibold text-orange-500">
                  #{filters.selectedTag}
                  <button
                    type="button"
                    onClick={() => updateFilters({ selectedTag: null })}
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <label
                htmlFor="sort-select"
                className="text-xs text-slate-500 dark:text-slate-400"
              >
                Sort:
              </label>
              <select
                id="sort-select"
                value={filters.sortBy}
                onChange={(e) =>
                  updateFilters({ sortBy: e.target.value as SortOption })
                }
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium outline-none dark:border-[#2c3543] dark:bg-[#161b22]"
              >
                <option value="pinned">Pinned first</option>
                <option value="updated">Recently updated</option>
                <option value="title">Title (A–Z)</option>
                <option value="language">Language</option>
              </select>
            </div>
          </div>

          <div className="mb-4 flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => updateFilters({ selectedCategory: 'ALL' })}
              className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                filters.selectedCategory === 'ALL'
                  ? 'border-slate-900 bg-slate-900 text-white dark:border-slate-100 dark:bg-slate-100 dark:text-slate-900'
                  : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 dark:border-[#2c3543] dark:bg-[#161b22] dark:text-slate-300'
              }`}
            >
              All Categories
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => updateFilters({ selectedCategory: cat })}
                className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                  filters.selectedCategory === cat
                    ? 'border-slate-900 bg-slate-900 text-white dark:border-slate-100 dark:bg-slate-100 dark:text-slate-900'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 dark:border-[#2c3543] dark:bg-[#161b22] dark:text-slate-300'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-2">
            {filteredNotes.length === 0 ? (
              <EmptyState
                onClearFilters={resetFilters}
                onAddNote={() => {
                  setEditingNote(null);
                  setNoteModalOpen(true);
                }}
              />
            ) : (
              filteredNotes.map((note) => (
                <NoteCard
                  key={note.id}
                  note={note}
                  badgeColor={getLanguageColor(note.language)}
                  copiedKey={copiedKey}
                  onCopy={handleCopy}
                  onTogglePin={togglePin}
                  onEdit={(item) => {
                    setEditingNote(item);
                    setNoteModalOpen(true);
                  }}
                  onDelete={handleDeleteNote}
                  onTagClick={(tag) => updateFilters({ selectedTag: tag })}
                />
              ))
            )}
          </div>
        </main>
      </div>

      <NoteModal
        open={noteModalOpen}
        editingNote={editingNote}
        languages={languages}
        categories={categories}
        defaultLanguage={
          filters.selectedLanguage !== 'ALL'
            ? filters.selectedLanguage
            : undefined
        }
        defaultCategory={
          filters.selectedCategory !== 'ALL'
            ? filters.selectedCategory
            : undefined
        }
        onClose={() => setNoteModalOpen(false)}
        onSave={(input, existingId) => {
          saveNote(input, existingId);
          showToast(existingId ? 'Note updated' : 'Note saved to vault');
        }}
        onAddLanguage={addLanguage}
        onAddCategory={addCategory}
        onNotify={showToast}
      />

      <SyncModal
        open={syncModalOpen}
        onClose={() => setSyncModalOpen(false)}
        buildPayload={buildPayload}
        onImport={importPayload}
        onReset={resetToStarterData}
        onCopyJson={(text) => handleCopy(text, 'export-json')}
      />

      {toast && (
        <div className="fixed bottom-5 right-5 z-[60] rounded-xl border border-slate-700 bg-slate-900 px-4 py-2 text-sm font-medium text-white shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}
