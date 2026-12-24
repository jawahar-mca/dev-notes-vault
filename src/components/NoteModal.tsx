import { useEffect, useState, type FormEvent } from 'react';
import { Sparkles, X } from 'lucide-react';
import { VIBRANT_SWATCHES } from '../constants/defaults';
import { autoFormatContent } from '../lib/format';
import type { LanguageItem, NoteItem } from '../types';

interface NoteModalProps {
  open: boolean;
  editingNote: NoteItem | null;
  languages: LanguageItem[];
  categories: string[];
  defaultLanguage?: string;
  defaultCategory?: string;
  onClose: () => void;
  onSave: (note: Omit<NoteItem, 'id' | 'updatedAt'>, existingId?: string) => void;
  onAddLanguage: (name: string, color: string) => LanguageItem | null;
  onAddCategory: (name: string) => string | null;
  onNotify: (message: string) => void;
}

export function NoteModal({
  open,
  editingNote,
  languages,
  categories,
  defaultLanguage,
  defaultCategory,
  onClose,
  onSave,
  onAddLanguage,
  onAddCategory,
  onNotify,
}: NoteModalProps) {
  const [title, setTitle] = useState('');
  const [language, setLanguage] = useState(languages[0]?.name ?? 'Java');
  const [category, setCategory] = useState(categories[0] ?? 'Command');
  const [tagsInput, setTagsInput] = useState('');
  const [content, setContent] = useState('');
  const [description, setDescription] = useState('');
  const [pinned, setPinned] = useState(false);

  const [showLangAdder, setShowLangAdder] = useState(false);
  const [newLangName, setNewLangName] = useState('');
  const [newLangColor, setNewLangColor] = useState(VIBRANT_SWATCHES[4]);

  const [showCatAdder, setShowCatAdder] = useState(false);
  const [newCatName, setNewCatName] = useState('');

  useEffect(() => {
    if (!open) return;
    if (editingNote) {
      setTitle(editingNote.title);
      setLanguage(editingNote.language);
      setCategory(editingNote.category);
      setTagsInput(editingNote.tags.join(', '));
      setContent(editingNote.content);
      setDescription(editingNote.description ?? '');
      setPinned(Boolean(editingNote.pinned));
    } else {
      setTitle('');
      setLanguage(defaultLanguage || languages[0]?.name || 'Java');
      setCategory(defaultCategory || categories[0] || 'Command');
      setTagsInput('');
      setContent('');
      setDescription('');
      setPinned(false);
    }
    setShowLangAdder(false);
    setShowCatAdder(false);
    setNewLangName('');
    setNewCatName('');
  }, [open, editingNote, defaultLanguage, defaultCategory, languages, categories]);

  if (!open) return null;

  const handleAutoFormat = () => {
    const result = autoFormatContent(content, language, category);
    setContent(result.text);
    onNotify(`Auto-Format: ${result.message}`);
  };

  const handleAddInlineLanguage = () => {
    const created = onAddLanguage(newLangName, newLangColor);
    if (!created) return;
    setLanguage(created.name);
    setNewLangName('');
    setShowLangAdder(false);
    onNotify(`Added language "${created.name}"`);
  };

  const handleAddInlineCategory = () => {
    const created = onAddCategory(newCatName);
    if (!created) return;
    setCategory(created);
    setNewCatName('');
    setShowCatAdder(false);
    onNotify(`Added category "${created}"`);
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!title.trim() || !content.trim()) return;

    const tags = tagsInput
      .split(',')
      .map((tag) => tag.trim().toLowerCase())
      .filter(Boolean);

    onSave(
      {
        title: title.trim(),
        language,
        category,
        tags,
        content,
        description: description.trim(),
        pinned,
      },
      editingNote?.id
    );
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-300 bg-white shadow-2xl dark:border-[#3d4859] dark:bg-[#1f2631]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5 dark:border-[#2c3543]">
          <h2 className="text-base font-bold">
            {editingNote ? 'Edit Note' : 'New Note'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-[#2a3342] dark:hover:text-slate-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-1 flex-col overflow-hidden">
          <div className="flex flex-col gap-3.5 overflow-y-auto px-5 py-4">
            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                Title *
              </span>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Kill process using port 8080"
                className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-orange-500 dark:border-[#2c3543] dark:bg-[#0d1117]"
              />
            </label>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="flex flex-col gap-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                    Language *
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowLangAdder((v) => !v)}
                    className="text-[11px] font-semibold text-orange-500 hover:underline"
                  >
                    + Add language
                  </button>
                </div>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-orange-500 dark:border-[#2c3543] dark:bg-[#0d1117]"
                >
                  {languages.map((lang) => (
                    <option key={lang.name} value={lang.name}>
                      {lang.name}
                    </option>
                  ))}
                </select>
                {showLangAdder && (
                  <div className="mt-1 flex items-center gap-1.5">
                    <input
                      type="text"
                      value={newLangName}
                      onChange={(e) => setNewLangName(e.target.value)}
                      placeholder="e.g., Rust"
                      className="min-w-0 flex-1 rounded-md border border-slate-300 bg-slate-50 px-2 py-1 text-xs outline-none dark:border-[#2c3543] dark:bg-[#0d1117]"
                    />
                    <input
                      type="color"
                      value={newLangColor}
                      onChange={(e) => setNewLangColor(e.target.value)}
                      className="h-7 w-8 cursor-pointer rounded border border-slate-300 bg-transparent p-0.5 dark:border-[#2c3543]"
                    />
                    <button
                      type="button"
                      onClick={handleAddInlineLanguage}
                      className="rounded-md bg-orange-500 px-2.5 py-1 text-xs font-semibold text-white hover:bg-orange-600"
                    >
                      Add
                    </button>
                  </div>
                )}
              </div>

              <div className="flex flex-col gap-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                    Category *
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowCatAdder((v) => !v)}
                    className="text-[11px] font-semibold text-orange-500 hover:underline"
                  >
                    + Custom
                  </button>
                </div>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-orange-500 dark:border-[#2c3543] dark:bg-[#0d1117]"
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
                {showCatAdder && (
                  <div className="mt-1 flex items-center gap-1.5">
                    <input
                      type="text"
                      value={newCatName}
                      onChange={(e) => setNewCatName(e.target.value)}
                      placeholder="Custom category..."
                      className="min-w-0 flex-1 rounded-md border border-slate-300 bg-slate-50 px-2 py-1 text-xs outline-none dark:border-[#2c3543] dark:bg-[#0d1117]"
                    />
                    <button
                      type="button"
                      onClick={handleAddInlineCategory}
                      className="rounded-md bg-orange-500 px-2.5 py-1 text-xs font-semibold text-white hover:bg-orange-600"
                    >
                      Add
                    </button>
                  </div>
                )}
              </div>
            </div>

            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                Tags (comma-separated)
              </span>
              <input
                type="text"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                placeholder="e.g., cli, port, macos, troubleshooting"
                className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-orange-500 dark:border-[#2c3543] dark:bg-[#0d1117]"
              />
            </label>

            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Content / Code *
                </span>
                <button
                  type="button"
                  onClick={handleAutoFormat}
                  className="inline-flex items-center gap-1 rounded-md border border-orange-500/40 bg-orange-500/10 px-2.5 py-1 text-[11.5px] font-semibold text-orange-600 transition hover:bg-orange-500 hover:text-white dark:text-orange-400"
                >
                  <Sparkles className="h-3 w-3" />
                  Auto-Format
                </button>
              </div>
              <textarea
                required
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Paste code, commands, JSON, or Markdown with ```fenced blocks```..."
                rows={7}
                className="w-full rounded-lg border border-slate-300 bg-slate-50 p-3 font-mono text-xs leading-relaxed outline-none focus:border-orange-500 dark:border-[#2c3543] dark:bg-[#0d1117]"
              />
            </div>

            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                Description / Explanation (optional)
              </span>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Short context, when to use it, or gotchas..."
                className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-orange-500 dark:border-[#2c3543] dark:bg-[#0d1117]"
              />
            </label>

            <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-slate-700 dark:text-slate-200">
              <input
                type="checkbox"
                checked={pinned}
                onChange={(e) => setPinned(e.target.checked)}
                className="rounded border-slate-300 text-orange-500 focus:ring-orange-500"
              />
              <span>Pin this note to the top</span>
            </label>
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-slate-200 bg-slate-50 px-5 py-3 dark:border-[#2c3543] dark:bg-[#161b22]">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 bg-white px-4 py-1.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-[#2c3543] dark:bg-[#1f2631] dark:text-slate-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-orange-500 px-4 py-1.5 text-sm font-semibold text-white hover:bg-orange-600"
            >
              {editingNote ? 'Update Note' : 'Save Note'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
