export interface LanguageItem {
  name: string;
  color: string;
}

export interface NoteItem {
  id: string;
  title: string;
  language: string;
  category: string;
  tags: string[];
  description?: string;
  content: string;
  pinned?: boolean;
  updatedAt: string;
}

export interface VaultPayload {
  version: number;
  exportedAt: string;
  languages: LanguageItem[];
  categories: string[];
  notes: NoteItem[];
}

export type SortOption = 'pinned' | 'updated' | 'title' | 'language';

export interface FilterState {
  searchQuery: string;
  view: 'all' | 'pinned';
  selectedLanguage: string;
  selectedCategory: string;
  selectedTag: string | null;
  sortBy: SortOption;
}

export interface ContentBlock {
  type: 'code' | 'prose';
  text: string;
  lang?: string;
}

export interface GitHubSyncConfig {
  owner: string;
  repo: string;
  branch: string;
  path: string;
}

export type ThemeMode = 'dark' | 'light';
