import { Check, Copy, Pencil, Star, Trash2 } from 'lucide-react';
import { getCopyableNoteText, parseContentBlocks } from '../lib/parser';
import type { NoteItem } from '../types';
import { CodeBlock } from './CodeBlock';

interface NoteCardProps {
  note: NoteItem;
  badgeColor: string;
  copiedKey: string | null;
  onCopy: (text: string, key: string) => void;
  onTogglePin: (id: string) => void;
  onEdit: (note: NoteItem) => void;
  onDelete: (note: NoteItem) => void;
  onTagClick: (tag: string) => void;
}

export function NoteCard({
  note,
  badgeColor,
  copiedKey,
  onCopy,
  onTogglePin,
  onEdit,
  onDelete,
  onTagClick,
}: NoteCardProps) {
  const blocks = parseContentBlocks(note.content, note.language);
  const cardCopyKey = `card:${note.id}`;
  const isCardCopied = copiedKey === cardCopyKey;

  return (
    <article
      className={`relative flex flex-col gap-2.5 overflow-hidden rounded-2xl border bg-white p-4 shadow-sm transition hover:shadow-md dark:bg-[#161b22] ${
        note.pinned
          ? 'border-amber-400/60 dark:border-amber-500/50'
          : 'border-slate-200 hover:border-slate-300 dark:border-[#2c3543] dark:hover:border-[#3d4859]'
      }`}
    >
      <div
        className="absolute left-0 right-0 top-0 h-[3px]"
        style={{ backgroundColor: badgeColor }}
      />

      <div className="flex items-start justify-between gap-2 pt-0.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <span
            className="inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold text-white"
            style={{ backgroundColor: badgeColor }}
          >
            {note.language}
          </span>
          <span className="inline-flex items-center rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-semibold text-slate-600 dark:border-[#2c3543] dark:bg-[#0d1117] dark:text-slate-300">
            {note.category}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-0.5">
          <button
            type="button"
            onClick={() => onTogglePin(note.id)}
            title={note.pinned ? 'Unpin note' : 'Pin note'}
            className={`rounded-md p-1.5 transition hover:bg-slate-100 dark:hover:bg-[#1f2631] ${
              note.pinned
                ? 'text-amber-500'
                : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
            }`}
          >
            <Star
              className="h-3.5 w-3.5"
              fill={note.pinned ? 'currentColor' : 'none'}
            />
          </button>
          <button
            type="button"
            onClick={() => onEdit(note)}
            title="Edit note"
            className="rounded-md p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-[#1f2631] dark:hover:text-slate-200"
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(note)}
            title="Delete note"
            className="rounded-md p-1.5 text-slate-400 transition hover:bg-rose-500/15 hover:text-rose-500"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <h3 className="text-[15px] font-bold leading-snug text-slate-900 dark:text-slate-100">
        {note.title}
      </h3>

      {note.description && (
        <p className="text-[12.5px] leading-relaxed text-slate-600 dark:text-slate-400">
          {note.description}
        </p>
      )}

      <div className="flex flex-col gap-2">
        {blocks.map((block, index) => {
          if (block.type === 'code') {
            const blockKey = `block:${note.id}:${index}`;
            return (
              <CodeBlock
                key={blockKey}
                code={block.text}
                label={block.lang}
                copied={copiedKey === blockKey}
                onCopy={() => onCopy(block.text, blockKey)}
              />
            );
          }

          return (
            <p
              key={`prose:${note.id}:${index}`}
              className="whitespace-pre-wrap text-[12.75px] leading-relaxed text-slate-700 dark:text-slate-200"
            >
              {block.text}
            </p>
          );
        })}
      </div>

      <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-2.5 dark:border-[#2c3543]">
        <div className="flex flex-wrap gap-1">
          {note.tags.slice(0, 6).map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => onTagClick(tag)}
              className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-mono text-[11px] text-slate-500 transition hover:border-orange-400 hover:text-orange-500 dark:border-[#2c3543] dark:bg-[#0d1117] dark:text-slate-400"
            >
              #{tag}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => onCopy(getCopyableNoteText(note), cardCopyKey)}
          className={`ml-auto inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
            isCardCopied
              ? 'border-emerald-500 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
              : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-orange-500 hover:text-orange-500 dark:border-[#2c3543] dark:bg-[#0d1117] dark:text-slate-200'
          }`}
        >
          {isCardCopied ? (
            <Check className="h-3.5 w-3.5" />
          ) : (
            <Copy className="h-3.5 w-3.5" />
          )}
          {isCardCopied ? 'Copied!' : 'Copy All'}
        </button>
      </div>
    </article>
  );
}
