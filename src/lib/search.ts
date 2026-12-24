import Fuse from 'fuse.js';
import type { NoteItem } from '../types';

export function createNoteSearchIndex(notes: NoteItem[]): Fuse<NoteItem> {
  return new Fuse(notes, {
    threshold: 0.35,
    ignoreLocation: true,
    minMatchCharLength: 2,
    keys: [
      { name: 'title', weight: 0.35 },
      { name: 'language', weight: 0.2 },
      { name: 'tags', weight: 0.2 },
      { name: 'category', weight: 0.1 },
      { name: 'content', weight: 0.1 },
      { name: 'description', weight: 0.05 },
    ],
  });
}

export function searchNotes(
  index: Fuse<NoteItem>,
  notes: NoteItem[],
  query: string
): NoteItem[] {
  const trimmed = query.trim();
  if (!trimmed) return notes;
  return index.search(trimmed).map((result) => result.item);
}
