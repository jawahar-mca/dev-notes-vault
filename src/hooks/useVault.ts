import { useCallback, useEffect, useState } from 'react';
import {
  DEFAULT_CATEGORIES,
  DEFAULT_LANGUAGES,
  STORAGE_KEYS,
  VIBRANT_SWATCHES,
} from '../constants/defaults';
import { readStorage, writeStorage } from '../lib/storage';
import type { LanguageItem, NoteItem, VaultPayload } from '../types';

export function useVault() {
  const [notes, setNotes] = useState<NoteItem[]>(() =>
    readStorage<NoteItem[]>(STORAGE_KEYS.notes, [])
  );
  const [languages, setLanguages] = useState<LanguageItem[]>(() => {
    const saved = readStorage<LanguageItem[]>(STORAGE_KEYS.languages, []);
    return saved.length > 0 ? saved : DEFAULT_LANGUAGES;
  });
  const [categories, setCategories] = useState<string[]>(() => {
    const saved = readStorage<string[]>(STORAGE_KEYS.categories, []);
    return saved.length > 0 ? saved : DEFAULT_CATEGORIES;
  });
  const [isLoaded, setIsLoaded] = useState(false);

  const fetchSeedData = useCallback(async (): Promise<VaultPayload | null> => {
    try {
      const res = await fetch('./data/notes.json');
      if (!res.ok) return null;
      return (await res.json()) as VaultPayload;
    } catch {
      return null;
    }
  }, []);

  useEffect(() => {
    let active = true;
    async function init() {
      const savedNotes = readStorage<NoteItem[] | null>(STORAGE_KEYS.notes, null);
      if (savedNotes && savedNotes.length > 0) {
        if (active) setIsLoaded(true);
        return;
      }

      const seed = await fetchSeedData();
      if (!active) return;

      if (seed) {
        if (Array.isArray(seed.languages) && seed.languages.length > 0) {
          setLanguages(seed.languages);
        }
        if (Array.isArray(seed.categories) && seed.categories.length > 0) {
          setCategories(seed.categories);
        }
        if (Array.isArray(seed.notes)) {
          setNotes(seed.notes);
        }
      }
      setIsLoaded(true);
    }
    init();
    return () => {
      active = false;
    };
  }, [fetchSeedData]);

  useEffect(() => {
    if (!isLoaded) return;
    writeStorage(STORAGE_KEYS.notes, notes);
  }, [notes, isLoaded]);

  useEffect(() => {
    if (!isLoaded) return;
    writeStorage(STORAGE_KEYS.languages, languages);
  }, [languages, isLoaded]);

  useEffect(() => {
    if (!isLoaded) return;
    writeStorage(STORAGE_KEYS.categories, categories);
  }, [categories, isLoaded]);

  const getLanguageColor = useCallback(
    (name: string): string => {
      const found = languages.find(
        (lang) => lang.name.toLowerCase() === name.toLowerCase()
      );
      if (found) return found.color;
      let hash = 0;
      for (let i = 0; i < name.length; i += 1) {
        hash = (hash * 31 + name.charCodeAt(i)) | 0;
      }
      return VIBRANT_SWATCHES[Math.abs(hash) % VIBRANT_SWATCHES.length];
    },
    [languages]
  );

  const addLanguage = useCallback(
    (name: string, color?: string): LanguageItem | null => {
      const trimmed = name.trim();
      if (!trimmed) return null;
      const existing = languages.find(
        (lang) => lang.name.toLowerCase() === trimmed.toLowerCase()
      );
      if (existing) return existing;

      const created: LanguageItem = {
        name: trimmed,
        color:
          color || VIBRANT_SWATCHES[languages.length % VIBRANT_SWATCHES.length],
      };
      setLanguages((prev) => [...prev, created]);
      return created;
    },
    [languages]
  );

  const addCategory = useCallback((name: string): string | null => {
    const trimmed = name.trim();
    if (!trimmed) return null;
    setCategories((prev) => (prev.includes(trimmed) ? prev : [...prev, trimmed]));
    return trimmed;
  }, []);

  const saveNote = useCallback(
    (noteInput: Omit<NoteItem, 'id' | 'updatedAt'>, existingId?: string) => {
      const timestamp = new Date().toISOString();
      if (existingId) {
        setNotes((prev) =>
          prev.map((item) =>
            item.id === existingId
              ? { ...item, ...noteInput, updatedAt: timestamp }
              : item
          )
        );
      } else {
        const newNote: NoteItem = {
          ...noteInput,
          id: `note-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          updatedAt: timestamp,
        };
        setNotes((prev) => [newNote, ...prev]);
      }
    },
    []
  );

  const deleteNote = useCallback((id: string) => {
    setNotes((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const togglePin = useCallback((id: string) => {
    setNotes((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, pinned: !item.pinned } : item
      )
    );
  }, []);

  const buildPayload = useCallback(
    (): VaultPayload => ({
      version: 1,
      exportedAt: new Date().toISOString(),
      languages,
      categories,
      notes,
    }),
    [languages, categories, notes]
  );

  const importPayload = useCallback(
    (raw: Partial<VaultPayload> | NoteItem[], mode: 'merge' | 'replace') => {
      const incomingNotes = Array.isArray(raw)
        ? raw
        : Array.isArray(raw.notes)
          ? raw.notes
          : null;

      if (!incomingNotes) {
        throw new Error('Expected a notes array or a { notes: [...] } JSON object.');
      }

      if (!Array.isArray(raw) && Array.isArray(raw.languages)) {
        setLanguages((prev) => {
          const map = new Map(prev.map((l) => [l.name.toLowerCase(), l]));
          for (const lang of raw.languages ?? []) {
            if (lang?.name && !map.has(lang.name.toLowerCase())) {
              map.set(lang.name.toLowerCase(), lang);
            }
          }
          return Array.from(map.values());
        });
      }

      if (!Array.isArray(raw) && Array.isArray(raw.categories)) {
        setCategories((prev) => {
          const set = new Set(prev);
          for (const cat of raw.categories ?? []) {
            if (cat) set.add(cat);
          }
          return Array.from(set);
        });
      }

      const sanitized: NoteItem[] = incomingNotes
        .filter((n) => Boolean(n && n.title && n.content))
        .map((n, index) => ({
          id: n.id || `imp-${Date.now()}-${index}`,
          title: String(n.title),
          language: String(n.language || 'Quick Note'),
          category: String(n.category || 'Quick Note'),
          tags: Array.isArray(n.tags) ? n.tags.map(String) : [],
          description: n.description ? String(n.description) : '',
          content: String(n.content),
          pinned: Boolean(n.pinned),
          updatedAt: n.updatedAt || new Date().toISOString(),
        }));

      if (mode === 'replace') {
        setNotes(sanitized);
        return sanitized.length;
      }

      setNotes((prev) => {
        const map = new Map(prev.map((item) => [item.id, item]));
        for (const item of sanitized) {
          map.set(item.id, item);
        }
        return Array.from(map.values());
      });
      return sanitized.length;
    },
    []
  );

  const resetToStarterData = useCallback(async () => {
    const seed = await fetchSeedData();
    if (seed) {
      setLanguages(
        seed.languages?.length ? seed.languages : DEFAULT_LANGUAGES
      );
      setCategories(
        seed.categories?.length ? seed.categories : DEFAULT_CATEGORIES
      );
      setNotes(seed.notes ?? []);
    } else {
      setLanguages(DEFAULT_LANGUAGES);
      setCategories(DEFAULT_CATEGORIES);
      setNotes([]);
    }
  }, [fetchSeedData]);

  return {
    notes,
    languages,
    categories,
    isLoaded,
    getLanguageColor,
    addLanguage,
    addCategory,
    saveNote,
    deleteNote,
    togglePin,
    buildPayload,
    importPayload,
    resetToStarterData,
  };
}
